"""Train the Crop Yield regression model."""

from pathlib import Path
import joblib
import pandas as pd
from sklearn.compose import ColumnTransformer
from sklearn.metrics import mean_absolute_error, r2_score, root_mean_squared_error
from sklearn.model_selection import train_test_split
from sklearn.pipeline import Pipeline
from sklearn.preprocessing import OneHotEncoder
from xgboost import XGBRegressor

BASE_DIR = Path(__file__).resolve().parent
DATA_PATH = BASE_DIR / "data" / "crop_yield.csv"
OUT_PATH = BASE_DIR / "artifacts" / "yield_model.joblib"

CANDIDATE_CAT = ["Crop", "Season", "Soil Type"]
CANDIDATE_NUM = ["Area", "Rainfall", "Annual_Rainfall", "Temperature", "N", "P", "K", "Fertilizer"]
TARGET = "Yield"


def main() -> None:
    if not DATA_PATH.exists():
        raise FileNotFoundError(
            f"Dataset not found at {DATA_PATH}. Place crop_yield.csv in backend/data/."
        )

    df = pd.read_csv(DATA_PATH)
    if TARGET not in df.columns:
        raise ValueError(f"Expected target column '{TARGET}' in {DATA_PATH}.")

    cat_cols = [col for col in CANDIDATE_CAT if col in df.columns]
    num_cols = [col for col in CANDIDATE_NUM if col in df.columns]
    if not cat_cols and not num_cols:
        raise ValueError("No recognized feature columns found in crop_yield.csv.")

    df = df.dropna(subset=cat_cols + num_cols + [TARGET])
    X = df[cat_cols + num_cols]
    y = df[TARGET].astype(float)

    X_train, X_test, y_train, y_test = train_test_split(
        X, y, test_size=0.2, random_state=42
    )

    preprocessor = ColumnTransformer(
        transformers=[
            ("cat", OneHotEncoder(handle_unknown="ignore"), cat_cols),
            ("num", "passthrough", num_cols),
        ]
    )

    pipeline = Pipeline(
        steps=[
            ("prep", preprocessor),
            (
                "reg",
                XGBRegressor(
                    n_estimators=300,
                    learning_rate=0.05,
                    max_depth=6,
                    subsample=0.9,
                    random_state=42,
                ),
            ),
        ]
    )

    pipeline.fit(X_train, y_train)
    preds = pipeline.predict(X_test)

    rmse = float(root_mean_squared_error(y_test, preds))
    mae = float(mean_absolute_error(y_test, preds))
    r2 = float(r2_score(y_test, preds))
    print(f"RMSE: {rmse:.3f} | MAE: {mae:.3f} | R2: {r2:.3f}")

    OUT_PATH.parent.mkdir(parents=True, exist_ok=True)
    joblib.dump(
        {
            "pipeline": pipeline,
            "rmse": rmse,
            "cat_cols": cat_cols,
            "num_cols": num_cols,
        },
        OUT_PATH,
    )
    print(f"Saved crop yield model to {OUT_PATH}")


if __name__ == "__main__":
    main()
