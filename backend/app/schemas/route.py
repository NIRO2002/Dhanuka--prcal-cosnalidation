from datetime import datetime
from typing import Optional, List, Any

from pydantic import BaseModel


class RouteStopSchema(BaseModel):
    sequence: int
    parcel_id: Optional[int] = None
    lat: float
    lng: float
    address: str
    eta_arrive_min: Optional[int] = None
    eta_depart_min: Optional[int] = None
    distance_from_prev_km: Optional[float] = None


class RouteBase(BaseModel):
    name: str
    vehicle_id: int
    total_distance_km: float
    estimated_duration_min: int
    status: str
    estimated_fuel_cost: Optional[float] = None
    total_weight_kg: Optional[float] = None


class RouteCreate(RouteBase):
    stops: Optional[List[RouteStopSchema]] = None


class RouteUpdate(BaseModel):
    name: Optional[str] = None
    vehicle_id: Optional[int] = None
    total_distance_km: Optional[float] = None
    estimated_duration_min: Optional[int] = None
    status: Optional[str] = None
    estimated_fuel_cost: Optional[float] = None
    total_weight_kg: Optional[float] = None
    stops: Optional[List[RouteStopSchema]] = None


class RouteRead(RouteBase):
    id: int
    created_at: Optional[datetime] = None
    stops: Optional[List[RouteStopSchema]] = None

    model_config = {"from_attributes": True}
