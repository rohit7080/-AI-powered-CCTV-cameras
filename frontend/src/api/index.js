import axios from "axios";

const BASE_URL = import.meta.env.VITE_API_URL || "http://localhost:8000";

const api = axios.create({ baseURL: BASE_URL });

export const seedData = () => api.post("/api/seed-data");
export const getWorkerMetrics = () => api.get("/api/metrics/workers");
export const getWorkstationMetrics = () => api.get("/api/metrics/workstations");
export const getFactoryMetrics = () => api.get("/api/metrics/factory");
export const getEvents = (params = {}) => api.get("/api/events", { params });
export const ingestEvent = (payload) => api.post("/api/events", payload);
