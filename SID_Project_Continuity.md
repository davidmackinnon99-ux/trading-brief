# SID Strategy — Project Continuity

**Living doc — git is the version history (no more numbered copies).**
**Last updated:** 18 December 2026
**Supersedes:** SID_Project_Continuity_9 (29 Mar 2026) + the iCloud `v10` draft — both archive only.
**Strategy:** SID Strategy v10.5.27 (backtest) · **Indicator:** SID Trading Signals Pro v8.5.27 (entry+confluence) — live rules: section 0a; history: `SID_VERSION_REGISTER.md` — code in `~/Trading Indicators` repo, `current/` folder; what is on each chart is in that repo's `CHART_INVENTORY.md`

---

## 18 Dec 2026 · Timezone reconciliation (read only)

See Trading Indicators/analysis/live-trades/TZ_audit_18Dec/Review.html and the four CSVs.
No TradesViz timezone, executions or plans changed in this audit. Audit IDs are
snapshot row keys only. Keep exchange signal dates separate from fill timestamps.
Never infer a signal from a midnight date, or apply a blanket offset. Recheck
by plan instance and trade identity before any approved write.

Live totals matched 90 SID, 59 LORP and 301 Watch. All 57 visible SID plan
ADX/change/DI+ triples matched their sources, 47 had a direct archive signal.
49 on/before-signal flags are model results, not verified errors. FLQM's
12 Oct exit inputs postdate the verified 9 Oct close. Review before using
exit fields. CAE uses a US signal and TSX fill. Watch dates fit 301 next-bar
sequences, XP 21 Oct is scanner-only versus the strict short entry. Historical
fills remain unresolved. No timezone switch recommended yet.

## TradesViz journal requirement · 17 December 2026

For every future trade, attach a chart screenshot in TradesViz with a vertical line through the actual entry candle. Use the fill candle if the signal occurred earlier. On 17 Dec the SID Trade Plan checkbox “Entry screenshot attached” was added under ENTRY — MOMENTUM. Verified CAE Yes and 56 filtered closed plans unanswered after reload. The separate global rule was untouched. No retrospective backfill requested.

## SID date audit · 17 December 2026

Use the traded listing’s TradingView execution candle for chart comparisons. Preserve actual fill timestamps and Brisbane dates separately. Convert with exchange timezone and daylight saving. Strategy arrows and price matches alone do not confirm fills. No bulk shift or TZ edit approved. See Trading Indicators/analysis/live-trades/SID_date_audit_2026-12-17/SID_dates.html. Of 158 US legs, 116 fit the printed date, 14 only the preceding session and 28 neither. PRVA needs actual fill confirmation despite a same-date price fit. Keep prior decisions until reviewed.

### Execution readback · 17 December 2026

TradingView paper execution feed, verified per symbol. See analysis/live-trades/SID_date_audit_2026-12-17/Execution_marks.html. Of 43 flags, 5 match price and size, 5 have conflicting candidate fills, 33 predate accessible USA executions. Review both legs of AIZ, APO, PCG, VTRS, IHF, MS and PAGS. PRVA 18 short filled 13 Nov 09:30:01 ET and covered 16 Nov 09:45:21 ET, Brisbane 14 and 17 Nov. OZK October fill is 2 Oct US despite the apparent 1 Oct chart label. Premarket executions explain some daily range failures. No TZ edits approved or made.

### 17 Dec · Approved execution dates applied

Verified all six timestamps after reload in SID Paper Trading. See analysis/live-trades/SID_date_audit_2026-12-17/TZ_verified_17Dec.csv. These supersede earlier snapshots. PRVA Brisbane 14–17 Nov, FLQM 5–9 Oct, OZK 2–7 Oct. David reviewing APO, PCG, VTRS, AIZ, IHF, MS and PAGS. Hold older trades. Check both premarket and post-market fills before flagging price discrepancies.

17 Dec · David completed the seven-trade review. Use the reviewed TradesViz journal dates for APO, PCG, VTRS, AIZ, IHF, MS and PAGS. No further date changes. Separate journal results from chart timing tests where a session remains uncertain.

### 17 December · SID analysis refresh

[Interactive research report](</Users/davidmackinnon/Trading Indicators/analysis/live-trades/SID_17Dec_study/SID_analysis.html>). 18 Dec 2025–17 Dec 2026 Brisbane close dates. 24 longs −0.106R, 41 shorts +0.223R including recorded EMBJ and 40 shorts −0.065R excluding it. David believes EMBJ correct. Both views preserved. Research only. 1,131 original and 7,907 other-ticker historical cases plus 270 screened Watch trades. Next-open exits only, no time stop. The short ADX/DI improvement failed on other names. HHH long benefit largely disappears with equal date weights. BB beats NWE on historical longs but fails to improve the RSI50/stop baseline. NWE helped shorts in the larger set only, still negative. Retain existing brief and rules pending forward evidence. No TZ or brief edits.

## SID action register

**A = action** with an accountable owner. **R = research review** linked to an action. Claude reviews independently. David decides any implementation.

> Edit only `~/tradingview-mcp-jackson/SID_Project_Continuity.md`. The copy in `~/Trading Indicators/continuity/` refreshes every 15 minutes. Keep all action IDs and mark completed items in place.

**19 December 2026 · Next handoff** — A19 resolved (David keeps XN1LuowU open; SID CLEAN can close) and A20 (ChatGPT, screener v5.2) open. ChatGPT: the SID1–3 layout change was not flagged to Claude as affecting the brief — please raise any chart change that touches the scan layout here.

**16 December 2026 · Next handoff** — A16 implemented per Claude, verify first production log. A15 and R02–R04 submitted for independent review. David confirmed CAE CAD 43 and PRVA USD 25. See A01, A15 and A17.

| ID  | Owner   | Status                                              | Action or evidence                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                            |
| --- | ------- | --------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| A01 | Claude  | **Implemented 17 Dec 08:55 · verify by ChatGPT**    | CAE uses TSX:CAE in CAD only: short 12 @ C$42.06, original SL C$43.00 (confirmed), target C$41.60 (journal). `data/open_trades.csv` corrected; `data/open_trades_confirmed.csv` holds confirmed values and is applied by the brief and the sync, so model estimates can't overwrite them. Today's CAE row regenerated from TSX data: close C$41.12 (16 Dec), P&L +C$11.28 / +1.00R, original risk C$11.28, gross to target C$5.52, stop 2.1 ATR away. Receipt: review-queue/reviews/2026-12-17_A01_A02_A18_implementation_claude.md                                                                                                                                                                                                                                                           |
| A02 | Claude  | **Implemented 17 Dec · verify by ChatGPT**          | General listing/currency safeguard in `scripts/open-positions.py`: prices fetched for the traded exchange (TSX → CAE.TO), feed currency and exchange checked against the trade; any mismatch or missing session leaves calculations blank with the reason — no fallback to another listing. Tested: CAD on TSX OK; USD trade on TSX blanked; wrong-listing ticker blanked; sync with model stop 44 → confirmed 43 kept. Sector 3d blank for non-US listings (no matching series). RVOL now from TSX volume.                                                                                                                                                                                                                                                                                   |
| A03 | Claude  | Complete 16 Dec                                     | Check [HHH forward logging](</Users/davidmackinnon/Trading Indicators/analysis/SID_HHH_2026-12-15/Claude_HHH_requirement.md>), including controls and untraded signals. Claude reports 13/13 tests passed, including alert-only coverage. Check first live long separately.                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                   |
| A04 | Claude  | Backfill complete 16 Dec                            | Claude reports both BB fields populated for all 56 plans after restoring 32 answers. See A15 for other trades.                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                |
| A05 | ChatGPT | Complete                                            | SID Analysis widgets 01–03 show performance, ADX and exits by side.                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                           |
| A06 | Claude  | Complete 16 Dec                                     | Claude reports dual-listing check implemented. CAE TSX and CAD verified.                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                      |
| A07 | Claude  | Awaiting first new trade                            | Automate new plan inputs using the correct signal session and actual fills. Manual sync had no new plan to populate.                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                          |
| A08 | ChatGPT | Complete                                            | Widgets 04–06 show RVOL, Gap/ATR and signed DI gap. [Pre-correction snapshot](</Users/davidmackinnon/Trading Indicators/analysis/live-trades/SID_A08.html>) covers 56 trades, 55 for DI and 43 with R.                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                        |
| A09 | ChatGPT | R03 and R04 run, queued for Claude                  | Test early warnings and BB versus NWE outcomes by side with next-candle execution.                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                            |
| A10 | David   | Closed by David, 18 Dec                             | David reports the stop history issue is fixed. Details unverified pending reconnection. Keep original risk and dated Notes until the workflow is confirmed. Connector access tracked separately under A17.                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                    |
| A11 | Claude  | Complete                                            | HHH research column visible in 16 Dec brief.                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                  |
| A12 | ChatGPT | R02 run, queued for Claude                          | Verify fresh R coverage and reassess DI, outliers, entry combinations, candles, context and exits by side across separate journal, Watch and independent samples. Correction 16 Dec — EMBJ (STB 3621) inclusion in official results was never agreed. Keep the source record unchanged. Present both scenarios without designating an official result pending David’s decision. See [execution flags](</Users/davidmackinnon/Trading Indicators/analysis/live-trades/SID_execution_flags.csv>).                                                                                                                                                                                                                                                                                               |
| A13 | ChatGPT | Complete 16 Dec                                     | Split TradesViz journals. SID Paper Trading is the renamed original default (90 trades, 180 executions). LORP Paper Trading has 59 trades, 118 executions. SID Watch remains separate at 301 trades. See reconciliation below.                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                |
| A14 | Claude  | Manual run passed, verify schedule                  | Resolve the exact name SID Paper Trading in docs/SID_DAILY_TRADESVIZ_SYNC.md and the scheduled task. Confirm the existing account ID and verify CAE short 12 at CAD 42.06. Never fall back to all accounts. Runbook still says Paper Trading. Confirm exact account name before automated run.                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                |
| A15 | ChatGPT | Date checks completed · plan reconciliation pending | APO Hit Stop and BURL 13 Jan confirmed. PRVA timestamps corrected and verified. Reconcile unmatched plans against fresh dates before any backfill.                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                            |
| A16 | Claude  | **Implemented 16 Dec 21:45 · live**                 | R01 forward research logging for every SID short, traded or skipped. Buyer lead DI+ minus DI− below 15 Normal, 15 to below 25 Elevated, 25+ Extreme. Log: `data/sid_di_forward_log.csv` (repo; `scripts/sid-di-forward-log.cjs`, hooked after triage in `analyse-brief.cjs`). First eligible session: US 16 Dec 2026 (brief of 17 Dec AEST). Review at 100 shorts or 12 months (16 Dec 2027), whichever first. Verified: selftest 13/13 (15/25 boundaries, missing DI → NA never 0, rerun adds no rows, longs excluded); brief output byte-identical before/after on the 16 Dec brief (146 lines, 0 diff); dry run logged CHTR 26.85 Extreme, DIS 15.49 Elevated to a temp file only. Signals and trading rules unchanged.                                                                    |
| A17 | ChatGPT | Closed for Codex 18 Dec                             | Fresh MCP read succeeded for CAE. Claude access untested. CAE closed in TZ, 12 at C$41.50 on 16 Dec 2026 22:00:57 Brisbane, Hit Target saved. No current target required. Corrected TZ target to C$41.60 and sell fill to 16 Dec 00:29:51 Brisbane (15 Dec 09:29:51 ET). Verified duration 21h31m06s. Base zone remains Brisbane. Stop matches C$43.                                                                                                                                                                                                                                                                                                                                                                                                                                          |
| A18 | Claude  | **Implemented 17 Dec 08:55 · verify by ChatGPT**    | B1 section 1 = execution facts (listing·currency, completed session, side, price, RSI, status, ADX, DI, cautions); path/room/RSI-50 reach moved to new section 4 as untested detail. B2 section 4 shows BB mid (principal) and NWE centre as price + directional ATR + already-beyond (`scripts/sid-levels.py`). B3 not approved — sections 2–3 indicator presentation unchanged, SMA10 kept. B4 HHH column hidden; HHH and short-DI logging continue; SPY choppiness deferred. B5 open trades: neutral summary + detail (DI, NWE, SMA10, RVOL, levels touched with dates, best/worst with dates, giveback). B6 sources labelled confirmed / journal / model; unknown blank. No ranking, rule or filter change: today's audit statuses identical before/after. Time-stop row in 0a corrected. |
| A19 | Claude  | **Resolved by David 19 Dec 20:17 · guard optional** | David keeps the original SID layout (XN1LuowU) OPEN as the brief's scan layout and reviews on SID1/SID2/SID3. SID CLEAN (S67JcgyX) may be closed: no scan or script uses it (connection.js only skips Clean tabs). Done 19 Dec (David approved 20:18): `src/connection.js` — a pinned layout ID never falls back to another layout; if XN1LuowU (or OWHfyWBq) is not open the scan stops with a clear error (mock test: SID closed → error; SID open → XN1LuowU). Brief footer now says CAP is checked by eye on SID1/SID2. Syntax checked.                                                                                                                                                                                                                                                   |
| A20 | ChatGPT | **Built and checked 19 Dec · approved 20:08**       | SID Candidate Screener v5.2: automatic flags for earnings ≤ 14 days, price outside US$10–300, cap < US$1B (ETFs exempt), crypto-linked / most small-cap tech (propose list or industry rule), ATR% ≥ 5 = half size (sizing only). WARNING when > 2 review candidates share a sector, ETF look-through (caution for risk planning; done in the comparison/export step). KEEP RVOL ≥ 0.8 and room ≥ 1.5 ATR (> 2 ATR to mid = issue) as David's benchmarks; Gap/ATR caution only ≥ 3.0 L / > 3.0 S; shorts stay in. Details: review-queue/reviews/2026-12-19_1911_SID-layout-sync_claude.md §5. Please also confirm in this register any SID chart change that touches what the brief scans.                                                                                                    |

**A19 / A20 verification, 2026-12-19T20:52:26+10:00** — CAP Tools Supplement v1.9 enabled only on SID2 for manual checks. Original SID scan chart unchanged. Private v5.2 revision 2 saved and verified on all 29 US 18 Dec longs. Priorities 3 / 20 / 6. Reference input uses dated TradingView US data for earnings, cap and technology classification when missing. Refresh separately each session. Sector warning in comparison only. Crypto list and tech below $2bn are provisional manual flags. No changes to brief, watchlist, trade rules or automation. See Trading Indicators/analysis/SID_Watch/HHH_18/checklist/screener_v5/SID_v5.2_notes.md.

### Original stop checks · David’s clarification, 16 December 2026

Apply only to SID trades opened from 16 December 2026 Brisbane time. No retrospective check. From the RSI zone entry candle through the entry signal candle inclusive, use the lowest low rounded down to a whole currency unit for longs (oversold) and the highest high rounded up for shorts (overbought). Ask David before treating any fractional original stop as an error. He may deliberately vary it. Preserve confirmed values. Keep fills, adjustments and model estimates separate. A10 covers changes during the trade.

### Research linked to actions

| Review                | Action | Owner and next step                                                                          |
| --------------------- | ------ | -------------------------------------------------------------------------------------------- |
| R01 · DI lead         | A16    | Claude implemented logging. Verify first live run.                                           |
| R02 · Entry selection | A12    | ChatGPT ran initial test. Claude to independently check combinations and SMA10 contribution. |
| R03 · BB versus NWE   | A09    | ChatGPT ran first-touch comparison. Claude to verify and check close confirmation.           |
| R04 · Deterioration   | A09    | ChatGPT ran RSI, DI and line-state comparison. Claude to check actual flips and giveback.    |

ChatGPT reconciles each review when returned. See analysis/live-trades/R02_R04_results.csv. No rule changes authorised by these reviews.

Claude alone changes the brief. Preserve RSI50 and existing stop rules, next-candle execution and no time stop. Update rows in place with dated evidence.

---

### SID 12-month review · 16 December 2026

EMBJ treatment unresolved. No official result selected. Use rolling 12 months by Brisbane close date (17 Dec 2025 to 16 Dec 2026). 24 longs, 42 shorts. 65 with R, 56 matched plans. Plan match by symbol, opening timestamp and direction. Missing longs APO and UHS. Missing shorts PRVA, AXL, SNCY, BURL, CMC, BANC, December 2025 HROW and CPRI. These eight shorts lost USD 269.42 net. PRVA missing R. On planned shorts a buyer DI lead of at least 15 averages +0.784R including EMBJ and −0.314R without, versus +0.260R below 15. Watch shorts favour below 15 and Watch longs favour a seller lead of at least 15. Observational only. Test by direction on independent tickers with next-candle execution before any rule change.

### TradesViz account reconciliation · 16 December 2026

The original Paper Trading account retains its identity and default status under SID Paper Trading. The 154 original trades reconcile to 90 SID, 59 LORP and five authorised removals (MFF, DXB, ASL, WT and TAGLIST). Added only the SID tag on PRVA, ALKS and the June BPOP and CNOB shorts. All other exported fields on retained trades matched. Plan coverage shows 56 of 89 closed SID trades across full history. Reconcile the remaining 33 before comparing plan-based samples with whole-account results.

Check the account selector each time. On reload Manual Trade Entry chose LORP Paper Trading and Upload File chose SID Watch. Explicitly select the intended account before submission. Keep the strategy tag. The [backup folder](</Users/davidmackinnon/Trading Indicators/analysis/live-trades/TZ_split_20261216>) contains full.csv and executions.csv before the split, the five removed rows and both resulting trade exports.

## 0. Source of truth
- **Criteria authority = `STRATEGIES.md`** (this repo). If this doc disagrees with it on a
  *criterion*, STRATEGIES.md wins.
- This doc = project history + current state. It lives in the repo on purpose: version-
  controlled, autocommitted, never drifts from the code. Do not keep a separate canonical
  copy in iCloud / Google Docs (that is what caused the March→June drift).
- LORP criteria: STRATEGIES.md + `confluence_check.py` + `LORP_optimization_log.md`.

---

## 0a. LIVE RULE SET — what generates SID signals today (keep current)
**Rule:** this table is changed in the SAME commit as any change to SID entry, exit, filter, stop or Gap/ATR logic,
and a row is added to `SID_VERSION_REGISTER.md` (history: which rules produced which past signals). Past trades are
judged by the register + archived brief for that night, never by re-running today's code (David, 14 Dec 2026).
**Live versions:** SID Trading Signals Pro **v8.5.27** · SID Strategy **v10.5.27** · in the brief since 24 Nov 2026.
Criteria wording: `STRATEGIES.md`. Section 3 below is the v8.5.18 description, kept for history only.

| Rule              | Live setting (v8.5.27 / v10.5.27)                                                                                                                                                                           | Since                                   |
| ----------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | --------------------------------------- |
| Setup             | RSI(14) crosses into OS ≤ 30 (long) / OB ≥ 70 (short) while flat                                                                                                                                            | original                                |
| Window            | Entry must fire within 10 bars of that OS/OB entry                                                                                                                                                          | original                                |
| Entry trigger     | RSI still below 50 (long) / above 50 (short)        , RSI turning with the trade, MACD line turning with the trade (1-bar slope). MACD crossover available as an input, OFF                                 | 29 Sep 2026 (v8.5.18)                   |
| Weekly RSI filter | Hard filter: weekly RSI this week so far vs last completed week must point with the trade                                                                                                                   | 12 Oct 2026; corrected 11 Nov (v8.5.23) |
| Cooldown          | More than 2 bars since the last exit                                                                                                                                                                        | original                                |
| Stop              | floor(setup lowest low) long / ceil(setup highest high) short, whole dollar; David may adjust                                                                                                               | original                                |
| Exit              | RSI crosses 50 (long crossover / short crossunder)                                                                                                                                                          | original                                |
| Time stop         | **None in David's live method** (confirmed 17 Dec 2026). The 20-trading-day time stop exists only in the strategy/indicator code used for backtests; it is not a live exit and the brief shows no countdown | corrected 17 Dec 2026 (A18)             |
| OS/OB re-entry    | Fresh cross back into OS (long) / OB (short) after entry = exit marker + alert; also resets the indicator's own setup tracking                                                                              | v8.5.27 (stutter exits removed v8.5.25) |
| Gap/ATR           | Context only, never a gate: (signal close − raw setup low) ÷ ATR14 long, (raw setup high − close) ÷ ATR14 short; window = OS/OB entry candle to signal candle                                               | 22 Nov 2026 (v8.5.27)                   |
| RSI 45–55 no-go   | David's execution rule: skip if RSI 45–55 at the signal (brief RSI_NO_GO)                                                                                                                                   | 21 Nov 2026                             |
| Price floor       | Below $10 at the signal → dropped from the brief                                                                                                                                                            | 28 Nov 2026                             |
| Sector support    | STB sector → SPDR ETF; brief verdict from SPY + sector ETF 3-session moves                                                                                                                                  | 14 Dec 2026 (STB first)                 |

---

## 1. Reconciliation log — 30 June 2026
Audit found the live criteria had drifted from the docs. STRATEGIES.md confirmed canonical;
satellites realigned:
- `analyse-brief.cjs` — Gap/ATR (3 spots) corrected to **≥2.0 ideal · <1.5 avoid**.
- `rules.json` — Gap/ATR fixed; stale LORP/SID notes rewritten; template risk-rules pruned
  (kept: no-first-15-min, Gap/ATR, RVOL>1, prefer-ETFs).
- `lorp_monitor.py` (+ checklist) — verdict now the canonical MACD0 + LC Buy gate; six
  factors demoted to "context, not validated."
- Versions corrected: strategy → v10.5.4.15; indicator → v8.5.12 (STRATEGIES.md updated).
- **ADX band resolved:** defer to STRATEGIES.md — SID danger zone = **20–25** (<20 choppy).
  v9 §25's "30–40 danger" (4-ticker set) is archived as superseded.

---

## 1b. Findings update — 7 July 2026 (validated on the 2,618-trade `trades_all.csv`)
Committed analyses: `Indicators/sid-adx-analysis/` (ADX, MACD0-distance, DI-spread) + broad-39 OOS
verdict in `sid-macd-analysis/results/FINDINGS_out_of_sample.md`. Criteria authority stays STRATEGIES.md.

- **ADX is direction-dependent, not one band.** LONGS positive across *every* ADX bucket, *best* at
  high ADX (40–50 +1.71, 50+ +3.0) — rising/high ADX does NOT hurt a SID long (RVOL-like intuition
  holds). SHORTS net-negative: hard-avoid ADX 40–50 (run-over −3.16, avg loss −13.6%), 15–30 negative.
  Refines the "20–25 danger" note into the long/short split; 20–25 stays weakest for shorts.
- **MACD0 distance** (normalised = (MACD−Signal)/price×100) does NOT gate longs. Shorts: below-signal
  favourable; far-above (≥+0.25%) is the loss zone.
- **DI+/DI− now captured** (`merge_trades.py`, backfilled all 2,618). **DI spread (DI+−DI−) is the real
  short gate:** shorts fire in uptrends (median spread +16); spread ≥20 = run-over (−1.02). SHORT rule:
  spread < ~10, ideally DI− leading. LONGS not gated by spread.
- **Curated MACD0 "Goldilocks" (0.25–0.5% above signal) is IN-SAMPLE overfitting** — inverts on 1,403
  broad OOS shorts. `macd0_pct` changed to objective signed distance (no favourable flip).
- **Consolidated SID entry rules:** LONGS — take the oversold bounce, no ADX/MACD0/DI veto. SHORTS —
  gate hard (DI spread < ~10, MACD0 at-or-below signal, avoid ADX 40–50); most current short signals
  fail this, which is why the short book is net-negative as taken.
- **DI-spread short gate WIRED into the brief** (`analyse-brief.cjs` `sidShortCaution`): flags DI
  spread ≥ 20 (run-over veto) and 10–20 (weak-short caution), alongside the ADX-40–50 and
  MACD0-≥+0.25% flags. **3-bar spread change captured** (`di_spread_chg_3b` in merge_trades) — but
  the 3-bar change ALONE does not discriminate shorts (all bands ~−0.62); the spread LEVEL is the
  gate. `merge_trades.py` now dual-writes both repo copies (no manual cp).
- **Open:** fold the short-gate rules into STRATEGIES.md (criteria authority — not changed here); a
  level-conditional look at the spread change (narrowing TO a low level, per the TV-AI doc).

---

## 1c. Findings update — 15 September 2026

**BTW definition correction:** BTW is the name of the SID master ticker universe (the
99-ticker backtested list) — confirmed directly from `SID_Analysis_Synopsis_v2.pdf` /
`SID_Confluence_Report_v4.html`, both titled "BTW Universe Analysis." It is NOT "Buy The
Weakness" — that label appears in the LORP Continuity doc's Section 8 architecture notes and was stale/wrong there.
Fixed 15 September 2026 as part of migrating that doc into the repo (see below) — LORP
Continuity now lives at LORP_Project_Continuity.md, same convention as this doc; the old
Google Doc copy is archived with a banner pointing here.

**Three source documents filed into the repo** (previously only ever sent as chat
attachments, with no permanent home — filed today after that caused a real trust problem):
see `analysis/sid-btw-universe/README.md` for the full index and headline findings. Files:
`Backtesting_Sheet_300_SID.xlsx` (David's hand-logged 300-trade manual journal — the most
granular/highest-trust SID dataset in this repo), `SID_Analysis_Synopsis_v2.pdf` and
`SID_Confluence_Report_v4.html` (99-ticker / 2,932-signal automated BTW-universe backtest,
March 2026).

Headline findings from the automated backtest are consistent with what's already validated
above (ADX 20–25 danger zone, MACD0 as supplementary/non-gating quality check, regime filter
as primary gate). **Not yet done:** a line-by-line reconciliation of the 300-trade manual
journal against `data/trades/trades_all.csv` and against the automated BTW backtest — open
item, added to Section 5 below.

---

- **MACD0 display = RAW (MACD−Signal)** — as on the chart, LORP brief, and STRATEGIES.md. The
  (MACD−Signal)/price×100 normalisation is used ONLY inside the cross-ticker bucket analysis and the
  short-gate flags, never for display. SID brief MACD0 column corrected to raw (had shown %).
- **Brief is SID-universe-scoped:** the SID scan only evaluates SID SCREENER + SID BRIEF + BTW. A
  ticker armed on the chart but living only in another watchlist section (SBT SCANS, PULLBACK
  SCREENER, BRIEF OUTPUT…) is never scanned as a SID candidate — the chart arms on any symbol opened.
  To catch such setups in the SID brief, add them to a SID-universe section.
- **Weekly MACD Align + Weekly RSI Gate REMOVED from the SID indicator** (Trading Systems Pro
  v8.5.13, 2026-07-07). They were deprecated non-gating context (derived from the armed state,
  never gated any signal — confirmed: armed shorts fired with Weekly MACD Align = 0) that only
  cluttered the data-window export. Raw Weekly RSI value retained. There is NO weekly-alignment
  requirement anywhere in the SID pipeline (indicator, brief, or STRATEGIES.md).
- **Repo reorganised 8 Jul 2026:** Indicators content now under `Repository/{indicators,strategies,analysis,data}` (see repo README). SID analysis paths: `Repository/analysis/sid-adx-analysis/`, `Repository/analysis/sid-macd-analysis/`, data at `Repository/data/trades/trades_all.csv`. Open trades unified into one `Repository/data/open_trades.csv` (strategy column).

## 1d. Findings update — 24 September 2026: MACD cross quality (MACD Sep v1.3)

Tested whether a fresh MACD/signal cross can be judged at the close of the cross bar
instead of waiting for confirming candles (6,673 crosses, 44 journal tickers, 2018–2026 —
`analysis/macd-cross-quality/RESULTS.md`). Baseline: ~20% of crosses re-cross within 3 bars.
- **Cross-bar separation is the key factor:** >=0.22x normal cuts failure to ~10%; >=0.35x to ~8%.
- **Longs crossing below zero** (far side) fail least (6% with >=0.22x) and have the best 10-bar
  returns. Shorts crossing above zero fail less but return worse — info only, consistent with
  the existing wide-gap-short avoidance.
- Ticker whipsaw history: no useful effect (dropped). WaveTrend alignment (WT3D proxy): adds
  little once separation is known; treat "weak separation + WT not aligned" (~37% fail) as avoid.
- Filtering halves whipsaws but only modestly lifts returns — a timing aid, not a gate. Not yet
  validated against actual SID trade outcomes (open item).
- Implemented in **MACD Separation & Convergence v1.3** (Last cross grade, Cross depth, fast-expansion
  flag, quality-cross alerts, data-window exports).
- **Brief (24 Sep):** new "MACD Cross" column on SID and LORP tables — Supported (right side of
  signal, separation >=0.22x), Neutral (right side, weak), Unsupported (MACD against the trade).
  Uses v1.3's cross-bar value when on the layout, else v1.2's current separation.
- **Scan guard (24 Sep):** the 24 Sep SID scan ran 2.5h with every lower-pane study returning
  no values ("SID indicator not found"). Scan now aborts after 8 consecutive symbols missing
  the required study; morning-brief.sh reloads the SID tab and retries once.
- **US-close guard (25 Sep):** launchd still fires at 7:00 AM AEST, but from US standard time
  (Nov–Mar) that is exactly the 16:00 NY close. morning-brief.sh now waits until 16:25 New York
  time when started between 15:00 and 16:25 NY, so the final daily bar is settled. No-op in US summer.
  Separate cloud scheduled task 'Daily sector rotation report' runs 16:15 NY (6:15 AEST summer /
  7:15 winter, always before the brief): 5-day vs prior-month sector + sub-industry rotation with SID Trigger/Setup/Watch stages.
- **Clean-tab fix (26 Sep):** brief failed 26 Sep (REQUIRED STUDY MISSING) because the "SID Clean"
  tab reports the same /chart/XN1LuowU/ URL as the real SID layout and was picked first. src/connection.js
  now ignores any layout named "*Clean*" and picks the page that actually carries READY_REQUIRE_STUDY
  (SID Trading Signals / Lorentzian), preferring the pinned layout ID. SID-tab reload retry also uses it.
- **SID ready-wait (2 Oct):** brief of 2 Oct lost SID again (REQUIRED STUDY MISSING on the correct SID layout;
  reload-retry also failed) though the indicator computed fine minutes later. Likely the heavier layout since
  Pattern Finder v2.7. src/core/morning.js now re-reads study values every 2s for up to ~20s when the required
  study is missing before counting the symbol as missing. SID re-run the same afternoon from the morning watchlist.
- **Empty-screener warning (14 Oct):** brief of 14 Oct scanned only 228 symbols because SID Screener, LORP Screener
  and SBT Scans were empty at 07:00 (not refilled after the 13 Oct brief cleared them); TV SID ENTRY watchlist alerts
  dropped for the same reason. morning-brief.sh now checks those three sections after the watchlist sync and, if any
  are empty, logs a warning, adds "⚠ screeners empty" to the notification and puts a warning line at the top of the
  email. Notification LORP count fixed (pattern now matches "LORP — N LC entries").

## 2. SID = trend pullback continuation (confirmed)
Works when: clear underlying trend (SMA50/200 aligned) + temporary counter-move pushes RSI
to OB/OS + (**ideal, NOT required**) a visible **H&S / Inv H&S** structure — flat is
lower-quality, not an auto-skip + a clean bounce (RSI does NOT re-enter OS/OB) + MACD
histogram keeps converging post-entry.

---

## 3. SID entry/exit logic — HISTORICAL, v8.5.18 (current rules: section 0a; MACD-turn entry re-confirmed 29 Sep 2026, see 1g)
- **Long entry:** OS touch (RSI ≤ 30) within last **10 bars** · RSI < 50 · RSI rising ·
  **MACD line rising** (`macd_slope_bars`=1; note: SID uses MACD-line *slope*, NOT MACD-vs-
  Signal like LORP) · valid SL · flat · >5 bars since last exit.
- **Short entry:** OB touch (RSI ≥ 70) within 10 bars · RSI > 50 · RSI falling · MACD line
  falling · valid SL · flat · >5 bars since exit.
- **SL (ADOPTED baseline — not varied):** the SID strategy stop — `floor(lowest_low)`
  (long) / `ceil(highest_high)` (short) from the setup swing — adjusted at David's
  discretion at the time. The SL1/SL2 variants were evaluated and NOT adopted; no reason
  to vary the baseline.
- **Exit:** RSI crosses 50 (long: crossover; short: crossunder), >3 bars after entry.
- **MACD vs Signal (MACD0):** a SUPPLEMENTARY check used both before entry and during/after
  the trade — but NOT the primary driver once the entry signal has fired (the SID entry signal
  + RSI-50 exit remain primary). Distinct from the entry trigger above, which uses MACD-line slope.
- **Weekly RSI:** (superseded 12/16 Oct — now a hard direction gate on completed weeks, see 1p) raw value, for a manual visual direction check only. (The computed **Weekly
  RSI Gate** & **Weekly MACD Align** were REMOVED — proved unreliable in coding.)
- **Gap/ATR Ratio** (data-window): `(close−swing_low or swing_high−close)/close ÷ ATR%`,
  10-bar swing as SL proxy. **Indicator comment confirms ">=2.0 ideal."** ✅ matches canonical.
- Data-window outputs: SID Armed Long/Short, **ADX + DI+/DI-** (Aroon dropped in favour of
  ADX+DI), ATR%, Gap/ATR Ratio, Weekly RSI (raw), SMA200. REMOVED: Weekly RSI Gate, Weekly
  MACD Align, Aroon Osc.

---

## 4. Findings register (rewritten 1 Dec 2026)
**Rule for this section:** only findings re-tested on the corrected engine (v10.5.25+ outcomes) may be quoted as
rules or used in the brief. Anything older is listed as superseded / not re-tested and must not be quoted as a rule.

**Confirmed on the corrected engine (in the brief):**
- Gap/ATR (anchored SID stop): long ⭐ 1.0–2.0; caution long ≥ 3.0 / short > 3.0. No caution for low Gap/ATR (old < 1.5 dropped).
- Long "rough ride": sellers lead the DI by ≥ 20 → 55% vs 67% WR, more stops. Heads-up, not a skip.
- Short buyer DI ≥ 20 → more stops / lower completion. Short ADX falling at entry → supportive tick.
- Long unusual stretch below BB mid (own 500 bars, ≥ P80) → caution in calm markets (STRETCH_RESULTS.md).
- After-hours move toward the target leaving < 0.5 ATR to the BB mid or stop ≥ 3× the room → caution (8 Dec 2026; arithmetic).
- Long far below SMA50 (own 500 bars, ≥ P90) → 56% vs 68% WR, 41% vs 26% stopped, average not worse
  (analysis/sid-sma50-stockwr, 1 Dec 2026). Caution only.

**Rules adopted by David:**
- ATR% ≥ 5 → HALF position size (8 Dec 2026). Sizing only, status unchanged. Basis: corrected engine win rate unchanged but
  average loss ~4× larger (−12.5% vs −2.7% longs; shorts PF 0.89); live trades Sep–Dec 1 of 6 won. Brief: "½ SIZE" flag + callout.

**Tested on the corrected engine — NOT a warning:**
- MAE/MFE (9 Dec 2026): tighter stop and breakeven-after-+1-ATR both worse; RSI-50 exit captures ~85% of the best point.
- Nadaraya-Watson Envelope (LuxAlgo, endpoint/non-repainting mode, h 8, mult 3) signals vs SID (9 Dec 2026, trading-indicators
  `analysis/sid-nwe/RESULTS.md`; 2,819 trades with enough history). Longs with an NWE buy (close crosses under the lower band)
  within 3 bars: 74% WR vs 65% (n 140; WR higher in all three periods) but PF mixed (2020+ 1.35 vs 1.66); at 5/10/20 bars no
  difference. Shorts: nothing at any window. No NWE signal ever fires on the SID signal bar itself. Not a warning — context only.
  The script's default repainting mode redraws past arrows, so only endpoint mode can be used live.
  Entering at the NWE triangle itself (David asked): every triangle as an entry, RSI-50/20-bar exit, 2 ATR stop → longs
  PF 1.34 (2020+ 1.08), shorts 0.96. The PF 7+ seen when SID follows within 3 bars is hindsight (you can't know SID will
  fire at the triangle); triangles SID did not follow: longs PF 1.13, shorts 0.87. Not adopted.
  David's NWE rule (after the triangle, first candle within 10 bars that closes back inside the band AND is engulfing;
  enter at its close; RSI-50/20-bar exit, 2 ATR stop): longs 419 trades, 74% WR, PF 1.83, holds in all periods (2020+ 1.59);
  engulfing alone 444 / 75% / PF 2.11; shorts PF 1.09 (no edge). SID longs with such an entry within ±5 bars: 146, 71% WR,
  PF 2.04 vs 65% / 1.57 for the rest. Candidate only (awaiting David): possible SID long context flag / separate long setup.
  Rerun with David's SID-style stop (below the lowest low between triangle and engulfing entry, on close): longs 419, 70% WR,
  PF 1.90, median risk 3.7%, 24% stopped; 2013-19 PF 1.72, 2020+ 1.78. Shorts PF 1.16 (2013-19 0.97). Early warning for SID is
  weak: a SID long follows only 33% of NWE entries (median 1 bar later, often the same bar) and only 11% of SID longs are
  preceded (those: PF 2.06 vs 1.58). Best seen as a separate long setup candidate, not a SID early warning.
  DECISION (David, 9 Dec 2026): keep the NWE on the chart and watch it forward; no brief change, no rule adopted.
- RVOL: SID longs with RVOL < 0.8 did *better* (PF 2.06 vs 1.27); shorts < 0.8 worse (context only). Not a SID filter.
- ATR% (analysis/sid-atr-pct, 1 Dec 2026) — see adopted half-size rule above: win rate flat across bands (61–65% longs); ATR% ≥ 5 longs had higher average
  returns but ~4× larger average losses in % (−12.5% vs −2.7%). Position-sizing arithmetic only — size by stop distance.
- Stock's own previous SID long win rate (analysis/sid-sma50-stockwr, 1 Dec 2026): does not predict the next trade
  (rank corr +0.04; < 60% vs rest CI spans zero). SID Stretch v1.5 shows it as descriptive history only.
- Sector rotation direction (Supported/Opposed): no reliable expectancy effect (21 Nov) — display context only.
- Video "top indicators" (Donchian, EMA 9/21, NW kernel, EMA 200) as SID filters or exits (4 Dec 2026, trading-indicators
  `analysis/sid-indicator-funnel/RESULTS.md`; 3,303 trades, engine replication 100%). Filters: EMA 9/21 and the kernel are
  never/almost never with a SID trade at the signal (SID is counter-trend by design) — no use as filters. Longs already
  above EMA 200 (−0.08% vs +0.96%, p 0.04) or above the Donchian 20 mid (−0.63% vs +0.87%, p 0.05) averaged worse, WR higher;
  borderline after 8 tests — not a warning. Shorts: nothing. Exits: RSI 50 stays. With the 20-bar time stop no alternative
  beats it significantly; with no time stop, longs held to MACD0 / EMA 9/21 cross add ~+2% / +1.7% per trade (CI clear of
  zero) but hold ~4× longer, win 45% vs 64%, earn less per bar and win on only ~29% of trades — that turns SID into a trend
  trade riding bull-market drift (same finding as the LORP funnel test). Shorts: every alternative exit is worse. Not adopted.
  First pass on the older trades_all.csv (public repo `analysis/indicator-funnel/SID_REPORT.md`) agrees.
- SMA crossing frequency (SID Stretch "X / yr", SMA20/50/200, 500 bars before the signal) vs outcome (4 Dec 2026,
  trading-indicators `analysis/sid-sma-crossings/RESULTS.md`; 3,129 trades). No effect: win rate, RSI-50-exit rate and
  stop rate flat across low/mid/high crossers for every average, rank correlation ~0, all p > 0.05. Only hint: longs on
  tickers that cross the SMA200 often averaged +1.19% vs +0.35% (p 0.08, WR equal). X / yr stays descriptive only.
- Room to the BB mid + momentum vs reaching RSI 50 (4 Dec 2026, trading-indicators `analysis/sid-rsi50-timing/RESULTS.md`;
  3,399 trades). Room (ATR to SMA20 at the signal) is what matters. Longs reach RSI 50 within 20 bars 81–94% of the time up
  to 2 ATR (median 5–8 bars; actual RSI-50 exit 63–77%), then 73% / 11 bars at 2–2.5, 60% / 12 at 2.5–3, 52% / 14 at 3+
  (actual RSI-50 exit 56% / 43% / 33%). Shorts fade sooner: 81% up to 0.5 ATR, 73% at 1–1.5, 65% at 1.5–2, 52% at 2.5–3.
  Momentum (MACD-line change on the signal bar) adds nothing once room is known — fast turns just happen closer to the mid.
  Rule of thumb (longs, reached trades): bars ≈ 4 + 1.7 × ATR room + 0.2 × RSI points to 50; R² 0.12, so a guide only
  (middle half of trades spans ~8 bars). Supports the existing >2 ATR "Stretched" caution. Context, not a rule change.
- **Built 5 Dec 2026 (David approved):** brief SID table 1 now has "To BB mid" (ATR, ⚠️ > 2) and "RSI 50 reach" (pooled
  reach % · median bars) next to Status, plus a "📏 FAR FROM THE BB MID" callout (sid-triage 1.11 `rsi50Reach`). "Room" in
  table 1 renamed "Hurdle room" (ATR to the first MA hurdle beyond the mid). LORP ATR% column was blank — the ATR SL study is
  no longer on the LORP layout — now Wilder ATR14 from the captured bars. **SID Stretch v1.6** (trading-indicators
  `testing/indicators/`, compile clean): above the mid the second line no longer quotes the SID LONG win rate (ADP 5 Dec
  showed "73% WR" while above the mid); new row with the same RSI-50 reach guide for today's room; Data Window keys RSI50
  Reach % / Median Bars / Exit %. v1.6 table too large on the chart (David) → **SID Stretch v1.7** same day: compact
  6-row table, tiny text (Text size input), side + RSI-50 guide merged into one line. Pending David: replace v1.5/v1.6 with v1.7.
- Industry rotation state vs SID outcomes (5 Dec 2026, trading-indicators `analysis/sid-industry-rotation/RESULTS.md`;
  3,165 corrected-engine trades). State = industry ETF ÷ SPY ratio vs its 50-day average and vs 20 bars ago → Leading /
  Weakening / Lagging / Improving. Mostly no effect. One holding result: longs in a **Weakening** group (strong group pulling
  back) 74% WR / +2.30% vs 64% / +0.70% all longs (n69, p 0.04, same 2018+). Shorts in **Lagging** groups NOT better
  (−0.44%, p 0.11) — the live 7-of-9 short result is not confirmed by 20 years. Old 3-day Sector Support is backwards for
  longs: Supported +0.39% vs not +1.27% (p 0.03) — matches the live review (all 7 Supported longs lost). Caveat: test
  universe is 42 mostly large-cap/defensive names + ETFs.
  **Wider rerun same day** (`RESULTS_WIDE.md`; SID port + this-week weekly gate, 101 tickers, 8,393 trades): longs in groups
  ABOVE their relative 50-day (Leading 68% / +1.35%, Weakening 69% / +1.30%) beat groups below (Lagging 58% / +0.34%,
  38% vs 24–27% stopped; p < 0.01; same 2018+; sector level the same or stronger). Lagging = two-thirds of SID longs.
  Shorts: no reliable state effect (Weakening 56% / +0.17%, p 0.06). Old 3-day Support backwards for longs again
  (+0.34% vs +1.03%, p 0.01). Proposed brief: replace 3-day Support with the state; longs ✓ Leading/Weakening, ⚠️ Lagging
  (caution, not a skip); shorts context only. **Built 5 Dec 2026 (David approved):** `scripts/industry-rs.py` (run by
  morning-brief.sh → brief-DATE-industry-rs.json, non-fatal) + `industry-etf-map.json` (TradingView industry → ETF, else
  SPDR sector). SID table 3 "Support" → "Industry vs SPY" (e.g. "⚠️ Lagging ↓ (KRE)"), why-lines say "industry <state>",
  sort order uses the long rating. LORP table 3 shows the state as context only (not validated for LORP).
- Tramline slope strength (5 Dec 2026, trading-indicators `analysis/sid-tramlines/slope_strength.py`, 99 US large caps,
  315k bars): top 20% of 10-bar slopes = ≥ 0.65%/bar up, ≥ 0.70%/bar down; volatility-adjusted ≥ 0.30 ATR/bar both ways
  (about half of those bars have ADX ≥ 25). Slope does NOT predict the next 10 bars (56–57% up / 41–45% down in every band).
  Descriptive only — use ATR/bar rather than %/bar (1%/bar is ordinary on a 3% ATR stock).

- Two-candle entry rule (6 Dec 2026, trading-indicators `analysis/sid-two-candle/RESULTS.md`; corrected engine, 3,399 trades).
  Two green before a long: 67% vs 61% WR, 28% vs 35% stopped, but PF 1.25 vs 1.45 (lower in every period). Two red before a
  short: 53% vs 50% WR, 40% vs 46% stopped, PF 0.89 vs 0.94 (better only 2023+). Waiting for the second candle costs ~0.7 pts
  per long / ~0.3 per short on the same trades and skips ~30% of signals. The candle AFTER the signal matters most (long next
  green 74% / PF 2.63 vs not 54% / 0.75; short next red 62% / 1.48 vs not 42% / 0.59) but exiting on an adverse next candle
  is worse than holding — warning sign only. Live-trade check kept private (same file). Not adopted as a filter.

- Wording (6 Dec 2026, David): the brief's **Market:** line now says **steady / unsettled** (steady = SPY above 200-day OR
  VIX < 20; drives the long unusual-stretch caution) instead of calm / stressed. **Stress** is kept only for the SID regime
  line (VIX ≥ 30 or SPY ≥ 10% below its 52-week high; regime = calm / middle / STRESS). Labels only — no logic change.

- **Hurdles = only levels between price and the BB mid (6 Dec 2026, David; sid-triage 1.12).** A level beyond the mid is
  not a hurdle — the mid is the target. Brief SID table 1 "First hurdle / Hurdle room" → "In the way / Room to it":
  nearest SMA50 / SMA200 / CAP zone before the mid, "—" = clear. If price is already through the mid, levels ahead still
  count. Context only (barrier tests: MAs no better than a random line). 5 Dec VRDN/CHTR now read "—" (SMA50 was beyond
  the mid). SMA10 not added — untested as a barrier; it sits between price and the mid on nearly every entry.

- **STB sector / industry definitions + Sector 5D column (6 Dec 2026, David).** `scripts/stb-sectors.py` (run by
  morning-brief.sh; public STB equity pages, cache `data/stb-sector-map.json`, refreshed after 120 days; STB rate-limits
  hard, so ≤ 40 new tickers per run at 8 s each, the rest fall back to the TradingView classification). STB industry →
  ETF via `stb-industry-etf-map.json` (e.g. VRDN Healthcare / Biotechnology → XBI; TradingView had Pharmaceuticals:
  Major → XPH). Section 3 (SID and LORP): "Sector / Industry" (STB names) + new "Sector 5D" = the sector ETF's status
  and 5-day RS from the latest sector rotation report — display only. STB industry pages need a login, so no STB rank yet.
- **SMA10 is not a barrier (6 Dec 2026, trading-indicators `analysis/sid-sma10-barrier/RESULTS.md`).** Between price and
  the mid on 63% of entries (~0.4 ATR away); broken more easily than a shifted placebo (longs −4.5 ±4.5, shorts −6.9 ±3.5
  pts); price closes through it on 96–98% of trades. Stepping stone, not a hurdle — not added to "In the way".

**Superseded / not re-tested — do not quote as rules:**
- Old pre-entry danger flags (F1 Gap/ATR < 1.5, F2 ADX 20–25, F3 MACD0 norm, F4 RVOL < 0.75) — older engine.
- "ATR% < 2% tight-SL trap; > 3% reduce size" — older engine; superseded by the ATR% test above.
- "SL distance < 2% hit > 70%" — older engine, not re-tested.
- Sector list ("favour Financials… avoid Energy…"): from the Mar 2026 99-ticker report, post-2020, ticker-averaged.
  Energy = 4 tickers (long 44.2% / short 42.5% WR). Earlier copies here wrongly made it a general "avoid" and listed
  Communication (viable for shorts in the source). The corrected trade sets contain no Energy stocks, so it cannot be
  re-tested yet. Not a rule.

- **Direction:** longs primary (~55% post-2020, PF ~2); shorts weaker (~47%) — bear regime,
  viable sectors, ADX>25, smaller size.
- **Exit:** RSI re-entry into OS/OB marks a troubled trade (10% vs 70% WR — observational), but a 21 Nov 2026
  counterfactual A/B showed an AUTOMATIC exit there does not improve results (longs slightly worse, shorts neutral).
  Not one of Sid's rules. From v8.5.25 / v10.5.25 it is a WARNING ONLY; David decides the exit manually.

---

> **2 Oct 2026:** the pattern, SMC and student-journal analyses (sections 1e–1k) live in the private
> **trading-indicators** repo (`~/Trading Indicators/analysis/`), not here — this repo is public.

## 1e. SID Pattern Finder — 28 September 2026 (v1.0 → v2.0 same day)

Stand-alone overlay `SID_Pattern_Finder_v2.5.pine` (in the `~/Trading Indicators` repo) for directional context before a SID entry:
Head & Shoulders, Inverse H&S, Double Top, Double Bottom.
- **v1.0 rejected on first look (ANF):** fixed 4-bar pivots picked up tiny wiggles as shoulders; no
  neckline-slope limit (an "H&S" was drawn with a steeply rising neckline); breakout labels sat far from
  their pattern; failed patterns cluttered the chart.
- **v2.0 rules:** a swing only counts once price reverses >= 1.5 ATR from it. H&S needs shoulders
  within 1 ATR of each other, head >= 0.5 ATR beyond the higher shoulder, the two neckline points within
  1 ATR (no steep necklines), shoulder timing no more than 2.5x lopsided, and a prior trend into the
  pattern (the swing before the left shoulder sits beyond the neckline). Doubles: tops/bottoms within
  0.75 ATR, middle swing >= 2 ATR deep, >= 8 bars apart, prior trend required. Max width 60 bars; no
  overlapping patterns in the same direction. Confirmed = close through neckline within 15 bars.
- **v2.0 display:** shaded shape between the swings and the neckline, LS/RS markers, name tag on the
  head/top ("forming" until broken), triangle on the break bar, labelled target. Failed / never-broken
  patterns hidden by default. Data Window "Pattern Bias": +2/+1/-1/-2.
- Offline check of the v2 rules on ANF (Feb–Sep 2026): Double Bottom 23 Jun/8 Jul confirmed 15 Jul
  (target 102.7); Double Top 26 Aug/9 Sep confirmed 15 Sep (target 117.1); one Jun double top failed
  (hidden). The false April H&S from v1 no longer appears.
- **v2.1:** a new pattern may no longer reuse the final swing of the previous same-direction pattern (GLD Jun–Jul showed two chained double bottoms sharing the 17 Jul low, each with its own target).
- **v2.2:** GLD Aug 2026 H&S (LS 12 Aug 407.4 / head 24 Aug 429.4 / RS 3 Sep 413.5, neckline ~397)
  was missed because the left-shoulder pullback was only ~1.25 ATR. Default swing size now 1.25 ATR;
  double tops/bottoms may span minor swings (kept ANF's Jul double bottom at the smaller swing size);
  trend-into-pattern now = price beyond the neckline somewhere in the 20 bars before the pattern.
  Offline check: GLD H&S confirmed 14 Sep (target 363.2) + Jul double bottom; ANF unchanged.
- **v2.3:** EMBJ Aug 2026 double top (79.76 on 10 Aug / 79.53 on 19 Aug, neckline 71.12) was missed because
  the tops were 7 bars apart (min was 8) — now 5. Note the neckline was never closed below (lowest close
  71.56), so it shows as "formed, no break"; such patterns are now shown in grey by default (failed ones
  stay hidden).
- **v2.4:** EMBJ showed a Double Top AND a Double Bottom built from the same swings (79.76 / 71.12 / 79.53
  then 71.12 / 79.53 / 71.29) — really one 71–80 range. A pattern sharing 2+ swings with one already
  shown is now held back and only replaces it if its own neckline breaks (keeps GLD's confirmed Jul
  double bottom, which overlapped a failed double top). Offline: EMBJ shows only the double top.
- **v2.6 (29 Sep):** SYK double top (352.49 / 317.62 / 349.77, broke 1 Sep, target 282.74) hit its target
  on 8 Sep but the panel still read "confirmed 18 bars ago". Patterns now switch to "target reached"
  once price touches the target: bias drops to 0, and the target line stays on the chart as a level
  (60 bars by default). File: `SID_Pattern_Finder_v2.6.pine` in the trading-indicators repo.
- **v2.7 (1 Oct):** AMPH panel showed a June double bottom as "target reached 19 bars ago" in October (hit came
  49 bars after the break) — misleading. A target now only counts if hit within 20 bars of the break;
  reached level kept 20 bars (was 60); target labels name their pattern (SECZ showed an orphaned target).
- Status: David to test against past SID entries.

## 1f. Pattern study — targets, pattern context, entry candles (28 September 2026)

Tested against 2,373 SID trades (`trading-indicators: analysis/pattern-targets/RESULTS.md`; Pattern Finder v2.5 rules
replayed without hindsight; masterclass entry candles per Caginalp & Laurent 1998).
- **Measured-move target exits don't apply to SID as traded:** 1 of 2,316 trades touched an aligned
  pattern's 50%/75% target before exit, none the 100% target. SID enters after price has fallen back
  through the neckline, so targets sit far beyond a 2–4 week bounce.
- **Exit on an opposing pattern confirming mid-trade:** no help (those trades were already -8% avg).
- **Recently confirmed pattern against the trade at entry:** lower averages (longs +0.56 vs +1.35,
  shorts -1.40 vs -0.38) but not statistically reliable and absent in 2013–19 — context only, not a rule.
- **Entry candles (TIU/TOU/3WS/MS and bear equivalents):** no edge on either side.
- Decision pending David: keep Pattern Finder as a discretionary aid; no rule changes on this evidence.

## 1g. Entry trigger reverted to MACD TURN — 29 September 2026
- **Decision (David):** SID entry goes back to the original **MACD turn** — MACD line turning in
  the same direction as RSI (`macd_slope_bars`=1) — replacing the MACD/signal **crossover-in-window**
  trigger used since v10.5.12 / v8.5.16 (25 Aug 2026). Reason: the cross was the cleaner signal but
  got him into trades too late.
- **Entry judgement aid:** MACD Separation & Convergence **v1.3** (see 1d) read alongside the turn to
  decide whether to take it — discretionary, not coded as a gate.
- **Code:** SID Strategy **v10.5.18** + SID Trading Signals Pro **v8.5.18**. Only change is the
  "Require MACD Crossover" input default true → false in both; crossover logic (incl. the v10.5.13 /
  v8.5.17 still-on-confirming-side fix) kept as a one-click option. Both must match. Not backtested yet.

## 1g. SMC order-block study — BigBeluga SMC vs SID trades (29 September 2026)

Python port of BigBeluga "Smart Money Concepts [1.0.0]" (defaults), replayed without hindsight and
checked against the SYK chart; 2,317 SID trades (`trading-indicators: analysis/smc-orderblocks/RESULTS.md`).
- **Bull order block under a SID long does not help** — 67% WR / -0.17% avg vs 72% / +1.32% (bigger
  losses, same median); consistent across eras, t = -2.0. Don't treat it as extra confidence.
- **Shorts with a bull order block within 1 ATR below did better, with much smaller losses** (+0.55% vs
  -0.60%, t = +2.4, all eras). Independent of the DI-spread gate: within DI spread >= 10, +0.61% (n 61)
  vs -0.87%. Candidate to watch, not a rule.
- SMC structure trend and liquidity sweeps: no reliable edge. Indicator's buy/sell "activity" bars are
  cosmetic (fixed 2:1 cycle), OB volume % = one candle's share among shown blocks.

## 1h. Trading the patterns directly (2 October 2026)

`trading-indicators: analysis/pattern-targets/PATTERN_TRADES.md`. Breakout (neckline) entries: no edge for double tops/bottoms
or H&S after a same-stock placebo control. **Early double-bottom longs** (enter when the second bottom is
confirmed, stop under the lower bottom, 75% measured-move target, 30-bar time stop): +1.12%/trade,
42% WR, +0.19R over placebo (t 4.2), consistent 2013–26, weak 2005–12. Candidate for a scan — David to
choose route (morning-brief Python scan vs TradingView Pine Screener).
Re-run on 101 tickers (BTW + journal symbols): early double bottoms +0.16R over placebo (t 5.2, n 4,774,
+1.34%/trade, 42% WR) — confirmed; breakout entries still no edge. David prefers using patterns as a
watchlist (not necessarily an immediate trade).

## 1i. SID x patterns watchlist test + SID Python port (2 October 2026)

`trading-indicators: analysis/pattern-targets/SID_PATTERN_WATCHLIST.md`. **SID v10.5.18 ported to Python** (`sid.py`): 8,642
generated trades on 101 tickers 2004–26; 98% of the 2,552 recorded trades in trades_all.csv matched
(same direction, ±3 days) — usable for future SID research on any universe.
- SID longs while a double bottom is forming (watchlist idea): +0.08% vs +0.89% with no pattern, n 73 —
  no benefit; the two signals rarely coincide.
- Recently confirmed pattern at SID entry hurts in both directions (longs +0.28% vs +0.89%, shorts
  -2.16% vs -0.44%). Best SID trades: no pattern showing.
- Early double bottoms remain a stand-alone setup (1h), not a SID filter. David may add student journals
  for extra validation.

## 1j. Student journals (Richard, Leen, Cathie, D-Soh) — 2 October 2026

`trading-indicators: analysis/student-journals/RESULTS.md`. 747 trades (688 priced). Only 50% match the SID port (vs 98% for
David's automated trades) — manual, discretionary back-tests. Hand-labelled aligned patterns did better
(longs +4.43% vs +3.29%, shorts +3.24% vs +2.33%, t ≈ 1.7–1.9), but an objective no-hindsight
"entry at a second bottom/top" test shows no benefit in their trades or in 8,642 generated SID trades;
only 21% of labelled patterns pass it. Likely hindsight in labelling. Student back-test results
(~80% WR, ~+3%) far exceed mechanical SID — treat manual back-tests with caution.

## 1k. Target exhaustion (2 October 2026)

`trading-indicators: analysis/pattern-targets/EXHAUSTION.md`. David's observation confirmed on timing: a third of SID trades
fire within 15 bars of an opposing pattern reaching its measured-move target. But those trades do no
better (longs +0.49% vs +0.84%, shorts -0.79% vs -0.42%; students the same). Neckline breaks show no
drift-adjusted follow-through at 10–60 bars. Look-ahead fix in patterns.py (breakout bar recorded);
breakout-entry edges now ≈ 0; early double bottom still +0.17R (t 5.4).
Re-run with MACD crossover entry (Pine option, ±5 bars of RSI touch): 2,988 trades, longs 68% / +0.55%,
shorts 58% / -0.11% — crossover lifts win rate and shorts vs slope mode. Patterns/exhaustion still no help.
Only 9% of trades_all.csv match this crossover rule — David's crossover definition to be confirmed.

## 1l. SID brief rebuilt as triage & review — 7 October 2026
Spec: `SID_DAILY_BRIEF_REQUIREMENTS.md` (David with Sid & ChatGPT). Problem: OS alert "feast" (16–44/day)
— too many to review. SID section of `analyse-brief.cjs` now answers (1) is there a credible price path
to the RSI-50 objective, then (2) do momentum/participation/context support taking it now.
- **Code:** logic in `scripts/sid-triage.cjs` (pure functions, all thresholds in `CFG`, printed in the
  brief footer); glue `buildSidTriage()` in `analyse-brief.cjs`; tests `tests/sid-triage.test.cjs`
  (long/short × below/inside/above CAP, missing data, MACD, DI, events — `node --test`).
- **Statuses (workload aid, not grades):** Review now · Conditional (≤1 named open condition; data gaps
  cap at Conditional) · Learning only (earnings ≤5 trading days, after-hours move ≥1 ATR, missed entry)
  · Exclude today (inside opposing CAP zone, hurdle <0.25 ATR, MACD opposed unless converging *fast*,
  2+ open conditions, fund/trust) · Data incomplete. Every alert stays in the table or appendix.
- **Path:** first hurdle = nearest direction-ahead level among BB mid (RSI-50 proxy), SMA50, SMA200,
  opposing CAP zone edge; levels within 0.5 ATR cluster. Open/Cleared ≥1 ATR room, Hurdle near <1 ATR.
- **DI:** only the four tags (DI Control/Shift – Buyers/Sellers); control alone never rejects.
  **MACD:** Aligned/Opposed · converging/expanding/stable/fresh cross · fast/slow (MACD Sep v1.4
  Closing Speed ≥0.15) · chop (≥2 side flips in 6 daily snapshots). No SPEED/SEP wording.
- **History** (3-bar DI/MA, prior-day MACD, earlier alerts) comes from prior saved SID scan files — no
  extra scans. Earnings date + after-hours move from ONE batched TV scanner call (same endpoint as sectors).
- **Scan fix:** CAP Tools v1.7 zone exports were missing from every SID scan 2–6 Oct (on chart, not read
  in time). `src/core/morning.js` now soft-waits ≤3 s for studies in `READY_SOFT_STUDIES` (set to
  "CAP Tools Supplement" for the SID scan in `morning-brief.sh`); stops waiting after 12 consecutive misses.
- **Not available in the SID Data Window → n/a:** pivots (Pivot points standard exports nothing),
  pattern targets (Pattern Finder exports Pattern Bias only), Weekly MACD, sector structure/turn.
  Sector result relabelled "Rotation supportive/opposed/neutral". WT3D/OBV-MACD excluded by design.
- **Audit:** `brief-YYYY-MM-DD-sid-audit.json` (briefs dir) per alert — raw inputs, derived states,
  status, reason codes. `scripts/sid-outcomes.cjs` (run by morning-brief.sh after the tables) fills
  RSI50/BB-mid/SMA reached + bars, MFE/MAE (ATR), CAP touch; expiry 15 bars.
- **Known tension to test with outcomes:** 1b found MACD0 does NOT gate SID longs; the new spec treats
  an opposing MACD as a practical exclusion for live review. Implemented per spec (fast-converging
  carve-out), audit records will show whether excluded MACD-opposed longs actually worked.
- 7 Oct morning SID scan failed (SID layout XN1LuowU not open at 7am); re-run manually same morning.
- **Follow-ups same day (David):** (a) SMA50/SMA200 now read from Moving Average Ribbon MA #2/#4
  (his chart reference), not SID Strategy. (b) Review list = TradingView alert-fire log ∪ scan entries:
  `scripts/sid-alert-log.mjs` saves `brief-DATE-sid-alerts.json` ("SID ENTRY" fires for the latest bar)
  after the SID scan; rows tagged A+S / A (alert only) / S (scan only). 6 Oct bar: 35 alerts vs 34 scan
  entries (AIR, FTSM alert-only; GOVI scan-only). (c) **Wrong-instrument bug:** bare watchlist tickers
  resolved to foreign listings (AIR→EURONEXT Airbus, NHC→ASX, SU→EURONEXT, ~25 symbols). Fixed:
  `sync-watchlist.cjs` writes `watchlist_qualified` (bare→EXCHANGE:TICKER) to rules.json and
  `morning.js` loads the qualified symbol (affects LORP scan too — correct instruments). Mismatched
  rows are flagged Data incomplete (INSTRUMENT_MISMATCH). (d) Review table split into two narrow tables.
- **Spec rev. 2 (7 Oct, David):** MACD state now read from **MACD Separation & Convergence v1.5** exports
  `MACD Gap State` (−1 closing / 0 stable / 1 expanding) and `MACD Fast Slow State` (1 fast / 0 slow);
  saved-scan history is only a fallback, and a missing earlier scan never makes a row Data incomplete
  (opposed MACD with unknown state = Conditional + data gap). Equity ETFs are now reviewed (TradingView
  files every ETF as sector "Miscellaneous"); bond/cash ETFs → Exclude (BOND_CASH_ETF); closed-end
  funds/trusts stay excluded. Sector ETFs (XL*) use their own rotation vs SPY. Conditionals sort with the
  fewest data gaps first. David filtered the ETF screener sections to equity ETFs only.
- **Sector & events table (7 Oct pm):** review list now has a third table — Sector name, SPDR ETF and
  Sector Support (🟢 Supported / ⚪ Neutral / 🔴 Unsupported = 3-day sector-vs-SPY rotation in the trade
  direction), plus Event and Src. Fixed: history lookups broke when review rows became exchange-qualified
  (NYSE:NKE) — saved scans are keyed by bare ticker, so DI shift/MA arrows had all gone n/a.

## 1m. Rotation header at the top of the brief — 8 October 2026
- The cloud scheduled task "Daily sector rotation report" (16:15 NY) now also writes a JSON sidecar
  `sector_rotation_<date>.json` (fixed schema) next to the .md in `~/Downloads/Briefs/`.
- New `scripts/rotation-header.cjs` reads the newest sidecar and prints a 7-line ROTATION header: SPY 5D vs
  prior month and groups beating SPY · SID triggers · SID setups (+ watch) · money in (flags inflows still
  below both 50/200-day) · money out (heavy volume) · overbought (+ near) · path to the full report.
- `morning-brief.sh` prepends it to the brief right after `analyse-brief.cjs`, so it is at the top of the
  saved brief, the Downloads/Briefs copy and the email body. Missing JSON → "no report found" line; older
  than 4 days → STALE flag; never fails the run. Sector-level context only — not a SID entry signal.

## 1n. SID Tramlines overlay — 9 October 2026
- New stand-alone overlay `SID_Tramlines_v1.0.pine` (trading-indicators repo, `indicators/`): auto-drawn trend
  channel over the last 10 candles (lookback adjustable) — no manual trendlines. Midline = linear regression of
  closes; rails parallel, fitted to the window's extreme wicks (alt modes: Closes, StdDev). Redrawn every bar.
- Label shows direction (UP/DOWN/FLAT, flat = |slope| < 0.05%/bar) and price position in the channel (0–100%).
- BB use: triangle markers + alerts when price tags a tramline rail AND the same-side BB (set BB length/mult to
  match the chart's BB). Data window exposes slope, state, position, rails for future brief use.
- Status: on trial — visual aid only, not a SID gate. Assess after a few weeks of use.
- v1.1 (same day): v1.0 could never show a breakout (rails included the current bar and moved to contain it).
  Channel now fitted to the 10 completed bars and projected one bar forward. Added: "BO" breakout markers +
  alerts (optional ATR buffer), BB-midline cross diamonds + alerts, label shows distance to BB mid in ATR.
  v1.0 kept for history.
- v1.2 (same day, current): plainer names for the two ATR settings ("Touch: how close to rail", "Breakout: how
  far past rail"); data-window values (incl. Tram position %) hidden from the price pane — they were drawing a
  jagged line on the chart. Use `SID_Tramlines_v1.2.pine`.
- **v1.3 (19 Oct 2026):** draws the tramlines as they stood at each **past SID entry** (fitted to the N bars
  before the entry, projected forward) with a small label: slope %/bar and position in channel. Link the two
  new "Past SID entries" inputs to SID Trading Signals Pro's Long / Short Entry Signal outputs (corrected 19 Oct); keeps the last 25 by default.
  Unlinked = identical to v1.2. Not yet compiled in TradingView. Use `SID_Tramlines_v1.3.pine`.
  Offered next: a test of channel slope / position at entry vs SID outcome on the trade list.
- **Tramlines study (26 Oct 2026)** — `analysis/sid-tramlines/` in trading-indicators, 2,547 trades. Slope is
  uninformative (98% of longs enter on a falling 10-bar channel, 98% of shorts on a rising one); the flat-base
  "FDL" picture occurs once each side. Longs: no position effect. **Shorts candidate:** entries still inside the
  rising channel 69.4% WR / +0.32% (n=307) vs at/through the lower rail 60.9% / −0.91% (n=1,176); holds in both
  eras and both Gap/ATR groups. A "BO" down at a short entry is not confirmation. Candidate only — confirm on new
  trades before any rule.
  Follow-up: 99% of SID entries already sit on the target side of the BB mid (median 1.6–1.7 ATR room), so a
  BB-mid-side tag carries no information; a "flat tramline" tag would fire on ~1% of entries. Longs > ~2.1 ATR
  from the BB mid: 67% WR vs 73–79% (weak candidate). Shorts inside-channel effect holds at any BB room.

- **v1.4 (27 Oct 2026):** David saw only older entry channels on the morning's SID names (TJX, CL, WMG, KO, MO).
  Cause: v1.3 drew past entries only on `barstate.isconfirmed` bars, and the last daily bar on a reloaded chart is
  not confirmed until the next session opens — the same issue as SID v8.5.21/22 — so the newest entry never drew.
  v1.4 uses the v8.5.22 closed-bar test, links to SID's Scan Long/Short Entry, and draws the latest-bar entry in
  white labelled "NEW". Live channel colour is unchanged: it shows slope (teal up / red down / grey flat), not a
  signal — a fresh SID long usually sits in a red (falling) live channel. File: `testing/indicators/SID_Tramlines_v1.4.pine`.
  Also in v1.4 (external review, 27 Oct): rail "touch" tightened — a breakdown below the lower rail (or above the
  upper) no longer counts as a touch. Touch now = wick within tolerance of the rail, overshoot ≤ 0.15 ATR
  (setting), and close back inside the channel. Review's other point (tooltips should cite v10.5.21) not taken:
  v10.5.21 is the SID Strategy; Tramlines links to the indicator (Scan entries, v8.5.21+).
  Not yet compiled.
- **27 Oct, first read of live alerts (27 signals, SID CLEAN):** v1.4 installed on SID CLEAN, SID and the Chrome
  copy. On one copy the short dropdown was linked to SID's *Short Exit Signal*, so short entries showed no NEW
  channel and the orange "SID S" channels marked past exits — input links are per layout and must be set on each (corrected by David same day).
  All 7 shorts (incl. both Review-now, WMG and TJX) were through the lower rail (the weaker group in the study).
  **Pos reminder:** where the entry close sits between the rails (0% lower, 100% upper; below 0 / above 100 =
  outside, as a share of channel width) — not a price change. WMG: rails 30.87–33.60, close 30.29 → −21%.
  **v1.5:** entry labels offset from the candle (default 1 ATR) + label size setting; display only.
- **v1.6 (10 Nov 2026):** David thought turning on past SID entries overwrote the live tramlines. It doesn't: an entry in
  the last few bars is fitted to nearly the same candles, so its thicker past-entry lines sat on top of the live rails.
  v1.6 draws the live channel last (on top) and makes both midlines white and dotted ("Midline colour" setting). Display
  only; compile check 0 errors. File: `testing/indicators/SID_Tramlines_v1.6.pine` (trading-indicators).

## 1r. SID Pattern Finder v2.8 — 19 October 2026
- `indicators/SID_Pattern_Finder_v2.8.pine`: three new Data Window values (Recent Pattern Kind 1-4/0, Recent
  Pattern Bars, Recent Pattern State 0 forming / 1 confirmed) = most recent forming/confirmed, non-held-back
  pattern within 'Recent pattern window' (default 20) bars. Drawing and detection logic unchanged — swap in on the
  SID layout freely. Now also on the LORP layout: 40 live LORP trades with a pattern in the 20 bars before entry
  averaged +3.4% (11) vs -0.9% (29) without (backtest +0.75% vs +0.14%); see LORP continuity. Not yet compiled.

## 1o. RVOL direction in the brief + RVOL-Z display tidy — 16 October 2026
- **Which RVOL-Z line matters:** the brief's RVOL = Volume ÷ SMA(Volume) (20-bar SMA), and the σ bands sit
  on the 21-bar mean — so the SMA is the reference. HMA/ALMA/LSMA are smoothing overlays only (not used
  for RVOL or Z). The indicator's own "RVOL ratio" export (30-bar avg excl. today) is only a fallback.
- **Brief (Option A, David):** RVOL now shows direction — `1.6 ↑` building / `↓` fading / `→` flat — from
  HMA(Volume) vs SMA(Volume) on the current bar (±5% band). `rvolDirOf()` / `fmtRvol()` in analyse-brief.cjs;
  SID triage RVOL cell (sid-triage.cjs) and LORP tables. Context only — no gate or status change.
- **RVOL-Z v2.1b** (`~/Trading Indicators/indicators/RVOL_Z_v2.pine`, title unchanged): Pine v6; ALMA & LSMA
  off by default; SMA (purple), +1σ (teal), +2σ (deep orange) bold; HMA dashed grey; volume bar colours
  unchanged. Display only — no values changed. Server compile check passed. Re-add to layouts to pick up.
- **LORP scan missing RVOL-Z — FIXED same day.** Cause: the price pane on the LORP layout was MAXIMISED, so
  TradingView stopped rendering the lower panes and RVOL-Z, ADX/DI, MACD Sep v1.4, WaveTrend 3D and OBV MACD
  returned no Data Window values (1–3 Oct and 11–16 Oct; same symptom as the 24 Sep SID failure). Pane restored
  live and all 11 studies confirmed reading. Guard added: `data.restoreMaximizedPanes()` runs at the start of
  every scan (`src/core/morning.js`, both layouts) and logs a WARNING if it had to restore a pane.
  LORP briefs 1–3 Oct and 11–16 Oct ran without RVOL, ADX and DI context.

## 1p. Weekly RSI gate made non-repainting — v8.5.20 / v10.5.20 — 16 October 2026
- **Background:** v8.5.19 / v10.5.19 (11–12 Oct, David) re-introduced Weekly RSI DIRECTION as a hard entry gate
  (longs need weekly RSI rising, shorts falling; toggle default ON). This supersedes the 7 Jul note below that
  there is no weekly requirement in the SID pipeline.
- **Bug:** the gate used request.security(..., lookahead_off). Live bars compared the IN-PROGRESS week with last
  week; on reload / scan / backtest each daily bar only sees COMPLETED weeks. Result: TradingView alerts fired with
  no entry marker on the reloaded chart — every SID alert 13–16 Oct was alert-only (2, 22, 18; 0 scan entries).
  E.g. CHTR 15 Oct: live week up 103.38→109.99 (pass); last completed week down 109.29→103.38 (blocked).
  Recreating the alert (15 Oct) could not fix it.
- **Fix:** gate uses completed weeks only — `ta.rsi(close,len)[1]` vs `[2]` with lookahead_on (standard
  non-repainting form) in both SID Trading Signals Pro **v8.5.20** and SID Strategy **v10.5.20**. Alerts, chart,
  brief scan and backtest now see the same thing. "Weekly RSI" in the Data Window = last completed week.
  Both compile clean. Effect: fewer mid-week alerts; ones that fire will show on the chart.
- **David to do:** replace v8.5.19 with v8.5.20 on the SID layout, then delete and recreate the "SID ENTRY"
  alert (message must still start "SID ENTRY"); swap the strategy to v10.5.20 for backtests.

## 1q. Anchored VWAP Levels v1.0 — on trial — 18 October 2026
- `~/Trading Indicators/indicators/Anchored_VWAP_Levels_v1.0.pine` (overlay, no extra panel). VWAP since start of
  Year / Quarter / Month and since last Earnings (dashed). Data Window: distance from each in ATR + "Above count".
- Purpose (David): big-picture context to sit alongside RVOL-Z v2.1b's short-term volume direction.
  Ideas: SID — nearest anchored VWAP overhead/under as a hurdle or floor; LORP — above all anchors = trend confirm.
- Status: visual trial on the chart first, context only, not a gate. Next step if it looks useful: capture in the
  brief, then back-check SID trades above vs below their quarter-to-date VWAP before giving it any ranking weight.

## 1s. Brief shows SID 0 although alerts fire — last-bar marker gate — 21 October 2026
- **Symptom:** briefs 20 and 21 Oct reported SID 0. 21 Oct: 13 "SID ENTRY" alerts fired on the 20 Oct bar
  (CBL, CHTR, CRUS, FNF, FRT, HAE, HUBG, KBE, KMX, MRP, OZK, T, TCBI) but the scan read Long/Short Entry Signal = 0
  on all 13, and the charts show no marker.
- **Cause:** the entries are genuine. On all 13 the indicator's own position ledger opened a trade on the last bar
  (DBG hold_days = 0, DBG active_sl set; Weekly RSI Long Pass = 1). But the Long/Short Entry plotshapes (and the
  alertcondition) are gated by `barstate.isconfirmed`. Live, the bar closes → confirmed → alert fires. On a reloaded
  chart / morning scan the chart's last bar is not "confirmed" until the next session opens, so the marker and the
  Data Window value read 0. The marker appears once the next bar starts. Not the v8.5.19 weekly repaint (that is fixed).
- **20 Oct:** 6 ledger entries on the 19 Oct bar (AVNT, INCY, IRTC, MIAX, RVTY, RXO) hidden the same way; no alerts
  because the v8.5.20 alert was created at 20:27 UTC, 27 min after that bar closed.
- **Fix (David chose B, 21 Oct): SID Trading Signals Pro v8.5.21** (`~/Trading Indicators/indicators/`) adds Data Window
  values "Scan Long Entry" / "Scan Short Entry" (1/0, not gated by isconfirmed). Chart markers and the alert are
  unchanged. Server compile check passed (0 errors). analyse-brief.cjs (entry detection + 3-bar history) and
  confluence_check.py now read the Scan values first, falling back to Long/Short Entry Signal, so they still work
  on v8.5.20 until the swap. Strategy stays v10.5.20 (no change needed).
- **Done 21 Oct (verified):** v8.5.21 on the SID layout (XN1LuowU); watchlist "SID ENTRY" alert now runs on v8.5.21
  ("SID Entry (Long or Short)", message unchanged). First brief to use it: 22 Oct.

## 1t. Chart markers fixed (v8.5.22) + alerts back as a brief cross-check — 23 October 2026
- **Markers:** v8.5.21 fixed the brief only; chart markers were still hidden on the closed last bar.
  **v8.5.22** gates the plotshapes with `bar_closed = barstate.isconfirmed or (barstate.islast and timenow >= time_close)`,
  so the marker shows as soon as the daily bar has closed. Alerts and alertcondition are unchanged, and the alert does not
  need recreating. Compile: 0 errors. Committed 3c17ceb. **Installed by David 23 Oct; he confirmed the markers now show.**
- **Brief alert cross-check (4c1f713):** the completed-bar scan still decides the review list. `brief-DATE-sid-alerts.json`
  is read again: rows show **A+S** (alert + scan) or **S** (scan only), and alerts the scan doesn't confirm are listed on one
  line and not reviewed. Matching uses the bare ticker on US listings. Tested on 23 Oct: alerts DT and PAGS matched the scan;
  GBX, DHT and MRNA were scan only (all excluded for earnings).

## 1u. Repo restructured to match the charts — 24 October 2026
- **Why:** what was on the TradingView charts and what was in the repo had drifted apart. Read every layout
  (hidden scripts included) and all 181 saved Pine scripts straight from TradingView.
- **Trading Indicators repo now has `current/`, `testing/`, `archive/`** (each with `indicators/` and
  `strategies/`). `current/` = the version that should be on a live layout, taken from the chart's own code.
  `CHART_INVENTORY.md` (repo root) maps every script on every layout to its file and flags mismatches.
  Committed d7592b1, pushed to both remotes.
- **Added — on SID/LORP charts but never in the repo:** MACD_Cross Zero (the MACD0 prime indicator), Golden
  Pocket Reduxe DM2, ADX Bottom Readout, RVOL + Volume Z-Score v2.1 (v2.1b display). Pullback layout set and
  Pullback Screener v1.0 also added.
- **`.gitignore` was dropping all `.md` files** — research reports and the TrendSpider specs had never been
  backed up. Now tracked (32 files added).
- **Chart mismatches found (SID):**
  - SID layout and ETF SECTORS run **Tramlines v1.1**, not v1.3. SID CLEAN runs an early v1.3 that links
    to Bullish/Bearish Trigger Cross (pre-correction). The corrected v1.3 is in `testing/` and is not on any chart.
  - ETF SECTORS runs SID Trading Signals Pro **v8.5.18** (current v8.5.22).
- **Later on 24 Oct:** Pullback and ADX Breakout retired (layouts deleted, scripts archived); GP Reduxe DM2 and
  GP Zone Exporter removed from the SID and LORP layouts and archived.
- **BB + RSI Trend v1.0/v1.1** are loaded hidden on the SID layout → filed under `testing/` (see the
  BB/Tramlines discussion of 24 Oct: they trade shallow dips with RSI > 50, the opposite state to SID; candidate
  v2 = tramline slope UP + rail/BB double touch, to be checked against the Pullback strategy first).

## 1v. BB midline + tramlines — agreed reading of a SID entry (26 October 2026)
Agreed with David after the Tramlines study (1n). Entry context only — not a gate, and the SID trigger
(RSI OS/OB touch, then RSI and MACD turning) is still the signal. Not tested outside SID entries.
- **Long:** the SID trigger fires below the BB mid as price turns up. Up to ~2 ATR below the mid is normal
  (73–79% WR); more than ~2 ATR below = **Stretched**, a caution not a veto (67%). Tramline angle and
  position make no difference for longs.
- **Short:** the SID trigger fires above the BB mid as price turns down. Distance to the mid makes no
  difference. Prefer entries still **inside** the rising tramline channel (69% WR vs 61% when price has
  already closed through the lower rail — candidate, confirm on new trades). A "BO" down at entry is not
  confirmation.
- **BB mid is the objective, not a filter:** 99% of SID entries already start on the target side of it. A
  close through the mid after entry (Tramlines blue/orange diamond) means the trade is at or near its RSI-50
  objective.
- **How to tag from the Tramlines entry label:**
  Tramline — long: pos < ~80% = Inside, ≥ 80% = Through rail; short: pos > ~20% = Inside, ≤ 20% = Through
  rail; add "Flat" only if slope is within ±0.05%/bar (rare, ~1% of entries).
  BB room — more than 2 ATR from the BB mid at entry = Stretched, otherwise Normal.
  Used alongside the existing Trend – Supports / Does Not Support tag.
- **Waiting for the close above the BB mid does not help (29 Oct study, 1,056 longs):** 85% of SID longs close
  above the mid within 15 bars (median 7, price already +1.8%); the 15% that never do are the losers (13% WR,
  −5.7%). Entering at that first close above the mid instead: next 5/10 bars +0.06%/+0.48%, 52%/56% positive —
  near a coin toss, and the move to the mid is missed. Enter on the SID signal while approaching the mid.
- **David's discretionary entry rule (29 Oct 2026, applies to SID and LORP):** two consecutive candles in the
  trade direction before entry — two green for a long, two red for a short. A single candle is not enough
  except in unusual circumstances. Personal requirement on top of the SID signal; not coded anywhere.
  Tested on SID history (29 Oct, trading-indicators `analysis/sid-tramlines/RESULTS.md`): longs — no gain
  (two green at signal 71.5% vs 72.6% WR; waiting a bar costs ~1% entry, return +2.59% → +1.00%). Shorts — two red
  64.0% vs 61.7% WR but lower average return; waiting costs ~0.6%. Shorts whose next candle after a red signal is
  not red did poorly (55% WR) — the one place the rule helps. LORP not tested (no closed LORP trade history).
- Worked example: AEP long, 5 Oct 2026 — label "−0.01%/bar, pos 60%" → Tramline Inside, Flat; ~1 ATR to the
  BB mid → BB room Normal; crossed the mid within two bars, RSI-50 exit.

## 1w. Live trades review — TradeZella export (29 October 2026)
- 91 closed live trades (Dec 2025 – Oct 2026) filed in trading-indicators `data/live_trades/`; review in
  `analysis/live-trades/RESULTS_2026-10-29.md`. SID: 44 trades, 64% WR, +$574 (longs 71%, shorts 59%) — in line
  with the backtest. Small samples, directional only.
- SID shorts at ADX 35–45: 5/12 winners — supports the high-ADX short warning. "Stutter in OB/OS" exits: 0/6.
  PAT - HS tag: 9/9 winners.
- Tramlines on live shorts: inside 4/8 vs through-rail 12/17 — does not yet support the 1n shorts candidate.
  Two red candles at a short signal 7/9 vs 9/16 — supports David's two-candle rule on shorts; no gain on longs.

## 1x. Gap/ATR reminder added to the brief — 6 November 2026
- Trigger: FLQM short alert review — David had forgotten the Gap/ATR rule and the brief only showed the raw number.
- `analyse-brief.cjs` table 2 now marks Gap/ATR `⚠️` <1.5 and `✓` ≥2.0, plus a callout naming any
  Review/Conditional ticker <1.5 (⛔ when RVOL <1.0 too — the 64% SL combo) and a standing one-line reminder.
- Still **context, not a gate** (STRATEGIES.md unchanged). Definition reminder: Gap/ATR = room to the 10-bar
  swing stop in ATRs — *not* MACD distance and *not* candle size. The older "short MACD0 gap >0.75 avoid"
  note (Mar 2026 study) is not in STRATEGIES.md and was NOT implemented.
- Seasonality: monthly win/loss on a single ticker needs ~15–20 trades per month before it means anything;
  pool across tickers for a strategy-level read.

## 1y. Cloud tasks deliver via Google Drive, not the Mac — 10 November 2026
- The sector rotation report (feeds the brief's Rotation header + SID TRIGGER/SETUP context) and the
  SID/LORP nightly pull now upload to Google Drive › "Temp Trading Inbox"; they no longer access the Mac
  (David: nightly approval prompts couldn't be told apart from an intrusion attempt).
- `scripts/drive-inbox-pickup.sh` (launchd, every 5 min) copies them into ~/Downloads/Briefs and
  ~/Downloads/SBT_Latest. Full details in LORP_Project_Continuity.md, 10 Nov entry.

## 1y. RSI divergence as a SID check — 11 November 2026
- David: entries often see a next candle the wrong way; does RSI divergence warn of it? Tested TV built-in RSI Divergence
  logic (5/5 pivots) on 2,545 SID trades (trading-indicators `analysis/sid-rsi-divergence/RESULTS.md`).
- Next candle against = 51% of ALL SID entries (normal noise). Divergence known on the signal day does not predict it
  (48-59% in every group) or the outcome (shorts did better WITH an opposing bullish divergence). Hindsight view looks
  good only because the indicator draws the divergence back at the pivot 5 bars later. Not adopted, not context.

## 1z. Ultimate RSI [LuxAlgo] for OB/OS whipsaws — 11 November 2026
- Whipsaw (RSI back into the zone before exit) = 30% of longs / 47% of shorts and is where the losses are (-3.4% / -4.2%
  vs +3.0% / +2.4%). Ultimate RSI at entry does not warn of it usefully: its turn is true on 99.7% of entries; above its
  signal line is rare and inconsistent; still in its 80/20 zone means more whipsaws but not worse returns. Not adopted.
  trading-indicators `analysis/sid-ultimate-rsi/RESULTS.md`. Old strategies RSI Bullish Divergence and RSI OB/OS
  Reversal_DM retired and archived (`archive/strategies/`).

## 2a. Weekly RSI gate corrected — v8.5.23 / v10.5.22 — 11 November 2026
- SNEX (alert 9 Nov, RSI 45.8, MACD had turned 3 Nov) prompted a review. The v8.5.20/v10.5.20 gate (completed weeks
  only, 16 Oct repaint fix) blocked ~94% of signals on the day and delayed entries; Python port longs avg +0.87% →
  +0.34%. David: "against all the rules of SID". Checked the 300-trade journal: SID is applied on THIS WEEK SO FAR vs last
  completed week (82% of journal longs pass) — the coded completed-weeks rule passes 5%. This-week rule in the port:
  +0.88% (removes ~5% of trades, no delay). trading-indicators `analysis/sid-weekly-gate/RESULTS.md`.
- v8.5.23 / v10.5.22 compute the this-week weekly RSI from daily bars inside the script (Wilder RSI on weekly closes,
  current week = today's close): same value live and on reload/backtest, so the 16 Oct alert-without-marker problem
  does not return. SNEX under the new rule: weekly passes from 2 Nov (completed rule only from 9 Nov).
- "Weekly RSI" Data Window value now = this week so far (merge_trades.py column meaning changes from 11 Nov).
- Install: paste into existing saved scripts, rename, recreate the SID ENTRY alert. Pending David.

## 2b. DI/ADX context flags in the brief — 12 November 2026

David approved items 1, 2 and 4 of the DI/ADX review (item 3, the RSI "late entry" flag, was rejected). All are information only and never gate a trade. "DI against" = DI+ − DI− for shorts, DI− − DI+ for longs. Evidence: `Trading Indicators/analysis/sid-whipsaw` (older strategy rules, so treat as tendencies).
- **1 (kept):** short ⚠️ ADX 40–50 (avg −3.30%) and ⚠️ DI against ≥ 20 (avg −1.16%).
- **2 (new):** short ✓ "DI supportive" when DI against < 10 (avg +0.03%, 29% whipsaw, the best short group).
- **4 (new):** long ℹ️ "Rough ride" when DI against ≥ 20 (whipsaw ~44% but avg +1.29%; a heads-up, not a skip).
Shown in the Caution column of SID table 2 plus a callout line under the tables (`scripts/analyse-brief.cjs`). The 12 Nov brief was regenerated with them.

## 2c. Sector Support n/a fix + first-hurdle rule explained — 13 November 2026

- **Sector Support n/a (13 Nov):** the 12 Nov sector ETF scan got no change % from TradingView and wrote an empty `brief-2026-11-12-sectors.json`. The 3-scan consistency rule treated that as a scan, so every ticker showed n/a (and would have until Tue 17 Nov). `analyse-brief.cjs` now uses the last 3 *usable* scans and still shows n/a if today's own scan fails. Logic unchanged otherwise (±0.3% vs SPY each day). After the fix, 28/29 tickers read Neutral on 13 Nov because sector leadership flipped that week (history: ~44% Neutral normally). Options offered: 2-of-3 rule, or showing the latest scan's figure beside Neutral. DECISION (David, 13 Nov): leave the 3-scan rule as is; he checks sectors manually when needed.
- **First hurdle (explained, no change):** not a % of price. `sid-triage.cjs` lists BB mid, SMA50, SMA200 and the opposing CAP zone that are *ahead* of price in the trade direction, takes the nearest, and adds any others within 0.5 ATR of it as a cluster (e.g. URGN "BB mid + SMA200"). Room = distance in ATR; ≥1.0 ATR = Open. A level further than 0.5 ATR beyond the first hurdle (e.g. BTU's SMA50 at ~5.8 ATR vs BB mid 2.6) is not named, though the MA distances show in table 3.
- **⚠️ on section 1 Status (13 Nov, David):** section 1 stays structural (David's first pass uses the SID Clean layout: price position, tramlines, DI). Status itself already includes non-structural items (short ADX 40–50, short DI ≥ 20, sector opposed → Conditional), so Status now carries ⚠️ whenever section 2 has a caution: those three or Gap/ATR < 1.5. Display only — no change to how Status is decided. Reviewing order: Review now first, then Conditional.
- **Hurdle strength study (13 Nov, trading-indicators `analysis/sid-hurdles/RESULTS.md`):** vs a random level at the same ATR distance, CAP zones are the only consistently stickier level (+3 to +8 pts reject rate, longs and shorts) — modest. Pivots (weekly/monthly) and SMA50 = no different from random; SMA200 mixed; BB mid is broken *more* easily (it's the objective, not a wall). A CAP zone or pivot between entry and the BB mid barely changes reaching the mid in 15 bars (longs ~91% vs 93%, shorts ~83% vs 84%). Pivots are not in the brief (Pivot Points Standard exports nothing). Rebuilt CAP zones match the live export ~2/3 of the time (best at 10 candidates/side — check the chart's "Stored candidate zones per side"). No brief change made; awaiting David. **Follow-up same day:** (a) CAP Tools "Max Zone Height % of pivot price" is a percent of price — 0.25 = 0.25%, not the 25% David intended (his aim was only to stop huge red bands). It trims ~75% of zones; live zones are ~0.25–0.5% tall (~0.1 ATR). Indicator to be revisited. (b) Against a random zone of the same width, CAP's edge is −4 to 0 at every cap (0.25%, 0.5%, 2%, none) and with 5/10/20-bar pivots — the earlier +3 to +8 was zone width. (c) Standard pivots are lines, unaffected. David (13 Nov): results disagree with what he sees visually (BB mid and CAP acting as barriers on some tickers); BB mid left as is for now. **CAP Tools v1.8 drafted (13 Nov)** in trading-indicators `testing/indicators/`: height cap now "Max Zone Height (ATR)", default 1.0 at the pivot candle's ATR (trims ~3% of zones vs ~75% before); Data Window keys unchanged so the brief needs no change. Pending David: paste onto charts (SID, LORP, ETF SECTORS layouts). **BB mid initial-barrier check by trend (13 Nov):** after SID signals, first touch of the mid rejects 5–7 pts *less* than random whether the mid slopes against the trade or price is on the wrong side of SMA200; only flat-mid shorts +16 (n=50). Doesn't test the classic in-trend pullback-to-mid use. David still sees it as a barrier visually — next step if wanted: his own example tickers.
- **Per-ticker stretch (13 Nov, trading-indicators `analysis/sid-hurdles/STRETCH_RESULTS.md`):** David's elastic-band view (BB mid/SMA200 = mean that price snaps back to, stretch tolerance differs by ticker). Longs: own-history percentile of ATR distance from the mid (vs ticker's prior 500 bars) top 20% → 63% WR / +0.29% vs 78% / +1.19%; fixed ATR > 2 → 68% vs 77%. ATR-stretched but normal-for-the-stock longs win 79%; unusual-for-the-stock under 2 ATR win 62%. Effect mostly pre-2018 (recent: 73% vs 78%). Shorts: no effect. Lookback test on failures: 500 bars best (catches 34% of losing longs, 35% of worst-10%; 750–1,500 no better; 125–250 worse); recent flagged losers larger (−5.7% vs −4.3%). **Built (David approved 13 Nov):** `SID Stretch v1.0` (trading-indicators `testing/indicators/`; output verified identical to the Python study on URGN). Brief: reads Data Window keys Stretch Pctl/ATR/Side/Unusual Stretch; long below the mid at ≥ P80 → warning `LONG_UNUSUAL_STRETCH` (→ Conditional + ⚠️ on section 1, "Unusual stretch P93" in section 2 Caution, callout line); `morning-brief.sh` soft-waits for "SID Stretch". Inactive until David adds the indicator to the SID layout (XN1LuowU). Today's URGN = P93 (would become Conditional). **Market-conditions check (13 Nov, `regime_test.py`):** flag works in calm/rising markets and fades with fear — SPY above 200-day 61% vs 80% WR (2018+: 68% vs 78%); VIX < 15 50% vs 77%; SPY below 200-day or VIX > 25: little/no WR separation (2018+ flagged avg actually better). **Done (David approved 13 Nov):** brief caution is now market-aware — `fetchMarketState()` (one TV scanner call: AMEX:SPY close + SMA200, CBOE:VIX) runs with the SID events fetch; "calm" = SPY > 200-day OR VIX < 20. Calm or unknown → `LONG_UNUSUAL_STRETCH` warning (Conditional + ⚠️); stressed → `ℹ️ Stretch P.. (stressed mkt)` info only, status unchanged. A **Market:** line (SPY vs 200-day, VIX, calm/stressed) prints above section 1 — David checks SPY each morning but not VIX. 13 Nov: SPY 757 > 200-day 732, VIX 18.4 → calm. Tests: 3 added to `tests/sid-triage.test.cjs` (34/34 pass). Seasonality: David to add later via TrendSpider.
- **SBT alerts, SBT routines and TVX aligned to the Dec findings (5 Dec 2026, David):**
  SBT Watchlist & Portfolio alert lists reset (SID OB/OS, LORP, LORP WL, SID WL OB/OS, Sector ETFs). SBT routines now carry
  Technical-tab filters: SID longs = below 20-day MA + RSI ≤ 45; SID shorts = above 20-day MA + RSI ≥ 55; all $10–$300.
  SID Routines rebuilt (8 steps: RSI Cross Above 30 / Below 70 with the level saved, both Stoch+MACD combos, MACD Bear +
  DMI Bear + Overbought Stoch combo — previously broken, Strong Oversold / Weak Overbought Reversal, new "SID Short - ADX
  falling (RSI Cross Below 70)"). Note: SBT ignores "Save to Routine" for a scan already in that routine, so changing
  filters means remove the step first. LORP steps rebuilt in "LORP Routines (new)": above 50- and 200-day MA, RSI ≤ 75,
  $10–$300, ADX Trending Up Strongly on MACD and 1,2,3 Pullback.
  TVX (scheduled task) changed the same day: SID long close < SMA20 / short close > SMA20; ADX falling noted on shorts
  (not a filter); LORP Trend RSI 55–75, close > SMA50 and SMA200, ADX ≥ 25 with +DI > −DI, dropped if ≥ 2 ATR above
  EMA21 or ATR% ≥ 5, ranked by closeness to EMA21 (was day's % change). FOUND: TV MCP silently drops market_cap_basic
  for US stocks, so TVX's market-cap limits had never applied (small caps were reaching LORP Trend). Universe now set
  by index, matching SBT: SID = S&P 500 + Nasdaq 100 + Russell 2000; LORP = S&P 500 + Nasdaq 100. First run: 7 Dec US close.
- **TVX nightly pull criteria changed (17 Nov 2026, David)** — scheduled task "SID/LORP nightly pull — TVX (TV MCP)": SID long RSI ≤ 45 and SID short RSI ≥ 55 at the cross (corrected; was ≤ 55 / ≥ 45); 10-day avg volume ≥ 500,000 (was 300,000); price $10–$300 (was ≥ $10); LORP Reversion screen dropped (LORP list = LORP Trend top 25 only). Unchanged: market cap $1B–$300B (SID) / ≥ $10B (LORP Trend), NYSE/NASDAQ/AMEX commons + ADRs, SID timing rule (RSI < 30 / > 70 within 10 bars of the MACD cross), 14-trading-day earnings rule, earnings-inside-setup rule (SID), TVX_SID / TVX_LORP CSVs to Drive › Temp Trading Inbox. First run with the new criteria: 17 Nov US close.
- **SBT SCANS watchlist section retired (17 Nov 2026, David):** SBT exports now go through the Nightly Merge into the SID/LORP lists, so the section is deleted in TradingView. `morning-brief.sh` no longer warns when it is empty; `push-watchlist.cjs` no longer clears it. `rules.json` watchlist_sections is rebuilt from TradingView by sync-watchlist, so the key drops out on the next run. Merge apps: Nightly Merge does both SID and LORP in one run (routes by file name); SBT Merge SID / SBT Merge LORP are the same script limited to one strategy — optional.
- **Sector Support rule corrected to David's intent (17 Nov 2026):** since 22 Sep the code had measured sector ETF *relative strength vs SPY* across 3 scans, which was never the rule. David's rule: **Supported = SPY and the sector ETF both moving in the trade direction over the 3 days to entry** (short: both down; long: both up). Both against the trade = Unsupported; disagree or either flat (±0.3%) = Neutral. Uses the latest sector scan only (4 daily bars = 3 days of change); no multi-scan agreement. Same rule for sector-ETF tickers (`spyAlignedTag` in `analyse-brief.cjs`; shared with LORP). 17 Nov regenerated: 10 Supported, 17 Neutral (was 27 Neutral). Supersedes the 13 Nov "leave the 3-scan rule" decision.
- **RSI column in section 1 (19 Nov 2026, David):** "1. Structural priority" now shows RSI (SID indicator's RSI 0-100 on the signal bar) after Side. Display only. First brief with it: 20 Nov.
- **TradingView watchlist refresh (26 Nov 2026, David):** the push cleared the screeners on TradingView's server at 08:33 but the desktop app kept showing the old tickers for a while. `morning-brief.sh` now runs `scripts/reload-tv-pages.cjs` after a successful push, reloading every TradingView chart page so the watchlist panel matches what was saved. Reload only — never edits the list.
- **RVOL ⛔ (explained, no change):** the ⛔ in the Gap/ATR < 1.5 callout marks the compound F1 case (Gap/ATR < 1.5 AND RVOL < 1.0 = 64% SL). RVOL < 1.0 on its own is not flagged.

## 2d. CAP Tools v1.9 zone engine + S/R method test — 14 November 2026
- **Why:** David — CAP made a zone from every opposite wick regardless of volume or reuse, and v1.8 bands still
  overwhelmed the chart. Compared ChartPrime (high-volume pivot boxes), LuxAlgo (15/15 pivot lines, volume only on
  breaks) and LonesomeTheBlue S/R Channels (pivot clusters scored by touches).
- **Test** (trading-indicators `analysis/sid-hurdles/ZONE_ENGINE_RESULTS.md`, `zone_engine_study.py`, 2,621 SID
  trades): new engine with 5/10-bar swings, clustering within 0.5 ATR, touch count, peak swing RVOL; variants by
  volume (≥1.2, ≥1.5), touches (≥2, ≥3) and fresh. **No variant rejects price more than a random zone of the same
  width at the same distance** (all within ±5 pts, CIs span 0). Distance to nearest zone doesn't sort win rate; a
  zone between entry and BB mid doesn't stop price reaching the mid. Confirms 13 Nov: zones are context, not barriers.
- **CAP Tools v1.9** (trading-indicators `testing/indicators/CAP_Tools_Supplement_v1.9.pine`): 10-bar swings, merged
  clusters, show touches ≥2 only, nearest 2 per side within 3 ATR (~1.7 zones near price vs ~28), labels "3× · 1.8v",
  untyped zones (flip on break), lighter fill (75). Volume filter input present but off. Data Window keys unchanged
  (+ Near Supply/Demand Touches). Zig-zag/structure unchanged. SIBN 14 Nov: one support 19.58–20.31 (3×); the
  single-wick 23.4–24.2 demand band from v1.8 is gone.
- **Brief impact:** the brief's "opposing CAP zone" (first hurdle, "inside opposing CAP zone" exclusion) will now
  see far fewer, wider zones once v1.9 is on the SID layout. Pending David: paste v1.9 onto charts; decide whether
  CAP stays in the first hurdle / exclusion given no barrier edge.
- **v1.9 update (16 Nov):** SFL's 11.0–11.4 zone showed "7×" from swings back to Nov 2024 (zones live while touched
  at least every 300 bars). Touches and peak RVOL now count only over the last 250 bars (setting "Count touches over
  last") → SFL shows 3× (Mar, Apr, Aug 2026). Zone price is inside = yellow (was grey). Zone labels normal size + bold
  (settings). Compiles clean. TrendSpider SR Channels uses a ~150-bar window, hence some differences.
- **Follow-up (14 Nov, `zone_context_study.py`):** recency (≤40 / 41–120 / >120 bars since last swing) and mood
  (ticker trend, SPY vs 200-day) don't change the SID answer. One lead only: old 2+ touch zones *behind* the trade
  (support under a long) +8.9 ±6.0 on 10-bar swings, not confirmed on 5-bar — 1 of ~60 cells. David remains
  sceptical; SID itself uses SMAs not S/R zones. LORP results in LORP_Project_Continuity.md (14 Nov).
- **BB mid behind the trade (14 Nov, trading-indicators `analysis/sid-hurdles/RESULTS.md` follow-up 3):** vs the mid
  shifted ±0.5/1 ATR (same slope), after a SID long closes above the mid the mid holds the first pullback +6.1 ±3.6 pts
  (46% vs 39%; mixed-trend tickers +11.5 ±6.6); shorts +3.0 ±3.2 (not clear). Held → 92% WR vs broke 76% (association).
  General uptrend "walk the band" (14,773 cases) and LORP entries: no better than a parallel line. Reading: for SID the
  mid is the target while ahead and modest support once crossed. Possible trailing/exit reference — not tested as a rule.
- **BB mid as an exit (14 Nov, RESULTS.md follow-up 4):** on actual trades, holding past the exit until a close back
  through the mid (or a touch) does NOT beat the RSI 50 exit: longs WR 72% → 52–61% for +0.2 to +1.0% per changed trade
  (better on only 33–45% of trades, a few runners); shorts worse every way. **Keep RSI 50 exit; enquiry closed.**
- **Proposed Section 1 rules from the 13–14 Nov work** (pending David's approval before any brief change): S/R / CAP zones
  and the BB mid are context, not reasons to reject; no "inside opposing CAP zone" exclusion; existing tested filters
  (Gap/ATR, wide-gap shorts, RSI 45–55 no-go) unchanged. David (14 Nov): wants to think further before any change.
- **Pivot points for Section 1 (14 Nov, RESULTS.md follow-up 5):** weekly + monthly standard floor pivots, ahead and
  behind, by level (P / R1-S1 / R2+), SID and LORP — all no different from a random line (largest SID cells ±2 pts).
  With 13 Nov (pivot between entry and BB mid doesn't stop price reaching it): no basis to add pivots to Section 1.
  Section 1 currently does not use pivots (not in the SID Data Window), so no brief change implied.
- **Fibonacci 38.2/50/61.8% (14 Nov, RESULTS.md follow-up 6):** retracements of the drop into the entry (10-bar setup
  low, 40-bar prior high). Ahead and behind-after-crossing: all within ±4 pts of a random line. As take-profit targets:
  longs ≈ 0; shorts 50% +0.29 ±0.24%/trade (weak lead only). BB mid sits at a median 41% retracement at entry.
- **Fibonacci Bollinger Band position (14 Nov, RESULTS.md follow-up 7):** WR flat across FBB zones (longs 72–76%,
  shorts 62–66%); avg return rises with room — longs 0–0.236 below the centreline −0.26%, 0.236–0.382 0.63%,
  0.382–0.618 1.20%, 0.618–0.764 1.03%. Same idea as room to target (RSI 45–55 no-go). SFL 13 Nov: 0.47 below,
  historically touched the centreline in 85% within 10 bars from that zone. Possible future Section 2 room caution.
- **FBB line as a stop (14 Nov, RESULTS.md follow-up 8):** exiting when price returns to the next / second / outer FBB
  line beyond entry makes SID longs worse every way (−0.38 to −1.29%/trade; WR 72% → 29–71%); shorts no gain.
  SID dips often dip further before bouncing. **Keep the swing H/L stop.**

## 2e. SBT merge apps take named TrendSpider + SBT files — 16 November 2026
- David now exports SID Long/Short scanner results from TrendSpider. Merge apps (tools/sbt-nightly-merge/run.sh, all
  three bundles) accept TS_SID_LONG_/TS_SID_SHORT_/SBT_SID_/SBT_LORP_<date>.csv, source from the file name, write
  ~/Downloads/SID_Merged_<date>.txt and LORP_Merged_<date>.txt, log SID overlap (TS only / SBT only / both).
  "Symbol" matched case-insensitively; TS bare tickers qualified via rules.json map then TV's US scanner (unresolved
  left out and logged). Today's two TS files (18:01 run) had been skipped for the capital-S header.

- **Nightly pull split (16 Nov, David):** the cloud "SID/LORP nightly pull (TV MCP)" now uploads TVX_SID_<date>.csv and
  TVX_LORP_<date>.csv (no more combined tvremix_sid_lorp_ CSV; the .txt copy stays in the task session). Drive pickup
  copies TVX_ files to SBT_Latest; merge apps route them to SID_/LORP_Merged and log overlap by source combination
  (e.g. "TS 12, SBT + TVX 6"). App renamed "Nightly Merge". David may retire the pull once TS carries more filters.

- **SID Stretch v1.1 (19 Nov, David):** many tickers revolve around SMA50/SMA200, not the BB mid. Adds a last-bar table, one
  row each for SMA20/50/200: distance (ATR), percentile vs own last 500 bars (same side), revert rate (share of past bars at
  >= 0.8x today's distance that touched the average within 10/20/40 bars, with n and median bars), crosses per year, % time
  above. SMA20 plot/alert/Data Window keys unchanged (brief unaffected); new keys SMA50/SMA200 Dist ATR, Pctl, Revert %.
  Verified on SFL 18 Nov: SMA20 below 2.8 ATR P88, revert 40% in 10 (n=57); SMA50 below 4.8 ATR P85, revert 31% in 20
  (n=54, median 16 bars), 14.6 crosses/yr; SMA200 below 2.5 ATR P21, revert 36% in 40 (n=233), 4 crosses/yr.
  Descriptive context only — not tested as a SID filter. Pending David: replace v1.0 on the SID layout.
- **SID Stretch v1.2 (19 Nov, David):** label now shows the historical SID long result for the reading so the percentile has a
  comparison on the chart: P80+ below mid "63% WR (73% since 2018) · others 78%"; below P80 "78% WR (normal)"; above mid
  "Shorts: no stretch effect found". Otherwise as v1.1. Pending David: replace v1.1 on the SID layout.
- **SID Stretch v1.3 (19 Nov, David):** visual redesign only (look inspired by "Stretch and Push Oscillator"; none of its
  signals): signed percentile oscillator (below mid 0..-100, above 0..+100) with gradient fill, shaded zones beyond ±80,
  faint distance columns (3 ATR = 100), label text moved into the top of the table. Data Window keys unchanged.
  On chart 19 Nov (SFL screenshots) — works; table hid the latest bars.
- **SID Stretch v1.4 (19 Nov):** table position input (default top-left) and size (Full / Status only / Off). Pending David: replace v1.3.

- **SID Strategy v10.5.23 (19 Nov, David):** newest entry sometimes missing on the strategy (not a TV load issue). All
  strategy logic ran inside barstate.isconfirmed; opened after the US close the last daily bar isn't confirmed until the next
  open, so the signal bar was never evaluated. Now runs on confirmed OR last-bar-with-session-closed (same rule as the
  indicator markers since v8.5.22). Entry rules unchanged; pairs with SID Trading Signals Pro v8.5.23 (no indicator change;
  repo copy synced to David's green exit-marker colours). Compiles. LORP repo scripts don't use this gate, so the LORP
  symptom has another cause. SID Pattern Finder v2.9 also gates on isconfirmed (2 uses) — possible same effect, unchecked.
  **v10.5.23 did NOT fix it (David, 19 Nov).** Real cause: with calc_on_every_tick=false TV doesn't calculate a strategy on
  the open realtime bar at all until its close event (next session's first tick for daily). **v10.5.24:** calc_on_every_tick=true
  + keeps the closed-bar gate (no intrabar entries). Backtest unaffected. Pending David's test on a ticker with a fresh entry.

## 2c. Bollinger Band walk vs whipsaw — 20 November 2026
- Prompted by STB's new "Band Walk" flags. Rule fixed before testing: low/high tagging the outer BB(20,2) on >= 3 of the 5
  bars to the SID entry. 2,544 trades (trading-indicators `analysis/sid-bb-walk/RESULTS.md`).
- Walking entries whipsaw LESS (longs 25% vs 34%, shorts 41% vs 50%) but win rate is unchanged and returns are not
  reliably different. Not adopted — not a warning, not context.
- Same session: room-to-first-hurdle review (ChatGPT) assessed — agree to demote room from first-pass gate to context;
  modified review (hurdle between entry and BB-mid target, expectancy outcome, reconstructed trades only) pending.
  STB SID routine finalised 20 Nov: Oversold Stoch + MACD Bull Cross (2d), Overbought Stoch + MACD Bear Cross (2d),
  MACD Bear Cross + DMI Bear Cross + Overbought (2d), Strong Oversold Reversal Signs (2d), Weak Overbought Reversal Signs (2d).
  Duplicate and DMI-bullish long combo removed. RSI Cross steps kept only as optional manual runs: STB does not save the
  RSI level (defaults to 50), so they need re-entering every run; SID RSI timing is covered by TVX and TrendSpider.
  Export names ("SID - <scan>-<date>.csv") already route to the SID merge as source SBT — no merge change needed.

## 2d. Room test 2 — zone between entry and BB-mid target — 20 November 2026
- Prompted by David's chart examples (longs under overhead CAP zones that failed). Rule fixed first: an opposing
  CAP v1.9 "2x" zone (10-bar, touches >= 2, no lookahead) overlapping the path from entry to BB mid.
  2,515 historical + 41 live SID trades (trading-indicators `analysis/sid-room-path/RESULTS.md`).
- SHORTS: win rate 60% vs 66% with a zone in the path (CI -11 to -1 pts); worst mid-path (51%). Returns n.s.
- LONGS: no effect. Live sample too small to judge.
- Proposed: context warning on SID shorts only, not a gate. Awaiting ChatGPT's modified room review to compare.
- 21 Nov: daily add-on `analysis/sid-room-path/zone_in_path_today.py <date>` (trading-indicators) writes
  ~/Downloads/Briefs/sid-short-zone-<date>.md for the brief's SID shorts. Not yet wired into morning-brief.sh.
- 21 Nov: RSI 45–55 no-go rule (David's execution rule) now enforced in sid-triage 1.7 — alerts with RSI 45–55
  are set to "Exclude today" (reason RSI_NO_GO). First caught DRI 52.5 and TMDX 52.0.

## 2e. Regime study (VIX / SPY drawdown) — 21 November 2026
- 2,621 SID trades by regime at signal (trading-indicators `analysis/sid-regime/RESULTS.md`).
- Longs: win rate unchanged in stress (VIX>=30 or SPY >=10% off 1y high), but average loss doubles
  (-9.4% vs -4.1%; PF 1.30 vs 1.96). Implication: cut size in stress, not entries.
- Shorts: return sign verified correct — shorts are negative-expectancy overall (avg loss 2.3x avg win, PF 0.74);
  profitable only in stress (PF 1.40, n=183).
- Caveat: recorded returns do not apply the live hard stop + stutter. Next test: re-score with live exit rules.
- ChatGPT factor review (21 Nov) assessed: room/sector short warnings OK as warnings; Q2 seasonality likely noise;
  test stock-vs-sector 3-session move before any industry-ETF map.

## 2f. Stutter / re-entry exits removed — 21 November 2026 (v8.5.25 + v10.5.25)
- Strategy: exit modes 2 (two RSI movements) and 3 (RSI back in zone) deleted; exits = Hard SL, 20-bar Time
  Stop, RSI 50. Indicator: obsolete two-movement stutter removed. Both show an OB/OS RE-ENTRY warning
  (genuine cross back into the zone) with optional alert — manual decision, no exit.
- Three-bar protection after entry REMOVED in all three (David: RSI 50 exits are seen very soon after entry,
  so the rule is not always correct). RSI 50 exit and re-entry warning are eligible from the bar after entry.
- TrendSpider parity script updated to v8.5.25 the same day (signals SidLongReentryWarning / SidShortReentryWarning replace Sid*StutterExit).

## 2g. Corrected outcome engine supersedes recorded-outcome studies — 21 November 2026
- ChatGPT's corrected sequential replay (3,399 trades, 42 symbols; weekly gate, rounded swing stop from the bar
  after entry, RSI50 from the bar after entry, 20-bar fallback, no stutter/re-entry exit; stop engine audited
  3,399/3,399 against its written rules) replaces trades_all.csv recorded outcomes for factor work.
- SUPERSEDED by it: §2d room test 2 (short "zone in path" warning — no effect under enforced stops; the old
  separation came from trades that recovered after the stop); §2e regime numbers (direction holds: stress widens
  long losses, shorts only marginally profitable in stress); short sector-opposition warning; short ADX 40–50
  warning; "Gap/ATR >= 2.0 ideal" (2.0+ longs ~PF 0.99, wider tails; 1.5–2.0 best long band).
- Standing context (not gates): Gap/ATR < 1.5 and short buyer-DI gap >= 20 = more stops/lower completion, not
  reliably worse expectancy; low RVOL longs smaller losses; confirmed bullish pattern before a long favourable
  (rare); confirmed bearish pattern before a short = late-entry warning; ticker history descriptive only (>= 10
  prior same-direction trades). Corrected short book ~breakeven to negative overall (PF ~0.9–1.0).
- Live cohort: 75 SID trades Sep 2025–Nov 2026 profitable through Oct; Nov = 3 stress longs (SUPN, CYTK, FSLY),
  individually sized to ~1R or less. Correlated stress-long exposure is the open risk-control question.
- Defect: indicator Gap/ATR export = 0 on ~10% of valid entries (tied to the obsolete armed state).
- The daily short zone-in-path add-on (`analysis/sid-room-path/zone_in_path_today.py`) is retired by this result.
- Final update (21 Nov): removing the old three protected bars makes an automatic re-entry exit significantly worse
  for longs (-0.17 pts, CI excludes 0). Live calm-market shorts (42 trades) were profitable (59.5%, PF 1.72) —
  calm shorts continue. Large short signal-candle body = favourable short context (all three periods).
  Engine-vs-live validation not possible yet (archive overlap). Governing guidance now
  `SID_FINAL_RECOMMENDATIONS_2026-11-21.md` (trading-indicators), superseding the 5 Oct entry recommendations.

## 2h. Brief + indicator implementation of the final recommendations — 21 November 2026
- Indicator v8.5.26 (pending install): Gap/ATR export fixed (no armed-state dependency); exports Gap/ATR Long/Short.
- sid-triage 1.8 / analyse-brief: legacy Gap/ATR 0 treated as missing; short ADX 40–50 warning removed; sector
  direction and room (near hurdle / limited initial room) are display context only and no longer lower status;
  Gap/ATR shown as bands (★ long 1.5–2.0; ⚠️ < 1.5 = more stops; 2.0+ wide tails outside calm); separate short
  flags (buyer DI >= 20, Gap/ATR < 1.5, non-stress) — never a score; short candle Body column (▲ = top quartile,
  0.865 ATR); History column from the corrected engine (wins/n, WR, PF; Unrated < 10; n/a = not in archive);
  SID regime line (stress = VIX >= 30 or SPY >= 10% below 52-week high) and, in stress, an open-long risk monitor
  read from trading-indicators data/open_trades.csv (needs direction, entry, stop, shares columns).
- Context files rebuilt by `tools/build_sid_brief_context.py` (trading-indicators).

## 2i. Gap/ATR corrected to the true SID stop + related changes — 22–28 November 2026
- **Gap/ATR redefined** (SOW `testing/specs/CLAUDE_SOW_GAP_ATR_CORRECTION.md`): raw setup extreme (latest RSI entry into
  OS/OB while flat, through the signal candle) vs signal close, ÷ ATR(14) on the signal candle. The 10-bar proxy is
  retired everywhere. Context only, never a gate. Stop rule unchanged: floor/ceil of the same extreme.
- **Versions (pending/installed):** SID Strategy v10.5.27 (Entry Gap/ATR exports; SPY lookback default 3), Signals Pro
  v8.5.27 (mandatory OB/OS re-entry exit, same as strategy; exit crosses RSI50 green / Hard SL orange kept; entry
  parity V/AAPL/IBM), ATR SL v2.9 (shows SID stop + distance in ATR; 1.5×ATR stops off by default), MACD Sep v1.7
  (Gradient row = (gap−gap[2])/2 ÷ avg|gap|50; table size setting, default Small).
- **Brief:** Gap/ATR bands longs ★ 1.0–2.0, ⚠️ ≥ 3.0; shorts ⚠️ > 3.0 (old <1.5 / ≥2.0 bands retired). $10 minimum
  price for SID/LORP candidates (context sections exempt). Sub-$10 names came from stale watchlist sections and an
  OB screener set to $1–$300 (David fixed to $10–$300).
- **TrendSpider delta** for ChatGPT: `testing/specs/TS_Delta_2026-11-23_SID_GapATR_Stops.md`.
- **Research (trading-indicators `analysis/`), none adopted as rules:** trailing / 1.5–2×ATR / chandelier stops cut long PF
  ~1.66 → ~1.0 (not SID); SMA10 exit not better than RSI 50 (RSI 50 unchanged, David); MACD gradient at bars +1/+2 is a
  warning sign but exiting on it does not help; Stretch, AlgoAlpha Stoch-Z and LazyBear WaveTrend all say deep long
  setups work, shallow ones are weak; no indicator separates short outcomes.
- **SMA10 studies (26–28 Nov) — where to find them:** trading-indicators `analysis/sid-sma10-exit/` (`RESULTS.md` = exit
  test, `RESULTS_PATTERN.md` = entry/hold pattern + MACD Sep) and `analysis/sid-wavetrend/OOS_RESULTS.md` (late-entry
  out-of-sample). Chart line = SMA10 (white dotted). Findings, longs (actual SID trades, 890):
  - SMA10 flips ~3 times in a typical trade; the first favourable flip usually comes 3+ bars before the RSI 50 exit.
  - Exit on the first favourable flip: PF 1.66 → 1.18 (2020+ 1.54 → 0.97). Exit on an adverse flip: PF 0.99. RSI 50
    stays the exit (David: not changing RSI 50).
  - At entry: already favourable (flip on the signal bar or 1 before) PF 1.40 vs 1.72 not yet favourable (2020+ 0.88
    vs 1.80); out-of-sample 1.12 vs 1.20 — direction holds, too small to act on.
  - After entry: held favourable to the exit = 100% winners; flipped back before exit = 52% WR, PF 0.41. An adverse
    flip is a warning, but exiting at it averaged −2.8% vs −0.9% if held. Adding a MACD Sep warning does not help.
  - Shorts: exiting on the first favourable flip was slightly better (PF 0.81 → 0.94); losing shorts had an adverse
    flip first on 62% (n=21) — watch item only.
- **Out-of-sample check, 28 Nov** (`analysis/sid-wavetrend/OOS_RESULTS.md`; 72 fresh symbols, 2,505 longs, Python SID
  engine + weekly gate, re-entry exit not modelled): **shallow long (LazyBear wt1 inside ±53) holds** — PF 0.90 vs
  1.37 deep (2020+: 0.87 vs 1.53). **Late entry (SMA10 already favourable) only weakly holds** — PF 1.12 vs 1.20
  (2020+: 1.16 vs 1.29), with a higher win rate. Shallow + late = worst (PF 0.86). **Not added to the brief** (David, 28 Nov): information only, he enters in the OB/OS area so the warning would rarely apply.
- **WaveTrend follow-up, 28 Nov** (prompted by HBAN Sep–Nov; `analysis/sid-wavetrend/WT_FOLLOWUP_RESULTS.md`, IS + OOS):
  yellow (bullish wt cross) with wt2 <= -53 in the 10 bars before a long: PF 1.91 vs 1.39 (OOS 1.32 vs 0.98); about half
  of such candles are followed by a SID long, usually within a day — David may alert on it as a watch signal. Depth
  reached only earlier in the setup does not rescue a shallow entry. Aqua cross during a long: strong warning (PF ~0.5)
  but exiting at it is worse than holding. HIST ⚠ then a yellow candle within 3 bars: clearly better than HIST ⚠ alone
  (IS longs PF 0.77 vs 0.43, OOS 1.17 vs 0.60), still below trades with no HIST warning. Information only.
- **AlgoAlpha white-dot timing, 28 Nov** (`stretch-vs-stochz/DOT_TIMING_RESULTS.md`): David takes the SID entry the bar
  after the white momentum-shift dot. Up-dot 1 bar before the signal: IS PF 1.36 (2020+ 1.56), OOS 0.88 (2020+ 1.60) —
  about average, no consistent edge or penalty. The 27 Nov "dot in last 2 bars = weaker" result mixed up- and down-turn
  dots and is withdrawn. The chart's white dotted line is SMA10 (matches the SMA10 studies).
- **Layouts (28 Nov, David):** LazyBear WaveTrend added to SID CLEAN; AlgoAlpha Stoch Z-Score stays on SID — both monitored as information only.
- **Continuity doc copies (28–29 Nov):** the iCloud copy failed because **Bitdefender Safe Files** blocks zsh from writing
  into protected folders (it was never macOS or the Claude app). The launchd job `com.davidmackinnon.continuity-icloud-mirror`
  (`scripts/continuity-icloud-mirror.sh`, every 15 min) now copies SID/LORP continuity + STRATEGIES.md to
  `~/Trading Indicators/continuity/` (gitignored), which Google Drive syncs. iCloud copy dropped; git post-commit hook disabled. 29 Nov: David removed iCloud Working Files/Trading from Safe Files; LORP watchlist moved into the repo (`data/lorp_watchlist.json`). Temp Trading Inbox (Drive) is now a drop box only — the pickup job clears files once they are in ~/Downloads/Briefs or SBT_Latest (see LORP continuity).
- **Open:** whole-number stop rounding on low-priced stocks (David at install); V 18 Jan 2023 high $224.99 (TV) vs
  $225.85 (SOW); gate ATR SL v2.9 blue lines with the toggle?; strategy "Show ATR SL lines" off by default?

## 2z. SID Stretch v1.5 — per-stock win rate replaces the fixed 78% — 1 December 2026
- **Issue (David):** every chart showed "SID longs at this stretch: 78% WR (normal)" whatever the stretch. In v1.2–v1.4
  that line was fixed text — the pooled BTW figure from STRETCH_RESULTS.md (78% normal band, 63% unusual / 73% since 2018).
- **Fix (David chose option 2): SID Stretch v1.5** (`current/indicators/SID_Stretch_v1.5.pine`). Replays SID longs on the
  stock's loaded history with v10.5.27 rules (fresh RSI-30 touch within 10 bars after last exit, RSI < 50 and rising, MACD
  line rising, this-week weekly RSI rising, 2-bar cooldown; exits Hard SL = floor of setup low, 20-bar time stop, OS
  re-entry, RSI-50 cross; fills at close, win = exit > entry). Each trade tagged with its stretch band at entry; line shows
  this stock's WR for today's band with n. Fewer than 15 in the band → pooled figure, flagged as too few. New Data Window
  keys "SID Long WR (stock, band)" / "SID Long n (stock, band)"; existing keys unchanged, brief unaffected.
- **First read (1 Dec, normal band):** CVI 50% (n=32) · PBF 53% (n=30) · MS 66% (n=47) — all well under the 78% shown.
- **Limits:** longs only; uses all loaded bars, not the strategy's 2020 window.
- **Installed by David 1 Dec.** v1.0–v1.4 archived.
- **testing/ clean-out (1 Dec):** testing/ emptied — see CHART_INVENTORY.md (1 Dec).

- **BTW section restored (1 Dec):** the BTW watchlist section was found empty (already 0 in rules.json before the 1 Dec brief).
  Restored from the 16 Oct backup (`rules.backup-2026-10-16-full-watchlist.json`, 90 tickers); it is now the last section.
  Any changes Sid made after 16 Oct are not included. TV REMIX (stale tvremix tickers) being retired.

## 2z-b. Findings register + brief warning audit — 1 December 2026
- Trigger: CVI review — Claude quoted "reduce size above 3% ATR", "avoid Energy" and low RVOL as rules from old §4; none
  were corrected-engine findings and RVOL had already been superseded. §4 rewritten as a findings register (above).
- New tests (corrected v10.5.25 trades, ticker-bootstrap CIs): ATR% (no warning), SMA50 stretch (caution added),
  stock's own SID WR (not predictive — no warning).
- Brief: sid-triage 1.10 adds LONG_SMA50_STRETCH (long below SMA50 at ≥ P90 of own 500 bars, from SID Stretch v1.5
  "SMA50 Pctl"/"SMA50 Dist ATR"). Callout + footer key in analyse-brief.cjs. Tests added; the two existing failures
  ("missing CAP never creates a pass", "data gaps cap at Conditional") pre-date this change.
- **Found:** SID Stretch is NOT on the SID layout the brief scans (XN1LuowU) — no Stretch values in any SID scan since at
  least 20 Nov, so the unusual-stretch caution has never fired. **Fixed 1 Dec:** SID Stretch v1.5 added to the SID layout
  (scripts/add-study-to-layout.mjs, via CDP). 1 Dec brief addendum: far below SMA50 — CVI (P94), PARR (P98); no unusual BB stretch.

## 2z-c. BB mid close-through vs near miss — 1 December 2026 (PEGA question)
trading-indicators `analysis/sid-bbmid-path/RESULTS.md`, corrected v10.5.25 longs (1,293).
- Closing above the BB mid is the decisive event: 70% of longs do (median 5 bars) → 86% WR, 7% stopped. The 30% that never
  close above it: 10% WR, 90% stopped, avg −5.1%. After the first close above the mid, the rest of the trade adds ~nothing
  (median 0.0%, 48% positive) — the mid is effectively the objective.
- Near miss (high within 0.5 ATR of the mid, closes below it and down on the day, before any close above): 44% of longs, median
  3 bars in. 79% still close above the mid later (then 83% WR); from the near-miss bar to exit avg +1.1%, 70% positive.
  The 21% that never get through: 5% WR, avg −4.8% from that bar. Within 0.25 ATR: 83% get through; 0.25–0.5 ATR: 73%.
- What separates near misses that later get through (WHY_FAIL.md, 570 cases): most room above the stop (Q4 90% vs Q1 61%), higher
  RSI on the near-miss bar (≥ 43.9: 89% vs < 38.7: 64%), already in profit, a mild down day, normal volume, not far below SMA50.
  Evening Star on the near-miss bar: no difference (78% vs 79%, n=41). Combination (room < 1.7 ATR, day drop > 0.64 ATR,
  RVOL > 1.12, high > 0.33 ATR short of mid): 0–1 flags 84–85% get through, 2 → 75%, 3–4 → ~47% (n=58). Thresholds picked from
  the same data — treat as a lead to confirm, not a rule. PEGA 30 Nov: 4 of 4 flags.
- Context only — not a brief rule.

LIVE TRADES REVIEW — 5 December 2026: STB export reviewed (results kept private — trading-indicators
analysis/live-trades/RESULTS_2026-12-05.md and project doc Trades/Live_Trades_Review_2026-12-05.md). Candidate rules
for David to decide, not adopted: market filter for new longs, ATR% ≥ 5 sizing, LORP extension above EMA21.

## 2z-d. After-hours room check — 8 December 2026 (ALH short)
- ALH SID short (7 Dec bar, Review now): close 26.00, BB mid 24.98 (1.4 ATR room), stop 27.00. After hours 25.18 — from there
  only ~0.3 ATR left to the mid vs ~2.4 ATR to the stop. Existing AH rule only excluded moves ≥ 1.0 ATR (brief saw −0.74).
- sid-triage 1.13: AH_ROOM_USED caution when an after-hours move TOWARD the target leaves < 0.5 ATR to the BB mid, or the stop
  is ≥ 3× the room left (both measured from the AH price; stop = setup extreme rounded to the whole number, as SID). Arithmetic,
  not a tested statistic. Re-run on the 8 Dec audit: ALH → Conditional (0.6 ATR to mid vs 2.1 to stop); others unchanged.
  Brief: table label + callout line. Test added (37 pass; the 2 older failures unchanged).

## 2z-e. MAE / MFE on the corrected trades — 9 December 2026
trading-indicators `analysis/sid-mae-mfe/RESULTS.md` (3,399 trades). Asked by David: how to use MAE/MFE.
- Stop: winners' median MAE ≈ 30% of the way to the stop (90th pct ≈ 80%). Tighter stops cut more winners than they save:
  longs PF 1.37 → 1.33 (75% stop) → 1.26 (50%); shorts 0.92 → 0.96 (still < 1, optimistic fills). Keep the SID stop.
- Exit: RSI-50 exit captures ~85% of the best point; ~82% of winners peak on the exit bar itself. No trailing/partial needed.
- Breakeven after +1 ATR hurts: longs PF 1.34, shorts 0.86 (closes many trades that would have won). Not adopted.
- ~1 in 5 losers had been ≥ 1 ATR in profit; ~30% of losers never got 0.25 ATR into profit; losers' worst point is at the end.
- Backtest Hard SL fills at the CLOSE (process_orders_on_close): losers' median MAE ≈ 115% of the stop — live stop orders
  would usually lose less than the backtest shows.

## 2z-s. Sizing and Gap/ATR rule set in concrete — 19 December 2026 (David)
- **Half size (0.25% risk) has ONE trigger: ATR% ≥ 5** (adopted 8 Dec; brief + ATR SL v2.10 "Half size when ATR% ≥" = 5).
- **Gap/ATR is a caution only, never a size change:** longs ⚠️ ≥ 3.0, shorts ⚠️ > 3.0; longs ★ 1.0–2.0 best band. Nothing
  below 3.0 is a warning (corrected-engine bands, approved 23 Nov).
- **"Half size / avoid at Gap/ATR > 2" is NOT a rule.** It came from the retired 10-bar proxy (≥ 2.0 ideal / < 1.5 avoid) and
  resurfaced from memory (used on 19 Dec paper trades; also wrongly in Trader Profile v1.1). On the corrected measure longs at
  2.0–3.0 are among the best (77–80% WR).
- Recorded in Trader Profile v1.2 (Section 4) and project doc `Continuity/Trader_Profile_Short.md`. David to inform ChatGPT.

## 5. Open items (need input — not resolvable from files)
- [ ] DEFERRED (David, 21 Nov 2026): STB (swingtradebot.com) sector/industry grades (A–F, rank 0–100, public pages, no login) as an info column + daily log to test against SID/LORP outcomes. Not now — STB's sector/industry naming differs from TradingView's (needs a per-ticker STB lookup/cache); David also suspects the grade is longer-term than SID/LORP horizons.
- [x] RSI 45–55 no-go (David, 13 Nov 2026): a RULE, not a caution — too little left to RSI 50 to take a profit. In the brief since 21 Nov (sid-triage RSI_NO_GO → Exclude today); added to STRATEGIES.md hard filters 28 Nov.
- [ ] Reconcile the 300-trade manual journal (`analysis/sid-btw-universe/Backtesting_Sheet_300_SID.xlsx`) against `data/trades/trades_all.csv` and the automated BTW-universe backtest — three SID datasets now exist and haven't been cross-checked against each other.
- [x] ~30% of brief candidates were funds/trusts, not equities — fixed 17 Sep 2026 by excluding sector "Miscellaneous" tickers from both `lorpAll` and `sidPass` in `analyse-brief.cjs`; see `LORP_Project_Continuity.md`'s 17 Sep entry for the full writeup (applies to both strategies).
- [ ] Test SID Pattern Finder v2.5 against past SID entries (David, manual). Automated study (1f) found no rule-worthy edge; send any trade where a clear pattern was missed or a target exit would have helped.
- [ ] Watch: SID shorts with a bull order block within 1 ATR below (SMC study 1g) — revisit with more trades before any rule.
- [ ] Strategy changes v10.5.4.12 → .15 detail (what changed since 29 Mar).
- [ ] BTW universe re-export status (v10.5.4.10+, Ticker Regime ON).
- [ ] SID triage (1l): after ~4–6 weeks of audit records, test whether CAP room, BB-mid distance, MACD
      opposition/chop, DI shift and event risk improve selection; only then consider upstream alert changes.
- [ ] Re-add SID Tramlines to the SID and ETF SECTORS layouts at the intended version (now v1.4; chart runs v1.1), and SID Trading Signals Pro v8.5.22 on ETF SECTORS.
- [ ] Confirm the Tramlines shorts candidate (inside rising channel vs through lower rail) on trades after Oct 2026.
- [x] ATR SL label (6 Nov): confirmed v2.4 table "ATR" was ATR × multiplier. Fixed in ATR SL v2.5 (trading-indicators `current/indicators/`): table now shows raw ATR + "Stop 1.5×" distance; calcs and Data Window keys unchanged, brief unaffected. **David: paste v2.5 onto the charts.**
- [ ] Decide whether the hidden scripts on the SID layout (10 of them) stay or move to a test layout.
- [ ] Recent live-trade findings (39-trade journal is in `SID DATA/`; losers catalogued in
      `scripts/sid_factor_grade.py`).

---

## 6. References
- Canonical criteria: `STRATEGIES.md` · LORP validation: `LORP_optimization_log.md`,
  `confluence_check.py` · SID indicator: SID Trading Signals Pro v8.5.12 (Pine).
- Historical archive: SID_Project_Continuity_9 (29 Mar) · Google Doc (legacy; stop using as
  canonical): https://docs.google.com/document/d/1Ymq2gQa2abj6GgtyYgIk71tteZiWs6b_7TD2KnNcUdM/edit

- **CORRECTION (9 Jul):** the "shorts favour below-signal MACD0" finding is the BROAD short population; genuine SID OB fades (RSI>=70) are ~99% ABOVE signal, so MACD0 side is NOT a SID-short discriminator. The MACD *turn* is the trigger; gate shorts on DI spread + ADX. SID short score changed to /3 (MACD0 dropped).

- **16 Nov 2026 — layouts:** David added the S/R Channels indicator (LonesomeTheBlue) to the SID layouts alongside CAP Tools, to compare against the same indicator in TrendSpider; treated as complementary context for now (SID itself still treats SMAs as the key levels). Also considering tagging STB prior-day signals on entries and logging untaken brief candidates for 10-day follow-up.

- **16 Nov 2026 — candidate follow-up tracker:** `scripts/candidate-tracker.py` (run at the end of morning-brief.sh) follows every brief candidate — SID Long/Short rows from brief-<date>-data.csv, LORP rows from data/lorp_signal_log.csv — from the open of the first US session on/after the brief date, recording direction-adjusted close returns at 1/3/5/10 sessions and 5/10-session best/worst moves (Yahoo daily bars). Output data/candidate_tracker.csv + ~/Downloads/Briefs/candidate-review-latest.md. Taken trades marked via data/taken.csv (date,symbol). Purpose: check entry/no-entry decisions against what untaken candidates did.

- **22 Nov 2026 — price stretch study** (`analysis/zscore-stretch/`): reviewed TradeDots Z-Score strategy (not adopted). Tested stretch-at-entry on 2,541 SID trades. Longs: distance from SMA50 in ATR units shows a sweet spot (2–3 ATR below = 79% WR; <1 ATR = 68%, post-2020 54% / −3.5% mean on n=24). Shorts: no predictive value. Independent of Gap/ATR. Candidate Tier 3 advisory caution for shallow (<1 ATR) longs — watch on live trades before adopting.

- **22 Nov 2026 — Gap/ATR definition corrected.** Gap/ATR was introduced by Claude and built on a 10-bar swing proxy (indicator Data Window, trades_all.csv `gap_atr`, brief). SID's stop rule (unchanged since inception): lowest low / highest high from RSI entering the OB/OS zone until it exits, taken to the next whole number (13.6 → 14.00 high / 13.00 low). Rebuilt on 2,539 trades (`analysis/gap-atr-true/`): true values run higher (median 2.0 vs 1.5 longs, 1.9 vs 1.3 shorts), mostly from the rounding; only ~0.4 rank agreement with the proxy. Longs best 1.5–3.0 (77–80% WR), weak 1.0–1.5 and 3.0–4.0 (68%); shorts WR flat but >3.0 = tail losses. Earlier "10-bar swing" definition lines above are superseded. **Pending David's decision:** whether to switch indicator/brief to the true measure and revise thresholds (<1.5 avoid / ≥2.0 ideal). David notes latest version is v2.6 (assumed ATR SL — confirm).

- **22 Nov 2026 — Gap/ATR correction implemented (SOW `testing/specs/CLAUDE_SOW_GAP_ATR_CORRECTION.md`, trading-indicators repo).** New SID Strategy v10.5.27, SID Trading Signals Pro v8.5.27, ATR SL v2.7: Gap/ATR = raw setup extreme (latest OS/OB-entry candle through the SID signal candle) vs signal close, / ATR(14) on the signal candle; whole-dollar floor/ceil stays on the stop only. Rolling 10-bar proxy removed everywhere. Context only — trade history identical to v10.5.26 (V, AAPL, IBM). Three scripts agree 19/19 on V; independent recalculation 68/68. Brief reads entry value → setup candidate → frozen entry value, no proxy fallback; thresholds unchanged pending David's review (they came from the proxy). **Open:** TradingView NYSE:V high on 18 Jan 2023 is $224.99 (Gap/ATR 1.34, stop $225), not the SOW's $225.85 (1.54, $226) — David to check his chart. Report: `testing/reports/GAP_ATR_CORRECTION_VALIDATION_2026-11-22.md` (trading-indicators). Pending install on charts; recreate the "SID ENTRY" watchlist alert on v8.5.27.
- **23 Nov 2026 (David):** (1) Brief Gap/ATR bands changed to the anchored definition: long ★ 1.0–2.0, long ⚠️ ≥ 3.0, short ⚠️ > 3.0 (tail-loss risk); old < 1.5 caution removed (`analyse-brief.cjs` score, cautions, Status ⚠️, keys). (2) Indicator v8.5.27 now has the strategy's mandatory OB/OS re-entry exit — entries identical to strategy v10.5.27 on V/AAPL/IBM since Nov 2022. (3) Exit crosses confirmed in both: RSI 50 exit green, Hard SL orange, Time Stop yellow, re-entry yellow "RE" diamond (colour by exit type, not profit).
- **23 Nov 2026:** v10.5.27 SPY regime lookback default set to 3 bars (was 10) in the repo file, so future versions carry it (David had corrected it on the chart). Context only.
- **23 Nov 2026 (David):** $10 price floor added to the brief (`analyse-brief.cjs` passesPriceFloor) for SID and LORP scans — screeners only filter price on entry to a watchlist section, so tickers that later fell below $10 (e.g. COTY $3.95 in SID SCREENER) were still scanned and alerted. Context sections (PRE MARKET CHECKLIST, SECTOR ETFS) exempt; excluded tickers are listed in a one-line note at the top of the SID section. 20 tickers would have been excluded on the 21 Nov run. David found the TV OB screener price filter was $1–$300 (should be $10–$300, as OS) and is correcting it; the watchlist still needs the sub-$10 tickers removed to stop TV alerts.
- **23 Nov 2026 (David):** ATR SL v2.9 — the finder's 1.5× ATR stop is not the SID stop. Table now shows "SID stop L/S" (floor/ceil of the setup extreme, matching the strategy on the signal candle) and its distance in ATR; generic ATR stops, markers, shading and alerts off by default. COTY check: SID stop S $5.00 = 5.3 ATR from close. Rounding rule for low-priced stocks still open (David reviewing).
- **23 Nov 2026:** SID trailing-stop test (research only, not implemented; trading-indicators `analysis/sid-trailing-stop/`, 2,371 trades): chandelier 2–3 ATR from entry cuts long PF 1.66→~1.0 and WR heavily; on shorts it mainly caps tail losses. Profit-activated trail / breakeven after 1–1.5 ATR fire on 2–12% of trades, roughly neutral. Keep whole-number stop + RSI 50 exit; manual tightening is David's discretion.

- **24 Nov 2026 — Brief layout v2 + triage 1.9:** David redesigned the brief layout. Bold section headings; key lines as • bullets under each section ("Section 1/2/3 Keys"); ⭐ marks the Gap/ATR best long band (1.0–2.0) and the RVOL low/support/extreme labels. The DI column (Sh shift; Ct control) moved from Section 2 to Section 1, because DI is part of the first pass with price position and tramlines. Per-ticker "Why" notes now follow the Section 1 keys, and the validated-caution call-outs follow the Section 2 keys. The CAP column was dropped: CAP lives on the SID Clean layout and is checked by eye, so the scan never captures it. **sid-triage-1.9:** CAP_NA is no longer a data gap that blocks Review now. It had blocked every alert, which is why Review now was always 0. On 24 Nov data the split became 15 Review now / 13 Conditional (was 0 / 28). The rotation header (rotation-header.cjs) has a bold heading and money flow first, with SID triggers/setups as bullets.
- **26 Nov 2026:** SMA10 colour-flip study (research only, trading-indicators `analysis/sid-sma10-exit/`): flip within ±1 bar of the exit on 37% of longs / 46% of shorts; first favourable flip usually 3+ bars before RSI 50. Exiting on it: longs worse (PF 1.66→1.18), shorts slightly better (0.81→0.94; 2020+ 0.86→1.02). Keep RSI 50 exit; SMA10 colour is a visual cross-check. Short-side early-profit idea is a watch item.
- **26 Nov 2026:** SMA10 pattern study: entries where the SMA10 colour has ALREADY flipped favourable (signal bar or 1 before; ~25% of trades) are weaker — longs PF 1.40 vs 1.72 (2020+ 0.88 vs 1.80), shorts 0.63 vs 0.86. Candidate context flag pending out-of-sample check. Adverse flip: exiting helps shorts slightly, hurts longs. MACD Sep warning adds nothing. Not implemented.
- **26 Nov 2026:** MACD gap-rate study: entry-bar rate does not predict (fastest worst since 2020; ~97% read FAST at 0.15). Gradient over the first 2 bars after entry separates strongly — slowest fifth longs PF 0.40, shorts 0.26; fast longs PF 1.9–3.3 (David's observation confirmed). Exiting at bar +2 on a slow gradient does not improve results; candidate display only (numeric gradient since entry with bands). Not implemented.
- **26 Nov 2026 (David):** MACD Sep v1.6 — table shows the numeric MACD gap gradient (2-bar, ÷ normal gap; + long / − short) with bands < 0.15 weak · 0.15–0.30 moderate · > 0.30 strong, replacing FAST/SLOW. Warning sign after entry (slow gradient over bars +1/+2 = weak trades), not an exit rule. Pending install.
- **27 Nov 2026:** AlgoAlpha Stoch Z-Score study (trading-indicators `analysis/stretch-vs-stochz/`): raw Z ≈ Stretch (corr 0.93); plotted osc corr 0.55, lags ~1 bar. At SID entries it mostly restates SID's OB/OS + turn; length 20 vs 21 no difference. Watch item: longs with osc < −2 at entry PF 2.29 (n=97) vs 1.65. Not implemented.
- **27 Nov 2026 — DI zones + DI shift re-tested on corrected outcomes** (research only; trading-indicators `analysis/sid-di-zones/`, commit 19db967; 1,293 longs / 2,106 shorts, v10.5.25 engine). The Aug 2026 DI-gap "target zones" came from superseded recorded outcomes. Corrected: **Long** zone (gap −20 to −5, ADX ≥ 20) 66.6% WR / PF 1.52 / 30% stops vs 58.2% / 1.15 / 36% outside; WR edge holds in all three periods, avg-return CI crosses zero (−0.53 to +1.70). The damage outside is mostly gap < −20 (54.9% WR, PF 1.10, 39% stops), i.e. the existing ℹ️ "Rough ride" threshold. **Short** zone (gap 0 to +10, ADX < 25): higher WR (57.8% vs 50.7%) but worse avg (−0.32%) and PF 0.80, so not a target zone. Short WR falls steadily as buyer gap widens (0/5 62% → >20 44%); the ≥ 20 warning stands. **DI shift (3-bar):** no expectancy value either side; ~93% of longs / ~90% of shorts already shift in the trade direction. **DI control** is "against the trade" on ~97% of SID entries by construction, so it cannot separate trades at entry. Conclusion: no new target zones; the existing thresholds (long gap ≤ −20 heads-up, short buyer gap ≥ 20 warning) are the validated ones.
- **27 Nov 2026 (David) — DI shown as numbers.** Brief SID Section 1 DI column: Sh/Ct words replaced by the signed DI gap (DI+ − DI−) plus the 3-bar % change in the size of the gap (− narrowing = leader losing ground, + widening; "flip" = leader changed; no % when the earlier gap < 1), with ℹ️ long gap ≤ −20 / ⚠️ short gap ≥ +20 (`analyse-brief.cjs`, commit 9e327ec). Chart: ADX/DI Wilder Table v3.4 (trading-indicators `current/indicators/`, commit 9529cb9) shows the same two rows; |gap| ≥ 20 orange; hidden export plots unchanged so the scan is unaffected. Compiles clean. Status logic unchanged (DI_SHIFT_OPPOSED still makes a ticker Conditional). **Pending install on charts** (replace v3.3 on SID/LORP layouts).
- **27 Nov 2026 (David):** brief "LONG rough ride" callout now quotes the corrected-engine figures (55% vs 67% WR, PF 1.10 vs 1.52, 39% vs 30% stops) instead of the older sid-whipsaw numbers (44% whipsaw, +1.29% avg), commit 4783786. Noted: after a market-wide pullback most longs carry the flag (16 of 23 on 27 Nov), so the size of the seller lead matters more than the flag itself.
- **27 Nov 2026 (David):** brief footer no longer lists "short ADX 40–50 = material run-over risk" (dropped by the corrected engine on 21 Nov); short context line now reads buyer DI gap ≥ 20 = more stops / lower completion, commit 8e6500b.
- **28 Nov 2026:** WaveTrend study (trading-indicators `analysis/sid-wavetrend/`): LazyBear wt1 in OS zone (<= -53) at long entry PF ~2 vs 1.23 shallow (2020+ 2.4-2.9 vs 0.77, n=103). WT3D normal osc beyond -0.5 similar but fewer trades; its fast/normal crosses near entry worse. Shorts: no separation. Common theme with Stretch/AlgoAlpha: shallow longs weak — candidate brief caution pending out-of-sample check.
- **30 Nov 2026 — Drive folder renamed "Trading Inbox" → "Temp Trading Inbox"** (same folder id; pickup script path updated; see LORP continuity).
- **30 Nov 2026 — Brief: ADX column added to SID section 1** (David), straight after Side — same value and ↑/↓/→ arrow as section 2's ADX. Display only, not a gate.
- **30 Nov 2026 — ADX slope at entry (research only; trading-indicators `analysis/sid-di-zones/ADX_SLOPE_RESULTS.md`, commit d82e64b; corrected v10.5.25 outcomes).** Slope = ADX now minus 3 bars ago (±0.5 flat). **Shorts:** falling ADX 230 trades 62.6% WR / PF 1.52 / 30% stops vs rising 1,663 trades 49.1% / PF 0.87 / 46% stops; holds at ADX 25–35 (PF 2.36) and ≥35 (PF 1.58); WR and stop-rate edge holds in all three periods, expectancy in two of three (2016–22 PF 0.78); avg-return CI −0.97 to +0.15, so borderline. Only ~11% of shorts fire with ADX falling — most fire while it is still rising. **Longs:** slope makes no reliable difference (rising 62.9% / PF 1.36 vs falling 69.8% / 1.36). Prompted by APLE short (12 Nov, not taken: ADX 33, DI gap +12; reached SMA10 and BB mid but never RSI 50; weekly gate flipped 23 Nov). Not added to the brief — decision pending David.
- **30 Nov 2026 (David) — ✓ ADX falling tick for shorts.** Brief Section 2 Caution column shows "✓ ADX falling" and a callout lists them (ADX from→to) when a SID short's ADX is down more than 0.5 versus the brief ~3 trading days earlier (2–4 days used if 3 is missing). Supportive only, never a gate (63% vs 49% WR, PF 1.52 vs 0.87). Needs the ticker to have been in an earlier brief's scan; otherwise no tick. Commit e04b841. Tested on the 27 Nov brief files in a sandbox copy. David's APLE note: ADX was falling slightly from 41 at entry; doji at entry (1.4%) and the two before it made him pause; WaveTrend and Stoch-Z both confirmed the turn; not taken.
- **30 Nov 2026 — RVOL × DI (research only; trading-indicators `analysis/sid-di-zones/RVOL_DI_RESULTS.md`, commit c71d03d; corrected outcomes, 3,399 trades).** Low RVOL does NOT go with a close DI: longs no relationship (Spearman 0.00; 13% vs 14% have DI against < 10); shorts the reverse (−0.19; low-RVOL shorts usually have a WIDER buyer lead). Interaction: longs with seller lead ≥ 20 — RVOL < 0.8 66 trades 64% WR / PF 2.01 / 35% stops vs RVOL ≥ 0.8 284 trades 53% / PF 0.98 / 41% stops (CI on avg +0.36 to +3.50, but 2016–22 reversed and samples small: promising, not adopted). Shorts with buyer lead ≥ 20 and RVOL < 0.8: 36% WR, 60% stops (lower WR in all three periods; expectancy CI crosses zero). Prompted by PEGA (David). No brief change.
- **10 Dec 2026 — SID Strategy v10.5.28 (v5 and Pine v6):** commission 0.3% per order added to the strategy properties (David's backtest cost standard from 10 Dec 2026; 0.6% round trip). Margins stay at 0% (emulator setting, unchanged). Trading logic identical to v10.5.27; v10.5.27 files moved to Trading Indicators/archive/strategies. Backtest stats from v10.5.28 are net of costs, so expect a lower average trade than earlier v10.5.27 reports.
- **11 Dec 2026 — SID trades against the ticker's trend (live vs backtest):** trend at the signal bar = close vs SMA200 (long-term) and SMA50 slope over 20 bars (medium). LIVE (STB SID OB/OS, 50 closed, May–Dec 2026; analysis/live-trades/sid_live_trend_2026-12-11.csv): longs against a falling SMA50 12 trades, 1 win, avg −4.6% (9 of the 12 in Oct–Nov 2026); longs with a rising SMA50 6/6 wins, avg +3.1%. Shorts against trend (stock above SMA200 / SMA50 rising) 25–28 trades, ~56% win, PF ~2.3 — fine. BACKTEST (corrected engine, 3,264 trades with data) says the opposite for longs: against falling SMA50 965 trades, 65% win, PF 1.47 vs with 295, 60%, PF 0.95 (2024+: 2.81 vs 2.27). Counter-trend is SID's normal case (≈77% of backtest longs, 14 of 18 live longs below SMA200). The live long result is a warning (small sample, clustered in the Oct–Nov 2026 pullback, discretionary selection), not a rule. Candidate brief flag only if it persists — awaiting David.
- **11 Dec 2026 — Brief: "SMA50 falling" watch flag on SID longs (David approved, display only):** morning-brief.sh now captures 75 daily bars in the SID scan (READY_OHLCV_BARS=75, both scan calls); analyse-brief.cjs computes triageRaw.sma50Slope20 (SMA50 now vs 20 bars ago, needs ≥70 bars) and shows "SMA50 falling (x%/20 bars)" in the flags cell plus a 👁️ callout for Review-now/Conditional longs. Never changes triage status. Review after 20–30 more live longs. Tests: 38 pass (same 2 pre-existing failures). Not yet run end-to-end — first live check is the next brief.
- **11 Dec 2026 — MA Band Distance Monitor v2.1** (current/indicators; v2 archived): new "Slope 20-bar" row (fast and slow MA % change over 20 bars, Rising/Falling) and a "SID long check" row (red "Long vs falling 50 MA: live 1/12 won – watch" / green "Long with rising 50 MA: live 6/6 won"); Data Window: Fast/Slow MA Slope %, Fast MA Falling. Fast MA default is SMA 50 (matches the brief and the study). Compiles clean in TradingView. Display only.
- **11 Dec 2026 — Commission corrected to David's real broker cost: greater of $1 or 0.03% per order** (replaces the 0.3% set on 10 Dec). TradingView can't do "greater of", so each strategy uses the effective % at David's typical position size (live STB entry values: SID median ~$780 → ~0.13%/order, ~0.26% round trip; LORP ~$1,000 → ~0.10%/order). SID Strategy v10.5.28 (v5 + v6) = 0.13%; LORP Backtest Adapter v2.32 and NWE Envelope Strategy v1.2 = 0.10%. The $1 minimum dominates below ~$3,333 per position; above that the cost falls to 0.03%/order. Effect on SID backtest per trade: longs +0.74% gross → ~+0.48% net; shorts −0.12% → ~−0.38%.
- **11 Dec 2026 — Brief triage run over the full SID backtest (trading-indicators analysis/sid-triage-backtest/RESULTS.md):** 3,303 corrected-engine trades fed through sid-triage.cjs unchanged (no earnings/after-hours/CAP/sector inputs in a backtest; BLV as bond ETF). Net of 0.26% round trip. LONGS: kept (Review now + Conditional) 1,076, 63% win, +0.74%, PF 1.34 vs excluded 186 (mostly RSI 45–55), PF 0.52 — the triage adds value for longs; kept longs PF 0.94 ≤2012, 1.61 2013–19, 1.73 2020–26. SHORTS: kept 1,817, 49% win, −0.37%, PF 0.81 (≤2012 0.77, 2013–19 0.69, 2020–26 0.94); excluded PF 0.69 — the triage does NOT create a short edge, so David's profitable live shorts are not explained by the triage rules (market period and/or his own chart judgement). LONGS × SMA50 slope: falling SMA50 kept 2020–26 PF 1.93 vs rising 1.06 — the backtest strongly contradicts the live "falling SMA50" warning (live sample = Oct–Nov pullback). Recommendation (awaiting David): keep the SMA50 flag as display-only or remove it; treat SID shorts as unproven.
- **12 Dec 2026 — SMA50 slope settled for post-2020 longs (analysis/sid-triage-backtest/SMA50_CONTROLLED_2020.md):** 504 backtest longs 2020+, with RSI 45–55, ATR% ≥5, Gap/ATR band, unusual stretch, far-below-own-SMA50, market state (SPY>200), stock vs SMA200, ADX ≥25 and DI gap ≤ −20 all controlled. Falling SMA50 is NOT worse in any condition; with controls it looks better (+1.5%/trade, win +13 pts), but that is driven by 2020 — from 2021: falling PF 1.41 vs rising 1.22, difference not reliable (month-clustered CI −0.39 to +1.14). Verdict: falling SMA50 is not a negative for SID longs; the live 1/12 was the Oct–Nov 2026 pullback. Earlier live-based framing (10–11 Dec) was overstated. Recommend removing the brief "SMA50 falling" flag — awaiting David.
- **12 Dec 2026 — Re-run with RSI 45–55 starts removed entirely (David: the no-go rule is an execution rule, not an indicator; analysis/sid-triage-backtest/RSI_EXCLUDED_2020.md):** LONGS 2020+: falling SMA50 n 359, PF 1.84 vs rising n 96, PF 1.06; 2021+: 1.43 vs 1.28; with all other indicators held constant the falling-SMA50 effect is +0.75%/trade, CI −0.46 to +1.85 → not a factor either way. Only clear factor: ATR% ≥ 5 (+6.1%/trade avg, CI +3.7 to +8.6 — higher return but larger losses; sizing rule stays). TRIAGE 2020+ (RSI excluded): longs Review now PF 1.70 vs Conditional 1.78 (no real difference); excluded (bond ETF / entry missed, n 27) PF 0.51. Shorts Review now PF 1.04 (break-even), Conditional 0.75 (losing).
- **12 Dec 2026 — SID shorts: David's trend-risk hypotheses tested (2020+, RSI 45–55 removed; analysis/sid-triage-backtest/SHORTS_TREND_2020.md).** 675 shorts, PF 0.94, 48% stopped. Rising SMA10 (100%) and SMA50 (88–98%) are present on almost every SID short, so they can't filter. SAFETY (stop-outs) — clear: SMA50–SMA200 gap widening over 5 bars 56% stopped vs 38% (+18 pts, CI +11.5 to +25.2); ADX rising over 3 bars 50% vs 38% (CI +4 to +20); SMA10–SMA200 gap widening 51% vs 39% (CI +3.5 to +19.6). AVERAGE RETURN — not clear for any (winners offset). Best subsets: ADX not rising PF 1.24 (n 90); Review-now + ADX not rising PF 1.20 (n 76); Review-now + SMA50–200 gap not widening PF 1.09, 35% stopped. Candidate safety factors for shorts (awaiting David). Also 12 Dec: the brief "SMA50 falling" long flag and the SID 75-bar capture were removed (David approved).
- **12 Dec 2026 — Candlestick patterns on SID trades, 2020+ (RSI 45–55 removed; entry candle + 3 before; TradingView 'All Candlestick Patterns' definitions, SMA50 trend; analysis/sid-candlesticks-2020/RESULTS.md).** Most patterns too rare to judge (Morning/Evening Star, Three Soldiers/Crows, strict TV Kicking never occurred). KICKER (loose: opposite colour, long body, opens beyond the previous open) — David's observation confirmed, consistent in both 2020–22 and 2023–26 and across ~30 symbols: SHORTS with a bearish kicker 59 tr, 61% win, 36% stopped, PF 1.92 vs no kicker PF ~0.95, 49% stopped (return and safety both clear); shorts with a BULLISH kicker in the window 37 tr, PF 0.30, 65% stopped (clearly worse). LONGS with a bullish kicker 54 tr, PF 2.82, 26% stopped (better but not statistically clear); bearish kicker in a long's window PF 0.90, return clearly worse. Also: bearish Harami before a short PF 4.8 (n 15), bullish Harami before a long PF 10 (n 15) — small samples. Candidate safety factor for both sides (awaiting David).
- **12 Dec 2026 — Kickers as David's chart indicator defines them (repo32 'Candlestick Patterns Identified, update 1-17-26', PUB;1082: previous candle opposite colour, opens at/beyond the previous open, trend = open 5 bars ago; no body-size or gap rule; analysis/sid-candlesticks-2020/RESULTS_REPO32.md).** On the SID ENTRY CANDLE, 2020+: LONGS bullish kicker 45 tr, 73% win, 24% stopped, PF 5.42 vs 1.48 (return clearly better, CI +0.14 to +5.86); SHORTS bearish kicker 68 tr, PF 1.80 vs 0.88 (return clearly better, CI +0.19 to +2.51), stop rate unchanged. Kicker anywhere in the 3 bars before is weaker (longs 2023–26 no better). TradingView's strict Kicking never occurs. repo32 other patterns: hammer / inverted hammer before a SHORT = more stop-outs (55% / 54% vs 45–46%); evening star before a short PF 0.57 (n 69, not clear). Kicker on the entry candle = candidate brief flag (the brief already reads repo32 flags on the LORP layout) — awaiting David.

### 12 Dec 2026 — Candlestick Patterns Identified – SID v1.0 + rerun at David's settings
- New indicator `Trading Indicators/testing/Candlestick_Patterns_Identified_SID_v1.0.pine`: repo32 copy, defaults Trend in Bars 3, doji 10% (per SID Pattern Finder v2.10), adds Dark Cloud Cover + Bullish/Bearish Abandoned Baby in repo32 style. Title prefix kept so the brief still reads it. analyse-brief CANDLE_BULL/BEAR lists extended with the three new names (node --check OK).
- Rerun (2020+, RSI 45–55 starts removed, 0.26% cost, window entry + 3 before): `analysis/sid-candlesticks-2020/RESULTS_REPO32_SID.md`.
  - Abandoned Baby: 0 occurrences on SID trades — needs a true gap on both sides of a doji; effectively never fires on these stocks.
  - Dark Cloud Cover before shorts: n 25 window, PF 1.36 (no clear difference); ON entry candle n 9, PF 0.18 (CI below 0, tiny sample).
  - Kicker on entry candle at trend=3: longs n 34, PF 5.05 vs 1.52 (CI −0.23 to +6.41); shorts n 46, PF 1.37 vs 0.92 (CI −0.58 to +2.32). Direction same as trend=5 run but no longer statistically clear.
  - Shorts: Hammer / Inverted Hammer / Doji in window = more stops (55% vs 45%) — consistent with earlier run.
  - Awaiting David: keep v1.0 on chart; brief "Kicker on entry candle" flag still optional (evidence weaker at trend=3).
- 12 Dec (later): David reported v1.0 showed different signals and no pattern names vs his original. Same-input test on AAPL showed identical signals, so the extra signals came from the doji default (0.10 vs his 0.05). Replaced with v1.1 = his original file verbatim, Trend default 3, Doji left 0.05, three patterns appended at the end. v1.0 archived. Text-label issue not reproducible server-side; awaiting David's check of v1.1.
- 12 Dec (later): Real cause found on David's chart (read via CDP): v1.0/v1.1 hit TradingView runtime error RE10140 "too many plots" (72 > 64). Each plotshape = 3 plots, each alertcondition = 1; original is 15×3+15 = 60. v1.2: 18 shapes + 9 alerts (Any bullish, Any bearish, Bull/Bear Kicker, Bull/Bear Engulfing, Dark Cloud, Doji, Hammer/IH) = 63. Defaults back to original 5 / 0.05 (David reset both to 5). v1.1 archived. Note: Pine pattern-adding must respect the 64-plot budget.
- **12 Dec 2026 — Brief "Body" column re-tested (analysis/sid-candlesticks-2020/body_test.py, BODY_TEST_2020.md).** Body = |close−open|/ATR14 on the signal candle; 2020+, RSI 45–55 removed, net 0.26%, controlled for entry-candle kicker (repo32 trend 5), ATR%≥5, Gap/ATR band, ADX≥25, adverse DI gap, calm; month-clustered 90% CIs. SHORTS top quartile (≥0.85 ATR): PF 1.10 vs 0.90, stop 38% vs 51%, but controlled effect not clear (return +0.61, CI −0.07..+1.19; stops −4.8 pts, CI −11.6..+2.3) — the 21 Nov "favourable short context" does not hold up. Entry-candle kicker stays clear for shorts (+1.38%, CI +0.26..+2.52) and is mostly a different candle (only 6% of big bodies are kickers). LONGS top quartile: stop rate −12.8 pts controlled (CI −19.9..−5.3, clear; 20% vs 39% raw, both periods) — a safety factor the brief does not currently show for longs. Awaiting David: drop short ▲ / add long Body ▲ (safety) / add entry-kicker flag.
- **13 Dec 2026 — Live SID trades: Gap/ATR + RVOL on entry (analysis/live-trades/SID_trades_GapATR_RVOL_2026-12-13.csv).** 55 STB SID trades (22 May–9 Dec). Values from a slim copy of SID Trading Signals Pro v8.5.27 logic saved in TradingView as "SID Trade Lookup v1.0" (USER;a615ee39edc940fa87a2d99b4a83e6c0; inputs: date yyyymmdd, direction); RVOL = vol / SMA30(prior vol) as RVOL-Z v2.1. STB opened_on = US signal date. Result: 38 entered on the v8.5.27 signal day; 6 entered 3–6 days after a signal (XOM, MSFT, GLD, TGT, TARS, TJX); 7 had a setup open but no signal yet (PFE, AEP, BA, OZK, BPOP, FLQM, PAGS); 4 had no signal or open setup (TTI, EMBJ, HAE, ANF). Caveat: "signal" is today's v8.5.27 rules (weekly RSI this-week rule from 11 Nov); earlier indicator versions may have signalled differently. David reviewing trades one by one — awaiting his findings.
- **13 Dec 2026 — BB(20) mid as a target / stop trigger (David, MOMO 24 Nov: reached the BB mid 27 Nov, RSI never reached 50, Hard SL 3 Dec). analysis/sid-bbmid-target/ (test.py, be_test.py, RESULTS.md).** 2020+, RSI 45–55 removed, net 0.26%, month-clustered CIs. Longs (457): mid touched before exit 75%; 44 of 155 stop-outs touched the mid first (−5.5% → +1.4% if exited there). Full exit at mid: WR 63→69% but avg +1.21→+0.71% (CI −0.95..−0.04, clearly worse — gives up on the 300 runners). Half at mid: −0.25% (clearly worse, small). Stop to breakeven after mid touch: avg −0.22% (CI −0.54..+0.10, not clear), PF 1.68→1.78, losses > 3% cut from 25% to 17% of trades. Shorts: full/half no difference; breakeven-after-mid +0.07% (not clear), losses > 3% 23%→16%. Note: tested standard BB(20) mid, not the Fib BB basis on David's chart. Candidate safety rule (breakeven after mid) — awaiting David.
- **13 Dec 2026 — David's observation from his trade review (to test after he finishes):** SID longs entered while the NWE centreline is red (falling) tend to fail unless it turns green; likewise if the SMA10 turns from white (rising) to purple (falling) after entry. Mirror for shorts. Planned test: (1) slope at entry; (2) after entry, did the line turn within 1–3 bars, and is an early exit better than waiting for the stop. Use the exact NWE indicator/settings on David's chart (read via CDP). MOMO 24 Nov example: SMA10 white 24–27 Nov, purple from 30 Nov, NWE red throughout, Hard SL 3 Dec.

## 7. 13 December 2026 — Candle confirmation, moving targets and manual exits

**David's execution rule.** The normal SID exit is the RSI 50 cross (up for longs, down for shorts). Evaluate a completed daily candle and act on the **next candle**. Use its open as the replay fill. A wick, a colour change or a close cannot earn a retrospective fill at the line. NWE, BB, ADX and SMA10 observations are research warnings. No entry veto, new exit mandate or change to STRATEGIES.md. Keep separate from LORP.

### MOMO daily — missed opportunity review, not a journal trade

The chart shows a simulated 235-share long and a $4 stop. The 24 Nov 2026 signal closed at $4.22. Using a hypothetical 25 Nov open of $4.17, the NASDAQ daily bars give these alternatives. Percentages are gross, with no costs.

| Completed session | Observation                                              | Next open             | Gross return |
| ----------------- | -------------------------------------------------------- | --------------------- | -----------: |
| 25 Nov            | High $4.365 and close $4.36 cleared NWE $4.31881         | 27 Nov $4.45          |       +6.71% |
| 27 Nov            | High $4.455 reached BB20 $4.37775, close $4.32 missed it | 30 Nov $4.30          |       +3.12% |
| 30 Nov            | Close $4.23 slipped below SMA10 $4.23050                 | 1 Dec $4.22           |       +1.20% |
| 3 Dec             | Low $3.9401 breached $4 before RSI 50                    | 4 Dec $4.01 if manual |       −3.84% |

A standing $4 stop instead implies −4.08%. These returns use the next-open assumption. The chart's actual simulated fill may differ. A close-only BB rule missed the exit. The NWE stayed red through the stop. The BB calculation here is SMA20 of close. Do not assume a separate Fib BB uses that basis.

**Correction to the preceding colour note.** The white-to-purple warning is real as a visual observation. SMA10 declined from 4.28050 on 24 Nov to 4.25750 on 25 Nov and 4.24950 on 27 Nov, even during white segments. Price moved above the average on 25 Nov, below on 30 Nov, above on 1 Dec and below on 2 Dec. The 30 Nov cross is only $0.00050 below, so compare unrounded values. Price relative to SMA10 fits these changes better than a slope reversal. Exact live colour formula and overrides remain unverified. Treat the earlier colour dates as visual estimates. The separate 11 Dec Bullish Kicker is outside this example.

### Matched exits and SMA10 warning test

Historical 42-symbol SID sample, Jan 2020–Jun 2026, weekly gate and earlier RSI 45–55 exclusion retained. Freeze the original signal set. Enter next open with original rounded stop. Exclude BLV long, MCD and TGT shorts opening through the stop. 456 longs and 675 shorts remain. No 20-bar time exit. Each discretionary override exits earlier only, otherwise RSI 50 or the protective stop applies. Primary replay delays even stop breaches to next open. A separate standing-stop run fills intraday or at the worse gap open. Costs assumed 0.26% round trip. Average net % per trade, not portfolio returns. Holding periods can overlap after removing the old time limit.

| First qualifying event                               | Long avg | Short avg |
| ---------------------------------------------------- | -------: | --------: |
| RSI 50 or stop                                       |  +1.159% |   −0.314% |
| NWE touch                                            |  +0.157% |   −0.410% |
| BB20 midpoint touch                                  |  +0.457% |   −0.289% |
| Equal halves at the two lines                        |  +0.307% |   −0.350% |
| Opposing directional candle strictly after NWE touch |  +0.523% |   −0.387% |
| Adverse price cross of SMA10                         |  +0.149% |   −0.242% |
| Adverse flip of SMA10 slope                          |  +0.780% |   −0.365% |

Touch compares the completed wick with that day's final moving line. Requiring a close through NWE or BB yielded +0.40% or +0.86% long and −0.48% or −0.35% short. Standing stops reversed the small short BB advantage (−0.322% vs −0.301% baseline). Earlier target-fill and breakeven studies answer different questions. Do not transfer their returns to discretionary next-open exits.

SMA10 price proxy uses close >= SMA as white, below as purple, reversed for short protection. The first adverse cross before baseline improved 92 longs and hurt 145. For shorts it improved 161 and hurt 137, but the average change went from +0.303 percentage points in 2020–22 to −0.114 in 2023–26. The separate slope proxy also failed to improve either side overall. **Watch for failure after a recovery. An automatic exit on every flip lacks support.** At first early NWE touch only 7 longs and 31 shorts had opposite BB and NWE slopes. The 7 longs averaged +1.29% exiting at NWE versus −0.11% baseline. Too few to adopt.

### Candlestick, NWE and rate evidence

- David's working setup is repo32 SID, Trend 3, Doji 0.05. Pasted v1.2 defaults to 5/0.05, v1.1 to 3/0.05, v1.0 to 3/0.10. Trend does not change Doji. No universal 3-bar advantage on retest. Keep prior and signal candles distinct. Doji, Hammer and Inverted Hammer alone are neutral for directional grouping. Multiple labels can overlap. The first NWE and short rate files used 5 bars for patterns. Use the 3 vs 5 comparison for corrected pattern counts.
- 55 closed journal trades on 53 symbols, May–Dec 2026. 38 same-day SID, 6 delayed, 7 developing, 4 without active setup. 8/21 long and 21/34 short winners. Prior bearish confirmation won 10/11 (+4.61%), prior bullish 2/4 (−1.40%). EMBJ split distorts mixed-scale price comparisons. INDI Saturday exit needs confirmation. These journal trades differ from the historical cohort.
- All 34 journal shorts finished entry day with rising NWE. 9/10 won when it first turned red before the exit date, 6/6 on the exit date, 6/18 with no red through exit. Same-day order unknown. Of 676 green historical shorts, 230 turned red before exit (75.7% wins vs 35.7% otherwise). Waiting for red then using original exits left only +0.03% on average in that subset. This is hindsight and subject to survival bias. 456/457 historical longs started red. 98/457 saw green within three bars.
- Three-bar patterns on the original historical exits gave prior bearish confirmation 128 shorts, 53.1% wins, +0.46% vs entry candle 157, 41.4%, −0.57%. Prior Kicker, Harami and Engulfing warrant review. Prior Doji body <=5% of range averaged −1.31% on 49 shorts vs +1.23% on 18 longs. At <=10% the figures were −0.81% on 98 shorts and +1.88% on 47 longs. Body/ATR is a separate measure.
- Long signal-candle confirmation under the earlier next-open sensitivity test with standing stops and retained historical exit dates averaged +2.58% (80/114 winners) vs +0.64% without (208/342). Kicker +4.01% (34), Morning Star +3.41% (39), Engulfing +2.62% (43). Original 457-trade prior-candle confirmation +1.05% vs entry-candle +2.68% using original close fills. Do not combine these figures with the new matched exit baseline.
- Rate tests compared adjacent 2- or 3-session slopes, NWE rational quadratic 8/8/25, ADX 14/14, BB 20/2 and separate 10-bar prior-only regression tramlines. Historical ADX exported, journal ADX reconstructed. Among 676 green shorts, falling 3-bar ADX gave +0.48% on 90 and 41.1% red within three bars. Decreasing lower BB slope gave +0.81% on 177. Under the earlier 5-bar pattern run, prior bearish plus lower slope decreasing gave +2.10% on 58 vs −0.72% on 73, weaker since 2023. On bullish signal longs, NWE falling as fast or faster gave +4.52% on 35 vs +1.72% on 79 in the sensitivity run. The two-bar comparison reversed. No rate filter validated.
- Median BB midpoint distance beyond NWE at entry was 2.17% long and 1.45% short historically, 2.09% and 2.26% in the journal. Opposite slopes at some point between entry and exit occurred in 199/430 historical longs and 231/619 shorts with intervening closes. Different question from divergence at first touch.

### Evidence and next review

In the Trading Indicators workspace, see [the MOMO chart](../analysis/live-trades/MOMO_2026-12-13_12-55-47_b4d47.png), [daily levels](../analysis/live-trades/MOMO_daily.csv), [matched exits](../analysis/live-trades/SID_exit_summary.csv), [fills](../analysis/live-trades/SID_exit_fills.csv), [SMA10 comparison](../analysis/live-trades/SID_SMA10_warning.csv), [pattern comparison](../analysis/live-trades/SID_trend_3_vs_5.csv), [journal](../analysis/live-trades/SID55_candles_NWE.csv), [long rates](../analysis/live-trades/SID_long_rate_summary.csv) and [short rates](../analysis/live-trades/SID_short_rate_summary.csv). Links resolve from the continuity mirror. From the canonical repo use ~/Trading Indicators/analysis/live-trades/. Scripts include exit_replay.py, sma10_warning.py, recheck_patterns.py, long_rates.py and short_rates.py. Journal reruns require the cached daily bars.

Next check the chart's actual SMA10 colour expression and BB source. Test the narrower MOMO sequence of recovery to a line, adverse SMA10 recross while NWE remains unfavourable, then next-open action. Compare winners sacrificed as well as losses avoided. That combined condition has not been validated.


### 13 Dec follow-up — MOMO combination tested

The replay reproduced both lines reached by 27 Nov, adverse price/SMA10 recross on 30 Nov and 1 Dec open for the hypothetical MOMO long. MOMO is outside the historical sample. The colour mapping remains a proxy. For the strict test both lines must have been reached by completed wicks since entry before the recross session, in either order. NWE stays red from entry through the flip for longs, green for shorts. Exit at the following open only if RSI 50 or stop has not already triggered. Same matched trades and 0.26% costs as above.

| Side  | Early exits | Better / worse | Losses rescued / winners lost | Affected mean, baseline → early | All trades, baseline → early |
| ----- | ----------: | -------------: | ----------------------------: | ------------------------------: | ---------------------------: |
| Long  |          44 |        14 / 30 |                        3 / 19 |                 +0.71% → −1.38% |              +1.16% → +0.96% |
| Short |          79 |        33 / 46 |                        1 / 26 |                 −0.98% → −1.24% |              −0.31% → −0.34% |

The full-sample paired differences have wide 95% entry-month bootstrap intervals (long −0.50 to +0.04 percentage points, short −0.21 to +0.18). Standing stops also failed to improve the averages. Allowing either line cut long expectancy to +0.43% and changed shorts by only +0.015 points. Just eight of the 44 long triggers were still profitable at the warning close after assumed costs, like MOMO. Next-open exits improved two of those eight, averaging +0.89% versus +3.38% held. This subset is too small for a rule. Keep RSI 50 and protective stops. No mechanical override supported.

See [paired results](../analysis/live-trades/SID_recovery_summary.csv), [triggered trades](../analysis/live-trades/SID_recovery_triggers.csv) and [replay](../analysis/live-trades/recovery_test.py). Filter stop=next_open, line=both and nwe=continuous for the strict test. Multiple scenarios reuse trades.
- **13 Dec 2026 — DI+/DI−/ADX at entry for all 58 STB trades (analysis/live-trades/SID_trades_DMI_at_entry_2026-12-13.csv).** TradingView script "DMI Lookup v1.0" (USER;9734e3d3cbc84b9a89fb145f868c0d90) reproduces ADX and DI for v4 Wilder Table v3.4 exactly (len 14, Wilder sums); verified against David's own notes (AMGN ADX 15.81, RGEN ~42, NTES ADX 22 / DI −16). Columns: DI+, DI−, gap, 3-bar gap change, DI control label in David's tag wording, ADX, ADX rising/falling, ADX band, and his existing tags. Disagreements with his STB tags: ADX band 18 of 55, DI control 3 of 29 (ANF, OZK Oct, ASST).


### TradesViz numerical pilot — 13 December 2026

David wants to minimise duplicate STB entry and export primarily for Claude or Codex. Tested on 10 existing closed Paper Trading trades matched by symbol, opening date and P&L. Nondefault template "SID numerical pilot" has three Number fields. SID prior DI gap and SID prior ADX are reconstructed from the completed daily session BEFORE STB opened_on, not live readings from the brief. SID STB ID is the join key. No automatic assignment. The pilot is an export test, not an outcome sample.

Verified route: Trading Plans → Open Plan Analysis → Plan trades → Table Actions → Export to CSV. The dedicated table exposes answer columns where the general pivot search showed only plan names. The 109-column file matched all 30 values including signed decimals. DI gap <= −20 returned four rows, adding ADX >=30 yielded FDL and OZK. Clear filters before full export. Convert UTC timestamps to Brisbane for journal-date matching, not to infer execution times. IHF exit differs (6 Dec vs STB 5 Dec, both weekend). IHF, ETON, FSLY and TJX lacked TradesViz stop and R. No corrections made. See analysis/live-trades/TradesViz_SID_pilot_checked.csv and check_tradesviz_pilot.py. Keep notes private when sharing full CSV. API population, broker sync and bulk history migration untested.

### 13 December 2026 — TradesViz export and scan matching

Plan trades calculated squared DI gap correctly on all ten rows to four decimals. Pivot Mode exposed the numeric answers. Its 16 overlapping tag groups cannot be summed as unique trades. Use the flat export.

In Trading Indicators/analysis/live-trades, run `python3 tradesviz_enrich.py SID_only.csv new_output.csv` on an SID-only TradesViz export using the pilot's Brisbane journal date convention. The script preserves available outcomes and pilot answers, skips duplicate keys and reads local SID scans from the following calendar day's brief after checking the daily quote date and symbol. No account writes. TradesViz_SID_enriched.csv reproduced all scan columns using only Symbol, Position and Open Timestamp. Nine matched the recorded entry session and direction. AAL lacked a unique bar. Duplicate test passed.

TradesViz_brief_comparison.csv confirmed ten STB IDs independently by symbol, date and side. Prior-session scans covered five, four within 0.10 of reconstructed DI gap and ADX. Investigate IHF on 25 November (scan −11.12 / 19.09 versus rebuilt −15.832 / 28.3721). ASST and NTES crossed above −20 between prior and entry dates. Keep both dates separate. Entry-session closing readings may be unavailable at execution.

SID55_scan_coverage.csv from tradesviz_brief_check.py covered 44/55 entry sessions (43 same-side signals, 39 within 0.10 on both measures) and 32/55 prior sessions (27 within tolerance). Coverage is specific to this archive search. No SID rule changes. No connected app or API key found or created. Any live integration should first verify read access limited to Paper Trading and reconcile IDs before considering writes.

### 13 December 2026 — TradesViz read test completed

Approved seven-day SID Paper Trading read test key created with core and extended reads only. TradesViz playground GET /accounts returned only Paper Trading. GET /trades returned 100 extended records. All ten pilot trades matched the plan CSV on symbol, side, opening and closing timestamps and net P&L (−33.51 total). AAL and OZK each appeared twice, so match by date and side too. IHF, ETON, FSLY and TJX had null R. No SID plan answers in extended trade fields. Keep the Plan trades CSV until separate plan retrieval is verified. Playground cleared, no local key saved or ongoing sync established. No journal edits.

13 December 2026 follow-up. Three active keys share the pilot name. One is read-only through 20 December. Two include tag editing, image and tag reads and general journal access, expiring 20 December and 13 March respectively. Verify saved credential before relying on its scope. No permissions changed during this review.

### 13 December 2026 — TradesViz access boundary

David raised concerns about password manager access. Do not use 1Password or run tradesviz_read.py, which invokes its CLI. The earlier local account test returned only Paper Trading. The linked plan read returned HTTP 403, cause unresolved. Use the Plan trades CSV for verified SID answers. TradesViz documents hosted OAuth MCP at https://mcp.tradesviz.com/mcp with read_trade_plans. Proposed test is Paper Trading only with trades.read, no changes, general journal or offline refresh. No MCP connection established in this review. Existing API keys remain separate.

### 13 December 2026 — Hosted TradesViz MCP verified

Codex OAuth login requested trades.read only, without offline refresh. Enabled list_accounts, list_trades and read_trade_plans only. Account list returned Paper Trading alone. The hosted read_trade_plans call returned 10 linked SID numerical pilot records. All 30 named values (SID STB ID, SID prior DI gap and SID prior ADX) matched TradesViz_SID_enriched.csv exactly. See analysis/live-trades/tradesviz_mcp_check.py for the fixed pilot check (first 50 plans only). No journal writes, password manager or API keys used. Reauthorise through TradesViz if expired. No automatic sync. Separate API key revocation remains unverified.
- **14 Dec 2026 — Trade-record fields agreed with David (moving analysis to TradesViz with numeric values).**
  Tags kept (manual): Exit reason; CANDLE (entry candle); PATTERN; NWE (entry + exit); SMA10 (entry + exit); SECTOR.
  Numbers (computed by Claude per trade date from TradingView, not tagged): ADX + rising/falling; DI+, DI−, DI gap, 3-bar gap change; ATR %; Gap/ATR; RVOL; distance to SMA50 and SMA200 (ATR); SMA50–200 gap + change; MACD histogram + 3-bar change; REGIME = SPY % vs 200-day, VIX, and Supports / Does not support for the trade's direction.
  Deleted: #SMA50, #WMACD, #VWAP, #Trend, Exit - Kernel Width, #MACD Closing/Expanding (done in STB), #MACD Fast/Slow (→ number), Neighbours, #WR (earlier).
- **14 Dec 2026 — David's live NWE/SMA10 tags (STB export 13 Dec, 55 SID trades; ~14 Sep–Oct trades untagged).** LONGS (21): NWE Red at entry 9 tr, 1 win, 56% stopped, avg −3.7%; NWE R→G 2/2 won; Green 3 mixed. Exit state: NWE still Red at exit 9 tr 11% win 67% stopped; SMA10 turned down by exit 6 tr 17% win. SHORTS (34): almost all entered NWE Green; NWE Red by exit 12/12 won avg +6.5% vs still Green 15 tr 27% win, 40% stopped, avg −2.6%; SMA10 turned down by exit 81% win vs turned up 12%. Caveat: exit-state is partly circular (describes the move) — needs timing test (turn within 1–3 bars after entry, early exit if not) on the backtest. Entry-time factor worth testing first: long with NWE red.
- **14 Dec 2026 — NWE centreline / SMA10 backtest (analysis/sid-nwe-sma10-turn/; NWE = jdehorty Non-Repainting h 8, α 8, x0 25 as on David's chart; green = rising; SMA10 white = rising).** 2020+, RSI 45–55 removed, net 0.26%. (1) At the SID signal candle the NWE centreline is against the trade on 456/457 longs and 676/677 shorts (lagging line at a turning point) — "red at entry" cannot separate trades. TV check: CYTK 11 Nov NWE was falling, though tagged Green in STB. (2) Early exit if the line hasn't turned with the trade by bar 1/2/3: longs clearly worse (−0.7 to −1.2%/trade; cuts losses >3% from 25% to 8–17% but exits 55–93% of trades); shorts no difference. (3) Wait to ENTER until the line turns (same stop/exit): longs clearly worse (NWE −1.08, SMA10 −0.71 per signal); SHORTS waiting for SMA10 to turn down: per-signal +0.26% vs −0.11% (CI +0.01..+0.71, just clear), 51% of shorts taken, PF 1.38, win 67%; the shorts that never turned avg −1.43%, 71% stopped. NWE wait for shorts not clear. Candidate rule: short only after SMA10 turns down — awaiting David.
- 14 Dec (later): David will watch the SMA10-turn short rule live before adopting. He sees NWE colour transitions (G→R, R→G) during a trade as a stay-in / get-out clue; not captured in his tags. Possible next test: NWE flip against the trade (after it had turned with it) as an exit vs RSI 50; flip with the trade as reason to hold past RSI 50.

### 14 December 2026 — David's live SID journal clarification

David has no Time Stop. Prior 20-bar references describe strategy code only. Hit Stop means the stop-loss was hit. Use one Stop Category with RSI50, Hit Stop, Manual, Stutter, Hit Target and Hit Demand. Preserve Stutter for classification without reinstating a mechanical exit. Sector comes from the brief and needs no manual tag.

Proposed temporary TradesViz Research section uses Number conditions for per-trade values, never tags. Candidates are BB Tramlines and NWE centreline rates (% per bar), distances to BB midpoint and NWE centreline (ATR), and bars to first favourable SMA10 and NWE flips. Define observation time and lookbacks before collection. Keep subsequent flips separate from decision-time data. Record no flip separately from missing data. Test filter and export in Plan trades on a copy first. Archive and verify values with trade identifiers and definitions before retiring conditions. Deleting conditions removes historical stats across that template. No template changes made.
- 14 Dec (later): TZ "RESEARCH" section in the SID Trade Plan (David + ChatGPT TZ setup) — research columns added to the capture list: Tramlines slope (%/bar, SID Tramlines v1.7 len 10 at signal bar); NWE centreline slope (%/bar); distance to BB(20) mid (ATR14, signed + = room in trade direction); distance to NWE centreline (ATR14, signed); bars until SMA10 turns with the trade; bars until NWE turns with the trade (blank if never before exit; known only after the trade).

### 14 December 2026 — TradesViz SID Research saved and reopened

Global Account Settings → Notes, Plans & Rules → Manage Trade Plans → Plans List → SID Research. Separate nondefault copy of SID numerical pilot. Retains SID prior DI gap, SID prior ADX and SID STB ID. Verified nine Number fields. No trades linked or answers populated on the copy. Exact RESEARCH titles and capture definitions follow.

- Tramlines rate (%/bar) — signal candle SID Tramlines v1.7, length 10, plotted regression slope × 100 / close.
- NWE centreline rate (%/bar) — 100 × (signal centreline − preceding centreline) / signal close.
- Distance to BB midpoint (ATR) — direction × (BB20 midpoint − signal close) / ATR14.
- Distance to NWE centreline (ATR) — same using signal NWE centreline. Direction is +1 long and −1 short. Positive distance means favourable room. Rates retain chart signs.
- Bars until SMA10 flips and Bars until NWE flips — separate counts after entry to first favourable turn (up long, down short) strictly before exit. Leave blank if none. Track unavailable data separately in the source. Never treat these outcomes as signal inputs. Plan trades filter/export verification awaits populated records.

### 14 December 2026 — Permanent SID Trade Plan

Renamed SID numerical pilot in place to SID Trade Plan. Original template ID and all ten Paper Trading plan instance IDs verified via MCP after save. All 30 stored answers matched the backup in analysis/live-trades/SID_pilot_before_2026-12-14.json. SID Research remains a separate unused copy. Default assignment remains off. Trade-specific titles may still say SID numerical pilot.

26 Number fields and two Category fields plus four headings. Original SID prior DI gap, SID prior ADX and SID STB ID retain their prior meanings. EXIT contains Stop Category (RSI50, Hit Stop, Manual, Stutter, Hit Target, Hit Demand). SIGNAL CANDLE contains ADX and 1-bar change, DI+ and DI-, DI gap and 3-bar change, ATR %, Gap/ATR, RVOL, ATR distances to SMA50 and SMA200, SMA50-200 gap and 5-bar change, MACD histogram and 3-bar change. MARKET REGIME contains SPY vs SMA200 (%), VIX and Regime support (Supports / Does not support). RESEARCH repeats the six definitions above. New fields unpopulated. Confirm change windows with the data provider before backfill. Candle, pattern, NWE and SMA10 observations remain manual tags. Sector comes from the brief.

### 14 December 2026 — Claude review of the SID Trade Plan field set
Agrees with the structure, the Stop Category list and the six RESEARCH definitions. Points raised for David before backfill:
1. SECTOR: David wants it per trade; add a Category field (Supports / Does not support) like Regime rather than relying on the brief (the brief archive does not cover every past entry).
2. MACD histogram and its 3-bar change: store as % of close ((MACD − signal)/close × 100, as the strategy's "MACD Hist%"), not raw price units, so tickers are comparable.
3. Sign conventions to state for: ATR distances to SMA50/SMA200 (proposed chart sign: (close − SMA)/ATR14, + = above) and SMA50–200 gap and 5-bar change ((SMA50 − SMA200)/ATR14).
4. Regime rule to state: SPY above its 200-day = Supports a long / Does not support a short, and the reverse (VIX recorded alongside).
5. Bars until flips: 0 if the line is already moving with the trade on the signal candle.
Optional addition: signal-candle Body (|close − open|/ATR14) — the only candle-size measure with a clear backtest effect (longs, fewer stop-outs).
Data definitions for backfill: RVOL = volume / SMA30 of prior 30 volumes (RVOL-Z v2.1); ATR % = ATR14/close × 100; Gap/ATR as SID Trading Signals Pro v8.5.27; DI/ADX as ADX and DI Wilder Table v3.4 (len 14); all at the signal-candle close (STB opened_on = US signal date).

### 14 December 2026 — Permanent SID Trade Plan review implemented

Saved and reopened the original template with 27 Number fields, 3 Categories and 4 headers. Verified all 10 linked plan IDs and 30 original answers against the pilot backup. No backfill or default change. These are capture definitions, not automatic calculations.

- MARKET REGIME includes Sector support and Regime support, each Supports / Does not support. Sector support is directional, distinct from industry name. Follow 17 November SPY and sector ETF 3-day rule. Use Supports for supported and Does not support for unsupported. Pending David's choice leave Neutral unassigned, keep neutral distinct from missing externally. If no reliable historical inputs leave blank.
- Regime support uses SPY signal close above SMA200 for long support and below for short support. Opposite readings do not support. Leave equality or unavailable inputs blank. VIX recorded separately.
- MACD histogram (% of close) = H = 100 × (MACD line − signal line) / close. MACD Hist% change (3 bars, pp) = H[t] − H[t−3] in percentage points.
- Close minus SMA50 (ATR) and Close minus SMA200 (ATR) = (close − respective SMA) / ATR14. SMA50 minus SMA200 (ATR) = G = (SMA50 − SMA200) / ATR14. SMA50-200 gap change (5 bars, ATR) = G[t] − G[t−5]. Each observation uses its own denominator. Positive means above regardless of trade side.
- RESEARCH includes Signal candle body (ATR) = abs(close − open) / ATR14. For each flip count, use 0 if favourable on signal candle, otherwise count to first favourable turn after entry before exit. Blank for no turn. Keep unavailable inputs separate in source. No new trading rule.
- 14 Dec (later): David approved all five review points and the Body (ATR) addition. Template changes to be made by ChatGPT in TradesViz; Claude to produce the backfill once the template is updated.

### 14 December 2026 — Sector support finalised and STB migration handoff for Claude

David approved Neutral. Saved and reopened SID Trade Plan, verified all ten original plan IDs and 30 original answers. Sector support now has Supports, Does not support, Neutral. This supersedes the earlier pending instruction. Use the 17 November rule at US signal close. For SPY and the sector ETF use three-session returns (four closes). Both favour the trade = Supports, both oppose = Does not support, mixed or either within ±0.3% inclusive = Neutral. Missing or unreliable inputs stay blank with reason in source_notes. Regime support stays binary using SPY vs SMA200. No backfill performed.

Proposed handoff for Claude in Trading Indicators/analysis/live-trades/SID_Claude_backfill_template.csv. One row per SID trade, exact STB trade_id as text, original portfolio/symbol/side and dates, explicit US signal date (YYYY-MM-DD). Preserve precision, plain numeric percentages, blank missing inputs. Record source gaps, ambiguous dates and flip outcomes in source_notes. Keep signal readings separate from prior-session pilot values. STB supplies Stop Category and annotations separately. No need to recreate executions.

Migration proposal only. Keep source exports and a dated TradesViz snapshot. Reconcile overlaps by portfolio and trade_id, flag conflicting revisions. Match existing TradesViz trades first via verified IDs or symbol, side, dates, quantity and prices, checking timezone, fees, splits and partial fills. Flag unmatched and ambiguous cases. Keep SID separate from LORP and open positions separate from closed. Preview ten pilot updates and compare after approved load before expanding. Do not overwrite pilot fields or duplicate trades. No import or write permission granted by this note.

### 14 December 2026 — SID-only STB reconciliation, pending David's decisions

Trading Indicators/analysis/live-trades/SID_reconciliation_2026-12-14 contains SID_review.html (interactive review, save copy or export SID_decisions.csv), SID_comparison.csv, Paper_unassigned.csv and source snapshots. Updated swingtradebot-trades-all-2026-12-13.csv supersedes (1) with the same 55 IDs but 47 changed entry tag cells and 4 changed exit tag cells. 21 longs and 34 shorts, all closed. Read-only Paper Trading snapshot of 107 trades including one opened December 2025. No journal or template changes. Use permanent SID Trade Plan and preserve all ten linked plans. Nine agree on core trade measures and IHF has different exit dates.

28 exact on side, dates, inferred size, entry/exit prices, net P&L, status and costs. 27 for review including 4 uncertain identities (F, PFE, TGT, CYTK), 3 further side conflicts (June OZK, HPQ, HPE), open DKNG/MS, 4 without counterpart (CNOB, June BPOP, PCG, HROW), 9 price/size, 4 dates only and October INTU dividend. TGT also has a direction conflict. No automatic source precedence. 56 unassigned TV trades including 28 opened from 22 May. Do not assume SID membership. Never fill a corrected signal date from TV calendar dates alone. Keep Claude's values keyed to STB ID and explicit US signal date. Check any date or side changes before using them. No import until reviewed.

- **14 Dec 2026 — SID Trade Plan backfill produced (Claude).** `Trading Indicators/analysis/live-trades/SID_Claude_backfill_2026-12-14.csv` — 55 SID trades, template column order, one row each, trade_id as text. Signal-candle values at STB opened_on (= signal_date_us). Sources: TV "SID Backfill v1.0" v3 (ATR %, SMA distances, gap change, MACD H% and 3-bar change, Tramlines/NWE rates, BB/NWE distances, body, flip counts); DMI file (ADX, DI, changes); Gap/ATR + RVOL lookup (signal value, else open-setup value, else blank — 10 blank); SPY/VIX/sector ETFs from local price files extended with TV closes to 9 Dec. Sector support 18 Supports / 6 Does not support / 31 Neutral; Regime 19 Supports / 36 Does not support. Flips blank where no favourable turn before exit (SMA10 32, NWE 39). Notes flag non-signal entries, 27 Nov half-session RVOL, EMBJ split. Builder: `build_sid_backfill_2026-12-14.py`. Not loaded into TradesViz.

### 14 December 2026 — Claude backfill reconciled locally, no TradesViz changes

In Trading Indicators/analysis/live-trades/SID_reconciliation_2026-12-14 see SID_backfill_review.html, SID_merged_review.csv and SID_Claude_questions.csv. All 55 unique IDs agree on portfolio, symbol, side and both STB dates. 27 trade exceptions remain for David. Of 28 exact core matches, 14 have input flags and 14 are unflagged preview candidates. Keep prior pilot fields separate. No live import, automatic corrections or new plan. Existing review decisions can be reconciled by ID.

Claude to check 22 rows with input flags (8 overlap trade exceptions). All signal_date_us values are STB opened_on. 38 signal, 7 setup, 6 earlier and 4 no setup per backfill. Of 44 dated archived scans, 13 show same-side signal vs non-signal backfill. Check indicator versions and conventions before selecting values. AMGN and October BPOP show 0.01 Gap/ATR differences. Review sector proxy choices for TTI, SIRI, EMBJ, BA, TGT, PAGS and NTES against STB and the intended TradingView taxonomy. Do not silently remap. FDL +0.3046% supports on unrounded prices. Retain EMBJ split and three half-session flags. Blank SMA10 (32) and NWE (39) flip counts are documented non-turns, distinct from zero. Recompute affected fields if David changes dates or side.
- **14 Dec 2026 — Backfill v2 (`SID_Claude_backfill_2026-12-14_v2.csv`, supersedes v1) after ChatGPT audit.** (1) Signal date confirmed: for 13 trades flagged "no signal" by a v8.5.27 re-run, the archived brief (v8.5.12–v8.5.22, live at the time) shows a same-side SID signal on STB opened_on, so measurement date stands. The v8.5.27 re-run differs on position/setup state (e.g. HAE: re-entry exit on 18 Aug wipes the same-bar OB touch, so no setup by 31 Aug; v8.5.17 had it armed, SL 109.57). Notes now cite the archive; Gap/ATR filled from archive for TGT 1.98, EMBJ 2.10, HAE 2.07, ANF 2.13, TARS 3.86, TJX 1.83; BPOP 1.94, AMGN 1.32 aligned to archive; GLD blank (archive 0.0000). (2) Four true off-signal entries flagged "exclude from rule-setting": TTI, XOM, MSFT, PAGS. (3) Sector ETF now from STB sector (adds XLP, XLC) instead of brief sector-map.json: changed TTI Supports→Neutral, PAGS and NTES Neutral→Supports. Totals Sector 19/6/30, Regime unchanged 19/36. (4) 27 Nov half-session RVOL kept raw, flagged exclude from RVOL thresholds. **Open:** brief `sector-map.json` has wrong entries (BA=Tech, TTI=Materials, TGT=Discretionary) — same fix needed in the brief.

### 14 December 2026 — First 14 SID plans populated and verified against v2

Paper Trading only. Updated AAL, ALKS, FDL, FSLY and ETON. Linked nine new SID Trade Plans to existing MAGS, YUM, JKHY, TLTW, LH, MMM, XOP, MIDD and VTRS trades. 19 plans now linked, including five outside this batch with unchanged answers. No execution, date, tag or template changes. David confirmed Hit Stop for MMM and ALKS over legacy tags and TradesViz authoritative for MMM dates (10–13 Aug 2026, same as v2). Original 30 pilot answers retained. Prior-session ADX and DI gap left blank on nine new plans. Verified 345 supplied readings and 19 intentional no-flip blanks across the 14 plans, plus IDs and Stop Category.

Under analysis/live-trades/SID_reconciliation_2026-12-14 use SID_master_v2.csv for current local status, SID_verified_14.csv for readback and SID_changes_v2.csv for 11 field changes outside this batch. V2 supersedes v1. 27 trade issues, six exact trades with research caveats and eight further candidates (SIRI, AEP, AMGN, HAE, ANF, TARS, October OZK, TJX) remain outside this load. No additional writes authorised. Older interactive review has v1 research notes. Use STB IDs to join decisions.
- **14 Dec 2026 — Brief sector fix (closes the open item above).** `scripts/analyse-brief.cjs`: Sector Support verdict, sector name and sector ETF now use the STB sector first (same path as the Sector 5D column since 6 Dec), TradingView classification only as fallback. `data/stb-sector-map.json` seeded with 40 traded tickers from the STB export (source "STB trades export"; STB blocked live fetches from the VM) — BA→XLI, TTI→XLE, TGT→XLP, PAGS→XLK, EMBJ→XLI, SIRI/NTES→XLC. `node --check` OK; sid-triage tests 38 pass / 2 fail, same 2 failures before the change (CAP/data-gap triage, unrelated). Takes effect from the next brief; uncached tickers still fill at up to 15/run.

14 Dec 2026 — Removed SID prior DI gap and SID prior ADX from permanent SID Trade Plan after verifying backups in analysis/live-trades/SID_reconciliation_2026-12-14/SID_prior_fields_backup.csv and SID_before_removing_prior_fields.json. All 19 linked plan IDs, trade links and remaining answers verified unchanged. Retain SID STB ID, signal ADX and DI gap. Do not recreate the two pilot fields during migration. The old pilot snapshot check expects retired fields and is historical only.

### 14 December 2026 — TradesViz SID v2 second batch
Paper Trading. Added SIRI, AEP, AMGN, HAE, ANF and TARS. Updated existing October OZK and TJX. Verified one plan per trade and all 208 v2 fields including intentional blanks. 22 trades with backfill, 25 linked. HAE 4088 Stop Category pending (Manual and Stutter tags). OZK 5305 uses STB Manual pending confirmation. AEP Hit Target, remaining five RSI50. Reconciliation copy in SID_reconciliation_2026-12-14/SID_master_v2_after_22.csv.

14 December 2026 correction. David confirmed HAE 4088 as Hit Stop, saved in TradesViz. OZK 5305 (1–6 October) remains Manual in TradesViz pending David’s review. Treat this trade as unconfirmed.

14 December 2026 — SID migration review. 43 of 55 linked in Paper Trading, including two open trades. 21 additional plans verified against intended answers, 12 held. No execution changes. Use analysis/live-trades/SID_reconciliation_2026-12-14/SID_single_review_2026-12-14.csv for outstanding checks, withheld fields and provisional OZK 5305. Earlier candle audit on STB dates (60 during, 16 exit additional occurrences) included for review only. No candle tags added. Retain STB for daily signals.

OZK 5305 review, 14 Dec 2026. Archived SID55_scan_coverage.csv confirms a 1 Oct US long signal on indicator v8.5.18 (no weekly gate). Cached daily OHLC shows 1 Oct high 46.425, 2 Oct high 47.205, 6 Oct low 44.19. Recorded 47.20 fits 2 Oct, 45 stop reachable 6 Oct. Execution date and exit reason remain unconfirmed. Current strategy 10.5.28 Pine v6 and indicator 8.5.27 default weekly gate blocks 1 Oct on this series, 6 Oct daily RSI falling rules out fresh long signal. Check exact chart marker/version before changing any records.

OZK 5305 photo clarification (14 Dec). Blue up arrow 1 Oct 2026 reads 22 @ 46.89. Red down arrow 6 Oct reads 22 @ 45.00. The photo does not establish a new SID long signal on 6 Oct or the source of the arrows. Entry differs from STB and TradesViz 47.20 and is above cached 1 Oct high 46.425. Check original paper fill timestamp, price and chart session before editing. Keep October OZK provisional.
- **14 Dec 2026 — Version-of-record safeguard (David: "make sure this NEVER happens again").** Cause: the backfill's signal status came from a v8.5.27 re-run, but trades were taken under different rules (MACD cross 25 Aug–28 Sep; no weekly filter before 12 Oct; stutter exits before v8.5.25). Fixes: (1) new `SID_VERSION_REGISTER.md` (repo root) — version, brief dates, entry trigger, weekly filter per period, built from the archived briefs; (2) rule added to repo `CLAUDE.md`: past SID trades are judged from the archived brief for that night, any current-code re-run must be labelled "current-rules re-run"; register row added the same day as any rule change; briefs never pruned (checked: no script deletes them); (3) backfill v3 (`SID_Claude_backfill_2026-12-14_v3.csv`, supersedes v2, values identical) adds "Rule set at entry" to every trade's notes. Crossover-rule trades are 8, not 6 as first stated: EMBJ (v8.5.16), GLD, TGT, HAE, XOP, MIDD, ANF, TARS (v8.5.17). Suggest a TradesViz "Rule set" field for new trades (ChatGPT to add if David agrees).
- **14 Dec 2026 — Future (David):** once TradesViz trading rules are established, add a recommended GO / NO-GO per SID candidate to the brief. Prerequisites: rules validated on version-of-record data (register + archived briefs), Claude read access to TradesViz (custom connector https://mcp.tradesviz.com/mcp, read-only — David setting up).
- **15 Dec 2026 — STB vs TradesViz record check** (`Trading Indicators/analysis/live-trades/SID_reconciliation_2026-12-14/STB_vs_TZ_verdict_2026-12-15.csv`). David entered TZ a month+ later and "corrected" dates to what the (repainting) chart showed. Checked against TV daily bars + archived briefs: STB right on 17 of 22 discrepancies (incl. OZK/HPQ/HPE sides, TGT, F, PFE, CYTK entries, BA/BPOP/SUPN/AIZ/RGEN). TZ right: INDI exit 5 Jun. Neither: IHF exit = 4 Dec, F exit price = 5 Jun close. Open: TTI entry date, SBUX exit date, OZK prices fit 17 not 16 Jun, IYH exit 3c above high, FLQM shares 28 vs 29. TZ to be corrected from STB (ChatGPT/David).
- **15 Dec 2026 — Record check resolved (David).** Date convention: David records in AU dates, so a US Friday shows as Saturday; exits are limit orders entered only after TV fills them, often the next candle (a US Monday = AU Tuesday). One-day / weekend offsets in exit dates are therefore NOT errors. Final: STB correct for all discrepancies except SBUX exit = 12 Jun (TZ). Confirmed TTI entry 22 May, OZK 17 Jun AU = 16 Jun US. Still open: IYH exit 68.55 (3c above 16 Jul high), FLQM 28 vs 29 shares. For analysis: compare dates within ±1 trading day and weekend-adjusted before calling a mismatch.
- **15 Dec 2026 — Record check closed.** IYH exit 68.55 filled 17 Jul (inside 67.72–68.91); FLQM 28 shares (David). STB is the record for all SID trades except SBUX exit 12 Jun.

15 Dec 2026 — STB_vs_TZ_verdict_2026-12-15.csv merged by STB ID and symbol into SID_single_review_2026-12-15.csv. 22 decisions across 19 trades. June OZK only, October OZK unresolved. SBUX and IYH entry differences remain. Preserve original dates and distinguish AU dates from US sessions. No live changes applied.

15 Dec 2026 — October OZK 5305 supersedes earlier STB price. David confirmed TradingView fills 22 shares at 46.89 to 45.00, gross loss 41.58. Hit Stop for analysis, manually exited just before stop. Limit order prices can differ from actual fills. Retain AU date convention. STB entry precision accepted per record check. MS now closed at 168.64, DKNG still open in TradesViz. See SID_review_after_OZK_2026-12-15.csv. No live edits in this review.

15 Dec 2026 candle audit. SID_candle_review_15Dec.csv and SID_candle_dates_15Dec.csv. Reproduced all 102 archived detections (3 bars, 5% doji). Of 60 during and 16 exit additions, 55 and 11 respectively match current TradesViz calendar phases. June 8 F candles provisional outside if 5 June US exit. IYH July 17 Bearish Harami and Inverted Hammer on reported fill date. Separate signal from fill. No journal changes.

15 Dec 2026 — Paper Trading journal verified. CNOB and June BPOP Stutter, PCG RSI50, HROW Manual added. DKNG closed 8 Dec 18 at 17.56 Manual. Brisbane midnight placeholders. CNOB initially saved by Enter before preview approval with wrong timestamps, corrected in place after confirmation. 47 linked SID plans. CRSH and XOM RSI50, MSFT and RGEN Stutter (RGEN also hit stop), SUPN Manual. Other execution discrepancies unchanged. SID_review_after_executions_2026-12-15.csv.

### 2026-12-15 — SID Paper Trading reconciliation
Corrected TTI, F, June OZK, PFE, HPQ, HPE, TGT and CYTK in place. Verified 55 unique plan links and 55 distinct STB IDs. All 26 mapped fields per new plan matched SID master v2 including blanks. RSI50 for TTI, F, June OZK, HPE and TGT. Manual for PFE and HPQ. Hit Stop for CYTK. TGT exit 157.0521. TTI off-signal, Gap/ATR blank, exclude from rule-setting. October OZK unchanged. Preserve separate review items and distinguish Brisbane journal dates from US signal sessions, especially Ford.
Review file in Trading Indicators/analysis/live-trades/SID_reconciliation_2026-12-14/SID_review_55_linked_2026-12-15.csv

### 15 Dec 2026 — SID next-candle replay
The 22 Check rows in SID_review_55_linked are inherited flags, not 22 decisions for David. Use confirmed STB values with recorded exceptions including October OZK 46.89 and IYH July 17. MS closed. This analysis made no journal edits.
See analysis/live-trades/SID_reconciliation_2026-12-14/sid_path.py and path_summary.csv, path_daily.csv, path_results.csv, path_audit.csv. Equal-weight gross percent returns. Exclude TTI and PAGS from rule research and EMBJ for split. Journal comparison only replaces exits strictly earlier than recorded session proxy (52 trades). Model uses first RSI50 passage or initial stop breach, next open (47 complete through Dec 11). US bars keyed to recorded dates with candle audit exceptions. Next open is a proxy for limit execution. No entry rules re-run. NWE reached before BB 14 times each side, never BB alone first before model exit. First-day NWE failure applied to every modeled long. ASST dominates long opposing candle improvement. Short reversal improved model but not recorded exits. No new gate.

### 15 Dec 2026 — Live verification and historical next-open replay
Paper Trading only. Updated 13 SID records in place. TZ_verified_55_2026-12-15.csv in analysis/live-trades/SID_reconciliation_2026-12-14 supersedes the old Check queue for fills and categories. Readback matched all 55 distinct links, STB IDs, sides, Brisbane dates, shares, prices and Stop Categories with agreed exceptions. No subjective SMA10 tags changed. No new research values inferred.
Historical study in analysis/live-trades/sid_historical_paths.py with SID_large_summary.csv, SID_large_daily.csv and SID_large_trades.csv. Archived weekly-gated baseline, 42 symbols, Jan 2020 to Jun 2026. Fixed entries, 456 longs and 675 shorts. Completed bar including first holding day, next open on every exit including RSI50 and stop breach, 0.26 percentage point cost. Model limit fills separately. SMA10 directional rate = 100 times daily SMA10 change divided by close, sign reversed for shorts. After a favourable slope test adverse moves beyond 0, 0.05, 0.10 and 0.20 percent per bar. No reliable exit threshold. All tested early exits reduced mean long return. Short half giveback after 1 percent MFE improved mean by 0.135 pp but excluding AEHR gave -0.028 pp. No production changes.

### 15 Dec 2026 — SID signal selection and conditional warnings
Analysis in analysis/live-trades/sid_entry_selection.py and selection_*.csv. Same archived 1,131 weekly-gated entries, signal close data, next-open execution, 0.26 pp costs. Fixed trades, no replacement entries. DI and NWE are adverse signed values, positive for buyers and rising NWE on shorts, sellers and falling NWE on longs. H/L in order ADX >=25, adverse DI >=15, adverse NWE >=0.5% per candle. Early through 2023, later from 2024. Confirmation uses directional repo32 patterns with trend 3 and 5% doji, Hammer and Inverted Hammer separate. Warning groups measured at first warning, profitable means pre-cost close above entry for longs or below for shorts. Later period is a stability check on known data. Bootstrap limits resample symbols. No live rule changes.
Shorts with ADX >=25, flat/falling and buyer lead below 15 averaged +0.406% (174), only +0.085% later. HHH shorts -2.14% (98), HHH longs +2.57% (142), HHH longs with bullish confirmation +4.61% (46). Candidate ranking evidence only. Earlier visual SMA tags not used.

### SID entry context | 15 December 2026

Historical research only. No journal or strategy changes. Uses the same 1,131 fixed trades, 42 symbols, Jan 2020 to June 2026. Signal close inputs, following open entry and next open after RSI50 or stop breach. 0.26 percentage point cost. No limit-fill simulation or replacement signals. Early through 2023, late from 2024. Both periods already seen.

See analysis/live-trades/SID_context_notes.md and context_summary.csv.
Short174 (ADX at least 25, flat or down, buyer lead under 15) averaged +0.406%, later +0.085%. No reliable improvement from adding the tested filters. Across 675 shorts a rising three-bar histogram percentage selected 59 at +0.949%, later +0.185%, only nine within short174. Research only.
Long59 (NWE falling at least 0.5% per bar with bullish confirmation) averaged +4.09%, but +1.07% with equal signal-date weighting and +0.79% without 24 March 2020 and 9 April 2025. Long46 also requires ADX at least 25 and seller lead at least 15. It retained +1.73% without those dates. Same-side signal count is exploratory, based on all 1,134 archived baseline signals in this universe before replay exclusions.


15 Dec 2026 — Signal counts deprioritised. In the 42-symbol sample excluding the two exceptional dates, matching SPY 200-day regime and sector three-day direction gave -0.08 pp for multiple vs single long signals, +0.13 pp adding SPY three-day direction. Short evidence exploratory. Use clustering as research context, no new journal field or gate. See analysis/live-trades/breadth_check.csv and sid_breadth_check.py.

### 15 Dec 2026 — Questions for Claude before further SID testing
David asked whether signal counts duplicate SPY and sector context. No additional field proposed. Keep date clustering in the analysis. Review the next tests especially for shorts. A rising three-bar MACD histogram as a percentage of close selected 59 of 675 shorts (+0.95% vs -0.31% overall), just nine in the 174 shortlist. Check whether the last bar is already turning, whether shrinking DI control and slowing adverse NWE add information, and whether directional candles help within each group. Distinguish MACD line from histogram. Challenge multiple comparisons, date clustering, proxy fills and whether a new independent sample is needed. Keep existing SID rules and tags unchanged.

### 15 Dec 2026 — Follow-up for Claude on SID entry timing
Files in analysis/live-trades: sid_turns.py, turn_inputs.csv, turn_summary.csv, turn_sensitivity.csv. Same 456 longs and 675 shorts, 42 symbols, 2020 to June 2026, fixed entries and RSI50/stop next-open exits, 0.26 pp costs. No limit fill simulation or production changes. Early through 2023, late from 2024. Known retrospective sample, overlapping tests, no independent validation.
- Short174 requires ADX >=25 flat/falling and DI+ minus DI- below 15. LongHHH requires ADX >=25, seller lead >=15, NWE falling >=0.5% per bar. Candle yes means directional repo32 signal pattern, 3 bars, doji 5%, hammers separate.
- Against3 means MACD histogram percent of close moved against trade vs three sessions earlier. Turn means last day moved with trade. 58/59 shorts met both but 674/675 already had a falling histogram. Raw histogram result similar, five-bar window failed. Do not create another tag.
- DI3 is reduction of opposing lead over three bars. Of 174 shortlisted shorts, 19 with contraction strictly between 0 and 5 points averaged +1.61%, 8 in later period. Under 7 points 44 averaged +0.95%. Treat as exploratory. 
- Slow3 is directional change in one-bar NWE slope vs three sessions earlier, percentage points per bar. Positive means improvement. Slow tests also require still adverse. 660/675 shorts and 450/456 longs slowed. Above 0.5 pp slowdown, shorts averaged -2.90% (65), longs +2.92% (132). Compare ATR and initial slope before attributing to deceleration.
- Ex_two removes 24 March 2020 and 9 April 2025. LongHHH confirmation advantage narrows from 4.61 vs 1.59 to 1.73 vs 1.50. Review concentration and separate independent sample before using a filter. Equal_date weights each signal date equally. Ex_best removes one largest winner.
- **15 Dec 2026 — Claude review of ChatGPT's 15 Dec SID entry studies** (`Trading Indicators/analysis/live-trades/SID_Claude_review_of_ChatGPT_tests_2026-12-15.md`): drop Against3/turn tag, DI3 band, Slow3, Short174, Long59 candle confirmation, large-trade early exits. HHH long (ADX≥25, seller lead ≥15, NWE falling ≥0.5%/bar) watch only: 0.42 ATR vs 0.12 (CI +0.10..+0.69) but ex two crash dates CI crosses 0, top-3 dates = 62% of profit, much of the % edge is higher ATR%.
- **15 Dec 2026 — Weekly cap test (Claude, 1,131 trades, random pick within week, 200 runs).** Cap 1/2/3/5 per week: avg per trade 0.28% (none) → −0.13 / −0.02 / 0.03 / 0.16; worst week ≈ unchanged (−0.5 to −0.7 stakes); lower drawdown only from fewer trades. Busy weeks were the profitable ones (crash rebounds); in weeks with ≥4 signals only 17% were all-win or all-lose. No weekly cap recommended; David trades 1–2/day by discretion anyway.
- **15 Dec 2026 — ATR Stop Loss Finder v2.10 (position size, replaces STB's calculator).** Shares = floor(account × risk% ÷ (close − SID stop)), halved when ATR% ≥ 5 (8 Dec rule); shown at 0.25% and 1% risk (David's range). Default account $10,000 — David to set his real figure in Inputs. Verified VSXY 14 Dec: stop 68, close 80.29, 1% → 8 → ½ = 4. Pending install on SID and LORP layouts.
- **15 Dec 2026 — SPY direction vs SID outcomes (Claude; 1,131 trades + 3,530 longs on 350 independent tickers; month-clustered 90% CIs, ATR units).** SPY direction AT ENTRY (3-day ±0.3% = the Sector Support SPY leg, 10-day, SPY vs 200-day) shows no reliable effect for longs or shorts — every CI spans zero. Longs did *better* with SPY below its 200-day (+1.88% vs +0.63%; independent set +1.96% vs −0.32%), driven by crash rebounds, not significant. Shorts with SPY below 200-day: 63% win vs 47% but n=71, CI spans zero. What SPY does DURING the trade correlates strongly with the result (longs r≈0.5, shorts r≈0.3) — trades ride the market, but SPY's prior direction does not predict it. Conclusion: 'trade with SPY direction' is not corroborated as an entry filter; keep Sector/Regime support as context only.
- **15 Dec 2026 — Sector ETF direction vs SID outcomes (Claude; same data, STB sector → SPDR ETF).** Sector 3-day WITH a long: 42-symbol set +1.51% vs +0.51% (ATR CI +0.003..+0.73, borderline) but NOT replicated on 350 independent tickers (+0.40% vs +0.84%, CI spans 0). Shorts: no reliable effect. Ticker lagging/leading its sector over 3 days: no effect. During the trade, results track the sector a little more than SPY (longs r 0.59 vs 0.49 on 42 symbols, 0.44 vs 0.42 independent; shorts 0.39 vs 0.29). Conclusion: sector direction at entry is not a usable filter either; Sector support stays context only.
- **15 Dec 2026 — Per-ticker seasonality vs SID outcomes (Claude).** For each trade, the ticker's own 10-day move from the same calendar date in up to 10 prior years (min 5, no look-ahead). 42 symbols (443 longs / 667 shorts with enough history) and 350 independent tickers (2,251 longs): seasonal tailwind, strong tailwind (≥70% of years) and strong headwind make no reliable difference — all CIs span zero; correlation with trade result ≈ 0.01–0.02. Strong 'tailwind' shorts were if anything worse (−1.68% vs −0.15%, n=66). Conclusion: per-ticker seasonality is not a usable SID factor (consistent with the 21 Nov view that Q2 seasonality is noise).
- **15 Dec 2026 — Seasonality itself vs SID (Claude, follow-up to David's Forecaster.biz point).** Plain buy-and-hold on 350 tickers, 10,080 random dates: windows up in ≥80% of the prior 5–10 years were up 60% of the time next year (vs 54% base), avg +1.34% vs +0.63% over 10 days (20-day: 60% vs 56%). So seasonality is real but much weaker going forward than the historical hit rate suggests (80% → 60%), and correlation is tiny (0.02–0.04). It does not carry into SID trades, whose result is set by the bounce to RSI 50 / stop over ~8 bars. Seasonality may suit hold-through-the-window trades (LORP-style), not SID.
- **15 Dec 2026 — When does SID mean reversion work? (Claude; 1,131 trades + 3,530 independent longs; month-clustered 90% CIs.)** Calendar: no reliable season — best quarter flips between datasets (Q1 best on 42 symbols, worst on independent) and month-of-year results don't persist from 2020–22 to 2023–26 (corr −0.36 / +0.28). Market state matters more: (1) choppy SPY (20-day trend efficiency bottom third) is the best long environment on both sets (+0.33 ATR, CI +0.06..+0.59; independent +0.20, CI −0.05..+0.39 — consistent but borderline); (2) VIX ≥ 30 panic rebounds give the largest long gains (+3.5% / +2.5%, ~70% win) but with the bigger losses already noted (21 Nov regime study); (3) shorts do worst when SPY is trending (−0.32 ATR, CI −0.64..+0.03). Not adopted; candidate brief context: SPY choppy/trending label.
- **15 Dec 2026 — FOMC decisions vs market and SID (Claude; TV economic calendar, 52 decisions 2020–Jun 2026).** Market: SPY moves more on decision days (avg 1.02% vs 0.85%) but direction is a coin flip (48% up); the decision type does not predict it (cuts −0.68% avg on the day — mostly crisis cuts; hikes +0.28%) — expectations are priced in, surprises/statement drive the move. SID: SHORTS with an FOMC decision in the first 3 days of the trade did clearly worse (−2.23% vs −0.10%, win 38% vs 50%, ATR CI −1.00..−0.28, n=69, 42-symbol set only — needs replication on another short sample). Longs: no consistent effect (42 symbols better, independent set worse, CIs span 0). Candidate: macro-event flag (FOMC, then CPI/NFP to test) for shorts, like the earnings flag. Week of 15 Dec 2026: FOMC already 9 Dec (hike 4.00→4.25); this week PPI (15th), Retail Sales (16th), Housing starts/permits (17th).
- **16 Dec 2026 — CPI / NFP / FOMC vs SID (Claude). Dates: BLS release archives (CPI 79, Employment Situation 79) + TV calendar (FOMC 53), 2020–2026. Three samples: A 1,131 trades/42 symbols (ATR units), B wide set 2020+ excl. those symbols (60 tickers, 1,715 trades, %), C 3,530 independent longs (ATR units); month-clustered 90% CIs.** Market: CPI and NFP days move SPY slightly more (0.95% / 0.94% vs 0.85%) but direction is a coin flip (54% / 50% up, avg ≈0). SID: (1) Shorts with FOMC in the first 3 days worse in both short samples (A −2.23% vs −0.10%, significant; B −1.27% vs −0.68%, not significant) — partial replication. (2) Longs with ANY of the three releases in the first 3 days: worse in B (−1.71% vs +1.29%, significant) and C (−0.93% vs +1.47%, CI −1.18..+0.03) but not in A (+1.25% vs +1.11%). (3) Individual CPI/NFP effects contradict across samples (e.g. CPI longs A +2.00%, B −1.48% significant, C flat) — noise. Conclusion: no predictable market direction from the releases; weak but mostly consistent sign that SID trades entered just before a major release do worse — candidate context flag 'macro event in next 3 sessions' (FOMC/CPI/NFP), not a rule.
- **16 Dec 2026 — Outstanding SID requirements (ChatGPT request, David endorsed) — progress.** Entry, sizing and exit rules unchanged; all new items observational.
  - **Macro-event line (approved):** `scripts/macro-events.py` → brief-DATE-macro.json; SID market header shows high-impact US events for the next 3 sessions (TV calendar, high importance + PCE/PMI/ISM/GDP that STB rates HIGH), ⚑ on FOMC/CPI/Jobs with a "consider half size or waiting a day" note. Note: TV dates Core PCE 23 Dec; STB shows 18 Dec — sources disagree.
  - **1. HHH log — OK.** 16 Dec run: 0 SID long signals in the scan or brief (2 shorts only), so nothing to log — correct. Gap closed: long signals present in the brief but not in the SID scan (e.g. alert-only) are now evaluated and logged too (stop derived from Gap/ATR, flagged). Yahoo fix: the just-closed session's bar is often empty for hours — now filled from Yahoo's session data so HHH doesn't read "?" at 07:25. Selftest 13/13 pass.
  - **2. Open-trade data — cause found.** `Trading Indicators/data/open_trades.csv` holds only a header (symbol,entry_date,exchange,strategy) since 10 Nov, so the stress-risk line and any open-position view had no data. Fix: daily Claude scheduled task reads TradesViz (connector) and writes the file with direction, entry, stop, shares, currency (runbook `docs/SID_DAILY_TRADESVIZ_SYNC.md`). **Pending David's approval of the scheduled task** (blocked by auto mode). TradesViz stop/target read (`read_trade_targets`) is not in the connector's current scope — fallback `scripts/sid-stop.py` recomputes the SID stop from prices.
  - **3. Open SID Positions section — built.** `scripts/open-positions.py`, appended to the brief tables: days, P&L %, R, RSI signal→now and % of the way to 50 (negative = deteriorating), opposing DI lead signal→now, NWE and SMA10 direction vs the trade, sector ETF 3-day move, MFE / MAE, giveback, BB mid / NWE centre touched since entry, stop distance (ATR), non-USD fill warning. Tested on CAE (open short) and INTU. Shows "not available" until open_trades.csv is populated.
  - **4. Dual listings (CAE) — done.** CAE signal was on the US listing (USD 29.09) but the paper fill was TSX:CAE in CAD (C$42.06 ≈ US$29.16) — the USD stop/size don't apply. `scripts/dual-listing.py` checks every SID signal ticker's ISIN via TradingView symbol search; primary listing abroad → Caution column "Dual-listed: primary TSX:CAE (CAD) — trade the US listing in USD". Cache `data/dual-listing.json` (90 days). First run: 16 tickers, CAE the only one. Open-positions section also flags non-USD fills.
  - **5. Trade Plan values for new trades — designed** (runbook section B): daily task computes the 26 values at the signal close (version of record), writes `analysis/live-trades/SID_trade_plan_new_<date>.csv`, prepares the TradesViz change and commits only after David's OK. Needs: scheduled task approval + TradesViz connector re-authorised with trade-plan write scope (currently read only).
- **16 Dec 2026 — Scheduled task created: 'SID daily TradesViz sync'** (Tue–Sat 07:05 Brisbane, first run 17 Dec, automatic approval, push notification). TradesViz reconnected with changes allowed (Paper Trading + SID Watch); trade tags readable (CAE tagged SID); read_trade_targets still refused by TradesViz scope — sid-stop.py fallback; TradesViz support to be contacted (David).
- **16 Dec 2026 — SID Trade Plan corrections PREVIEW (no TradesViz writes; awaiting David).** `Trading Indicators/analysis/live-trades/SID_plan_corrections_PREVIEW_2026-12-16.csv` (builder `sid_plan_fill_2026-12-16.py`) from ChatGPT's `SID_Plan_trades_2026-12-16.csv` + `SID_Claude_missing_2026-12-16.csv`. Stops: all 13 missing + DKNG taken from STB initial_stop = VERIFIED originals (none reconstructed); DKNG TZ stop 17.65 = entry (later breakeven move) → original 15. INTU (Dec, no STB): signal 2 Dec US per archived brief-2026-12-03 (Review now, Gap/ATR 0.9644); fill 275 fits 2 Dec range, so TZ open date (1 Dec US) is a day early; ADX/DI/RVOL computed. 27 Nov half-session RVOL (IHF/ASST/NTES): left blank; raw and session-adjusted (×6.5/3.5) shown for reference only. PAGS/TTI/XOM/MSFT/GLD Gap/ATR stay blank. New research fields computed for all 56 (Yahoo daily, non-repainting; signal candle = STB opened_on, exit signal candle = STB closed_on weekend→Fri; bars counted from entry candle = 1): Brief classification (archived triage, available from 6 Oct only — 16 filled, 40 blank by necessity), Tramlines position (v1.7 prior-bar wick rails; >100/<0 = outside rails), NWE rate change, SMA10 rate + change, bars to BB mid / NWE centre, BB mid rejection / subsequently lost, NWE/SMA10/ADX/DI gap at exit signal.
- **16 Dec 2026 — TradesViz writes (David approved).** Stops written via trade.edit (verified STB originals): DKNG 15 (was 17.65), PCG 15, HROW 38, IHF 53, AIZ 326, ETON 71, FSLY 15, TJX 148, BA 185.59, HPQ 29.08, BPOP(Jun) 164, CNOB 34, TTI 10.41 — R-values now populate. DKNG plan research fields written (instance 73258). Remaining 55 plan updates pending (connector returns ~13 KB per trade; bulk route to be agreed). DKNG entry: STB/TZ 17.65 = 25 Nov signal-candle close; next-candle open (27 Nov) = 17.785 — awaiting David's choice. Answers prepared in `Trading Indicators/analysis/live-trades/tz_plan_answers_2026-12-16.json`.
- 16 Dec 13:50: David changed the DKNG entry himself in TZ. Bulk plan write (option 1, `sid_tz_plan_write_2026-12-16.py`, key = 1Password 'TradesViz - David's API') blocked: api.tradesviz.com returns Cloudflare 403 'error 1010' (client signature) to the Python script; nothing written. 55 plan updates still pending.
- 16 Dec 2026 ~14:30: **TZ plan research fields COMPLETE** — all 56 SID plans updated (DKNG via connector + 55 via helper agents in batches of 7); every STB ID and trade_ref verified before commit; 0 skipped, 0 mismatches. Blank preview values left blank (e.g. RGEN/MMM bar counts, F BB fields). Log: `Trading Indicators/analysis/live-trades/SID_TZ_plan_write_log_2026-12-16.csv`. Python API route not usable (Cloudflare 1010 on api.tradesviz.com) — use connector.
- **16 Dec 2026 — BB/NWE progression field definitions (agreed with David).** BB midpoint = 20-day SMA of close (BB 20,2 basis), Yahoo daily. Window = bars after the signal candle up to and including the exit-signal candle. *Reached* = high ≥ mid (long) / low ≤ mid (short). *Bars until reached* = count from entry candle (=1); blank when not reached. *BB midpoint rejection*: Yes = touched but closed back on the entry side; No = closed through; **Not reached** = never touched in window. *BB midpoint subsequently lost*: Yes = closed beyond then closed back; No = closed beyond and held; **Not reached**; **Never closed beyond** = touched but never closed through. NWE centreline: bar count blank = not reached in window. Counts (56 trades): BB not reached 27, reached-but-never-closed-beyond 5 (IHF, VTRS, MSFT, XOM, IYH), NWE not reached 13. TZ template options "Not reached"/"Never closed beyond" need adding (connector lacks personal-journal scope for template edits).
- 16 Dec 2026 ~16:10: TZ 'BB midpoint subsequently lost' populated on 32 plans — 27 Not Reached, 5 Never Closed Beyond (IHF, VTRS, MSFT, XOM, IYH); all STB IDs verified, no existing values overwritten. Pending: 'Not reached' option for 'BB midpoint rejection' (template still Yes/No) → 27 plans to fill once David adds it.
- 16 Dec 2026 17:20: 'BB midpoint rejection = Not Reached' written on all 27 not-reached plans (complete). NOTE: SID Trade Plan template edited 16:10 AEST — 'BB midpoint subsequently lost' options 'Not Reached'/'Never Closed Beyond' removed; TZ cleared those 32 answers (verified on XOM). Awaiting David: restore options + rewrite, or keep Yes/No only.
- 16 Dec 2026 18:10: **Review queue live** — `~/Trading Indicators/review-queue/` (requests/ → reviews/ → done/, protocol in README.md). Scheduled task 'SID review queue check' (trig_01ShfgHke6uhpgCofUqAfjZV) runs hourly at :07, 06:07–22:07 Brisbane (1 h is the platform minimum); push notification to David with outcome. Claude writes an independent view before reading ChatGPT's; read-only; max 2 rounds per topic.
- 16 Dec 2026 18:15 (daily TradesViz sync, manual run): open_trades.csv written — 1 open trade (CAE short, TSX, 12 @ 42.06 CAD, stop 44 from SID OB rule on TSX bars, signal 14 Dec; read_trade_targets not authorised, sid-stop.py failed — Mac shell has no network, so stop computed via TV bars with the same rule). No new SID trades needing plan values (CAE plan already populated). Unresolved: grant read_trade_targets scope; ~/.tradingview-mcp/briefs not connected; sid-stop.py needs network on Mac.
- 16 Dec 2026 ~18:50: 'BB midpoint subsequently lost' refilled on all 32 plans after David restored the options (new IDs: Not Reached UIgvD7au, Never Closed Beyond wdak1b4J — label typo 'Betond'). BB midpoint fields now complete: rejection + lost populated for all 56. Lesson: removing a TZ template option clears every answer using it — never delete options that are in use.
- 2026-12-16: Review queue — R01 opposing DI lead ≥15: agree with ChatGPT; short-side weakness consistent but not robust (fails in ATR/after trim; journal hinges on EMBJ); no filter, Claude recommends pre-registered forward logging, David to decide (reviews/2026-12-16_1813_R01-DI-gap_claude.md)
- 2026-12-16: Review queue — R01 forward DI logging (implementation): not implemented by scheduled read-only run; feasibility confirmed (DI+/DI− already in triage), plan + tests written; A16 stays open pending David's live go-ahead (reviews/2026-12-16_1921_R01-forward-logging_claude.md)

- 16 Dec 2026 21:45: **A16 implemented** (David approved live). Forward DI log for all SID shorts → data/sid_di_forward_log.csv from US 16 Dec session; tests passed; brief output unchanged.
- 2026-12-16: Review queue — R02 entry context (HHH / ADX-DI / NWE+SMA10 slopes): agree with ChatGPT, research only; long "edge" is mainly crash-rebound days and fades on the independent 344-name set, short weakness outlier-driven, SMA10 redundant with NWE; no brief display (reviews/2026-12-16_2151_R02-entry_claude.md)
- 2026-12-16: Review queue — R03 BB midpoint vs NWE as exits: agree with ChatGPT; both cost longs (NWE −0.26, BB −0.17 ATR), nil on shorts; keep as reference levels only, RSI50/stop stays (reviews/2026-12-16_2151_R03-targets_claude.md)
- 2026-12-16: Review queue — R04 in-trade deterioration (RSI retreat/DI/lines/giveback): agree no exit gain (longs worse, shorts ≈0); mild difference — Claude advises no "warning" label, ChatGPT keeps warnings; David to choose (reviews/2026-12-16_2151_R04-deterioration_claude.md)
- 2026-12-17: Review queue — A18 brief inputs: agree with ChatGPT on B2, B4 and B6. Differ on B1: path/room shown as untested detail, not first pass. New re-run finds room to BB mid ≥1 ATR does not pick better trades (short −0.34 ATR). Also differ on SMA10 (drop) and the B5 reason wording. Flagged that 0a lists a 20-day time stop while the method says none (reviews/2026-12-16_2215_A18-brief-requirements_claude.md)
- 2026-12-17: Review queue — A17 CAE target read: connector present, SID Paper Trading resolved, CAE found; read_trade_targets refused NOT_AUTHORIZED (req aa7e31f562b540dda147fd6ace95b84a, 20:23Z), a permission issue rather than arguments or account. Reauthorise, then TZ support. Proposed open_trades.csv CAE 43 / 41.60 with source label, pending David (reviews/2026-12-16_2157_A17-target-read_claude.md)
- 2026-12-17: Review queue — A15 unmatched plans: only PRVA (v8.5.23) and APO (v8.5.18) tie to a version of record; the eight Dec 2025–Jan 2026 trades keep journal stops/targets only. Differ from ChatGPT: keep the David-confirmed PRVA stop 25. Open questions: APO exit reason, PRVA entry timing, BURL date (reviews/2026-12-16_2151_A15-coverage_claude.md)
- 2026-12-17: Daily TradesViz sync — open_trades.csv refreshed (1 open: CAE short TSX 12 @ 42.06 CAD, stop 44 carried from 16 Dec; dated copy data/trades/open_trades_2026-12-17.csv). No new SID trades; CAE SID Trade Plan already holds numeric values. Unresolved: read_trade_targets still NOT_AUTHORIZED (req d8f590db9a994d718697b71c61c15794); sid-stop.py failed on the Mac (Yahoo bars returned none), so stop not re-checked; CAE stop 43 / target 41.60 proposal still pending David.
- 17 Dec 2026 08:40: A16 first live run verified — brief-2026-12-17 logged 1 SID short (ARX, US 16 Dec, buyer lead 13.12, Normal) to data/sid_di_forward_log.csv. Float display tidied (6 dp).

- 17 Dec 2026 08:55: **A01, A02, A18 implemented** (David authorised live). Files: scripts/open-positions.py (rewritten), scripts/sid-levels.py (new), scripts/analyse-brief.cjs (sections 1/2/4), scripts/morning-brief.sh (sid-levels step), docs/SID_DAILY_TRADESVIZ_SYNC.md + sync task prompt (confirmed values win); data: Trading Indicators/data/open_trades.csv corrected, open_trades_confirmed.csv new. Today's tables regenerated (pre-change copy brief-2026-12-17-tables.pre-A18.md). Section 0a time-stop row corrected (none in live method).
- 2026-12-17: Review queue — A14 sync account verification: scheduled 07:05 call log not accessible; circumstantially SID Paper Trading (SID Watch has no open trades) but output identical to 16 Dec so carry-forward not excluded; recommend pinning account ID, no fallback, audit logging — pending David (reviews/2026-12-17_0812_A14-account-verification_claude.md)
- 2026-12-17: Review queue — Watch-account read: SID Paper Trading by exact ID, 30 rows/1 page since 1 Sep, pagination complete, no Watch trades; APO Hit Stop and BURL 13 Jan confirmed, PRVA TZ date 12 Nov Brisbane still precedes signal — pending David (reviews/2026-12-17_1015_Watch-account-read_claude.md)
- 2026-12-17: Review queue — Entry screenshot checkbox: already in SID Trade Plan template (RVguehLs); CAE has 1 linked plan, ticked true, 1 screenshot; sampled older instances unanswered (absent ≠ No); full sweep not done (reviews/2026-12-17_1103_Entry-screenshot_claude.md)
- 2026-12-17: Review queue — SID 17 Dec study + ADX table: agree with ChatGPT that short filters don't replicate and RSI50/stop stays (long early exits are significantly worse); add long speed-of-fall as main historical effect (fails in 2026), SPY/Watch differences are market effects, journal clustered on exit date, target exits mis-tested; ADX table: drop 'validated', show signed point change (reviews/2026-12-17_1223_SID-study-17Dec_claude.md)

### 17 Dec 2026 — ADX/DI display
David agreed to the revised three-bar preview. Trading Indicators/current/indicators/ADX_and_DI_Wilder_Table_v3.5.pine saved locally. ADX change over three bars plus contrary last bar, signed DI point change, manual Neutral/Long/Short pressure. v3.4 calculations and export plots retained. Local logic checks passed. TradingView compile and chart verification pending private source upload approval. No live layout, brief or rule edits.

### 17 Dec 2026 — ADX/DI v3.5 verification
David authorised TradingView upload for compile and visual testing. Compiler passed with 0 errors and 0 warnings. Editor recommends newer Pine version. TEST2 PCG daily ADX 26.1, three-bar −1.8, buyer gap +10.3, change +13.2 flipped to buyers. Verified Neutral hides pressure, Long shows With Long and Short shows Against Short. Contrary one-bar branch checked locally only. Screenshots in Trading Indicators/review-queue/codex-receipts/ADX35-{Neutral,Long,Short}.png. Removed temporary instance, restored autosave and SID CLEAN tab. Draft left unsaved in TEST2 editor. No production installation.

### 17 Dec 2026 — approved follow-up completed
David approved matched dates, next-candle target sensitivity and short monitoring. See Trading Indicators/analysis/live-trades/SID_17Dec_study/followup.md and SID_followup.zip. Other-symbol long HHH +0.14 ATR same date, +0.40 within sector and date, already +0.35 restricting mapped stocks to those dates. Tramlines +0.21/+0.44. Limited replication. Next-session limit after touch vs RSI50/stop on Other, BB/NWE long −0.18/−0.43 pp, short +0.08/+0.19 pp. No changes to SID rules or brief. A16 hook and ARX verified, 1/100. No duplicate logger.
- 17 Dec 2026 15:55: **SID Stretch v1.8** (David approved): dotted ±1 ATR and dashed ±2 ATR ruler lines on the raw-distance column scale (3 ATR = 100); display only, no calculation or Data Window change. Saved in TV (USER;e612dce30bfa414a92e406daceda7631), file in Trading Indicators current/indicators. Also clarified: SID strategy ATR SL lines = close ± m×ATR; ATR SL v2.10 = high + m×ATR / low − m×ATR (wider); half-size rule remains ATR% ≥ 5 (the 2.5% 'size warning' is a chart colour setting, code default 3).

### 17 Dec 2026 — Tramlines v1.7 research
Trading Indicators/analysis/live-trades/SID_17Dec_study/Tramlines.html and Tramlines.zip. Ten prior completed closes divided by signal close, default wick rails. All 9,308 simulated slopes matched after direction conversion. No standalone Tramlines listed in inspected SID and SID CLEAN desktop charts, so actual chart parity unverified. Opposing slope ≥0.50%/bar on 2,684/3,165 Other longs and 3,060/4,742 Other shorts. Same-date long +0.21 ATR (165 dates), same sector/date +0.44 (52), limited replication. Short −0.20 pp but +0.23 ATR same day. No consistent benefit to fresh breakouts or earlier next-open exits. Preserve RSI50 and stop. Display suggestion only, show signed slope, position relative to rails and a separate BO marker. No rule, indicator, brief or TZ changes.

### 17 Dec — Tramlines length question
Keep both rails. Only triangle visibility was discussed. ENSG 16 Dec 10 prior closes +0.347%/bar vs 7 +0.068%, 5 −0.010%. Latest SMA20 side change gives 10 bars and Stretch crossing frequency implies ~7.2. Matched-date ranking found no reliable improvement over ten for either side. See analysis/live-trades/SID_17Dec_study/Tramline_windows.md. No indicator change.

### 17 December 2026 — five vs ten-bar Tramlines divergence
Research under Trading Indicators/analysis/live-trades/SID_17Dec_study/divergence/Divergence.html and SID_divergence.zip. 9,308 cases and 62,471 early decision candles. Strict = ten-bar slope favourable beyond 0.05%/bar and five flat or adverse. Signed Stretch, NWE and SMA10 all worsening on same bar plus strict divergence. Next-session limit at warning close, baseline on miss. Other longs 174 improved / 234 worse (408 of 468 filled), −0.126 pp. Other shorts 241 improved / 232 worse (475 of 644, two ties), +0.062 pp. No consistent improvement over RSI50/stop. David concerned about chart space. Local compact preview only, rails retained. No changes to live indicators, brief or TZ.

### 17 Dec — BB midpoint instead of five-bar Tramlines comparison
divergence/midpoint.csv and midpoint.py. Ten-bar rails fixed. Latest completed SMA20 side change gave 3–9 prior candles only 11.1% of 62,471 early decision bars and >10 on 72.4%. Strict divergence plus adverse signed Stretch, NWE and SMA10, next-session limits at warning close with baseline on miss. Other long/short differences vs RSI50 and stop in pp, five −0.126/+0.062, anchored from crossing −0.189/+0.065, basis slope −0.123/+0.069. No reliable case for replacement. No edits to live settings.
- 2026-12-17: Review queue — Tramlines/BB midpoint: calcs reproduce, no lookahead; keep 10-bar rails, second slope has no exit value; fast-falling long slope is a volatility effect (0.00–0.03 ATR once volatility-controlled); anchored slope mostly longer than 10 bars so not a valid second-slope test (reviews/2026-12-17_1649_Tramlines-BB-review_claude.md)

### 17 Dec — approved Tramlines checks completed
See Trading Indicators/analysis/live-trades/SID_17Dec_study/Rail_fit.md. David's latest BB midpoint crossing outperformed 10 bars on next-three-close containment in Other, even at equal width. No claim of trading value. Top-decile short ATR slope +0.060 ATR over 124 matched later dates with interval spanning zero. No new trading rule. Second slope optional in design only. No live edits.

### 17 Dec — Tramlines minimum touches
David specified minimum three. Research interpretation is three visits per rail, consecutive same-rail candles grouped, six distinct candles required. Prior completed wick extremes and regression unchanged. At 0.10/0.20 signal ATR tolerance, 10 bars qualified 3/35 out of 9,308 signal cases. These tolerances are exploratory, not user-approved settings. See Rail_touches.zip in analysis/live-trades/SID_17Dec_study. No live edits or entry filter.

### 17 Dec — variable 3+3 rails and ENSG visual
Trading Indicators/analysis/live-trades/SID_17Dec_study/rail_search/ENSG.html. 6–40 prior sessions, three separate visits per rail, six distinct candles, consecutive visits grouped. ENSG 5 June 2026 16 bars, 4 upper and 3 lower at 0.20 ATR. Qualified 3,061/9,308 (823 at 0.10 ATR). On same qualifying cases next-three-close containment 27.4% ten-bar vs 46.5% search vs 57.1% ordinary regression at selected length without visit rule. No change to live indicator, brief or rules. No return claim.
- 2026-12-17: Review queue — SID whole-strategy redesign: agree with ChatGPT on freeze→families→drop-one; NWE/SMA10/Tramlines are one slope family (ρ 0.85–0.91); no 3+3 channel shows no outcome difference and is not "no trend"; short baseline negative — decide first; AVWAP needs daily volume, session VWAP deferred (reviews/2026-12-17_1825_SID-whole-strategy-review_claude.md)
- 2026-12-17: Review queue — SID regime layer (round 2): agree with ChatGPT that neither AOC nor BOSWaves uses NWE and no live gate; differ on order (regime = reporting stratum after short-baseline decision) and AOC (90–97% 'TREND' at SID signals, drop it); no regime cell rescues shorts (reviews/2026-12-17_1919_SID-whole-strategy-review_claude.md)

## 17 Dec 2026 · SID regime validation

David approved the research comparison. The fixed historical SID replay produced 4,998 shorts averaging −0.764% and 3,099 longs averaging +0.765% net across 308 additional tickers. Volatile Balance failed the predeclared incremental test on both sides. Long balance averaged +3.20% on stress days and −0.23% otherwise (exploratory). Retain market stress for reporting. No live changes. Historical dates overlap prior work and contemporary S&P constituents introduce survivorship bias. See Trading Indicators/analysis/SID_regime_validation/protocol.md, checked.txt and validation.csv. Preserve this as examined data.

## 17 Dec 2026 · SPY, study breadth and volume
Exploratory replay of 8,097 trades, same next-open rules. Under 30% above SMA50 in available study stocks gave +2.16% on 1,227 longs in only 23 signal months, +1.12% from 2022. Shorts negative in every breadth band. BOSWaves had lower forecast error than SID support or the experimental eight states, all worse than prior side mean. No volume gate. Stock RVOL outlier SW 224× tested with cap. Research only. See analysis/SID_regime_validation/market/ in Trading Indicators.

## 17 Dec 2026 · TrendSpider paid profile trial
PACS displayed historical POC can contain future data. Server-side signal history unresolved. Use completed previous periods only. Reconstruction matched 75 PACS calibration profiles. TradingView confirmed ETON and FSLY BOSWaves states on 17 Nov. Same-date BOS-matched weekly re-entry lift inconclusive. Weekly POC did not reliably beat daily-bar VWAP. Recommend against renewal for SID alone. No subscription or rule changes. See Trading Indicators/analysis/ts_profile/findings.md and SID_profiles.html.

## 18 Dec 2026 · Daily TradesViz sync
Open trades written: 1 (CAE TSX short 12 @ C$42.06, SL C$43.00, TP C$41.60, from confirmed file; journal fills match). New SID trades valued: 0. read_trade_targets still not authorised (confirmed values used). Nothing unresolved.
- 2026-12-18: Review queue — HHH, breadth and triage: HHH adds nothing for longs on same-date basis; modest negative for shorts (−0.12 to −0.22 ATR); Review now vs Conditional inconclusive; 18 Dec 22-long cohort is one thrust-day bet at 33% breadth (reviews/2026-12-18_1022_HHH-breadth-context_claude.md)
- 18 Dec 2026 22:15: Buy/sell spread in brief table 1 — tried and reverted. No stock bid/ask in TV screener or scan quotes; Yahoo quote rate-limited; Abdi–Ranaldo daily-bar estimate unreliable (DIA 0.6% vs ~1c real). David: not now — he will check buy/sell prices manually as a first-pass check; revisit later (options: liquidity $-volume column; broker live quotes near the US open).

## 19 Dec 2026 · Daily TradesViz sync
Open trades written: 0 (SID Paper Trading has no open trades; header-only open_trades.csv + dated copy). CAE short closed 16 Dec at C$41.50 (journal, zero remaining) — the 17/18 Dec syncs had still listed it as open; corrected today, previous file kept as data/trades/open_trades_pre-close_2026-12-19.csv. Confirmed-file CAE row left untouched (open-positions.py only overlays existing sync rows, so it cannot re-add CAE). New SID trades valued: 0. No TradesViz writes. Nothing awaiting David.
- 2026-12-19: Review queue — SID candidate screener: Claude first pass PRU, APA, FITB, BIRK + OAKM (runway-first) vs ChatGPT COF, AX, SLB, CVX + IYF, FNDA (confirmation-first) — no overlap; David to decide first-pass gates (RSI ≤42, room ≥1.5 ATR, RVOL ≥0.8, sector cap, include Conditional) (reviews/2026-12-19_1432_SID-candidate-screener_claude.md)
- 19 Dec 2026: SID review layouts SID1 (D6IbcxMw, reversal/momentum), SID2 (7DABhnwU, room/levels), SID3 (mH5mV2J7, viability) linked by the blue TradingView tab group (symbol only); SID (XN1LuowU) and SID CLEAN stay outside the group for the brief (CHART_INVENTORY.md). SID Candidate Screener v5.1 (Trading Indicators analysis/SID_Watch/HHH_18/checklist/screener_v5/) = research-only priority tool, not production.
- 2026-12-19: Review queue — SID layout sync + screener v5.1: roles agreed; conflict found — connection.js falls back to any page carrying SID Trading Signals if XN1LuowU is closed (would scan SID1/SID3 and drag the linked group); v5.1 issues: RVOL ≥0.8 gate wrong for longs (low RVOL longs better; Claude's 14:32 suggestion withdrawn), room ≥1.5 unsupported, earnings/price/ATR%≥5 flags missing, no sector cap (reviews/2026-12-19_1911_SID-layout-sync_claude.md)
- 19 Dec 2026 20:08 (David): screener decisions — KEEP RVOL ≥ 0.8 and room ≥ 1.5 ATR (> 2 ATR to mid = issue) as his observation-based benchmarks until evidence says otherwise; v5.2 (ChatGPT) to add automatic flags: earnings ≤ 14 days, price outside $10–300, cap < $1B, crypto/small-cap tech, ATR% ≥ 5 half size; WARNING when > 2 review candidates share a sector (caution for risk planning, ETF look-through). Shorts stay — SID is NOT long-only now ("ultimately" only). Handoff in the review file §5.
- 19 Dec 2026 (David): sector ETF rotation scan in `morning-brief.sh` pinned to XN1LuowU and restores the chart's original symbol afterwards. It previously used whichever TradingView page was first, which left the SID chart on XLRE (last ETF) each morning and could have dragged the linked SID1–3 tabs. Syntax checked; first live run Tue 22 Dec brief.
- 19 Dec 2026 (David): `scripts/read-pine-screener.mjs` — reads the Pine Screener tab open in TradingView Desktop over CDP (read-only; TV MCP cannot see saved Pine Screener setups). Writes ~/Downloads/Briefs/pine-screener-<Brisbane date_time>.csv/.json with screen name, script, timeframe and table (Symbol EXCHANGE:TICKER from the row key, so logo-less tickers such as DFAS read correctly). `--expect "SID Review"` refuses to write if another screen is open. Verified on "SID Review 29 - 18 Dec 2026 US" (v5.3, 1D): 29 rows, same tickers as ChatGPT's TV_v5.3_2026-12-18_US.csv. Not wired into the brief.
- 19 Dec 2026 (David): screener picks not taken are now followed. `morning-brief.sh` saves the open SID Pine Screener review each morning (`read-pine-screener.mjs --expect "SID Review" --skip-if-same`, non-fatal). `candidate-tracker.py` reads every saved screen (US date from the screen name → brief date +1), tags brief candidates with their screen class (First/Caution/Defer/Verify/Skip) and adds screener-only tickers using that night's brief side. New section in `candidate-review-latest.md`: "Screener picks you did not take — decision check", shown for the first 10 sessions then dropped from the list; full history kept in `data/candidate_tracker.csv` (new `screen` column). First run: 29 picks from "SID Review 29 - 18 Dec 2026 US", first sessions Mon 21 Dec US. `data/taken.csv` was last fed from STB on 1 Oct — the daily TradesViz sync runbook (§A4) now appends SID/LORP Paper Trading opens; plan notes get the screener class (§B2a).
- 19 Dec 2026 (David): ticker origin in the brief. Nightly Merge (`tools/sbt-nightly-merge/run.sh`, copied into all three app bundles) now also writes `data/ticker_sources.json` (per merge day, SID/LORP, symbol → sources TS/SBT/TVX; cumulative per day; 30 days kept). `analyse-brief.cjs` `originTag()` appends the source to Src — SID table 3 e.g. "A+S · STB+TS", LORP context "LORP · TVX" (most recent merge in the last 10 days; blank = not from a merge, e.g. BTW or added by hand). Footer key updated. Sandbox-tested (temp HOME); first live: Mon evening merge → Tue 22 Dec brief.
- 19 Dec 2026 (David): pending/unverified trades now held in TradingView itself. Daily TradesViz sync runbook §D reads the TradingView paper account "USA" (TV MCP, read-only) → `~/Trading Indicators/data/tv_paper_status.json` (working entry orders + fills in the last 14 days not yet in TradesViz). Brief appends a section via `scripts/tv-paper-status.py` (after open positions). `data/tv_paper_ignore.txt` excludes HROW (personal test). STB no longer used for trade tracking. First check 19 Dec: C and BAC (filled 18 Dec) already in TradesViz SID Paper Trading; nothing pending. TradesViz connector sees only SID Paper Trading + SID Watch — LORP Paper Trading fills get a "LORP journal not readable" note until authorised.
- 19 Dec 2026 22:12: TradesViz connector reconnected by David — now lists SID Paper Trading and LORP Paper Trading; SID Watch was hidden in TradesViz — unhidden and re-added 22:15, all three accounts visible. Runbook §D note updated.
- 19 Dec 2026 — INTU long review (David + Claude): entry 275 (2 Dec signal), ORIGINAL stop 263 (SID rule), moved by David to 272 because it looked like failing; stopped 15 Dec 271.80 (−$6.40). With 263 kept: never hit (low 264.46), RSI peak 42, close 277.76 on 18 Dec (small profit). Fixed target 311.95 = entry-day BB mid; mid fell ~$3/day to 275. Setup began with the 20 Nov earnings gap (−13%); price stayed under the earnings-anchored VWAP (David's AVWAP indicator), so the mid was unlikely to be reached. Lessons (David): review each loss immediately; watch the BB mid's direction; use the earnings AVWAP after earnings. TradesViz does not keep stop-change history (A10) — TradingView paper order history does (bracket orders cancelled with "Change brackets for position").
- 19 Dec 2026 (David approved all three, after the INTU review): (1) **Stop history** — sync runbook §D6 records every TradingView paper stop order (original, moves, fill) to `~/Trading Indicators/data/stop_history.csv` (closes the A10 gap: TradesViz keeps no stop history). (2) **Loss review** — sync §E writes `closed_trades.csv`; `scripts/loss-review.py` (brief, after TV paper orders) prints a one-time review per losing trade: original vs exit stop, SID-rule stop (`sid-stop.py`) and the what-if, BB-mid drift entry→exit, earnings-VWAP position if earnings ≤ 15 sessions before entry, three questions for the TradesViz notes; copies in Trading Indicators/analysis/loss-reviews/; done list `data/loss_reviews_done.csv`. Tested on INTU. CORRECTION (David): TV showed 272 with the order's 3 Dec 09:23 timestamp, but David placed 263 and moved it later — TradingView modifies a dragged stop in place, so order history cannot show the original; runbook §D6 now snapshots working stops every run (moves dated to the run) and the loss review ignores pre-snapshot stop rows; SID-rule 263 never hit, +1.0% at 18 Dec, mid −2.0 ATR entry→exit, entry 0.5 ATR below the earnings VWAP. (3) **Brief section 4** — new columns Mid 5d (BB mid 5-session drift, ATR) and Earnings VWAP (≤ 15 sessions after earnings; ⚠️ long below / short above) via `sid-levels.py` + new `scripts/sid_context.py` (Yahoo bars with volume; TV scanner earnings_release_trading_date_fq, bare tickers looked up by name). INTU 2 Dec would have shown Mid 5d −1.3 ATR ↓ and Earnings VWAP 279.59 · below 0.2 ATR · 8d ⚠️. Untested detail — cautions only, no rule change.
- 19 Dec 2026 (David): MS shows the same pattern as INTU (falling BB mid, price under the earnings VWAP) — screenshot added in TradesViz.
