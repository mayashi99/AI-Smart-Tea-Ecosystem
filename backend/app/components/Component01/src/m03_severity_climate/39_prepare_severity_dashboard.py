"""Compatibility entrypoint; implementation lives in the feature package."""
from pathlib import Path as _Path
_source = _Path(__file__).resolve().parents[2] / 'climate_incidence/training/39_prepare_severity_dashboard.py'
exec(compile(_source.read_bytes(), str(_source), "exec"), globals())
