import json
from fastapi import APIRouter, Depends, HTTPException, UploadFile, File
from sqlalchemy.ext.asyncio import AsyncSession
from datetime import datetime

from app.db.session import get_session
from app.schemas.parcel import ParcelCreate, ParcelUpdate, ParcelRead
from app.services.parcel_service import (
    get_parcels,
    create_parcel,
    get_parcel,
    update_parcel,
    delete_parcel,
)
from app.services.geocoding_service import geocode_address

router = APIRouter()


@router.get("/", response_model=list[ParcelRead])
async def list_parcels(status: str | None = None, session: AsyncSession = Depends(get_session)):
    return await get_parcels(session, status=status)


@router.post("/", response_model=ParcelRead)
async def create_new_parcel(parcel_in: ParcelCreate, session: AsyncSession = Depends(get_session)):
    return await create_parcel(session, parcel_in)


@router.post("/bulk-upload")
async def bulk_upload_parcels(
    file: UploadFile = File(...),
    session: AsyncSession = Depends(get_session),
):
    """Bulk upload parcels via CSV file."""
    if not file.filename.endswith(".csv"):
        raise HTTPException(status_code=400, detail="Only CSV files are supported")

    content = await file.read()
    lines = content.decode("utf-8").splitlines()
    if not lines:
        raise HTTPException(status_code=400, detail="Empty CSV file")

    headers = [h.strip() for h in lines[0].split(",")]
    required = {"tracking_number", "sender_name", "recipient_name", "recipient_address", "weight_kg"}
    if not required.issubset(set(headers)):
        raise HTTPException(
            status_code=400,
            detail=f"CSV must contain columns: {', '.join(required)}",
        )

    created = []
    errors = []
    for i, line in enumerate(lines[1:], start=2):
        values = [v.strip() for v in line.split(",")]
        if len(values) < len(headers):
            errors.append(f"Row {i}: insufficient columns")
            continue
        row = dict(zip(headers, values))
        try:
            parcel_data = ParcelCreate(
                tracking_number=row["tracking_number"],
                sender_name=row["sender_name"],
                recipient_name=row["recipient_name"],
                recipient_address=row["recipient_address"],
                weight_kg=float(row["weight_kg"]),
                status=row.get("status", "pending"),
                priority=row.get("priority", "medium"),
                fragility=row.get("fragility", "none"),
                special_instructions=row.get("special_instructions"),
                cod_amount=float(row["cod_amount"]) if row.get("cod_amount") else None,
            )
            parcel = await create_parcel(session, parcel_data)
            created.append(parcel.id)
        except Exception as e:
            errors.append(f"Row {i}: {str(e)}")

    return {"created": len(created), "parcel_ids": created, "errors": errors}


@router.get("/{parcel_id}", response_model=ParcelRead)
async def read_parcel(parcel_id: int, session: AsyncSession = Depends(get_session)):
    parcel = await get_parcel(session, parcel_id)
    if not parcel:
        raise HTTPException(status_code=404, detail="Parcel not found")
    return parcel


@router.put("/{parcel_id}", response_model=ParcelRead)
async def update_existing_parcel(parcel_id: int, parcel_in: ParcelUpdate, session: AsyncSession = Depends(get_session)):
    parcel = await update_parcel(session, parcel_id, parcel_in)
    if not parcel:
        raise HTTPException(status_code=404, detail="Parcel not found")
    return parcel


@router.delete("/{parcel_id}", status_code=204)
async def remove_parcel(parcel_id: int, session: AsyncSession = Depends(get_session)):
    parcel = await get_parcel(session, parcel_id)
    if not parcel:
        raise HTTPException(status_code=404, detail="Parcel not found")
    await delete_parcel(session, parcel_id)


@router.post("/{parcel_id}/geocode", response_model=ParcelRead)
async def geocode_parcel(parcel_id: int, session: AsyncSession = Depends(get_session)):
    parcel = await get_parcel(session, parcel_id)
    if not parcel:
        raise HTTPException(status_code=404, detail="Parcel not found")
    coordinates = await geocode_address(parcel.recipient_address)
    if coordinates is None:
        raise HTTPException(status_code=400, detail="Unable to geocode address")
    parcel = await update_parcel(
        session,
        parcel_id,
        ParcelUpdate(recipient_lat=coordinates[0], recipient_lng=coordinates[1]),
    )
    return parcel


@router.put("/{parcel_id}/mark-delivered", response_model=ParcelRead)
async def mark_parcel_delivered(parcel_id: int, session: AsyncSession = Depends(get_session)):
    parcel = await get_parcel(session, parcel_id)
    if not parcel:
        raise HTTPException(status_code=404, detail="Parcel not found")
    return await update_parcel(
        session,
        parcel_id,
        ParcelUpdate(status="delivered", delivered_at=datetime.utcnow()),
    )
