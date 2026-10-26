"""
Component 03: ML Training & Evaluation Suite for YOLO11 Tea Grade Classification
"""

import sys
from pathlib import Path

# Add backend root to path
backend_dir = Path(__file__).resolve().parents[3]
if str(backend_dir) not in sys.path:
    sys.path.insert(0, str(backend_dir))

from app.components.component3.yolo11.train import train_tea_grade_model
from app.components.component3.yolo11.evaluate import evaluate_tea_model

__all__ = ["train_tea_grade_model", "evaluate_tea_model"]
