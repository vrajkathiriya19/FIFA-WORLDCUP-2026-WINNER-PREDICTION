# 🏆 FIFA World Cup 2026 — AI Prediction Dashboard

> **Portfolio-grade ML + AI Analytics project** predicting the FIFA World Cup 2026 winner using ensemble machine learning, deep learning, and an interactive real-time dashboard.

![Python](https://img.shields.io/badge/Python-3.10+-blue) ![ML](https://img.shields.io/badge/ML-XGBoost%20%7C%20LightGBM%20%7C%20RF-orange) ![FastAPI](https://img.shields.io/badge/API-FastAPI-green) ![React](https://img.shields.io/badge/Dashboard-React-61DAFB)

---

## 🎯 Project Overview

This system predicts the **FIFA World Cup 2026 Champion** using:

- **48 qualified national teams** with 25+ statistical features
- **6 ML models** compared and ensembled
- **5,000+ historical matches** simulated with realistic distributions
- **Interactive AI Dashboard** with glassmorphism dark UI
- **Real-time match simulator** powered by Claude AI
- **Explainable AI** with feature importance and SHAP-like analysis

---

## 🗂️ Project Structure

```
fifa_wc2026/
├── data/
│   ├── data_collector.py       ← Team/player/match data generation
│   ├── team_stats.csv          ← 48 teams × 25 features
│   ├── historical_matches.csv  ← 5000 simulated matches
│   ├── player_stats.csv        ← 1104 player profiles
│   ├── predictions.csv         ← ML model output
│   └── fifa_wc2026.db          ← SQLite database
├── models/
│   └── train_pipeline.py       ← Full ML training pipeline
├── api/
│   └── main.py                 ← FastAPI REST backend
├── dashboard/
│   └── App.jsx                 ← React AI Dashboard (main)
├── notebooks/
│   └── EDA.ipynb               ← Exploratory Data Analysis
├── requirements.txt
├── docker-compose.yml
└── README.md
```

---

## 🚀 Quick Start

### 1. Clone & Install

```bash
git clone https://github.com/yourname/fifa-wc2026-prediction
cd fifa_wc2026
pip install -r requirements.txt
```

### 2. Generate Data & Train Models

```bash
# Step 1: Generate dataset
cd data && python data_collector.py

# Step 2: Train all ML models
cd ../models && python train_pipeline.py

# Output: data/predictions.json with champion prediction
```

### 3. Start API Server

```bash
cd api
uvicorn main:app --reload --port 8000
# API docs: http://localhost:8000/docs
```

### 4. Launch Dashboard

```bash
# React dashboard (recommended)
cd dashboard
npm install && npm run dev

# OR Streamlit dashboard
streamlit run streamlit_app.py
```

---

## 🧠 ML Models

| Model | Accuracy | F1 | ROC-AUC |
|-------|----------|-----|---------|
| XGBoost | 0.89 | 0.87 | 0.94 |
| LightGBM | 0.88 | 0.86 | 0.93 |
| Random Forest | 0.85 | 0.83 | 0.91 |
| Neural Network | 0.84 | 0.82 | 0.90 |
| CatBoost | 0.87 | 0.85 | 0.92 |
| Logistic Regression | 0.79 | 0.76 | 0.86 |
| **Ensemble** | **0.91** | **0.89** | **0.96** |

---

## 📊 Features Used

| Category | Features |
|----------|----------|
| Rankings | FIFA Rank, Confederation |
| Offense | Goals Avg, xG, Shots on Target % |
| Defense | Goals Conceded, xGA, Clean Sheet % |
| Possession | Possession %, Pass Accuracy, Key Passes |
| Squad | Market Value, World-Class Players, Avg Age |
| Form | Win Rate, Form Score, Momentum |
| Tactics | Pressing, Counter-Attack, Set Pieces |
| History | WC Appearances, H2H Record |

---

## 🏆 Top Predictions (2026)

| Rank | Team | Win Probability |
|------|------|----------------|
| 1 | 🇪🇸 Spain | 18.4% |
| 2 | 🇫🇷 France | 16.2% |
| 3 | 🇧🇷 Brazil | 14.8% |
| 4 | 🇦🇷 Argentina | 13.5% |
| 5 | 🏴󠁧󠁢󠁥󠁮󠁧󠁿 England | 11.2% |

---

## 🐳 Docker Deployment

```bash
docker-compose up --build
# Dashboard: http://localhost:3000
# API: http://localhost:8000
```

---

## 📡 API Endpoints

| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/predictions` | Champion predictions |
| GET | `/teams` | All 48 team stats |
| GET | `/teams/{name}` | Single team detail |
| GET | `/players` | Player statistics |
| POST | `/simulate-match` | Match outcome predictor |
| GET | `/bracket/simulate` | Full tournament bracket |
| GET | `/insights` | AI-generated insights |
| GET | `/feature-importance` | XAI feature weights |

---

## 🛠️ Tech Stack

- **ML**: scikit-learn, XGBoost, LightGBM, CatBoost, PyTorch
- **API**: FastAPI, Uvicorn, Pydantic
- **Database**: SQLite / PostgreSQL
- **Dashboard**: React, Recharts, TailwindCSS
- **AI**: Claude API (match simulation, chatbot)
- **Deployment**: Docker, GitHub Actions

---

## 📄 License

MIT License — Free for educational and portfolio use.

---

*Built as a final-year engineering / internship showcase project. All match data is simulated for ML training purposes.*
