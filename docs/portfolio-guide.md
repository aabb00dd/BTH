# Portfolio guide

## Organization

The previous root grouped work under `Assembly/`, `C/`, `Javascript/`, `Matlab/`, `Python/`, `R/`, and `SQL/`. The current layout retains those project paths and makes the [landing page](../README.md) the domain index. Python already groups projects into areas such as `machine-learning/`, `deep-learning/`, and `data-analysis/`. This update adds project-local visuals and root-level `docs/` for the evidence and reuse guides.

| Approach | Benefit | Cost for this portfolio |
| --- | --- | --- |
| Language folders | Predictable toolchains and existing working directories | Cross-stack projects are harder to find |
| Domain folders | Clear paths for role-specific review | Moves would affect notebook paths, CI filters, and existing links |
| Course folders | Academic provenance is visible | Course names give recruiters little technical context |
| Hybrid | Domain browsing with stable implementation paths | The domain index needs maintenance as projects are added |

## Recruiter ranking and technical evidence

| Rank | Project | What the implementation demonstrates |
| ---: | --- | --- |
| 1 | [Telemetry anomaly detection](../Python/deep-learning/spacecraft-telemetry/) | Time-series windowing, chronological validation, threshold calibration, LSTM autoencoders, and baseline selection |
| 2 | [Wine quality](../Python/machine-learning/wine-quality/) | Reproducible stratified evaluation, training-fold preprocessing, class imbalance, and holdout interpretation |
| 3 | [CIFAR-100](../Python/deep-learning/cifar-100-benchmark/) | Computer vision, transfer learning, augmentation, checkpoint selection, and model comparison |
| 4 | [Health Platform](../Javascript/bth-health-platform/) | React interfaces, Express routes, SQLite, input validation, signed practice tokens, tests, and CI |
| 5 | [Bayesian CPI](../R/bayesian-cpi-forecasting-argentina/) | Model specification, posterior diagnostics, probabilistic forecasting, and uncertainty communication |
| 6 | [MiniJava compiler](../C/compiler/) | Flex and Bison, abstract syntax trees, semantic checks, and interpretation |
| 7 | [SQL exercises](../SQL/) | Relational modeling, joins, views, stored routines, transactions, and triggers |

Additional evidence includes dataset cleaning and aggregation in [data analysis](../Python/data-analysis/), data interchange and external-service integration in [Flask inventory](../Python/cloud-inventory/), memory management and paging in [systems coursework](../C/), and hardware interfaces in [EV3](../Python/ev3/). Treat CI checks as continuous integration evidence. The repository has no production deployment pipeline.

Keep the top five featured. The Health Platform is the strongest standalone software repository candidate once team publication permissions and authentication scope are settled. Telemetry and CIFAR-100 could become standalone experiment repositories after original-data reproduction and documented installation. Keep focused sorting, assembly, and class exercises in the coursework collection.

## Results and provenance

| Project | Evidence status |
| --- | --- |
| Spambase | A local ten-fold rerun measured mean accuracy of 0.912 and binary F1 of 0.889 for the decision tree. |
| Wine quality | Reproduced with the bundled data. The same holdout yielded 70.3% accuracy without SMOTE and 66.9% with SMOTE. |
| Telemetry | The original simple autoencoder reported 0.8671 ROC-AUC and 0.1153 F1 on one channel. The current notebook uses a revised split and threshold procedure. The CPU smoke run used generated inputs. |
| CIFAR-100 | Original coursework results include 76.33% test accuracy for EfficientNet-B0. The five-model CPU smoke run used generated images and randomly initialized weights. |
| Bayesian CPI | The observations chart comes from the bundled CSV. The historical report documents the forecast. R syntax passed verification and Stan fits were outside that run. |
| Health Platform | 149 backend tests, 2 frontend tests, lint, production build, and a seeded-question integration check passed in the audited branch. The Entra tenant flow requires a compatible account and registration. |
| MiniJava and MySQL | All three compiler stages built and parsed a sample. All six SQL scripts ran on MySQL 8.4 with coursework fixtures. |

The [figure generator](generate-plots.py) reads the archived CIFAR table and the CPI CSV. To regenerate the wine chart too, run the wine notebook with the bundled inputs and pass the executed notebook:

```sh
python docs/generate-plots.py --wine-notebook /path/to/executed-wine-notebook.ipynb
```

Install Matplotlib before running the script. It checks that the executed notebook has the current code cells and reads the two printed holdout metrics.

## Visual index

| Project | Diagram or visual |
| --- | --- |
| [Health Platform](../Javascript/bth-health-platform/README.md#architecture) | Local architecture and grading sequence, plus the [live sign-in capture](../Javascript/bth-health-platform/docs/images/sign-in.png) |
| [Flask inventory](../Python/cloud-inventory/README.md#request-flow) | Request and aggregation flow, plus the [synthetic inventory capture](../Python/cloud-inventory/docs/images/demo-stock-totals.png) |
| [Telemetry](../Python/deep-learning/spacecraft-telemetry/README.md#evaluation-pipeline) | Chronological split, model training, calibration, and test evaluation |
| [CIFAR-100](../Python/deep-learning/cifar-100-benchmark/README.md#training-and-evaluation-pipeline) | Training and validation pipeline, plus [historical accuracy](../Python/deep-learning/cifar-100-benchmark/docs/images/historical-test-accuracy.png) |
| [Wine quality](../Python/machine-learning/wine-quality/README.md#evaluation-pipeline) | Fold-local workflow, plus [reproduced holdout accuracy](../Python/machine-learning/wine-quality/docs/images/holdout-accuracy.png) |
| [CPI forecasting](../R/bayesian-cpi-forecasting-argentina/) | [Observed quarterly CPI](../R/bayesian-cpi-forecasting-argentina/docs/images/observed-cpi.png) on a log scale |
| [MiniJava compiler](../C/compiler/) | Source-to-interpreter phases |
| [MySQL library](../SQL/Library/README.md#schema-and-availability) | Book, student, and lease relationships |

## Priorities

1. Reproduce the original telemetry and CIFAR benchmarks and publish dated run manifests with data and model versions.
2. Recover the exact authorized TMDB snapshot and report an independent holdout evaluation.
3. Add server-side role authorization before sharing the Health Platform beyond the local coursework environment.
4. Add small, documented runtime checks for Bayesian fitting, MATLAB, and hardware-dependent projects when those environments are available.

**Suggested GitHub description** · BTH MSc engineering coursework in applied AI and ML, statistical modeling, and tested full-stack software.

**Suggested topics** · `machine-learning`, `deep-learning`, `data-science`, `data-engineering`, `pytorch`, `scikit-learn`, `react`, `express`, `sqlite`, `coursework`.

**Recruiter readiness** · **91/100**. The featured evidence, source links, and result provenance are easy to scan. Original-data reproduction, specialized runtimes, and a shared-deployment authorization model are the main gaps.
