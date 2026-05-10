# Fleet Web App — Project Progress Summary

## Project overview
- Monorepo with two main parts:
  - `backend/`: Python FastAPI service with async SQLAlchemy and PostgreSQL database support.
  - `frontend/`: React + Vite web app with TypeScript, Tailwind CSS, and map/chart UI components.
- Docker Compose is configured to run a PostgreSQL database, the backend API, and the frontend app together.

## Backend
- Framework: FastAPI
- Python version: 3.11
- Package management: Poetry (`pyproject.toml`)
- Database ORM: SQLAlchemy 2.x with `asyncio`
- Database driver: `asyncpg` (plus `psycopg2-binary` installed)
- Schema migrations: Alembic
- App entrypoint: `backend/app/main.py`
- Key backend config file: `backend/app/core/config.py`
- Models live under: `backend/app/models/`
- Services and routing under: `backend/app/api/v1/`, `backend/app/services/`
- Database model entities include:
  - `Vehicle`: fleet vehicles, capacity, current location, status, fuel and maintenance info
  - `Parcel`: packages, tracking, recipient info, weight/size, route assignment, status
  - `Driver`: driver profiles, assigned vehicles, contact information
  - `Route` / `RouteStop`: route plans and stop details for deliveries
  - `Trip`: vehicle trips and route execution records
  - `Cluster`: delivery cluster assignments for optimization/grouping
  - `LoadPlan`: load distribution and vehicle planning information
  - `Report`: analytics and operational report records
  - `Alert`: vehicle or delivery alerts and notifications
  - `OptimizationResult`: route/load optimization outputs and summaries

## Frontend
- Framework: React 18
- Build tool: Vite
- Language: TypeScript
- UI/UX and state:
  - `frontend/src/components/` for reusable UI blocks
  - `frontend/src/pages/` for application screens
  - `frontend/src/services/api.ts` for backend API interaction
- Uses map UI libs like `leaflet` and `react-leaflet`
- Local dev command: `npm run dev`

## Docker compose
- File: `docker-compose.yml`
- Services:
  - `postgres`: PostgreSQL 16 in Docker
  - `backend`: Python backend container
  - `frontend`: React frontend container
- Volume: `postgres_data` persists PostgreSQL data
- Backend startup command in compose:
  - `alembic upgrade head`
  - `python seed.py`
  - `uvicorn main:app --host 0.0.0.0 --port 8000 --reload`

## Database connection details
- Docker service name for DB inside compose network: `postgres`
- Internal container port: `5432`
- Host machine mapping: `5433:5432`
- Correct host connection details for external tools:
  - Host: `localhost`
  - Port: `5433`
  - Database: `fleetopt`
  - User: `fleetopt_user`
  - Password: `fleetopt_pass`
- Backend container uses internal URL:
  - `postgresql+asyncpg://fleetopt_user:fleetopt_pass@postgres:5432/fleetopt`
- Note: `backend/app/core/config.py` contains a default local fallback URL, but Docker overrides it via `DATABASE_URL` environment variable.

## Current state and important notes
- The backend is set up to auto-create tables on startup via `metadata.create_all()` in `backend/app/main.py`.
- `seed.py` is used to populate initial data after migrations.
- The frontend expects the API at `http://localhost:8000` via `VITE_API_URL`.
- The README currently says PostgreSQL is on port `5432`, but the compose host mapping is actually `5433`.

## What to do next
1. Run `docker-compose up --build` from the project root.
2. Confirm the database is healthy and accessible.
3. Connect an external DB client to `localhost:5433` using the credentials above.
4. Open the frontend at `http://localhost:5173` and backend docs at `http://localhost:8000/docs`.

## Useful files
- `docker-compose.yml`
- `backend/Dockerfile`
- `backend/pyproject.toml`
- `backend/app/main.py`
- `backend/app/core/config.py`
- `frontend/package.json`
- `README.md`
