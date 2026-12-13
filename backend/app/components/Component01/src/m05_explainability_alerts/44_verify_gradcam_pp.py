"""Compatibility entrypoint; implementation lives in the feature package."""
from pathlib import Path as _Path
_source = _Path(__file__).resolve().parents[2] / 'explainability_alerts/evaluation/44_verify_gradcam_pp.py'
exec(compile(_source.read_bytes(), str(_source), "exec"), globals())
