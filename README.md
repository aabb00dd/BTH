# BTH Engineering Coursework Portfolio

University coursework from Blekinge Institute of Technology (BTH) spanning applied machine learning, statistical modeling, full-stack development, and systems programming. Projects include source code, notebooks, experiment reports, and runnable examples where the required data or hardware is available.

## Featured engineering and ML projects

| Project | What to look at | Technology |
| --- | --- | --- |
| [Spacecraft telemetry anomaly detection](Python/deep-learning/spacecraft-telemetry/) | Detect anomalous sensor windows with LSTM autoencoders and compare reconstruction scores against a K-means baseline. | Python, PyTorch, scikit-learn |
| [Red wine quality classification](Python/machine-learning/wine-quality/) | Compare Random Forest and SVM with fold-local preprocessing and SMOTE using an untouched holdout. | Python, scikit-learn, imbalanced-learn |
| [CIFAR-100 image classification benchmark](Python/deep-learning/cifar-100-benchmark/) | Compare pretrained vision models and a custom CNN using the same split and model-selection protocol. | PyTorch, torchvision |
| [BTH Health Platform](Javascript/bth-health-platform/) | Generate dosage-practice questions from templates, grade answers, and report course-level practice statistics. Includes a full-stack local setup and automated checks. | React, Express, SQLite, Jest |
| [Bayesian CPI forecasting](R/bayesian-cpi-forecasting-argentina/) | Compare Bayesian trends and quantify forecast uncertainty using posterior predictive intervals. | R, brms, Stan |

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

## Engineering skills

- **Machine learning and statistics** · supervised modeling, transfer learning, anomaly detection, stratified evaluation, time-series diagnostics, and uncertainty estimation.
- **Data workflows** · cleaning public datasets, feature engineering, SQL aggregation, visual analysis, and documenting reproducibility limits.
- **Software engineering** · React and REST APIs, SQLite persistence, automated tests and CI, native compilation, memory management, and hardware integration.

The featured projects include experiment design or an integrated software workflow. The directory also includes focused assignments and lab exercises. The repository includes both individual and team coursework. Project documents and reports retain the available attribution. Use the local setup instructions and review dataset-specific terms before reusing data or course materials.
