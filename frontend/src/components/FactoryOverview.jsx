import React from "react";

const fmt = (n, decimals = 1) => Number(n || 0).toFixed(decimals);
const fmtTime = (seconds) => {
  const h = Math.floor(seconds / 3600);
  const m = Math.floor((seconds % 3600) / 60);
  return `${h}h ${m}m`;
};

export default function FactoryOverview({ data }) {
  if (!data) return null;

  const stats = [
    {
      label: "Total Productive Time",
      value: fmtTime(data.total_productive_time_seconds),
      sub: "across all workers",
      color: "var(--accent-green)",
    },
    {
      label: "Avg. Utilization",
      value: `${fmt(data.average_utilization_percent)}%`,
      sub: "factory wide",
      color: data.average_utilization_percent >= 70 ? "var(--accent-green)" : "var(--accent-amber)",
    },
    {
      label: "Units Produced",
      value: data.total_units_produced.toLocaleString(),
      sub: "total today",
      color: "var(--accent-blue)",
    },
    {
      label: "Production Rate",
      value: `${fmt(data.production_rate_per_hour)}`,
      sub: "units / hour",
      color: "var(--accent-blue)",
    },
    {
      label: "Active Workers",
      value: `${data.active_workers} / ${data.active_workers + (6 - data.active_workers)}`,
      sub: "on floor",
      color: "var(--accent-green)",
    },
    {
      label: "Active Stations",
      value: `${data.active_stations} / 6`,
      sub: "running",
      color: "var(--accent-green)",
    },
  ];

  return (
    <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-3">
      {stats.map((stat, i) => (
        <div
          key={stat.label}
          className="card fade-up"
          style={{ animationDelay: `${i * 60}ms` }}
        >
          <p style={{ color: "var(--text-muted)", fontSize: "11px", textTransform: "uppercase", letterSpacing: "0.08em", marginBottom: "8px", fontFamily: "JetBrains Mono, monospace" }}>
            {stat.label}
          </p>
          <p style={{ color: stat.color, fontSize: "26px", fontWeight: 700, fontFamily: "Syne, sans-serif", lineHeight: 1 }}>
            {stat.value}
          </p>
          <p style={{ color: "var(--text-muted)", fontSize: "12px", marginTop: "4px" }}>{stat.sub}</p>
        </div>
      ))}
    </div>
  );
}
