from typing import List, Optional

from sqlalchemy import select, update, delete
from sqlalchemy.ext.asyncio import AsyncSession

from app.models.vehicle import Vehicle
from app.schemas.vehicle import VehicleCreate, VehicleUpdate


async def get_vehicles(session: AsyncSession, status: Optional[str] = None) -> List[Vehicle]:
    stmt = select(Vehicle)
    if status:
        stmt = stmt.where(Vehicle.status == status)
    result = await session.execute(stmt)
    return result.scalars().all()


async def get_vehicle(session: AsyncSession, vehicle_id: int) -> Optional[Vehicle]:
    result = await session.execute(select(Vehicle).where(Vehicle.id == vehicle_id))
    return result.scalar_one_or_none()


async def create_vehicle(session: AsyncSession, vehicle_in: VehicleCreate) -> Vehicle:
    vehicle = Vehicle(**vehicle_in.model_dump())
    session.add(vehicle)
    await session.commit()
    await session.refresh(vehicle)
    return vehicle


async def update_vehicle(session: AsyncSession, vehicle_id: int, vehicle_in: VehicleUpdate) -> Optional[Vehicle]:
    values = vehicle_in.model_dump(exclude_none=True)
    if not values:
        return await get_vehicle(session, vehicle_id)
    await session.execute(update(Vehicle).where(Vehicle.id == vehicle_id).values(**values))
    await session.commit()
    return await get_vehicle(session, vehicle_id)


async def delete_vehicle(session: AsyncSession, vehicle_id: int) -> None:
    await session.execute(delete(Vehicle).where(Vehicle.id == vehicle_id))
    await session.commit()
