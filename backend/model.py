from pathlib import Path

import numpy as np
import pandas as pd
from sklearn.linear_model import LinearRegression
from sklearn.metrics import mean_absolute_error, mean_squared_error, r2_score
from sklearn.model_selection import train_test_split


DATA_PATH = Path(__file__).resolve().parent.parent / "Housing.csv"


class PricePred:
    def __init__(self):
        self.coef_ = None
        self.intercept_ = None

    def fit(self, X_train, y_train):
        X_train = np.insert(X_train, 0, 1, axis=1)
        betas = np.linalg.pinv(X_train.T @ X_train) @ X_train.T @ y_train
        self.intercept_ = betas[0]
        self.coef_ = betas[1:]

    def predict(self, X_test):
        return X_test @ self.coef_ + self.intercept_


def load_raw_data():
    return pd.read_csv(DATA_PATH)


def load_and_prepare_data():
    raw_df = load_raw_data()
    encoded_df = pd.get_dummies(raw_df, drop_first=True).astype(int)
    feature_columns = encoded_df.columns[1:].tolist()
    X = encoded_df.iloc[:, 1:].values
    y = encoded_df.iloc[:, 0].values
    return raw_df, feature_columns, X, y


def train_models(X, y, test_size=0.2, random_state=2):
    X_train, X_test, y_train, y_test = train_test_split(
        X, y, test_size=test_size, random_state=random_state
    )

    custom_model = PricePred()
    custom_model.fit(X_train, y_train)
    custom_pred = custom_model.predict(X_test)

    sklearn_model = LinearRegression()
    sklearn_model.fit(X_train, y_train)
    sklearn_pred = sklearn_model.predict(X_test)

    return {
        "X_test": X_test,
        "y_test": y_test,
        "custom_model": custom_model,
        "sklearn_model": sklearn_model,
        "custom_pred": custom_pred,
        "sklearn_pred": sklearn_pred,
    }


def compute_metrics(y_true, y_pred):
    mse = mean_squared_error(y_true, y_pred)
    return {
        "mae": float(mean_absolute_error(y_true, y_pred)),
        "mse": float(mse),
        "rmse": float(np.sqrt(mse)),
        "r2": float(r2_score(y_true, y_pred)),
    }


def encode_input(raw_input, feature_columns):
    row = pd.DataFrame([raw_input])
    encoded = pd.get_dummies(row, drop_first=True).astype(int)
    encoded = encoded.reindex(columns=feature_columns, fill_value=0)
    return encoded.values


def predict_price(raw_input, feature_columns, model):
    features = encode_input(raw_input, feature_columns)
    return float(model.predict(features)[0])
