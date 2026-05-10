import asyncio
import json
from typing import Set

from fastapi import APIRouter, WebSocket, WebSocketDisconnect
from sqlalchemy import select
from sqlalchemy.ext.asyncio import AsyncSession

from app.core.database import engine
from app.models.trip import Trip
from app.models.vehicle import Vehicle

router = APIRouter()

# Track active WebSocket connections
active_connections: Set[WebSocket] = set()


async def get_active_trip_data() -> list:
    """Fetch active trip data from the database."""
    async with AsyncSession(engine) as session:
        result = await session.execute(select(Trip).where(Trip.status == "active"))
        trips = result.scalars().all()
        data = []
        for trip in trips:
            vehicle = await session.get(Vehicle, trip.vehicle_id)
            data.append({
                "id": trip.id,
                "trip_code": trip.trip_code,
                "vehicle_id": trip.vehicle_id,
                "route_id": trip.route_id,
                "driver_name": trip.driver_name,
                "driver_contact": trip.driver_contact,
                "status": trip.status,
                "progress_percent": trip.progress_percent,
                "total_stops": trip.total_stops,
                "completed_stops": trip.completed_stops,
                "remaining_stops": max(0, trip.total_stops - trip.completed_stops),
                "delay_min": trip.delay_min or 0,
                "is_delayed": trip.is_delayed or False,
                "traffic_alert": trip.traffic_alert,
                "eta_next_stop_min": trip.eta_next_stop_min,
                "vehicle_location": {
                    "lat": vehicle.current_lat if vehicle else 7.8731,
                    "lng": vehicle.current_lng if vehicle else 80.7718,
                    "timestamp": "live",
                },
            })
        return data


@router.websocket("/trips")
async def websocket_trips(websocket: WebSocket):
    await websocket.accept()
    active_connections.add(websocket)
    try:
        while True:
            try:
                trip_data = await get_active_trip_data()
                await websocket.send_text(json.dumps({"type": "trips_update", "data": trip_data}))
                await asyncio.sleep(5)
            except Exception:
                break
    except WebSocketDisconnect:
        pass
    finally:
        active_connections.discard(websocket)
