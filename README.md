# Gate Ledger

[Interactive calibration desk](https://harsh23kashyap.github.io/gate-ledger/) · [Findings](FINDINGS.md) · [Prospective protocol](PROTOCOL.md)

A threshold calibrated on all benign scores can behave differently on the observations selected for anomaly review. This authored diagnostic makes that selection effect visible, with a practical CSV receipt tool.

It is inspired by Ricks, Tague, Thuraisingham and Natarajan, *Utilizing Threat Partitioning for More Practical Network Anomaly Detection*, SACMAT 2024, DOI 10.1145/3649158.3657046. It does not reproduce the paper's original GMMs, traces or detector performance, and does not imply collaboration or endorsement.

## What was measured

The frozen design has 192 authored Gaussian-score worlds: 32 seeds, three trigger–score correlations and two test-score shifts. Each has 4,096 independent benign calibration rows and 4,096 test rows; one quarter of test rows have an authored anomaly offset. The gate is trigger > 1.

Across 96 stationary worlds, mean gated benign alert rates are 16.85% for a global 5% quantile and 4.90% for gate-matched calibration. The paired difference is −11.95 percentage points on this finite grid. This is a known calibration principle tested in an authored integration setting, not a new inference algorithm or a population estimate.

With a +.75 score shift, gate-matched rates rise to 18.33–28.72% across the three correlations. Exchangeability matters. Even under stationarity, 48 of 96 realized gate-matched world rates exceed 5%; a marginal rank guarantee does not certify every realized world's error fraction. All-flow recall and the number of anomalies excluded by the gate remain visible. The differently conservative three-sigma control is retained with its recall cost.

## Reproduce

Python 3.12+ and Node 24. No third-party packages, cloud calls, network traffic generation or model training.

```sh
python3 verify_release.py
node check_browser_math.mjs
python3 -m http.server 4640 --directory site
```

The release verifier checks five frozen source hashes plus the raw-input hash, recomputes all outcomes in a temporary directory, and compares the saved result file byte for byte. A separate checker reconstructs 768 policy masks and 160 finite-rank cases. The conditional Gaussian population reference is independently integrated numerically. Saved observations are never replaced.

`generate.py` is an input-generation record and refuses to overwrite existing raw inputs. `study.py` recomputes outcomes from those frozen arrays; it does not resample them. `analysis/` retains all 192 world results, complete per-policy counts, summaries and reproduction evidence. Browser arithmetic matches every policy/world threshold and count; the scatterplot shows only the first 512 test rows, while every metric uses all 4,096.

## Use your own scores

The website accepts separate benign calibration and labeled evaluation CSVs. Processing and exports stay in the browser. It validates finite scores and binary gate/label fields, uses a finite-sample gate-matched quantile at alpha .05, and returns a positive-infinity/no-alert fallback when too few gated calibration observations exist. It does not verify the user's labels, independence, stationarity or deployment safety.

A separate local CLI accepts the same conceptual columns:

```sh
python3 score_preflight.py calibration.csv evaluation.csv > receipt.json
```

Use `score,gate` as the calibration CSV header and `score,gate,label` as the evaluation CSV header. Gate and label are 0/1; label 1 means anomaly. Each file is limited to 5 MB and 100,000 rows. The browser intentionally supports only unquoted numeric CSV. Do not pass a non-benign calibration set while assuming it meets the calibration contract.

The review desk also provides saved-cell selection, both score thresholds, a finite play/step explanation, browser-local notes, JSON receipts, larger text, and light/dark themes. Native QA scope and outstanding manual checks are recorded separately; automated arithmetic does not establish screen-reader usability.

## Source and authorship

All diagnostic arrays and application code are authored for this project and released under MIT. The linked paper is credited in SOURCE_NOTES.md; its PDF is not redistributed. No original threat traffic, raw network trace, detector code or author-reported metric is relabeled as a local observation.
