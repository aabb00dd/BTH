# Red wine quality classification

Compare Random Forest and SVM on the red subset of the UCI Wine Quality dataset. The response is the discrete quality score. The [notebook](main.ipynb) holds out 20% of observations using stratification, then compares models using repeated stratified cross-validation on the training set.

Scaling and optional SMOTE resampling run inside each training fold. Both selected pipelines are refit on the training set and evaluated on the same holdout. Accuracy is the coursework metric and can mask weak performance on rare classes.

## Evaluation pipeline

```mermaid
flowchart TD
    Data["UCI red-wine observations"] --> Split["Stratified 80/20 split"]
    Split --> Train["Training rows"]
    Split --> Holdout["Held-out rows"]
    Train --> CV["Repeated stratified cross-validation"]
    CV --> Fit["Fit scaling and optional SMOTE within each training fold"]
    Fit --> Select["Select Random Forest or SVM for each workflow"]
    Select --> Refit["Refit each selected pipeline on training rows"]
    Refit --> Score["Measure accuracy"]
    Holdout --> Score
```

## Run the notebook

Install the [Python dependencies](../requirements.txt), extract [dataset.zip](dataset.zip) beside the notebook, and open `jupyter notebook main.ipynb` from this directory. The [coursework report](report.pdf) documents the original evaluation procedure.

## Reproduced results

A local Python 3.12 rerun with scikit-learn 1.7.2 recorded held-out accuracy of **0.703** for the selected unbalanced pipeline and **0.669** for the selected SMOTE pipeline. These values apply to the bundled red-wine data and the notebook's seeded split.

![Holdout accuracy is 70.3% without SMOTE and 66.9% with SMOTE](docs/images/holdout-accuracy.png)
