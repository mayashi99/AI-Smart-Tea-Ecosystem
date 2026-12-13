"""Compatibility entrypoint; implementation lives in the feature package."""
from pathlib import Path as _Path
_source = _Path(__file__).resolve().parents[2] / 'explainability_alerts/scripts/41_generate_simulation_alerts.py'
exec(compile(_source.read_bytes(), str(_source), "exec"), globals())
