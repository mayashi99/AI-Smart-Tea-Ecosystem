from pathlib import Path

import pandas as pd
from fastapi import APIRouter, Depends, HTTPException, Query, Response
from pydantic import BaseModel, Field
from typing import Literal
from urllib.parse import quote, urlsplit
from io import BytesIO

from app.core.rbac import (
    audit,
    ensure_passport_batch,
    get_passport_batch,
    get_public_batch,
    require_permission,
    role_has_permission,
)
from app.services.component04.digital_passport import add_passport_event, list_passports, verify_ledger
from app.services.component04.export_advisor import make_recommendations
from app.services.component04.export_readiness import calculate_export_readiness
from app.services.component04.geopolitical_risk import get_geopolitical_risk_snapshot
from app.services.component04.zone_intelligence import calculate_zone_quality, get_zone_intelligence_data
from app.services.component04 import data_source
from app.services.component04.drive_export_history import get_drive_export_prices
from app.services.component04.geopolitical_risk import TradeRiskSourceError


router = APIRouter(prefix="/api/component04", tags=["component04"])


class ExportAdvisorRequest(BaseModel):
    question: str = Field(min_length=5, max_length=1200)
    destination_country: str | None = Field(default=None, max_length=100)
    business_goal: str | None = Field(default=None, max_length=300)
    zone: Literal["High Growns", "Medium Growns", "Low Growns"] | None = None
    climate_suitability: float | None = Field(default=None, ge=0, le=100)
    export_success_rate: float | None = Field(default=None, ge=0, le=100)
    climate_evidence: str | None = Field(default=None, max_length=300)
    export_success_evidence: str | None = Field(default=None, max_length=300)


class ExportReadinessRequest(BaseModel):
    destination_country: str | None = Field(default=None, max_length=100)
    monthly_capacity_tonnes: float = Field(gt=0, le=1_000_000)
    documents: dict[str, bool]
    quality_controls_ready: bool


class PassportEventRequest(BaseModel):
    batch_id: str = Field(min_length=3, max_length=80, pattern=r"^[A-Za-z0-9][A-Za-z0-9._-]*$")
    event_type: Literal["Batch created", "Collected", "Processed", "Quality checked", "Packed", "Exported", "Received"]
    location: str = Field(min_length=2, max_length=120)
    tea_grade: str = Field(min_length=1, max_length=80)
    quantity_kg: float = Field(gt=0, le=100_000_000)
    note: str | None = Field(default=None, max_length=500)
    quality_result: Literal["pass", "fail", "pending"] | None = None
    evidence_reference: str | None = Field(default=None, max_length=300)


class ZoneQualityRequest(BaseModel):
    zone: Literal["High Growns", "Medium Growns", "Low Growns"]
    climate_suitability: float = Field(ge=0, le=100)
    export_success_rate: float = Field(ge=0, le=100)
    climate_evidence: str | None = Field(default=None, max_length=300)
    export_success_evidence: str | None = Field(default=None, max_length=300)


ML_DIR = Path(__file__).resolve().parents[2] / "ml"
DATA_DIR = ML_DIR / "datasets" / "processed" / "component04"

METRICS_FILE = DATA_DIR / "auction_price_lstm_metrics.csv"
PREDICTIONS_FILE = DATA_DIR / "auction_price_lstm_predictions.csv"
FORECAST_FILE = DATA_DIR / "auction_price_lstm_future_forecast.csv"

TEST_COMPARISON_FILE = DATA_DIR / "auction_price_lstm_test_comparison.csv"

TRAIN_FILE = DATA_DIR / "auction_price_lstm_train.csv"
TEST_FILE = DATA_DIR / "auction_price_lstm_test.csv"
EXPORT_METRICS_FILE = DATA_DIR / "export_demand_metrics.json"
EXPORT_FORECAST_FILE = DATA_DIR / "export_demand_forecast.csv"
EXPORT_TEST_FILE = DATA_DIR / "export_demand_test_predictions.csv"
EXPORT_COMPARISON_FILE = DATA_DIR / "export_demand_model_comparison.csv"
COMBINED_PRICE_METRICS_FILE = DATA_DIR / "combined_auction_price_metrics.json"
COMBINED_PRICE_FORECAST_FILE = DATA_DIR / "combined_auction_price_forecast.csv"
COMBINED_PRICE_TEST_FILE = DATA_DIR / "combined_auction_price_test_predictions.csv"
COMBINED_PRICE_COMPARISON_FILE = DATA_DIR / "combined_auction_price_model_comparison.csv"
USD_FORECAST_DIR = DATA_DIR / "usd_forecasting"
USD_MODEL_NAMES = ("ridge", "extra_trees")

def read_csv(path: Path) -> pd.DataFrame:
    try:
        return data_source.read_csv(path)
    except (OSError, ValueError) as exc:
        raise HTTPException(status_code=503, detail=str(exc)) from exc


@router.get("/train-output")
def get_train_output(user: dict = Depends(require_permission("dashboard:view"))):
    metrics_df = read_csv(METRICS_FILE)
    predictions_df = read_csv(PREDICTIONS_FILE)
    forecast_df = read_csv(FORECAST_FILE)
    test_comparison_df = read_csv(TEST_COMPARISON_FILE)
    train_df = read_csv(TRAIN_FILE)
    test_df = read_csv(TEST_FILE)

    if metrics_df.empty:
        raise HTTPException(status_code=404, detail="Training metrics are empty")

    predictions_df["lstm_error"] = (
        predictions_df["actual_avg_price_lkr"]
        - predictions_df["lstm_predicted_avg_price_lkr"]
    ).round(2)
    predictions_df["lstm_absolute_error"] = predictions_df["lstm_error"].abs().round(2)
    predictions_df["lstm_error_percent"] = (
        predictions_df["lstm_absolute_error"]
        / predictions_df["actual_avg_price_lkr"].replace(0, pd.NA)
        * 100
    ).round(2)

    zones = sorted(metrics_df["growing_zone"].dropna().unique().tolist())
    default_zone = "Total" if "Total" in zones else zones[0]
    default_metrics_df = metrics_df[metrics_df["growing_zone"].eq(default_zone)]
    # One selected production model is written per zone; this supports the
    # explicitly labelled local fallback when TensorFlow is not installed.
    lstm_metric = default_metrics_df.iloc[0].to_dict()
    zone_periods = {}
    for zone in zones:
        zone_train_df = train_df[train_df["growing_zone"].eq(zone)]
        zone_test_df = test_df[test_df["growing_zone"].eq(zone)]
        zone_periods[zone] = {
            "train_start": zone_train_df["auction_date"].min(),
            "train_end": zone_train_df["auction_date"].max(),
            "test_start": zone_test_df["auction_date"].min(),
            "test_end": zone_test_df["auction_date"].max(),
        }

    return {
        "model": lstm_metric.get("model", "LSTM"),
        "default_zone": default_zone,
        "zones": zones,
        "metrics": {
            "mae": round(float(lstm_metric["mae"]), 2),
            "rmse": round(float(lstm_metric["rmse"]), 2),
            "mape": round(float(lstm_metric.get("mape", 0)), 2),
            "r2": round(float(lstm_metric.get("r2", 0)), 4),
            "train_rows": int(lstm_metric["train_rows"]),
            "test_rows": int(lstm_metric["test_rows"]),
        },
        "model_metrics": [
            {
                "growing_zone": row["growing_zone"],
                "model": row["model"],
                "lookback_months": int(row["lookback_months"]),
                "hidden_size": int(row["hidden_size"]),
                "epochs": int(row["epochs"]),
                "train_rows": int(row["train_rows"]),
                "test_rows": int(row["test_rows"]),
                "mae": round(float(row["mae"]), 2),
                "rmse": round(float(row["rmse"]), 2),
                "mape": round(float(row.get("mape", 0)), 2),
                "r2": round(float(row.get("r2", 0)), 4),
                "batch_size": int(row.get("batch_size", 0)),
                "learning_rate": float(row.get("learning_rate", 0)),
                "model_type": row.get("model_type", "lstm"),
                "prediction_strategy": row.get("prediction_strategy", "calibrated_lstm"),
            }
            for row in metrics_df.to_dict(orient="records")
        ],
        "best_test_model": "LSTM",
        "lstm": {
            "role": "Direct monthly auction price forecasting",
            "framework": lstm_metric.get("framework", "numpy"),
            "lookback_months": int(lstm_metric["lookback_months"]),
            "hidden_size": int(lstm_metric["hidden_size"]),
            "epochs": int(lstm_metric["epochs"]),
            "mape": round(float(lstm_metric.get("mape", 0)), 2),
            "r2": round(float(lstm_metric.get("r2", 0)), 4),
            "model_type": lstm_metric.get("model_type", "lstm"),
            "prediction_strategy": lstm_metric.get("prediction_strategy", "calibrated_lstm"),
            "recursive_prediction": str(lstm_metric.get("prediction_strategy", "")).startswith("recursive"),
        },
        "periods": {
            "train_start": train_df["auction_date"].min(),
            "train_end": train_df["auction_date"].max(),
            "test_start": test_df["auction_date"].min(),
            "test_end": test_df["auction_date"].max(),
        },
        "zone_periods": zone_periods,
        "predictions": predictions_df.round(2).to_dict(orient="records"),
        "test_comparison": test_comparison_df.round(2).to_dict(orient="records"),
        "future_forecast": forecast_df.round(2).to_dict(orient="records"),
    }


@router.get("/export-demand")
def get_export_demand(user: dict = Depends(require_permission("forecast:view"))):
    """Return monthly export volume history, holdout predictions, and forecast."""
    try:
        metrics = data_source.read_json(EXPORT_METRICS_FILE)
        forecast = read_csv(EXPORT_FORECAST_FILE)
        test_predictions = read_csv(EXPORT_TEST_FILE)
        model_comparison = read_csv(EXPORT_COMPARISON_FILE)
        monthly = read_csv(DATA_DIR / "export_demand_monthly.csv")
    except (ValueError, OSError) as exc:
        raise HTTPException(status_code=500, detail=f"Could not read export demand outputs: {exc}") from exc
    return {
        "metrics": metrics,
        "history": monthly.to_dict(orient="records"),
        "test_predictions": test_predictions.to_dict(orient="records"),
        "model_comparison": model_comparison.to_dict(orient="records"),
        "forecast": forecast.to_dict(orient="records"),
    }


@router.get("/export-price-history")
def get_export_price_history(user: dict = Depends(require_permission("dashboard:view"))):
    """Drive export FOB observations; these are not auction forecasts."""
    try:
        return get_drive_export_prices()
    except (TradeRiskSourceError, ValueError, OSError, ImportError) as exc:
        raise HTTPException(status_code=503, detail=f"Could not load Drive export prices: {exc}") from exc


@router.get("/combined-auction-price")
def get_combined_auction_price(user: dict = Depends(require_permission("dashboard:view"))):
    """Return best-model monthly price forecast from the combined workbook."""
    try:
        metrics = data_source.read_json(COMBINED_PRICE_METRICS_FILE)
        return {
            "metrics": metrics,
            "history": read_csv(DATA_DIR / "combined_auction_price_monthly.csv").to_dict(orient="records"),
            "test_predictions": read_csv(COMBINED_PRICE_TEST_FILE).to_dict(orient="records"),
            "model_comparison": read_csv(COMBINED_PRICE_COMPARISON_FILE).to_dict(orient="records"),
            "forecast": read_csv(COMBINED_PRICE_FORECAST_FILE).to_dict(orient="records"),
        }
    except (ValueError, OSError) as exc:
        raise HTTPException(status_code=500, detail=f"Could not read combined auction price outputs: {exc}") from exc


@router.get("/usd-forecast")
def get_usd_forecast(user: dict = Depends(require_permission("usd_forecast:view"))):
    """Return USD/LKR model comparisons, holdout predictions, and future forecasts."""
    metadata_file = USD_FORECAST_DIR / "forecast_metadata.json"
    comparison_file = USD_FORECAST_DIR / "model_comparison.csv"
    required_files = [metadata_file, comparison_file]
    required_files.extend(
        USD_FORECAST_DIR / model_name / filename
        for model_name in USD_MODEL_NAMES
        for filename in ("forecast.csv", "test_predictions.csv")
    )
    missing_files = [path.name for path in required_files if not data_source.exists(path)]
    if missing_files:
        raise HTTPException(
            status_code=404,
            detail=f"USD forecast outputs are not available: {', '.join(missing_files)}. Train the USD forecasting models first.",
        )
    try:
        return {
            "metadata": data_source.read_json(metadata_file),
            "model_comparison": read_csv(comparison_file).to_dict(orient="records"),
            "forecasts": {
                model_name: read_csv(USD_FORECAST_DIR / model_name / "forecast.csv").to_dict(orient="records")
                for model_name in USD_MODEL_NAMES
            },
            "test_predictions": {
                model_name: read_csv(USD_FORECAST_DIR / model_name / "test_predictions.csv").to_dict(orient="records")
                for model_name in USD_MODEL_NAMES
            },
        }
    except (ValueError, OSError, KeyError) as exc:
        raise HTTPException(status_code=500, detail=f"Could not read USD forecast outputs: {exc}") from exc


@router.post("/export-advisor")
def post_export_advisor(request: ExportAdvisorRequest, user: dict = Depends(require_permission("insights:view"))):
    """Generate export planning recommendations grounded in local data and RAG documents."""
    try:
        preferences = request.model_dump(exclude={"question"})
        if request.zone and (request.climate_suitability is None or request.export_success_rate is None):
            raise HTTPException(status_code=422, detail="Zone recommendations require climate suitability and export success scores.")
        return make_recommendations(request.question, preferences)
    except (FileNotFoundError, data_source.DriveDataError) as exc:
        raise HTTPException(status_code=503, detail=str(exc)) from exc
    except (ValueError, KeyError) as exc:
        raise HTTPException(status_code=422, detail=f"Could not prepare grounded advice: {exc}") from exc


@router.post("/export-readiness")
def post_export_readiness(request: ExportReadinessRequest, user: dict = Depends(require_permission("readiness:calculate"))):
    expected_documents = {"business_registration", "tea_board_registration", "quality_certificate", "origin_certificate", "shipment_plan"}
    if set(request.documents) != expected_documents:
        raise HTTPException(status_code=422, detail=f"documents must contain exactly: {', '.join(sorted(expected_documents))}")
    try:
        return calculate_export_readiness(request.model_dump())
    except (FileNotFoundError, data_source.DriveDataError) as exc:
        raise HTTPException(status_code=503, detail=str(exc)) from exc
    except (ValueError, KeyError, OSError) as exc:
        raise HTTPException(status_code=500, detail=f"Could not calculate export readiness: {exc}") from exc


@router.get("/digital-passports")
def get_digital_passports(user: dict = Depends(require_permission("traceability:view"))):
    result = list_passports()
    visible = []
    for passport in result["passports"]:
        batch = ensure_passport_batch(passport["batch_id"])
        if user["role"] == "farmer_seller" and batch["owner_user_id"] != user["id"]:
            continue
        passport["public_id"] = batch["public_id"]
        visible.append(passport)
    result["passports"] = visible
    return result


@router.post("/digital-passports/events")
def post_digital_passport_event(
    request: PassportEventRequest,
    user: dict = Depends(require_permission("traceability:write")),
):
    quality_fields_present = bool(request.quality_result and request.evidence_reference)
    if request.event_type == "Quality checked" and not quality_fields_present:
        raise HTTPException(
            status_code=422,
            detail="A quality result and evidence reference are required; a missing evidence record cannot be marked compliant",
        )
    if request.event_type != "Quality checked" and (request.quality_result or request.evidence_reference):
        raise HTTPException(status_code=422, detail="Quality evidence is only valid for a Quality checked event")
    if user["role"] == "quality_officer" and request.event_type != "Quality checked":
        raise HTTPException(status_code=403, detail="Quality officers may only record evidence-backed quality checks")
    if user["role"] == "farmer_seller" and request.event_type not in {"Batch created", "Collected", "Processed", "Packed"}:
        raise HTTPException(status_code=403, detail="Sellers may only submit batch, collection, processing, and packing events")

    batch = get_passport_batch(request.batch_id)
    if user["role"] == "farmer_seller":
        if batch and batch["owner_user_id"] != user["id"]:
            raise HTTPException(status_code=403, detail="You can only update batches assigned to your account")
        if not batch:
            batch = ensure_passport_batch(request.batch_id, user["id"])
    else:
        batch = batch or ensure_passport_batch(request.batch_id, user["id"])

    fields = request.model_dump()
    entry = add_passport_event(**fields, actor_user_id=user["id"])
    audit(
        "traceability_event_created",
        actor=user,
        target_type="batch",
        target_id=request.batch_id,
        details=f"event_type={request.event_type}",
    )
    return {**entry, "public_id": batch["public_id"]}


@router.get("/digital-passports/verify")
def get_digital_passport_verification(user: dict = Depends(require_permission("traceability:view"))):
    if user["role"] == "farmer_seller":
        raise HTTPException(status_code=403, detail="Global ledger verification is not available to seller accounts")
    return verify_ledger()


@router.get("/digital-passports/qr")
def get_digital_passport_qr(
    batch_id: str = Query(min_length=3, max_length=80, pattern=r"^[A-Za-z0-9][A-Za-z0-9._-]*$"),
    base_url: str = Query(min_length=8, max_length=300),
    download: bool = False,
    user: dict = Depends(require_permission("traceability:view")),
):
    """Generate a downloadable PNG QR code that opens the selected batch passport."""
    parsed_url = urlsplit(base_url)
    if parsed_url.scheme not in {"http", "https"} or not parsed_url.netloc or parsed_url.username or parsed_url.password:
        raise HTTPException(status_code=422, detail="base_url must be a valid HTTP or HTTPS site URL")
    passport = next((item for item in list_passports()["passports"] if item["batch_id"] == batch_id), None)
    if passport is None:
        raise HTTPException(status_code=404, detail="Batch passport not found")
    batch = ensure_passport_batch(batch_id)
    if user["role"] == "farmer_seller" and batch["owner_user_id"] != user["id"]:
        raise HTTPException(status_code=403, detail="You can only generate QR codes for your own batches")
    try:
        import qrcode
    except ImportError as exc:
        raise HTTPException(status_code=503, detail="Install backend QR dependency with pip install -r requirements.txt") from exc
    passport_url = f"{base_url.rstrip('/')}/passport/{quote(batch['public_id'])}"
    image = qrcode.make(passport_url)
    output = BytesIO()
    image.save(output, format="PNG")
    filename_id = batch_id.replace(".", "-")
    return Response(
        content=output.getvalue(),
        media_type="image/png",
        headers={"Content-Disposition": f'{"attachment" if download else "inline"}; filename="tea-passport-{filename_id}.png"'},
    )


@router.get("/digital-passports/public/{public_id}")
def get_public_digital_passport(public_id: str):
    batch = get_public_batch(public_id)
    if batch is None:
        raise HTTPException(status_code=404, detail="Public passport not found")
    passport = next(
        (item for item in list_passports()["passports"] if item["batch_id"] == batch["batch_id"]),
        None,
    )
    if passport is None:
        raise HTTPException(status_code=404, detail="Public passport not found")
    return {
        "batch_id": passport["batch_id"],
        "events": [
            {"event_type": event["event_type"], "timestamp": event["timestamp"]}
            for event in passport["events"]
        ],
        "ledger_verified": verify_ledger()["valid"],
    }


@router.get("/zone-intelligence")
def get_zone_intelligence(user: dict = Depends(require_permission("market:view"))):
    try:
        return get_zone_intelligence_data()
    except (FileNotFoundError, data_source.DriveDataError) as exc:
        raise HTTPException(status_code=503, detail=str(exc)) from exc
    except (ValueError, KeyError, OSError) as exc:
        raise HTTPException(status_code=500, detail=f"Could not prepare zone intelligence data: {exc}") from exc


@router.get("/geopolitical-risk")
def get_geopolitical_risk(
    refresh: bool = Query(default=False),
    user: dict = Depends(require_permission("market:view")),
):
    return get_geopolitical_risk_snapshot(force_refresh=refresh)


@router.post("/zone-intelligence/score")
def post_zone_intelligence_score(request: ZoneQualityRequest, user: dict = Depends(require_permission("zone_score:calculate"))):
    try:
        return calculate_zone_quality(**request.model_dump())
    except (FileNotFoundError, data_source.DriveDataError) as exc:
        raise HTTPException(status_code=503, detail=str(exc)) from exc
    except (ValueError, KeyError, OSError) as exc:
        raise HTTPException(status_code=422, detail=f"Could not calculate zone quality score: {exc}") from exc
