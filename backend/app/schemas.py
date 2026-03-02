from pydantic import BaseModel, Field
from datetime import datetime
from typing import Optional, List
from enum import Enum


class EventType(str, Enum):
    working = "working"
    idle = "idle"
    product_count = "product_count"


class EventIn(BaseModel):
    timestamp: datetime
    worker_id: str = Field(..., example="W1")
    workstation_id: str = Field(..., example="S1")
    event_type: EventType
    confidence: Optional[float] = Field(None, ge=0.0, le=1.0)
    count: Optional[int] = Field(0, ge=0)
    model_version: Optional[str] = "v1.0"


class EventOut(BaseModel):
    id: int
    timestamp: datetime
    worker_id: str
    workstation_id: str
    event_type: str
    confidence: Optional[float]
    count: Optional[int]
    model_version: Optional[str]

    class Config:
        from_attributes = True


class WorkerMetrics(BaseModel):
    worker_id: str
    name: str
    active_time_seconds: float
    idle_time_seconds: float
    utilization_percent: float
    units_produced: int
    units_per_hour: float


class WorkstationMetrics(BaseModel):
    station_id: str
    name: str
    occupancy_seconds: float
    idle_seconds: float
    utilization_percent: float
    throughput: int


class FactoryMetrics(BaseModel):
    total_productive_time_seconds: float
    average_utilization_percent: float
    total_units_produced: int
    production_rate_per_hour: float
    active_workers: int
    active_stations: int
