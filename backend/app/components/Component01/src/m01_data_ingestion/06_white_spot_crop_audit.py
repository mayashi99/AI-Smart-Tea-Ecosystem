"""Compatibility entrypoint; implementation lives in the feature package."""
from pathlib import Path as _Path
_source = _Path(__file__).resolve().parents[2] / 'data_ingestion/evaluation/06_white_spot_crop_audit.py'
exec(compile(_source.read_bytes(), str(_source), "exec"), globals())
