"""Live trade exposure and headline-based geopolitical risk indicators."""

import os
import math
import re
import threading
import time
from io import BytesIO
from pathlib import Path
from datetime import datetime, timezone

import pandas as pd
import pycountry
import requests
from dotenv import load_dotenv


COMTRADE_URL = "https://comtradeapi.un.org/public/v1/preview/C/A/HS"
GDELT_URL = "https://api.gdeltproject.org/api/v2/doc/doc"
DRIVE_DOWNLOAD_URL = "https://drive.google.com/uc"
COMTRADE_REPORTER_CODE = 144
TEA_HS_CODE = "0902"
EXPORT_HISTORY_DEFAULT_FILE_ID = "1gqA3A3aDfRtN0eZ98wvK9uwmc3g5OsG_"
EXPORT_HISTORY_FILE_ID_ENV = "COMPONENT04_EXPORT_HISTORY_FILE_ID"
TRADE_LOOKBACK_YEARS = 5
MAX_MARKETS = 12
CACHE_SECONDS = 900
MANUAL_REFRESH_COOLDOWN_SECONDS = 30
REQUEST_TIMEOUT_SECONDS = 15
BACKEND_DIR = Path(__file__).resolve().parents[3]
load_dotenv(BACKEND_DIR / ".env")
EXPORT_HISTORY_FILE_ID = (
    os.getenv(EXPORT_HISTORY_FILE_ID_ENV, "").strip()
    or EXPORT_HISTORY_DEFAULT_FILE_ID
)
NEWS_QUERY = (
    '("war" OR "conflict" OR "airstrike" OR "sanction" OR "sanctions" OR '
    '"embargo" OR "embargoes" OR "trade restriction" OR "trade restrictions" OR '
    '"tariff" OR "tariffs" OR "export ban" OR "export bans" OR '
    '"shipping disruption" OR "shipping disruptions" OR "port closure" OR '
    '"port closures" OR "blockade" OR "blockades" OR "political unrest" OR '
    '"protests" OR "coup" OR "coups" OR "currency crisis" OR "debt crisis" OR '
    '"economic crisis" OR "recession")'
)

_CATEGORY_PATTERNS = {
    "armed_conflict": re.compile(
        r"\b(wars?|conflicts?|airstrikes?|invasions?|missile strikes?|military clashes?)\b",
        re.I,
    ),
    "trade_restrictions": re.compile(
        r"\b(sanctions?|embargo(?:es)?|tariffs?|trade restrictions?|export bans?|import bans?)\b",
        re.I,
    ),
    "shipping_disruption": re.compile(
        r"\b(shipping disruptions?|shipping routes?|port closures?|blockades?|suez|red sea|"
        r"strait of hormuz|freight disruptions?)\b",
        re.I,
    ),
    "political_instability": re.compile(
        r"\b(unrest|coups?|protests?|political crisi(?:s|es)|state of emergency|"
        r"states of emergency)\b",
        re.I,
    ),
    "economic_stress": re.compile(
        r"\b(currency crisi(?:s|es)|debt crisi(?:s|es)|sovereign defaults?|"
        r"recessions?|banking crises?|high inflation|economic crisi(?:s|es))\b",
        re.I,
    ),
}
_CATEGORY_WEIGHTS = {
    "armed_conflict": 30,
    "trade_restrictions": 25,
    "shipping_disruption": 25,
    "political_instability": 15,
    "economic_stress": 10,
}
_COUNTRY_ALIASES = {
    "AE": ("UAE",),
    "BO": ("Bolivia",),
    "CD": ("DR Congo", "Congo-Kinshasa"),
    "CG": ("Republic of the Congo", "Congo-Brazzaville"),
    "CI": ("Ivory Coast", "Cote d'Ivoire", "Côte d'Ivoire"),
    "GB": ("UK", "Britain"),
    "IR": ("Iran",),
    "KP": ("North Korea",),
    "KR": ("South Korea",),
    "RU": ("Russia",),
    "SY": ("Syria",),
    "TR": ("Turkey",),
    "TZ": ("Tanzania",),
    "US": ("USA", "United States"),
    "VE": ("Venezuela",),
    "VN": ("Vietnam",),
}
_cache_lock = threading.Lock()
_cached_snapshot = None
_cache_created_at = 0.0


class TradeRiskSourceError(Exception):
    """A public data source failed or returned an unusable response."""


def _request_json(source_name, url, params):
    try:
        response = requests.get(
            url,
            params=params,
            headers={"User-Agent": "CeylonTeaIQ/1.0"},
            timeout=REQUEST_TIMEOUT_SECONDS,
        )
    except requests.RequestException as exc:
        raise TradeRiskSourceError(
            f"{source_name} request failed ({type(exc).__name__}): {exc}"
        ) from exc

    if not response.ok:
        raise TradeRiskSourceError(
            f"{source_name} returned HTTP {response.status_code}."
        )
    try:
        payload = response.json()
    except ValueError as exc:
        raise TradeRiskSourceError(f"{source_name} returned invalid JSON.") from exc
    if not isinstance(payload, dict):
        raise TradeRiskSourceError(f"{source_name} returned an unexpected response.")
    return payload


def _request_bytes(source_name, url, params):
    try:
        response = requests.get(
            url,
            params=params,
            headers={"User-Agent": "CeylonTeaIQ/1.0"},
            timeout=REQUEST_TIMEOUT_SECONDS,
        )
    except requests.RequestException as exc:
        raise TradeRiskSourceError(
            f"{source_name} request failed ({type(exc).__name__}): {exc}"
        ) from exc

    if not response.ok:
        raise TradeRiskSourceError(
            f"{source_name} returned HTTP {response.status_code}."
        )
    if not response.content:
        raise TradeRiskSourceError(f"{source_name} returned an empty file.")
    if len(response.content) > 25_000_000:
        raise TradeRiskSourceError(
            f"{source_name} workbook exceeds the 25 MB download limit."
        )
    return response.content


def summarize_export_history(frame):
    required_columns = [
        "Year",
        "Month",
        "Country",
        "Quantity (kg)",
        "Value US$",
    ]
    missing_columns = [column for column in required_columns if column not in frame]
    if missing_columns:
        raise TradeRiskSourceError(
            "Drive export workbook is missing required columns: "
            + ", ".join(missing_columns)
        )

    data = frame[required_columns].copy()
    data["Country"] = data["Country"].astype("string").str.strip()
    if data["Country"].isna().any() or data["Country"].eq("").any():
        raise TradeRiskSourceError(
            "Drive export workbook contains rows without a destination country."
        )

    for column in ("Year", "Month", "Quantity (kg)", "Value US$"):
        numeric = pd.to_numeric(data[column], errors="coerce")
        invalid = data[column].notna() & numeric.isna()
        if invalid.any():
            raise TradeRiskSourceError(
                f"Drive export workbook contains invalid values in {column}."
            )
        data[column] = numeric

    if data[["Year", "Month"]].isna().any().any():
        raise TradeRiskSourceError(
            "Drive export workbook contains rows without a valid year or month."
        )
    if (data["Year"] % 1 != 0).any() or (data["Month"] % 1 != 0).any():
        raise TradeRiskSourceError(
            "Drive export workbook contains non-integer year or month values."
        )
    if not data["Month"].between(1, 12).all():
        raise TradeRiskSourceError(
            "Drive export workbook contains a month outside the range 1–12."
        )
    for column in ("Quantity (kg)", "Value US$"):
        if not data[column].dropna().map(math.isfinite).all():
            raise TradeRiskSourceError(
                f"Drive export workbook contains non-finite values in {column}."
            )

    missing_value_rows = int(
        data["Quantity (kg)"].isna().sum() + data["Value US$"].isna().sum()
    )
    annual = (
        data.groupby(["Country", "Year"], as_index=False)
        .agg(
            export_value_usd=("Value US$", "sum"),
            export_volume_kg=("Quantity (kg)", "sum"),
        )
        .sort_values(["Year", "export_value_usd"], ascending=[True, False])
    )
    if annual.empty:
        raise TradeRiskSourceError(
            "Drive export workbook contains no usable country-level export rows."
        )

    latest_year = int(annual["Year"].max())
    prior_year = latest_year - 1
    latest = annual[annual["Year"] == latest_year].sort_values(
        "export_value_usd", ascending=False
    )
    top_countries = []
    for row in latest.head(MAX_MARKETS).itertuples(index=False):
        country = row.Country
        series = annual[annual["Country"] == country].sort_values("Year")
        prior = series[series["Year"] == prior_year]
        prior_value = (
            float(prior.iloc[-1]["export_value_usd"]) if not prior.empty else None
        )
        current_value = float(row.export_value_usd)
        top_countries.append(
            {
                "country": str(country),
                "latest_year_value_usd": round(current_value, 2),
                "latest_year_volume_kg": round(float(row.export_volume_kg), 2),
                "prior_year_value_usd": (
                    round(prior_value, 2) if prior_value is not None else None
                ),
                "year_over_year_change_pct": (
                    round((current_value / prior_value - 1) * 100, 1)
                    if prior_value is not None and prior_value > 0
                    else None
                ),
                "annual_values": [
                    {
                        "year": int(item.Year),
                        "value_usd": round(float(item.export_value_usd), 2),
                    }
                    for item in series.itertuples(index=False)
                ],
            }
        )

    return {
        "year_range": [
            int(annual["Year"].min()),
            latest_year,
        ],
        "country_count": int(data["Country"].nunique()),
        "source_row_count": len(data),
        "aggregated_duplicate_row_count": int(
            data.duplicated(["Year", "Month", "Country"]).sum()
        ),
        "missing_value_row_count": missing_value_rows,
        "top_countries": top_countries,
    }


def fetch_export_history():
    file_id = EXPORT_HISTORY_FILE_ID
    if not re.fullmatch(r"[A-Za-z0-9_-]{10,}", file_id):
        raise TradeRiskSourceError(
            f"{EXPORT_HISTORY_FILE_ID_ENV} must be a Google Drive file ID."
        )
    content = _request_bytes(
        "Google Drive export history",
        DRIVE_DOWNLOAD_URL,
        {"export": "download", "id": file_id},
    )
    if not content.startswith(b"PK"):
        raise TradeRiskSourceError(
            "Google Drive did not return an XLSX workbook. Verify the file is shared "
            "with Anyone with the link as Viewer."
        )
    try:
        history = summarize_export_history(
            pd.read_excel(BytesIO(content), sheet_name="Exports")
        )
    except TradeRiskSourceError:
        raise
    except (ImportError, OSError, ValueError) as exc:
        raise TradeRiskSourceError(
            f"Could not read the Google Drive export workbook: {exc}"
        ) from exc
    history["source"] = {
        "status": "ok",
        "label": "Google Drive · Exports Volume workbook",
        "kind": "historical",
        "url": f"https://drive.google.com/file/d/{file_id}/view?usp=sharing",
    }
    return history


def _country_details(partner_code):
    country = pycountry.countries.get(numeric=f"{partner_code:03d}")
    if country is None:
        return f"UN partner {partner_code:03d}", [], False

    common_name = getattr(country, "common_name", None)
    names = {country.name}
    if common_name:
        names.add(common_name)
    names.update(_COUNTRY_ALIASES.get(country.alpha_2, ()))
    return common_name or country.name, sorted(names, key=len, reverse=True), True


def normalize_trade_rows(rows):
    """Convert Comtrade annual partner rows into sorted, country-level exposure."""
    values_by_partner = {}
    details_by_partner = {}
    missing_value_rows = 0
    unmapped_partners = 0
    excluded_aggregate_rows = 0

    for row in rows:
        try:
            partner_code = int(row["partnerCode"])
        except (KeyError, TypeError, ValueError) as exc:
            raise TradeRiskSourceError(
                "UN Comtrade returned a row without a valid partner code."
            ) from exc
        if partner_code == 0:
            excluded_aggregate_rows += 1
            continue

        raw_value = row.get("primaryValue")
        if raw_value is None:
            raw_value = row.get("fobvalue")
        if raw_value is None:
            missing_value_rows += 1
            continue
        try:
            export_value = float(raw_value)
        except (TypeError, ValueError) as exc:
            raise TradeRiskSourceError(
                f"UN Comtrade returned an invalid export value for partner {partner_code}."
            ) from exc
        if not math.isfinite(export_value) or export_value < 0:
            raise TradeRiskSourceError(
                f"UN Comtrade returned an invalid export value for partner {partner_code}."
            )

        country_name, search_names, mapped = _country_details(partner_code)
        if not mapped:
            unmapped_partners += 1
        values_by_partner[partner_code] = (
            values_by_partner.get(partner_code, 0.0) + export_value
        )
        details_by_partner[partner_code] = (country_name, search_names, mapped)

    total_export_value = sum(values_by_partner.values())
    markets = []
    for partner_code, export_value in values_by_partner.items():
        country_name, search_names, mapped = details_by_partner[partner_code]
        markets.append(
            {
                "partner_code": partner_code,
                "country": country_name,
                "country_mapped": mapped,
                "search_names": search_names,
                "export_value_usd": round(export_value, 2),
                "export_share_pct": round(
                    export_value / total_export_value * 100, 2
                )
                if total_export_value
                else 0,
                "risk_score": None,
                "risk_level": "unavailable",
                "signal_categories": [],
                "article_count": 0,
                "articles": [],
            }
        )

    markets.sort(key=lambda market: market["export_value_usd"], reverse=True)
    quality = {
        "unmapped_partner_count": unmapped_partners,
        "missing_value_row_count": missing_value_rows,
        "excluded_aggregate_row_count": excluded_aggregate_rows,
    }
    return markets, round(total_export_value, 2), quality


def fetch_trade_exposure():
    current_year = datetime.now(timezone.utc).year
    for year in range(current_year - 1, current_year - TRADE_LOOKBACK_YEARS - 1, -1):
        payload = _request_json(
            "UN Comtrade",
            COMTRADE_URL,
            {
                "reporterCode": COMTRADE_REPORTER_CODE,
                "cmdCode": TEA_HS_CODE,
                "flowCode": "X",
                "period": year,
            },
        )
        if payload.get("error"):
            raise TradeRiskSourceError(
                f"UN Comtrade reported an error: {payload['error']}"
            )
        rows = payload.get("data")
        if not isinstance(rows, list):
            raise TradeRiskSourceError(
                "UN Comtrade response did not contain a data list."
            )
        if not rows:
            continue
        markets, total, quality = normalize_trade_rows(rows)
        if markets:
            return {
                "year": year,
                "market_count": len(markets),
                "markets": markets[:MAX_MARKETS],
                "total_export_value_usd": total,
                "quality": quality,
                "source": {
                    "status": "ok",
                    "label": "UN Comtrade public preview",
                    "url": "https://comtradeapi.un.org/",
                },
            }
    raise TradeRiskSourceError(
        f"UN Comtrade returned no Sri Lankan tea export partner rows "
        f"for the last {TRADE_LOOKBACK_YEARS} complete years."
    )


def _contains_country_name(title, search_names):
    for name in search_names:
        if re.search(rf"(?<!\w){re.escape(name)}(?!\w)", title, re.I):
            return True
    return False


def score_headline_signals(headlines):
    """Return a transparent, non-probabilistic index from matched headline text."""
    categories = {
        category
        for headline in headlines
        for category, pattern in _CATEGORY_PATTERNS.items()
        if pattern.search(headline)
    }
    article_count = len(headlines)
    score = min(
        100,
        sum(_CATEGORY_WEIGHTS[category] for category in categories)
        + min(3, max(0, article_count - 1)) * 5,
    )
    if score >= 80:
        level = "critical"
    elif score >= 55:
        level = "high"
    elif score >= 25:
        level = "moderate"
    elif score > 0:
        level = "low"
    else:
        level = "no_recent_signals"
    return {
        "score": score,
        "level": level,
        "categories": sorted(categories),
    }


def fetch_news_signals(markets):
    payload = _request_json(
        "GDELT",
        GDELT_URL,
        {
            "query": NEWS_QUERY,
            "mode": "ArtList",
            "format": "json",
            "maxrecords": 250,
            "timespan": "7d",
            "sort": "HybridRel",
        },
    )
    if payload.get("error"):
        raise TradeRiskSourceError(f"GDELT reported an error: {payload['error']}")
    articles = payload.get("articles")
    if not isinstance(articles, list):
        raise TradeRiskSourceError(
            "GDELT response did not contain an articles list."
        )

    market_articles = {market["partner_code"]: [] for market in markets}
    global_articles = []
    seen_urls = set()
    for raw_article in articles:
        if not isinstance(raw_article, dict):
            continue
        title = str(raw_article.get("title") or "").strip()
        if not title:
            continue
        url = str(raw_article.get("url") or "").strip()
        identity = url or title
        if identity in seen_urls:
            continue
        seen_urls.add(identity)
        categories = score_headline_signals([title])["categories"]
        if not categories:
            continue
        article = {
            "title": title,
            "url": url,
            "domain": str(raw_article.get("domain") or ""),
            "seen_at": str(raw_article.get("seendate") or ""),
            "categories": categories,
        }
        matched_markets = [
            market
            for market in markets
            if market["country_mapped"]
            and _contains_country_name(title, market["search_names"])
        ]
        if matched_markets:
            for market in matched_markets:
                market_articles[market["partner_code"]].append(article)
        elif "shipping_disruption" in categories:
            global_articles.append(article)

    for market in markets:
        matching_articles = market_articles[market["partner_code"]]
        signal = score_headline_signals(
            [article["title"] for article in matching_articles]
        )
        market["risk_score"] = signal["score"]
        market["risk_level"] = signal["level"]
        market["signal_categories"] = signal["categories"]
        market["article_count"] = len(matching_articles)
        market["articles"] = matching_articles[:5]

    return {
        "status": "ok",
        "label": "GDELT DOC 2.0 headlines",
        "url": "https://api.gdeltproject.org/",
        "lookback": "7 days",
        "sampled_article_count": len(articles),
        "global_shipping_articles": global_articles[:5],
    }


def _build_snapshot():
    generated_at = datetime.now(timezone.utc).isoformat()
    trade = None
    try:
        trade = fetch_trade_exposure()
    except TradeRiskSourceError as exc:
        trade_source = {
            "status": "error",
            "label": "UN Comtrade public preview",
            "url": "https://comtradeapi.un.org/",
            "error": str(exc),
        }
    else:
        trade_source = trade["source"]

    historical_exports = None
    try:
        historical_exports = fetch_export_history()
    except TradeRiskSourceError as exc:
        history_source = {
            "status": "error",
            "label": "Google Drive · Exports Volume workbook",
            "kind": "historical",
            "url": f"https://drive.google.com/file/d/{EXPORT_HISTORY_FILE_ID}/view",
            "error": str(exc),
        }
    else:
        history_source = historical_exports.pop("source")

    markets = trade["markets"] if trade else []
    try:
        news_source = fetch_news_signals(markets)
    except TradeRiskSourceError as exc:
        news_source = {
            "status": "error",
            "label": "GDELT DOC 2.0 headlines",
            "url": "https://api.gdeltproject.org/",
            "lookback": "7 days",
            "error": str(exc),
            "sampled_article_count": 0,
            "global_shipping_articles": [],
        }
    if trade and news_source["status"] != "ok":
        for market in markets:
            market["risk_score"] = None
            market["risk_level"] = "unavailable"
    for market in markets:
        market.pop("search_names", None)
    alert_levels = {"high", "critical"}
    alerts = [
        {
            "country": market["country"],
            "level": market["risk_level"],
            "score": market["risk_score"],
            "categories": market["signal_categories"],
            "article_count": market["article_count"],
            "suggested_actions": [
                "Monitor the affected market and verify the source reports.",
                "Review shipment routing and payment exposure before dispatch.",
                "Evaluate alternative export destinations if disruption is confirmed.",
            ],
        }
        for market in markets
        if market["risk_level"] in alert_levels
    ]
    sources = {
        "comtrade": trade_source,
        "news": news_source,
        "drive_exports": history_source,
    }
    source_errors = [
        source["error"]
        for source in sources.values()
        if source.get("status") == "error"
    ]
    source_errors.extend(
        source["error"]
        for source in sources.values()
        if source.get("status") == "unavailable"
    )
    return {
        "status": "ok" if not source_errors else "partial",
        "generated_at": generated_at,
        "trade_year": trade["year"] if trade else None,
        "summary": {
            "markets_covered": trade["market_count"] if trade else 0,
            "total_export_value_usd": (
                trade["total_export_value_usd"] if trade else None
            ),
            "markets_with_signals": sum(
                market["article_count"] > 0 for market in markets
            ),
            "matched_headline_count": sum(
                market["article_count"] for market in markets
            ),
        },
        "markets": markets,
        "alerts": alerts,
        "sources": sources,
        "historical_exports": historical_exports,
        "data_quality": trade["quality"] if trade else None,
        "limitations": [
            "Headline signals are rule-based indicators, not trained-model probabilities or verified risk assessments.",
            "UN Comtrade values are annual reported/estimated tea export exposure, not predicted export losses.",
            "GDELT coverage is a sampled seven-day headline window; a missing headline is not proof of low risk.",
            "Drive export history is an annual aggregation of the shared workbook; it is historical context, not a live forecast.",
        ],
    }


def get_geopolitical_risk_snapshot(force_refresh=False):
    """Return a shared 15-minute snapshot to limit public-source request volume."""
    global _cached_snapshot, _cache_created_at
    with _cache_lock:
        now = time.monotonic()
        if _cached_snapshot is not None:
            cache_age = now - _cache_created_at
            if cache_age < CACHE_SECONDS and not force_refresh:
                return _cached_snapshot
            if force_refresh and cache_age < MANUAL_REFRESH_COOLDOWN_SECONDS:
                return _cached_snapshot
        _cached_snapshot = _build_snapshot()
        _cache_created_at = time.monotonic()
        return _cached_snapshot
