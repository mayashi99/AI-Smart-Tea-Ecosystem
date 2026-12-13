"""Compatibility import for the feature-organized implementation."""
import importlib
import sys
from pathlib import Path

_component_root = str(Path(__file__).resolve().parents[2])
if _component_root not in sys.path:
    sys.path.insert(0, _component_root)
sys.modules[__name__] = importlib.import_module("explainability_alerts.services.advanced_disease_advisory")
