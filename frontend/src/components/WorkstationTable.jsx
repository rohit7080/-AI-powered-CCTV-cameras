import React from "react";
import { RadialBarChart, RadialBar, ResponsiveContainer, Tooltip } from "recharts";

const fmtTime = (s) => {
  const h = Math.floor(s / 3600);
  const m = Math.floor((s % 3600) / 60);
  return `${h}h ${m}m`;
};

function UtilRing({ value }) {
  const color = value >= 75 ? "var(--accent-green)" : value >= 50 ? "var(--accent-amber)" : "var(--accent-red)";
  return (
    <div style={{ position: "relative", width: "56px", height: "56px" }}>
      <svg viewBox="0 0 56 56" style={{ transform: "rotate(-90deg)", width: "100%", height: "100%" }}>
        <circle cx="28" cy="28" r="22" fill="none" stroke="var(--border)" strokeWidth="5" />
        <circle
          cx="28" cy="28" r="22"
          fill="none"
          stroke={color}
          strokeWidth="5"
          strokeDasharray={`${2 * Math.PI * 22}`}
          strokeDashoffset={`${2 * Math.PI * 22 * (1 - value / 100)}`}
          strokeLinecap="round"
          style={{ transition: "stroke-dashoffset 0.8s ease" }}
        />
      </svg>
      <div style={{ position: "absolute", inset: 0, display: "flex", alignItems: "center", justifyContent: "center", fontSize: "11px", fontFamily: "JetBrains Mono, monospace", fontWeight: 600, color }}>
        {Math.round(value)}%
      </div>
    </div>
  );
}

export default function WorkstationTable({ stations = [] }) {
  return (
    <div className="card fade-up" style={{ animationDelay: "200ms" }}>
      <h2 style={{ fontFamily: "Syne, sans-serif", fontSize: "18px", fontWeight: 700, marginBottom: "20px", marginTop: 0 }}>
        Workstation Status
      </h2>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3" style={{ gap: "12px" }}>
        {stations.map((s, i) => (
          <div
            key={s.station_id}
            style={{
              background: "var(--bg-panel)",
              border: "1px solid var(--border)",
              borderRadius: "10px",
              padding: "16px",
              display: "flex",
              gap: "14px",
              alignItems: "center",
              animation: `fadeUp 0.3s ease ${i * 60}ms forwards`,
              opacity: 0,
            }}
          >
            <UtilRing value={s.utilization_percent} />
            <div style={{ flex: 1, minWidth: 0 }}>
              <div style={{ fontWeight: 600, fontFamily: "Syne, sans-serif", fontSize: "14px", whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}>
                {s.name}
              </div>
              <div style={{ fontSize: "11px", color: "var(--text-muted)", fontFamily: "JetBrains Mono, monospace", marginTop: "2px" }}>
                {s.station_id}
              </div>
              <div style={{ display: "flex", gap: "12px", marginTop: "8px" }}>
                <div>
                  <div style={{ fontSize: "10px", color: "var(--text-muted)", textTransform: "uppercase", letterSpacing: "0.06em" }}>Occupancy</div>
                  <div style={{ fontSize: "13px", color: "var(--accent-green)", fontFamily: "JetBrains Mono, monospace" }}>{fmtTime(s.occupancy_seconds)}</div>
                </div>
                <div>
                  <div style={{ fontSize: "10px", color: "var(--text-muted)", textTransform: "uppercase", letterSpacing: "0.06em" }}>Throughput</div>
                  <div style={{ fontSize: "13px", color: "var(--accent-blue)", fontFamily: "JetBrains Mono, monospace" }}>{s.throughput} units</div>
                </div>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
