"""Monthly export FOB history read from Drive, cached only in memory."""
from io import BytesIO
import re
import threading
import time

import pandas as pd

from app.services.component04 import geopolitical_risk as source

_lock = threading.Lock()
_cached = None
_created = 0.0


def summarize_monthly_prices(frame):
    # Reuse the export workbook schema and country/date validation.
    source.summarize_export_history(frame)
    required = ['Year', 'Month', 'Quantity (kg)', 'Value (Rs.)']
    if not set(required).issubset(frame.columns):
        raise ValueError('Export workbook requires Year, Month, Quantity (kg), and Value (Rs.).')
    data = frame[required].apply(pd.to_numeric, errors='coerce')
    # Unknown prices must not be treated as zero-value exports.
    data = data.dropna()
    data = data[(data['Quantity (kg)'] > 0) & (data['Value (Rs.)'] >= 0)]
    if data.empty or not data.map(lambda value: pd.notna(value) and float('-inf') < value < float('inf')).all().all():
        raise ValueError('Export workbook has no usable finite price observations.')
    monthly = data.groupby(['Year', 'Month'], as_index=False)[['Quantity (kg)', 'Value (Rs.)']].sum()
    history = []
    for _, row in monthly.iterrows():
        history.append({
            'date': f"{int(row['Year']):04d}-{int(row['Month']):02d}-01",
            'quantity_kg': float(row['Quantity (kg)']),
            'fob_lkr_per_kg': float(row['Value (Rs.)'] / row['Quantity (kg)']),
        })
    return {'history': history, 'price_basis': 'export_fob', 'forecast_available': False}


def get_drive_export_prices():
    global _cached, _created
    with _lock:
        if _cached is not None and time.monotonic() - _created < source.CACHE_SECONDS:
            return _cached
        file_id = source.EXPORT_HISTORY_FILE_ID
        if not re.fullmatch(r'[A-Za-z0-9_-]{10,}', file_id):
            raise source.TradeRiskSourceError('COMPONENT04_EXPORT_HISTORY_FILE_ID must be a Google Drive file ID.')
        content = source._request_bytes('Google Drive export history', source.DRIVE_DOWNLOAD_URL, {'export': 'download', 'id': file_id})
        if not content.startswith(b'PK'):
            raise source.TradeRiskSourceError('Drive did not return an XLSX workbook. Share the file with Anyone with the link as Viewer.')
        result = summarize_monthly_prices(pd.read_excel(BytesIO(content), sheet_name='Exports'))
        result['source'] = {'label': 'Google Drive export workbook', 'url': f'https://drive.google.com/file/d/{file_id}/view'}
        _cached, _created = result, time.monotonic()
        return result
