export default function MetricCard({ label, value, accent = "indigo" }) {
  const accentClasses = {
    indigo: "border-indigo-400/20",
    emerald: "border-emerald-400/20",
    violet: "border-violet-400/20",
  };

  return (
    <div className={`glass-card text-center ${accentClasses[accent]}`}>
      <p className="text-xs font-semibold uppercase tracking-wider text-slate-400">
        {label}
      </p>
      <p className="mt-2 text-xl font-bold text-white sm:text-2xl">{value}</p>
    </div>
  );
}
