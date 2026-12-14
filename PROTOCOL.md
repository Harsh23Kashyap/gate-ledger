# Gate-aware false-alarm calibration: prospective diagnostic

14 December2026. Freeze before generating outcome scores. Inspired by the class-gated anomaly monitoring in Ricks etal., SACMAT2024, not a reproduction of its GMMs, datasets or best-run results. All data below are authored distributions; no real network traffic, attack traffic generation, packet transmission or operational detection claims.

## Question and scope

An anomaly threshold is often calibrated on all benign scores but deployed only within a trigger gate. When the trigger and anomaly score are dependent, the all-flow false-positive rate need not equal the false-positive rate among reviewed flows. Can matching the calibration gate improve that alignment, and what happens if the relationship shifts? The class-specific detector and trigger are fixed before calibration. Split-quantile calibration is an established method, not a newly invented algorithm. Its rank guarantee requires calibration/test exchangeability in the same selected population; it does not survive arbitrary drift or guarantee conditional safety for individual flows.

## Authored distributions and fixed population

Seeds1000..1031, rho in[0,.5,.9], shift in[0,.75], for192worlds. Calibration and test are independent streams. Each has4096rows. Draw independent standard normals X,E; benign anomaly score Y=rho*X+sqrt(1-rho²)*E. Gate is X>1 (fixed, not fitted on outcomes). Testbenign uses rho as frozen and adds the specified shift toY. Testanomalies use the sameX,E distribution but add2.5toY, plus the same shift. Exactly every fourth testrow is anomaly; otherrowsbenign. Calibration is benign only. This prevalence is an authored stress condition, not measured deployment prevalence. No data-driven seed/rho/gate/shift selection or rerun.

Three primary policies: global three-sigma threshold(mean+3populationSD on all calibrationY), global split-quantile atalpha=.05 over all calibrationY, gate-matched split-quantile atalpha=.05 over calibrationYwhereX>1. Strictly greater than threshold alerts. Finitequantile k=ceil((n+1)*(1-alpha)); kthorderedscore ifk<=n, else+infinity(noalerts). Report gate calibration count and threshold for everyworld. No per-worldparameter tuning.

Strong analytic control for stationarybenign: the population globalnormal95thpercentile1.6448536269514722. A stronger gate-matched population reference is computed independently by one-dimensional quadrature/inversion using the declared bivariateGaussianconditional distribution; it is explanatory, not used to fit primary thresholds. At rho0, gate and scoresindependent. Three-sigma controls a differentnominalrateandmustnotbeadvertisedasmatchedalpha. Report its loweralerts/recallcost ratherthanunfairlycallingitworseat5%.

Primary comparison: per-world gate-matched vs globalquantile benign alert fraction among gated benign testrows, stationaryworldsonly. Report macro-average and paired difference over fixed96stationaryworlds, plus perrhobreakdown; no populationCIasworldgridisnotrepresentative. Also fractionofworldsabove5%, totals/denominators, falsealertsperallbenignflows, anomalyrecallamonggatedanomaliesandamongallauthoredanomalies, gatecoverage, and anomalyreviewworkcount. An alpha5% marginalrankguarantee is not a statement that95%ofrealizedworldfalsealarmfractionswillbe<=5%.

Shiftworlds separate: no exchangeabilityguarantee. No singleoverallimproveddetectorclaim. Ungatedanomaliesareundetectablebythisreviewgatebydesign. Report countsnotjustconditionalaccuracy. No rankguaranteeforanomaliesandnoGMMnormalityassumptionforthepaper.

Independent checker rederives thresholds from savedcalibrationarrays bysorting, recomputes everymask/count/denominator fromrawsavedarrays, verifiesallseed/cellcoverage. Additional exactfinite rankenumerationoverdistinctscoresforn=1..40,alpha[.01,.05,.1,.2] checksrankexceedance<=alpha includinginfinitefallback. No resultselectiveplots. Save fullinputarrays andallrows beforeanalysis; fixedmetadatafirstdefaultcase(seed1000,rho0,shift0).

Application: a local gate-calibration and review-budget explorer showinggatedvsall-flowdenominators, side-by-sidescorehistogram/thresholds, stationaritywarning, savedcaseinspection,notes,exports; optional userCSVpreflightmustnottransmitdata. Website must labeltheentirestudyasauthoredscores, notthepaper'snetworkdata.
