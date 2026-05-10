"""Initial schema - create all tables.

Revision ID: 001
Revises:
Create Date: 2026-05-10
"""
from alembic import op
import sqlalchemy as sa
from sqlalchemy import inspect


revision = "001"
down_revision = None
branch_labels = None
depends_on = None


def column_exists(table_name: str, column_name: str) -> bool:
    bind = op.get_bind()
    inspector = inspect(bind)
    columns = [col["name"] for col in inspector.get_columns(table_name)]
    return column_name in columns


def table_exists(table_name: str) -> bool:
    bind = op.get_bind()
    inspector = inspect(bind)
    return table_name in inspector.get_table_names()


def add_col(table: str, col: sa.Column) -> None:
    if not column_exists(table, col.name):
        op.add_column(table, col)


def upgrade() -> None:
    bind = op.get_bind()

    # ------------------------------------------------------------------
    # vehicles
    # ------------------------------------------------------------------
    if not table_exists("vehicles"):
        op.create_table(
            "vehicles",
            sa.Column("id", sa.Integer, primary_key=True, index=True),
            sa.Column("name", sa.String(120), nullable=False),
            sa.Column("license_plate", sa.String(40), nullable=False, unique=True),
            sa.Column("type", sa.String(20), nullable=False),
            sa.Column("capacity_kg", sa.Integer, nullable=False),
            sa.Column("status", sa.String(20), nullable=False, server_default="active"),
            sa.Column("current_lat", sa.Float, nullable=True),
            sa.Column("current_lng", sa.Float, nullable=True),
            sa.Column("created_at", sa.DateTime, nullable=True),
            sa.Column("fuel_type", sa.String(20), nullable=True, server_default="diesel"),
            sa.Column("fuel_efficiency_kmpl", sa.Float, nullable=True),
            sa.Column("max_stack_weight_kg", sa.Float, nullable=True),
            sa.Column("refrigeration_support", sa.Boolean, nullable=True, server_default="false"),
            sa.Column("maintenance_status", sa.String(30), nullable=True, server_default="operational"),
            sa.Column("next_maintenance_date", sa.DateTime, nullable=True),
            sa.Column("driver_name", sa.String(120), nullable=True),
            sa.Column("availability_status", sa.String(30), nullable=True, server_default="available"),
            sa.Column("fuel_level_percent", sa.Float, nullable=True),
        )
    else:
        # Add new columns to existing table safely
        for col in [
            sa.Column("fuel_type", sa.String(20), nullable=True),
            sa.Column("fuel_efficiency_kmpl", sa.Float, nullable=True),
            sa.Column("max_stack_weight_kg", sa.Float, nullable=True),
            sa.Column("refrigeration_support", sa.Boolean, nullable=True),
            sa.Column("maintenance_status", sa.String(30), nullable=True),
            sa.Column("next_maintenance_date", sa.DateTime, nullable=True),
            sa.Column("driver_name", sa.String(120), nullable=True),
            sa.Column("availability_status", sa.String(30), nullable=True),
            sa.Column("fuel_level_percent", sa.Float, nullable=True),
        ]:
            add_col("vehicles", col)

    # ------------------------------------------------------------------
    # drivers
    # ------------------------------------------------------------------
    if not table_exists("drivers"):
        op.create_table(
            "drivers",
            sa.Column("id", sa.Integer, primary_key=True, index=True),
            sa.Column("name", sa.String(120), nullable=False),
            sa.Column("contact", sa.String(80), nullable=True),
            sa.Column("license_number", sa.String(60), nullable=True),
            sa.Column("assigned_vehicle_id", sa.Integer, sa.ForeignKey("vehicles.id"), nullable=True),
            sa.Column("status", sa.String(30), nullable=False, server_default="available"),
            sa.Column("rating", sa.Float, nullable=True),
            sa.Column("total_deliveries", sa.Integer, nullable=True, server_default="0"),
            sa.Column("created_at", sa.DateTime, nullable=True),
        )

    # ------------------------------------------------------------------
    # parcels
    # ------------------------------------------------------------------
    if not table_exists("parcels"):
        op.create_table(
            "parcels",
            sa.Column("id", sa.Integer, primary_key=True, index=True),
            sa.Column("tracking_number", sa.String(80), nullable=False, unique=True),
            sa.Column("sender_name", sa.String(120), nullable=False),
            sa.Column("recipient_name", sa.String(120), nullable=False),
            sa.Column("recipient_address", sa.String(255), nullable=False),
            sa.Column("recipient_lat", sa.Float, nullable=True),
            sa.Column("recipient_lng", sa.Float, nullable=True),
            sa.Column("weight_kg", sa.Float, nullable=False),
            sa.Column("status", sa.String(20), nullable=False, server_default="pending"),
            sa.Column("vehicle_id", sa.Integer, sa.ForeignKey("vehicles.id"), nullable=True),
            sa.Column("created_at", sa.DateTime, nullable=True),
            sa.Column("delivered_at", sa.DateTime, nullable=True),
            sa.Column("fragility", sa.String(20), nullable=True, server_default="none"),
            sa.Column("stackable", sa.Boolean, nullable=True, server_default="true"),
            sa.Column("max_stack_weight_kg", sa.Float, nullable=True),
            sa.Column("priority", sa.String(20), nullable=True, server_default="medium"),
            sa.Column("special_instructions", sa.String(500), nullable=True),
            sa.Column("cod_amount", sa.Float, nullable=True),
            sa.Column("cluster_id", sa.Integer, nullable=True),
            sa.Column("route_sequence", sa.Integer, nullable=True),
            sa.Column("length_cm", sa.Float, nullable=True),
            sa.Column("width_cm", sa.Float, nullable=True),
            sa.Column("height_cm", sa.Float, nullable=True),
        )
    else:
        for col in [
            sa.Column("fragility", sa.String(20), nullable=True),
            sa.Column("stackable", sa.Boolean, nullable=True),
            sa.Column("max_stack_weight_kg", sa.Float, nullable=True),
            sa.Column("priority", sa.String(20), nullable=True),
            sa.Column("special_instructions", sa.String(500), nullable=True),
            sa.Column("cod_amount", sa.Float, nullable=True),
            sa.Column("cluster_id", sa.Integer, nullable=True),
            sa.Column("route_sequence", sa.Integer, nullable=True),
            sa.Column("length_cm", sa.Float, nullable=True),
            sa.Column("width_cm", sa.Float, nullable=True),
            sa.Column("height_cm", sa.Float, nullable=True),
        ]:
            add_col("parcels", col)

    # ------------------------------------------------------------------
    # routes
    # ------------------------------------------------------------------
    if not table_exists("routes"):
        op.create_table(
            "routes",
            sa.Column("id", sa.Integer, primary_key=True, index=True),
            sa.Column("name", sa.String(120), nullable=False),
            sa.Column("vehicle_id", sa.Integer, sa.ForeignKey("vehicles.id"), nullable=False),
            sa.Column("total_distance_km", sa.Float, nullable=False),
            sa.Column("estimated_duration_min", sa.Integer, nullable=False),
            sa.Column("status", sa.String(30), nullable=False, server_default="planned"),
            sa.Column("created_at", sa.DateTime, nullable=True),
            sa.Column("stops_json", sa.Text, nullable=True),
            sa.Column("estimated_fuel_cost", sa.Float, nullable=True),
            sa.Column("total_weight_kg", sa.Float, nullable=True),
        )
    else:
        for col in [
            sa.Column("stops_json", sa.Text, nullable=True),
            sa.Column("estimated_fuel_cost", sa.Float, nullable=True),
            sa.Column("total_weight_kg", sa.Float, nullable=True),
        ]:
            add_col("routes", col)

    # ------------------------------------------------------------------
    # trips
    # ------------------------------------------------------------------
    if not table_exists("trips"):
        op.create_table(
            "trips",
            sa.Column("id", sa.Integer, primary_key=True, index=True),
            sa.Column("trip_code", sa.String(80), nullable=False, unique=True),
            sa.Column("vehicle_id", sa.Integer, sa.ForeignKey("vehicles.id"), nullable=False),
            sa.Column("route_id", sa.Integer, sa.ForeignKey("routes.id"), nullable=False),
            sa.Column("driver_name", sa.String(120), nullable=False),
            sa.Column("status", sa.String(30), nullable=False, server_default="active"),
            sa.Column("start_time", sa.DateTime, nullable=True),
            sa.Column("end_time", sa.DateTime, nullable=True),
            sa.Column("total_stops", sa.Integer, nullable=False, server_default="0"),
            sa.Column("completed_stops", sa.Integer, nullable=False, server_default="0"),
            sa.Column("progress_percent", sa.Float, nullable=False, server_default="0.0"),
            sa.Column("driver_contact", sa.String(80), nullable=True),
            sa.Column("delay_min", sa.Integer, nullable=True, server_default="0"),
            sa.Column("is_delayed", sa.Boolean, nullable=True, server_default="false"),
            sa.Column("traffic_alert", sa.String(300), nullable=True),
            sa.Column("eta_next_stop_min", sa.Integer, nullable=True),
        )
    else:
        for col in [
            sa.Column("driver_contact", sa.String(80), nullable=True),
            sa.Column("delay_min", sa.Integer, nullable=True),
            sa.Column("is_delayed", sa.Boolean, nullable=True),
            sa.Column("traffic_alert", sa.String(300), nullable=True),
            sa.Column("eta_next_stop_min", sa.Integer, nullable=True),
        ]:
            add_col("trips", col)

    # ------------------------------------------------------------------
    # alerts
    # ------------------------------------------------------------------
    if not table_exists("alerts"):
        op.create_table(
            "alerts",
            sa.Column("id", sa.Integer, primary_key=True, index=True),
            sa.Column("title", sa.String(150), nullable=False),
            sa.Column("message", sa.String(500), nullable=False),
            sa.Column("type", sa.String(20), nullable=False, server_default="info"),
            sa.Column("is_read", sa.Boolean, nullable=False, server_default="false"),
            sa.Column("created_at", sa.DateTime, nullable=True),
            sa.Column("vehicle_id", sa.Integer, sa.ForeignKey("vehicles.id"), nullable=True),
        )


def downgrade() -> None:
    pass
