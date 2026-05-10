from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy import select
from sqlalchemy.ext.asyncio import AsyncSession

from app.db.session import get_session
from app.schemas.trip import TripCreate, TripUpdate, TripRead
from app.services.trip_service import (
    get_trips,
    create_trip,
    get_trip,
    update_trip,
    delete_trip,
)
from app.models.trip import Trip
from app.models.vehicle import Vehicle

router = APIRouter()


@router.get("/", response_model=list[TripRead])
async def list_trips(status: str | None = None, session: AsyncSession = Depends(get_session)):
    return await get_trips(session, status=status)


@router.post("/", response_model=TripRead)
async def create_new_trip(trip_in: TripCreate, session: AsyncSession = Depends(get_session)):
    return await create_trip(session, trip_in)


@router.get("/active")
async def active_trips(session: AsyncSession = Depends(get_session)):
    result = await session.execute(select(Trip).where(Trip.status == "active"))
    trips = result.scalars().all()
    active_data = []
    for trip in trips:
        vehicle = await session.get(Vehicle, trip.vehicle_id)
        active_data.append(
            {
                "id": trip.id,
                "trip_code": trip.trip_code,
                "vehicle_id": trip.vehicle_id,
                "route_id": trip.route_id,
                "driver_name": trip.driver_name,
                "status": trip.status,
                "progress_percent": trip.progress_percent,
                "total_stops": trip.total_stops,
                "completed_stops": trip.completed_stops,
                "vehicle_location": {
                    "lat": vehicle.current_lat if vehicle else 7.8731,
                    "lng": vehicle.current_lng if vehicle else 80.7718,
                },
            }
        )
    return active_data


@router.get("/{trip_id}", response_model=TripRead)
async def read_trip(trip_id: int, session: AsyncSession = Depends(get_session)):
    trip = await get_trip(session, trip_id)
    if not trip:
        raise HTTPException(status_code=404, detail="Trip not found")
    return trip


@router.put("/{trip_id}", response_model=TripRead)
async def update_existing_trip(trip_id: int, trip_in: TripUpdate, session: AsyncSession = Depends(get_session)):
    trip = await update_trip(session, trip_id, trip_in)
    if not trip:
        raise HTTPException(status_code=404, detail="Trip not found")
    return trip


@router.delete("/{trip_id}", status_code=204)
async def remove_trip(trip_id: int, session: AsyncSession = Depends(get_session)):
    trip = await get_trip(session, trip_id)
    if not trip:
        raise HTTPException(status_code=404, detail="Trip not found")
    await delete_trip(session, trip_id)
