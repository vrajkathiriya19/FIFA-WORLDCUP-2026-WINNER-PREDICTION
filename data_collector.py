"""
FIFA World Cup 2026 - Data Collection & Simulation Module
Generates realistic historical + projected team/player data
"""

import pandas as pd
import numpy as np
from datetime import datetime, timedelta
import sqlite3
import json
import random
from pathlib import Path

random.seed(42)
np.random.seed(42)

# ─────────────────────────────────────────────────────────────
# WORLD CUP 2026 QUALIFIED TEAMS (48 teams)
# ─────────────────────────────────────────────────────────────
TEAMS = {
    # UEFA (16 teams)
    "France":        {"confederation": "UEFA", "fifa_rank": 2,  "flag": "🇫🇷", "color": "#002395"},
    "England":       {"confederation": "UEFA", "fifa_rank": 4,  "flag": "🏴󠁧󠁢󠁥󠁮󠁧󠁿", "color": "#CF0921"},
    "Spain":         {"confederation": "UEFA", "fifa_rank": 1,  "flag": "🇪🇸", "color": "#AA151B"},
    "Germany":       {"confederation": "UEFA", "fifa_rank": 13, "flag": "🇩🇪", "color": "#000000"},
    "Portugal":      {"confederation": "UEFA", "fifa_rank": 6,  "flag": "🇵🇹", "color": "#006600"},
    "Netherlands":   {"confederation": "UEFA", "fifa_rank": 7,  "flag": "🇳🇱", "color": "#FF6600"},
    "Belgium":       {"confederation": "UEFA", "fifa_rank": 3,  "flag": "🇧🇪", "color": "#000000"},
    "Italy":         {"confederation": "UEFA", "fifa_rank": 9,  "flag": "🇮🇹", "color": "#009246"},
    "Croatia":       {"confederation": "UEFA", "fifa_rank": 10, "flag": "🇭🇷", "color": "#FF0000"},
    "Denmark":       {"confederation": "UEFA", "fifa_rank": 19, "flag": "🇩🇰", "color": "#C60C30"},
    "Switzerland":   {"confederation": "UEFA", "fifa_rank": 21, "flag": "🇨🇭", "color": "#FF0000"},
    "Austria":       {"confederation": "UEFA", "fifa_rank": 25, "flag": "🇦🇹", "color": "#ED2939"},
    "Turkey":        {"confederation": "UEFA", "fifa_rank": 28, "flag": "🇹🇷", "color": "#E30A17"},
    "Serbia":        {"confederation": "UEFA", "fifa_rank": 33, "flag": "🇷🇸", "color": "#C6363C"},
    "Scotland":      {"confederation": "UEFA", "fifa_rank": 39, "flag": "🏴󠁧󠁢󠁳󠁣󠁴󠁿", "color": "#005EB8"},
    "Ukraine":       {"confederation": "UEFA", "fifa_rank": 22, "flag": "🇺🇦", "color": "#FFD700"},
    # CONMEBOL (6 teams)
    "Brazil":        {"confederation": "CONMEBOL", "fifa_rank": 5,  "flag": "🇧🇷", "color": "#009C3B"},
    "Argentina":     {"confederation": "CONMEBOL", "fifa_rank": 1,  "flag": "🇦🇷", "color": "#74ACDF"},
    "Uruguay":       {"confederation": "CONMEBOL", "fifa_rank": 17, "flag": "🇺🇾", "color": "#75AADB"},
    "Colombia":      {"confederation": "CONMEBOL", "fifa_rank": 11, "flag": "🇨🇴", "color": "#FCD116"},
    "Ecuador":       {"confederation": "CONMEBOL", "fifa_rank": 38, "flag": "🇪🇨", "color": "#FFD100"},
    "Venezuela":     {"confederation": "CONMEBOL", "fifa_rank": 52, "flag": "🇻🇪", "color": "#CF142B"},
    # CONCACAF (6 teams)
    "USA":           {"confederation": "CONCACAF", "fifa_rank": 14, "flag": "🇺🇸", "color": "#002868"},
    "Mexico":        {"confederation": "CONCACAF", "fifa_rank": 16, "flag": "🇲🇽", "color": "#006847"},
    "Canada":        {"confederation": "CONCACAF", "fifa_rank": 47, "flag": "🇨🇦", "color": "#FF0000"},
    "Panama":        {"confederation": "CONCACAF", "fifa_rank": 60, "flag": "🇵🇦", "color": "#005293"},
    "Costa Rica":    {"confederation": "CONCACAF", "fifa_rank": 56, "flag": "🇨🇷", "color": "#002B7F"},
    "Jamaica":       {"confederation": "CONCACAF", "fifa_rank": 70, "flag": "🇯🇲", "color": "#000000"},
    # CAF (9 teams)
    "Morocco":       {"confederation": "CAF", "fifa_rank": 12, "flag": "🇲🇦", "color": "#C1272D"},
    "Senegal":       {"confederation": "CAF", "fifa_rank": 20, "flag": "🇸🇳", "color": "#00853F"},
    "Nigeria":       {"confederation": "CAF", "fifa_rank": 35, "flag": "🇳🇬", "color": "#008751"},
    "Egypt":         {"confederation": "CAF", "fifa_rank": 34, "flag": "🇪🇬", "color": "#CE1126"},
    "Algeria":       {"confederation": "CAF", "fifa_rank": 52, "flag": "🇩🇿", "color": "#006233"},
    "Cameroon":      {"confederation": "CAF", "fifa_rank": 43, "flag": "🇨🇲", "color": "#007A5E"},
    "Ghana":         {"confederation": "CAF", "fifa_rank": 61, "flag": "🇬🇭", "color": "#006B3F"},
    "Ivory Coast":   {"confederation": "CAF", "fifa_rank": 48, "flag": "🇨🇮", "color": "#F77F00"},
    "South Africa":  {"confederation": "CAF", "fifa_rank": 66, "flag": "🇿🇦", "color": "#007A4D"},
    # AFC (8 teams)
    "Japan":         {"confederation": "AFC", "fifa_rank": 15, "flag": "🇯🇵", "color": "#BC002D"},
    "South Korea":   {"confederation": "AFC", "fifa_rank": 23, "flag": "🇰🇷", "color": "#CD2E3A"},
    "Iran":          {"confederation": "AFC", "fifa_rank": 24, "flag": "🇮🇷", "color": "#239F40"},
    "Australia":     {"confederation": "AFC", "fifa_rank": 26, "flag": "🇦🇺", "color": "#00843D"},
    "Saudi Arabia":  {"confederation": "AFC", "fifa_rank": 56, "flag": "🇸🇦", "color": "#006C35"},
    "Iraq":          {"confederation": "AFC", "fifa_rank": 63, "flag": "🇮🇶", "color": "#CE1126"},
    "Uzbekistan":    {"confederation": "AFC", "fifa_rank": 72, "flag": "🇺🇿", "color": "#1EB53A"},
    "Qatar":         {"confederation": "AFC", "fifa_rank": 37, "flag": "🇶🇦", "color": "#8D1B3D"},
    # OFC (1 team)
    "New Zealand":   {"confederation": "OFC", "fifa_rank": 95, "flag": "🇳🇿", "color": "#00247D"},
}


def generate_team_stats(teams: dict) -> pd.DataFrame:
    """Generate comprehensive team statistics"""
    records = []

    for team, info in teams.items():
        rank = info["fifa_rank"]
        strength_factor = max(0.1, 1.0 - (rank / 100))

        record = {
            "team": team,
            "confederation": info["confederation"],
            "fifa_rank": rank,
            # Offensive stats
            "goals_scored_avg": round(np.random.normal(1.8 + strength_factor, 0.3), 2),
            "xg_avg": round(np.random.normal(1.6 + strength_factor * 0.8, 0.25), 2),
            "shots_per_game": round(np.random.normal(13 + strength_factor * 5, 1.5), 1),
            "shots_on_target_pct": round(np.random.normal(0.35 + strength_factor * 0.1, 0.05), 3),
            # Defensive stats
            "goals_conceded_avg": round(max(0.3, np.random.normal(1.2 - strength_factor * 0.7, 0.2)), 2),
            "xga_avg": round(max(0.4, np.random.normal(1.1 - strength_factor * 0.6, 0.2)), 2),
            "clean_sheets_pct": round(np.clip(np.random.normal(0.25 + strength_factor * 0.2, 0.07), 0, 0.6), 3),
            # Possession & Passing
            "possession_pct": round(np.clip(np.random.normal(50 + strength_factor * 8, 4), 35, 70), 1),
            "pass_accuracy": round(np.clip(np.random.normal(82 + strength_factor * 8, 3), 70, 94), 1),
            "key_passes_per_game": round(np.random.normal(40 + strength_factor * 15, 5), 1),
            "dribbles_per_game": round(np.random.normal(8 + strength_factor * 3, 1.5), 1),
            # Win/Loss record
            "win_rate_last10": round(np.clip(np.random.normal(0.5 + strength_factor * 0.4, 0.1), 0.1, 0.95), 3),
            "draw_rate_last10": round(np.random.uniform(0.1, 0.3), 3),
            # Squad stats
            "squad_avg_age": round(np.random.normal(26.5, 1.5), 1),
            "squad_market_value_m": round(np.random.lognormal(
                np.log(50 + strength_factor * 950), 0.5), 0),
            "experienced_players": int(np.random.normal(8 + strength_factor * 7, 2)),
            "world_class_players": int(np.random.normal(strength_factor * 5, 1.2)),
            # Form & momentum
            "form_score": round(np.clip(np.random.normal(6 + strength_factor * 3, 1), 1, 10), 1),
            "momentum_score": round(np.clip(np.random.normal(5 + strength_factor * 2.5, 1), 1, 10), 1),
            # Tactical
            "pressing_intensity": round(np.clip(np.random.normal(5 + strength_factor * 3, 1.2), 1, 10), 1),
            "counter_attack_threat": round(np.clip(np.random.normal(5 + np.random.uniform(-1, 1), 1.5), 1, 10), 1),
            "set_piece_efficiency": round(np.clip(np.random.normal(5 + strength_factor * 2, 1.2), 1, 10), 1),
            # Experience
            "world_cup_appearances": int(max(0, np.random.normal(rank < 20 and 10 or 5, 3))),
            "world_cup_wins": sum([
                team in ["Brazil", "Germany", "Italy", "Argentina", "France",
                         "Uruguay", "England", "Spain"] and
                {"Brazil": 5, "Germany": 4, "Italy": 4, "Argentina": 3,
                 "France": 2, "Uruguay": 2, "England": 1, "Spain": 1}.get(team, 0)
                or 0
            ]),
            # Injury factor
            "injury_impact": round(np.clip(np.random.normal(0.85, 0.1), 0.5, 1.0), 3),
            # Head to head strength
            "h2h_win_rate": round(np.clip(np.random.normal(0.45 + strength_factor * 0.15, 0.1), 0.2, 0.8), 3),
        }

        # Compute win probability (composite score)
        record["win_probability"] = round(
            (record["form_score"] * 0.25 +
             (10 - rank / 10) * 0.20 +
             record["squad_market_value_m"] / 2000 * 10 * 0.20 +
             record["win_rate_last10"] * 10 * 0.15 +
             record["momentum_score"] * 0.10 +
             record["world_class_players"] * 0.10) / 10,
            4
        )

        records.append(record)

    df = pd.DataFrame(records)

    # Normalize win_probability to sum to 1 (softmax-like)
    df["win_probability"] = np.exp(df["win_probability"] * 3)
    df["win_probability"] = (df["win_probability"] / df["win_probability"].sum()).round(4)

    return df.sort_values("win_probability", ascending=False).reset_index(drop=True)


def generate_historical_matches(teams: dict, n_years: int = 20) -> pd.DataFrame:
    """Generate historical World Cup match data"""
    team_list = list(teams.keys())
    matches = []
    start_date = datetime(2004, 1, 1)

    for _ in range(5000):
        t1, t2 = random.sample(team_list, 2)
        r1, r2 = teams[t1]["fifa_rank"], teams[t2]["fifa_rank"]
        date = start_date + timedelta(days=random.randint(0, 365 * n_years))

        # Score generation based on rank difference
        rank_diff = r2 - r1
        lam1 = max(0.1, 1.5 + rank_diff * 0.02)
        lam2 = max(0.1, 1.5 - rank_diff * 0.02)
        goals_t1 = max(0, int(np.random.poisson(lam1)))
        goals_t2 = max(0, int(np.random.poisson(lam2)))

        matches.append({
            "date": date,
            "team1": t1, "team2": t2,
            "goals_team1": goals_t1,
            "goals_team2": goals_t2,
            "result": "team1" if goals_t1 > goals_t2 else ("team2" if goals_t2 > goals_t1 else "draw"),
            "tournament": random.choice(["World Cup", "Friendly", "Continental", "Qualifier"]),
            "stage": random.choice(["Group", "R16", "QF", "SF", "Final"]),
            "possession_t1": round(np.random.normal(50 + (r2 - r1) * 0.1, 5), 1),
            "xg_t1": round(max(0, np.random.normal(1.4 + rank_diff * 0.01, 0.4)), 2),
            "xg_t2": round(max(0, np.random.normal(1.4 - rank_diff * 0.01, 0.4)), 2),
        })

    return pd.DataFrame(matches).sort_values("date").reset_index(drop=True)


def generate_player_stats(teams: dict, n_players_per_team: int = 23) -> pd.DataFrame:
    """Generate top player statistics"""
    positions = ["GK", "CB", "LB", "RB", "CDM", "CM", "CAM", "LW", "RW", "ST"]
    players = []

    for team, info in teams.items():
        strength = max(0.1, 1.0 - info["fifa_rank"] / 100)

        for i in range(n_players_per_team):
            pos = positions[i % len(positions)]
            is_attacker = pos in ["ST", "LW", "RW", "CAM"]
            is_midfielder = pos in ["CM", "CDM"]

            players.append({
                "team": team,
                "player_id": f"{team[:3].upper()}_{i+1:02d}",
                "position": pos,
                "age": int(np.random.normal(26 + (i / n_players_per_team) * 5, 3)),
                "goals": int(max(0, np.random.poisson(
                    (8 + strength * 15) if is_attacker else (2 + strength * 4)))),
                "assists": int(max(0, np.random.poisson(
                    (5 + strength * 8) if is_attacker or is_midfielder else 1))),
                "xg": round(max(0, np.random.normal(
                    (0.35 + strength * 0.4) if is_attacker else 0.08, 0.1)), 2),
                "pass_accuracy": round(np.clip(np.random.normal(82 + strength * 7, 5), 65, 97), 1),
                "dribble_success": round(np.clip(np.random.normal(55 + strength * 15, 8), 30, 85), 1),
                "market_value_m": round(np.random.lognormal(
                    np.log(5 + strength * 120 * (1 if is_attacker else 0.6)), 0.6), 1),
                "rating": round(np.clip(np.random.normal(7.0 + strength * 1.5, 0.5), 5.5, 9.5), 1),
                "appearances": int(np.random.uniform(15, 38)),
                "minutes": int(np.random.uniform(500, 3200)),
                "fitness_score": round(np.clip(np.random.normal(85, 8), 60, 99), 1),
            })

    return pd.DataFrame(players)


def save_to_sqlite(team_df, match_df, player_df, db_path="fifa_wc2026.db"):
    """Persist all datasets to SQLite"""
    conn = sqlite3.connect(db_path)
    team_df.to_sql("team_stats", conn, if_exists="replace", index=False)
    match_df.to_sql("historical_matches", conn, if_exists="replace", index=False)
    player_df.to_sql("player_stats", conn, if_exists="replace", index=False)
    conn.close()
    print(f"✅ Data saved to {db_path}")


if __name__ == "__main__":
    print("📊 Generating FIFA WC 2026 Dataset...")

    team_df = generate_team_stats(TEAMS)
    match_df = generate_historical_matches(TEAMS)
    player_df = generate_player_stats(TEAMS)

    # Add real world cup wins to team_df
    wc_wins_map = {"Brazil": 5, "Germany": 4, "Italy": 4, "Argentina": 3,
                   "France": 2, "Uruguay": 2, "England": 1, "Spain": 1}
    team_df["world_cup_wins"] = team_df["team"].map(wc_wins_map).fillna(0).astype(int)

    Path("data").mkdir(exist_ok=True)
    team_df.to_csv("data/team_stats.csv", index=False)
    match_df.to_csv("data/historical_matches.csv", index=False)
    player_df.to_csv("data/player_stats.csv", index=False)
    save_to_sqlite(team_df, match_df, player_df, "data/fifa_wc2026.db")

    print(f"✅ Teams: {len(team_df)} | Matches: {len(match_df)} | Players: {len(player_df)}")
    print("\n🏆 Top 10 Win Probabilities:")
    print(team_df[["team", "win_probability", "fifa_rank", "form_score"]].head(10).to_string())
