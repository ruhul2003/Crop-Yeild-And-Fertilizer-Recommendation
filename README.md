# AgriMind — Crop Yield Prediction & Fertilizer Recommendation

Monorepo with a **Next.js + Tailwind CSS** frontend and a **Python / FastAPI** ML training & inference backend.

## Project Structure

```text
├── frontend/     # Next.js (JSX) + Tailwind CSS UI
└── backend/      # Python ML training scripts & FastAPI inference server
```

## 1. Run the Frontend

```bash
cd frontend
npm install
npm run dev
```

Open `http://localhost:3000`. By default, `frontend/src/app/api/predict/route.js` uses the built-in baseline engine until the Python backend is connected.

## 2. Train & Run the Python Backend

```bash
cd backend
python -m venv .venv
.venv\Scripts\Activate.ps1
pip install -r requirements.txt
```

Place your CSV datasets in `backend/data/`:
- `crop_recommendation.csv` → `python train_crop.py`
- `fertilizer_prediction.csv` → `python train_fertilizer.py`
- `crop_yield.csv` → `python train_yield.py`

Start the FastAPI server:

```bash
uvicorn app:app --reload --port 8000
```

## 3. Connect Frontend to Backend

Copy `frontend/.env.example` to `frontend/.env.local`:

```env
PYTHON_MODEL_API_URL=http://127.0.0.1:8000/predict
```

Restart `npm run dev` inside `frontend/`.
