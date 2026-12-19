"""The data contract: checks a season's sales before anything is trained on them.

For each column, the values that were found (lowest, median, highest) against the values the contract allows. Writes
reports/data_profile.json, and exits with an error when a check fails: then the pipeline stops here, and train does
not run.
"""
import json
import os
import sys

import pandas as pd

sys.path.insert(0, os.path.dirname(__file__))
from prepare import load_sales  # noqa: E402

PATH = "data/sales.csv"
CONTRACT = {                    # column: the lowest and highest value allowed
    "days_before": (0, 365),    # days from the purchase to the show
    "price": (50, 1000),        # shekels
    "prev_no_shows": (0, 20),   # shows this buyer did not come to, before
    "group_size": (1, 10),      # tickets in the purchase
    "no_show": (0, 1),          # 1: did not come
}
MAX_MISSING = 0.01              # at most 1% of the rows may have a missing value


def fmt(v):
    return f"{v:,.0f}" if float(v).is_integer() else f"{v:,.1f}"


def main():
    raw = pd.read_csv(PATH)
    df = load_sales(PATH)
    missing = 1 - len(df) / len(raw)
    profile = {"rows": len(df), "season": int(df["season"].mode()[0]), "missing_pct": round(100 * missing, 2)}
    failed = []
    print(f"validate {PATH}: season {profile['season']}, {len(df):,} rows")
    print(f"  {'column':<14}{'lowest':>8}{'median':>9}{'highest':>9}   {'allowed':<13}result")
    for col, (lo, hi) in CONTRACT.items():
        v = df[col]
        found = {"min": float(v.min()), "median": float(v.median()), "max": float(v.max())}
        profile[col] = found
        ok = lo <= found["min"] and found["max"] <= hi
        failed += [] if ok else [col]
        print(f"  {col:<14}{fmt(found['min']):>8}{fmt(found['median']):>9}{fmt(found['max']):>9}   "
              f"{fmt(lo) + ' to ' + fmt(hi):<13}{'ok' if ok else 'FAIL'}")
    ok = missing <= MAX_MISSING
    failed += [] if ok else ["missing values"]
    print(f"  missing values: {100 * missing:.1f}% of the rows, allowed up to {100 * MAX_MISSING:.0f}%   {'ok' if ok else 'FAIL'}")
    profile["passed"] = 0 if failed else 1
    os.makedirs("reports", exist_ok=True)
    with open("reports/data_profile.json", "w") as f:
        json.dump(profile, f, indent=1)
    if failed:
        print(f"FAILED: {', '.join(failed)}. The pipeline stops here, and train does not run.")
        sys.exit(1)
    print("passed: the data meets the contract")


if __name__ == "__main__":
    main()
