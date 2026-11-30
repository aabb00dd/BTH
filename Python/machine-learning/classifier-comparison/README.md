# Classifier comparison on Titanic data

Compare an entropy decision tree, three-neighbor KNN, and a random forest on the bundled labeled Titanic CSVs. The scripts use the same seeded, stratified 70/30 split. Numeric imputation and scaling, categorical imputation, and one-hot encoding are fit on the training rows. The CLI reports held-out recall, accuracy, and precision.

From this directory, install [the shared Python requirements](../requirements.txt), then run:

```sh
python DecisionTree.py Datasets/3-titanic.csv
python KNeighbors.py Datasets/3-titanic.csv
python RandomForest.py Datasets/3-titanic.csv
```

The smaller inputs are teaching subsets. A single split can vary with sample composition and is useful for comparing these implementations under the same conditions.
