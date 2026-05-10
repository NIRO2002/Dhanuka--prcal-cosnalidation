from typing import List

from app.models.vehicle import Vehicle
from app.models.parcel import Parcel


def assign_parcels_to_vehicles(parcels: List[Parcel], vehicles: List[Vehicle]) -> List[dict]:
    if not vehicles:
        return []

    parcels_sorted = sorted(
        [p for p in parcels if p.status != "delivered"],
        key=lambda item: item.weight_kg,
        reverse=True,
    )
    assignments = [
        {
            "vehicle_id": v.id,
            "vehicle_name": v.name,
            "assigned_parcel_ids": [],
            "assigned_parcels_detail": [],
            "total_weight": 0.0,
            "capacity": v.capacity_kg,
            "overload": False,
            "stack_violations": [],
        }
        for v in vehicles
    ]

    for parcel in parcels_sorted:
        for assignment in assignments:
            if assignment["total_weight"] + parcel.weight_kg <= assignment["capacity"]:
                assignment["assigned_parcel_ids"].append(parcel.id)
                assignment["assigned_parcels_detail"].append({
                    "id": parcel.id,
                    "tracking_number": parcel.tracking_number,
                    "recipient_name": parcel.recipient_name,
                    "weight_kg": parcel.weight_kg,
                    "fragility": parcel.fragility or "none",
                    "stackable": parcel.stackable if parcel.stackable is not None else True,
                    "priority": parcel.priority or "medium",
                })
                assignment["total_weight"] += parcel.weight_kg

                # Check stack violation: fragile parcel being loaded under heavy items
                if parcel.fragility in ("fragile", "very_fragile") and not (parcel.stackable is False):
                    fragile_under_load = parcel.max_stack_weight_kg or 0
                    if assignment["total_weight"] > fragile_under_load + parcel.weight_kg:
                        assignment["stack_violations"].append(
                            f"Parcel #{parcel.id} ({parcel.fragility}) may be under excessive load"
                        )
                break

    result = []
    for a in assignments:
        cap_used = round((a["total_weight"] / a["capacity"] * 100) if a["capacity"] else 0, 1)
        result.append({
            "vehicle_id": a["vehicle_id"],
            "vehicle_name": a["vehicle_name"],
            "assigned_parcel_ids": a["assigned_parcel_ids"],
            "assigned_parcels_detail": a["assigned_parcels_detail"],
            "total_weight": round(a["total_weight"], 2),
            "capacity_used_percent": cap_used,
            "overload_warning": cap_used > 100,
            "stack_violations": a["stack_violations"],
        })
    return result
