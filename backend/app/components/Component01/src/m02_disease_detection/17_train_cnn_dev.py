"""Compatibility entrypoint; implementation lives in the feature package."""
from pathlib import Path as _Path
_source = _Path(__file__).resolve().parents[2] / 'disease_detection/training/17_train_cnn_dev.py'
exec(compile(_source.read_bytes(), str(_source), "exec"), globals())
