import asyncio
from datetime import datetime, timedelta
from random import choice, randint, uniform

from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select

from app.core.database import engine
from app.models.vehicle import Vehicle
from app.models.parcel import Parcel
from app.models.route import Route
from app.models.trip import Trip
from app.models.alert import Alert
from app.models.driver import Driver

VEHICLE_TYPES = ["van", "truck", "bike"]
VEHICLE_STATUSES = ["active", "active", "active", "inactive", "maintenance"]
FUEL_TYPES = ["diesel", "petrol", "electric", "hybrid"]
MAINTENANCE_STATUSES = ["operational", "operational", "due_soon", "scheduled"]
PARCEL_STATUSES = ["pending", "in_transit", "delivered", "failed"]
PRIORITIES = ["low", "medium", "medium", "high", "urgent"]
FRAGILITIES = ["none", "none", "fragile", "very_fragile"]
ALERT_TYPES = ["info", "warning", "error", "success"]

ADDRESSES = [
    {"address": "123 Marine Drive, Colombo", "lat": 6.9271, "lng": 79.8612},
    {"address": "56 Kandy Road, Peradeniya", "lat": 7.2560, "lng": 80.5902},
    {"address": "42 Galle Road, Galle", "lat": 6.0535, "lng": 80.2210},
    {"address": "11 Negombo Beach Road, Negombo", "lat": 7.2000, "lng": 79.8380},
    {"address": "77 Jaffna Road, Anuradhapura", "lat": 8.3114, "lng": 80.4037},
    {"address": "18 Ella Main Street, Ella", "lat": 6.8403, "lng": 81.1117},
    {"address": "90 Matara Road, Matara", "lat": 5.9480, "lng": 80.5349},
    {"address": "33 Trincomalee Road, Trincomalee", "lat": 8.5867, "lng": 81.2152},
    {"address": "14 Polonnaruwa Road, Polonnaruwa", "lat": 7.9360, "lng": 81.0000},
    {"address": "28 Ratnapura Road, Ratnapura", "lat": 6.6950, "lng": 80.3846},
]

DRIVER_NAMES = [
    ("Kamal Perera", "0771234567"),
    ("Nimal Silva", "0779876543"),
    ("Suresh Fernando", "0712345678"),
    ("Priya Jayawardena", "0752223333"),
    ("Roshan Bandara", "0761119999"),
]


def make_vehicle(index: int) -> Vehicle:
    return Vehicle(
        name=f"Vehicle {index}",
        license_plate=f"FLEET-{1000 + index}",
        type=choice(VEHICLE_TYPES),
        capacity_kg=randint(200, 1200),
        status=choice(VEHICLE_STATUSES),
        current_lat=6.9 + randint(-10, 10) * 0.05,
        current_lng=79.8 + randint(-10, 10) * 0.05,
        fuel_type=choice(FUEL_TYPES),
        fuel_efficiency_kmpl=round(uniform(5.0, 18.0), 1),
        max_stack_weight_kg=randint(300, 800),
        refrigeration_support=choice([True, False]),
        maintenance_status=choice(MAINTENANCE_STATUSES),
        availability_status=choice(["available", "assigned", "on_trip"]),
        fuel_level_percent=round(uniform(20.0, 100.0), 1),
    )


def make_parcel(index: int, vehicle_id: int | None) -> Parcel:
    address = choice(ADDRESSES)
    status = choice(PARCEL_STATUSES)
    delivered_at = None
    if status == "delivered":
        delivered_at = datetime.utcnow() - timedelta(days=randint(1, 7))
    dim = (randint(10, 80), randint(10, 60), randint(5, 40))
    return Parcel(
        tracking_number=f"FOPT-{10000 + index}",
        sender_name=f"Sender {index}",
        recipient_name=f"Recipient {index}",
        recipient_address=address["address"],
        recipient_lat=address["lat"],
        recipient_lng=address["lng"],
        weight_kg=round(uniform(0.5, 30.0), 2),
        status=status,
        vehicle_id=vehicle_id,
        created_at=datetime.utcnow() - timedelta(days=randint(0, 7)),
        delivered_at=delivered_at,
        fragility=choice(FRAGILITIES),
        stackable=choice([True, True, False]),
        max_stack_weight_kg=randint(50, 500),
        priority=choice(PRIORITIES),
        special_instructions=choice([None, None, "Keep dry", "Handle with care", "Signature required"]),
        cod_amount=round(uniform(500, 5000), 2) if choice([True, False]) else None,
        length_cm=dim[0],
        width_cm=dim[1],
        height_cm=dim[2],
    )


def make_route(index: int, vehicle_id: int) -> Route:
    return Route(
        name=f"Route {index}",
        vehicle_id=vehicle_id,
        total_distance_km=randint(15, 120),
        estimated_duration_min=randint(45, 240),
        estimated_fuel_cost=round(uniform(500, 2500), 2),
        status=choice(["planned", "active", "completed"]),
        created_at=datetime.utcnow() - timedelta(days=randint(0, 5)),
    )


def make_trip(index: int, vehicle_id: int, route_id: int) -> Trip:
    percent = randint(10, 95)
    status = "active" if index <= 6 else choice(["completed", "cancelled"])
    start_time = datetime.utcnow() - timedelta(hours=randint(1, 8))
    end_time = start_time + timedelta(hours=randint(1, 5)) if status != "active" else None
    is_delayed = choice([True, False, False, False])
    driver_name, driver_contact = choice(DRIVER_NAMES)
    return Trip(
        trip_code=f"TRIP-{2000 + index}",
        vehicle_id=vehicle_id,
        route_id=route_id,
        driver_name=driver_name,
        driver_contact=driver_contact,
        status=status,
        start_time=start_time,
        end_time=end_time,
        total_stops=randint(5, 15),
        completed_stops=int(percent / 100 * randint(5, 15)),
        progress_percent=percent,
        delay_min=randint(5, 30) if is_delayed else 0,
        is_delayed=is_delayed,
        traffic_alert="Heavy traffic on A1 highway" if is_delayed else None,
        eta_next_stop_min=randint(5, 45),
    )


def make_alert(index: int, vehicle_id: int | None) -> Alert:
    return Alert(
        title=f"Alert {index}",
        message=f"Route update for vehicle {vehicle_id or 'N/A'}.",
        type=choice(ALERT_TYPES),
        is_read=index % 2 == 0,
        vehicle_id=vehicle_id,
        created_at=datetime.utcnow() - timedelta(hours=randint(1, 24)),
    )


def make_driver(index: int) -> Driver:
    name, contact = DRIVER_NAMES[index % len(DRIVER_NAMES)]
    return Driver(
        name=name,
        contact=contact,
        license_number=f"LIC-{5000 + index}",
        status=choice(["available", "on_trip", "off_duty"]),
        rating=round(uniform(3.5, 5.0), 1),
        total_deliveries=randint(50, 500),
    )


async def seed() -> None:
    async with AsyncSession(engine) as session:
        result = await session.execute(select(Vehicle).limit(1))
        if result.scalars().first():
            print("Seed data already exists. Skipping.")
            return

        vehicles = [make_vehicle(i) for i in range(1, 11)]
        session.add_all(vehicles)
        await session.commit()

        vehicles = (await session.execute(select(Vehicle))).scalars().all()
        vehicle_ids = [v.id for v in vehicles]

        drivers = [make_driver(i) for i in range(5)]
        session.add_all(drivers)
        await session.commit()

        parcels = [make_parcel(i, choice(vehicle_ids)) for i in range(1, 51)]
        session.add_all(parcels)
        await session.commit()

        routes = [make_route(i, choice(vehicle_ids)) for i in range(1, 11)]
        session.add_all(routes)
        await session.commit()

        routes = (await session.execute(select(Route))).scalars().all()
        route_ids = [r.id for r in routes]

        trips = [make_trip(i, choice(vehicle_ids), choice(route_ids)) for i in range(1, 11)]
        session.add_all(trips)
        await session.commit()

        alerts = [make_alert(i, choice(vehicle_ids + [None])) for i in range(1, 8)]
        session.add_all(alerts)
        await session.commit()

        print("✅ Seed data created successfully.")


if __name__ == "__main__":
    asyncio.run(seed())
