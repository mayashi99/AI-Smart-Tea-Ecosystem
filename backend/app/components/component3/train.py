"""
Component 03: YOLO11 Tea Grade Classification Model Training Pipeline.
(Delegates to app.components.component3.yolo11.train for modular organization)
"""

import sys
from pathlib import Path

# Ensure backend root is in sys.path when executed directly
backend_dir = Path(__file__).resolve().parents[3]
if str(backend_dir) not in sys.path:
    sys.path.insert(0, str(backend_dir))

from app.components.component3.yolo11.train import (
    train_tea_grade_model,
    main,
)

__all__ = ["train_tea_grade_model", "main"]

if __name__ == "__main__":
    main()
