"""Rebuild portfolio figures from an executed wine notebook and checked-in evidence."""

import argparse
import csv
import json
import re
from pathlib import Path

import matplotlib

matplotlib.use("Agg")
import matplotlib.pyplot as plt

ROOT = Path(__file__).resolve().parents[1]
BLUE = "#2876a9"
TEAL = "#16776b"


def save(fig, target):
    target.parent.mkdir(parents=True, exist_ok=True)
    fig.savefig(target, dpi=145, bbox_inches="tight", facecolor="white")
    plt.close(fig)


def benchmark_plot(values, labels, title, source, target):
    fig, ax = plt.subplots(figsize=(7.1, 0.53 * len(labels) + 1.75), layout="constrained")
    bars = ax.barh(labels, values, height=0.56, color=[TEAL if v == max(values) else BLUE for v in values])
    ax.bar_label(bars, labels=[f"{v:.1%}" for v in values], padding=5, fontsize=10)
    ax.set(xlim=(0, 1), xlabel="Accuracy", title=title)
    ax.title.set_ha("left")
    ax.title.set_position((0, 1))
    ax.set_xticks([0, .25, .5, .75, 1], labels=["0%", "25%", "50%", "75%", "100%"])
    ax.invert_yaxis()
    ax.grid(axis="x", alpha=0.22)
    ax.set_axisbelow(True)
    fig.text(0.01, -0.07, source, fontsize=8, color="#46566a")
    save(fig, target)


def wine_plot(executed):
    project = ROOT / "Python/machine-learning/wine-quality"
    run = json.loads(executed.read_text(encoding="utf-8"))
    source = json.loads((project / "main.ipynb").read_text(encoding="utf-8"))
    def code_cells(book):
        return [cell["source"] for cell in book["cells"] if cell["cell_type"] == "code"]

    if code_cells(run) != code_cells(source):
        raise ValueError("The executed notebook must contain the current wine notebook's code cells.")
    output = "\n".join(
        "".join(result.get("text", []))
        for cell in run["cells"]
        for result in cell.get("outputs", [])
    )
    scores = []
    for label in ("Held-out accuracy", "Held-out accuracy with SMOTE"):
        matches = re.findall(rf"^{label}: (0\.\d+|1\.0+)$", output, re.MULTILINE)
        if len(matches) != 1:
            raise ValueError(f"Expected exactly one notebook result for {label}.")
        scores.append(float(matches[0]))
    benchmark_plot(
        scores, ["Without SMOTE", "With SMOTE"], "Red wine quality · holdout accuracy",
        "Local rerun on the bundled UCI red-wine data. Both workflows used the same holdout.",
        project / "docs/images/holdout-accuracy.png",
    )


def cifar_plot():
    project = ROOT / "Python/deep-learning/cifar-100-benchmark"
    entries = re.findall(r"^\| ([^|]+?) \| (\d+\.\d+)% \| (0\.\d+) \|$", (project / "README.md").read_text(), re.MULTILINE)
    if len(entries) != 5:
        raise ValueError("Expected five historical CIFAR model results.")
    ordered = sorted(entries, key=lambda row: float(row[1]), reverse=True)
    benchmark_plot(
        [float(accuracy) / 100 for _, accuracy, _ in ordered],
        [model for model, _, _ in ordered],
        "CIFAR-100 · reported test accuracy",
        "Original coursework results, transcribed in the project README.",
        project / "docs/images/historical-test-accuracy.png",
    )


def cpi_plot():
    project = ROOT / "R/bayesian-cpi-forecasting-argentina"
    with (project / "Dataset/ArgentinaCPI.csv").open(newline="", encoding="utf-8") as source:
        rows = list(csv.DictReader(source))
    years = [float(row["time"]) for row in rows]
    values = [float(row["value"]) for row in rows]
    fig, ax = plt.subplots(figsize=(7.1, 3.2), layout="constrained")
    ax.plot(years, values, color=TEAL, linewidth=2.1)
    ax.set(yscale="log", xlabel="Year", ylabel="CPI (log scale)", title="Argentina · observed quarterly CPI")
    ax.title.set_ha("left")
    ax.title.set_position((0, 1))
    ax.grid(alpha=0.20)
    fig.text(0.01, -0.07, "Source: the checked-in ArgentinaCPI CSV. This figure shows observations.", fontsize=8, color="#46566a")
    save(fig, project / "docs/images/observed-cpi.png")


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--wine-notebook", type=Path, help="Path to the executed wine notebook")
    args = parser.parse_args()
    plt.rcParams.update({"axes.spines.top": False, "axes.spines.right": False, "font.size": 10})
    if args.wine_notebook:
        wine_plot(args.wine_notebook)
    cifar_plot()
    cpi_plot()


if __name__ == "__main__":
    main()
