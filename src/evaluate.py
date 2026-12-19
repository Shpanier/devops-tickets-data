"""Scores the model on the fixed test set (data/holdout.csv: the last weeks, recorded by the box office), and forecasts
tomorrow's show (app/tomorrow.csv): the same forecast the box office shows. Writes metrics.json."""
import json
import math
import os
import sys

import numpy as np
import pandas as pd
from sklearn.metrics import roc_auc_score

sys.path.insert(0, os.path.dirname(__file__))
from prepare import features  # noqa: E402


def predict(model, df):
    x = (features(df)[model["features"]].to_numpy() - np.array(model["mean"])) / np.array(model["scale"])
    return 1 / (1 + np.exp(-(x @ np.array(model["coef"]) + model["intercept"])))


def main():
    m = json.load(open("model/noshow.json"))
    hold, tom = pd.read_csv("data/holdout.csv"), pd.read_csv("app/tomorrow.csv")
    rate = float(predict(m, tom).mean())
    metrics = {"auc": round(float(roc_auc_score(hold["no_show"], predict(m, hold))), 4),
               "forecast": round(rate, 4), "standby": math.floor(rate * len(tom) + 0.5)}
    with open("metrics.json", "w") as f:
        json.dump(metrics, f, indent=1)
    print(f"holdout AUC {metrics['auc']}, tomorrow's forecast {100 * rate:.1f}%: {metrics['standby']} standby tickets")


if __name__ == "__main__":
    main()
