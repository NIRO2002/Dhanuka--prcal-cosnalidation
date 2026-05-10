from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy import select
from sqlalchemy.ext.asyncio import AsyncSession

from app.db.session import get_session
from app.schemas.optimization import ClusterRequest, LoadRequest
from app.services.clustering_service import cluster_parcels
from app.services.load_optimization_service import assign_parcels_to_vehicles
from app.models.parcel import Parcel
from app.models.vehicle import Vehicle

router = APIRouter()


@router.post("/cluster")
async def cluster_parcel_locations(request: ClusterRequest, session: AsyncSession = Depends(get_session)):
    stmt = select(Parcel)
    if request.parcel_ids:
        stmt = stmt.where(Parcel.id.in_(request.parcel_ids))
    result = await session.execute(stmt)
    parcels = result.scalars().all()
    if not parcels:
        raise HTTPException(status_code=404, detail="No parcels found for clustering")

    parcel_list = [
        {
            "id": parcel.id,
            "recipient_lat": parcel.recipient_lat,
            "recipient_lng": parcel.recipient_lng,
        }
        for parcel in parcels
    ]
    result_data = cluster_parcels(
        parcel_list,
        n_clusters=request.n_clusters,
        algorithm=request.algorithm,
        eps=request.eps,
        min_samples=request.min_samples,
    )
    return result_data


@router.post("/load")
async def optimize_load(request: LoadRequest, session: AsyncSession = Depends(get_session)):
    parcel_stmt = select(Parcel).where(Parcel.status != "delivered")
    if request.parcel_ids:
        parcel_stmt = parcel_stmt.where(Parcel.id.in_(request.parcel_ids))
    parcel_result = await session.execute(parcel_stmt)
    parcels = parcel_result.scalars().all()

    vehicle_stmt = select(Vehicle).where(Vehicle.status == "active")
    if request.vehicle_ids:
        vehicle_stmt = select(Vehicle).where(Vehicle.id.in_(request.vehicle_ids))
    vehicle_result = await session.execute(vehicle_stmt)
    vehicles = vehicle_result.scalars().all()

    if not vehicles:
        raise HTTPException(status_code=404, detail="No active vehicles available for load optimization")

    assignments = assign_parcels_to_vehicles(parcels, vehicles)
    return {"assignments": assignments}
