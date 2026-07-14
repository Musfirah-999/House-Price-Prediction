import { useEffect, useState } from "react";
import { api, formatCurrency } from "./api/client";
import AnalyticsTab from "./components/AnalyticsTab";
import DatasetTab from "./components/DatasetTab";
import PredictTab from "./components/PredictTab";

const tabs = [
  { id: "predict", label: "Predict Price", icon: "🔮" },
  { id: "analytics", label: "Model Analytics", icon: "📊" },
  { id: "dataset", label: "Dataset", icon: "📋" },
];

export default function App() {
  const [activeTab, setActiveTab] = useState("predict");
  const [apiOnline, setApiOnline] = useState(false);
  const [predictLoading, setPredictLoading] = useState(false);
  const [predictError, setPredictError] = useState("");
  const [predictResult, setPredictResult] = useState(null);

  const [analyticsLoading, setAnalyticsLoading] = useState(true);
  const [metrics, setMetrics] = useState(null);
  const [scatter, setScatter] = useState(null);
  const [comparison, setComparison] = useState([]);

  const [datasetLoading, setDatasetLoading] = useState(true);
  const [overview, setOverview] = useState(null);
  const [preview, setPreview] = useState([]);
  const [prices, setPrices] = useState([]);

  useEffect(() => {
    api.health()
      .then(() => setApiOnline(true))
      .catch(() => setApiOnline(false));
  }, []);

  useEffect(() => {
    Promise.all([api.metrics(), api.scatter(), api.comparison()])
      .then(([metricsData, scatterData, comparisonData]) => {
        setMetrics(metricsData);
        setScatter(scatterData);
        setComparison(comparisonData);
      })
      .finally(() => setAnalyticsLoading(false));
  }, []);

  useEffect(() => {
    Promise.all([
      api.datasetOverview(),
      api.datasetPreview(),
      api.priceDistribution(),
    ])
      .then(([overviewData, previewData, priceData]) => {
        setOverview(overviewData);
        setPreview(previewData);
        setPrices(priceData.prices);
      })
      .finally(() => setDatasetLoading(false));
  }, []);

  const handlePredict = async (payload) => {
    setPredictLoading(true);
    setPredictError("");
    setPredictResult(null);

    try {
      const data = await api.predict(payload);
      setPredictResult({
        customFormatted: formatCurrency(data.custom_price),
        sklearnFormatted: formatCurrency(data.sklearn_price),
        differenceFormatted: formatCurrency(data.difference),
      });
    } catch (error) {
      setPredictError(
        error.message ||
          "Could not reach the backend. Start the API server and try again."
      );
    } finally {
      setPredictLoading(false);
    }
  };

  return (
    <div className="min-h-screen px-4 py-6 sm:px-6 lg:px-8">
      <div className="mx-auto max-w-7xl">
        <header className="glass-card mb-6 bg-gradient-to-r from-indigo-500/20 to-violet-500/10">
          <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
            <div>
              
              <h1 className="mt-1 text-3xl font-extrabold text-white sm:text-4xl">
                🏠 Housing Price Predictor
              </h1>
              
            </div>
            <div className="flex items-center gap-2 self-start rounded-full border border-white/10 bg-slate-950/50 px-4 py-2 text-sm">
              <span
                className={`h-2.5 w-2.5 rounded-full ${
                  apiOnline ? "bg-emerald-400" : "bg-red-400"
                }`}
              />
              <span className="text-slate-300">
                API {apiOnline ? "Connected" : "Offline"}
              </span>
            </div>
          </div>
        </header>

        <nav className="mb-6 flex flex-wrap gap-2 rounded-2xl border border-white/10 bg-slate-900/50 p-2">
          {tabs.map((tab) => (
            <button
              key={tab.id}
              type="button"
              onClick={() => setActiveTab(tab.id)}
              className={`tab-btn ${
                activeTab === tab.id ? "tab-btn-active" : "hover:bg-white/5"
              }`}
            >
              {tab.icon} {tab.label}
            </button>
          ))}
        </nav>

        {activeTab === "predict" && (
          <PredictTab
            onSubmit={handlePredict}
            loading={predictLoading}
            result={predictResult}
            error={predictError}
          />
        )}

        {activeTab === "analytics" && (
          <AnalyticsTab
            metrics={metrics}
            scatter={scatter}
            comparison={comparison}
            loading={analyticsLoading}
          />
        )}

        {activeTab === "dataset" && (
          <DatasetTab
            overview={overview}
            preview={preview}
            prices={prices}
            loading={datasetLoading}
          />
        )}
      </div>
    </div>
  );
}
