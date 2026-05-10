from datetime import datetime
from typing import Optional

from pydantic import BaseModel


class VehicleBase(BaseModel):
    name: str
    license_plate: str
    type: str
    capacity_kg: int
    status: str
    current_lat: Optional[float] = None
    current_lng: Optional[float] = None
    fuel_type: Optional[str] = "diesel"
    fuel_efficiency_kmpl: Optional[float] = None
    max_stack_weight_kg: Optional[float] = None
    refrigeration_support: Optional[bool] = False
    maintenance_status: Optional[str] = "operational"
    next_maintenance_date: Optional[datetime] = None
    driver_name: Optional[str] = None
    availability_status: Optional[str] = "available"
    fuel_level_percent: Optional[float] = None


class VehicleCreate(VehicleBase):
    pass


class VehicleUpdate(BaseModel):
    name: Optional[str] = None
    license_plate: Optional[str] = None
    type: Optional[str] = None
    capacity_kg: Optional[int] = None
    status: Optional[str] = None
    current_lat: Optional[float] = None
    current_lng: Optional[float] = None
    fuel_type: Optional[str] = None
    fuel_efficiency_kmpl: Optional[float] = None
    max_stack_weight_kg: Optional[float] = None
    refrigeration_support: Optional[bool] = None
    maintenance_status: Optional[str] = None
    next_maintenance_date: Optional[datetime] = None
    driver_name: Optional[str] = None
    availability_status: Optional[str] = None
    fuel_level_percent: Optional[float] = None


class VehicleRead(VehicleBase):
    id: int
    created_at: Optional[datetime] = None

    model_config = {"from_attributes": True}
