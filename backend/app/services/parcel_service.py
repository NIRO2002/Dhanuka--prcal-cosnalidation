from typing import List, Optional

from sqlalchemy import select, update, delete
from sqlalchemy.ext.asyncio import AsyncSession

from app.models.parcel import Parcel
from app.schemas.parcel import ParcelCreate, ParcelUpdate


async def get_parcels(session: AsyncSession, status: Optional[str] = None) -> List[Parcel]:
    stmt = select(Parcel)
    if status:
        stmt = stmt.where(Parcel.status == status)
    result = await session.execute(stmt)
    return result.scalars().all()


async def get_parcel(session: AsyncSession, parcel_id: int) -> Optional[Parcel]:
    result = await session.execute(select(Parcel).where(Parcel.id == parcel_id))
    return result.scalar_one_or_none()


async def create_parcel(session: AsyncSession, parcel_in: ParcelCreate) -> Parcel:
    parcel = Parcel(**parcel_in.model_dump())
    session.add(parcel)
    await session.commit()
    await session.refresh(parcel)
    return parcel


async def update_parcel(session: AsyncSession, parcel_id: int, parcel_in: ParcelUpdate) -> Optional[Parcel]:
    values = parcel_in.model_dump(exclude_none=True)
    if values:
        await session.execute(update(Parcel).where(Parcel.id == parcel_id).values(**values))
        await session.commit()
    return await get_parcel(session, parcel_id)


async def delete_parcel(session: AsyncSession, parcel_id: int) -> None:
    await session.execute(delete(Parcel).where(Parcel.id == parcel_id))
    await session.commit()
