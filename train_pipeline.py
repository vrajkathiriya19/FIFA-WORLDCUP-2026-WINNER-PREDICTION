"""
FIFA World Cup 2026 — ML Training Pipeline
Trains & evaluates 6 models, picks best, generates tournament simulation
"""

import numpy as np
import pandas as pd
import json
import warnings
from pathlib import Path
from sklearn.model_selection import train_test_split, StratifiedKFold, cross_val_score
from sklearn.preprocessing import StandardScaler, LabelEncoder
from sklearn.ensemble import RandomForestClassifier, GradientBoostingClassifier, VotingClassifier
from sklearn.linear_model import LogisticRegression
from sklearn.neural_network import MLPClassifier
from sklearn.metrics import (accuracy_score, f1_score, roc_auc_score,
                              classification_report, confusion_matrix)
from sklearn.inspection import permutation_importance
import joblib
import logging

warnings.filterwarnings("ignore")
logging.basicConfig(level=logging.INFO, format="%(asctime)s | %(levelname)s | %(message)s")
log = logging.getLogger(__name__)

try:
    from xgboost import XGBClassifier
    HAS_XGB = True
except ImportError:
    HAS_XGB = False
    log.warning("XGBoost not installed — skipping")

try:
    from lightgbm import LGBMClassifier
    HAS_LGB = True
except ImportError:
    HAS_LGB = False
    log.warning("LightGBM not installed — skipping")

try:
    from catboost import CatBoostClassifier
    HAS_CAT = True
except ImportError:
    HAS_CAT = False
    log.warning("CatBoost not installed — skipping")


# ─────────────────────────────────────────────────────────────
# FEATURE ENGINEERING
# ─────────────────────────────────────────────────────────────
FEATURE_COLS = [
    "fifa_rank_norm", "form_score", "momentum_score",
    "win_rate_last10", "goals_scored_avg", "goals_conceded_avg",
    "xg_avg", "xga_avg", "possession_pct", "pass_accuracy",
    "squad_market_value_norm", "world_class_players",
    "squad_avg_age", "experienced_players", "injury_impact",
    "clean_sheets_pct", "shots_on_target_pct", "h2h_win_rate",
    "pressing_intensity", "counter_attack_threat", "set_piece_efficiency",
    "goal_diff_avg", "attack_defense_ratio", "world_cup_experience_norm",
]


def engineer_features(df: pd.DataFrame) -> pd.DataFrame:
    """Create derived features"""
    df = df.copy()
    df["fifa_rank_norm"] = (df["fifa_rank"].max() - df["fifa_rank"]) / df["fifa_rank"].max()
    df["squad_market_value_norm"] = df["squad_market_value_m"] / df["squad_market_value_m"].max()
    df["goal_diff_avg"] = df["goals_scored_avg"] - df["goals_conceded_avg"]
    df["attack_defense_ratio"] = df["goals_scored_avg"] / (df["goals_conceded_avg"] + 0.1)
    df["world_cup_experience_norm"] = df["world_cup_appearances"] / df["world_cup_appearances"].max()

    # Label for training: top-8 teams have "champion potential"
    df["champion_potential"] = (df["win_probability"] > df["win_probability"].quantile(0.83)).astype(int)

    # Confidence score for AI display
    df["ai_confidence"] = (df["win_probability"] / df["win_probability"].max() * 100).round(1)
    return df


# ─────────────────────────────────────────────────────────────
# MODEL DEFINITIONS
# ─────────────────────────────────────────────────────────────
def get_models() -> dict:
    models = {
        "Random Forest": RandomForestClassifier(
            n_estimators=300, max_depth=8, min_samples_split=5,
            class_weight="balanced", random_state=42, n_jobs=-1
        ),
        "Logistic Regression": LogisticRegression(
            C=1.0, max_iter=1000, class_weight="balanced",
            solver="lbfgs", random_state=42
        ),
        "Neural Network": MLPClassifier(
            hidden_layer_sizes=(128, 64, 32), activation="relu",
            max_iter=500, learning_rate="adaptive",
            early_stopping=True, random_state=42
        ),
        "Gradient Boosting": GradientBoostingClassifier(
            n_estimators=200, learning_rate=0.05, max_depth=4,
            subsample=0.8, random_state=42
        ),
    }
    if HAS_XGB:
        models["XGBoost"] = XGBClassifier(
            n_estimators=300, learning_rate=0.05, max_depth=5,
            subsample=0.8, colsample_bytree=0.8,
            scale_pos_weight=5, eval_metric="logloss",
            use_label_encoder=False, random_state=42
        )
    if HAS_LGB:
        models["LightGBM"] = LGBMClassifier(
            n_estimators=300, learning_rate=0.05, max_depth=5,
            num_leaves=31, class_weight="balanced", verbose=-1, random_state=42
        )
    return models


# ─────────────────────────────────────────────────────────────
# TRAINING & EVALUATION
# ─────────────────────────────────────────────────────────────
def train_evaluate(df: pd.DataFrame) -> tuple:
    """Train all models and return results + best model"""
    df = engineer_features(df)

    X = df[FEATURE_COLS].fillna(0)
    y = df["champion_potential"]

    scaler = StandardScaler()
    X_scaled = scaler.fit_transform(X)

    X_train, X_test, y_train, y_test = train_test_split(
        X_scaled, y, test_size=0.2, stratify=y, random_state=42
    )

    cv = StratifiedKFold(n_splits=5, shuffle=True, random_state=42)
    models = get_models()
    results = {}

    log.info(f"Training {len(models)} models...")
    for name, model in models.items():
        model.fit(X_train, y_train)
        y_pred = model.predict(X_test)
        y_prob = model.predict_proba(X_test)[:, 1] if hasattr(model, "predict_proba") else y_pred

        cv_scores = cross_val_score(model, X_scaled, y, cv=cv, scoring="f1", n_jobs=-1)
        results[name] = {
            "accuracy": round(accuracy_score(y_test, y_pred), 4),
            "f1": round(f1_score(y_test, y_pred, zero_division=0), 4),
            "roc_auc": round(roc_auc_score(y_test, y_prob), 4),
            "cv_f1_mean": round(cv_scores.mean(), 4),
            "cv_f1_std": round(cv_scores.std(), 4),
            "confusion_matrix": confusion_matrix(y_test, y_pred).tolist(),
            "model": model,
        }
        log.info(f"  {name}: ACC={results[name]['accuracy']:.3f} | F1={results[name]['f1']:.3f} | AUC={results[name]['roc_auc']:.3f}")

    # Pick best model by ROC-AUC
    best_name = max(results, key=lambda k: results[k]["roc_auc"])
    log.info(f"\n🏆 Best Model: {best_name} (AUC={results[best_name]['roc_auc']:.4f})")

    return results, models[best_name], scaler, best_name


# ─────────────────────────────────────────────────────────────
# WINNER PREDICTION
# ─────────────────────────────────────────────────────────────
def predict_champion(df: pd.DataFrame, model, scaler, feature_cols: list) -> pd.DataFrame:
    """Generate final tournament win probabilities"""
    df = engineer_features(df)
    X = df[feature_cols].fillna(0)
    X_scaled = scaler.transform(X)

    probs = model.predict_proba(X_scaled)[:, 1]

    # Blend ML prediction with domain knowledge
    df["ml_prob"] = probs
    df["blended_prob"] = (df["ml_prob"] * 0.6 + df["win_probability"] * 0.4)

    # Normalize to tournament win %
    df["tournament_win_pct"] = (df["blended_prob"] / df["blended_prob"].sum() * 100).round(2)

    return df.sort_values("tournament_win_pct", ascending=False).reset_index(drop=True)


# ─────────────────────────────────────────────────────────────
# FEATURE IMPORTANCE (SHAP-like)
# ─────────────────────────────────────────────────────────────
def get_feature_importance(model, feature_names: list, X_test, y_test) -> dict:
    """Extract feature importance"""
    importance = {}
    if hasattr(model, "feature_importances_"):
        importance = dict(zip(feature_names, model.feature_importances_.tolist()))
    elif hasattr(model, "coef_"):
        importance = dict(zip(feature_names, np.abs(model.coef_[0]).tolist()))
    else:
        result = permutation_importance(model, X_test, y_test, n_repeats=10, random_state=42)
        importance = dict(zip(feature_names, result.importances_mean.tolist()))

    total = sum(importance.values())
    return {k: round(v / total * 100, 2) for k, v in
            sorted(importance.items(), key=lambda x: x[1], reverse=True)}


# ─────────────────────────────────────────────────────────────
# MATCH SIMULATOR
# ─────────────────────────────────────────────────────────────
def simulate_match(team1: str, team2: str, team_df: pd.DataFrame,
                   model, scaler) -> dict:
    """Predict outcome of a single match"""
    df = engineer_features(team_df)
    t1 = df[df["team"] == team1].iloc[0]
    t2 = df[df["team"] == team2].iloc[0]

    # Strength differential
    s1 = t1["tournament_win_pct"] if "tournament_win_pct" in t1 else t1["win_probability"]
    s2 = t2["tournament_win_pct"] if "tournament_win_pct" in t2 else t2["win_probability"]
    total = s1 + s2

    win_prob_t1 = round(s1 / total, 3)
    win_prob_t2 = round(s2 / total, 3)
    draw_adjustment = 0.12

    actual_win1 = round(win_prob_t1 * (1 - draw_adjustment), 3)
    actual_draw = round(draw_adjustment, 3)
    actual_win2 = round(win_prob_t2 * (1 - draw_adjustment), 3)

    # Predict scoreline
    goals1 = round(t1["goals_scored_avg"] * (win_prob_t1 + 0.3), 1)
    goals2 = round(t2["goals_scored_avg"] * (win_prob_t2 + 0.3), 1)

    winner = team1 if actual_win1 > actual_win2 else team2

    return {
        "team1": team1, "team2": team2,
        "win_prob_t1": actual_win1,
        "draw_prob": actual_draw,
        "win_prob_t2": actual_win2,
        "predicted_score": f"{goals1:.0f} - {goals2:.0f}",
        "predicted_winner": winner,
        "confidence": round(max(actual_win1, actual_win2) * 100, 1),
    }


# ─────────────────────────────────────────────────────────────
# SAVE RESULTS
# ─────────────────────────────────────────────────────────────
def save_results(results: dict, prediction_df: pd.DataFrame,
                 feature_importance: dict, best_name: str):
    """Serialize training results for dashboard"""
    Path("models").mkdir(exist_ok=True)
    Path("data").mkdir(exist_ok=True)

    # Save model metrics (without model objects for JSON)
    metrics = {k: {m: v for m, v in r.items() if m != "model"}
               for k, r in results.items()}

    output = {
        "best_model": best_name,
        "model_metrics": metrics,
        "feature_importance": feature_importance,
        "top_predictions": prediction_df[
            ["team", "tournament_win_pct", "form_score",
             "fifa_rank", "squad_market_value_m"]
        ].head(20).to_dict("records"),
        "champion": prediction_df.iloc[0]["team"],
        "champion_probability": float(prediction_df.iloc[0]["tournament_win_pct"]),
        "trained_at": pd.Timestamp.now().isoformat(),
    }

    with open("data/predictions.json", "w") as f:
        json.dump(output, f, indent=2, default=str)

    log.info("✅ Results saved to data/predictions.json")
    return output


# ─────────────────────────────────────────────────────────────
# MAIN
# ─────────────────────────────────────────────────────────────
if __name__ == "__main__":
    from data_collector import generate_team_stats, TEAMS

    log.info("🔄 Loading data...")
    team_df = generate_team_stats(TEAMS)

    log.info("🧠 Training models...")
    results, best_model, scaler, best_name = train_evaluate(team_df)

    log.info("🎯 Generating predictions...")
    pred_df = predict_champion(team_df, best_model, scaler, FEATURE_COLS)
    pred_df.to_csv("data/predictions.csv", index=False)

    df_eng = engineer_features(team_df)
    X = df_eng[FEATURE_COLS].fillna(0)
    X_scaled = scaler.transform(X)
    y = df_eng["champion_potential"]
    _, X_test, _, y_test = train_test_split(X_scaled, y, test_size=0.2, random_state=42)

    fi = get_feature_importance(best_model, FEATURE_COLS, X_test, y_test)
    output = save_results(results, pred_df, fi, best_name)

    log.info("\n" + "=" * 50)
    log.info(f"🏆 PREDICTED CHAMPION: {output['champion']}")
    log.info(f"   Win Probability: {output['champion_probability']:.2f}%")
    log.info(f"   Model: {best_name}")
    log.info("=" * 50)

    print("\n📊 Top 10 Contenders:")
    print(pred_df[["team", "tournament_win_pct", "form_score", "fifa_rank"]].head(10).to_string())
