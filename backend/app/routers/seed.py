from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session
from app.database import get_db
from app import models
from datetime import datetime, timedelta
import random

router = APIRouter()

WORKERS = [
    {"worker_id": "W1", "name": "Arjun Sharma"},
    {"worker_id": "W2", "name": "Priya Mehta"},
    {"worker_id": "W3", "name": "Rahul Singh"},
    {"worker_id": "W4", "name": "Sneha Patel"},
    {"worker_id": "W5", "name": "Vikram Nair"},
    {"worker_id": "W6", "name": "Divya Rao"},
]

STATIONS = [
    {"station_id": "S1", "name": "Assembly Line A"},
    {"station_id": "S2", "name": "Assembly Line B"},
    {"station_id": "S3", "name": "Quality Check"},
    {"station_id": "S4", "name": "Packaging Unit"},
    {"station_id": "S5", "name": "Welding Bay"},
    {"station_id": "S6", "name": "Dispatch Zone"},
]


def _generate_events(worker_id: str, station_id: str, base_time: datetime):
    events = []
    current_time = base_time

    for _ in range(16):
        # working block
        events.append({
            "timestamp": current_time,
            "worker_id": worker_id,
            "workstation_id": station_id,
            "event_type": "working",
            "confidence": round(random.uniform(0.82, 0.99), 2),
            "count": 0,
            "model_version": "v1.0",
        })
        current_time += timedelta(minutes=random.randint(15, 30))

        # product count mid-working
        events.append({
            "timestamp": current_time,
            "worker_id": worker_id,
            "workstation_id": station_id,
            "event_type": "product_count",
            "confidence": round(random.uniform(0.90, 0.99), 2),
            "count": random.randint(3, 10),
            "model_version": "v1.0",
        })
        current_time += timedelta(minutes=2)

        # idle block
        events.append({
            "timestamp": current_time,
            "worker_id": worker_id,
            "workstation_id": station_id,
            "event_type": "idle",
            "confidence": round(random.uniform(0.75, 0.95), 2),
            "count": 0,
            "model_version": "v1.0",
        })
        current_time += timedelta(minutes=random.randint(5, 12))

    return events


@router.post("/seed-data")
def seed_data(db: Session = Depends(get_db)):
    # clear existing data
    db.query(models.Event).delete()
    db.query(models.Worker).delete()
    db.query(models.Workstation).delete()
    db.commit()

    # insert workers
    for w in WORKERS:
        db.add(models.Worker(**w))

    # insert workstations
    for s in STATIONS:
        db.add(models.Workstation(**s))

    db.commit()

    # generate events — each worker is assigned to a matching station
    base_time = datetime.now().replace(hour=8, minute=0, second=0, microsecond=0)
    pairs = list(zip(WORKERS, STATIONS))

    total_events = 0
    for worker, station in pairs:
        events = _generate_events(worker["worker_id"], station["station_id"], base_time)
        for e in events:
            db.add(models.Event(**e))
        total_events += len(events)

    db.commit()

    return {
        "message": "Seed data inserted successfully",
        "workers": len(WORKERS),
        "workstations": len(STATIONS),
        "events": total_events,
    }
