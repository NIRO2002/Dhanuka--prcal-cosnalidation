from typing import List, Optional

from sqlalchemy import select, update, delete
from sqlalchemy.ext.asyncio import AsyncSession

from app.models.trip import Trip
from app.schemas.trip import TripCreate, TripUpdate


async def get_trips(session: AsyncSession, status: Optional[str] = None) -> List[Trip]:
    stmt = select(Trip)
    if status:
        stmt = stmt.where(Trip.status == status)
    result = await session.execute(stmt)
    return result.scalars().all()


async def get_trip(session: AsyncSession, trip_id: int) -> Optional[Trip]:
    result = await session.execute(select(Trip).where(Trip.id == trip_id))
    return result.scalar_one_or_none()


async def create_trip(session: AsyncSession, trip_in: TripCreate) -> Trip:
    trip = Trip(**trip_in.model_dump())
    session.add(trip)
    await session.commit()
    await session.refresh(trip)
    return trip


async def update_trip(session: AsyncSession, trip_id: int, trip_in: TripUpdate) -> Optional[Trip]:
    values = trip_in.model_dump(exclude_none=True)
    if values:
        await session.execute(update(Trip).where(Trip.id == trip_id).values(**values))
        await session.commit()
    return await get_trip(session, trip_id)


async def delete_trip(session: AsyncSession, trip_id: int) -> None:
    await session.execute(delete(Trip).where(Trip.id == trip_id))
    await session.commit()
