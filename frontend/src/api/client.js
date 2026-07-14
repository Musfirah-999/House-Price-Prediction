const API_BASE = import.meta.env.VITE_API_URL || "";

async function request(path, options = {}) {
  const response = await fetch(`${API_BASE}${path}`, {
    headers: {
      "Content-Type": "application/json",
      ...(options.headers || {}),
    },
    ...options,
  });

  if (!response.ok) {
    const error = await response.json().catch(() => ({}));
    throw new Error(error.detail || "Request failed");
  }

  return response.json();
}

export const api = {
  health: () => request("/api/health"),
  predict: (data) =>
    request("/api/predict", {
      method: "POST",
      body: JSON.stringify(data),
    }),
  metrics: () => request("/api/metrics"),
  scatter: () => request("/api/analytics/scatter"),
  comparison: (limit = 15) => request(`/api/analytics/comparison?limit=${limit}`),
  datasetOverview: () => request("/api/dataset/overview"),
  datasetPreview: (limit = 10) => request(`/api/dataset/preview?limit=${limit}`),
  priceDistribution: () => request("/api/dataset/price-distribution"),
};

export function formatCurrency(value) {
  return new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 0,
  }).format(value);
}
