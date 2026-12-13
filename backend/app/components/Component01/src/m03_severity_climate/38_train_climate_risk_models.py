"""Compatibility entrypoint; implementation lives in the feature package."""
from pathlib import Path as _Path
_source = _Path(__file__).resolve().parents[2] / 'climate_incidence/training/38_train_climate_risk_models.py'
exec(compile(_source.read_bytes(), str(_source), "exec"), globals())
