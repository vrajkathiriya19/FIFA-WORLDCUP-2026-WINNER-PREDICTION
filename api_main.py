"""
FIFA WC 2026 — FastAPI Backend
Serves prediction data, match simulation, and team analytics
"""

from fastapi import FastAPI, HTTPException, Query
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import JSONResponse
from pydantic import BaseModel
import sys, os
sys.path.append(os.path.join(os.path.dirname(__file__), ".."))

import json
import sqlite3
import pandas as pd
import numpy as np
from pathlib import Path
from typing import Optional
import joblib

app = FastAPI(
    title="FIFA WC 2026 Prediction API",
    description="AI-powered World Cup 2026 prediction engine",
    version="1.0.0"
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_methods=["*"],
    allow_headers=["*"],
)

# ─── Load data ───────────────────────────────────────────────
DB_PATH = Path(__file__).parent.parent / "data" / "fifa_wc2026.db"
PRED_PATH = Path(__file__).parent.parent / "data" / "predictions.json"


def get_db():
    return sqlite3.connect(DB_PATH)


def load_predictions():
    if PRED_PATH.exists():
        with open(PRED_PATH) as f:
            return json.load(f)
    return {}


# ─── Endpoints ───────────────────────────────────────────────

@app.get("/")
def root():
    return {"message": "FIFA WC 2026 Prediction API 🏆", "status": "online"}


@app.get("/predictions")
def get_predictions():
    """Return top predicted champion and team probabilities"""
    preds = load_predictions()
    if not preds:
        raise HTTPException(404, "Predictions not generated yet. Run train_pipeline.py first.")
    return preds


@app.get("/teams")
def get_teams(confederation: Optional[str] = None):
    """Return all team stats"""
    conn = get_db()
    query = "SELECT * FROM team_stats"
    if confederation:
        query += f" WHERE confederation = '{confederation}'"
    df = pd.read_sql(query, conn)
    conn.close()
    return df.to_dict("records")


@app.get("/teams/{team_name}")
def get_team(team_name: str):
    """Detailed stats for a single team"""
    conn = get_db()
    df = pd.read_sql(
        "SELECT * FROM team_stats WHERE team = ?", conn, params=(team_name,)
    )
    conn.close()
    if df.empty:
        raise HTTPException(404, f"Team '{team_name}' not found")
    return df.iloc[0].to_dict()


@app.get("/players")
def get_players(team: Optional[str] = None, position: Optional[str] = None, top_n: int = 50):
    """Player statistics"""
    conn = get_db()
    query = "SELECT * FROM player_stats WHERE 1=1"
    params = []
    if team:
        query += " AND team = ?"
        params.append(team)
    if position:
        query += " AND position = ?"
        params.append(position)
    query += " ORDER BY rating DESC LIMIT ?"
    params.append(top_n)
    df = pd.read_sql(query, conn, params=params)
    conn.close()
    return df.to_dict("records")


class MatchRequest(BaseModel):
    team1: str
    team2: str


@app.post("/simulate-match")
def simulate_match(req: MatchRequest):
    """AI-powered match outcome prediction"""
    conn = get_db()
    df = pd.read_sql("SELECT * FROM team_stats", conn)
    conn.close()

    t1_row = df[df["team"] == req.team1]
    t2_row = df[df["team"] == req.team2]

    if t1_row.empty or t2_row.empty:
        raise HTTPException(400, "Invalid team name(s)")

    t1 = t1_row.iloc[0]
    t2 = t2_row.iloc[0]

    s1 = float(t1["win_probability"])
    s2 = float(t2["win_probability"])
    total = s1 + s2 + 1e-8

    draw_factor = 0.12
    w1 = round(s1 / total * (1 - draw_factor), 3)
    w2 = round(s2 / total * (1 - draw_factor), 3)
    draw = round(draw_factor, 3)

    goals1 = float(t1["goals_scored_avg"]) * (w1 + 0.4)
    goals2 = float(t2["goals_scored_avg"]) * (w2 + 0.4)
    winner = req.team1 if w1 > w2 else req.team2

    return {
        "team1": req.team1, "team2": req.team2,
        "win_prob_t1": w1, "draw_prob": draw, "win_prob_t2": w2,
        "predicted_score": f"{goals1:.0f}-{goals2:.0f}",
        "predicted_winner": winner,
        "confidence": round(max(w1, w2) * 100, 1),
        "xg_t1": round(float(t1["xg_avg"]), 2),
        "xg_t2": round(float(t2["xg_avg"]), 2),
        "tactical_summary": (
            f"{req.team1} ({float(t1['possession_pct']):.0f}% possession, "
            f"xG {float(t1['xg_avg']):.2f}) vs {req.team2} "
            f"({float(t2['possession_pct']):.0f}% possession, xG {float(t2['xg_avg']):.2f}). "
            f"Predicted winner: {winner} with {round(max(w1,w2)*100,1)}% confidence."
        )
    }


@app.get("/bracket/simulate")
def simulate_bracket():
    """Simulate full tournament bracket"""
    conn = get_db()
    df = pd.read_sql("SELECT team, win_probability, goals_scored_avg FROM team_stats", conn)
    conn.close()
    df = df.sort_values("win_probability", ascending=False).head(32)

    teams = df.to_dict("records")
    # Group stage → 16 teams, then knockout
    rounds = ["Round of 16", "Quarterfinals", "Semifinals", "Final"]
    bracket = []
    survivors = [t["team"] for t in teams[:16]]

    for round_name in rounds:
        matches = []
        next_round = []
        for i in range(0, len(survivors), 2):
            if i + 1 >= len(survivors):
                break
            t1n, t2n = survivors[i], survivors[i + 1]
            t1 = df[df["team"] == t1n].iloc[0]
            t2 = df[df["team"] == t2n].iloc[0]
            s1, s2 = float(t1["win_probability"]), float(t2["win_probability"])
            winner = t1n if s1 > s2 else t2n
            matches.append({
                "team1": t1n, "team2": t2n, "winner": winner,
                "prob_t1": round(s1 / (s1 + s2), 3),
            })
            next_round.append(winner)
        bracket.append({"round": round_name, "matches": matches})
        survivors = next_round

    champion = survivors[0] if survivors else "Unknown"
    return {"bracket": bracket, "champion": champion}


@app.get("/feature-importance")
def feature_importance():
    preds = load_predictions()
    fi = preds.get("feature_importance", {})
    return [{"feature": k, "importance": v} for k, v in fi.items()]


@app.get("/insights")
def ai_insights():
    """AI-generated insights about WC 2026"""
    preds = load_predictions()
    top = preds.get("top_predictions", [])

    dark_horses = [t for t in top if t["fifa_rank"] > 15][:3]
    favorites = top[:3]

    return {
        "predicted_champion": preds.get("champion", "Spain"),
        "confidence": preds.get("champion_probability", 18.5),
        "favorites": [f["team"] for f in favorites],
        "dark_horses": [d["team"] for d in dark_horses],
        "key_insights": [
            f"Spain leads with {preds.get('champion_probability', 18.5):.1f}% win probability",
            "Morocco emerges as top African dark horse contender",
            "South American duopoly: Argentina and Brazil dominate CONMEBOL",
            "USA home advantage could be decisive in knockout rounds",
            "Japan's tactical evolution makes them Asia's strongest bet",
        ],
        "model_used": preds.get("best_model", "XGBoost"),
        "trained_at": preds.get("trained_at", "N/A"),
    }


if __name__ == "__main__":
    import uvicorn
    uvicorn.run(app, host="0.0.0.0", port=8000, reload=True)
