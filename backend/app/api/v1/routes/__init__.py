from fastapi import APIRouter

from app.api.v1.routes.vehicles import router as vehicles_router
from app.api.v1.routes.parcels import router as parcels_router
from app.api.v1.routes.routes import router as routes_router
from app.api.v1.routes.trips import router as trips_router
from app.api.v1.routes.alerts import router as alerts_router
from app.api.v1.routes.optimization import router as optimization_router
from app.api.v1.routes.drivers import router as drivers_router
from app.api.v1.routes.websocket import router as ws_router

router = APIRouter()
router.include_router(vehicles_router, prefix="/vehicles", tags=["Vehicles"])
router.include_router(parcels_router, prefix="/parcels", tags=["Parcels"])
router.include_router(routes_router, prefix="", tags=["Routes"])
router.include_router(trips_router, prefix="/trips", tags=["Trips"])
router.include_router(alerts_router, prefix="/alerts", tags=["Alerts"])
router.include_router(optimization_router, prefix="/optimization", tags=["Optimization"])
router.include_router(drivers_router, prefix="/drivers", tags=["Drivers"])
router.include_router(ws_router, prefix="/ws", tags=["WebSocket"])
