import httpx

from app.core.config import settings


async def geocode_address(address: str) -> tuple[float, float] | None:
    async with httpx.AsyncClient(headers={"User-Agent": settings.nominatim_user_agent}, timeout=10.0) as client:
        response = await client.get(
            "https://nominatim.openstreetmap.org/search",
            params={"q": address, "format": "json", "limit": 1},
        )
        response.raise_for_status()
        results = response.json()
        if not results:
            return None

        first = results[0]
        return float(first["lat"]), float(first["lon"])
