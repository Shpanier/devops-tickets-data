"""Trains the no-show model on a season's sales, and writes it to model/noshow.json: for each feature its mean and
scale and its coefficient, and the intercept. The box office reads this file and computes the forecast in Node.

When MLFLOW_TRACKING_URI is set (it is, in the Codespace), the training is logged to MLflow as a run: its parameters,
its validation score, and two tags that say where the model came from: git_commit, the commit the training started
from, and data_md5, the md5 of the data from data/sales.csv.dvc.
"""
import json
import os
import subprocess
import sys

import numpy as np
import yaml
from sklearn.linear_model import LogisticRegression
from sklearn.metrics import roc_auc_score
from sklearn.model_selection import train_test_split

sys.path.insert(0, os.path.dirname(__file__))
from prepare import FEATURES, features, load_sales  # noqa: E402


def git_commit():
    out = subprocess.run(["git", "rev-parse", "--short", "HEAD"], capture_output=True, text=True)
    return out.stdout.strip() or "none"


def data_md5():
    try:
        return yaml.safe_load(open("data/sales.csv.dvc"))["outs"][0]["md5"]
    except (OSError, KeyError, TypeError):
        return "not in DVC"


def fit(df, seed, alpha):
    x, y = features(df), df["no_show"]
    xtr, xva, ytr, yva = train_test_split(x, y, test_size=0.25, random_state=seed, stratify=y)
    mean, scale = xtr.mean(), xtr.std(ddof=0)
    m = LogisticRegression(alpha=alpha, max_iter=5000).fit((xtr - mean) / scale, ytr)
    auc = roc_auc_score(yva, m.predict_proba((xva - mean) / scale)[:, 1])
    model = {"features": FEATURES, "mean": [round(float(v), 6) for v in mean], "scale": [round(float(v), 6) for v in scale],
             "coef": [round(float(v), 6) for v in m.coef_[0]], "intercept": round(float(m.intercept_[0]), 6)}
    return model, auc


def main():
    p = yaml.safe_load(open("params.yaml"))["train"]
    df = load_sales("data/sales.csv")
    season = int(df["season"].mode()[0])
    model, auc = fit(df, p["seed"], p["alpha"])
    model.update(season=season, rows=len(df), run_id="no-mlflow")
    os.makedirs("model", exist_ok=True)
    if os.environ.get("MLFLOW_TRACKING_URI"):
        import mlflow
        who = os.environ.get("GITHUB_USER") or os.environ.get("USER") or "someone"
        mlflow.set_experiment("noshow")
        with mlflow.start_run(run_name=f"{who}, season {season}") as run:
            mlflow.log_params({**p, "season": season, "rows": len(df)})
            mlflow.log_metric("val_auc", round(auc, 4))
            mlflow.set_tags({"git_commit": git_commit(), "data_md5": data_md5(), "mlflow.user": who})
            model["run_id"] = run.info.run_id
    with open("model/noshow.json", "w") as f:
        json.dump(model, f, indent=1)
    print(f"trained on season {season}, {len(df):,} rows: validation AUC {auc:.4f}, run {model['run_id'][:8]}")


if __name__ == "__main__":
    main()
