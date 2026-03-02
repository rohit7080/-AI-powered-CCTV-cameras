# 🏭 FactoryOS — AI Worker Productivity Dashboard

A production-style full-stack application that ingests AI-generated CCTV factory events and computes real-time worker, workstation, and factory-level productivity metrics.

---

## 📐 Architecture

```
AI CCTV (Edge) → POST /api/events → FastAPI → SQLite → Metrics Layer → React Dashboard
```

---

## 🛠 Tech Stack

| Layer       | Technology                    |
|-------------|-------------------------------|
| Backend     | Python 3.11 + FastAPI         |
| Database    | SQLite (via SQLAlchemy ORM)   |
| Frontend    | React 18 + Tailwind CSS + Recharts |
| Container   | Docker + docker-compose       |

---

## 🚀 Quick Start

### Option 1 — Docker (Recommended)

```bash
git clone https://github.com/YOUR_USERNAME/factory-productivity-dashboard.git
cd factory-productivity-dashboard
docker-compose up --build
```

- Frontend: http://localhost:5173
- API Docs: http://localhost:8000/docs

### Option 2 — Local Dev

**Backend:**
```bash
cd backend
pip install -r requirements.txt
uvicorn app.main:app --reload --port 8000
```

**Frontend:**
```bash
cd frontend
npm install
npm run dev
```

---

## 📊 Metrics Calculated

### Worker Level
| Metric            | Description                                    |
|-------------------|------------------------------------------------|
| Active Time       | Total seconds in `working` state               |
| Idle Time         | Total seconds in `idle` state                  |
| Utilization %     | Active / (Active + Idle) × 100                 |
| Units Produced    | Sum of `product_count` events                  |
| Units per Hour    | Units / Active Hours                           |

### Workstation Level
- Occupancy Time, Idle Time, Utilization %, Throughput

### Factory Level
- Total Productive Time, Average Utilization, Total Units, Production Rate/hr

---

## 🗄️ API Endpoints

| Method | Endpoint                    | Description                  |
|--------|-----------------------------|------------------------------|
| POST   | `/api/events`               | Ingest a single CCTV event   |
| GET    | `/api/events`               | List recent events           |
| GET    | `/api/metrics/workers`      | Worker-level metrics         |
| GET    | `/api/metrics/workstations` | Workstation-level metrics    |
| GET    | `/api/metrics/factory`      | Factory-level summary        |
| POST   | `/api/seed-data`            | Clear & reload demo data     |

Interactive docs: `http://localhost:8000/docs`

---

## 📦 Event Schema

```json
{
  "timestamp": "2024-01-15T09:30:00",
  "worker_id": "W1",
  "workstation_id": "S1",
  "event_type": "working",
  "confidence": 0.94,
  "count": 0,
  "model_version": "v1.0"
}
```

**event_type values:** `working` | `idle` | `product_count`

---

## 🧠 Core Assumptions

1. Events represent **state changes** — time between consecutive events defines duration.
2. All events are sorted by `timestamp ASC` before metric computation.
3. Duplicate events are rejected via a `UNIQUE` DB constraint on `(timestamp, worker_id, workstation_id, event_type)`.

---

## 🔐 Edge Case Handling

| Problem                | Solution                                          |
|------------------------|---------------------------------------------------|
| Intermittent camera    | Use event `timestamp`, not server receive time    |
| Duplicate events       | DB unique constraint + HTTP 409 response          |
| Out-of-order events    | Always `ORDER BY timestamp ASC` before computing  |
| Model versioning       | `model_version` field stored per event            |
| Model drift detection  | Monitor production rate drop > 20% (future alert) |

---

## 📁 Project Structure

```
factory-productivity-dashboard/
├── backend/
│   ├── app/
│   │   ├── main.py          # FastAPI app
│   │   ├── database.py      # SQLAlchemy engine
│   │   ├── models.py        # ORM models
│   │   ├── schemas.py       # Pydantic schemas
│   │   ├── routers/
│   │   │   ├── events.py    # Event ingestion
│   │   │   ├── metrics.py   # Metrics endpoints
│   │   │   └── seed.py      # Demo data seeder
│   │   └── services/
│   │       └── metrics_service.py  # Core calculation logic
│   ├── requirements.txt
│   └── Dockerfile
├── frontend/
│   ├── src/
│   │   ├── App.jsx
│   │   ├── api/index.js
│   │   └── components/
│   │       ├── FactoryOverview.jsx
│   │       ├── WorkerTable.jsx
│   │       ├── WorkstationTable.jsx
│   │       └── EventsLog.jsx
│   ├── Dockerfile
│   └── nginx.conf
├── docker-compose.yml
└── README.md
```

---

## 🔮 Scaling Strategy

**5 → 100+ cameras:**
- Add Kafka/RabbitMQ message queue
- Async event ingestion workers
- Horizontal backend scaling

**Multi-site:**
- Add `site_id` field to events
- Migrate to PostgreSQL
- Partition metrics per site
