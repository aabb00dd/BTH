"""Shared held-out evaluation for the three coursework classifiers."""

import argparse

import pandas as pd
from sklearn.compose import ColumnTransformer, make_column_selector
from sklearn.impute import SimpleImputer
from sklearn.metrics import accuracy_score, precision_score, recall_score
from sklearn.model_selection import train_test_split
from sklearn.pipeline import make_pipeline
from sklearn.preprocessing import OneHotEncoder, StandardScaler

# Exclude identifiers and free-text fields from the Titanic exercise.
IDENTIFIERS = ["PassengerId", "Name", "Ticket", "Cabin"]


def evaluate(data, classifier):
    if "Survived" not in data:
        raise ValueError("CSV must have a Survived column containing binary labels 0 and 1.")
    data = data.dropna(subset=["Survived"])
    labels = data["Survived"]
    if set(labels.unique()) != {0, 1}:
        raise ValueError("Survived must contain both labels 0 and 1.")
    features = data.drop(columns=["Survived", *IDENTIFIERS], errors="ignore")
    train, test, y_train, y_test = train_test_split(
        features, labels, test_size=0.3, stratify=labels, random_state=0
    )
    preprocessing = ColumnTransformer([
        ("numeric", make_pipeline(SimpleImputer(strategy="median"), StandardScaler()),
         make_column_selector(dtype_include="number")),
        ("categorical", make_pipeline(SimpleImputer(strategy="most_frequent"),
                                      OneHotEncoder(handle_unknown="ignore")),
         make_column_selector(dtype_exclude="number")),
    ])
    predictions = make_pipeline(preprocessing, classifier).fit(train, y_train).predict(test)
    return {
        "Recall": recall_score(y_test, predictions, zero_division=0),
        "Accuracy": accuracy_score(y_test, predictions),
        "Precision": precision_score(y_test, predictions, zero_division=0),
    }


def run(classifier):
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("csv", help="Labeled Titanic-style CSV")
    args = parser.parse_args()
    try:
        scores = evaluate(pd.read_csv(args.csv), classifier)
    except (OSError, ValueError) as error:
        parser.error(str(error))
    for metric, value in scores.items():
        print(f"{metric}: {value:.3f}")
