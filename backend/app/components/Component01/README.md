# Component01 — TeaGuard

TeaGuard is a research prototype for five-class tea leaf disease detection,
climate and sampled-bush incidence context, seven-day disease spread forecasts,
historical alerts, Grad-CAM++, and rule-based management recommendations.
The selected image model is a fine-tuned EfficientNet-B0; spread experiments
include Random Forest, LightGBM, XGBoost, LSTM and GCN-LSTM. Consult the saved
registry and evaluation reports for the actual hybrid selections and results.

## Layout

```text
Component01/
  api/                         FastAPI entrypoints and API verification scripts
  data_ingestion/              data preparation and audit scripts
  disease_detection/          CNN training, inference and evaluation
  climate_incidence/          climate and incidence services and research
  disease_spread/             forecast services, training and evaluation
  explainability_alerts/      Grad-CAM++, alerts, advisories and verification
  src/m01...m05/              historical import and command compatibility paths
  data/, models/, outputs/     local research data, checkpoints and reports
  configs/, docs/, pipelines/, scripts/  existing supporting material
  requirements.txt
```

The old module and script paths remain as compatibility entrypoints. Some
migrated research code deliberately resolves sibling scripts through those old
paths to preserve historical commands and resource lookup. Data and model
artifacts remain in their original locations; these large local artifacts are
ignored by Git and require a separate private handover.

## Run locally

From the repository root, with the Component01 Python environment active and
its `requirements.txt` installed:

```powershell
python -m uvicorn step45_app:app --app-dir backend/app/components/Component01/api --host 127.0.0.1 --port 8015 --workers 1
```

Start the shared backend separately using `python backend/run.py`. In `frontend/`,
install the existing package dependencies and run `npm run dev`. Vite proxies
Component01 routes to port 8015 and other API routes to port 8000. The shared
backend does not currently mount Component01; both services are needed.

The API exposes `/health`, `/api/image/status`, `/api/image/analyze`,
`/api/dashboard/historical/overview`, `/api/severity/incidence`,
`/api/forecast/assisted/preview`, `/api/forecast/assisted/recalculate`,
`/api/forecast/assisted/latest`, `/api/alerts/historical/overview`, and
`/api/image/advisory/advanced`. See `/docs` for the complete API.

## Evaluation and limitations

Existing verification scripts cover image inference, Grad-CAM++, historical
dashboard and alert decisions, saved-model forecast previews, and API contracts;
they do not establish field performance. Forecast research uses synthetic disease
histories and a conceptual 16-block estate; NASA historical weather is contextual,
not block-specific observation. Sample incidence is not whole-block prevalence.
Officer-entered observations must remain distinct from simulated history. The
image model and recommendations require independent validation and expert review.
See `README_7DAY_SPREAD.md` and the local evaluation reports for provenance.
