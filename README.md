## Component 01 — Disease Intelligence System
**AI-Powered Climate-Aware Tea Disease Intelligence System**  

### Overview
TeaGuard helps explore tea-leaf disease detection, historical climate and disease patterns, and short-term plantation disease forecasting. It combines a **React frontend**, **FastAPI backend**, and trained ML models to support field-officer decisions.

### Main Features
- **Disease detection:** Classifies eligible tea-leaf images as **Brown Blight, Grey Leaf, Healthy, Red Rust, or Red Spider Mite** using EfficientNet-B0.
- **Explainable AI:** **Grad-CAM++** highlights image areas influencing a prediction.
- **Climate & incidence:** Displays historical rainfall, temperature, humidity and disease context. Observed incidence (%) = symptomatic bushes / inspected bushes × 100.
- **7-day forecasting:** Estimates **disease activity, incidence and new onset** for **16 conceptual estate blocks**, separately for days 1–7.
- **Field observations:** Officers enter block, disease and inspected/symptomatic bush counts to **preview** or **save** a recalculated forecast.
- **Alerts & guidance:** Historical/demo risk indicators and rule-based disease-management suggestions.
- **Interface:** Seven pages—Dashboard, Disease Detection, Climate & Severity, Field Observations, Spread Forecast, Alerts & Risk, and Recommendations—with English, Sinhala and Tamil UI resources.

### Data, Models & Results
| Area | Implementation |
|---|---|
| Image classification | **5 classes**, **5,767 development images** (4,041 train / 863 validation / 863 test). **White Spot is not included.** |
| Selected CNN | Fine-tuned **EfficientNet-B0**; **98.38% development-test accuracy**, **0.9842 macro F1**. |
| Climate data | Historical **NASA POWER** daily data (2011-01-01 to 2026-08-09). |
| Spread forecasting | **4 disease categories**, **16 blocks**, **7 days**; uses simulated disease histories and historical climate. |
| Forecast models | Validation-selected **Random Forest, LightGBM, XGBoost and LSTM**, depending on target/day. **GCN-LSTM** was evaluated but not selected for final inference. |

For one selected disease, an officer-assisted forecast returns **16 blocks × 7 days = 112 predictions**. The submitted inspection is current input; other block/climate information comes from **historical seasonal context**, not live weather.

### Project Files
```text
backend/app/components/Component01/
├── api/                 # FastAPI (step45_app.py)
├── src/                 # M01 data, M02 CNN, M03 climate,
│                       # M04 forecasting, M05 explanations/alerts
├── data/                # Research and local runtime data
├── models/              # Saved trained model files
├── outputs/             # Reports and evaluation results
└── requirements.txt

frontend/src/components/Component01/
├── pages/               # Seven TeaGuard pages
├── services/api.js
└── Component01App.jsx
```

### Run Locally (Windows PowerShell)
**Requirements:** Python 3.13 (development setup), Node.js/npm, component data and saved model files. Run from the **group repository root**.

**Backend:**
```powershell
py -3.13 -m venv backend\app\components\Component01\.venv
.\backend\app\components\Component01\.venv\Scripts\Activate.ps1
pip install -r backend\app\components\Component01\requirements.txt
$env:TEA_CNN_CHECKPOINT = 'models/image/development_only/step17_step47_friend_laptop01/efficientnet_b0_finetuned_best_dev_only.pt'
python -m uvicorn step45_app:app --app-dir backend/app/components/Component01/api --host 127.0.0.1 --port 8015 --workers 1
```

Generated files are in `backend/ml/datasets/processed/component04/`:

- `export_demand_monthly.csv`
- `export_demand_test_predictions.csv`
- `export_demand_forecast.csv`
- `export_demand_metrics.json`

The API endpoint is `/api/component04/export-demand`. The frontend provides a separate Export Demand
page at `/export-demand`; the Auction Price page remains at `/`.

Advisor API: `POST /api/component04/export-advisor` with JSON such as:

```json
{
  "question": "How should we plan export volumes for the next 12 months?",
  "destination_country": null,
  "business_goal": "plan seasonal inventory"
}
```

### Export Readiness Index and Digital Passport

The ERI page combines export-demand forecast metrics with user-declared monthly capacity,
document checks, and quality-control readiness. Its weighted criteria and recommendations are
shown with the evidence used for each score. It is a planning aid, not an official certification
or destination-specific compliance assessment. API: `POST /api/component04/export-readiness`.

The conversational AI Export Advisor is at `/export-advisor`. Its optional zone context can be
passed from the Zone Intelligence page and is added to the retrieved evidence before recommendations
are generated.

The Zone Intelligence Engine scores High, Medium, and Low Growns using the supplied weights:
auction price (35%), export success rate (25%), buyer preference (20%), historical demand (10%),
and climate suitability (10%). Auction price and quantity-based demand signals come from the
zone auction dataset; quantity share is explicitly a buyer-preference proxy. The supplied data
does not contain zone-level export success or climate observations, so those two scores are
entered with optional evidence notes instead of being fabricated. Use “Use this score in Export
Advisor” to pass the selected score into its grounded export recommendation. API routes:
`GET /api/component04/zone-intelligence` and `POST /api/component04/zone-intelligence/score`.

The Digital Passport page records batch events (collection, processing, quality checks, packing,
export, and receipt) in `backend/data/component04/passport_ledger.jsonl`. Every event includes the
previous record hash and its own SHA-256 hash; `GET /api/component04/digital-passports/verify`
checks the chain. This local prototype is tamper-evident but is not connected to a distributed
blockchain network. The ledger is gitignored because it can contain operational traceability data.
After saving a batch event, its passport page displays a QR code and provides a PNG download.
The QR opens that batch passport on the same frontend site; sellers should use the deployed,
phone-accessible site URL when generating codes for customers.

### Combined Workbook Auction Price Forecast

`backend/ml/datasets/raw/component04/Combined_Sales_Quantity_and_Price_Single_Sheet_2016_2026.xlsx`
contains weekly rows with repeated monthly price aggregates. The pipeline keeps one monthly average
price per month, compares baselines and ML regressors using rolling validation through 2024, tests on
2025, and refits the selected model through the latest available month for a 12-month forecast.

```powershell
.\.venv\Scripts\python.exe -m backend.ml.training.component04.train_combined_auction_price
```

The API endpoint is `/api/component04/combined-auction-price`; its chart and test predictions appear
on the Auction Price page.

The separate growing-zone auction pipeline stores its model metadata in
`backend/ml/models/component04/auction_lstm_model_info.json`.

### Train Again

```powershell
cd backend
.\.venv\Scripts\python.exe ml\preprocessing\component04\clean_auction_data.py
.\.venv\Scripts\python.exe ml\training\component04\train_lstm.py
```

### Run Backend

Start this API alongside Vite; Component 04 requests are proxied to port 8000.
For a fresh checkout, install the API runtime dependencies first (training
dependencies are listed separately in `backend/requirements.txt`):

```powershell
cd backend
python -m venv .venv
.\.venv\Scripts\python.exe -m pip install -r requirements-api.txt
.\.venv\Scripts\python.exe run.py
```

For subsequent starts:

```powershell
cd backend
.\.venv\Scripts\python.exe run.py
```

### Run Dashboard

```powershell
cd frontend
npm install
npm run dev
```
Frontend: `http://localhost:5173` (typically) · API docs: `http://127.0.0.1:8015/docs` · Health: `http://127.0.0.1:8015/health`.

**Main API routes:** `POST /api/image/analyze`, `POST /api/forecast/assisted/preview`, `POST /api/forecast/assisted/recalculate`, `GET /api/forecast/assisted/latest`, `POST /api/severity/incidence`. See `/docs` for the full active API. These commands run **Component 01 locally**; do not replace the shared group's main backend entrypoint. Trained files/data must already be available in your checkout.

### Important Limitations
- This is a **research prototype**, not a field-validated diagnosis or production system. CNN accuracy above is from a **development test set**, not independent estate testing; the image upload allowlist may reject new photos.
- Forecast results are evaluated on **synthetic disease data** and use **historical climate proxies**, not live infection tracking or current weather forecasts. Historical dashboard/alert snapshots do not automatically update with each saved forecast.
- **Grad-CAM++ does not measure lesion severity**; bush-count incidence is not leaf-damage severity. Advisory outputs are **rule-based suggestions**, not automated treatment prescriptions.

*Component 01 section for the shared CeylonTea IQ README. Dataset licenses and the group repository license should be checked before public distribution.*
