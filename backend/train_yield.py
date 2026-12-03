"""Train and benchmark Crop Yield Regression, Crop Classification, and K-Means Clustering models
using the merged Bangladesh BBS/BMD + CRU seasonal climate datasets in backend/data/.
"""

import json
import math
from pathlib import Path
import joblib
import numpy as np
import pandas as pd
from sklearn.cluster import KMeans
from sklearn.compose import ColumnTransformer
from sklearn.ensemble import RandomForestClassifier, RandomForestRegressor
from sklearn.impute import SimpleImputer
from sklearn.linear_model import LinearRegression, LogisticRegression
from sklearn.metrics import (
    accuracy_score,
    f1_score,
    mean_absolute_error,
    r2_score,
    root_mean_squared_error,
    silhouette_score,
)
from sklearn.model_selection import train_test_split
from sklearn.naive_bayes import GaussianNB
from sklearn.neighbors import KNeighborsClassifier, KNeighborsRegressor
from sklearn.neural_network import MLPClassifier, MLPRegressor
from sklearn.pipeline import Pipeline
from sklearn.preprocessing import LabelEncoder, OneHotEncoder, StandardScaler
from sklearn.svm import SVC, SVR
from sklearn.tree import DecisionTreeClassifier, DecisionTreeRegressor
from xgboost import XGBRegressor

BASE_DIR = Path(__file__).resolve().parent
DATA_DIR = BASE_DIR / "data"
ARTIFACTS_DIR = BASE_DIR / "artifacts"

LONG_PATH = DATA_DIR / "crop_climate_long.csv"
CRU_PATH = DATA_DIR / "cru_crop_season_climate.csv"
CENTROIDS_PATH = DATA_DIR / "district_centroids.csv"


def estimate_rh_from_vp_temp(vp_hpa: pd.Series, temp_c: pd.Series) -> pd.Series:
    """Estimate relative humidity (%) from vapour pressure (hPa) and temperature (C) via Magnus formula."""
    sat_vp = 6.112 * np.exp((17.67 * temp_c) / (temp_c + 243.5))
    rh = 100.0 * (vp_hpa / np.maximum(sat_vp, 1e-6))
    return rh.clip(lower=15.0, upper=100.0)


def load_merged_dataset() -> pd.DataFrame:
    if not LONG_PATH.exists() or not CRU_PATH.exists():
        raise FileNotFoundError(
            f"Expected {LONG_PATH.name} and {CRU_PATH.name} inside {DATA_DIR}."
        )

    long_df = pd.read_csv(LONG_PATH)
    cru_df = pd.read_csv(CRU_PATH)

    merged = long_df.merge(
        cru_df,
        on=["district", "year", "crop"],
        how="inner",
        validate="one_to_one",
    )

    # Convert Jute bales/acre to metric tonnes/acre (1 bale = 180 kg = 0.18 t per data_dictionary.csv)
    merged["yield_t_per_acre"] = np.where(
        merged["yield_unit"] == "bales/acre",
        merged["yield"] * 0.18,
        merged["yield"],
    )

    # Engineered climate features (complete across all 40 years 1984-2023)
    merged["tmean_c"] = (merged["tmax_mean_c"] + merged["tmin_mean_c"]) / 2.0
    merged["temp_range_c"] = merged["tmax_mean_c"] - merged["tmin_mean_c"]
    merged["rain_per_wet_day"] = merged["rain_total_mm"] / np.maximum(
        merged["wet_days"], 1.0
    )
    merged["est_rh_pct"] = estimate_rh_from_vp_temp(
        merged["vapour_pressure_hpa"], merged["tmean_c"]
    )

    return merged


def train_kmeans_zones(df: pd.DataFrame) -> tuple[pd.DataFrame, dict]:
    """Cluster the 64 districts into agro-climatic zones using K-Means."""
    zone_features = [
        "latitude",
        "longitude",
        "altitude_m",
        "tmax_mean_c",
        "tmin_mean_c",
        "rain_total_mm",
        "vapour_pressure_hpa",
        "cloud_mean_okta",
        "wet_days",
    ]
    district_profile = df.groupby("district", as_index=False)[zone_features].mean()

    scaler = StandardScaler()
    X_scaled = scaler.fit_transform(district_profile[zone_features])

    best_k = 5
    best_sil = -1.0
    best_kmeans = None
    for k in (4, 5, 6):
        km = KMeans(n_clusters=k, random_state=42, n_init=20)
        labels = km.fit_predict(X_scaled)
        sil = float(silhouette_score(X_scaled, labels))
        if sil > best_sil:
            best_sil = sil
            best_k = k
            best_kmeans = km

    district_profile["agro_zone"] = [
        f"Zone-{int(lbl) + 1}" for lbl in best_kmeans.predict(X_scaled)
    ]
    zone_map = dict(zip(district_profile["district"], district_profile["agro_zone"]))
    df = df.copy()
    df["agro_zone"] = df["district"].map(zone_map)

    cluster_bundle = {
        "scaler": scaler,
        "kmeans": best_kmeans,
        "features": zone_features,
        "n_clusters": best_k,
        "silhouette_score": round(best_sil, 4),
        "district_zone_map": zone_map,
    }
    print(
        f"[K-Means] Optimal clusters k={best_k} | Silhouette Score: {best_sil:.4f}"
    )
    return df, cluster_bundle


def make_dense_preprocessor(cat_cols: list[str], num_cols: list[str]) -> ColumnTransformer:
    return ColumnTransformer(
        transformers=[
            (
                "cat",
                OneHotEncoder(handle_unknown="ignore", sparse_output=False),
                cat_cols,
            ),
            (
                "num",
                Pipeline(
                    steps=[
                        ("imputer", SimpleImputer(strategy="median")),
                        ("scaler", StandardScaler()),
                    ]
                ),
                num_cols,
            ),
        ]
    )


def train_yield_models(df: pd.DataFrame) -> tuple[dict, list[dict]]:
    """Train & benchmark regression models to predict yield_t_per_acre."""
    cat_cols = ["crop", "district", "agro_zone"]
    num_cols = [
        "year",
        "area_acres",
        "latitude",
        "longitude",
        "altitude_m",
        "tmax_mean_c",
        "tmin_mean_c",
        "tmean_c",
        "temp_range_c",
        "rain_total_mm",
        "vapour_pressure_hpa",
        "cloud_mean_okta",
        "wet_days",
        "rain_per_wet_day",
        "est_rh_pct",
    ]
    target = "yield_t_per_acre"

    clean_df = df.dropna(subset=cat_cols + num_cols + [target]).copy()
    X = clean_df[cat_cols + num_cols]
    y = clean_df[target].astype(float)

    # 80/20 stratified-by-crop random split
    X_train, X_test, y_train, y_test = train_test_split(
        X, y, test_size=0.2, random_state=42, stratify=clean_df["crop"]
    )

    # Also evaluate temporal generalization (train <= 2017, test >= 2018)
    train_mask = clean_df["year"] <= 2017
    test_mask = clean_df["year"] >= 2018

    regressors = {
        "Linear Regression": LinearRegression(),
        "KNN Regressor": KNeighborsRegressor(n_neighbors=7, weights="distance"),
        "Decision Tree": DecisionTreeRegressor(
            max_depth=14, min_samples_leaf=4, random_state=42
        ),
        "Random Forest": RandomForestRegressor(
            n_estimators=250, random_state=42, n_jobs=-1
        ),
        "SVM (SVR)": SVR(kernel="rbf", C=10.0, gamma="scale"),
        "ANN (MLPRegressor)": MLPRegressor(
            hidden_layer_sizes=(128, 64),
            max_iter=350,
            early_stopping=True,
            random_state=42,
        ),
        "XGBoost": XGBRegressor(
            n_estimators=350,
            learning_rate=0.05,
            max_depth=6,
            subsample=0.9,
            colsample_bytree=0.9,
            random_state=42,
            n_jobs=-1,
        ),
    }

    results = []
    best_name = None
    best_rmse = math.inf
    best_pipeline = None

    print("\n=== Crop Yield Regression Benchmark (12,800 rows, t/acre) ===")
    for name, est in regressors.items():
        pipe = Pipeline(
            steps=[
                ("prep", make_dense_preprocessor(cat_cols, num_cols)),
                ("model", est),
            ]
        )
        pipe.fit(X_train, y_train)
        preds = pipe.predict(X_test)
        rmse = float(root_mean_squared_error(y_test, preds))
        mae = float(mean_absolute_error(y_test, preds))
        r2 = float(r2_score(y_test, preds))

        # Temporal validation check
        temp_pipe = Pipeline(
            steps=[
                ("prep", make_dense_preprocessor(cat_cols, num_cols)),
                ("model", est),
            ]
        )
        temp_pipe.fit(X.loc[train_mask], y.loc[train_mask])
        temp_preds = temp_pipe.predict(X.loc[test_mask])
        temp_rmse = float(root_mean_squared_error(y.loc[test_mask], temp_preds))
        temp_r2 = float(r2_score(y.loc[test_mask], temp_preds))

        row = {
            "model": name,
            "test_rmse": round(rmse, 4),
            "test_mae": round(mae, 4),
            "test_r2": round(r2, 4),
            "temporal_2018_2023_rmse": round(temp_rmse, 4),
            "temporal_2018_2023_r2": round(temp_r2, 4),
        }
        results.append(row)
        print(
            f"{name:20s} | RMSE={rmse:.4f} | MAE={mae:.4f} | R2={r2:.4f} | "
            f"Temporal(2018-23) RMSE={temp_rmse:.4f} R2={temp_r2:.4f}"
        )

        if rmse < best_rmse:
            best_rmse = rmse
            best_name = name
            best_pipeline = pipe

    # Fit winning pipeline on 100% of dataset for production inference
    final_pipeline = Pipeline(
        steps=[
            ("prep", make_dense_preprocessor(cat_cols, num_cols)),
            ("model", regressors[best_name]),
        ]
    )
    final_pipeline.fit(X, y)

    # Per-crop RMSE and recent-year (2018-2023) baseline defaults for inference
    recent_df = clean_df[clean_df["year"] >= 2018]
    district_defaults = (
        recent_df.groupby("district")[
            [
                "latitude",
                "longitude",
                "altitude_m",
                "tmax_mean_c",
                "tmin_mean_c",
                "rain_total_mm",
                "vapour_pressure_hpa",
                "cloud_mean_okta",
                "wet_days",
                "area_acres",
            ]
        ]
        .mean()
        .to_dict(orient="index")
    )
    crop_defaults = (
        recent_df.groupby("crop")[
            [
                "tmax_mean_c",
                "tmin_mean_c",
                "rain_total_mm",
                "vapour_pressure_hpa",
                "cloud_mean_okta",
                "wet_days",
                "area_acres",
                "yield_t_per_acre",
            ]
        ]
        .mean()
        .to_dict(orient="index")
    )

    test_preds_best = best_pipeline.predict(X_test)
    crop_rmse = {}
    for crop_name in sorted(clean_df["crop"].unique()):
        mask = X_test["crop"] == crop_name
        crop_rmse[crop_name] = round(
            float(root_mean_squared_error(y_test[mask], test_preds_best[mask])), 3
        )

    yield_bundle = {
        "pipeline": final_pipeline,
        "best_model_name": best_name,
        "rmse": round(best_rmse, 4),
        "crop_rmse": crop_rmse,
        "cat_cols": cat_cols,
        "num_cols": num_cols,
        "max_year": int(clean_df["year"].max()),
        "district_defaults": district_defaults,
        "crop_defaults": crop_defaults,
        "all_benchmarks": results,
    }
    print(f"\n[Yield Winner] {best_name} (RMSE={best_rmse:.4f} t/acre)")
    return yield_bundle, results


def train_crop_classifiers(df: pd.DataFrame) -> tuple[dict, list[dict]]:
    """Train & benchmark classifiers predicting crop from seasonal climate & geo profile."""
    cat_cols = ["agro_zone"]
    num_cols = [
        "latitude",
        "longitude",
        "altitude_m",
        "tmax_mean_c",
        "tmin_mean_c",
        "tmean_c",
        "temp_range_c",
        "rain_total_mm",
        "vapour_pressure_hpa",
        "cloud_mean_okta",
        "wet_days",
        "est_rh_pct",
    ]
    target = "crop"

    clean_df = df.dropna(subset=cat_cols + num_cols + [target]).copy()
    X = clean_df[cat_cols + num_cols]
    encoder = LabelEncoder()
    y = encoder.fit_transform(clean_df[target])

    X_train, X_test, y_train, y_test = train_test_split(
        X, y, test_size=0.2, random_state=42, stratify=y
    )

    classifiers = {
        "Logistic Regression": LogisticRegression(max_iter=1200, random_state=42),
        "KNN Classifier": KNeighborsClassifier(n_neighbors=7, weights="distance"),
        "Decision Tree": DecisionTreeClassifier(max_depth=14, random_state=42),
        "Random Forest": RandomForestClassifier(
            n_estimators=200, random_state=42, n_jobs=-1
        ),
        "SVM (SVC)": SVC(kernel="rbf", C=5.0, probability=True, random_state=42),
        "Naive Bayes": GaussianNB(),
        "ANN (MLPClassifier)": MLPClassifier(
            hidden_layer_sizes=(128, 64),
            max_iter=300,
            early_stopping=True,
            random_state=42,
        ),
    }

    results = []
    best_name = None
    best_f1 = -1.0

    print("\n=== Crop Classification Benchmark (Seasonal Climate -> Crop) ===")
    for name, est in classifiers.items():
        pipe = Pipeline(
            steps=[
                ("prep", make_dense_preprocessor(cat_cols, num_cols)),
                ("model", est),
            ]
        )
        pipe.fit(X_train, y_train)
        preds = pipe.predict(X_test)
        acc = float(accuracy_score(y_test, preds))
        f1 = float(f1_score(y_test, preds, average="macro"))
        results.append(
            {"model": name, "accuracy": round(acc, 4), "macro_f1": round(f1, 4)}
        )
        print(f"{name:20s} | Accuracy={acc:.4f} | Macro-F1={f1:.4f}")

        if f1 > best_f1:
            best_f1 = f1
            best_name = name

    final_clf = Pipeline(
        steps=[
            ("prep", make_dense_preprocessor(cat_cols, num_cols)),
            ("model", classifiers[best_name]),
        ]
    )
    final_clf.fit(X, y)

    crop_bundle = {
        "pipeline": final_clf,
        "encoder": encoder,
        "best_model_name": best_name,
        "macro_f1": round(best_f1, 4),
        "cat_cols": cat_cols,
        "num_cols": num_cols,
        "all_benchmarks": results,
    }
    print(f"\n[Crop Classifier Winner] {best_name} (Macro-F1={best_f1:.4f})")
    return crop_bundle, results


def main() -> None:
    ARTIFACTS_DIR.mkdir(parents=True, exist_ok=True)
    df = load_merged_dataset()
    print(
        f"Loaded merged dataset: {len(df)} rows | Crops: {sorted(df['crop'].unique())} | "
        f"Districts: {df['district'].nunique()} | Years: {df['year'].min()}-{df['year'].max()}"
    )

    df_zoned, cluster_bundle = train_kmeans_zones(df)
    yield_bundle, yield_results = train_yield_models(df_zoned)
    crop_bundle, crop_results = train_crop_classifiers(df_zoned)

    joblib.dump(cluster_bundle, ARTIFACTS_DIR / "clustering_model.joblib")
    joblib.dump(yield_bundle, ARTIFACTS_DIR / "yield_model.joblib")
    joblib.dump(crop_bundle, ARTIFACTS_DIR / "seasonal_crop_model.joblib")

    metrics_payload = {
        "dataset_rows": int(len(df)),
        "crops": sorted(df["crop"].unique().tolist()),
        "districts": sorted(df["district"].unique().tolist()),
        "year_range": [int(df["year"].min()), int(df["year"].max())],
        "kmeans": {
            "n_clusters": cluster_bundle["n_clusters"],
            "silhouette_score": cluster_bundle["silhouette_score"],
        },
        "yield_regression": yield_results,
        "yield_winner": yield_bundle["best_model_name"],
        "yield_per_crop_rmse": yield_bundle["crop_rmse"],
        "crop_classification": crop_results,
        "crop_classifier_winner": crop_bundle["best_model_name"],
    }
    with open(ARTIFACTS_DIR / "benchmark_metrics.json", "w", encoding="utf-8") as f:
        json.dump(metrics_payload, f, indent=2)

    print(f"\nSaved artifacts to {ARTIFACTS_DIR}")


if __name__ == "__main__":
    main()
