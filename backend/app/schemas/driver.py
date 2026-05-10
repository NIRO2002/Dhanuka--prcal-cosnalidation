from datetime import datetime
from typing import Optional

from pydantic import BaseModel


class DriverBase(BaseModel):
    name: str
    contact: Optional[str] = None
    license_number: Optional[str] = None
    assigned_vehicle_id: Optional[int] = None
    status: str = "available"
    rating: Optional[float] = None
    total_deliveries: Optional[int] = 0


class DriverCreate(DriverBase):
    pass


class DriverUpdate(BaseModel):
    name: Optional[str] = None
    contact: Optional[str] = None
    license_number: Optional[str] = None
    assigned_vehicle_id: Optional[int] = None
    status: Optional[str] = None
    rating: Optional[float] = None
    total_deliveries: Optional[int] = None


class DriverRead(DriverBase):
    id: int
    created_at: Optional[datetime] = None

    model_config = {"from_attributes": True}
