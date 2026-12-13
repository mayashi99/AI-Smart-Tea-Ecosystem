"""Compatibility entrypoint; implementation lives in the feature package."""
from pathlib import Path as _Path
_source = _Path(__file__).resolve().parents[2] / 'data_ingestion/scripts/15_build_conservative_grouped_split.py'
exec(compile(_source.read_bytes(), str(_source), "exec"), globals())
