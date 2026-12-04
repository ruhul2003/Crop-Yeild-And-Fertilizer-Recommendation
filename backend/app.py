"""FastAPI inference server for AgriMind ML and PlantVillage CNN models."""

import base64
from datetime import datetime, timezone
from io import BytesIO
import json
import math
from pathlib import Path
from typing import Any, Optional

import joblib
import numpy as np
import onnxruntime as ort
import pandas as pd
from PIL import Image, ImageOps
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel

BASE_DIR = Path(__file__).resolve().parent
ARTIFACTS_DIR = BASE_DIR / "artifacts"

app = FastAPI(title="AgriMind ML Backend", version="1.3.0")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_methods=["*"],
    allow_headers=["*"],
)


class NPKInput(BaseModel):
    n: float
    p: float
    k: float


class PredictionRequest(BaseModel):
    mode: str = "fertilizer-yield"
    cropName: str = "Tomato"
    district: Optional[str] = "Bogra"
    soilType: Optional[str] = "Loamy Soil"
    landArea: float = 1.0
    npk: NPKInput
    temperature: float = 25.0
    humidity: float = 78.0
    moisture: Optional[float] = None
    ph: float = 6.4
    rainfall: float = 130.0
    problemDescription: str = ""
    imageUrl: str = ""
    imageName: Optional[str] = None
    season: Optional[str] = "Rabi"


def _load_artifact(filename: str) -> Optional[dict[str, Any]]:
    path = ARTIFACTS_DIR / filename
    return joblib.load(path) if path.exists() else None


def _load_json(filename: str) -> Any:
    path = ARTIFACTS_DIR / filename
    return json.loads(path.read_text(encoding="utf-8")) if path.exists() else None


cluster_bundle = _load_artifact("clustering_model.joblib")
crop_bundle = _load_artifact("crop_model.joblib")
fertilizer_bundle = _load_artifact("fertilizer_model.joblib")
yield_bundle = _load_artifact("yield_model.joblib")

benchmark_metrics = _load_json("benchmark_metrics.json") or {}
crop_benchmark_metrics = _load_json("crop_benchmark_metrics.json") or {}
cnn_benchmark_metrics = _load_json("cnn_benchmark_metrics.json") or {}

# PlantVillage ONNX CNN (lightweight runtime without PyTorch dependency)
ONNX_CNN_PATH = ARTIFACTS_DIR / "plantvillage_cnn.onnx"
CNN_CLASSES_PATH = ARTIFACTS_DIR / "plantvillage_classes.json"

cnn_classes: list[str] = _load_json("plantvillage_classes.json") or []
cnn_session: Optional[ort.InferenceSession] = (
    ort.InferenceSession(str(ONNX_CNN_PATH), providers=["CPUExecutionProvider"])
    if ONNX_CNN_PATH.exists() and cnn_classes
    else None
)

IMAGENET_MEAN = np.array([0.485, 0.456, 0.406], dtype=np.float32).reshape(1, 3, 1, 1)
IMAGENET_STD = np.array([0.229, 0.224, 0.225], dtype=np.float32).reshape(1, 3, 1, 1)

# Baseline yield ranges (Ton/Acre) for crops outside the 5-crop Bangladesh yield CSV
FALLBACK_CROP_YIELDS: dict[str, tuple[float, float]] = {
    "maize": (4.6, 5.3),
    "corn (maize)": (4.6, 5.3),
    "cotton": (2.4, 2.9),
    "chickpea": (0.8, 1.1),
    "kidneybeans": (0.9, 1.3),
    "pigeonpeas": (0.7, 1.0),
    "mothbeans": (0.5, 0.8),
    "mungbean": (0.6, 0.9),
    "blackgram": (0.6, 0.9),
    "lentil": (0.7, 1.0),
    "pomegranate": (6.0, 8.0),
    "banana": (16.0, 22.0),
    "mango": (5.0, 7.5),
    "grapes": (9.0, 12.0),
    "grape": (9.0, 12.0),
    "watermelon": (14.0, 18.0),
    "muskmelon": (10.0, 13.0),
    "apple": (8.0, 11.5),
    "orange": (7.0, 9.5),
    "papaya": (18.0, 25.0),
    "coconut": (4.5, 6.5),
    "coffee": (0.8, 1.2),
    "wheat": (3.8, 4.4),
    "tomato": (14.0, 16.5),
    "sugarcane": (34.0, 39.5),
    "pepper, bell": (8.0, 11.0),
    "strawberry": (7.0, 10.0),
    "peach": (6.0, 9.0),
    "cherry": (4.0, 6.5),
    "blueberry": (3.5, 5.5),
    "raspberry": (3.0, 5.0),
    "soybean": (1.2, 1.8),
    "squash": (9.0, 13.0),
}

PLANTVILLAGE_NPK_TARGETS: dict[str, dict[str, float]] = {
    "tomato": {"N": 100.0, "P": 55.0, "K": 90.0, "ph": 6.4},
    "potato": {"N": 105.0, "P": 60.0, "K": 95.0, "ph": 5.8},
    "pepper, bell": {"N": 90.0, "P": 50.0, "K": 75.0, "ph": 6.3},
    "peach": {"N": 45.0, "P": 50.0, "K": 75.0, "ph": 6.4},
    "cherry": {"N": 40.0, "P": 45.0, "K": 70.0, "ph": 6.5},
    "strawberry": {"N": 65.0, "P": 45.0, "K": 85.0, "ph": 6.0},
    "blueberry": {"N": 45.0, "P": 35.0, "K": 45.0, "ph": 5.0},
    "raspberry": {"N": 55.0, "P": 40.0, "K": 70.0, "ph": 6.0},
    "soybean": {"N": 25.0, "P": 60.0, "K": 45.0, "ph": 6.4},
    "squash": {"N": 75.0, "P": 50.0, "K": 75.0, "ph": 6.5},
}

CROP_GUIDES: dict[str, dict[str, Any]] = {
    "rice": {
        "time": "15–20 Days After Sowing",
        "apply": "Mix with soil or apply near the root zone",
        "tip": "Ensure proper irrigation and avoid overuse of fertilizer for healthy and productive crops.",
        "img": "/images/sample-rice.jpg",
    },
    "aman": {
        "time": "15–20 Days After Transplanting",
        "apply": "Split Nitrogen in 3 doses; mix TSP & MOP into root zone",
        "tip": "Aman rice thrives in monsoon conditions (July–November). Maintain shallow standing water during tillering.",
        "img": "/images/sample-rice.jpg",
    },
    "aus": {
        "time": "15–20 Days After Sowing",
        "apply": "Mix basal dose into soil and top-dress Urea at active tillering",
        "tip": "Aus rice prefers pre-monsoon to monsoon moisture (April–August). Ensure early weed control.",
        "img": "/images/sample-rice.jpg",
    },
    "boro": {
        "time": "20–25 Days After Transplanting",
        "apply": "Apply basal P/K before transplanting and split Urea across 3 stages",
        "tip": "Boro is a high-yielding winter-spring rice (Dec–May). Keep alternate wetting and drying irrigation.",
        "img": "/images/sample-rice.jpg",
    },
    "jute": {
        "time": "20–25 Days After Emergence",
        "apply": "Broadcast evenly before light weeding and hoeing",
        "tip": "Jute grows March–September. Balanced Potassium improves fiber strength and prevents lodging.",
        "img": "/images/sample-maize-leaf.jpg",
    },
    "potato": {
        "time": "At Planting & Earthing Up (30 Days)",
        "apply": "Band placement in furrows below seed tubers",
        "tip": "Avoid waterlogging and maintain Potassium for uniform tuber size and Late/Early Blight resilience.",
        "img": "/images/sample-potato.jpg",
    },
    "maize": {
        "time": "18–25 Days After Emergence",
        "apply": "Side-dress 5 cm away from plant stems and cover lightly",
        "tip": "Maintain adequate moisture during silking and tasseling and scout lower leaves for rust or leaf blight.",
        "img": "/images/sample-maize-leaf.jpg",
    },
    "corn (maize)": {
        "time": "18–25 Days After Emergence",
        "apply": "Side-dress 5 cm away from plant stems and cover lightly",
        "tip": "Maintain adequate moisture during silking and tasseling and scout lower leaves for rust or leaf blight.",
        "img": "/images/sample-maize-leaf.jpg",
    },
    "tomato": {
        "time": "14 Days After Transplanting & Flowering",
        "apply": "Apply as ring placement around root drip line",
        "tip": "Supplement with calcium and potassium during flowering/fruiting; avoid wetting foliage to limit blights and leaf spots.",
        "img": "/images/sample-tomato.jpg",
    },
    "pepper, bell": {
        "time": "15 Days After Transplanting & Fruit Set",
        "apply": "Side-dress along drip zone and water immediately",
        "tip": "Maintain even moisture and balanced calcium/potassium to support pepper fruit set and reduce bacterial spot risk.",
        "img": "/images/sample-pepper.jpg",
    },
    "apple": {
        "time": "Early Spring Bud Break & Post-Bloom",
        "apply": "Broadcast under tree canopy drip line and incorporate lightly",
        "tip": "Prioritize phosphorus and potassium for fruit set and prune canopy airflow to reduce Apple Scab and Black Rot.",
        "img": "/images/sample-tomato.jpg",
    },
    "grape": {
        "time": "Bud Break & Early Berry Veraison",
        "apply": "Band apply along vineyard trellis drip row",
        "tip": "Prioritize potassium over excess nitrogen to avoid overly dense canopy and lower Black Rot / Leaf Blight pressure.",
        "img": "/images/sample-tomato.jpg",
    },
    "orange": {
        "time": "Pre-Bloom Spring & Post-Monsoon Flush",
        "apply": "Spread uniformly around feeder-root drip zone",
        "tip": "Pair NPK with zinc and magnesium foliar nutrition to support citrus leaf chlorophyll and flush vigor.",
        "img": "/images/sample-pepper.jpg",
    },
    "peach": {
        "time": "Early Spring & Post-Harvest Recovery",
        "apply": "Broadcast beneath outer canopy drip perimeter",
        "tip": "Moderate nitrogen avoids excess succulent shoots vulnerable to Peach Bacterial Spot.",
        "img": "/images/sample-pepper.jpg",
    },
    "cherry": {
        "time": "Early Spring Swell",
        "apply": "Top-dress around tree drip zone before spring irrigation",
        "tip": "Keep fertilization moderate to reduce late vegetative growth prone to Powdery Mildew.",
        "img": "/images/sample-pepper.jpg",
    },
    "strawberry": {
        "time": "At Planting & Early Runner / Bloom Stage",
        "apply": "Side-dress or drip fertigate around crown root zone",
        "tip": "Potassium improves berry firmness and helps limit Leaf Scorch damage under humid mornings.",
        "img": "/images/sample-pepper.jpg",
    },
    "blueberry": {
        "time": "Bud Break & Late Spring Growth",
        "apply": "Top-dress ammonium-source fertilizer under acid mulch",
        "tip": "Maintain acidic soil pH (4.5–5.5) and avoid nitrate fertilizers.",
        "img": "/images/sample-pepper.jpg",
    },
    "raspberry": {
        "time": "Early Spring Primocane Emergence",
        "apply": "Band along cane row and irrigate gently",
        "tip": "Split nitrogen in early spring so fruiting canes harden well before autumn.",
        "img": "/images/sample-pepper.jpg",
    },
    "soybean": {
        "time": "At Sowing (Basal Starter)",
        "apply": "Band below seed furrow alongside Rhizobium inoculant",
        "tip": "Nitrogen fixation supplies most N needs; emphasize TSP and MOP for pod fill.",
        "img": "/images/sample-pepper.jpg",
    },
    "squash": {
        "time": "At Vining & First Female Flower",
        "apply": "Side-dress 10 cm around vine hills before irrigation",
        "tip": "Keep balanced potash and wide plant spacing to deter Powdery Mildew.",
        "img": "/images/sample-pepper.jpg",
    },
}


def _preprocess_image_for_cnn(image_bytes: bytes, pad_neutral: bool = False) -> np.ndarray:
    with Image.open(BytesIO(image_bytes)) as img:
        rgb = img.convert("RGB")
        if pad_neutral:
            # Frame zoomed close-ups on a neutral studio background matching PlantVillage framing
            cropped = ImageOps.expand(rgb.resize((160, 160), Image.Resampling.BILINEAR), border=32, fill=(140, 136, 130))
        else:
            # Resize shorter side to 256 while preserving aspect ratio, then center-crop 224x224
            w, h = rgb.size
            scale = 256.0 / min(w, h)
            new_w, new_h = max(224, int(round(w * scale))), max(224, int(round(h * scale)))
            resized = rgb.resize((new_w, new_h), Image.Resampling.BILINEAR)
            left = (new_w - 224) // 2
            top = (new_h - 224) // 2
            cropped = resized.crop((left, top, left + 224, top + 224))
        arr = np.asarray(cropped, dtype=np.float32) / 255.0
        chw = np.transpose(arr, (2, 0, 1))[None, ...]
        return (chw - IMAGENET_MEAN) / IMAGENET_STD


def _format_plantvillage_label(raw_label: str) -> tuple[str, str, bool]:
    parts = raw_label.split("___", 1)
    raw_crop = parts[0]
    raw_cond = parts[1] if len(parts) > 1 else "healthy"

    crop_clean = (
        raw_crop.replace("_(including_sour)", "")
        .replace(",_bell", ", Bell")
        .replace("_", " ")
        .strip()
    )
    if crop_clean.lower() in ("corn (maize)", "maize", "corn"):
        crop_clean = "Corn (Maize)"

    cond_clean = raw_cond.replace("_", " ").strip()
    is_healthy = cond_clean.lower() == "healthy"
    cond_display = "Healthy" if is_healthy else cond_clean.title()
    return crop_clean, cond_display, is_healthy


def _canonical_pv_crop(crop_name: str) -> str:
    clean = (crop_name or "").strip().lower()
    if clean in ("corn", "maize", "corn (maize)"):
        return "corn (maize)"
    if clean in ("grapes", "grape"):
        return "grape"
    if clean in ("pepper", "pepper, bell", "bell pepper"):
        return "pepper, bell"
    return clean


PLANTVILLAGE_CROP_INDICES: dict[str, list[int]] = {}
for _idx, _cls in enumerate(cnn_classes):
    _c_name, _, _ = _format_plantvillage_label(_cls)
    PLANTVILLAGE_CROP_INDICES.setdefault(_canonical_pv_crop(_c_name), []).append(_idx)


def _predict_leaf_image(
    image_url: str, selected_crop: Optional[str] = None
) -> Optional[dict[str, Any]]:
    if cnn_session is None or not image_url.startswith("data:image/"):
        return None
    try:
        _, b64_data = image_url.split(",", 1)
        image_bytes = base64.b64decode(b64_data)
        tensor = _preprocess_image_for_cnn(image_bytes, pad_neutral=False)
        logits = cnn_session.run(["logits"], {"input": tensor})[0][0]
        exp_logits = np.exp(logits - np.max(logits))
        probs = exp_logits / np.sum(exp_logits)
        top_idx = int(np.argmax(probs))
        global_conf = int(round(float(probs[top_idx]) * 100))
        global_max_logit = float(logits[top_idx])
        global_entropy = float(-np.sum(probs * np.log(probs + 1e-9)))
        global_in_domain = global_max_logit >= 6.8 and global_entropy <= 1.05
        global_raw = cnn_classes[top_idx]
        global_crop, global_cond, global_is_healthy = _format_plantvillage_label(global_raw)

        crop_choice = (selected_crop or "").strip()
        is_auto = (not crop_choice) or crop_choice.lower().startswith("auto-detect")

        if is_auto:
            if not global_in_domain:
                return {
                    "raw_label": global_raw,
                    "crop": "Uncertain Leaf",
                    "condition": "Uncertain (Select Crop Type)",
                    "is_healthy": True,
                    "uncertain": True,
                    "confidence": min(65, global_conf),
                    "note": (
                        f"Leaf image differs from PlantVillage full-leaf framing (logit {global_max_logit:.1f}). "
                        "Select your exact crop in '3. Crop Type' for accurate disease screening."
                    ),
                }
            return {
                "raw_label": global_raw,
                "crop": global_crop,
                "condition": global_cond,
                "is_healthy": global_is_healthy,
                "uncertain": False,
                "confidence": global_conf,
                "note": f"Leaf Image CNN ({global_conf}%): {global_crop} — {global_cond}.",
            }

        pv_key = _canonical_pv_crop(crop_choice)
        crop_indices = PLANTVILLAGE_CROP_INDICES.get(pv_key, [])

        # Non-PlantVillage crop selected (e.g., Rice, Aman, Boro, Banana, Mango)
        if not crop_indices:
            return {
                "raw_label": global_raw,
                "crop": crop_choice,
                "condition": None,
                "is_healthy": True,
                "uncertain": True,
                "confidence": 92,
                "note": (
                    f"Crop kept as {crop_choice}. Visual Leaf CNN is trained on 14 PlantVillage crops "
                    f"and does not cover {crop_choice}."
                ),
            }

        # Single-class PlantVillage crop (cannot grade Healthy vs Diseased via CNN alone)
        if len(crop_indices) == 1:
            return {
                "raw_label": cnn_classes[crop_indices[0]],
                "crop": crop_choice,
                "condition": None,
                "is_healthy": True,
                "uncertain": True,
                "confidence": 90,
                "note": (
                    f"Crop kept as {crop_choice}. PlantVillage includes only 1 reference class for {crop_choice}; "
                    "add symptom notes if spots or mildew are visible."
                ),
            }

        # Multi-class PlantVillage crop: constrain CNN to the selected crop's own classes
        crop_logits = logits[crop_indices]
        used_padded = False
        if float(np.max(crop_logits)) < -1.0:
            tensor_pad = _preprocess_image_for_cnn(image_bytes, pad_neutral=True)
            logits_pad = cnn_session.run(["logits"], {"input": tensor_pad})[0][0]
            crop_logits_pad = logits_pad[crop_indices]
            if float(np.max(crop_logits_pad)) > float(np.max(crop_logits)):
                crop_logits = crop_logits_pad
                used_padded = True

        best_local_logit = float(np.max(crop_logits))
        best_k = int(np.argmax(crop_logits))
        best_idx = crop_indices[best_k]
        crop_exp = np.exp(crop_logits - np.max(crop_logits))
        crop_probs = crop_exp / np.sum(crop_exp)
        within_conf = int(round(float(crop_probs[best_k]) * 100))
        sel_raw = cnn_classes[best_idx]
        _, sel_cond, sel_is_healthy = _format_plantvillage_label(sel_raw)

        # If image does not visually match any class of the chosen crop at all
        if best_local_logit < -2.0:
            extra_hint = (
                f" Photo visually resembled {global_crop} ({global_conf}%); switch 'Crop Type' to 'Auto-Detect' if unintended."
                if global_in_domain and _canonical_pv_crop(global_crop) != pv_key
                else " Try photographing the full single leaf against a plain background."
            )
            return {
                "raw_label": sel_raw,
                "crop": crop_choice,
                "condition": "Unclear Photo Match",
                "is_healthy": True,
                "uncertain": True,
                "confidence": min(68, within_conf),
                "note": f"Crop kept as {crop_choice}, but the leaf photo scored low ({best_local_logit:.1f}) against {crop_choice} classes.{extra_hint}",
            }

        framing_tag = " (close-up framed)" if used_padded else ""
        return {
            "raw_label": sel_raw,
            "crop": crop_choice,
            "condition": sel_cond,
            "is_healthy": sel_is_healthy,
            "uncertain": False,
            "confidence": within_conf,
            "note": f"Leaf Image CNN{framing_tag} ({within_conf}% within {crop_choice}): {crop_choice} — {sel_cond}.",
        }
    except Exception:
        return None


def _map_to_yield_crop(crop_name: str, season: Optional[str]) -> Optional[str]:
    clean = crop_name.strip().lower()
    if clean in ("aman", "aus", "boro", "jute", "potato"):
        return clean.title()
    if clean == "rice":
        return "Boro" if season == "Rabi" else "Aman"
    return None


def _map_to_npk_stat_key(crop_name: str) -> str:
    clean = crop_name.strip().lower()
    if clean in ("aman", "aus", "boro"):
        return "rice"
    if clean in ("corn", "corn (maize)"):
        return "maize"
    if clean == "grape":
        return "grapes"
    return clean


def _vapour_pressure_from_temp_rh(temp_c: float, rh_pct: float) -> float:
    sat_vp = 6.112 * math.exp((17.67 * temp_c) / (temp_c + 243.5))
    return max(5.0, min(40.0, (rh_pct / 100.0) * sat_vp))


def _build_climate_features(payload: PredictionRequest, yield_crop: str) -> dict[str, Any]:
    district_defaults = (
        yield_bundle.get("district_defaults", {}) if yield_bundle else {}
    )
    crop_defaults = yield_bundle.get("crop_defaults", {}) if yield_bundle else {}

    district = (
        payload.district
        if payload.district in district_defaults
        else next(iter(district_defaults), "Bogra")
    )
    d_def = district_defaults.get(district, {})
    c_def = crop_defaults.get(yield_crop, {})

    zone_map = cluster_bundle.get("district_zone_map", {}) if cluster_bundle else {}
    agro_zone = zone_map.get(district, "Zone-1")

    tmean = float(payload.temperature)
    default_range = max(
        4.0,
        float(c_def.get("tmax_mean_c", 31.0)) - float(c_def.get("tmin_mean_c", 22.0)),
    )
    tmax = tmean + default_range / 2.0
    tmin = tmean - default_range / 2.0
    est_rh = max(15.0, min(100.0, float(payload.humidity)))
    vp_hpa = _vapour_pressure_from_temp_rh(tmean, est_rh)

    rain_total = float(payload.rainfall)
    if rain_total < 400 and float(c_def.get("rain_total_mm", 0)) > 500:
        rain_total = rain_total * 5.0

    wet_days = float(c_def.get("wet_days", d_def.get("wet_days", 35.0)))
    cloud_okta = float(c_def.get("cloud_mean_okta", d_def.get("cloud_mean_okta", 4.0)))
    area_acres = float(d_def.get("area_acres", 100000.0))

    return {
        "crop": yield_crop,
        "district": district,
        "agro_zone": agro_zone,
        "year": int(yield_bundle.get("max_year", 2023)) if yield_bundle else 2023,
        "area_acres": area_acres,
        "latitude": float(d_def.get("latitude", 24.8)),
        "longitude": float(d_def.get("longitude", 89.4)),
        "altitude_m": float(d_def.get("altitude_m", 15.0)),
        "tmax_mean_c": tmax,
        "tmin_mean_c": tmin,
        "tmean_c": tmean,
        "temp_range_c": tmax - tmin,
        "rain_total_mm": rain_total,
        "vapour_pressure_hpa": vp_hpa,
        "cloud_mean_okta": cloud_okta,
        "wet_days": wet_days,
        "rain_per_wet_day": rain_total / max(wet_days, 1.0),
        "est_rh_pct": est_rh,
    }


def _compute_fertilizer_from_crop_stats(
    crop_name: str,
    payload: PredictionRequest,
    cnn_result: Optional[dict[str, Any]] = None,
) -> tuple[int, int, int, str, Optional[str]]:
    """Compute Urea/TSP/MOP dosages from Crop_recommendation.csv + PlantVillage agronomy profiles."""
    crop_stats = crop_bundle.get("crop_stats", {}) if crop_bundle else {}
    stat_key = _map_to_npk_stat_key(crop_name)
    targets = crop_stats.get(stat_key) or PLANTVILLAGE_NPK_TARGETS.get(
        stat_key, {"N": 80.0, "P": 45.0, "K": 40.0, "ph": 6.4}
    )

    target_n = float(targets.get("N", 80.0))
    target_p = float(targets.get("P", 45.0))
    target_k = float(targets.get("K", 40.0))
    target_ph = float(targets.get("ph", 6.4))

    n_gap = target_n - float(payload.npk.n)
    p_gap = target_p - float(payload.npk.p)
    k_gap = target_k - float(payload.npk.k)

    problem_lower = payload.problemDescription.lower()
    has_yellow = any(w in problem_lower for w in ("yellow", "chlorosis", "pale"))
    has_slow = any(w in problem_lower for w in ("slow", "stunt", "weak"))
    has_disease = bool(
        cnn_result
        and not cnn_result["is_healthy"]
        and not cnn_result.get("uncertain", False)
    ) or any(w in problem_lower for w in ("spot", "rust", "rot", "blight", "mildew"))

    urea_kg = max(15, round(50 + n_gap * 0.65 + (8 if has_yellow and not has_disease else 0)))
    tsp_kg = max(10, round(30 + p_gap * 0.60 + (5 if has_slow else 0)))
    mop_kg = max(10, round(20 + k_gap * 0.55))

    disease_note = None
    if has_disease:
        # Avoid excessive vegetative Nitrogen while strengthening Potassium cell-wall defense
        urea_kg = max(12, round(urea_kg * 0.85))
        mop_kg = mop_kg + 6
        if cnn_result and not cnn_result["is_healthy"]:
            disease_note = (
                f"Adjusted fertilizer for {cnn_result['condition']}: reduced excess Nitrogen (-15% Urea) and boosted Potassium (+6 kg/ac MOP) to slow lesion spread."
            )

    if n_gap > 12 and p_gap <= 5 and not has_disease:
        formula = "Urea (High Nitrogen)"
    elif p_gap > 10 and n_gap > 5:
        formula = "DAP + Urea Blend"
    elif p_gap > 10 and k_gap > 10:
        formula = "14-35-14 NPK Complex"
    elif n_gap > 6 and p_gap > 6 and k_gap > 6:
        formula = "17-17-17 Balanced NPK"
    elif k_gap > 10 or has_disease:
        formula = "Potash-Enriched NPK (Low-N Stress Care)"
    else:
        formula = "Urea + TSP + MOP"

    ph_note = disease_note
    if abs(float(payload.ph) - target_ph) > 0.9:
        ph_msg = (
            f"Soil pH ({payload.ph}) is acidic for {crop_name} (target ~{target_ph:.1f}); consider agricultural lime."
            if payload.ph < target_ph
            else f"Soil pH ({payload.ph}) is alkaline for {crop_name} (target ~{target_ph:.1f}); add organic compost or gypsum."
        )
        ph_note = f"{disease_note} {ph_msg}" if disease_note else ph_msg

    return urea_kg, tsp_kg, mop_kg, formula, ph_note


@app.api_route("/", methods=["GET", "HEAD"])
def root() -> dict[str, Any]:
    return {
        "service": "AgriMind ML Backend",
        "status": "ok",
        "endpoints": {"health": "/health", "metrics": "/metrics", "predict": "/predict"},
    }


@app.api_route("/health", methods=["GET", "HEAD"])
def health() -> dict[str, Any]:
    return {
        "status": "ok",
        "models_loaded": {
            "kmeans_zones": cluster_bundle is not None,
            "crop_recommendation": crop_bundle is not None,
            "fertilizer_recommendation": fertilizer_bundle is not None,
            "yield_prediction": yield_bundle is not None,
            "plantvillage_cnn": cnn_session is not None,
        },
        "yield_model": yield_bundle.get("best_model_name") if yield_bundle else None,
        "crop_model": crop_bundle.get("best_model_name") if crop_bundle else None,
        "cnn_model": "MobileNetV3-Small (ONNX)" if cnn_session is not None else None,
    }


@app.get("/metrics")
def get_metrics() -> dict[str, Any]:
    return {
        "yield_and_clustering": benchmark_metrics,
        "crop_recommendation": crop_benchmark_metrics,
        "plantvillage_cnn": cnn_benchmark_metrics,
    }


@app.post("/predict")
def predict(payload: PredictionRequest) -> dict[str, Any]:
    land_area = max(0.1, float(payload.landArea or 1.0))
    display_crop = payload.cropName
    confidence = 96

    # 0. PlantVillage ONNX CNN leaf analysis when user uploads a custom photo
    cnn_result = _predict_leaf_image(payload.imageUrl, payload.cropName)

    # 1. Crop Recommendation Model (trained on Crop_recommendation.csv)
    if payload.mode == "crop-recommendation" and crop_bundle is not None:
        features_order = crop_bundle["features"]
        input_map = {
            "N": float(payload.npk.n),
            "P": float(payload.npk.p),
            "K": float(payload.npk.k),
            "temperature": float(payload.temperature),
            "humidity": float(payload.humidity),
            "ph": float(payload.ph),
            "rainfall": float(payload.rainfall),
        }
        clf_row = pd.DataFrame([{col: input_map[col] for col in features_order}])
        pipe = crop_bundle["pipeline"]
        encoder = crop_bundle["encoder"]
        pred_idx = int(pipe.predict(clf_row)[0])
        display_crop = str(encoder.inverse_transform([pred_idx])[0]).title()
        if display_crop.lower() == "maize":
            display_crop = "Corn (Maize)"
        if hasattr(pipe, "predict_proba"):
            confidence = int(round(float(pipe.predict_proba(clf_row).max()) * 100))
    elif cnn_result is not None:
        if cnn_result["crop"] == "Uncertain Leaf" and crop_bundle is not None:
            # Keep fallback readable when auto-detect encounters an unfamiliar image
            display_crop = "Uncertain Leaf"
        else:
            display_crop = cnn_result["crop"]
        confidence = cnn_result["confidence"]
    elif display_crop.lower().startswith("auto-detect"):
        display_crop = "Tomato"

    # 2. Crop Yield Regression Model (trained SVR on 12,800-row Bangladesh dataset)
    yield_crop = _map_to_yield_crop(display_crop, payload.season)
    district_used = payload.district or "Bogra"
    zone_used = "Zone-1"

    if yield_crop is not None and yield_bundle is not None:
        climate_features = _build_climate_features(payload, yield_crop)
        district_used = climate_features["district"]
        zone_used = climate_features["agro_zone"]
        reg_cols = yield_bundle["cat_cols"] + yield_bundle["num_cols"]
        reg_row = pd.DataFrame([{col: climate_features[col] for col in reg_cols}])
        pred_yield = float(yield_bundle["pipeline"].predict(reg_row)[0])
        crop_rmse = float(
            yield_bundle.get("crop_rmse", {}).get(
                yield_crop, yield_bundle.get("rmse", 0.15)
            )
        )
        yield_min = round(max(0.1, pred_yield - crop_rmse), 2)
        yield_max = round(max(yield_min, pred_yield + crop_rmse), 2)
        yield_note = (
            f"Yield predicted by {yield_bundle['best_model_name']} ({district_used}, {zone_used})."
        )
    else:
        yield_min, yield_max = FALLBACK_CROP_YIELDS.get(
            display_crop.lower(), (3.5, 4.5)
        )
        yield_note = (
            f"Crop predicted by {crop_bundle['best_model_name']}."
            if payload.mode == "crop-recommendation" and crop_bundle
            else ""
        )

    # 3. Fertilizer recommendation
    urea_kg, tsp_kg, mop_kg, formula_label, ph_note = (
        _compute_fertilizer_from_crop_stats(display_crop, payload, cnn_result=cnn_result)
    )
    if fertilizer_bundle is not None:
        fert_row = pd.DataFrame(
            [
                {
                    "Soil Type": payload.soilType or "Loamy Soil",
                    "Crop Type": display_crop,
                    "Temperature": payload.temperature,
                    "Humidity": payload.humidity,
                    "Moisture": (
                        payload.moisture
                        if payload.moisture is not None
                        else min(100.0, payload.humidity * 0.85)
                    ),
                    "Nitrogen": payload.npk.n,
                    "Potassium": payload.npk.k,
                    "Phosphorus": payload.npk.p,
                }
            ]
        )
        fert_idx = int(fertilizer_bundle["pipeline"].predict(fert_row)[0])
        formula_label = str(
            fertilizer_bundle["encoder"].inverse_transform([fert_idx])[0]
        )

    guide = CROP_GUIDES.get(
        display_crop.lower(),
        {
            "time": "15–25 Days After Sowing",
            "apply": "Mix with soil or apply near the root zone",
            "tip": f"Maintain balanced NPK and moisture suited for {display_crop}.",
            "img": "/images/sample-maize.jpg",
        },
    )

    # Plant health priority: uploaded image CNN -> text description -> Healthy
    problem_lower = payload.problemDescription.lower()
    plant_health = "Healthy"
    cnn_note = None
    if cnn_result is not None:
        cnn_note = cnn_result.get("note")
        if cnn_result.get("condition"):
            plant_health = (
                "Healthy"
                if cnn_result["is_healthy"] and not cnn_result.get("uncertain", False)
                else cnn_result["condition"]
            )
        elif any(w in problem_lower for w in ("spot", "rust", "rot", "blight", "mildew")):
            plant_health = "Moderate Stress"
        elif any(w in problem_lower for w in ("yellow", "slow", "stunt", "pale")):
            plant_health = "Nutrient Deficient"
        # Apply yield stress factor only on genuine high-confidence disease predictions
        if not cnn_result["is_healthy"] and not cnn_result.get("uncertain", False):
            yield_min = round(max(0.1, yield_min * 0.90), 2)
            yield_max = round(max(yield_min, yield_max * 0.92), 2)
    elif any(w in problem_lower for w in ("spot", "rust", "rot", "blight")):
        plant_health = "Moderate Stress"
    elif any(w in problem_lower for w in ("yellow", "slow", "stunt", "pale")):
        plant_health = "Nutrient Deficient"

    tip_parts = []
    if cnn_note:
        tip_parts.append(cnn_note)
    tip_parts.append(guide["tip"])
    if ph_note:
        tip_parts.append(ph_note)
    elif yield_note:
        tip_parts.append(yield_note)

    return {
        "id": f"pred-{int(datetime.now(timezone.utc).timestamp() * 1000)}",
        "timestamp": datetime.now(timezone.utc).isoformat(),
        "mode": payload.mode,
        "cropIdentified": display_crop,
        "recommendedFertilizerLabel": formula_label,
        "plantHealth": plant_health,
        "confidence": confidence,
        "estimatedYieldMin": yield_min,
        "estimatedYieldMax": yield_max,
        "yieldUnit": "Ton/Acre",
        "totalEstimatedYieldMin": round(yield_min * land_area, 2),
        "totalEstimatedYieldMax": round(yield_max * land_area, 2),
        "fertilizers": {
            "urea": {
                "name": "Urea",
                "nutrient": "Nitrogen",
                "perAcreKg": urea_kg,
                "totalKg": round(urea_kg * land_area),
            },
            "tsp": {
                "name": "TSP",
                "nutrient": "Phosphorus",
                "perAcreKg": tsp_kg,
                "totalKg": round(tsp_kg * land_area),
            },
            "mop": {
                "name": "MOP",
                "nutrient": "Potassium",
                "perAcreKg": mop_kg,
                "totalKg": round(mop_kg * land_area),
            },
        },
        "applicationTime": guide["time"],
        "howToApply": guide["apply"],
        "proTip": " ".join(tip_parts),
        "imageUrl": payload.imageUrl or guide["img"],
        "inputSnapshot": payload.model_dump(),
        "modelSource": "python-api",
    }
