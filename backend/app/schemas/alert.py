from datetime import datetime
from typing import Optional

from pydantic import BaseModel


class AlertBase(BaseModel):
    title: str
    message: str
    type: str
    is_read: bool = False
    vehicle_id: Optional[int] = None


class AlertCreate(AlertBase):
    pass


class AlertUpdate(BaseModel):
    title: Optional[str] = None
    message: Optional[str] = None
    type: Optional[str] = None
    is_read: Optional[bool] = None
    vehicle_id: Optional[int] = None


class AlertRead(AlertBase):
    id: int
    created_at: Optional[datetime]

    model_config = {"from_attributes": True}
