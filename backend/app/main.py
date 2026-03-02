from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from app.database import engine, Base
from app.routers import events, metrics, seed

Base.metadata.create_all(bind=engine)

app = FastAPI(
    title="Factory Productivity Dashboard API",
    description="Ingest AI CCTV events and compute worker/workstation/factory productivity metrics",
    version="1.0.0",
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

app.include_router(events.router, prefix="/api", tags=["Events"])
app.include_router(metrics.router, prefix="/api/metrics", tags=["Metrics"])
app.include_router(seed.router, prefix="/api", tags=["Seed"])


@app.get("/")
def root():
    return {"message": "Factory Productivity Dashboard API", "version": "1.0.0"}
