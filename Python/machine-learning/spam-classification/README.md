# Spam classification on UCI Spambase

This notebook compares Gaussian Naive Bayes, K-nearest neighbors, and a decision tree using the same stratified cross-validation folds. Input columns are Spambase word-frequency and character-frequency descriptors. It reports accuracy, binary F1, and model fit time.

Install the [Python dependencies](../requirements.txt), extract [dataset.zip](dataset.zip) here, and run [main.ipynb](main.ipynb) from this directory. The archive includes the dataset’s attribute definitions and source documentation. [The coursework report](report.pdf) records the original comparison. Runtime depends on hardware and library versions.

## Reproduced results

Mean scores over the ten stratified folds in a local notebook rerun on bundled Spambase.

| Model | Accuracy | Binary F1 |
| --- | ---: | ---: |
| Gaussian Naive Bayes | 0.820 | 0.808 |
| K-nearest neighbors | 0.808 | 0.756 |
| Decision tree | 0.912 | 0.889 |

The figures summarize cross-validation on this dataset. Each model used the same fold assignments.
