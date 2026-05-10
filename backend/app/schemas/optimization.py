from typing import Optional, List
from pydantic import BaseModel


class ClusterRequest(BaseModel):
    n_clusters: int = 3
    parcel_ids: Optional[List[int]] = None
    algorithm: str = "kmeans"
    eps: float = 0.5
    min_samples: int = 3


class ClusterItem(BaseModel):
    parcel_id: int
    cluster_id: int
    lat: float
    lng: float
    color: str


class ClusterResponse(BaseModel):
    clusters: List[ClusterItem]
    silhouette_score: Optional[float] = None
    algorithm: Optional[str] = None


class LoadRequest(BaseModel):
    vehicle_ids: Optional[List[int]] = None
    parcel_ids: Optional[List[int]] = None


class ParcelDetail(BaseModel):
    id: int
    tracking_number: str
    recipient_name: str
    weight_kg: float
    fragility: str
    stackable: bool
    priority: str


class VehicleLoadAssignment(BaseModel):
    vehicle_id: int
    vehicle_name: Optional[str] = None
    assigned_parcel_ids: List[int]
    assigned_parcels_detail: Optional[List[ParcelDetail]] = None
    total_weight: float
    capacity_used_percent: float
    overload_warning: bool = False
    stack_violations: Optional[List[str]] = None


class LoadResponse(BaseModel):
    assignments: List[VehicleLoadAssignment]
