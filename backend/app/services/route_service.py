from typing import List, Optional

from sqlalchemy import select, update, delete
from sqlalchemy.ext.asyncio import AsyncSession

from app.models.route import Route
from app.schemas.route import RouteCreate, RouteUpdate


async def get_routes(session: AsyncSession, status: Optional[str] = None) -> List[Route]:
    stmt = select(Route)
    if status:
        stmt = stmt.where(Route.status == status)
    result = await session.execute(stmt)
    return result.scalars().all()


async def get_route(session: AsyncSession, route_id: int) -> Optional[Route]:
    result = await session.execute(select(Route).where(Route.id == route_id))
    return result.scalar_one_or_none()


async def create_route(session: AsyncSession, route_in: RouteCreate) -> Route:
    route = Route(**route_in.model_dump())
    session.add(route)
    await session.commit()
    await session.refresh(route)
    return route


async def update_route(session: AsyncSession, route_id: int, route_in: RouteUpdate) -> Optional[Route]:
    values = route_in.model_dump(exclude_none=True)
    if values:
        await session.execute(update(Route).where(Route.id == route_id).values(**values))
        await session.commit()
    return await get_route(session, route_id)


async def delete_route(session: AsyncSession, route_id: int) -> None:
    await session.execute(delete(Route).where(Route.id == route_id))
    await session.commit()
