"""The cleaning step. load_sales() reads a season's sales, as the supplier sent them, and gives what the model trains on;
features() turns any table of tickets into the model's inputs. validate.py and train.py read the sales through
load_sales(), so a change here reaches both of them."""
import pandas as pd

FEATURES = ["days_before", "price", "prev_no_shows", "app", "group_size"]


def features(df):
    """The model's inputs: app is 1 for a ticket bought in the app, 0 otherwise; the others are the columns as they are."""
    x = df.copy()
    x["app"] = (x["channel"] == "app").astype(int)
    return x[FEATURES].astype(float)


def load_sales(path):
    """A season's sales, cleaned: a row with a missing value is dropped."""
    df = pd.read_csv(path)
    df = df.dropna(subset=["days_before", "price", "prev_no_shows", "channel", "group_size", "no_show"])
    return df
