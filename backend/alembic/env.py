import os
import re
from logging.config import fileConfig

from sqlalchemy import engine_from_config, pool
from alembic import context

# Import Base and all models so metadata is populated
from app.core.database import Base  # noqa: F401
import app.models.vehicle  # noqa: F401
import app.models.parcel  # noqa: F401
import app.models.route  # noqa: F401
import app.models.trip  # noqa: F401
import app.models.alert  # noqa: F401
import app.models.driver  # noqa: F401

config = context.config

if config.config_file_name is not None:
    fileConfig(config.config_file_name)

target_metadata = Base.metadata


def get_sync_url() -> str:
    """Convert asyncpg URL to psycopg2 URL for alembic."""
    url = os.environ.get("DATABASE_URL", config.get_main_option("sqlalchemy.url"))
    # Replace asyncpg driver with psycopg2 for sync operations
    sync_url = re.sub(r"postgresql\+asyncpg", "postgresql+psycopg2", url)
    return sync_url


def run_migrations_offline() -> None:
    url = get_sync_url()
    context.configure(
        url=url,
        target_metadata=target_metadata,
        literal_binds=True,
        dialect_opts={"paramstyle": "named"},
    )
    with context.begin_transaction():
        context.run_migrations()


def run_migrations_online() -> None:
    configuration = config.get_section(config.config_ini_section) or {}
    configuration["sqlalchemy.url"] = get_sync_url()

    connectable = engine_from_config(
        configuration,
        prefix="sqlalchemy.",
        poolclass=pool.NullPool,
    )

    with connectable.connect() as connection:
        context.configure(
            connection=connection,
            target_metadata=target_metadata,
            compare_type=True,
        )
        with context.begin_transaction():
            context.run_migrations()


if context.is_offline_mode():
    run_migrations_offline()
else:
    run_migrations_online()
