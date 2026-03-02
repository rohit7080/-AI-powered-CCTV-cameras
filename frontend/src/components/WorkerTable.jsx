import React, { useState } from "react";
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, Cell } from "recharts";

const fmtTime = (s) => {
  const h = Math.floor(s / 3600);
  const m = Math.floor((s % 3600) / 60);
  return `${h}h ${m}m`;
};

const UtilBar = ({ value }) => {
  const color = value >= 75 ? "var(--accent-green)" : value >= 50 ? "var(--accent-amber)" : "var(--accent-red)";
  return (
    <div style={{ display: "flex", alignItems: "center", gap: "8px" }}>
      <div style={{ flex: 1, height: "6px", background: "var(--border)", borderRadius: "3px", overflow: "hidden" }}>
        <div style={{ width: `${value}%`, height: "100%", background: color, borderRadius: "3px", transition: "width 0.6s ease" }} />
      </div>
      <span style={{ fontSize: "13px", color, fontFamily: "JetBrains Mono, monospace", minWidth: "42px" }}>
        {value.toFixed(1)}%
      </span>
    </div>
  );
};

export default function WorkerTable({ workers = [] }) {
  const [sortKey, setSortKey] = useState("utilization_percent");
  const sorted = [...workers].sort((a, b) => b[sortKey] - a[sortKey]);

  const chartData = sorted.map((w) => ({
    name: w.worker_id,
    units: w.units_produced,
    uph: w.units_per_hour,
  }));

  return (
    <div className="card fade-up" style={{ animationDelay: "100ms" }}>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "20px" }}>
        <h2 style={{ fontFamily: "Syne, sans-serif", fontSize: "18px", fontWeight: 700, margin: 0 }}>
          Worker Performance
        </h2>
        <select
          value={sortKey}
          onChange={(e) => setSortKey(e.target.value)}
          style={{ background: "var(--bg-panel)", border: "1px solid var(--border)", color: "var(--text-primary)", borderRadius: "6px", padding: "4px 10px", fontSize: "13px", cursor: "pointer" }}
        >
          <option value="utilization_percent">Sort: Utilization</option>
          <option value="units_produced">Sort: Units Produced</option>
          <option value="units_per_hour">Sort: Units / Hour</option>
        </select>
      </div>

      <div style={{ overflowX: "auto" }}>
        <table style={{ width: "100%", borderCollapse: "collapse" }}>
          <thead>
            <tr style={{ borderBottom: "1px solid var(--border)" }}>
              {["Worker", "Station Match", "Active Time", "Idle Time", "Utilization", "Units", "UPH"].map((col) => (
                <th key={col} style={{ padding: "8px 12px", textAlign: "left", fontSize: "11px", color: "var(--text-muted)", textTransform: "uppercase", letterSpacing: "0.08em", fontFamily: "JetBrains Mono, monospace", fontWeight: 500 }}>
                  {col}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {sorted.map((w, i) => (
              <tr key={w.worker_id} style={{ borderBottom: "1px solid var(--border)", opacity: 0, animation: `fadeUp 0.3s ease ${i * 50}ms forwards` }}>
                <td style={{ padding: "12px" }}>
                  <div style={{ fontWeight: 600, fontFamily: "Syne, sans-serif" }}>{w.name}</div>
                  <div style={{ fontSize: "12px", color: "var(--text-muted)", fontFamily: "JetBrains Mono, monospace" }}>{w.worker_id}</div>
                </td>
                <td style={{ padding: "12px", fontSize: "13px", color: "var(--text-muted)", fontFamily: "JetBrains Mono, monospace" }}>
                  {w.worker_id.replace("W", "S")}
                </td>
                <td style={{ padding: "12px", fontSize: "13px", color: "var(--accent-green)", fontFamily: "JetBrains Mono, monospace" }}>
                  {fmtTime(w.active_time_seconds)}
                </td>
                <td style={{ padding: "12px", fontSize: "13px", color: "var(--accent-amber)", fontFamily: "JetBrains Mono, monospace" }}>
                  {fmtTime(w.idle_time_seconds)}
                </td>
                <td style={{ padding: "12px", minWidth: "160px" }}>
                  <UtilBar value={w.utilization_percent} />
                </td>
                <td style={{ padding: "12px", fontSize: "14px", fontWeight: 600, fontFamily: "JetBrains Mono, monospace" }}>
                  {w.units_produced}
                </td>
                <td style={{ padding: "12px", fontSize: "13px", color: "var(--accent-blue)", fontFamily: "JetBrains Mono, monospace" }}>
                  {w.units_per_hour.toFixed(1)}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <div style={{ marginTop: "24px", height: "160px" }}>
        <p style={{ fontSize: "12px", color: "var(--text-muted)", marginBottom: "8px", fontFamily: "JetBrains Mono, monospace", textTransform: "uppercase", letterSpacing: "0.08em" }}>Units Produced by Worker</p>
        <ResponsiveContainer width="100%" height="100%">
          <BarChart data={chartData} barSize={22}>
            <XAxis dataKey="name" tick={{ fill: "var(--text-muted)", fontSize: 12 }} axisLine={false} tickLine={false} />
            <YAxis tick={{ fill: "var(--text-muted)", fontSize: 11 }} axisLine={false} tickLine={false} width={30} />
            <Tooltip
              contentStyle={{ background: "var(--bg-panel)", border: "1px solid var(--border)", borderRadius: "8px", fontSize: "13px" }}
              cursor={{ fill: "rgba(255,255,255,0.03)" }}
            />
            <Bar dataKey="units" radius={[4, 4, 0, 0]}>
              {chartData.map((_, idx) => (
                <Cell key={idx} fill={idx === 0 ? "var(--accent-green)" : "rgba(74,222,128,0.4)"} />
              ))}
            </Bar>
          </BarChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
}
