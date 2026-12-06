# V4.5.0 — P0 Research Preview (incomplete)
Baseline: original V4.4 ZIP, unchanged. New market-behavior.js is selected by the checked Market Behavior control. Existing QualityEngine.candidate callers share the new candidate path; legacy analyze and V4 directionFirst remain available programmatically. Direction uses confirmed structure/BOS and Supertrend fallback, not aggregate score. Separate regime/lifecycle, momentum, strength and flow proxy; known barrier and estimated net room diagnostics; independent pullback, breakout, retest, continuation and structure candidates. Unknown barrier is explicitly marked and does not prove reward. Existing range setup and legacy quality inputs remain. No new independent execution core, immutable scenario event store, full MTF hierarchy, re-entry state, replay, missed opportunity lab, OOS ablation, BTC impact or dynamic exit optimization yet. Existing backtest/forward execution differences remain. Thresholds are research hypotheses, not validated. No live data or browser validation. 89 node tests pass (86 legacy + 3 synthetic new tests). Do not label stable or use as evidence of profitability.

## V4.5.1 — Hull Strategy Research Lab (experimental)
- Added an isolated Hull research module supporting HMA, EHMA and THMA variants, with HMA 55 as the default.
- Added H0 Hull Original vs H1 Hull + Market Behavior comparison using the same closed OHLCV series.
- Signals are evaluated on closed candles and filled at the next candle open; opposite Hull signal closes an existing position. H1 only opens a new position when Direction, Structure, Regime and Lifecycle checks pass.
- Added configurable capital, per-side fee and per-side slippage, summary metrics and CSV trade-log export.
- Added four Hull research unit tests. All 93 Node tests pass.
- Limitations: this is a research-only prototype; no funding, spread model, separate train/validation/OOS partition, MTF context, parameter optimization or browser/live-data validation. The MBE gates are hypotheses, not validated thresholds. Do not infer profitability from this preview.

## V4.5.2 — Hull Entry + Bollinger Dynamic Exit BB-B (research integration)
- Preserved the V4.5.1 Hull Research baseline unchanged as `baseline/tram-tin-hieu-coin-v4.5.1-hull-research.zip` in the distribution.
- Added isolated `js/hull-bb-exit.js`: Hull closed-bar direction is the entry trigger; entries fill at the next candle open.
- Added Bollinger Bands (SMA 20, population standard deviation 2) as BB-B dynamic exit references. Default partial TP is 50% at the opposing outer band; remaining size runs while the Hull direction persists; stop trails the opposite outer band and is monotonic (never loosened).
- If SL and TP are both touched within one candle, the simulator assumes SL first. Stop gaps are filled at the worse candle open. Dynamic band values are only applied after the candle closes, for the next candle.
- Hull Validation Lab now compares H0 Hull Original, H1 Hull + MBE, and H2 Hull Entry + BB-B on the same closed OHLCV series; CSV export includes H2 trade records.
- BB-B is research-only and has no funding or spread model. This does not yet replace the production Scanner/Forward Entry Engine; the existing Entry Engine remains intact as a control until parity/replay tests pass. No browser/live validation or OOS profitability claim.
