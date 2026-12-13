import unittest
from unittest.mock import patch

from app.services.component04 import geopolitical_risk


class GeopoliticalRiskTests(unittest.TestCase):
    def test_summarizes_duplicate_export_rows_and_year_over_year_change(self):
        frame = geopolitical_risk.pd.DataFrame(
            [
                {"Year": 2024, "Month": 1, "Country": "Iraq", "Quantity (kg)": 100, "Value US$": 1000},
                {"Year": 2024, "Month": 1, "Country": "Iraq", "Quantity (kg)": 50, "Value US$": 500},
                {"Year": 2025, "Month": 1, "Country": "Iraq", "Quantity (kg)": 180, "Value US$": 1800},
                {"Year": 2025, "Month": 1, "Country": "Iran", "Quantity (kg)": 20, "Value US$": 200},
            ]
        )

        summary = geopolitical_risk.summarize_export_history(frame)

        self.assertEqual(summary["year_range"], [2024, 2025])
        self.assertEqual(summary["source_row_count"], 4)
        self.assertEqual(summary["aggregated_duplicate_row_count"], 1)
        self.assertEqual(summary["top_countries"][0]["country"], "Iraq")
        self.assertEqual(summary["top_countries"][0]["latest_year_value_usd"], 1800)
        self.assertEqual(summary["top_countries"][0]["latest_year_volume_kg"], 180)
        self.assertEqual(summary["top_countries"][0]["year_over_year_change_pct"], 20)

    def test_normalizes_partner_values_and_excludes_world_aggregate(self):
        rows = [
            {"partnerCode": 156, "primaryValue": 120.0},
            {"partnerCode": 840, "primaryValue": 80.0},
            {"partnerCode": 0, "primaryValue": 200.0},
        ]

        markets, total, quality = geopolitical_risk.normalize_trade_rows(rows)

        self.assertEqual(total, 200.0)
        self.assertEqual([market["country"] for market in markets], ["China", "United States"])
        self.assertEqual(markets[0]["export_share_pct"], 60.0)
        self.assertEqual(quality["excluded_aggregate_row_count"], 1)

    def test_scores_headlines_as_nonprobabilistic_signal_bands(self):
        result = geopolitical_risk.score_headline_signals(
            [
                "Trade restrictions follow new sanctions as shipping disruption hits port",
                "New political crisis reported",
            ]
        )

        self.assertEqual(result["score"], 70)
        self.assertEqual(result["level"], "high")
        self.assertEqual(
            result["categories"],
            ["political_instability", "shipping_disruption", "trade_restrictions"],
        )

    def test_no_matching_headline_is_not_labeled_low_risk(self):
        result = geopolitical_risk.score_headline_signals([])

        self.assertEqual(result["score"], 0)
        self.assertEqual(result["level"], "no_recent_signals")

    def test_fetches_news_once_and_matches_country_headlines(self):
        markets = [
            {
                "partner_code": 840,
                "country": "United States",
                "country_mapped": True,
                "search_names": ["United States", "USA"],
                "risk_score": None,
                "risk_level": "unavailable",
                "signal_categories": [],
                "article_count": 0,
                "articles": [],
            }
        ]
        payload = {
            "articles": [
                {
                    "title": "United States adds new trade restrictions",
                    "url": "https://example.com/trade-story",
                    "domain": "example.com",
                    "seendate": "20261212T120000Z",
                }
            ]
        }

        with patch.object(
            geopolitical_risk, "_request_json", return_value=payload
        ) as request:
            source = geopolitical_risk.fetch_news_signals(markets)

        request.assert_called_once()
        self.assertEqual(source["status"], "ok")
        self.assertEqual(markets[0]["risk_score"], 25)
        self.assertEqual(markets[0]["article_count"], 1)

    def test_partial_snapshot_keeps_trade_data_when_news_source_fails(self):
        market = {
            "partner_code": 840,
            "country": "United States",
            "country_mapped": True,
            "search_names": ["United States"],
            "export_value_usd": 100.0,
            "export_share_pct": 100.0,
            "risk_score": 20,
            "risk_level": "low",
            "signal_categories": ["trade_restrictions"],
            "article_count": 1,
            "articles": [],
        }
        trade = {
            "year": 2025,
            "market_count": 1,
            "markets": [market],
            "total_export_value_usd": 100.0,
            "quality": {
                "unmapped_partner_count": 0,
                "missing_value_row_count": 0,
                "excluded_aggregate_row_count": 0,
            },
            "source": {"status": "ok", "label": "UN Comtrade public preview", "url": "https://comtradeapi.un.org/"},
        }

        with (
            patch.object(geopolitical_risk, "fetch_trade_exposure", return_value=trade),
            patch.object(
                geopolitical_risk,
                "fetch_export_history",
                return_value={
                    "year_range": [2024, 2025],
                    "top_countries": [],
                    "source": {
                        "status": "ok",
                        "label": "Google Drive · Exports Volume workbook",
                        "kind": "historical",
                        "url": "https://drive.google.com/",
                    },
                },
            ),
            patch.object(
                geopolitical_risk,
                "fetch_news_signals",
                side_effect=geopolitical_risk.TradeRiskSourceError(
                    "GDELT returned HTTP 429."
                ),
            ),
        ):
            snapshot = geopolitical_risk._build_snapshot()

        self.assertEqual(snapshot["status"], "partial")
        self.assertEqual(snapshot["sources"]["news"]["status"], "error")
        self.assertEqual(snapshot["markets"][0]["risk_score"], None)
        self.assertEqual(snapshot["markets"][0]["risk_level"], "unavailable")

    def test_news_source_is_still_checked_when_trade_source_fails(self):
        news = {
            "status": "ok",
            "label": "GDELT DOC 2.0 headlines",
            "url": "https://api.gdeltproject.org/",
            "lookback": "7 days",
            "sampled_article_count": 1,
            "global_shipping_articles": [],
        }

        with (
            patch.object(
                geopolitical_risk,
                "fetch_trade_exposure",
                side_effect=geopolitical_risk.TradeRiskSourceError(
                    "UN Comtrade unavailable."
                ),
            ),
            patch.object(geopolitical_risk, "fetch_news_signals", return_value=news),
            patch.object(
                geopolitical_risk,
                "fetch_export_history",
                side_effect=geopolitical_risk.TradeRiskSourceError(
                    "Google Drive export history unavailable."
                ),
            ),
        ):
            snapshot = geopolitical_risk._build_snapshot()

        self.assertEqual(snapshot["status"], "partial")
        self.assertEqual(snapshot["sources"]["comtrade"]["status"], "error")
        self.assertEqual(snapshot["sources"]["news"]["status"], "ok")
        self.assertEqual(snapshot["sources"]["drive_exports"]["status"], "error")
        self.assertEqual(snapshot["markets"], [])


if __name__ == "__main__":
    unittest.main()
