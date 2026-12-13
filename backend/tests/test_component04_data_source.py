import json
import os
import unittest
from unittest.mock import Mock, patch

from app.services.component04 import data_source as source


class DriveDataSourceTests(unittest.TestCase):
    def setUp(self):
        env = patch.dict(os.environ, {'COMPONENT04_DRIVE_FOLDER_ID': 'drive-folder-12345'})
        env.start()
        self.addCleanup(env.stop)
        source._index, source._index_at, source._blobs = {}, 0, {}

    def test_navigates_shared_root_without_reading_unrelated_components(self):
        folder = 'application/vnd.google-apps.folder'
        listings = {
            'drive-folder-12345': {'datasets': ('datasets-id', folder)},
            'datasets-id': {'processed': ('processed-id', folder)},
            'processed-id': {'component04': ('component04-id', folder), 'component02': ('other-id', folder)},
            'component04-id': {'auction_price_clean.csv': ('csv-id', 'text/csv')},
        }
        with patch.object(source, '_list_folder', side_effect=lambda fid: listings[fid]) as listing:
            self.assertTrue(source.exists(source.DATA_DIR / 'auction_price_clean.csv'))
            self.assertFalse(source.exists(source.DATA_DIR / 'missing.csv'))
            self.assertEqual(listing.call_count, 4)

    def test_memory_cache_reuses_download_and_returns_independent_frames(self):
        with patch.object(source, '_files', return_value={'data.csv': 'csv-id'}), patch.object(source, '_get', return_value=Mock(content=b'x\n1\n')) as download:
            first = source.read_csv(source.DATA_DIR / 'data.csv')
            first.loc[0, 'x'] = 99
            self.assertEqual(source.read_csv(source.DATA_DIR / 'data.csv').iloc[0]['x'], 1)
            download.assert_called_once()

    def test_missing_drive_file_does_not_silently_use_local_file(self):
        with patch.object(source, '_files', return_value={}):
            with self.assertRaisesRegex(source.DriveDataError, 'missing data.csv'):
                source.read_csv(source.DATA_DIR / 'data.csv')

    def test_html_download_is_rejected(self):
        with patch.object(source, '_files', return_value={'data.csv': 'csv-id'}), patch.object(source, '_get', return_value=Mock(content=b'<!DOCTYPE html><html>Sign in</html>')):
            with self.assertRaises(source.DriveDataError):
                source.read_csv(source.DATA_DIR / 'data.csv')

    def test_parses_drive_listing_without_evaluating_scripts(self):
        rows = [[['file-id', [], 'data.csv', 'text/csv']]]
        encoded = json.dumps(rows).replace('"', r'\x22')
        with patch.object(source, '_get', return_value=Mock(text="window['_DRIVE_ivd'] = '" + encoded + "';")):
            self.assertEqual(source._list_folder('folder'), {'data.csv': ('file-id', 'text/csv')})
