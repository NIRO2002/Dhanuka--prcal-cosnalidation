from datetime import datetime
from typing import Optional

from pydantic import BaseModel


class TripBase(BaseModel):
    trip_code: str
    vehicle_id: int
    route_id: int
    driver_name: str
    status: str
    start_time: Optional[datetime] = None
    end_time: Optional[datetime] = None
    total_stops: int
    completed_stops: int
    progress_percent: float
    driver_contact: Optional[str] = None
    delay_min: Optional[int] = 0
    is_delayed: Optional[bool] = False
    traffic_alert: Optional[str] = None
    eta_next_stop_min: Optional[int] = None


class TripCreate(TripBase):
    pass


class TripUpdate(BaseModel):
    vehicle_id: Optional[int] = None
    route_id: Optional[int] = None
    driver_name: Optional[str] = None
    status: Optional[str] = None
    start_time: Optional[datetime] = None
    end_time: Optional[datetime] = None
    total_stops: Optional[int] = None
    completed_stops: Optional[int] = None
    progress_percent: Optional[float] = None
    driver_contact: Optional[str] = None
    delay_min: Optional[int] = None
    is_delayed: Optional[bool] = None
    traffic_alert: Optional[str] = None
    eta_next_stop_min: Optional[int] = None


class TripRead(TripBase):
    id: int

    model_config = {"from_attributes": True}
