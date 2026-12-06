<<<<<<< HEAD
# AI Smart Tea Ecosystem

AI-powered smart tea ecosystem for the Sri Lankan tea industry.

## Component 04

The Component 04 dashboard has three pages:

- `/auction-price` — auction price forecasts, including the combined sales-and-price workbook
- `/export-demand` — LSTM monthly tea export-volume forecast
- `/export-advisor` — RAG-grounded, explainable export planning recommendations
- `/export-readiness` — evidence-based Export Readiness Index (ERI)
- `/digital-passport` — tea batch traceability passport and ledger verification
- `/zone-intelligence` — weighted, explainable growing-zone quality scores

The Export Advisor retrieves evidence from the forecast metrics, monthly history, and local planning
guides. It shows the sources and evidence IDs behind every recommendation. It retrieves relevant
knowledge-base passages and uses them with the export data as grounded context for LLM synthesis.
Set `LLM_API_KEY` in `backend/.env` to use OpenAI; it defaults to `https://api.openai.com/v1`
with model `gpt-4o-mini`. Without a key it defaults to local Ollama at
`http://localhost:11434/v1` with model `llama3.1` (start Ollama and pull that model first).
Override `LLM_API_BASE_URL` and `LLM_MODEL` to use another OpenAI-compatible endpoint. If the
endpoint is unavailable, the advisor returns its explainable rule-based recommendations and
reports the LLM status in its response.

## Component 04: Auction Price Forecasting

This project now uses an LSTM-only model for tea auction price forecasting. The old ARIMA and ARIMA + LSTM hybrid artifacts were removed.

### Current LSTM Output

The pipeline trains one LSTM model per growing zone:

| Growing zone | MAE | RMSE | Train period | Test period |
| --- | ---: | ---: | --- | --- |
| High Growns | 203.85 | 270.33 | Sep 2011 - Jun 2023 | Jul 2023 - May 2026 |
| Low Growns | 961.83 | 1128.91 | Sep 2011 - Jun 2023 | Jul 2023 - May 2026 |
| Medium Growns | 488.82 | 593.72 | Sep 2011 - May 2023 | Jun 2023 - May 2026 |
| Total | 267.82 | 342.54 | Sep 2011 - May 2023 | Jun 2023 - May 2026 |

Model setup:

- Framework: TensorFlow/Keras LSTM when available, otherwise a NumPy fallback trainer
- Lookback: 12 months
- Hidden size: 128
- Epochs: 200
- Recursive prediction: enabled for multi-step forecasting
- Forecast horizon: 12 months

### Generated Files

Processed data:

- `backend/ml/datasets/processed/component04/auction_price_clean.csv`
- `backend/ml/datasets/processed/component04/auction_price_lstm.csv`
- `backend/ml/datasets/processed/component04/auction_price_lstm_train.csv`
- `backend/ml/datasets/processed/component04/auction_price_lstm_test.csv`
- `backend/ml/datasets/processed/component04/auction_price_lstm_predictions.csv`
- `backend/ml/datasets/processed/component04/auction_price_lstm_future_forecast.csv`
- `backend/ml/datasets/processed/component04/auction_price_lstm_metrics.csv`

## Component 04: Export Demand Forecasting

The export-volume model uses the monthly history in
`backend/ml/datasets/raw/component04/Tea_Export_Demand_Forecast_Dataset.xlsx`. The LSTM pipeline uses
2016-2023 for training, 2024 for recursive validation and configuration selection, and 2025 for a
recursive test. It then refits the selected LSTM on all 2016-2025 observations for the next 12 months.
The aggregate demand forecast does not split results by country, tea process, or package.

### Train Again

From the repository root:

```powershell
backend\.venv312\Scripts\python.exe -m backend.ml.training.component04.train_export_demand_lstm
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

```powershell
cd backend
.\.venv\Scripts\python.exe run.py
```

### Run Dashboard

```powershell
cd frontend
npm run dev
```

Open the Vite URL shown in the terminal, usually:

- `http://localhost:5173`
=======
# AI Smart Tea Ecosystem — Component 03

AI-powered tea grade, composition, purity, defect, and quality analysis
for the Sri Lankan tea industry.

Component 03 focuses on image-based tea sample analysis to support
preliminary quality assessment and research workflows. Results are
decision-support signals and should not be treated as official grading,
laboratory purity measurements, or export certification.

## What this component includes

| Area | Intended capability | Implementation notes |
|---|---|---|
| Tea grade classification | Predict the grade represented in a tea sample image | YOLO11 image-classification workflow; trained model weights must be available |
| Mixed tea grade identification | Identify the two grades present in a mixed sample | Requires a dedicated mixed-tea dataset and a multi-label or composition-aware approach |
| Mixed composition estimation | Estimate the proportion of each grade in a mixed sample | Requires known mixing ratios or suitable reference labels |
| Purity analysis | Estimate the proportion of tea versus non-tea material | Requires representative labelled examples and validation |
| Defect / foreign-material analysis | Identify unwanted material in a tea sample | Object detection requires labelled bounding boxes; image classification provides image-level predictions only |
| Quality assessment | Combine available outputs into a preliminary quality summary | Must distinguish model predictions from rule-based estimates |
| Explainability | Optionally explain image-classification predictions | Grad-CAM/Grad-CAM++ is not part of the strict whole-image YOLO11 inference flow unless separately implemented |

## Architecture

```text
React + Vite frontend
  └── Component 03 pages
       ├── Tea Grade Classification
       ├── Mixed Tea Analysis
       ├── Purity Analysis
       ├── Defect / Foreign-Material Analysis
       └── Quality Assessment
                |
                v
Python API (FastAPI, if configured)
  └── Component 03 inference services
       ├── Image validation and preprocessing
       ├── YOLO11 classification model
       ├── Optional mixed-composition service
       ├── Optional purity and defect services
       └── Result formatting and confidence reporting

       # Component 03 — AI-Powered Tea Grade, Purity, Mixed Composition, Defect Analysis & Explainable Quality Assessment

Part of **CeylonTea IQ / AI Smart Tea Ecosystem**, supporting intelligent tea quality assessment for the Sri Lankan tea industry.

Combines deep learning-based tea grade classification, mixed-grade identification, purity analysis, foreign-material detection and explainable quality assessment.

## Features

- **Tea Grade Classification:** YOLO11 image classification identifies Sri Lankan tea grades from uploaded tea sample images.
- **Supported Tea Grades:** BOP, BOP_1A, BP, DUST, FBOP, FBOPF_Exp, FBOPF_sp and Fngs1.
- **Mixed Tea Identification:** Designed to identify multiple tea grades present within a mixed tea sample.
- **Mixed Composition Analysis:** Aims to estimate the percentage contribution of each identified tea grade.
- **Purity Analysis:** Designed to assess tea sample purity and identify unwanted materials.
- **Foreign Material Detection:** Planned object detection functionality to identify unwanted particles and foreign materials in tea samples.
- **Quality Assessment:** Combines grade classification, purity and defect analysis to generate an overall tea quality assessment.
- **Explainable AI:** Grad-CAM++ is considered for visual explanations of model predictions.

## Technology

- Frontend: React, Vite, TypeScript and Tailwind CSS.
- Backend: Python, FastAPI and Uvicorn.
- Deep Learning: Ultralytics YOLO11, PyTorch and EfficientNet-B0.
- Image Processing: OpenCV and Pillow.
- Machine Learning: Deep learning-based image classification and evaluation.
- Development: Antigravity IDE, Python virtual environment and Git/GitHub.

## Repository Layout

- `frontend/`: Component 03 user interfaces and tea quality analysis screens.
- `backend/app/components/component3/`: Component 03 backend implementation.
- `backend/app/components/component3/api.py`: Component 03 API routes.
- `backend/app/components/component3/predict.py`: Tea image preprocessing and model inference.
- `backend/app/components/component3/__init__.py`: Component package initialization.
- `backend/app/main.py`: Shared FastAPI application and Component 03 router registration.
- `backend/test_component3_validation.py`: Component 03 backend validation script.
- `backend/`: Python backend configuration and model dependencies.

## Models and Data

### 1. Tea Grade Classification — YOLO11

- Model: Ultralytics YOLO11 Classification.
- Task: Whole-image tea grade classification.
- Dataset: Class-organized Sri Lankan tea-grade images.
- Number of classes: 8.
- Supported classes:
  - `BOP`
  - `BOP_1A`
  - `BP`
  - `DUST`
  - `FBOP`
  - `FBOPF_Exp`
  - `FBOPF_sp`
  - `Fngs1`
- Model output: Predicted tea grade and classification confidence.
- Trained model artifact: `best.pt`.

### 2. EfficientNet-B0

- Model: EfficientNet-B0.
- Purpose: Deep learning-based tea image classification and experimental mixed-grade analysis.
- Normal tea-grade classification test accuracy: 97.06% (reported test result).
- Mixed-grade identification and composition percentage estimation require separate validation.

### 3. Mixed Tea Composition Analysis

- Identifies multiple tea grades within a mixed sample.
- Aims to estimate the composition percentage of individual grades.
- Requires suitable mixed-grade datasets and reliable composition ground-truth labels.
- Composition percentages are not yet validated as quantitative measurements.

### 4. Foreign Material and Defect Analysis

- Planned detection of unwanted materials in tea samples.
- YOLO11 object detection is considered for particle-level detection.
- Requires annotated images with bounding-box labels for training and evaluation.

### 5. Overall Quality Assessment

- Combines classification, purity and defect-analysis results.
- Intended to produce a comprehensive tea quality assessment.
- Final quality scoring rules require validation against expert-assessed tea samples.

## Local Setup

Requirements:
- Python
- Compatible Node.js and npm
- Trained model artifacts
- Required Python dependencies

Run the backend from the repository root:

```bash
cd backend

python -m venv venv
```

Activate the virtual environment on Windows:

```bash
venv\Scripts\activate
```

Install the required dependencies:

```bash
pip install -r requirements.txt
```

Start the backend:

```bash
python run.py
```

The backend runs at:

`http://127.0.0.1:8000`

API documentation:

`http://127.0.0.1:8000/docs`

In a second terminal, start the frontend:

```bash
cd frontend

npm install

npm run dev
```

Frontend development server:

`http://localhost:5173`

Ensure that the trained `best.pt` model is available at the path configured in the Component 03 prediction module.

## API Endpoints

| Method | Path | Purpose |
| --- | --- | --- |
| GET | `/api/component3/health` | Check Component 03 service and model status |
| GET | `/api/component3/info` | Retrieve Component 03 information |
| POST | `/api/component3/predict` | Upload a tea image and obtain a tea-grade prediction |

## User Workflow

1. Sign in to the CeylonTea IQ / AI Smart Tea Ecosystem application.
2. Navigate to the Component 03 tea quality analysis interface.
3. Upload a Sri Lankan tea sample image.
4. The backend validates and preprocesses the uploaded image.
5. YOLO11 performs whole-image tea-grade classification.
6. The system returns the predicted tea grade and confidence score.
7. Review the classification results.

Future integrated workflow:

8. Identify multiple tea grades in mixed tea samples.
9. Estimate individual grade composition percentages.
10. Detect foreign materials and unwanted particles.
11. Assess tea purity and overall quality.
12. Generate an explainable tea quality assessment report.

## Training and Verification

### YOLO11 Classification

Train the classification model using the prepared tea-grade dataset:

```bash
yolo classify train model=yolo11n-cls.pt data="PATH_TO_DATASET" epochs=50 imgsz=224 batch=8 device=cpu
```

### Model Evaluation

Evaluate the trained model using a separate test dataset:

```bash
yolo classify val model="PATH_TO_BEST_PT" data="PATH_TO_DATASET" split=test
```

### Backend Verification

Run the Component 03 validation script from the backend directory:

```bash
python test_component3_validation.py
```

### Frontend Verification

Run the production build from the frontend directory:

```bash
npm run build
```

## Current Implementation Notes

- YOLO11 classification is used for whole-image tea-grade prediction.
- The trained classification model supports eight Sri Lankan tea-grade classes.
- The reported normal tea-grade classification test accuracy is 97.06% using EfficientNet-B0.
- The API provides health, information and prediction endpoints.
- The current single-grade classification dataset contains one tea grade per image.
- Mixed tea composition analysis requires appropriately labelled mixed-grade samples.
- Accurate composition percentages require known grade proportions for training and testing.
- Foreign-material detection requires annotated object-detection datasets.
- Purity percentages and overall quality scores should not be presented as validated measurements until tested against reliable ground-truth data.
- Grad-CAM++ explainability is a proposed extension, not a confirmed current API output.
- Component 03 focuses exclusively on tea grade and quality intelligence, separate from plantation yield and harvest intelligence.

>>>>>>> 3c46ed4a9a72d6f1339a1d8cf3923bfd160e88dc
