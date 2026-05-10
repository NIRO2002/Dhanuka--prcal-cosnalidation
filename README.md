# FleetOpt

## Local development

1. Clone repo

```bash
git clone <repo>
cd Fleet_Web_App
```

2. Backend

```bash
cd backend
pip install -e .
alembic upgrade head
python seed.py
uvicorn main:app --reload --host 0.0.0.0 --port 8000
```

(If you prefer Poetry: `poetry install`, `poetry run alembic upgrade head`, `poetry run python seed.py`, `poetry run uvicorn main:app --reload --host 0.0.0.0 --port 8000`.)

3. Frontend

```bash
cd ../frontend
npm install
npm run dev
```

4. Access the app

- Frontend: http://localhost:5173
- Backend: http://localhost:8000
- API Docs: http://localhost:8000/docs

## Run with Docker (Recommended)

Prerequisites: Docker + Docker Compose installed

```bash
git clone <repo>
cd Fleet_Web_App
docker-compose up --build
```

Frontend:  http://localhost:5173
Backend:   http://localhost:8000
API Docs:  http://localhost:8000/docs

Stop:

```bash
docker-compose down
```

Reset database volume:

```bash
docker-compose down -v
```

## Database connection details (PostgreSQL inside Docker)

- Host: localhost
- Port: 5432
- Database: fleetopt
- User: fleetopt_user
- Password: fleetopt_pass

You can connect with any PostgreSQL client (TablePlus, DBeaver, pgAdmin) using these credentials.

> Important notes:
> - The backend container runs `alembic upgrade head` on startup to auto-create tables
> - The backend container then runs `python seed.py` to populate sample data
> - PostgreSQL data is persisted in a Docker volume (`postgres_data`)
> - Hot reload is enabled for both backend (`--reload`) and frontend (`--host`)
> - If `seed.py` fails on re-run due to duplicate data, the script skips seeding when records already exist
