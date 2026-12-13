"""Compatibility entrypoint; implementation lives in the feature package."""
from pathlib import Path as _Path
_source = _Path(__file__).resolve().parents[2] / 'explainability_alerts/evaluation/41_verify_alerts.py'
exec(compile(_source.read_bytes(), str(_source), "exec"), globals())
