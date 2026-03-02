from sqlalchemy import Column, Integer, String, Float, DateTime, UniqueConstraint
from app.database import Base


class Worker(Base):
    __tablename__ = "workers"

    id = Column(Integer, primary_key=True, index=True)
    worker_id = Column(String, unique=True, nullable=False, index=True)
    name = Column(String, nullable=False)


class Workstation(Base):
    __tablename__ = "workstations"

    id = Column(Integer, primary_key=True, index=True)
    station_id = Column(String, unique=True, nullable=False, index=True)
    name = Column(String, nullable=False)


class Event(Base):
    __tablename__ = "events"

    id = Column(Integer, primary_key=True, index=True)
    timestamp = Column(DateTime, nullable=False, index=True)
    worker_id = Column(String, nullable=False, index=True)
    workstation_id = Column(String, nullable=False, index=True)
    event_type = Column(String, nullable=False)  # working | idle | product_count
    confidence = Column(Float, nullable=True)
    count = Column(Integer, nullable=True, default=0)
    model_version = Column(String, nullable=True, default="v1.0")

    __table_args__ = (
        UniqueConstraint("timestamp", "worker_id", "workstation_id", "event_type", name="uq_event"),
    )
