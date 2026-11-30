# BTH Engineering Coursework Portfolio

MSc Engineering coursework in AI and Machine Learning at Blekinge Institute of Technology (BTH). The portfolio covers applied ML, data analysis, statistics, and software engineering. Project pages link to the implementation, evidence, and reproduction steps.

## Featured projects

| Project | Stack | Evidence |
| --- | --- | --- |
| [Spacecraft telemetry anomaly detection](Python/deep-learning/spacecraft-telemetry/) | PyTorch, scikit-learn | Two LSTM autoencoders and a K-means baseline. The original simple autoencoder achieved 0.867 ROC-AUC and 0.115 F1 on one channel. |
| [Red wine quality classification](Python/machine-learning/wine-quality/) | scikit-learn, imbalanced-learn | A local rerun measured 70.3% holdout accuracy without SMOTE and 66.9% with it. Scaling and resampling are fit inside training folds. |
| [CIFAR-100 benchmark](Python/deep-learning/cifar-100-benchmark/) | PyTorch, torchvision | Common splits for five architectures. EfficientNet-B0 reached 76.33% test accuracy in the original experiment. |
| [BTH Health Platform](Javascript/bth-health-platform/) | React, Vite, Express, SQLite | A local app that generates and grades practice questions. Verification passed 149 backend tests, 2 frontend tests, and an API integration smoke check. |
| [Bayesian CPI forecasting](R/bayesian-cpi-forecasting-argentina/) | R, brms, Stan | Linear and spline trends with posterior predictive diagnostics and a five-quarter uncertainty forecast. |

[<img src="Python/machine-learning/wine-quality/docs/images/holdout-accuracy.png" alt="Red wine holdout accuracy was 70.3 percent without SMOTE and 66.9 percent with SMOTE on the same split" width="520">](Python/machine-learning/wine-quality/)

## Project directory

| Area | Projects |
| --- | --- |
| Machine learning | [Movie performance](Python/machine-learning/movie-performance/) studies metadata and title features. [Spam classification](Python/machine-learning/spam-classification/) compares three classifiers on UCI Spambase. [Wine quality](Python/machine-learning/wine-quality/) evaluates Random Forest and SVM with fold-local SMOTE. [Classifier comparison](Python/machine-learning/classifier-comparison/) provides a CSV-driven evaluation for Decision Tree, KNN, and Random Forest. |
| Deep learning | [Telemetry anomalies](Python/deep-learning/spacecraft-telemetry/), [CIFAR-100 benchmarking](Python/deep-learning/cifar-100-benchmark/), and coursework reports on [federated learning robustness](Python/deep-learning/federated-learning-robustness/) and [face-recognition robustness](Python/deep-learning/facial-recognition-robustness/). |
| Data analysis and statistics | [Weather](Python/data-analysis/weather/), [COVID-19](Python/data-analysis/covid-19/), [manga ratings](Python/data-analysis/manga/), and [real estate and Olympic medals](Python/data-analysis/manhattan-and-olympics/) use pandas and statistical visualization. [Bayesian CPI forecasting](R/bayesian-cpi-forecasting-argentina/) measures forecast uncertainty. [Reservoir forecasting](R/reservoir-forecasting/) compares seasonal models. [Image analysis](Python/data-analysis/face-image-analysis/) illustrates simple intensity-based features. |
| Web and data systems | [Health Platform](Javascript/bth-health-platform/), a [Flask inventory prototype](Python/cloud-inventory/), and [MySQL database exercises](SQL/) covering schema design, joins, views, and stored routines. |
| Algorithms and systems | [Maze search and decision trees](Python/artificial-intelligence/), [data structures and sorting](Python/data-structures/), a [C allocator](C/memory_manager/), [page-replacement simulators](C/operating_system/page_replacement_algorithms/), a [C++ file system](C/operating_system/file_system/), and [assembly exercises](Assembly/). |
| Robotics and signal processing | [JetBot vision and control](Python/robotics/), [LEGO EV3 projects](Python/ev3/), and [MATLAB signal-processing labs](Matlab/) covering sampling, spectra, convolution, and adaptive filters. |
| Testing and software design | [Serialization compatibility and parser testing](Python/software-testing/) and [object-oriented game exercises](Python/games/). |

## Browse the portfolio

Projects stay in their language folders for stable build and notebook paths. The domain directory above groups related work across languages. Featured projects cover complete workflows or comparisons. The directory also includes focused labs and assignments.

The [portfolio guide](docs/portfolio-guide.md) maps projects to technical skills, documents result provenance, and explains how to rebuild the plots. Project notebooks, reports, and credits identify individual and team coursework. The [reuse and attribution notes](docs/reuse-and-attribution.md) describe what to check before republishing coursework or datasets.
