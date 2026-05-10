from typing import List, Optional

from sqlalchemy import select, update, delete
from sqlalchemy.ext.asyncio import AsyncSession

from app.models.driver import Driver
from app.schemas.driver import DriverCreate, DriverUpdate


async def get_drivers(session: AsyncSession, status: Optional[str] = None) -> List[Driver]:
    stmt = select(Driver)
    if status:
        stmt = stmt.where(Driver.status == status)
    result = await session.execute(stmt)
    return result.scalars().all()


async def get_driver(session: AsyncSession, driver_id: int) -> Optional[Driver]:
    result = await session.execute(select(Driver).where(Driver.id == driver_id))
    return result.scalar_one_or_none()


async def create_driver(session: AsyncSession, driver_in: DriverCreate) -> Driver:
    driver = Driver(**driver_in.model_dump())
    session.add(driver)
    await session.commit()
    await session.refresh(driver)
    return driver


async def update_driver(session: AsyncSession, driver_id: int, driver_in: DriverUpdate) -> Optional[Driver]:
    values = driver_in.model_dump(exclude_none=True)
    if values:
        await session.execute(update(Driver).where(Driver.id == driver_id).values(**values))
        await session.commit()
    return await get_driver(session, driver_id)


async def delete_driver(session: AsyncSession, driver_id: int) -> None:
    await session.execute(delete(Driver).where(Driver.id == driver_id))
    await session.commit()
