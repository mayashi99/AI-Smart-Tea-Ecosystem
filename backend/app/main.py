<<<<<<< HEAD
import os
import sys
from pathlib import Path
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

# Ensure backend root is in sys.path
backend_dir = Path(__file__).resolve().parent.parent
if str(backend_dir) not in sys.path:
    sys.path.insert(0, str(backend_dir))

# Component 03 (Tea Grade Classification, Purity, Mixed Composition & Defect Analysis)
from app.components.component3.api import (
    router as component3_router,
    tea_grade_router,
)

# Component 04 (Export Intelligence & Price/Demand Forecasting)
try:
    from app.api.component04 import router as component04_router
except ImportError:
    from app.components.component04.api import router as component04_router

from app.config import CORS_ORIGINS

app = FastAPI(
    title="AI Smart Tea Ecosystem API",
    description="Backend API powering the AI Smart Tea Ecosystem for the Sri Lankan Tea Industry, including YOLO11 Tea Grade Classification and Purity Analysis.",
    version="1.0.0",
)

# Enable CORS for frontend integration
env_origins = [origin.strip() for origin in os.getenv("CORS_ORIGINS", "").split(",") if origin.strip()]
cors_origins = env_origins if env_origins else CORS_ORIGINS

app.add_middleware(
    CORSMiddleware,
    allow_origins=cors_origins,
=======

from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from app.api.auth import router as auth_router
from app.api.component04 import router as component04_router
from app.components.Component02.plantation_health.api import router as component02_router
from app.components.Component02.harvest_readiness.YOLOv11.api import (
    router as harvest_router,
)
from app.components.Component02.expected_yield_prediction.api import (
    router as expected_yield_router,
)
from app.components.Component02.intelligent_harvest_planning.harvest_forecast import router as harvest_forecast_router


# ============================================================
# MAIN FASTAPI APPLICATION
# ============================================================

app = FastAPI(
    title="AI Smart Tea Ecosystem API",
    version="1.0.0",
)


# ============================================================
# CORS CONFIGURATION
# ============================================================

app.add_middleware(
    CORSMiddleware,
    allow_origins=[
        "http://localhost:5173",
        "http://127.0.0.1:5173",
        "http://localhost:4173",
        "http://127.0.0.1:4173",
    ],
    # Vite selects the next available development port (for example 5174)
    # when 5173 is already occupied. Keep CORS limited to local development
    # hosts while allowing that normal fallback behaviour.
    allow_origin_regex=r"https?://(localhost|127\.0\.0\.1):\d+",
>>>>>>> fd92d44cf58a6cda33b3fe6f51273af66269c02c
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

<<<<<<< HEAD
# Mount Component 03 (Tea Grade, Purity, Mixed Composition & Defect Analysis) routers
app.include_router(component3_router)
app.include_router(tea_grade_router)

# Mount Component 04 (Export Intelligence & Price/Demand Forecasting) router
=======

# ============================================================
# COMPONENT 02 - EXISTING PLANTATION HEALTH API
# ============================================================

app.include_router(component02_router)


# ============================================================
# COMPONENT 02 - EXISTING HARVEST READINESS API
# ============================================================

app.include_router(
    harvest_router,
    prefix="/component02/harvest-readiness",
)


# ============================================================
# COMPONENT 02 - EXPECTED YIELD PREDICTION API
# ============================================================

app.include_router(expected_yield_router)
app.include_router(harvest_forecast_router)
app.include_router(auth_router)
>>>>>>> fd92d44cf58a6cda33b3fe6f51273af66269c02c
app.include_router(component04_router)


# ============================================================
# ROOT ENDPOINT
# ============================================================

@app.get("/")
def root():
<<<<<<< HEAD
    return {
        "project": "AI-Smart-Tea-Ecosystem",
        "description": "Smart Tea Ecosystem for Sri Lankan Tea Industry",
        "status": "online",
        "endpoints": {
            "docs": "/docs",
            "redoc": "/redoc",
            "component03": {
                "name": "Tea Grade Classification, Purity, Mixed Composition & Defect Analysis",
                "predict": "/api/component3/predict",
                "purity": "/api/component3/purity",
                "info": "/api/component3/info",
                "health": "/api/component3/health",
                "grades": "/api/component3/grades",
                "tea_grade_predict": "/api/tea-grade/predict",
                "tea_grade_purity": "/api/tea-grade/purity",
                "tea_grade_info": "/api/tea-grade/info",
                "tea_grade_health": "/api/tea-grade/health",
                "tea_grade_grades": "/api/tea-grade/grades",
            },
            "component04": {
                "name": "Export Intelligence & Price/Demand Forecasting",
                "forecast": "/api/component04/demand/forecast",
                "readiness": "/api/component04/readiness/calculate",
                "advisor": "/api/component04/advisor/recommend",
                "passports": "/api/component04/traceability/passports",
            },
        },
    }


if __name__ == "__main__":
    import uvicorn
    port = int(os.getenv("PORT", 8000))
    uvicorn.run("app.main:app", host="0.0.0.0", port=port, reload=True)
=======
    return {"message": "CeylonTea IQ API"}
>>>>>>> fd92d44cf58a6cda33b3fe6f51273af66269c02c
