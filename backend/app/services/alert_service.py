from typing import List, Optional

from sqlalchemy import select, update, delete
from sqlalchemy.ext.asyncio import AsyncSession

from app.models.alert import Alert
from app.schemas.alert import AlertCreate, AlertUpdate


async def get_alerts(session: AsyncSession, unread_only: bool = False) -> List[Alert]:
    stmt = select(Alert)
    if unread_only:
        stmt = stmt.where(Alert.is_read == False)
    result = await session.execute(stmt)
    return result.scalars().all()


async def get_alert(session: AsyncSession, alert_id: int) -> Optional[Alert]:
    result = await session.execute(select(Alert).where(Alert.id == alert_id))
    return result.scalar_one_or_none()


async def create_alert(session: AsyncSession, alert_in: AlertCreate) -> Alert:
    alert = Alert(**alert_in.model_dump())
    session.add(alert)
    await session.commit()
    await session.refresh(alert)
    return alert


async def update_alert(session: AsyncSession, alert_id: int, alert_in: AlertUpdate) -> Optional[Alert]:
    values = alert_in.model_dump(exclude_none=True)
    if values:
        await session.execute(update(Alert).where(Alert.id == alert_id).values(**values))
        await session.commit()
    return await get_alert(session, alert_id)


async def delete_alert(session: AsyncSession, alert_id: int) -> None:
    await session.execute(delete(Alert).where(Alert.id == alert_id))
    await session.commit()
