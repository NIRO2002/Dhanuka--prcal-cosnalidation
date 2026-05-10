from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.ext.asyncio import AsyncSession

from app.db.session import get_session
from app.schemas.alert import AlertCreate, AlertUpdate, AlertRead
from app.services.alert_service import (
    get_alerts,
    create_alert,
    get_alert,
    update_alert,
    delete_alert,
)

router = APIRouter()


@router.get("/", response_model=list[AlertRead])
async def list_alerts(unread: bool = False, session: AsyncSession = Depends(get_session)):
    return await get_alerts(session, unread_only=unread)


@router.post("/", response_model=AlertRead)
async def create_new_alert(alert_in: AlertCreate, session: AsyncSession = Depends(get_session)):
    return await create_alert(session, alert_in)


@router.get("/{alert_id}", response_model=AlertRead)
async def read_alert(alert_id: int, session: AsyncSession = Depends(get_session)):
    alert = await get_alert(session, alert_id)
    if not alert:
        raise HTTPException(status_code=404, detail="Alert not found")
    return alert


@router.put("/{alert_id}", response_model=AlertRead)
async def update_existing_alert(alert_id: int, alert_in: AlertUpdate, session: AsyncSession = Depends(get_session)):
    alert = await update_alert(session, alert_id, alert_in)
    if not alert:
        raise HTTPException(status_code=404, detail="Alert not found")
    return alert


@router.delete("/{alert_id}", status_code=204)
async def remove_alert(alert_id: int, session: AsyncSession = Depends(get_session)):
    alert = await get_alert(session, alert_id)
    if not alert:
        raise HTTPException(status_code=404, detail="Alert not found")
    await delete_alert(session, alert_id)
