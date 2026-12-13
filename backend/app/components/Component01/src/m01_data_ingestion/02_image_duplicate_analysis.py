"""Compatibility entrypoint; implementation lives in the feature package."""
from pathlib import Path as _Path
_source = _Path(__file__).resolve().parents[2] / 'data_ingestion/evaluation/02_image_duplicate_analysis.py'
exec(compile(_source.read_bytes(), str(_source), "exec"), globals())
