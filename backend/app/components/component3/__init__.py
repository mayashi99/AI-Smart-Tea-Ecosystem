"""
Component 03: AI-Powered Tea Grade, Purity, Mixed Composition & Defect Analysis
"""

from app.components.component3.yolo11 import (
    predict_tea_grade,
    get_model_info,
    resolve_model_path,
    get_loaded_model,
    train_tea_grade_model,
    evaluate_tea_model,
)
from app.components.component3.purity import (
    analyze_tea_purity,
)
from app.components.component3.mixed_composition import (
    analyze_mixed_composition,
)
from app.components.component3.defect_detector import (
    detect_unauthorized_particles,
)
from app.components.component3.demo_samples import (
    list_demo_samples_metadata,
    ensure_demo_samples_exist,
)
from app.components.component3.validator import (
    validate_tea_sample_image,
)

try:
    from app.components.component3.api import (
        router,
        tea_grade_router,
    )
except ImportError:
    router = None
    tea_grade_router = None

__all__ = [
    "predict_tea_grade",
    "get_model_info",
    "resolve_model_path",
    "get_loaded_model",
    "analyze_tea_purity",
    "analyze_mixed_composition",
    "detect_unauthorized_particles",
    "list_demo_samples_metadata",
    "ensure_demo_samples_exist",
    "train_tea_grade_model",
    "evaluate_tea_model",
    "validate_tea_sample_image",
    "router",
    "tea_grade_router",
]
