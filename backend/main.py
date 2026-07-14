from functools import lru_cache
from typing import Literal

import pandas as pd
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel, Field

from model import (
    compute_metrics,
    load_and_prepare_data,
    load_raw_data,
    predict_price,
    train_models,
)

app = FastAPI(title="Housing Price Predictor API", version="1.0.0")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:5173", "http://127.0.0.1:5173"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


class PropertyInput(BaseModel):
    area: int = Field(..., ge=500, le=20000)
    bedrooms: int = Field(..., ge=1, le=6)
    bathrooms: int = Field(..., ge=1, le=4)
    stories: int = Field(..., ge=1, le=4)
    parking: int = Field(..., ge=0, le=3)
    mainroad: Literal["yes", "no"]
    guestroom: Literal["yes", "no"]
    basement: Literal["yes", "no"]
    hotwaterheating: Literal["yes", "no"]
    airconditioning: Literal["yes", "no"]
    prefarea: Literal["yes", "no"]
    furnishingstatus: Literal["furnished", "semi-furnished", "unfurnished"]


@lru_cache
def get_pipeline():
    raw_df, feature_columns, X, y = load_and_prepare_data()
    results = train_models(X, y)
    return {
        "raw_df": raw_df,
        "feature_columns": feature_columns,
        **results,
    }


@app.get("/api/health")
def health():
    return {"status": "ok", "message": "Housing Price Predictor API is running"}


@app.post("/api/predict")
def predict(property_data: PropertyInput):
    pipeline = get_pipeline()
    payload = property_data.model_dump()

    custom_price = predict_price(
        payload,
        pipeline["feature_columns"],
        pipeline["custom_model"],
    )
    sklearn_price = predict_price(
        payload,
        pipeline["feature_columns"],
        pipeline["sklearn_model"],
    )

    return {
        "custom_price": custom_price,
        "sklearn_price": sklearn_price,
        "difference": abs(custom_price - sklearn_price),
    }


@app.get("/api/metrics")
def metrics():
    pipeline = get_pipeline()
    return {
        "custom": compute_metrics(pipeline["y_test"], pipeline["custom_pred"]),
        "sklearn": compute_metrics(pipeline["y_test"], pipeline["sklearn_pred"]),
    }


@app.get("/api/analytics/scatter")
def scatter_data():
    pipeline = get_pipeline()
    return {
        "custom": {
            "actual": pipeline["y_test"].tolist(),
            "predicted": pipeline["custom_pred"].tolist(),
        },
        "sklearn": {
            "actual": pipeline["y_test"].tolist(),
            "predicted": pipeline["sklearn_pred"].tolist(),
        },
    }


@app.get("/api/analytics/comparison")
def comparison_data(limit: int = 15):
    pipeline = get_pipeline()
    comparison = pd.DataFrame(
        {
            "actual_price": pipeline["y_test"],
            "custom_price": pipeline["custom_pred"],
            "sklearn_price": pipeline["sklearn_pred"],
        }
    )
    return comparison.head(limit).to_dict(orient="records")


@app.get("/api/dataset/overview")
def dataset_overview():
    raw_df = load_raw_data()
    return {
        "rows": int(raw_df.shape[0]),
        "columns": int(raw_df.shape[1]),
        "average_price": float(raw_df["price"].mean()),
        "min_price": float(raw_df["price"].min()),
        "max_price": float(raw_df["price"].max()),
        "missing_values": int(raw_df.isnull().sum().sum()),
    }


@app.get("/api/dataset/preview")
def dataset_preview(limit: int = 10):
    raw_df = load_raw_data()
    return raw_df.head(limit).to_dict(orient="records")


@app.get("/api/dataset/price-distribution")
def price_distribution():
    raw_df = load_raw_data()
    return {"prices": raw_df["price"].tolist()}
