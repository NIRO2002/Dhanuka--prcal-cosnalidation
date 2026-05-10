// ===== VEHICLE TYPES =====
export interface Vehicle {
  id: number;
  name: string;
  license_plate: string;
  type: 'van' | 'truck' | 'bike';
  capacity_kg: number;
  status: 'active' | 'inactive' | 'maintenance';
  current_lat?: number;
  current_lng?: number;
  created_at?: string;
  fuel_type?: 'diesel' | 'petrol' | 'electric' | 'hybrid';
  fuel_efficiency_kmpl?: number;
  max_stack_weight_kg?: number;
  refrigeration_support?: boolean;
  maintenance_status?: 'operational' | 'due_soon' | 'scheduled' | 'in_progress';
  next_maintenance_date?: string;
  driver_name?: string;
  availability_status?: 'available' | 'assigned' | 'on_trip' | 'maintenance';
  fuel_level_percent?: number;
  avg_delivery_time_min?: number;
  utilization_percent?: number;
}

// ===== PARCEL TYPES =====
export interface Parcel {
  id: number;
  tracking_number: string;
  sender_name: string;
  recipient_name: string;
  recipient_address: string;
  recipient_lat?: number;
  recipient_lng?: number;
  weight_kg: number;
  status: 'pending' | 'in_transit' | 'delivered' | 'failed';
  vehicle_id?: number;
  created_at?: string;
  delivered_at?: string;
  fragility?: 'none' | 'fragile' | 'very_fragile';
  stackable?: boolean;
  max_stack_weight_kg?: number;
  priority?: 'low' | 'medium' | 'high' | 'urgent';
  delivery_time_window?: { start: string; end: string };
  special_instructions?: string;
  cod_amount?: number;
  cluster_id?: number;
  route_sequence?: number;
  pod_url?: string;
  length_cm?: number;
  width_cm?: number;
  height_cm?: number;
}

// ===== ROUTE TYPES =====
export interface RouteStop {
  sequence: number;
  parcel_id?: number;
  lat: number;
  lng: number;
  address: string;
  eta_arrive_min?: number;
  eta_depart_min?: number;
  distance_from_prev_km?: number;
}

export interface RouteItem {
  id: number;
  name: string;
  vehicle_id: number;
  vehicle_name?: string;
  total_distance_km: number;
  estimated_duration_min: number;
  estimated_fuel_cost?: number;
  status: 'planned' | 'active' | 'completed' | 'failed';
  created_at?: string;
  stops?: RouteStop[];
  total_stops?: number;
  total_weight_kg?: number;
  start_time?: string;
  end_time?: string;
}

// ===== TRIP TYPES =====
export interface Trip {
  id: number;
  trip_code: string;
  vehicle_id: number;
  vehicle_name?: string;
  route_id: number;
  driver_name: string;
  driver_contact?: string;
  status: 'pending' | 'active' | 'paused' | 'completed' | 'cancelled' | 'in_progress';
  progress_percent: number;
  total_stops: number;
  completed_stops: number;
  remaining_stops?: number;
  vehicle_location?: { lat: number; lng: number; timestamp?: string };
  start_time?: string;
  end_time?: string;
  eta_next_stop_min?: number;
  delay_min?: number;
  is_delayed?: boolean;
  traffic_alert?: string;
}

// ===== DRIVER TYPES =====
export interface Driver {
  id: number;
  name: string;
  contact?: string;
  license_number?: string;
  assigned_vehicle_id?: number;
  status: 'available' | 'assigned' | 'on_trip' | 'off_duty';
  rating?: number;
  total_deliveries?: number;
  created_at?: string;
}

// ===== CLUSTER TYPES =====
export interface Cluster {
  id: number;
  parcel_ids: number[];
  centroid_lat: number;
  centroid_lng: number;
  color: string;
  algorithm: 'kmeans' | 'dbscan';
  parcel_count: number;
  silhouette_score?: number;
  density?: number;
}

export interface ClusterResponse {
  clusters: { parcel_id: number; cluster_id: number; lat: number; lng: number; color: string }[];
  silhouette_score?: number;
  algorithm?: string;
}

// ===== LOAD PLAN TYPES =====
export interface ParcelLoadDetail {
  id: number;
  tracking_number: string;
  recipient_name: string;
  weight_kg: number;
  fragility: string;
  stackable: boolean;
  priority: string;
}

export interface LoadPlan {
  vehicle_id: number;
  vehicle_name?: string;
  assigned_parcel_ids: number[];
  assigned_parcels_detail?: ParcelLoadDetail[];
  total_weight: number;
  capacity_used_percent: number;
  overload_warning?: boolean;
  stack_violations?: string[];
}

export interface LoadResponse {
  assignments: LoadPlan[];
}

// ===== ALERT TYPES =====
export interface AlertItem {
  id: number;
  title: string;
  message: string;
  type: 'info' | 'warning' | 'error' | 'success';
  is_read: boolean;
  created_at?: string;
  vehicle_id?: number;
  trip_id?: number;
  severity?: 'low' | 'medium' | 'high' | 'critical';
}

// ===== DASHBOARD TYPES =====
export interface DashboardStats {
  total_deliveries: number;
  active_vehicles: number;
  on_time_rate: number;
  total_distance_km: number;
  delivery_status_breakdown: { status: string; count: number }[];
  fuel_usage_liters?: number;
  avg_delivery_time_min?: number;
  vehicle_utilization_percent?: number;
  delayed_deliveries?: number;
  active_routes?: number;
  active_clusters?: number;
}

export interface DashboardFilters {
  dateRange?: { start: string; end: string };
  vehicleIds?: number[];
  clusterIds?: number[];
  deliveryStatus?: string[];
}

// ===== REPORT TYPES =====
export interface Report {
  id: number;
  title: string;
  type: 'efficiency' | 'fuel' | 'utilization' | 'performance';
  generated_at: string;
  data: Record<string, unknown>;
  metrics: Record<string, number>;
}
