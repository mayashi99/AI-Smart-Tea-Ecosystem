#!/usr/bin/env python3
"""
Component 03: YOLO11 Evaluation CLI Script
Evaluates trained YOLO11 models against tea dataset classes and generates precision, recall, F1, and confusion matrix reports.
"""

import sys
from pathlib import Path

# Add backend directory to path
backend_dir = Path(__file__).resolve().parents[3]
if str(backend_dir) not in sys.path:
    sys.path.insert(0, str(backend_dir))

from app.components.component3.yolo11.evaluate import main

if __name__ == "__main__":
    main()
