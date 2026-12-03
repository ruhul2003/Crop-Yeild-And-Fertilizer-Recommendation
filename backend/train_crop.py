"""Train and benchmark Crop Recommendation classifiers on Crop_recommendation.csv
using Nitrogen (N), Phosphorus (P), Potassium (K), temperature, humidity, pH, and rainfall.
"""

import json
from pathlib import Path
import joblib
import pandas as pd
from sklearn.calibration import CalibratedClassifierCV
from sklearn.linear_model import LogisticRegression
from sklearn.metrics import accuracy_score, classification_report, f1_score
from sklearn.model_selection import StratifiedKFold, cross_val_score, train_test_split
from sklearn.naive_bayes import GaussianNB
from sklearn.neighbors import KNeighborsClassifier
from sklearn.neural_network import MLPClassifier
from sklearn.pipeline import Pipeline
from sklearn.preprocessing import LabelEncoder, StandardScaler
from sklearn.svm import SVC
from sklearn.tree import DecisionTreeClassifier
from sklearn.ensemble import RandomForestClassifier

BASE_DIR = Path(__file__).resolve().parent
DATA_DIR = BASE_DIR / "data"
ARTIFACTS_DIR = BASE_DIR / "artifacts"
OUT_PATH = ARTIFACTS_DIR / "crop_model.joblib"
METRICS_PATH = ARTIFACTS_DIR / "crop_benchmark_metrics.json"

FEATURES = ["N", "P", "K", "temperature", "humidity", "ph", "rainfall"]
TARGET = "label"


def resolve_dataset_path() -> Path:
    for name in ("Crop_recommendation.csv", "crop_recommendation.csv"):
        candidate = DATA_DIR / name
        if candidate.exists():
            return candidate
    raise FileNotFoundError(
        f"Crop_recommendation.csv not found inside {DATA_DIR}."
    )


def main() -> None:
    data_path = resolve_dataset_path()
    df = pd.read_csv(data_path).dropna(subset=FEATURES + [TARGET]).copy()
    df[TARGET] = df[TARGET].astype(str).str.strip().str.lower()

    X = df[FEATURES]
    encoder = LabelEncoder()
    y = encoder.fit_transform(df[TARGET])

    X_train, X_test, y_train, y_test = train_test_split(
        X, y, test_size=0.2, random_state=42, stratify=y
    )

    classifiers = {
        "Logistic Regression": Pipeline(
            [
                ("scaler", StandardScaler()),
                ("clf", LogisticRegression(max_iter=1500, random_state=42)),
            ]
        ),
        "KNN Classifier": Pipeline(
            [
                ("scaler", StandardScaler()),
                ("clf", KNeighborsClassifier(n_neighbors=5, weights="distance")),
            ]
        ),
        "Decision Tree": DecisionTreeClassifier(max_depth=16, random_state=42),
        "Random Forest": RandomForestClassifier(
            n_estimators=250, random_state=42, n_jobs=-1
        ),
        "SVM (SVC)": Pipeline(
            [
                ("scaler", StandardScaler()),
                (
                    "clf",
                    CalibratedClassifierCV(
                        SVC(kernel="rbf", C=10.0, gamma="scale", random_state=42),
                        cv=3,
                        ensemble=False,
                    ),
                ),
            ]
        ),
        "Naive Bayes": GaussianNB(),
        "ANN (MLPClassifier)": Pipeline(
            [
                ("scaler", StandardScaler()),
                (
                    "clf",
                    MLPClassifier(
                        hidden_layer_sizes=(128, 64),
                        max_iter=400,
                        early_stopping=True,
                        random_state=42,
                    ),
                ),
            ]
        ),
    }

    cv = StratifiedKFold(n_splits=5, shuffle=True, random_state=42)
    results = []
    best_name = None
    best_f1 = -1.0

    print(
        f"Loaded {data_path.name}: {len(df)} rows | {df[TARGET].nunique()} crops\n"
    )
    print("=== Crop Recommendation Benchmark (N, P, K, Temp, Humidity, pH, Rainfall) ===")
    for name, est in classifiers.items():
        cv_scores = cross_val_score(est, X_train, y_train, cv=cv, scoring="accuracy")
        est.fit(X_train, y_train)
        preds = est.predict(X_test)
        acc = float(accuracy_score(y_test, preds))
        f1 = float(f1_score(y_test, preds, average="macro"))
        row = {
            "model": name,
            "cv_accuracy": round(float(cv_scores.mean()), 4),
            "test_accuracy": round(acc, 4),
            "macro_f1": round(f1, 4),
        }
        results.append(row)
        print(
            f"{name:20s} | CV={cv_scores.mean():.4f} | Test Acc={acc:.4f} | Macro-F1={f1:.4f}"
        )
        if f1 > best_f1:
            best_f1 = f1
            best_name = name

    # Fit winning model on 100% of dataset
    winner = classifiers[best_name]
    winner.fit(X, y)

    # Extract empirical per-crop mean N, P, K, pH, temperature, humidity, rainfall targets
    crop_stats = df.groupby(TARGET)[FEATURES].mean().round(2).to_dict(orient="index")

    ARTIFACTS_DIR.mkdir(parents=True, exist_ok=True)
    joblib.dump(
        {
            "pipeline": winner,
            "encoder": encoder,
            "features": FEATURES,
            "best_model_name": best_name,
            "macro_f1": round(best_f1, 4),
            "crop_stats": crop_stats,
            "all_benchmarks": results,
        },
        OUT_PATH,
    )

    with open(METRICS_PATH, "w", encoding="utf-8") as f:
        json.dump(
            {
                "dataset": data_path.name,
                "rows": int(len(df)),
                "crops": sorted(df[TARGET].unique().tolist()),
                "winner": best_name,
                "benchmarks": results,
            },
            f,
            indent=2,
        )

    print(f"\n[Winner] {best_name} (Macro-F1={best_f1:.4f})")
    # Print detailed classification report on test split
    winner_eval = classifiers[best_name]
    winner_eval.fit(X_train, y_train)
    print(classification_report(y_test, winner_eval.predict(X_test), target_names=encoder.classes_))
    print(f"Saved Crop Recommendation model to {OUT_PATH}")


if __name__ == "__main__":
    main()
