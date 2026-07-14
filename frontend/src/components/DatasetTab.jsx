import {
  Bar,
  BarChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import MetricCard from "./MetricCard";
import { formatCurrency } from "../api/client";

function buildHistogram(prices, bins = 20) {
  const min = Math.min(...prices);
  const max = Math.max(...prices);
  const step = (max - min) / bins;
  const buckets = Array.from({ length: bins }, (_, index) => ({
    range: `${Math.round((min + step * index) / 1000000)}M`,
    count: 0,
  }));

  prices.forEach((price) => {
    const index = Math.min(Math.floor((price - min) / step), bins - 1);
    buckets[index].count += 1;
  });

  return buckets;
}

export default function DatasetTab({ overview, preview, prices, loading }) {
  if (loading) {
    return (
      <div className="glass-card text-center text-slate-300">
        Loading dataset...
      </div>
    );
  }

  const histogram = buildHistogram(prices);

  return (
    <div className="space-y-6">
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <MetricCard label="Rows" value={overview.rows.toLocaleString("en-IN")} />
        <MetricCard label="Columns" value={overview.columns} accent="violet" />
        <MetricCard
          label="Average Price"
          value={formatCurrency(overview.average_price)}
          accent="emerald"
        />
        <MetricCard label="Missing Values" value={overview.missing_values} />
      </div>

      <div className="grid gap-6 xl:grid-cols-2">
        <div className="glass-card overflow-x-auto">
          <h3 className="mb-4 text-lg font-semibold text-white">First 10 Listings</h3>
          <table className="min-w-full text-left text-sm">
            <thead className="border-b border-white/10 text-slate-400">
              <tr>
                <th className="px-3 py-2">Price</th>
                <th className="px-3 py-2">Area</th>
                <th className="px-3 py-2">Beds</th>
                <th className="px-3 py-2">Location</th>
              </tr>
            </thead>
            <tbody>
              {preview.map((row, index) => (
                <tr key={index} className="border-b border-white/5 text-slate-200">
                  <td className="px-3 py-2">{formatCurrency(row.price)}</td>
                  <td className="px-3 py-2">{row.area.toLocaleString("en-IN")}</td>
                  <td className="px-3 py-2">{row.bedrooms}</td>
                  <td className="px-3 py-2 capitalize">{row.furnishingstatus}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        <div className="glass-card">
          <h3 className="mb-4 text-lg font-semibold text-white">Price Distribution</h3>
          <div className="h-72 w-full sm:h-80">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={histogram}>
                <CartesianGrid strokeDasharray="3 3" stroke="rgba(148,163,184,0.15)" />
                <XAxis dataKey="range" stroke="#94a3b8" />
                <YAxis stroke="#94a3b8" />
                <Tooltip
                  contentStyle={{
                    background: "#0f172a",
                    border: "1px solid rgba(255,255,255,0.1)",
                    borderRadius: "12px",
                  }}
                />
                <Bar dataKey="count" fill="#818cf8" radius={[8, 8, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>
    </div>
  );
}
