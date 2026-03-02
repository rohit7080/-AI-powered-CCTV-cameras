from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session
from app.database import get_db
from app.services.metrics_service import (
    get_worker_metrics,
    get_workstation_metrics,
    get_factory_metrics,
)
from app.schemas import WorkerMetrics, WorkstationMetrics, FactoryMetrics
from typing import List

router = APIRouter()


@router.get("/workers", response_model=List[WorkerMetrics])
def worker_metrics(db: Session = Depends(get_db)):
    return get_worker_metrics(db)


@router.get("/workstations", response_model=List[WorkstationMetrics])
def workstation_metrics(db: Session = Depends(get_db)):
    return get_workstation_metrics(db)


@router.get("/factory", response_model=FactoryMetrics)
def factory_metrics(db: Session = Depends(get_db)):
    return get_factory_metrics(db)
