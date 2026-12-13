"""Compatibility entrypoint; implementation lives in the feature package."""
from pathlib import Path as _Path
_source = _Path(__file__).resolve().parents[2] / 'disease_spread/training/23_generate_multidisease_simulation.py'
exec(compile(_source.read_bytes(), str(_source), "exec"), globals())
