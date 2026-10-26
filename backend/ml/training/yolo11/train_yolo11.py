#!/usr/bin/env python3
"""
Component 03: YOLO11 Training CLI Script
Trains or fine-tunes Ultralytics YOLO11 whole-image classification models on Sri Lankan tea leaf datasets.
"""

import sys
from pathlib import Path

# Add backend directory to path
backend_dir = Path(__file__).resolve().parents[3]
if str(backend_dir) not in sys.path:
    sys.path.insert(0, str(backend_dir))

from app.components.component3.yolo11.train import main

if __name__ == "__main__":
    main()
