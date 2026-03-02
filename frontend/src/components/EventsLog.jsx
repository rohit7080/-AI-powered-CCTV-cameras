import React, { useState } from "react";

const TYPE_COLORS = {
  working: "badge-working",
  idle: "badge-idle",
  product_count: "badge-product_count",
};

export default function EventsLog({ events = [] }) {
  const [filter, setFilter] = useState("all");

  const filtered = filter === "all" ? events : events.filter((e) => e.event_type === filter);

  return (
    <div className="card fade-up" style={{ animationDelay: "300ms" }}>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "16px" }}>
        <h2 style={{ fontFamily: "Syne, sans-serif", fontSize: "18px", fontWeight: 700, margin: 0 }}>
          Recent Events
          <span style={{ marginLeft: "10px", fontSize: "12px", color: "var(--text-muted)", fontFamily: "JetBrains Mono, monospace", fontWeight: 400 }}>
            (last {events.length})
          </span>
        </h2>
        <div style={{ display: "flex", gap: "6px" }}>
          {["all", "working", "idle", "product_count"].map((t) => (
            <button
              key={t}
              onClick={() => setFilter(t)}
              style={{
                padding: "4px 10px",
                borderRadius: "6px",
                fontSize: "12px",
                cursor: "pointer",
                border: "1px solid",
                borderColor: filter === t ? "var(--accent-green)" : "var(--border)",
                background: filter === t ? "rgba(74,222,128,0.1)" : "transparent",
                color: filter === t ? "var(--accent-green)" : "var(--text-muted)",
                fontFamily: "JetBrains Mono, monospace",
                transition: "all 0.15s",
              }}
            >
              {t === "product_count" ? "count" : t}
            </button>
          ))}
        </div>
      </div>

      <div style={{ maxHeight: "320px", overflowY: "auto" }}>
        <table style={{ width: "100%", borderCollapse: "collapse" }}>
          <thead style={{ position: "sticky", top: 0, background: "var(--bg-card)", zIndex: 1 }}>
            <tr style={{ borderBottom: "1px solid var(--border)" }}>
              {["Timestamp", "Worker", "Station", "Type", "Confidence", "Count"].map((col) => (
                <th key={col} style={{ padding: "6px 10px", textAlign: "left", fontSize: "11px", color: "var(--text-muted)", textTransform: "uppercase", letterSpacing: "0.07em", fontFamily: "JetBrains Mono, monospace", fontWeight: 500 }}>
                  {col}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {filtered.map((e) => (
              <tr key={e.id} style={{ borderBottom: "1px solid rgba(42,56,40,0.5)" }}>
                <td style={{ padding: "8px 10px", fontSize: "12px", color: "var(--text-muted)", fontFamily: "JetBrains Mono, monospace", whiteSpace: "nowrap" }}>
                  {new Date(e.timestamp).toLocaleTimeString()}
                </td>
                <td style={{ padding: "8px 10px", fontSize: "13px", fontFamily: "JetBrains Mono, monospace" }}>{e.worker_id}</td>
                <td style={{ padding: "8px 10px", fontSize: "13px", color: "var(--text-muted)", fontFamily: "JetBrains Mono, monospace" }}>{e.workstation_id}</td>
                <td style={{ padding: "8px 10px" }}>
                  <span className={`${TYPE_COLORS[e.event_type]}`} style={{ fontSize: "11px", padding: "2px 8px", borderRadius: "4px", fontFamily: "JetBrains Mono, monospace" }}>
                    {e.event_type}
                  </span>
                </td>
                <td style={{ padding: "8px 10px", fontSize: "12px", color: "var(--text-muted)", fontFamily: "JetBrains Mono, monospace" }}>
                  {e.confidence != null ? `${(e.confidence * 100).toFixed(0)}%` : "—"}
                </td>
                <td style={{ padding: "8px 10px", fontSize: "13px", fontFamily: "JetBrains Mono, monospace" }}>
                  {e.count > 0 ? e.count : "—"}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
