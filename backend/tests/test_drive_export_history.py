import unittest
from unittest.mock import patch

import pandas as pd
from app.services.component04 import drive_export_history as service


class DriveExportPriceTests(unittest.TestCase):
    def test_uses_quantity_weighted_fob_instead_of_averaging_row_prices(self):
        frame = pd.DataFrame([
            {'Year': 2025, 'Month': 1, 'Country': 'Iraq', 'Quantity (kg)': 10, 'Value US$': 10, 'Value (Rs.)': 1000},
            {'Year': 2025, 'Month': 1, 'Country': 'Iran', 'Quantity (kg)': 90, 'Value US$': 180, 'Value (Rs.)': 18000},
            {'Year': 2025, 'Month': 2, 'Country': 'Iraq', 'Quantity (kg)': 0, 'Value US$': 1, 'Value (Rs.)': 100},
        ])
        result = service.summarize_monthly_prices(frame)
        self.assertEqual(result['history'], [{'date': '2025-01-01', 'quantity_kg': 100.0, 'fob_lkr_per_kg': 190.0}])
        self.assertFalse(result['forecast_available'])
        self.assertEqual(result['price_basis'], 'export_fob')

    def test_export_history_without_rupee_values_cannot_be_used_as_lkr_prices(self):
        frame = pd.DataFrame([{'Year': 2025, 'Month': 1, 'Country': 'Iraq', 'Quantity (kg)': 10, 'Value US$': 10}])
        with self.assertRaises(ValueError):
            service.summarize_monthly_prices(frame)

    def test_cache_does_not_download_again_within_ttl(self):
        cached = {'history': [], 'price_basis': 'export_fob'}
        with patch.object(service, '_cached', cached), patch.object(service, '_created', service.time.monotonic()), patch.object(service.source, '_request_bytes') as download:
            self.assertIs(service.get_drive_export_prices(), cached)
            download.assert_not_called()


if __name__ == '__main__':
    unittest.main()
