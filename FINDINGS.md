# The gate changes the calibration population

This project is an authored diagnostic inspired by Ricks, Tague, Thuraisingham and Natarajan's SACMAT 2024 threat-partitioning paper. It does not reproduce the paper's GMMs, network traces or detection results. It tests a practical integration decision: calibrating anomaly scores on all benign observations versus the benign observations that pass a fixed review gate.

## Fixed stationary comparison

The frozen design contains 32 seeds, three trigger–score correlations, and two test-score shifts: 192 worlds. Every world has 4,096 independent benign calibration rows and 4,096 test rows. A quarter of the test rows are authored anomalies. The gate is trigger score >1. Split-quantile policies both target alpha .05.

| Correlation | Global quantile: mean gated benign alert rate | Gate-matched quantile | Three-sigma control |
|---|---:|---:|---:|
| 0 | 5.10% | 4.86% | 0.13% |
| .5 | 15.97% | 4.94% | 0.57% |
| .9 | 29.48% | 4.91% | 0.88% |

Across the 96 stationary worlds, the two quantile means are 16.85% and 4.90%, a paired difference of −11.95 percentage points. This finite grid is authored, not sampled from a deployment population. No population confidence interval or operational detection gain follows. At correlation zero, the gate is independent of the score; this is the negative control for selection bias.

The global-normal population control agrees with the numerical interpretation: at correlations 0, .5 and .9 its conditional tail rates are approximately 5%, 16.17% and 29.97%. Independent one-dimensional quadrature gives conditional 95th-percentile thresholds approximately 1.645, 2.239 and 2.412. The finite-sample gate-matched method is established split-quantile calibration, not a new inference algorithm.

## Limits that matter

With a +.75 shift, gate-matched mean gated benign alert rates rise to 18.33%,20.25%,28.72% across the three correlations. Gate matching cannot repair arbitrary drift. The rank argument requires calibration and test exchangeability within the selected population.

Even in the stationary grid, 48 of 96 realized gate-matched world rates exceed 5%. A marginal rank guarantee is not a promise that each world's measured error fraction stays below5%, nor a high-probability certificate for a fitted deployment threshold. Three-sigma produces fewer alerts but controls a different nominal rate and gives up recall; it is not a fair matched-alpha competitor.

Anomalies outside the gate remain missed. All-flow recall and explicit excluded counts must accompany the conditional rates. The numerical score distribution, prevalence, fixed gate and shift are controlled stress conditions, not fitted to real traffic. No adversarial traffic, packet transmission or network service is generated.

## Independent evidence and application

The protocol was committed at 91fb107 and the runner/checker at c128f6c before outcomes. The first complete results were retained at 87b8efd. The independent checker recomputes 768 policy masks and 160 finite-rank cases. Fresh recomputation from the same frozen raw arrays gives byte-identical outcomes. Browser calculations match every policy/world threshold and count.

The interactive review desk shows saved seed/correlation/shift cases, scatterplot selection, all-flow denominators, false alerts, recall, finite step/play explanation, notes and source-bound JSON exports. Its CSV preflight accepts separate benign calibration and labeled evaluation files, computes a gate-matched receipt locally, rejects malformed values, and keeps an infinite/no-alert cutoff if too few gated calibration rows are available. It never treats a user's labels or stationarity as verified.
