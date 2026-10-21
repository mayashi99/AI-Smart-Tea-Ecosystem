"""
Component 03: YOLO11 Tea Grade Inference & Model Resolution Pipeline.
(Delegates to app.components.component3.yolo11.predict for modular organization)
"""

from app.components.component3.yolo11.predict import (
    predict_tea_grade,
    get_model_info,
    resolve_model_path,
    get_loaded_model,
)

__all__ = [
    "predict_tea_grade",
    "get_model_info",
    "resolve_model_path",
    "get_loaded_model",
]
