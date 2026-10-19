# Re-export Component 03 routers for unified app.api namespace
from app.components.component3.api import router, tea_grade_router

__all__ = ["router", "tea_grade_router"]
