from sqlalchemy.orm import Session
from sqlalchemy import text
from app import models, schemas
from typing import List
from datetime import datetime


def _compute_durations(events: list) -> tuple[float, float]:
    """
    Compute working and idle time in seconds from a list of events.
    Uses time-difference between consecutive events as duration for each state.
    Events must be pre-sorted by timestamp ASC.
    """
    working_seconds = 0.0
    idle_seconds = 0.0

    for i in range(len(events) - 1):
        current = events[i]
        next_evt = events[i + 1]
        duration = (next_evt.timestamp - current.timestamp).total_seconds()
        if current.event_type == "working":
            working_seconds += duration
        elif current.event_type == "idle":
            idle_seconds += duration

    return working_seconds, idle_seconds


def get_worker_metrics(db: Session) -> List[schemas.WorkerMetrics]:
    workers = db.query(models.Worker).all()
    results = []

    for worker in workers:
        events = (
            db.query(models.Event)
            .filter(models.Event.worker_id == worker.worker_id)
            .order_by(models.Event.timestamp.asc())
            .all()
        )

        working_s, idle_s = _compute_durations(events)

        total_s = working_s + idle_s
        utilization = (working_s / total_s * 100) if total_s > 0 else 0.0

        units = sum(
            (e.count or 0)
            for e in events
            if e.event_type == "product_count"
        )

        working_hours = working_s / 3600
        units_per_hour = (units / working_hours) if working_hours > 0 else 0.0

        results.append(
            schemas.WorkerMetrics(
                worker_id=worker.worker_id,
                name=worker.name,
                active_time_seconds=round(working_s, 2),
                idle_time_seconds=round(idle_s, 2),
                utilization_percent=round(utilization, 2),
                units_produced=units,
                units_per_hour=round(units_per_hour, 2),
            )
        )

    return results


def get_workstation_metrics(db: Session) -> List[schemas.WorkstationMetrics]:
    stations = db.query(models.Workstation).all()
    results = []

    for station in stations:
        events = (
            db.query(models.Event)
            .filter(models.Event.workstation_id == station.station_id)
            .order_by(models.Event.timestamp.asc())
            .all()
        )

        occupancy_s, idle_s = _compute_durations(events)
        total_s = occupancy_s + idle_s
        utilization = (occupancy_s / total_s * 100) if total_s > 0 else 0.0

        throughput = sum(
            (e.count or 0)
            for e in events
            if e.event_type == "product_count"
        )

        results.append(
            schemas.WorkstationMetrics(
                station_id=station.station_id,
                name=station.name,
                occupancy_seconds=round(occupancy_s, 2),
                idle_seconds=round(idle_s, 2),
                utilization_percent=round(utilization, 2),
                throughput=throughput,
            )
        )

    return results


def get_factory_metrics(db: Session) -> schemas.FactoryMetrics:
    worker_metrics = get_worker_metrics(db)

    total_productive = sum(w.active_time_seconds for w in worker_metrics)
    avg_utilization = (
        sum(w.utilization_percent for w in worker_metrics) / len(worker_metrics)
        if worker_metrics
        else 0.0
    )
    total_units = sum(w.units_produced for w in worker_metrics)

    total_hours = total_productive / 3600
    production_rate = (total_units / total_hours) if total_hours > 0 else 0.0

    active_workers = sum(1 for w in worker_metrics if w.active_time_seconds > 0)

    station_metrics = get_workstation_metrics(db)
    active_stations = sum(1 for s in station_metrics if s.occupancy_seconds > 0)

    return schemas.FactoryMetrics(
        total_productive_time_seconds=round(total_productive, 2),
        average_utilization_percent=round(avg_utilization, 2),
        total_units_produced=total_units,
        production_rate_per_hour=round(production_rate, 2),
        active_workers=active_workers,
        active_stations=active_stations,
    )
