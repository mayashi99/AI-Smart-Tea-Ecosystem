"""Compatibility entrypoint; implementation lives in the feature package."""
from pathlib import Path as _Path
_source = _Path(__file__).resolve().parents[2] / 'climate_incidence/training/37_prepare_climate_risk_modelling_data.py'
exec(compile(_source.read_bytes(), str(_source), "exec"), globals())
