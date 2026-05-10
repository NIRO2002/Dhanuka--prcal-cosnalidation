from datetime import datetime
from typing import Optional

from pydantic import BaseModel


class ParcelBase(BaseModel):
    tracking_number: str
    sender_name: str
    recipient_name: str
    recipient_address: str
    recipient_lat: Optional[float] = None
    recipient_lng: Optional[float] = None
    weight_kg: float
    status: str
    vehicle_id: Optional[int] = None
    fragility: Optional[str] = "none"
    stackable: Optional[bool] = True
    max_stack_weight_kg: Optional[float] = None
    priority: Optional[str] = "medium"
    special_instructions: Optional[str] = None
    cod_amount: Optional[float] = None
    cluster_id: Optional[int] = None
    route_sequence: Optional[int] = None
    length_cm: Optional[float] = None
    width_cm: Optional[float] = None
    height_cm: Optional[float] = None


class ParcelCreate(ParcelBase):
    pass


class ParcelUpdate(BaseModel):
    sender_name: Optional[str] = None
    recipient_name: Optional[str] = None
    recipient_address: Optional[str] = None
    recipient_lat: Optional[float] = None
    recipient_lng: Optional[float] = None
    weight_kg: Optional[float] = None
    status: Optional[str] = None
    vehicle_id: Optional[int] = None
    fragility: Optional[str] = None
    stackable: Optional[bool] = None
    max_stack_weight_kg: Optional[float] = None
    priority: Optional[str] = None
    special_instructions: Optional[str] = None
    cod_amount: Optional[float] = None
    cluster_id: Optional[int] = None
    route_sequence: Optional[int] = None
    length_cm: Optional[float] = None
    width_cm: Optional[float] = None
    height_cm: Optional[float] = None
    delivered_at: Optional[datetime] = None


class ParcelRead(ParcelBase):
    id: int
    created_at: Optional[datetime] = None
    delivered_at: Optional[datetime] = None

    model_config = {"from_attributes": True}
