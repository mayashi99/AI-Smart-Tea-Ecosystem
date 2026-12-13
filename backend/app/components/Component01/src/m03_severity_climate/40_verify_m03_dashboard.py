"""Compatibility entrypoint; implementation lives in the feature package."""
from pathlib import Path as _Path
_source = _Path(__file__).resolve().parents[2] / 'climate_incidence/evaluation/40_verify_m03_dashboard.py'
exec(compile(_source.read_bytes(), str(_source), "exec"), globals())
