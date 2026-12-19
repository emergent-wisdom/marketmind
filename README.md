# Market Mind · 12 December 2026

**Research edition accompanying The Meaning Model**

What should change when new evidence arrives before a forecast comes due? On 11 December the forecaster gave a gain of at least 5% a probability of 26.09%. On 12 December the same question drew an estimate of 30.36%, up 4.27 percentage points. The probability kept for scoring was **26.09%**.

## One question, four calculations

Where would the dollar price of wrapped bitcoin (WBTC) finish seven days after the reference time of 20:48:02 UTC on 11 December 2026? A fall of at least 5% counts as down. A rise of at least 5% counts as up. The middle band excludes both endpoints. Only the last eligible observation in the 15 minutes ending at 20:48:02 UTC on 18 December counts. If there is none, the question goes unscored.

| Calculation | Down | Inside | Up |
| --- | ---: | ---: | ---: |
| Issued on 11 December | 32.43% | 41.48% | 26.09% |
| Advance the clock | 32.17% | 41.89% | 25.95% |
| Also update price and scenario weights | 27.33% | 41.96% | 30.71% |
| Also update volatility | 26.93% | 42.71% | 30.36% |

Only the first row was issued. The other three rows show the steps in the 12 December review. The order affects how much change each step accounts for. Rounding can move the total by 0.01 percentage points.

## Was WBTC leading the recovery?

Over the same three hours, 32 minutes and 14 seconds, WBTC outpaced five of the original ten peers and seventeen of the eighteen added to the comparison. All ten original peers rose, as did fifteen of the eighteen additions. WBTC therefore outpaced 22 of 28 in the wider group. The two comparisons describe the same price movement. The choice of peers changes the answer.

The interval ran from 20:45:14 UTC on 11 December to 00:17:28 UTC on 12 December. It began 168 seconds before the forecast reference time. The wider set excludes WBTC, two dollar tokens and a gold token.

## What you can inspect

- [The December case](case.json) holds the four probability rows, the two comparison sets and a short account of each of the nine earlier questions the second review revisited. The review marked the question about Asia’s representation in the top ten of an adoption index as investigated. Eight questions remained partly open. For instance, LINK and UNI shared a custody incident. Treating the two reports as independent shocks would count the same evidence twice. The peer records give membership and two yes/no observations per peer, so you can count the results without a price feed.
- [The Meaning Model construction](market-mind.meaning-model.json) opens in a fresh store. Its graph contains 13 notes under one root. Start at `december.forecast` or `december.review` with access scope `public`. Find the issued distribution at `cut.fc.p25.wbtc.btc-terminal-7d` and the later calculations at `december.calculations`.
- The construction includes 7,825 dated assessments of 100 assets on four 0–10 scales covering ledger, use, governance and meaning. The records retain the original value tags (`source`, `inferred`, `sketch`, `exploring`) and bounds where present. Read them as the model's judgments. Four additional series hold the peer counts. The edition has 405 processes including its root, and 7,829 dated values.
- The construction retains all 292 distributions across 17 batches, including practice forecasts. Thirty answer links connect 30 forecasts to 23 outcome events. Several forecasts share an outcome. These counts do not measure accuracy or establish independent timestamps.

## How this edition relates to the paper

The section “Market Mind revisits an open forecast” in *The Meaning Model* reports the **full research model** at three checkpoints. The two reviews held every forecast Cut, its parent Event and the 30 answer links fixed.

| Checkpoint | Tool used for that review | Processes | Dated values |
| --- | --- | ---: | ---: |
| 1112, before review | — | 1,313 | 49,511 |
| 1129 | 0.20.0 (`3bf5095`) | 1,459 | 60,203 |
| 1139 | 0.21.0 development build (`a1cded5`) | 1,492 | 62,070 |

This edition starts a new model and graph at revision zero, using selected fields from 1139. It has its own hashes. The questions omit internal source references. Four WBTC questions use relative thresholds and neutral identifiers. Answer keys and weights are preserved. Outcome events have local identifiers. The summaries and graph were written for this edition.

The original database, private notes, price and market-cap histories, account details, original settlement instructions, timestamp proofs and execution records are excluded. Readers can check the probability totals, differences, answer links and peer counts. The full checkpoint totals are reported from the source records. Rebuilding the forecasts from raw observations, authenticating the original issues and independently settling them are outside the scope of these files. Treat the Cuts as distribution records. The forecast metadata needed for automated settlement has been removed. The example demonstrates record keeping and makes no claim about forecasting accuracy.

## Check the files offline

From this directory, with Node.js 22.18 or later, run the following command. It needs no additional packages and writes no files.

```sh
node verify.mjs
```

For a native import, use a local Meaning Model checkout with its server dependencies installed and a matching engine. Set `MEANING_MODEL_ROOT` to the checkout containing `mcp-server` and `LIFE_SIM_ENGINE_BIN` to the engine executable. The last argument must name a directory that does not exist.

```sh
node verify.mjs ../market-mind-inspection
```

This also checks both hashes through the engine, reads back the model and graph, and prints the store path and hashes. Set `LIFE_SIM_STATE_FILE` to that printed file to inspect the model again. The export was built with Meaning Model 0.21.0-dev.0 (`a1cded5`). The model and graph hashes also match when imported with Meaning Model 0.24.0.
