from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session
from sqlalchemy.exc import IntegrityError
from app.database import get_db
from app import models, schemas
from typing import List

router = APIRouter()


@router.post("/events", response_model=schemas.EventOut, status_code=status.HTTP_201_CREATED)
def ingest_event(event: schemas.EventIn, db: Session = Depends(get_db)):
    worker = db.query(models.Worker).filter(models.Worker.worker_id == event.worker_id).first()
    if not worker:
        raise HTTPException(status_code=400, detail=f"Worker '{event.worker_id}' not found")

    station = db.query(models.Workstation).filter(models.Workstation.station_id == event.workstation_id).first()
    if not station:
        raise HTTPException(status_code=400, detail=f"Workstation '{event.workstation_id}' not found")

    db_event = models.Event(
        timestamp=event.timestamp,
        worker_id=event.worker_id,
        workstation_id=event.workstation_id,
        event_type=event.event_type.value,
        confidence=event.confidence,
        count=event.count,
        model_version=event.model_version,
    )

    try:
        db.add(db_event)
        db.commit()
        db.refresh(db_event)
        return db_event
    except IntegrityError:
        db.rollback()
        raise HTTPException(status_code=409, detail="Duplicate event — already ingested")


@router.get("/events", response_model=List[schemas.EventOut])
def list_events(
    worker_id: str = None,
    station_id: str = None,
    limit: int = 100,
    db: Session = Depends(get_db),
):
    query = db.query(models.Event).order_by(models.Event.timestamp.desc())
    if worker_id:
        query = query.filter(models.Event.worker_id == worker_id)
    if station_id:
        query = query.filter(models.Event.workstation_id == station_id)
    return query.limit(limit).all()
