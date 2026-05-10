import axios from "axios";
import type {
  Vehicle,
  Parcel,
  RouteItem,
  Trip,
  AlertItem,
  DashboardStats,
  ClusterResponse,
  LoadResponse,
  Driver,
} from "../types";

const baseURL = import.meta.env.VITE_API_URL || "http://localhost:8000";

const api = axios.create({
  baseURL,
  headers: { "Content-Type": "application/json" },
});

api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.data) return Promise.reject(error.response.data);
    return Promise.reject(error);
  }
);

// ===== DASHBOARD =====
export async function getDashboardStats() {
  const res = await api.get<DashboardStats>("/api/v1/dashboard/stats");
  return res.data;
}

// ===== VEHICLES =====
export async function getVehicles(status?: string) {
  const res = await api.get<Vehicle[]>("/api/v1/vehicles", { params: { status } });
  return res.data;
}
export async function createVehicle(vehicle: Omit<Vehicle, "id" | "created_at">) {
  const res = await api.post<Vehicle>("/api/v1/vehicles", vehicle);
  return res.data;
}
export async function updateVehicle(id: number, data: Partial<Vehicle>) {
  const res = await api.put<Vehicle>(`/api/v1/vehicles/${id}`, data);
  return res.data;
}
export async function deleteVehicle(id: number) {
  await api.delete(`/api/v1/vehicles/${id}`);
}

// ===== PARCELS =====
export async function getParcels(status?: string) {
  const res = await api.get<Parcel[]>("/api/v1/parcels", { params: { status } });
  return res.data;
}
export async function createParcel(data: Omit<Parcel, "id" | "created_at">) {
  const res = await api.post<Parcel>("/api/v1/parcels", data);
  return res.data;
}
export async function updateParcel(id: number, data: Partial<Parcel>) {
  const res = await api.put<Parcel>(`/api/v1/parcels/${id}`, data);
  return res.data;
}
export async function deleteParcel(id: number) {
  await api.delete(`/api/v1/parcels/${id}`);
}
export async function geocodeParcel(parcelId: number) {
  const res = await api.post<Parcel>(`/api/v1/parcels/${parcelId}/geocode`);
  return res.data;
}
export async function markParcelDelivered(parcelId: number) {
  const res = await api.put<Parcel>(`/api/v1/parcels/${parcelId}/mark-delivered`);
  return res.data;
}
export async function bulkUploadParcels(file: File) {
  const formData = new FormData();
  formData.append("file", file);
  const res = await api.post("/api/v1/parcels/bulk-upload", formData, {
    headers: { "Content-Type": "multipart/form-data" },
  });
  return res.data;
}

// ===== ROUTES =====
export async function getRoutes(status?: string) {
  const res = await api.get<RouteItem[]>("/api/v1/routes/", { params: { status } });
  return res.data;
}
export async function createRoute(data: Omit<RouteItem, "id" | "created_at">) {
  const res = await api.post<RouteItem>("/api/v1/routes/", data);
  return res.data;
}
export async function updateRoute(id: number, data: Partial<RouteItem>) {
  const res = await api.put<RouteItem>(`/api/v1/routes/${id}`, data);
  return res.data;
}

// ===== TRIPS =====
export async function getTrips(status?: string) {
  const res = await api.get<Trip[]>("/api/v1/trips/", { params: { status } });
  return res.data;
}
export async function getActiveTrips() {
  const res = await api.get<Trip[]>("/api/v1/trips/active");
  return res.data;
}
export async function updateTrip(id: number, data: Partial<Trip>) {
  const res = await api.put<Trip>(`/api/v1/trips/${id}`, data);
  return res.data;
}

// ===== ALERTS =====
export async function getAlerts(unread = false) {
  const res = await api.get<AlertItem[]>("/api/v1/alerts", { params: { unread } });
  return res.data;
}
export async function markAlertRead(alertId: number) {
  const res = await api.put<AlertItem>(`/api/v1/alerts/${alertId}`, { is_read: true });
  return res.data;
}

// ===== OPTIMIZATION =====
export async function clusterParcels(
  n_clusters = 3,
  algorithm = "kmeans",
  eps = 0.5,
  min_samples = 3,
  parcel_ids?: number[]
) {
  const res = await api.post<ClusterResponse>("/api/v1/optimization/cluster", {
    n_clusters,
    algorithm,
    eps,
    min_samples,
    parcel_ids,
  });
  return res.data;
}
export async function loadOptimization(vehicle_ids?: number[], parcel_ids?: number[]) {
  const res = await api.post<LoadResponse>("/api/v1/optimization/load", { vehicle_ids, parcel_ids });
  return res.data;
}

// ===== DRIVERS =====
export async function getDrivers(status?: string) {
  const res = await api.get<Driver[]>("/api/v1/drivers/", { params: { status } });
  return res.data;
}
export async function createDriver(data: Omit<Driver, "id" | "created_at">) {
  const res = await api.post<Driver>("/api/v1/drivers/", data);
  return res.data;
}
export async function updateDriver(id: number, data: Partial<Driver>) {
  const res = await api.put<Driver>(`/api/v1/drivers/${id}`, data);
  return res.data;
}

// ===== WebSocket URL =====
export const WS_URL = baseURL.replace(/^http/, "ws");
