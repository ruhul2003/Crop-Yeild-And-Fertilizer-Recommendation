"""Train a PlantVillage leaf-disease CNN (MobileNetV3-Small) and export to ONNX.

Structure:
1. Load & stratify 80/20 train/val splits from backend/data/plantvillage/color/
2. Extract 576-d image embeddings once via ImageNet-pretrained MobileNetV3-Small
3. Train a class-balanced MLP classification head on the embeddings
4. Combine backbone + trained head into one end-to-end CNN and export to ONNX
5. Verify ONNXRuntime inference parity and save metrics/class labels
"""

import json
import random
import time
from pathlib import Path

import numpy as np
import onnxruntime as ort
from PIL import Image
from sklearn.metrics import accuracy_score, classification_report, f1_score
import torch
import torch.nn as nn
from torch.utils.data import DataLoader, Dataset, TensorDataset
from torchvision import models, transforms

# ---------------------------------------------------------------------------
# Configuration
# ---------------------------------------------------------------------------
BASE_DIR = Path(__file__).resolve().parent
DATA_DIR = BASE_DIR / "data" / "plantvillage" / "color"
ARTIFACTS_DIR = BASE_DIR / "artifacts"

ONNX_PATH = ARTIFACTS_DIR / "plantvillage_cnn.onnx"
CLASSES_PATH = ARTIFACTS_DIR / "plantvillage_classes.json"
METRICS_PATH = ARTIFACTS_DIR / "cnn_benchmark_metrics.json"

IMG_SIZE = 224
BATCH_SIZE = 128
NUM_WORKERS = 4
VAL_RATIO = 0.2
EPOCHS = 30
LEARNING_RATE = 1e-3
SEED = 42

IMAGENET_MEAN = [0.485, 0.456, 0.406]
IMAGENET_STD = [0.229, 0.224, 0.225]
VALID_EXTS = {".jpg", ".jpeg", ".png"}


# ---------------------------------------------------------------------------
# Dataset & Splits
# ---------------------------------------------------------------------------
def set_seed(seed: int = SEED) -> None:
    random.seed(seed)
    np.random.seed(seed)
    torch.manual_seed(seed)


def collect_stratified_splits(
    data_dir: Path, val_ratio: float = VAL_RATIO, seed: int = SEED
) -> tuple[list[tuple[Path, int]], list[tuple[Path, int]], list[str]]:
    if not data_dir.exists():
        raise FileNotFoundError(f"PlantVillage color folder not found at {data_dir}")

    class_dirs = sorted([d for d in data_dir.iterdir() if d.is_dir()], key=lambda p: p.name)
    class_names = [d.name for d in class_dirs]

    rng = random.Random(seed)
    train_items: list[tuple[Path, int]] = []
    val_items: list[tuple[Path, int]] = []

    for label_idx, class_dir in enumerate(class_dirs):
        files = sorted(
            [f for f in class_dir.iterdir() if f.is_file() and f.suffix.lower() in VALID_EXTS]
        )
        rng.shuffle(files)
        val_count = max(1, int(round(len(files) * val_ratio)))
        for f in files[:val_count]:
            val_items.append((f, label_idx))
        for f in files[val_count:]:
            train_items.append((f, label_idx))

    return train_items, val_items, class_names


class PlantVillageDataset(Dataset):
    """Loads RGB leaf images and applies standard ImageNet preprocessing."""

    def __init__(self, items: list[tuple[Path, int]], transform: transforms.Compose) -> None:
        self.items = items
        self.transform = transform

    def __len__(self) -> int:
        return len(self.items)

    def __getitem__(self, idx: int) -> tuple[torch.Tensor, int]:
        path, label = self.items[idx]
        with Image.open(path) as img:
            tensor = self.transform(img.convert("RGB"))
        return tensor, label


def build_eval_transform() -> transforms.Compose:
    return transforms.Compose(
        [
            transforms.Resize(256),
            transforms.CenterCrop(IMG_SIZE),
            transforms.ToTensor(),
            transforms.Normalize(mean=IMAGENET_MEAN, std=IMAGENET_STD),
        ]
    )


# ---------------------------------------------------------------------------
# Model Definition
# ---------------------------------------------------------------------------
class ClassifierHead(nn.Module):
    """Lightweight classification head on top of 576-d MobileNetV3-Small embeddings."""

    def __init__(self, in_features: int, num_classes: int) -> None:
        super().__init__()
        self.net = nn.Sequential(
            nn.Linear(in_features, 256),
            nn.BatchNorm1d(256),
            nn.Hardswish(),
            nn.Dropout(0.25),
            nn.Linear(256, num_classes),
        )

    def forward(self, x: torch.Tensor) -> torch.Tensor:
        return self.net(x)


class PlantVillageEndToEndCNN(nn.Module):
    """Combines frozen MobileNetV3-Small backbone and trained head for ONNX export."""

    def __init__(self, backbone: nn.Module, head: nn.Module) -> None:
        super().__init__()
        self.features = backbone.features
        self.avgpool = backbone.avgpool
        self.flatten = nn.Flatten(1)
        self.head = head

    def forward(self, x: torch.Tensor) -> torch.Tensor:
        x = self.features(x)
        x = self.avgpool(x)
        x = self.flatten(x)
        return self.head(x)


# ---------------------------------------------------------------------------
# Feature Extraction & Training
# ---------------------------------------------------------------------------
def extract_embeddings(
    backbone: nn.Module, loader: DataLoader, split_name: str
) -> tuple[torch.Tensor, torch.Tensor]:
    backbone.eval()
    all_features: list[torch.Tensor] = []
    all_labels: list[torch.Tensor] = []
    total_batches = len(loader)
    t0 = time.time()

    with torch.no_grad():
        for batch_idx, (images, labels) in enumerate(loader, start=1):
            feats = backbone.features(images)
            feats = backbone.avgpool(feats)
            feats = torch.flatten(feats, 1)
            all_features.append(feats)
            all_labels.append(labels)

            if batch_idx % 50 == 0 or batch_idx == total_batches:
                elapsed = time.time() - t0
                print(
                    f"[{split_name}] Batch {batch_idx}/{total_batches} "
                    f"({elapsed:.1f}s elapsed)",
                    flush=True,
                )

    return torch.cat(all_features, dim=0), torch.cat(all_labels, dim=0)


def compute_class_weights(labels: torch.Tensor, num_classes: int) -> torch.Tensor:
    counts = torch.bincount(labels, minlength=num_classes).float()
    weights = labels.numel() / (num_classes * torch.clamp(counts, min=1.0))
    return torch.clamp(weights, min=0.5, max=4.0)


def train_classification_head(
    train_x: torch.Tensor,
    train_y: torch.Tensor,
    val_x: torch.Tensor,
    val_y: torch.Tensor,
    num_classes: int,
) -> tuple[ClassifierHead, dict]:
    head = ClassifierHead(in_features=train_x.shape[1], num_classes=num_classes)
    class_weights = compute_class_weights(train_y, num_classes)
    criterion = nn.CrossEntropyLoss(weight=class_weights)
    optimizer = torch.optim.AdamW(head.parameters(), lr=LEARNING_RATE, weight_decay=1e-4)
    scheduler = torch.optim.lr_scheduler.CosineAnnealingLR(optimizer, T_max=EPOCHS)

    train_loader = DataLoader(TensorDataset(train_x, train_y), batch_size=256, shuffle=True)

    best_f1 = -1.0
    best_acc = 0.0
    best_state = None
    best_preds = None

    print(f"\n=== Training CNN Head ({EPOCHS} epochs on cached embeddings) ===")
    for epoch in range(1, EPOCHS + 1):
        head.train()
        running_loss = 0.0
        for bx, by in train_loader:
            optimizer.zero_grad()
            logits = head(bx)
            loss = criterion(logits, by)
            loss.backward()
            optimizer.step()
            running_loss += loss.item() * bx.size(0)
        scheduler.step()

        head.eval()
        with torch.no_grad():
            val_logits = head(val_x)
            val_preds = torch.argmax(val_logits, dim=1).numpy()

        val_true = val_y.numpy()
        val_acc = float(accuracy_score(val_true, val_preds))
        val_f1 = float(f1_score(val_true, val_preds, average="macro"))

        if val_f1 > best_f1:
            best_f1 = val_f1
            best_acc = val_acc
            best_preds = val_preds
            best_state = {k: v.clone() for k, v in head.state_dict().items()}

        if epoch % 5 == 0 or epoch == EPOCHS:
            avg_loss = running_loss / len(train_x)
            print(
                f"Epoch {epoch:2d}/{EPOCHS} | Loss={avg_loss:.4f} | "
                f"Val Acc={val_acc:.4f} | Val Macro-F1={val_f1:.4f}",
                flush=True,
            )

    if best_state is not None:
        head.load_state_dict(best_state)

    return head, {
        "val_accuracy": round(best_acc, 4),
        "val_macro_f1": round(best_f1, 4),
        "val_preds": best_preds,
    }


# ---------------------------------------------------------------------------
# ONNX Export & Verification
# ---------------------------------------------------------------------------
def export_and_verify_onnx(
    full_model: nn.Module, sample_path: Path, class_names: list[str]
) -> None:
    full_model.eval()
    dummy = torch.randn(1, 3, IMG_SIZE, IMG_SIZE)

    torch.onnx.export(
        full_model,
        (dummy,),
        str(ONNX_PATH),
        export_params=True,
        opset_version=17,
        do_constant_folding=True,
        input_names=["input"],
        output_names=["logits"],
        dynamic_axes={"input": {0: "batch"}, "logits": {0: "batch"}},
        dynamo=False,
        external_data=False,
    )

    # Verify ONNXRuntime parity against PyTorch on a real sample image
    transform = build_eval_transform()
    with Image.open(sample_path) as img:
        sample_tensor = transform(img.convert("RGB")).unsqueeze(0)

    with torch.no_grad():
        pt_logits = full_model(sample_tensor).numpy()

    session = ort.InferenceSession(str(ONNX_PATH), providers=["CPUExecutionProvider"])
    ort_logits = session.run(["logits"], {"input": sample_tensor.numpy()})[0]
    max_diff = float(np.max(np.abs(pt_logits - ort_logits)))
    pred_idx = int(np.argmax(ort_logits, axis=1)[0])

    print(
        f"\n[ONNX Verification] Exported {ONNX_PATH.name} "
        f"({ONNX_PATH.stat().st_size / (1024 * 1024):.2f} MB) | "
        f"Max PyTorch-vs-ONNX diff={max_diff:.6f} | Sample Pred={class_names[pred_idx]}"
    )


def main() -> None:
    set_seed(SEED)
    torch.set_num_threads(10)
    ARTIFACTS_DIR.mkdir(parents=True, exist_ok=True)

    train_items, val_items, class_names = collect_stratified_splits(DATA_DIR)
    print(
        f"PlantVillage Dataset Ready: {len(class_names)} classes | "
        f"Train={len(train_items)} | Val={len(val_items)}"
    )

    eval_tf = build_eval_transform()
    train_loader = DataLoader(
        PlantVillageDataset(train_items, eval_tf),
        batch_size=BATCH_SIZE,
        shuffle=False,
        num_workers=NUM_WORKERS,
    )
    val_loader = DataLoader(
        PlantVillageDataset(val_items, eval_tf),
        batch_size=BATCH_SIZE,
        shuffle=False,
        num_workers=NUM_WORKERS,
    )

    print("\nLoading ImageNet-pretrained MobileNetV3-Small backbone...")
    backbone = models.mobilenet_v3_small(
        weights=models.MobileNet_V3_Small_Weights.DEFAULT
    )
    for param in backbone.parameters():
        param.requires_grad = False

    train_x, train_y = extract_embeddings(backbone, train_loader, "Train Features")
    val_x, val_y = extract_embeddings(backbone, val_loader, "Val Features")

    head, summary = train_classification_head(
        train_x, train_y, val_x, val_y, num_classes=len(class_names)
    )

    print("\n=== Validation Classification Report ===")
    print(
        classification_report(
            val_y.numpy(),
            summary["val_preds"],
            target_names=class_names,
            digits=3,
        )
    )

    full_model = PlantVillageEndToEndCNN(backbone, head)
    export_and_verify_onnx(full_model, val_items[0][0], class_names)

    with open(CLASSES_PATH, "w", encoding="utf-8") as f:
        json.dump(class_names, f, indent=2)

    metrics_payload = {
        "dataset": "plantvillage/color",
        "architecture": "MobileNetV3-Small (ImageNet Transfer Learning)",
        "num_classes": len(class_names),
        "train_images": len(train_items),
        "val_images": len(val_items),
        "val_accuracy": summary["val_accuracy"],
        "val_macro_f1": summary["val_macro_f1"],
        "onnx_model_file": ONNX_PATH.name,
    }
    with open(METRICS_PATH, "w", encoding="utf-8") as f:
        json.dump(metrics_payload, f, indent=2)

    print(f"Saved class labels to {CLASSES_PATH}")
    print(f"Saved CNN metrics to {METRICS_PATH}")


if __name__ == "__main__":
    main()
