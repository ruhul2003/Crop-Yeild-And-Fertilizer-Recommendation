"""FastAPI inference server for AgriMind ML models."""

from datetime import datetime, timezone
from pathlib import Path
from typing import Any, Optional
import joblib
import pandas as pd
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel

BASE_DIR = Path(__file__).resolve().parent
ARTIFACTS_DIR = BASE_DIR / "artifacts"

app = FastAPI(title="AgriMind ML Backend", version="1.0.0")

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
    cropName: str = "Rice"
    soilType: str = "Loamy Soil"
    landArea: float = 1.0
    npk: NPKInput
    temperature: float = 20.0
    humidity: float = 83.0
    moisture: float = 101.0
    ph: float = 6.0
    rainfall: float = 202.0
    problemDescription: str = ""
    imageUrl: str = "/images/sample-rice.jpg"
    imageName: Optional[str] = None
    season: Optional[str] = "Kharif"


def _load_artifact(filename: str) -> Optional[dict[str, Any]]:
    path = ARTIFACTS_DIR / filename
    if path.exists():
        return joblib.load(path)
    return None


crop_bundle = _load_artifact("crop_model.joblib")
fertilizer_bundle = _load_artifact("fertilizer_model.joblib")
yield_bundle = _load_artifact("yield_model.joblib")


CROP_BASELINES: dict[str, dict[str, Any]] = {
    "Rice": {
        "yield": (5.2, 5.8),
        "urea": 50,
        "tsp": 30,
        "mop": 20,
        "time": "15–20 Days After Sowing",
        "apply": "Mix with soil or apply near the root zone",
        "tip": "Ensure proper irrigation and avoid overuse of fertilizer for healthy and productive crops.",
        "img": "/images/sample-rice.jpg",
    },
    "Wheat": {
        "yield": (3.8, 4.4),
        "urea": 55,
        "tsp": 35,
        "mop": 18,
        "time": "20–25 Days After Sowing",
        "apply": "Broadcast evenly before first crown-root irrigation",
        "tip": "Split nitrogen application into two doses for stronger tillering and higher grain weight.",
        "img": "/images/sample-wheat.jpg",
    },
    "Maize": {
        "yield": (4.6, 5.3),
        "urea": 60,
        "tsp": 32,
        "mop": 24,
        "time": "18–25 Days After Emergence",
        "apply": "Side-dress 5 cm away from plant stems and cover lightly",
        "tip": "Maintain adequate moisture during silking and tasseling to maximize cob kernel set.",
        "img": "/images/sample-maize.jpg",
    },
}


@app.get("/health")
def health() -> dict[str, Any]:
    return {
        "status": "ok",
        "models_loaded": {
            "crop_recommendation": crop_bundle is not None,
            "fertilizer_recommendation": fertilizer_bundle is not None,
            "yield_prediction": yield_bundle is not None,
        },
    }


@app.post("/predict")
def predict(payload: PredictionRequest) -> dict[str, Any]:
    area = max(0.1, float(payload.landArea or 1.0))
    crop_name = payload.cropName
    confidence = 95

    # 1. Crop recommendation model
    if payload.mode == "crop-recommendation" and crop_bundle is not None:
        row = pd.DataFrame(
            [
                {
                    "N": payload.npk.n,
                    "P": payload.npk.p,
                    "K": payload.npk.k,
                    "temperature": payload.temperature,
                    "humidity": payload.humidity,
                    "ph": payload.ph,
                    "rainfall": payload.rainfall,
                }
            ]
        )
        model = crop_bundle["model"]
        encoder = crop_bundle["encoder"]
        pred_idx = int(model.predict(row)[0])
        crop_name = str(encoder.inverse_transform([pred_idx])[0]).title()
        if hasattr(model, "predict_proba"):
            confidence = int(round(float(model.predict_proba(row).max()) * 100))

    baseline = CROP_BASELINES.get(crop_name, CROP_BASELINES["Rice"])

    # 2. Fertilizer recommendation model
    fertilizer_label = "Urea + TSP + MOP"
    if fertilizer_bundle is not None:
        fert_row = pd.DataFrame(
            [
                {
                    "Soil Type": payload.soilType,
                    "Crop Type": crop_name,
                    "Temperature": payload.temperature,
                    "Humidity": payload.humidity,
                    "Moisture": payload.moisture,
                    "Nitrogen": payload.npk.n,
                    "Potassium": payload.npk.k,
                    "Phosphorus": payload.npk.p,
                }
            ]
        )
        fert_idx = int(fertilizer_bundle["pipeline"].predict(fert_row)[0])
        fertilizer_label = str(
            fertilizer_bundle["encoder"].inverse_transform([fert_idx])[0]
        )

    # 3. Yield regression model
    yield_min, yield_max = baseline["yield"]
    if yield_bundle is not None:
        available_cols = yield_bundle["cat_cols"] + yield_bundle["num_cols"]
        source_map = {
            "Crop": crop_name,
            "Season": payload.season or "Kharif",
            "Soil Type": payload.soilType,
            "Area": area,
            "Rainfall": payload.rainfall,
            "Annual_Rainfall": payload.rainfall,
            "Temperature": payload.temperature,
            "N": payload.npk.n,
            "P": payload.npk.p,
            "K": payload.npk.k,
            "Fertilizer": baseline["urea"] + baseline["tsp"] + baseline["mop"],
        }
        yield_row = pd.DataFrame([{col: source_map[col] for col in available_cols}])
        pred_yield = float(yield_bundle["pipeline"].predict(yield_row)[0])
        rmse = float(yield_bundle.get("rmse", 0.3))
        yield_min = round(max(0.1, pred_yield - rmse), 1)
        yield_max = round(max(yield_min, pred_yield + rmse), 1)

    urea_kg = int(baseline["urea"])
    tsp_kg = int(baseline["tsp"])
    mop_kg = int(baseline["mop"])

    problem_lower = payload.problemDescription.lower()
    plant_health = "Healthy"
    if any(w in problem_lower for w in ("spot", "rust", "rot", "blight")):
        plant_health = "Moderate Stress"
    elif any(w in problem_lower for w in ("yellow", "slow", "stunt", "pale")):
        plant_health = "Nutrient Deficient"

    return {
        "id": f"pred-{int(datetime.now(timezone.utc).timestamp() * 1000)}",
        "timestamp": datetime.now(timezone.utc).isoformat(),
        "mode": payload.mode,
        "cropIdentified": crop_name,
        "recommendedFertilizerLabel": fertilizer_label,
        "plantHealth": plant_health,
        "confidence": confidence,
        "estimatedYieldMin": yield_min,
        "estimatedYieldMax": yield_max,
        "yieldUnit": "Ton/Acre",
        "totalEstimatedYieldMin": round(yield_min * area, 1),
        "totalEstimatedYieldMax": round(yield_max * area, 1),
        "fertilizers": {
            "urea": {
                "name": "Urea",
                "nutrient": "Nitrogen",
                "perAcreKg": urea_kg,
                "totalKg": round(urea_kg * area),
            },
            "tsp": {
                "name": "TSP",
                "nutrient": "Phosphorus",
                "perAcreKg": tsp_kg,
                "totalKg": round(tsp_kg * area),
            },
            "mop": {
                "name": "MOP",
                "nutrient": "Potassium",
                "perAcreKg": mop_kg,
                "totalKg": round(mop_kg * area),
            },
        },
        "applicationTime": baseline["time"],
        "howToApply": baseline["apply"],
        "proTip": baseline["tip"],
        "imageUrl": payload.imageUrl or baseline["img"],
        "inputSnapshot": payload.model_dump(),
        "modelSource": "python-api",
    }
