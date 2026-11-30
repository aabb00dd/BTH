# Movie performance prediction

An exploratory study using TMDB movie data. The project compares encoded movie metadata and title-derived features for classifying revenue, audience ratings, and profitability. The notebooks use classifiers including XGBoost, Naive Bayes, Random Forest, and KNN, with accuracy, weighted F1, and ROC analysis.

## Dataset and reproduction

The archived [dataset.zip](dataset.zip) contains a Git LFS pointer. GitHub LFS returned an object-not-found response for the recorded object. The coursework report identifies the source as **Full TMDB Movies Dataset 2024 (1M Movies)**. Obtain the historical file through the dataset publisher or a copy you have permission to use. The original CSV is 528,844,781 bytes with SHA-256 `52af97c5acfe25433c5253615cf826113cce26212f72fadc30adcec87c274e78`. A later snapshot can support a new experiment with its own results.

Install [requirements.txt](requirements.txt) and set `TMDB_DATASET` to the local CSV, or place the CSV in `dataset/TMDB_movie_dataset_v11.csv`. Download the NLTK resources with `python -m nltk.downloader punkt_tab wordnet`, then start Jupyter in this directory.

- [Exploratory analysis](data_exploration.ipynb) examines candidate features and distributions.
- [Model comparison](main.ipynb) compares encoded metadata and title feature variants.
- [Coursework report](report.pdf) records the original experimental design and outcomes.

The model comparison learns category vocabularies, frequency-based features, title features, and label cutoffs from a reserved partition. Cross-validation then runs on separate rows. The exploratory notebook and original report describe the historical analysis. A chronological split with an independent holdout would be needed for prospective forecasting.
