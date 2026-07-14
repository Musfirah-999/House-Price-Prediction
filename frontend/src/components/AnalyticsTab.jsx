import {
  CartesianGrid,
  ResponsiveContainer,
  Scatter,
  ScatterChart,
  Tooltip,
  XAxis,
  YAxis,
  ZAxis,
} from "recharts";
import MetricCard from "./MetricCard";
import { formatCurrency } from "../api/client";

function ScatterPanel({ title, data, color }) {
  const points = data.actual.map((actual, index) => ({
    actual,
    predicted: data.predicted[index],
  }));

  return (
    <div className="glass-card">
      <h3 className="mb-4 text-lg font-semibold text-white">{title}</h3>
      <div className="h-72 w-full sm:h-80">
        <ResponsiveContainer width="100%" height="100%">
          <ScatterChart margin={{ top: 10, right: 10, bottom: 10, left: 10 }}>
            <CartesianGrid strokeDasharray="3 3" stroke="rgba(148,163,184,0.15)" />
            <XAxis
              type="number"
              dataKey="actual"
              name="Actual"
              tickFormatter={(value) => `${Math.round(value / 1000000)}M`}
              stroke="#94a3b8"
            />
            <YAxis
              type="number"
              dataKey="predicted"
              name="Predicted"
              tickFormatter={(value) => `${Math.round(value / 1000000)}M`}
              stroke="#94a3b8"
            />
            <ZAxis range={[60, 60]} />
            <Tooltip
              cursor={{ strokeDasharray: "3 3" }}
              formatter={(value) => formatCurrency(value)}
              contentStyle={{
                background: "#0f172a",
                border: "1px solid rgba(255,255,255,0.1)",
                borderRadius: "12px",
              }}
            />
            <Scatter data={points} fill={color} />
          </ScatterChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
}

export default function AnalyticsTab({ metrics, scatter, comparison, loading }) {
  if (loading) {
    return (
      <div className="glass-card text-center text-slate-300">
        Loading analytics...
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-xl font-bold text-white">Custom Model Performance</h2>
        <div className="mt-4 grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
          <MetricCard label="MAE" value={formatCurrency(metrics.custom.mae)} />
          <MetricCard label="RMSE" value={formatCurrency(metrics.custom.rmse)} accent="violet" />
          <MetricCard label="R² Score" value={metrics.custom.r2.toFixed(4)} accent="emerald" />
          <MetricCard label="MSE" value={metrics.custom.mse.toLocaleString("en-IN")} />
        </div>
      </div>

      <div>
        <h2 className="text-xl font-bold text-white">Scikit-learn Performance</h2>
        <div className="mt-4 grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
          <MetricCard label="MAE" value={formatCurrency(metrics.sklearn.mae)} />
          <MetricCard label="RMSE" value={formatCurrency(metrics.sklearn.rmse)} accent="violet" />
          <MetricCard label="R² Score" value={metrics.sklearn.r2.toFixed(4)} accent="emerald" />
          <MetricCard label="MSE" value={metrics.sklearn.mse.toLocaleString("en-IN")} />
        </div>
      </div>

      <div className="grid gap-6 xl:grid-cols-2">
        <ScatterPanel
          title="Custom Model — Actual vs Predicted"
          data={scatter.custom}
          color="#818cf8"
        />
        <ScatterPanel
          title="Scikit-learn — Actual vs Predicted"
          data={scatter.sklearn}
          color="#34d399"
        />
      </div>

      <div className="glass-card overflow-x-auto">
        <h3 className="mb-4 text-lg font-semibold text-white">
          Sample Predictions (Test Set)
        </h3>
        <table className="min-w-full text-left text-sm">
          <thead className="border-b border-white/10 text-slate-400">
            <tr>
              <th className="px-3 py-2">Actual</th>
              <th className="px-3 py-2">Custom</th>
              <th className="px-3 py-2">Sklearn</th>
            </tr>
          </thead>
          <tbody>
            {comparison.map((row, index) => (
              <tr key={index} className="border-b border-white/5 text-slate-200">
                <td className="px-3 py-2">{formatCurrency(row.actual_price)}</td>
                <td className="px-3 py-2">{formatCurrency(row.custom_price)}</td>
                <td className="px-3 py-2">{formatCurrency(row.sklearn_price)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
