"""Compatibility entrypoint; implementation lives in the feature package."""
from pathlib import Path as _Path
_source = _Path(__file__).resolve().parents[2] / 'disease_spread/evaluation/33_audit_spread_handover.py'
exec(compile(_source.read_bytes(), str(_source), "exec"), globals())
