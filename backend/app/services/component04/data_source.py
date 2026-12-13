"""Read Component 04 artifacts from a public Drive folder or local files.

Drive data stays in process memory. The configured folder may be the shared
component04 root or its datasets/processed/component04 subfolder.
"""
from io import BytesIO
import json
import os
from pathlib import Path
import re
import threading
import time
from urllib.parse import urlsplit

from dotenv import load_dotenv
import pandas as pd
import requests

BACKEND_DIR = Path(__file__).resolve().parents[3]
DATA_DIR = BACKEND_DIR / 'ml/datasets/processed/component04'
load_dotenv(BACKEND_DIR.parent / '.env')
load_dotenv(BACKEND_DIR / '.env', override=True)
CACHE_SECONDS = 900
_lock = threading.RLock()
_index = {}
_index_at = 0.0
_blobs = {}


class DriveDataError(OSError):
    pass


def folder_id():
    value = os.getenv('COMPONENT04_DRIVE_FOLDER_ID', '').strip()
    if '://' in value:
        value = urlsplit(value).path.rstrip('/').split('/')[-1]
    if value and not re.fullmatch(r'[\w-]{10,}', value):
        raise DriveDataError('COMPONENT04_DRIVE_FOLDER_ID must be a Drive folder ID or folder URL.')
    return value


def _get(url, **kwargs):
    try:
        response = requests.get(url, timeout=(10, 90), **kwargs)
        response.raise_for_status()
        return response
    except requests.RequestException as exc:
        raise DriveDataError(f'Component 04 Drive request failed: {type(exc).__name__}. Check network access and folder sharing.') from exc


def _list_folder(identifier):
    html = _get('https://drive.google.com/drive/folders/' + identifier).text
    match = re.search(r"window\['_DRIVE_ivd'\] = '((?:\\.|[^'])*)'", html)
    if not match:
        raise DriveDataError('Cannot list the Component 04 Drive folder. Share the folder and its files as Anyone with the link / Viewer.')
    # Drive embeds a JSON string using JavaScript hex escapes. Decode only
    # escapes, preserving Unicode filenames, and never evaluate page scripts.
    encoded = re.sub(r'\\x([0-9a-fA-F]{2})', lambda m: chr(int(m[1], 16)), match[1])
    try:
        rows = json.loads(encoded.replace(r'\/', '/'))[0] or []
        entries = {row[2]: (row[0], row[3]) for row in rows}
    except (ValueError, TypeError, IndexError) as exc:
        raise DriveDataError('Drive folder listing format was not recognized.') from exc
    if len(entries) >= 50:
        raise DriveDataError('Drive folder listing may be paginated. Use a dedicated processed Component 04 folder with fewer than 50 entries.')
    return entries


def _files():
    global _index, _index_at
    with _lock:
        now = time.monotonic()
        root = folder_id()
        if _index and _index.get('_root') == root and now - _index_at < CACHE_SECONDS:
            return _index
        entries = _list_folder(root)
        # Accept the user-provided component root, datasets, processed, or the
        # final component04 artifact folder without walking unrelated components.
        for name in ('datasets', 'processed', 'component04'):
            if name in entries and entries[name][1] == 'application/vnd.google-apps.folder':
                entries = _list_folder(entries[name][0])
        result = {'_root': root}
        def collect(items, prefix=''):
            for name, (identifier, mime) in items.items():
                if mime == 'application/vnd.google-apps.folder':
                    if prefix.count('/') < 2:
                        collect(_list_folder(identifier), prefix + name + '/')
                elif name.endswith(('.csv', '.json')):
                    result[prefix + name] = identifier
        collect(entries)
        _index, _index_at = result, now
        return result


def _key(path):
    return Path(path).relative_to(DATA_DIR).as_posix()


def exists(path):
    if not folder_id():
        return Path(path).exists()
    return _key(path) in _files()


def _read(path):
    if not folder_id():
        return Path(path).read_bytes()
    key = _key(path)
    identifier = _files().get(key)
    if not identifier:
        raise DriveDataError(f'Component 04 Drive folder is missing {key}. Upload the processed/trained output to the shared folder.')
    # Serialize first downloads so simultaneous page requests reuse one blob.
    with _lock:
        now = time.monotonic()
        cached = _blobs.get(identifier)
        if cached and now - cached[0] < CACHE_SECONDS:
            return cached[1]
        content = _get('https://drive.google.com/uc', params={'export': 'download', 'id': identifier}).content
        if content.lstrip().lower().startswith((b'<!doctype html', b'<html')):
            raise DriveDataError(f'Drive returned a sharing/download page for {key}; enable Viewer link access for this file.')
        _blobs[identifier] = (time.monotonic(), content)
        return content


def read_csv(path, **kwargs):
    return pd.read_csv(BytesIO(_read(path)), **kwargs)


def read_json(path):
    return json.loads(_read(path).decode('utf-8-sig'))
