from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.ext.asyncio import AsyncSession

from app.db.session import get_session
from app.schemas.vehicle import VehicleCreate, VehicleUpdate, VehicleRead
from app.services.vehicle_service import (
    get_vehicles,
    create_vehicle,
    get_vehicle,
    update_vehicle,
    delete_vehicle,
)

router = APIRouter()


@router.get("/", response_model=list[VehicleRead])
async def list_vehicles(status: str | None = None, session: AsyncSession = Depends(get_session)):
    return await get_vehicles(session, status=status)


@router.post("/", response_model=VehicleRead)
async def create_new_vehicle(vehicle_in: VehicleCreate, session: AsyncSession = Depends(get_session)):
    return await create_vehicle(session, vehicle_in)


@router.get("/{vehicle_id}", response_model=VehicleRead)
async def read_vehicle(vehicle_id: int, session: AsyncSession = Depends(get_session)):
    vehicle = await get_vehicle(session, vehicle_id)
    if not vehicle:
        raise HTTPException(status_code=404, detail="Vehicle not found")
    return vehicle


@router.put("/{vehicle_id}", response_model=VehicleRead)
async def update_existing_vehicle(vehicle_id: int, vehicle_in: VehicleUpdate, session: AsyncSession = Depends(get_session)):
    vehicle = await update_vehicle(session, vehicle_id, vehicle_in)
    if not vehicle:
        raise HTTPException(status_code=404, detail="Vehicle not found")
    return vehicle


@router.delete("/{vehicle_id}", status_code=204)
async def remove_vehicle(vehicle_id: int, session: AsyncSession = Depends(get_session)):
    vehicle = await get_vehicle(session, vehicle_id)
    if not vehicle:
        raise HTTPException(status_code=404, detail="Vehicle not found")
    await delete_vehicle(session, vehicle_id)
