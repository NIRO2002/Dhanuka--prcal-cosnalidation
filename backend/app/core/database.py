from sqlalchemy.ext.asyncio import AsyncAttrs, create_async_engine, AsyncSession
from sqlalchemy.orm import declarative_base, sessionmaker
from app.core.config import settings

engine = create_async_engine(settings.database_url, future=True, echo=False)
Base = declarative_base(cls=AsyncAttrs)
metadata = Base.metadata

# Import all models here so metadata is fully populated for alembic and create_all
def import_models() -> None:
    from app.models import vehicle, parcel, route, route_stop, trip, alert, driver, cluster, load_plan, report, optimization_result  # noqa: F401

import_models()
