<<<<<<< HEAD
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
=======
# CeylonTea IQ
### AI-Powered Intelligence Platform for Sri Lanka's Ceylon Tea Industry

CeylonTea IQ brings together tea auction price forecasting,
export-demand prediction, export planning, growing-zone intelligence,
export readiness assessment, and tea-batch traceability in one platform.

<<<<<<< HEAD
Key Features
- #### Auction Price Forecasting --- LSTM-based price forecasts for
  High, Medium, and Low Growns, with a combined sales-and-price
  forecasting pipeline.
- #### Export Demand Forecasting --- Forecasts monthly tea export
  volume using historical data and an LSTM model.
- #### AI Export Advisor --- Generates explainable export-planning
  recommendations using retrieved data, knowledge-base evidence, and
  an optional LLM.
- #### Export Readiness Index (ERI) --- Assesses readiness using
  forecast metrics, declared capacity, document checks, and
  quality-control readiness.
- #### Zone Intelligence --- Calculates weighted growing-zone scores
  using auction price, demand, buyer-preference proxies, and supplied
  evidence for other factors.
- #### Digital Tea Passport --- Records batch lifecycle events and
  verifies a SHA-256 hash-linked ledger.
- #### Authentication and Roles --- Supports Google sign-in for regular
  users and a protected Super Admin login with authenticator-based
  verification.
  
### Technology Stack
- Frontend: React, Vite
- Backend: Python, FastAPI
- Machine Learning: TensorFlow/Keras, LSTM
- AI Recommendations: Retrieval-Augmented Generation (RAG),
  OpenAI-compatible LLM endpoints, optional local Ollama
- Database: SQLite for local development; PostgreSQL (Neon)
  supported
- Security: Google OAuth 2.0, role-based access control, scrypt
  password hashing, TOTP verification, Fernet-encrypted authenticator
  secrets
- Traceability: SHA-256 hash-linked event ledger
  
### Main Dashboard Pages
  Page                   Purpose
  /auction-price       Auction price forecasting
  /export-demand       Monthly export-volume forecasting
  /export-advisor      Evidence-grounded export recommendations
  /export-readiness    Export Readiness Index
  /digital-passport    Tea-batch traceability and ledger verification
  /zone-intelligence   Growing-zone quality scoring
  
### Project Structure
CeylonTea-IQ/
├── backend/
│   ├── ml/
│   │   ├── datasets/
│   │   ├── preprocessing/
│   │   ├── training/
│   │   └── models/
│   ├── data/
│   ├── .env
│   └── run.py
└── frontend/

This is a representative overview; exact folders may vary by repository
version.
#### Getting Started
Prerequisites
- Python 3.12 environment (the repository includes commands using
  .venv312)
- Node.js and npm
- Git
- Optional: OpenAI API key or a local Ollama installation for
  LLM-based advisor responses
- Optional: Neon PostgreSQL database for deployed or shared account
  storage
  
### 1. Clone the Repository
git clone <your-repository-url>
cd <repository-folder>
Replace the placeholders with your Git repository URL and folder name.

### 2. Configure the Backend
Create backend/.env and configure the environment variables required
by your setup. Common optional settings include:
LLM_API_KEY=
LLM_API_BASE_URL=https://api.openai.com/v1
LLM_MODEL=gpt-4o-mini

# Configure these only when enabling Google OAuth:
GOOGLE_CLIENT_ID=
GOOGLE_CLIENT_SECRET=
GOOGLE_REDIRECT_URI=http://localhost:8000/api/auth/google/callback
FRONTEND_URL=http://localhost:5173
For local LLM use, start Ollama and download the configured model. The
advisor can fall back to explainable rule-based recommendations if the
configured LLM endpoint is unavailable.

Security: Never commit .env files, passwords, API keys, OAuth
secrets, encryption keys, or operational passport-ledger data to source
control. Follow the repository's environment configuration and
deployment requirements.

### 3. Run the Backend
From the repository root, use the Python environment configured for the
project:
=======
### Repository Structure

```text
AI-Smart-Tea-Ecosystem/
├── backend/
├── frontend/
├── .gitignore
└── README.md
>>>>>>> 214f140622a4195e1a093f77c9498316ee6b27ed
```

- **backend/** — Backend services and APIs for the system.
- **frontend/** — User interface and dashboard.
- **.gitignore** — Specifies files and directories excluded from Git tracking.
- **README.md** — Project documentation.

### Git Branches and Development Workflow

The project uses separate Git branches to organize component development and integrate features.

- `main` — Main project branch.
- `dev` — Development and integration branch.
- `feature/disease-intelligence` — Tea disease intelligence.
- `feature/diseases-intelligence-system` — Disease intelligence system development.
- `feature/export-intelligence` — Tea export intelligence.
- `feature/export-intelligence-another` — Additional export intelligence development.
- `feature/tea-grade-ai` — Tea grading and quality analysis.
- `feature/yield-intelligence` — Tea yield intelligence.

**Current development status:** The GitHub repository shows that the `dev` branch is 38 commits ahead of and 1 commit behind `main`. Review and test the changes before merging the branches.

### Component 04 – AI-Powered Tea Export Intelligence Platform

The Component 04 dashboard includes pages for tea export intelligence and decision-making, including a live geopolitical and international trade risk monitor.

The component focuses on using tea auction and export-related information to support market analysis, price forecasting, and export recommendations.

The Global Trade Risk page reads annual Sri Lankan tea export values (HS 0902) from the public UN Comtrade preview API and samples recent headlines from GDELT DOC 2.0. It also aggregates the shared `Exports Volume 2016-2025 10 yrs.xlsx` workbook by country and year to provide historical destination context. Set `COMPONENT04_EXPORT_HISTORY_FILE_ID` in `backend/.env` to use a different Drive workbook; it must contain the `Year`, `Month`, `Country`, `Quantity (kg)`, and `Value US$` columns and be shared as **Anyone with the link — Viewer**. Its country signal index is a transparent headline-keyword heuristic, not a trained model or probability. Export values show historical destination exposure; the page does not predict export losses. Public-source failures are shown in the page, and the dashboard caches a snapshot for 15 minutes.

To download the shared dataset manually, open the provided Google Drive folder, go to `component04/datasets/raw`, select a workbook, and choose **Download**. A link-accessible file can be viewed by anyone who has its link; do not put private data in that folder.

The Digital Passport page records batch events (collection, processing, quality checks, packing,
export, and receipt) in `backend/data/component04/passport_ledger.jsonl`. Every event includes the
previous record hash and its own SHA-256 hash; `GET /api/component04/digital-passports/verify`
checks the chain. This local prototype is tamper-evident but is not connected to a distributed
blockchain network. The ledger is gitignored because it can contain operational traceability data.
After saving a batch event, its passport page displays a QR code and provides a PNG download.
The QR opens that batch passport on the same frontend site; sellers should use the deployed,
phone-accessible site URL when generating codes for customers.

### Google Sign-In and Sign-Up

The frontend provides `/login` and `/signup`. Regular users authenticate with Google's OAuth 2.0
authorization-code flow. The Super Admin uses the email/password configured for initial setup and
must also verify a time-based code from Google Authenticator. On first Super Admin sign-in, scan the
displayed QR code and enter a current six-digit code; only after successful verification is the
authenticator secret saved (encrypted) in the configured database. Later Super Admin sign-ins
require a fresh code.
The password is stored as a scrypt hash, not plaintext.

#### Temporarily disable authentication for local development

The local Vite development server starts in guest mode by default. To turn sign-in back on locally,
set `VITE_AUTH_ENABLED=true` in the frontend environment and `AUTH_ENABLED=true` in `backend/.env`,
then restart both servers. Production frontend builds always require authentication.

The backend's local guest mode is also restricted to `APP_ENV=development` and loopback clients
(`localhost`/`127.0.0.1`/`::1`). The provided `backend/run.py` launcher binds to `127.0.0.1` by
default in development. Do not disable authentication on a deployed or network-accessible server.

Set `ADMIN_BOOTSTRAP_EMAIL=admin@gmail.com` and `ADMIN_BOOTSTRAP_PASSWORD` in the untracked
`backend/.env` before starting the backend. The bootstrap creates the protected Super Admin account
once. Do not put the password or encryption key in source control, the frontend environment, or logs.
Generate a Fernet key for `TOTP_ENCRYPTION_KEY` and keep it backed up securely; losing that key
prevents decrypting the saved authenticator secret. Generate one using:

```powershell
cd backend
.\.venv313\Scripts\python.exe -c "from cryptography.fernet import Fernet; print(Fernet.generate_key().decode())"
```

After the first Super Admin password is accepted and its account appears in the database, remove
`ADMIN_BOOTSTRAP_PASSWORD` from the environment file; the scrypt password hash remains in the
database. Keep `TOTP_ENCRYPTION_KEY` unchanged for future authenticator logins.

Sign-up offers **Admin**, **Export Manager**, **Quality & Compliance Officer**, **Data Analyst**,
**Farmer / Seller**, and **Viewer / Buyer**. Admin, Export Manager, Quality & Compliance Officer,
and Data Analyst registrations remain pending until approved. An Admin can approve the staff roles;
only the Super Admin can approve Admin requests. Farmer / Seller and Viewer / Buyer registrations
are self-service. Pending and rejected accounts cannot start a session.

The Super Admin account cannot be changed or deactivated through user management. It is also
prevented from authenticating through Google OAuth; use its password and authenticator flow.

To configure Google OAuth:

1. Open Google Cloud Console and create or select a project.
2. Configure the OAuth consent screen with the application name and support email. Add the test
   Google accounts while the consent screen is in testing mode.
3. Create an OAuth client ID of type **Web application**.
4. Add the app origin (for local development, `http://localhost:5173`) under Authorized JavaScript
   origins.
5. Add the backend callback as an Authorized redirect URI:
   `http://localhost:8000/api/auth/google/callback`.
6. Put the client ID and client secret in `backend/.env` as `GOOGLE_CLIENT_ID` and
   `GOOGLE_CLIENT_SECRET`. Set `GOOGLE_REDIRECT_URI` to the exact redirect URI above and
   `FRONTEND_URL=http://localhost:5173`.
7. Keep the bootstrap password, `TOTP_ENCRYPTION_KEY`, and OAuth credentials on the server; never
   add them to frontend environment variables.
8. Install backend dependencies and restart the API. Start the Vite frontend and open
   `http://localhost:5173/login` or `/signup`.

For production, register the HTTPS app origin and HTTPS callback with Google, set
`COOKIE_SECURE=true`, and serve the frontend and `/api` through the same site origin (or configure
an appropriately secured same-site deployment). Set `DATABASE_URL` in `backend/.env` to the Neon
PostgreSQL connection URL to store accounts, hashed sessions, OAuth state, audit records, and
passport ownership in Neon. The backend requires SSL for this connection and initializes the
required tables automatically. Leave `DATABASE_URL` empty to use SQLite locally; setting
`RBAC_DATABASE_PATH` explicitly selects SQLite even if `DATABASE_URL` is also set. Existing local
SQLite records are not copied to Neon automatically.

### Combined Workbook Auction Price Forecast

`backend/ml/datasets/raw/component04/Combined_Sales_Quantity_and_Price_Single_Sheet_2016_2026.xlsx`
contains weekly rows with repeated monthly price aggregates. The pipeline keeps one monthly average
price per month, compares baselines and ML regressors using rolling validation through 2024, tests on
2025, and refits the selected model through the latest available month for a 12-month forecast.

```powershell
.\backend\.venv313\Scripts\python.exe -m backend.ml.training.component04.train_combined_auction_price
```

The API endpoint is `/api/component04/combined-auction-price`; its chart and test predictions appear
on the Auction Price page.

The separate growing-zone auction pipeline stores its model metadata in
`backend/ml/models/component04/auction_lstm_model_info.json`.

### Train Again

```powershell
cd backend
.\.venv313\Scripts\python.exe ml\preprocessing\component04\clean_auction_data.py
.\.venv313\Scripts\python.exe ml\training\component04\train_lstm.py
```

### Expected Yield Trends Data and Model

The yield trends page needs both `expected_yield.csv` and a trained CatBoost model. These files are
local ML assets and are not included in Git. If they are missing, download the CSV from the
[shared Component 02 Drive folder](https://drive.google.com/drive/folders/1Moskz5hyprCawPvALQKVCcytnN0asU69?usp=sharing),
then, from the `backend` directory, run:

```powershell
$dataDir = "ml\datasets\raw\component02\expected_yield_prediction"
New-Item -ItemType Directory -Force -Path $dataDir | Out-Null
Invoke-WebRequest "https://drive.google.com/uc?export=download&id=11RnmYX_eaYEbv4fxQMumyBNCtC6gBkDl" -OutFile "$dataDir\expected_yield.csv"
.\.venv313\Scripts\python.exe -m ml.preprocessing.component02.expected_yield_prediction.split_dataset
.\.venv313\Scripts\python.exe -m ml.training.component02.expected_yield_prediction.catboost.catboost_train
```

The training pipeline uses 2016–2023 for training, 2024 for validation, and keeps 2025 held out
for testing. It writes the model to
`backend/ml/models/component02/expected_yield_prediction/catboost/catboost_yield.cbm`.

### Run the Project Locally (Windows)

Prerequisites: Python 3.13, Node.js 20.19+ (or 22.12+), and npm. Open the
`AI-Smart-Tea-Ecosystem` folder in VS Code and use PowerShell terminals.

#### One-time setup

If `backend\.venv313` already exists and works, skip the Python environment creation and
dependency-install steps. Otherwise, install Python 3.13 and run:

```powershell
cd backend
py -3.13 -m venv .venv313
.\.venv313\Scripts\python.exe -m pip install --upgrade pip
.\.venv313\Scripts\python.exe -m pip install -r requirements.txt
if (-not (Test-Path .env)) { Copy-Item .env.example .env }
```

In a second terminal, install the frontend dependencies once:

```powershell
cd frontend
npm ci
```

The sample backend environment is for local development and leaves authentication disabled on
localhost. Keep `backend/.env` local; do not commit credentials or secrets.

#### Start the application

**Terminal 1 — backend** (leave it running):

```powershell
cd backend
.\.venv313\Scripts\python.exe run.py
```

**Terminal 2 — frontend** (leave it running):

```powershell
cd frontend
npm run dev
```

Open the Vite URL shown in the terminal, usually `http://localhost:5173`. The frontend sends
`/api` requests to the backend at `http://127.0.0.1:8000`. Stop either server with **Ctrl+C** in
its terminal.

#### Troubleshooting

- **`did not find executable at ...Python314\python.exe`**: the existing `.venv` was created
  using a Python install that is no longer at that path. Do not use that broken environment.
  Use the verified `backend\.venv313` in this workspace, or recreate it using the one-time setup
  steps above.
- **Vite reports `ECONNREFUSED 127.0.0.1:8000`**: start the backend first and leave its terminal
  running; then start or refresh the frontend.
- **A Component 02 model-weights warning appears**: the API can still start, but endpoints that
  require those model files will return 503 until the weights are provided.

To confirm the backend is responding, open `http://127.0.0.1:8000/docs`.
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

<<<<<<< HEAD
<<<<<<< HEAD
The Digital Passport page records batch events (collection, processing, quality checks, packing,
export, and receipt) in `backend/data/component04/passport_ledger.jsonl`. Every event includes the
previous record hash and its own SHA-256 hash; `GET /api/component04/digital-passports/verify`
checks the chain. This local prototype is tamper-evident but is not connected to a distributed
blockchain network. The ledger is gitignored because it can contain operational traceability data.
After saving a batch event, its passport page displays a QR code and provides a PNG download.
The QR opens that batch passport on the same frontend site; sellers should use the deployed,
phone-accessible site URL when generating codes for customers.

### Google Sign-In and Sign-Up

The frontend provides `/login` and `/signup`. Regular users authenticate with Google's OAuth 2.0
authorization-code flow. The Super Admin uses the email/password configured for initial setup and
must also verify a time-based code from Google Authenticator. On first Super Admin sign-in, scan the
displayed QR code and enter a current six-digit code; only after successful verification is the
authenticator secret saved (encrypted) in the configured database. Later Super Admin sign-ins
require a fresh code.
The password is stored as a scrypt hash, not plaintext.

Set `ADMIN_BOOTSTRAP_EMAIL=admin@gmail.com` and `ADMIN_BOOTSTRAP_PASSWORD` in the untracked
`backend/.env` before starting the backend. The bootstrap creates the protected Super Admin account
once. Do not put the password or encryption key in source control, the frontend environment, or logs.
Generate a Fernet key for `TOTP_ENCRYPTION_KEY` and keep it backed up securely; losing that key
prevents decrypting the saved authenticator secret. Generate one using:

```powershell
>>>>>>> 2c68846819ffcb209c73142239027eaef3ac089f
cd backend
python run.py
If the project uses its documented Windows virtual environment, activate
it first or run the Python executable from that environment.

After the first Super Admin password is accepted and its account appears in the database, remove
`ADMIN_BOOTSTRAP_PASSWORD` from the environment file; the scrypt password hash remains in the
database. Keep `TOTP_ENCRYPTION_KEY` unchanged for future authenticator logins.

Sign-up offers **Admin**, **Export Manager**, **Quality & Compliance Officer**, **Data Analyst**,
**Farmer / Seller**, and **Viewer / Buyer**. Admin, Export Manager, Quality & Compliance Officer,
and Data Analyst registrations remain pending until approved. An Admin can approve the staff roles;
only the Super Admin can approve Admin requests. Farmer / Seller and Viewer / Buyer registrations
are self-service. Pending and rejected accounts cannot start a session.

The Super Admin account cannot be changed or deactivated through user management. It is also
prevented from authenticating through Google OAuth; use its password and authenticator flow.

To add another Super Admin, sign in as the current Super Admin and open **User Management**.
Create an invitation under **Invite Super Admin**, then share the displayed one-time link using
a trusted channel. The link expires after 24 hours and can only be used once; it is not emailed
automatically. Creating a replacement link for the same email invalidates the previous link.
The invitee chooses a password (at least 12 characters) and sets up Google
Authenticator on their first password sign-in. The invitation token is stored hashed in the
database and is not included in server request logs because it is carried in the URL fragment.

To configure Google OAuth:

1. Open Google Cloud Console and create or select a project.
2. Configure the OAuth consent screen with the application name and support email. Add the test
   Google accounts while the consent screen is in testing mode.
3. Create an OAuth client ID of type **Web application**.
4. Add the app origin (for local development, `http://localhost:5173`) under Authorized JavaScript
   origins.
5. Add the backend callback as an Authorized redirect URI:
   `http://localhost:8000/api/auth/google/callback`.
6. Put the client ID and client secret in `backend/.env` as `GOOGLE_CLIENT_ID` and
   `GOOGLE_CLIENT_SECRET`. Set `GOOGLE_REDIRECT_URI` to the exact redirect URI above and
   `FRONTEND_URL=http://localhost:5173`.
7. Keep the bootstrap password, `TOTP_ENCRYPTION_KEY`, and OAuth credentials on the server; never
   add them to frontend environment variables.
8. Install backend dependencies and restart the API. Start the Vite frontend and open
   `http://localhost:5173/login` or `/signup`.

For production, register the HTTPS app origin and HTTPS callback with Google, set
`COOKIE_SECURE=true`, and serve the frontend and `/api` through the same site origin (or configure
an appropriately secured same-site deployment). Set `DATABASE_URL` in `backend/.env` to the Neon
PostgreSQL connection URL to store accounts, hashed sessions, OAuth state, audit records, and
passport ownership in Neon. The backend requires SSL for this connection and initializes the
required tables automatically. Leave `DATABASE_URL` empty to use SQLite locally; setting
`RBAC_DATABASE_PATH` explicitly selects SQLite even if `DATABASE_URL` is also set. Existing local
SQLite records are not copied to Neon automatically.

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
<<<<<<< HEAD
```
Frontend: `http://localhost:5173` (typically) · API docs: `http://127.0.0.1:8015/docs` · Health: `http://127.0.0.1:8015/health`.

**Main API routes:** `POST /api/image/analyze`, `POST /api/forecast/assisted/preview`, `POST /api/forecast/assisted/recalculate`, `GET /api/forecast/assisted/latest`, `POST /api/severity/incidence`. See `/docs` for the full active API. These commands run **Component 01 locally**; do not replace the shared group's main backend entrypoint. Trained files/data must already be available in your checkout.

### Important Limitations
- This is a **research prototype**, not a field-validated diagnosis or production system. CNN accuracy above is from a **development test set**, not independent estate testing; the image upload allowlist may reject new photos.
- Forecast results are evaluated on **synthetic disease data** and use **historical climate proxies**, not live infection tracking or current weather forecasts. Historical dashboard/alert snapshots do not automatically update with each saved forecast.
- **Grad-CAM++ does not measure lesion severity**; bush-count incidence is not leaf-damage severity. Advisory outputs are **rule-based suggestions**, not automated treatment prescriptions.

*Component 01 section for the shared CeylonTea IQ README. Dataset licenses and the group repository license should be checked before public distribution.*
=======
Open the local URL printed by Vite, typically http://localhost:5173.

### Model Training
The repository includes separate pipelines for auction-price and
export-demand forecasting. Run these from the repository root using the
project's configured Python environment.

<<<<<<< HEAD
Auction-price pipeline:
cd backend
python ml/preprocessing/component04/clean_auction_data.py
python ml/training/component04/train_lstm.py
Export-demand pipeline (from the repository root):
python -m backend.ml.training.component04.train_export_demand_lstm
Check the scripts and dataset paths in the repository before training.
Training time and results depend on the environment and available data.

API Overview
  Endpoint                                          Purpose
  POST /api/component04/export-advisor            Generate export-planning
                                                    recommendations

  POST /api/component04/export-readiness          Assess export readiness

  GET /api/component04/zone-intelligence          Retrieve growing-zone intelligence

  POST /api/component04/zone-intelligence/score   Calculate a zone score

  GET /api/component04/digital-passports/verify   Verify the digital-passport ledger
  GET /api/component04/export-demand              Export-demand forecast API
Confirm endpoint methods and availability against the current backend
implementation.

### Important Notes
- Forecasts are model-based estimates and should be evaluated against
  relevant historical and real-world outcomes.
- The Export Readiness Index is a planning aid, not an official
  certification or destination-specific compliance assessment.
- Zone-level export-success and climate scores must be supported by
  evidence; unavailable observations should not be fabricated.
- The Digital Passport is a local tamper-evident prototype using a
  hash-linked ledger. It is not connected to a distributed blockchain
  network.
- Keep credentials and sensitive operational data out of Git.
License
Add the appropriate license and copyright information before public
distribution.
=======
- `http://localhost:5173`
=======
>>>>>>> ddfab2352c38bb5f856adc60d0d69d19323e9544
>>>>>>> 2c68846819ffcb209c73142239027eaef3ac089f
=======
>>>>>>> 5cb2469d905f3650c0204604d25309ee3b29c2c3
<<<<<<< HEAD
<<<<<<< HEAD
=======
>>>>>>> 6f4bb6bf122a610890e313fec54959084b9ff03b


### Component 04 datasets hosted on Google Drive

Set `COMPONENT04_DRIVE_FOLDER_ID=191vw2DyMben_q5A-rHbZ70yOFdlCUpSs`
in the repository `.env` or `backend/.env`, then start `backend/run.py`.
The backend finds `datasets/processed/component04` inside the shared folder.
A direct ID or URL for the processed Component 04 folder also works.
The folder and its files must allow **Anyone with the link — Viewer** access.

Auction price, zone intelligence, export-demand forecasts, export-readiness
calculations, and advisor forecast context read CSV/JSON artifacts from Drive.
No dataset or forecast file is saved to local disk. Folder listings and file
contents are cached in server memory for 15 minutes. The first request can
take longer while downloading; restarting the server clears the cache.
Keep published processed files from the same training run together. Updated
contents and newly uploaded filenames are discovered after the cache expires.

`COMPONENT04_EXPORT_HISTORY_FILE_ID` remains the separate **XLSX file ID** for
country export history used by Global Trade Risk and the export FOB history
chart. It is not the folder ID or the source of growing-zone auction forecasts.

The shared folder currently has auction and demand outputs but no
`usd_forecasting` outputs. To enable USD/LKR forecasts, publish that subfolder
under `datasets/processed/component04` with `forecast_metadata.json`,
`model_comparison.csv`, and `ridge/` and `extra_trees/` each containing
`forecast.csv` and `test_predictions.csv`.

Unset `COMPONENT04_DRIVE_FOLDER_ID` to use the original local-file mode.
Passport ledger/auth records and advisor knowledge documents keep their
existing storage; this setting controls published datasets and model outputs.
<<<<<<< HEAD
=======
>>>>>>> 214f140622a4195e1a093f77c9498316ee6b27ed
>>>>>>> dccb13af4bbd1a06f104c34b09a6ab2586029b20
=======
>>>>>>> 6f4bb6bf122a610890e313fec54959084b9ff03b
