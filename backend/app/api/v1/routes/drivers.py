from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.ext.asyncio import AsyncSession

from app.db.session import get_session
from app.schemas.driver import DriverCreate, DriverUpdate, DriverRead
from app.services.driver_service import get_drivers, create_driver, get_driver, update_driver, delete_driver

router = APIRouter()


@router.get("/", response_model=list[DriverRead])
async def list_drivers(status: str | None = None, session: AsyncSession = Depends(get_session)):
    return await get_drivers(session, status=status)


@router.post("/", response_model=DriverRead)
async def create_new_driver(driver_in: DriverCreate, session: AsyncSession = Depends(get_session)):
    return await create_driver(session, driver_in)


@router.get("/{driver_id}", response_model=DriverRead)
async def read_driver(driver_id: int, session: AsyncSession = Depends(get_session)):
    driver = await get_driver(session, driver_id)
    if not driver:
        raise HTTPException(status_code=404, detail="Driver not found")
    return driver


@router.put("/{driver_id}", response_model=DriverRead)
async def update_existing_driver(driver_id: int, driver_in: DriverUpdate, session: AsyncSession = Depends(get_session)):
    driver = await update_driver(session, driver_id, driver_in)
    if not driver:
        raise HTTPException(status_code=404, detail="Driver not found")
    return driver


@router.delete("/{driver_id}", status_code=204)
async def remove_driver(driver_id: int, session: AsyncSession = Depends(get_session)):
    driver = await get_driver(session, driver_id)
    if not driver:
        raise HTTPException(status_code=404, detail="Driver not found")
    await delete_driver(session, driver_id)
