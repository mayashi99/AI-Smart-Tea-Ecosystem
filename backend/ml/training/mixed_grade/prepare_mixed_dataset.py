#!/usr/bin/env python3
"""
Component 03: Standalone Mixed Tea Dataset Annotation Template Generator

Generates a clean CSV annotation template for multi-label tea-grade classification
of mixed tea leaf samples without altering original images or modifying models.

Target Columns:
    image, BOP, BOP_1A, BP, DUST, FBOP, FBOPF_Exsp, FBOPF_sp, Fngs1
"""

import sys
from pathlib import Path

# Add project root to sys.path and invoke shared implementation
project_root = Path(__file__).resolve().parents[4]
sys.path.insert(0, str(project_root))

from prepare_mixed_dataset import main

if __name__ == "__main__":
    main()
