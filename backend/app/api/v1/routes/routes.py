from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy import func, select
from sqlalchemy.ext.asyncio import AsyncSession

from app.db.session import get_session
from app.schemas.route import RouteCreate, RouteUpdate, RouteRead
from app.services.route_service import (
    get_routes,
    create_route,
    get_route,
    update_route,
    delete_route,
)
from app.models.parcel import Parcel
from app.models.vehicle import Vehicle
from app.models.route import Route
from app.models.trip import Trip

router = APIRouter()


@router.get("/dashboard/stats")
async def dashboard_stats(session: AsyncSession = Depends(get_session)):
    total_deliveries = await session.scalar(select(func.count(Parcel.id)))
    active_vehicles = await session.scalar(select(func.count(Vehicle.id)).where(Vehicle.status == "active"))
    total_vehicles = await session.scalar(select(func.count(Vehicle.id)))
    total_distance = await session.scalar(select(func.coalesce(func.sum(Route.total_distance_km), 0.0)))

    total_delivered = await session.scalar(select(func.count(Parcel.id)).where(Parcel.status == "delivered"))
    on_time_rate = 0.0
    if total_deliveries:
        on_time_rate = round((total_delivered or 0) / total_deliveries * 100, 1)

    breakdown = []
    for status in ["delivered", "in_transit", "pending", "failed"]:
        count = await session.scalar(select(func.count(Parcel.id)).where(Parcel.status == status))
        breakdown.append({"status": status, "count": int(count or 0)})

    # Extended KPIs
    active_trips_count = await session.scalar(select(func.count(Trip.id)).where(Trip.status == "active"))
    delayed_count = await session.scalar(select(func.count(Trip.id)).where(Trip.is_delayed == True))  # noqa
    in_transit_count = next((b["count"] for b in breakdown if b["status"] == "in_transit"), 0)

    vehicle_utilization = round((active_vehicles / total_vehicles * 100) if total_vehicles else 0, 1)

    # Estimated fuel usage (assume 0.1L per km average)
    fuel_usage = round(float(total_distance or 0) * 0.1, 1)

    # Avg delivery time (simulated from trip data)
    avg_time_result = await session.scalar(
        select(func.avg(Trip.progress_percent)).where(Trip.status == "active")
    )
    avg_delivery_time = round(float(avg_time_result or 0) * 2.4, 1)  # scaled to minutes

    return {
        "total_deliveries": int(total_deliveries or 0),
        "active_vehicles": int(active_vehicles or 0),
        "on_time_rate": on_time_rate,
        "total_distance_km": float(total_distance or 0.0),
        "delivery_status_breakdown": breakdown,
        "fuel_usage_liters": fuel_usage,
        "avg_delivery_time_min": avg_delivery_time,
        "vehicle_utilization_percent": vehicle_utilization,
        "delayed_deliveries": int(delayed_count or 0),
        "active_routes": int(active_trips_count or 0),
        "active_clusters": 0,
    }


@router.get("/routes/", response_model=list[RouteRead])
async def list_routes(status: str | None = None, session: AsyncSession = Depends(get_session)):
    return await get_routes(session, status=status)


@router.post("/routes/", response_model=RouteRead)
async def create_new_route(route_in: RouteCreate, session: AsyncSession = Depends(get_session)):
    return await create_route(session, route_in)


@router.get("/routes/{route_id}", response_model=RouteRead)
async def read_route(route_id: int, session: AsyncSession = Depends(get_session)):
    route = await get_route(session, route_id)
    if not route:
        raise HTTPException(status_code=404, detail="Route not found")
    return route


@router.put("/routes/{route_id}", response_model=RouteRead)
async def update_existing_route(route_id: int, route_in: RouteUpdate, session: AsyncSession = Depends(get_session)):
    route = await update_route(session, route_id, route_in)
    if not route:
        raise HTTPException(status_code=404, detail="Route not found")
    return route


@router.delete("/routes/{route_id}", status_code=204)
async def remove_route(route_id: int, session: AsyncSession = Depends(get_session)):
    route = await get_route(session, route_id)
    if not route:
        raise HTTPException(status_code=404, detail="Route not found")
    await delete_route(session, route_id)
