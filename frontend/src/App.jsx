import { useState, useEffect, useCallback } from "react";
import {
  seedData,
  getWorkerMetrics,
  getWorkstationMetrics,
  getFactoryMetrics,
  getEvents,
} from "./api";
import FactoryOverview from "./components/FactoryOverview";
import WorkerTable from "./components/WorkerTable";
import WorkstationTable from "./components/WorkstationTable";
import EventsLog from "./components/EventsLog";

function Spinner() {
  return (
    <div style={{ display: "flex", alignItems: "center", justifyContent: "center", height: "200px" }}>
      <div style={{ width: "32px", height: "32px", border: "3px solid var(--border)", borderTopColor: "var(--accent-green)", borderRadius: "50%", animation: "spin 0.7s linear infinite" }} />
      <style>{`@keyframes spin { to { transform: rotate(360deg); } }`}</style>
    </div>
  );
}

export default function App() {
  const [factory, setFactory] = useState(null);
  const [workers, setWorkers] = useState([]);
  const [stations, setStations] = useState([]);
  const [events, setEvents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [seeding, setSeeding] = useState(false);
  const [error, setError] = useState(null);
  const [lastRefresh, setLastRefresh] = useState(null);

  const loadAll = useCallback(async () => {
    try {
      setError(null);
      const [f, w, s, e] = await Promise.all([
        getFactoryMetrics(),
        getWorkerMetrics(),
        getWorkstationMetrics(),
        getEvents({ limit: 100 }),
      ]);
      setFactory(f.data);
      setWorkers(w.data);
      setStations(s.data);
      setEvents(e.data);
      setLastRefresh(new Date());
    } catch (err) {
      setError("Could not reach the API. Make sure the backend is running.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadAll();
    const interval = setInterval(loadAll, 30000);
    return () => clearInterval(interval);
  }, [loadAll]);

  const handleSeed = async () => {
    setSeeding(true);
    try {
      await seedData();
      await loadAll();
    } catch {
      setError("Seed failed.");
    } finally {
      setSeeding(false);
    }
  };

  return (
    <div style={{ minHeight: "100vh", background: "var(--bg-deep)" }}>
      {/* Header */}
      <header style={{ borderBottom: "1px solid var(--border)", padding: "16px 32px", display: "flex", justifyContent: "space-between", alignItems: "center", background: "var(--bg-card)", position: "sticky", top: 0, zIndex: 10 }}>
        <div style={{ display: "flex", alignItems: "center", gap: "14px" }}>
          <div style={{ display: "flex", alignItems: "center", gap: "8px" }}>
            <div className="pulse-dot" />
            <span style={{ fontFamily: "Syne, sans-serif", fontWeight: 800, fontSize: "18px", letterSpacing: "-0.02em" }}>
              FACTORY<span style={{ color: "var(--accent-green)" }}>OS</span>
            </span>
          </div>
          <span style={{ color: "var(--border)", fontSize: "18px" }}>|</span>
          <span style={{ fontSize: "13px", color: "var(--text-muted)", fontFamily: "JetBrains Mono, monospace" }}>
            Productivity Dashboard
          </span>
        </div>

        <div style={{ display: "flex", gap: "10px", alignItems: "center" }}>
          {lastRefresh && (
            <span style={{ fontSize: "11px", color: "var(--text-muted)", fontFamily: "JetBrains Mono, monospace" }}>
              Updated {lastRefresh.toLocaleTimeString()}
            </span>
          )}
          <button
            onClick={loadAll}
            disabled={loading}
            style={{ padding: "6px 14px", borderRadius: "7px", fontSize: "13px", cursor: "pointer", background: "transparent", border: "1px solid var(--border)", color: "var(--text-muted)", transition: "all 0.15s" }}
            onMouseEnter={(e) => { e.target.style.borderColor = "var(--accent-green)"; e.target.style.color = "var(--accent-green)"; }}
            onMouseLeave={(e) => { e.target.style.borderColor = "var(--border)"; e.target.style.color = "var(--text-muted)"; }}
          >
            ↻ Refresh
          </button>
          <button
            onClick={handleSeed}
            disabled={seeding}
            style={{ padding: "6px 16px", borderRadius: "7px", fontSize: "13px", cursor: "pointer", background: seeding ? "rgba(74,222,128,0.15)" : "var(--accent-green)", border: "none", color: seeding ? "var(--accent-green)" : "#000", fontWeight: 600, fontFamily: "Syne, sans-serif", transition: "all 0.15s" }}
          >
            {seeding ? "Seeding..." : "⚡ Seed Data"}
          </button>
        </div>
      </header>

      <main style={{ padding: "28px 32px", maxWidth: "1600px", margin: "0 auto", display: "flex", flexDirection: "column", gap: "20px" }}>
        {error && (
          <div style={{ background: "rgba(248,113,113,0.1)", border: "1px solid rgba(248,113,113,0.3)", borderRadius: "10px", padding: "14px 18px", color: "var(--accent-red)", fontSize: "14px" }}>
            ⚠ {error}
          </div>
        )}

        {loading ? (
          <Spinner />
        ) : (
          <>
            {/* Section: Factory Overview */}
            <section>
              <SectionLabel text="Factory Overview" />
              <FactoryOverview data={factory} />
            </section>

            {/* Section: Worker Performance */}
            <section>
              <SectionLabel text="Worker Performance" />
              <WorkerTable workers={workers} />
            </section>

            {/* Section: Workstations */}
            <section>
              <SectionLabel text="Workstations" />
              <WorkstationTable stations={stations} />
            </section>

            {/* Section: Events */}
            <section>
              <SectionLabel text="Event Stream" />
              <EventsLog events={events} />
            </section>
          </>
        )}
      </main>
    </div>
  );
}

function SectionLabel({ text }) {
  return (
    <p style={{ fontSize: "11px", fontFamily: "JetBrains Mono, monospace", color: "var(--text-muted)", textTransform: "uppercase", letterSpacing: "0.1em", marginBottom: "10px", marginTop: 0 }}>
      — {text}
    </p>
  );
}
