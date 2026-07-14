# ==============================
# 1. IMPORT LIBRARIES
# ==============================

import pandas as pd
import numpy as np
import matplotlib.pyplot as plt

from sklearn.model_selection import train_test_split
from sklearn.metrics import mean_absolute_error, mean_squared_error, r2_score
from sklearn.linear_model import LinearRegression


# ==============================
# 2. CUSTOM LINEAR REGRESSION MODEL
# ==============================

class PricePred:
    
    def __init__(self):
        self.coef_ = None
        self.intercept_ = None

    def fit(self, X_train, y_train):

        # Add column of 1s for intercept
        X_train = np.insert(X_train, 0, 1, axis=1)

        # Normal Equation using pseudo-inverse
        betas = np.linalg.pinv(X_train.T @ X_train) @ X_train.T @ y_train

        self.intercept_ = betas[0]
        self.coef_ = betas[1:]

    def predict(self, X_test):

        y_pred = X_test @ self.coef_ + self.intercept_

        return y_pred


# ==============================
# 3. LOAD DATASET
# ==============================

df = pd.read_csv("Housing.csv")


# ==============================
# 4. BASIC EDA
# ==============================

print("First 5 rows:")
print(df.head())

print("\nDataset Shape:")
print(df.shape)

print("\nDataset Information:")
df.info()

print("\nStatistical Summary:")
print(df.describe())

print("\nMissing Values:")
print(df.isnull().sum())


# ==============================
# 5. ENCODE CATEGORICAL COLUMNS
# ==============================

df = pd.get_dummies(df, drop_first=True).astype(int)

print("\nDataset after Encoding:")
print(df.head())


# ==============================
# 6. SEPARATE FEATURES AND TARGET
# ==============================

X = df.iloc[:, 1:].values
y = df.iloc[:, 0].values

print("\nX Shape:", X.shape)
print("y Shape:", y.shape)


# ==============================
# 7. TRAIN TEST SPLIT
# ==============================

X_train, X_test, y_train, y_test = train_test_split(
    X,
    y,
    test_size=0.2,
    random_state=2
)

print("\nTraining Data Shape:", X_train.shape)
print("Testing Data Shape:", X_test.shape)


# ==============================
# 8. TRAIN CUSTOM MODEL
# ==============================

PP = PricePred()

PP.fit(X_train, y_train)

y_pred = PP.predict(X_test)


# ==============================
# 9. ACTUAL VS PREDICTED
# ==============================

results = pd.DataFrame({
    "Actual Price": y_test,
    "Predicted Price": y_pred
})

print("\nActual vs Predicted:")
print(results.head(10))


# ==============================
# 10. MODEL EVALUATION
# ==============================

mae = mean_absolute_error(y_test, y_pred)

mse = mean_squared_error(y_test, y_pred)

rmse = np.sqrt(mse)

r2 = r2_score(y_test, y_pred)


print("\n========== CUSTOM MODEL RESULTS ==========")

print("MAE:", mae)

print("MSE:", mse)

print("RMSE:", rmse)

print("R² Score:", r2)


# ==============================
# 11. ACTUAL VS PREDICTED GRAPH
# ==============================

plt.figure(figsize=(8, 6))

plt.scatter(y_test, y_pred)

# Perfect prediction reference line
min_price = min(y_test.min(), y_pred.min())
max_price = max(y_test.max(), y_pred.max())

plt.plot(
    [min_price, max_price],
    [min_price, max_price],
    linestyle="--"
)

plt.xlabel("Actual Price")
plt.ylabel("Predicted Price")
plt.title("Actual Price vs Predicted Price")

plt.show()


# ==============================
# 12. COMPARE WITH SKLEARN
# ==============================

lr = LinearRegression()

lr.fit(X_train, y_train)

sklearn_pred = lr.predict(X_test)


print("\n========== SKLEARN MODEL RESULTS ==========")

print(
    "MAE:",
    mean_absolute_error(y_test, sklearn_pred)
)

print(
    "RMSE:",
    np.sqrt(mean_squared_error(y_test, sklearn_pred))
)

print(
    "R² Score:",
    r2_score(y_test, sklearn_pred)
)


# ==============================
# 13. COMPARE CUSTOM VS SKLEARN
# ==============================

comparison = pd.DataFrame({
    "Actual Price": y_test,
    "Custom Model": y_pred,
    "Sklearn Model": sklearn_pred
})

print("\nCustom Model vs Sklearn Model:")

print(comparison.head(10))

print("\nTip: Run the web UI with:")
print("  Backend:  cd backend && uvicorn main:app --reload")
print("  Frontend: cd frontend && npm install && npm run dev")