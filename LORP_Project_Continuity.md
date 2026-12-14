**Living doc — git is the version history, matching SID_Project_Continuity.md (see its §0).**
Migrated from the Google Drive copy 15 September 2026, after that copy caused a real
continuity/trust problem (content only findable if it happened to be resent in chat).
The Google Doc it came from is now marked archived/superseded and points back here — do
not create a new canonical copy there. This migration also corrects a stale label: BTW is
the SID master ticker universe (99-ticker backtested list), not "Buy The Weakness" — see
the corrected watchlist-sections note in Section 8 below and SID_Project_Continuity.md.

---

╔══════════════════════════════════════════════════════════════════╗
║ CURRENT STATE — updated 5 November 2026 (supersedes items below    ║
║ where they conflict; original 11 May 2026 document retained       ║
║ beneath as history)                                                ║
╚═══════════════════════════════════════════════════════════════════════╝

LORP STOPS + MAE/MFE — 9 December 2026 (trading-indicators analysis/lorp-stops/, 790 trades, 48 tickers, 2014–2026):
• LC Buy edge → next open; MACD0 exit; kernel computed non-repainting (rational quadratic 8/8/25, LC defaults).
• Stops: kernel at entry (median 1.8 ATR below) PF 1.44 ≈ no stop 1.40 ≈ 3 ATR 1.40 > 2.5 ATR 1.34 > close<kernel 1.33 >
  2 ATR 1.28 > 1.5 ATR 1.16 > 1 ATR 1.09. Tighter than the kernel costs money; fixed ATR caps the worst loss (−24% vs −45%
  on gaps). Kernel stop slightly better 2020+ (1.61 vs 1.54 none); pre-2020 everything ≈ 1.0.
• MAE: winners went 0.5 ATR against (median; 90th pct 1.5) — a kernel stop rarely kills a winner.
• (MACD0-exit results above are superseded for exits — David: LORP has no MACD0 exit rule; the exit is the LC default.)
• LC DEFAULT EXIT = StopBuy marker, 4 bars after the Buy in 88% of cases (≈ 3 days in the trade). Rerun with it
  (RESULTS_DEFAULT_EXIT.md, 471 trades): default exit, no stop PF 2.03 / WR 55%; kernel stop 1.62; 1.5 ATR 1.54; 3 ATR 1.82.
  After the default exit price went a further +2.35 ATR (median) within 20 bars; 57% went ≥ 2 ATR more.
  HOLD WINNERS: if ≥ 1 ATR in profit at the default exit, keep holding until a close below the kernel → PF 1.62 → 1.92,
  avg +0.92% → +1.42% (124 of 471 trades affected); both eras (pre-2020 1.22 → 1.49; 2020+ 1.81 → 2.12). 3-ATR chandelier
  1.81; half off + half trailed 1.69–1.75. CANDIDATE for David — not adopted.
  DETAIL (HELD_DETAIL.md, David queried how often price closes below the kernel): at the default exit the kernel sits
  2.4 ATR below the close (median). Without a breakeven floor, 96% of held trades do close below it within 40 bars
  (median ~2 weeks) — result +12.0% vs +8.5% at the default exit, BUT worse than the default exit 54% of the time and 17%
  end negative; median give-back from the peak 2.3 ATR. The average gain comes from a minority of long trends. The tested
  variant had a breakeven floor (stop at entry while holding): 1/3 stopped at entry within ~2 bars (gave up ~+6%), 2/3 ran
  to the kernel close (+16.4% vs +9.8%); better than the default exit only 40% of the time; 7% negative.
  Kernel check: computed kernel = David's LC line exactly (AAL 9 Dec: 12.4831 = LC "Envelope Midline"; distance 1.7543 ATR
  = LC "Distance from Kernel"). His LC changes vs defaults: Neighbors 15 (8), regime threshold −0.1 (0.1), Max Bars Back
  3000 (2000), Enhance Kernel Smoothing ON — kernel line unaffected; exports were taken with his settings.
• Caveats: exported LC Buy history differs from live signals (19 Oct finding); edge concentrated 2020+ (drift, see funnel
  test). Indicative, not a rule.

LIVE TRADES REVIEW — 5 December 2026: STB export reviewed (results kept private — trading-indicators
analysis/live-trades/RESULTS_2026-12-05.md and project doc Trades/Live_Trades_Review_2026-12-05.md). Candidate rules
for David to decide, not adopted: market filter for new longs, ATR% ≥ 5 sizing, LORP extension above EMA21.

INDICATOR FUNNEL TEST — 4 December 2026 (analysis/indicator-funnel/, funnel.py v1.0):
• Prompted by a TV video ranking 36 indicators (crypto/FX/indices, daily, EMA200 filter, 1.5 ATR stop,
  vs 60 coin-flip traders; top 3 Donchian PF 2.11, AlphaTrend 2.03, EMA 9/21 1.78; NW kernel #8 PF 1.42).
• Replicated on 99 US large caps (4 sector groups), daily long-only 2014–2026, 1.5 ATR stop, 0.20% costs:
  Donchian 20 / EMA 9/21 / NW kernel (LC defaults) × exits OWN / 2R / MACD0 / KERN × EMA200 on/off.
  Controls: coin-flip entries with the identical exit, and the same tickers' bars shuffled (pure drift).
• Video's funnel (beat coin 15%, both halves, 3/4 sectors, weekly) passes 5 — all Donchian-led, like the video.
  BUT every system's PF is matched or beaten on shuffled data (real/shuffled avg 0.97, best 1.11).
  => On US stocks the "edge" is the bull-market drift, not the indicator. No entry earns a place in LORP.
• Exits (all entries, EMA200 on): MACD0 PF 1.41 / 0.20R best; OWN 1.34; KERN 1.28; fixed 2R worst 1.14.
  Confirms MACD0 as LORP's prime exit; kernel-down is a weaker exit; don't add a fixed 2R target.
• EMA200 filter did not help on US stocks (PF 1.28 on vs 1.32 off) — unlike the crypto result.
• Caveats: today's large caps (survivorship inflates drift); shuffling also removes volatility clustering.
  NOT adopted — research only.

REPO CLEAN-OUT (testing/) — 1 December 2026 (David):
• Archived: ten LORP_Premium_*_Audit scripts (8–9 Nov), LORP Donchian Confirmation v1.0, Backtest Adapter v2.31a ATR
  Warm-up, and the v2.31 tablefix (not needed — TradingView now lets the table be moved off the chart; v2.31 on the LORP
  layout stays current). CAP Tools v1.9 installed by David 1 Dec → current/; v1.7 archived (off all layouts).

CAP TOOLS v1.9 + S/R ZONE TEST FOR LORP — 14 November 2026 (David):
• v1.9 (trading-indicators testing/indicators/) replaces every-wick zones with 10-bar swings merged into
  touch-counted zones, shows 2+ touches, nearest 2 per side within 3 ATR. Data Window keys unchanged, so
  LORP "Room"/Path to CAP will see fewer, wider zones once v1.9 is on the LORP layout. Pending David.
• Tested on 612 LORP adapter-replication longs (analysis/lorp-donchian/lorp_donchian_trades.csv) vs a
  random zone of same width/distance/trend (analysis/sid-hurdles/ZONE_ENGINE_RESULTS.md, follow-up):
  resistance ahead leans stickier (+3 to +8 pts; most for recent, RVOL ≥1.5 zones in an uptrend) but
  ~250 events, nothing clear of noise. Support below a LORP entry does NOT hold better than random.
• David's question: are v1.9 defaults right for LORP? Unresolved — needs ~3–4× more LORP trades.
• BB mid as support (14 Nov, analysis/sid-hurdles/RESULTS.md follow-up 3): at LORP entries with the mid below, the
  mid holds the first pullback no better than the mid shifted ±0.5/1 ATR (−2.1 ±5.1 pts, n=371); same for any
  uptrend bar with a rising mid ("walk the band", +0.1 ±0.8, n=14,773). Not a LORP support level on daily bars.
• Pivot points (14 Nov, RESULTS.md follow-up 5): weekly/monthly floor pivots ahead of or below LORP entries behave like
  a random line (+2.1/+1.5 ahead, −1.9/+1.1 behind, all ±4–5). Not a LORP hurdle or support level.

SECTOR SUPPORT RULE CORRECTED — 17 November 2026 (analyse-brief.cjs, shared with SID):
• Supported = SPY and the sector ETF both moving in the trade direction over the 3 days to entry (LORP longs:
  both up). Both against = Unsupported; disagree or flat (±0.3%) = Neutral. Replaces the sector-vs-SPY
  relative-strength 3-scan rule, which was never David's intent. Details: SID continuity §2c.

TVX + SBT LORP SCREENS TIGHTENED — 5 December 2026 (David, from the live-trade review):
• TVX LORP Trend: RSI 55–75 (was 55–80), close > SMA50 and SMA200, ADX ≥ 25 with +DI > −DI, dropped if ≥ 2 ATR above
  EMA21 (chasing) or ATR% ≥ 5, ranked by closeness to EMA21 instead of the day's % change (which picked chasers).
• FOUND: TV MCP silently drops the market-cap filter for US stocks — the "≥ $10B" limit never applied. Universe is now
  S&P 500 + Nasdaq 100 (index symbolset). Expect a list well under 25 most nights.
• SBT: LORP steps rebuilt in "LORP Routines (new)" with above 50/200-day MA, RSI ≤ 75, $10–$300, ADX Trending Up
  Strongly on MACD and 1,2,3 Pullback. SID details in SID continuity.
• DECISION (David, 5 Dec): the TradingView "USA LORP" screener stays the primary LORP feed (TVX has failed before);
  TVX LORP Trend kept as a backup — overlap is de-duplicated by the Nightly Merge and the brief. Screener edits
  (drop Chg>0 / Chg 1W>0, add price > SMA50 & SMA200, ATR% < 5) and the ETF screener fixes are David's to apply.
• The TradingView "USA Pullback" screener (Pullback strategy retired Oct 2026) still runs and feeds the LORP SCREENER
  section (David, 5 Dec): uptrend (price > SMA50 > SMA200), down day, ADX 20–53, ATR 0.5–5%. Suggested: price $10–$300.
• Two-green-candle rule on live LORP longs re-checked 6 Dec — results private (trading-indicators analysis/sid-two-candle/
  RESULTS.md): the 29 Oct live finding does not reproduce and is withdrawn; too few trades to call either way.

TVX NIGHTLY PULL CHANGED — 17 November 2026 (David):
• LORP Reversion screen dropped — LORP list is now LORP Trend only (RSI 55–80, mkt cap ≥ $10B, MACD > signal,
  close > EMA21, sorted by % change, top 25, earnings ≥ 14 trading days away).
• All TVX screens now: 10-day avg volume ≥ 500,000 (was 300,000) and price $10–$300 (was ≥ $10).
• SID side corrected at the same time (long RSI ≤ 45 / short RSI ≥ 55 at the cross) — see SID continuity §2c.

CAP TOOLS v1.8 DRAFTED — 13 November 2026 (affects LORP's CAP room/Path too):
• v1.7's "Max Zone Height % of pivot price" 0.25 = 0.25% of price (not 25%) — trimmed ~75% of zones
  to ~0.1 ATR. v1.8 (trading-indicators testing/indicators/) caps in ATR instead, default 1.0 (~3% trimmed).
  Data Window keys unchanged. Pending David: paste onto layouts. Expect CAP zone edges to move outward,
  so LORP "Room" to CAP will read slightly smaller. Study: analysis/sid-hurdles/RESULTS.md.

SECTOR SUPPORT n/a FIX — 13 November 2026 (analyse-brief.cjs, shared with SID):
• The 12 Nov sector ETF scan wrote an empty file, which blanked Sector Support (n/a) for every ticker
  on 13 Nov and would have done so until 17 Nov. History now uses the last 3 usable scans; still n/a
  if today's own scan fails. Details in SID_Project_Continuity.md §2c.

BAR SIZE COLUMN — 10 November 2026 (analyse-brief.cjs, David):
• New "Bar" column in LORP table 1 and the Pullback Watch: signal candle high–low in ATR(14), from the
  captured OHLC bars (falls back to ATR SL ATR%). ⚠️ ≥1.5 ATR, 🚩 ≥2.0 ATR. Context, not a gate.
  Basis: WRB on the entry bar was negative on 7/10 tickers (confluence study) — a big entry candle = chasing.
• Minervini Trend Template (TrendSpider) tested vs LORP longs (10 Nov, trading-indicators analysis/minervini/RESULTS.md):
  live 38 trades FULL 20 avg -1.04% WR 35% · STRUCT 11 -0.44% WR 55% · FAIL 7 +0.09%; no PB entries (LORP fires on the bounce).
  Historical 598: no edge (all groups median ~-1.5%). Structural-partial hypothesis NOT supported; full-template entries did
  worst live (matches the near-52WH finding). DECISION (David, 10 Nov): not pursued as a LORP filter (no brief column). David then asked for a standalone TV indicator to trial on its own layout: trading-indicators testing/indicators/Minervini_Trend_Template_v1.0.pine.
• FOUND: the 10 Nov LORP scan read only 3 studies per symbol (LC Premium, CAP Tools, RSI) vs 10 on 31 Oct
  — ADX/DI, MACD0, MACD Sep, RVOL-Z, ATR SL, Adapter all missing; 5–7 Nov already down to 8–9 (ATR SL and
  52WH gone). LORP layout needs checking.

BRIEF LAYOUT — 5 November 2026 (analyse-brief.cjs, David):
• LORP now prints ONE set of three tables instead of one set per watchlist section (the old
  "LORP Screener" / "Fired entry — other section" split was by section only — same columns, same Key).
  Src column shows origin: Screener, Watch list, or the other section's tag (SID/BTW/SBT/TVX).
  Screener rows sort first. Signals column moved next to Ticker; Side column dropped.
• Tables hold LC Buys only. LC Sells are one context line under the tables (LORP is long-only).
  Header reads "LORP — N LC Buys (+M LC Sells — context only)". Key printed once.
• Repo daily auto-commit had been failing to push since 29 Oct (remote diverged). Fixed 5 Nov:
  the launchd job now pulls --rebase before pushing.

CLOUD TASKS NO LONGER WRITE TO THE MAC — 10 November 2026 (David, security):
• The three evening cloud tasks (Daily sector rotation report, TEST sector rotation on TV MCP,
  SID/LORP nightly pull) used to write onto the Mac through the device bridge, which needed
  David's approval each night; approvals queued while he was away and he couldn't tell them
  from an intrusion attempt. They now upload to Google Drive › "Temp Trading Inbox"
  (folder id 1UhrLrms6-DQiH8wBz4xmocsi6sVp6DzC) and never touch the Mac.
• Mac side: scripts/drive-inbox-pickup.sh, launchd com.davidmackinnon.drive-inbox-pickup
  (every 5 min, also in ensure-launchd-agents.sh). Copies sector_rotation_<date>.md/json →
  ~/Downloads/Briefs, *_tvmcp.* → Briefs/tvmcp_test, tvremix_sid_lorp_<date>.csv → SBT_Latest.
  Strict name patterns only, never overwrites, ledger ~/.tradingview-mcp/drive-inbox-copied.txt,
  log ~/.tradingview-mcp/briefs/drive-inbox.log.
• launchd jobs can't download online-only Drive files by default ("Resource deadlock avoided"),
  so the copy goes through scripts/drive-inbox-copy.py, which turns materialisation on for
  itself (setiopolicy_np). Tested with a dataless file — no "Available offline" setting needed.
• Rule now: any request to access the Mac that David didn't start himself is suspicious.

LIVE TRADES REVIEW — 29 October 2026 (TradeZella export, trading-indicators analysis/live-trades/):
• 45 LORP longs Dec 2025 – Oct 2026: 47% WR, +$236, avg R 0.07 (close to breakeven). First closed LORP history.
• Exits: "LORP Default" 15/16 winners (+$424); Manual 5/17 (−$38); stops −$222. Manual exits include cutting
  failing trades, so not proof, but letting the default exit run has worked.
• Two green candles at entry: 11/28 (39%) vs 9/15 (60%) without — the two-candle rule has not helped LORP so far.

DISCRETIONARY ENTRY RULE — 29 October 2026 (David, applies to LORP and SID):
• Two candles in the trade direction before entry: two consecutive green candles for a long (two red for
  a short). A single candle is not enough except in unusual circumstances. Personal entry requirement on
  top of the signal — not coded in the indicators, strategies or brief.

REPO NOTE — 24 October 2026: Trading Indicators repo restructured to match the charts.
• Folders are now current/ testing/ archive/ (each with indicators/ and strategies/). CHART_INVENTORY.md at
  the repo root lists every script on every layout (hidden included) and its file. Paths "strategies/..."
  in the notes below now live under one of these folders.
• LORP layout runs LORP_Backtest_Adapter_v2.31 (Donchian) → current/strategies/. The repo's later v2.31 with
  the table.clear fix (info table switched off) was never re-saved to the chart → testing/strategies/
  LORP_Backtest_Adapter_v2.31_tablefix.pine. LORP_Donchian_Confirmation_v1.0 and v2.31a ATR Warm-up (LORP
  Free layout) → testing/.
• GP Reduxe DM2 + GP Zone Exporter removed from the LORP and SID layouts (both hidden, brief got no GP data;
  GP was only a rule in the retired Pullback strategy) → archive/indicators/.
• LORP layout runs MACD Separation & Convergence v1.4; SID runs v1.5. MACD_Cross Zero (MACD0) was on the
  chart but never in the repo — now added.

STRATEGY NOTE — 19 October 2026: Donchian Channel confirmation for LORP longs.
• Original "Unified Donchian & ML Kernel Swing Strategy" produced NO trades: it tested
  close > ta.highest(high,20) on the same bar, which is impossible (fixed to prior bar).
  Its "ML kernel" was a plain Gaussian-weighted MA, not the LC Premium kernel.
• Standalone LORP_Donchian_Confirmation_v1.0 (strategies/, reads LC Buy + LC kernel) vs
  adapter baseline: Adapter -0.25 / 0% / 40% WR / PF 0.975; Donchian v1.0 -16.87 / 0.27% /
  20% WR / PF 0.415. NOT a valid comparison — v1.0 used different exits (10-bar Donchian low
  + close-below-kernel, which stops out pullback entries sitting at the kernel).
• LORP_Backtest_Adapter_v2.31 (strategies/) adds Donchian confirmation inside the adapter so
  entries/exits stay identical. Default "Tag only": trades every signal as v2.30 and tags
  entries DC OK / DC FAIL, with a DONCHIAN SPLIT table. "Filter" mode skips failed longs.
  Rule default = Trend (close > Donchian mid AND mid rising over 5 bars); Breakout / Either
  optional; kernel-rising optional. Shorts untouched. Not yet compiled/run in TradingView.
  v2.31 compiles and runs (fixed 64-plot limit same day). First single-ticker result
  (David, 19 Oct, Trend rule; Breakout gave the same split): 19 LORP Long trades, PF 0.76.
  DC OK 16 trades, WR 6%, PF 0, net -68.31. DC FAIL 3 trades, WR 67%, PF 19.5, net +51.05.
  Donchian confirmation is INVERTED here: the "unconfirmed" entries (below a rising
  Donchian mid = deeper pullbacks) won, matching the earlier finding that LORP's edge is in
  reversion entries (revert-low PF 0.75 -> 1.61). 3 trades is far too few to act on.
  9-ticker pool, BREAKOUT rule (David, 19 Oct; ASX JBS GTES AVLV AJG ARCO AMD AAL WST):
  DC OK 103 trades, WR 44%, avg +0.50%/trade; DC FAIL 14 trades, WR 29%, avg -2.04%/trade.
  Breakout confirms ~88% of entries; the few it rejects were clearly worse (AMD, JBS, AAL
  drove it). Opposite of the single-ticker Trend result. Use avg return %, not net $ (the
  adapter's $ figures are per-share and dominated by high-priced tickers like AMD).
  TREND rule, same tickers less AJG (8): DC OK 80 trades, WR 44%, avg +0.02%; DC FAIL 14,
  WR 50%, avg +1.64%. Like-for-like Breakout on the same 8: OK 80 avg +0.66%, FAIL 14 avg
  -2.04%. Both reject 14 trades but DIFFERENT ones.
  Per ticker: on LORP's losing tickers (JBS, GTES, ARCO) the Trend-rejected trades (below a
  rising Donchian mid = deeper pullbacks) were the winners; on strong trenders (AMD, AAL)
  they were the losers. Breakout's rejects were losers on 4 of 6 tickers (JBS, ARCO~, AMD,
  AAL), better on GTES, flat on AVLV. Neither rule explains the losses on ASX, WST, AJG
  (zero rejects) — Donchian does not fix LORP's losing tickers.
  DECISION (pending more data): Trend rule = do not use as a filter (would remove the best
  trades). Breakout = candidate filter, sample only 14 rejects.
  FULL-HISTORY CHECK (19 Oct, from existing chart CSV exports in data/LORP Data/, 34
  tickers, 612 LORP Long trades, adapter exits replicated in Python —
  analysis/lorp-donchian/lorp_donchian_split.py + lorp_donchian_trades.csv):
    All trades avg +0.35%.  Trend OK 495 avg +0.25% / FAIL 117 avg +0.77%.
    Breakout OK 458 avg +0.28% / FAIL 154 avg +0.54%.
    FAIL beat OK on ~half the tickers (Trend 13/29, Breakout 15/30) — no consistent edge.
  CONCLUSION: Donchian confirmation does NOT improve LORP Longs (either rule); rejected
  trades did slightly better if anything. The 8-ticker Breakout result was sample noise.
  Not adopting as a filter. v2.31 kept in repo (Tag-only = identical to v2.30 trading).
  LIVE-TRADE CHECK (19 Oct, David's TradesViz ("TZ") export, 44 LORP trades Dec 2025-Oct 2026;
  28 checkable against chart CSVs — analysis/lorp-donchian/tz_donchian_check.py):
    Trend OK 24 avg +1.22% / FAIL 4 avg -1.39%; Breakout OK 23 avg +0.56% / FAIL 5 avg +2.14%.
    Too few rejects to mean anything, and the two rules contradict. The biggest live losers
    (OUST -19%, BE -11%, NTLA -10%) were CONFIRMED by both rules — Donchian would not have
    avoided them. 16 trades unchecked (no chart CSV: ADI AJG ASX BAC BIPH CDNS IAC IFS KC
    NNN PRAX RUN SHG TECX WST XOP). Rerun same day with 12 added CSVs: 40 trades, Trend
    OK 34 +0.45% / FAIL 6 -0.67%; Breakout OK 32 +0.02% / FAIL 8 +1.31% — conclusion unchanged.

  KEY FINDING — LIVE LC BUYS VANISH FROM HISTORY (19 Oct): of 41 live LORP trades with chart
  coverage, only 10 still show an LC Buy within 3 bars of the signal date in the exported
  history; 31 have none (repaint and/or the known alert-lag bug). Survivors averaged +4.52%,
  vanished ones -1.18% (incl. NTLA, OUST, BE). => Every backtest built on the historical Buy
  column (incl. the 612-trade set above and the adapter itself) is biased toward winners.
  Live-recorded signal dates (TradesViz) are the only trustworthy test set.
  David's read of NTLA (no LC entry visible = repaint): 15 neighbours long, then kernel
  turned down and MACD0 rolled over on the next red candle — "was never going to work".
  David's read of GTES: Donchian entry + EMA50 touch + CAP Tools Strong Demand all on the
  same candle, several bars before the LC entry (i.e. at the pullback low).
  CAP Strong Demand in the 10 bars before LC Buy: backtest 219 avg +0.94% vs 393 +0.01%;
  live 24 avg +0.45% vs 17 -0.12% (NVTS +31% drives the live figure) — promising, unproven.

  CLASSIFICATION FINDING — "reversion" is not a pullback (19 Oct, David): Reversion tags have
  been firing on single candles, not full pullbacks. Price check on 40 live + 611 backtest
  trades (analysis/lorp-donchian/prior_dip.py, dip_backtest.py): the LC Buy fires 3-9 bars
  AFTER the dip low, on the bounce, usually at a fresh 10-bar high. Measuring the dip in the
  10 bars before the signal (from the prior 20-bar high, in ATR):
    WEAK (dip < 1.5 ATR or lasting <= 1 bar): backtest 113 trades avg -0.49%; live 4 trades
      avg -4.0% (ASX, AAP, NTLA, PRIM).
    PULLBACK (dip >= 1.5 ATR over 2+ bars): backtest 498 avg +0.54%.
    Deeper (>3 ATR) did NOT add further edge in the backtest (live 20 trades +2.34% did).
  PROPOSED classification (pending David): PULLBACK = dip >= 1.5 ATR over >= 2 bars within
  10 bars of signal; SHALLOW / 1-CANDLE = everything else (caution flag). "Reversion" kept
  only as a separate flag (Chars fired), not a trade type.
  Caveat: CSV Buy history is from the June 2026 exports; kernel-repaint caveat above
  applies to kernel values, not to the Buy column used here. If FAIL keeps winning,
      test Donchian as a "pullback-depth" filter (prefer entries below the mid), not a
      confirmation.

PIPELINE NOTE — 19 October 2026 (LORP brief, from the Donchian/dip work below):
• NEW "Dip" column (price-based pullback): scan now captures the last 40 daily bars per symbol
  (READY_OHLCV_BARS=40, LORP scan only, src/core/morning.js). PB = dip >= 1.5 ATR from the prior
  20-day high over >= 2 bars within the last 10 bars; else Shallow. Shown "PB 2.5A/4b". Context only.
• CORRECTION same day (David spotted wrong lows): rev-1 Dip took the lowest low of a fixed 10-bar
  window, which sat on the window edge (a higher low, not the real LL) in 194 of 610 backtest
  trades. Using the true swing low (lowest 3-bar pivot in the last 25 bars) the PB-vs-Shallow edge
  DISAPPEARS (tested windows 10/15/20 and pivot look-backs 15/20/25 x thresholds 1.5/2/3 ATR —
  results flip sign; analysis/lorp-donchian/dip_v2.py). The earlier "PB +0.54% vs Shallow -0.49%"
  and "LC fires 3-9 bars after the low" figures were window artefacts. Brief Dip column now uses
  the pivot low, shows the low date, and is labelled DESCRIPTIVE, NOT VALIDATED. Bars captured
  raised 40 -> 60.
• PB vs TREND — David's definition tested (19 Oct, analysis/lorp-donchian/pb_trend_x.py). TREND(X) =
  close up over X bars with no lower low / lower high (2-bar pivots) in those X bars; PB(X) = a LL or
  LH within X bars; TREND20 = also no LL/LH for 20 bars. LORP Long results (backtest 612 / live 40):
    X=5 : PB 98 -0.84% | Trend 404 +0.34% | Trend20 79 +2.80%   live PB 10 -0.12% vs Trend 30 +0.41%
    X=7 : PB 173 -0.82% | Trend 325 +0.55% | Trend20 69 +2.53%  live PB 17 -0.28% vs Trend 23 +0.69%
    X=10: PB 282 +0.02% | Trend 232 +0.18% | Trend20 80 +2.25%  live PB 23 -0.65% vs Trend 16 +1.44%
  Same direction in backtest and live at every X; X=7 separates best in the backtest. Trend20 is the
  strongest bucket historically (live only 5 trades). IN THE BRIEF from 20 Oct as the "Structure"
  column (replaces Dip): PB / Trend / History (David's names; X fixed at 7, History = 20 bars).
  Also written to data/lorp_signal_log.csv (column 'structure') to build live evidence.
• CHART PATTERNS before LORP entries (19 Oct, SID Pattern Finder Python port — H&S, INV H&S, Double
  Top, Double Bottom only; analysis/lorp-donchian/lorp_patterns.py, 40 bars before entry):
    live 40: bullish pattern (DB / INV H&S) 18 avg +0.92% WR 61% | bearish 15 +0.41% | none 11 -1.09% WR 27%
    backtest: bullish 245 +0.19% | bearish 165 +0.74% | none 263 +0.50% — no edge; Double Bottom -0.02%.
  Live-vs-backtest disagree again (backtest repaint bias). Pattern types NOT yet covered: flags,
  triangles, flat bases, cup & handle, HH/HL staircases.
  20-BAR WINDOW (adopted by David for TradesViz tags, 19 Oct): any SID Pattern Finder pattern (not
  failed/expired) shown in the 20 bars before entry —
    live: pattern 11 avg +3.43% median +2.10% WR 64% | none 29 avg -0.92% median -0.72% WR 38%
          (permutation p ~= 0.06; excl. NVTS +31%: pattern 10 avg +0.68%, median +1.92%)
    backtest: pattern 209 avg +0.75% | none 403 avg +0.14% (medians equal, -1.5%)
  First pattern result where backtest and live point the same way. Promising, not yet proven —
  candidate for a brief context column; keep tagging live trades to grow the sample.
• NEW "Pattern" column (19 Oct): SID Pattern Finder v2.8 added to the LORP layout (David). Brief reads its
  new Data Window values — most recent forming/confirmed pattern within 20 bars, e.g. "Dbl Bottom 3b",
  "INV H&S (forming) 7b"; "—" = Pattern Finder not on the chart. Context only; logged to
  data/lorp_signal_log.csv (column 'pattern'). TradesViz LORP trades tagged PATTERN - ... at 20 bars.
• NEW "SD" column: CAP Tools Strong Demand today ("SD now") or n briefs ago (last 10 briefs).
• NEW data/lorp_signal_log.csv: one row per LC Buy the brief sees (repaint-proof test set).
• UNCHANGED at David's request: LORP's own reversion labels / Type column / Pullback-table
  routing. No MACD0 next-day check (David reads that himself).
• 52WH check on 40 live trades: 17 signalled ON the 52-week-high day, 22 within 3% of it, 31 were
  higher highs vs the prior 10-40 bar swing. Within 3% of 52WH: 22 trades avg -0.53%; further
  below: 18 avg +1.26% (analysis/lorp-donchian/hh_52wh.py). Small sample — context, not a gate.
• SID Tramlines v1.3 (indicators/): draws the channel as it stood at each past SID entry when
  linked to SID's Bullish/Bearish Trigger Cross.

PIPELINE NOTE — 18 October 2026: Anchored VWAP Levels v1.0 (year / quarter / month / last-earnings VWAPs,
overlay) on visual trial — context only. Possible LORP use: above all anchors = trend confirmation. SID continuity §1q.

PIPELINE NOTE — 16 October 2026: RVOL in the brief now carries direction (↑ building / ↓ fading
/ → flat, from RVOL-Z HMA vs SMA of volume) and RVOL-Z v2.1b tidies the chart (ALMA/LSMA off, SMA and
σ lines bold, HMA dashed). FIXED same day: LORP scan was missing RVOL-Z, ADX/DI, MACD Sep,
WT3D and OBV (1–3 Oct, 11–16 Oct) because the price pane was maximised; scans now auto-restore it. Detail: SID continuity §1o.

PIPELINE NOTE — 8 October 2026: the brief now opens with a ROTATION header (scripts/
rotation-header.cjs) summarising the cloud "Daily sector rotation report" from its JSON sidecar
(sector_rotation_<date>.json in ~/Downloads/Briefs): SPY context, money in/out, SID stages,
overbought groups. Context only — LORP tables and gates unchanged. Detail: SID continuity §1m.

PIPELINE NOTE — 18 October 2026: LORP tables now exclude PRE MARKET CHECKLIST and SECTOR ETFS
tickers (indices IXIC/NASDAQ/NDX were appearing in the Pullback table and Brief Output). 17 Oct:
main TV watchlist was accidentally deleted (alerts went with it) and rebuilt from the saved copy;
sync now refuses to shrink the universe >50% and the watchlist push is skipped when sync fails.

PIPELINE NOTE — 7 October 2026: the SID section of analyse-brief.cjs was rebuilt as a
triage & review list (see SID_Project_Continuity.md §1l). LORP, ADX and Pullback output are
unchanged. src/core/morning.js gained an opt-in soft-wait (READY_SOFT_STUDIES) used only by
the SID scan; the LORP scan is unaffected. 7 Oct morning SID scan failed (SID layout not open).

STATUS: Active development. Bar set by David: LORP stays in the toolkit
only if it produces reversion winners with losses controlled.

KEY FINDING — kernel distance is not repaint-proof:
Kernel-based distance metrics (Section 13 below, "Distance from Kernel"
as an entry-quality filter) proved unreliable in practice — sensitive to
indicator settings and subject to repainting. David's live-recorded
signal dates are the only repaint-proof anchor for backtesting; do not
trust historical kernel-distance values pulled after the fact.

KEY FINDING — reversion vs trend split (34 tickers / 653 entries):
A clean 65% reversion / 35% trend split was found across entries.
Entering at the revert-low (rather than on signal) improves the
reversion bundle's profit factor from 0.75 to 1.61.

KEY FINDING — retracement discipline (June 2026 trade review):
Retracements deeper than ~30% of the prior swing failed catastrophically.
MACD0 discipline alone (exiting/avoiding entries once MACD crosses below
zero) could have cut ~40% of losses. MACD0 is now treated as the prime
indicator for LORP, same as for SID.

CURRENT TOOLING:
• LORP_Backtest_Adapter — current v2.31 (19 Oct 2026, Donchian confirmation; see
  STRATEGY NOTE above); v2.30 previous. History: v2.13.pine (committed
  2 Aug 2026): adds Wait-to-Enter (arm on signal, enter on a 2/2 higher-low
  turn = REV tag, or a close reclaiming the signal-bar high = TREND tag;
  15-bar timeout with no trade if neither happens), MACD0-cross exit,
  kernel-break exit (close < kernel — confirmed break, not low <= kernel,
  fixing a v2.12 bug where the default close-source exit fired every bar).
  Confirmed compiling clean in TradingView (2 Aug 2026).
• GP Reduxe DM v1.1 (committed): Fib bands retuned 0.30/0.45 (provisional,
  pending calibration against real rebound lows), Max Closed GPs raised
  4→30 for a ~2-month lookback.

OPEN THREADS:
  [ ] FUTURE (David, 10 Nov 2026): if building a LORP alternative from scratch, start from jdehorty's free
      "Machine Learning: Lorentzian Classification" source (open). A Python port would also allow repaint-proof
      backtests (signals computed bar-by-bar without hindsight), which the Premium history cannot give.
  [ ] Forward-monitor First Pullback + kernel colour/direction vs the v2.13
      adapter behaviour.
  [ ] Run Wait-ON + MACD0-exit-ON and split the export by REV/TREND tag —
      test whether the reversion bundle moves from ~0.75 toward the ~1.61
      seen in the 34-ticker study.
  [x] Calibrate GP Reduxe DM 0.30/0.45 Fib bands — CLOSED 24 Oct 2026: GP Reduxe DM2
      and GP Zone Exporter removed from the SID and LORP charts (LORP never used GP).

FIXES — Brief Output bloat, stale footer line, ASX/invalid bug (13 Sep
2026): Three bugs fixed in analyse-brief.cjs, all committed to git.
(1) The "Brief Output" watchlist push had been carrying forward any
LORP-screener ticker with a positive Buy Volume Delta regardless of
actual signal state (58 tickers pushed on the 12 Sep brief vs ~14 tickers
actually shown in the printed tables) — same bloat pattern already fixed
once for the printed Trend table on 9 Sep 2026 but never mirrored into
the Brief Output feed. Corrected per David's standing instruction: only
Pullback-table tickers showing a reversion signal that has NOT yet fired
an actual LC entry are carried forward as a watchlist; once an entry
fires, it's David's own call to act on immediately, so it's evicted from
the watch list right away rather than lingering. (2) Removed the stale
duplicate "Distance from Kernel (Pullback/Trend/Breakout)" line from the
confluence-factors footer, which repeated the Type legend already printed
above it. (3) Fixed the "ASX/invalid" watchlist bug: genuinely new
tickers (e.g. MLYS, PBR, RHI, SHG on 9 Sep) were being excluded from the
Brief Output push because the sidecar JSON wrote bare tickers without an
exchange prefix, which push-watchlist.cjs could only recover by matching
against tickers already elsewhere in the TradingView watchlist — brand
new tickers have no such match and got silently dropped, mislabelled as
an ASX-listing issue even though none were ASX-listed. Fixed by carrying
the fully-qualified EXCHANGE:TICKER form through to the push instead of
the bare symbol.

NEW FINDING — MACD cross quality / MACD Sep v1.3 (24 Sep 2026): a fresh
MACD/signal cross can be graded at the cross-bar close — separation >=0.22x
normal halves the 3-bar reversal rate (20% -> 10%), >=0.35x -> ~8%; bullish
crosses below zero are strongest. Applies to LORP entries timed off MACD0.
Full detail in SID_Project_Continuity.md section 1d and
analysis/macd-cross-quality/RESULTS.md. Timing aid only, not yet a gate.

NEW FEATURE — live sector/industry support tagging (13 Sep 2026): see the
SID continuity doc for full detail (identical feature, applies to both
the SID and LORP brief tables) — each row now tags Supported / Neutral /
Unsupported by comparing the ticker's own sector against live SPDR
sector-ETF-vs-SPY rotation, direction-aware against the LORP Long/Short
signal.

FIX — Sector support tag inverted on MR rows; TV REMIX source unlabelled
(16 Sep 2026): David flagged the Sector column on the 16 Sep brief as
wrong, and asked why some tickers showed Src "TV". Two bugs in
analyse-brief.cjs, both fixed and committed:
(1) The direction fed into the sector-support check (sectorTagDisplay)
was read off backtestStream's raw sign, but the native code's sign only
tracks Long/Short (+-1) and First Pullback (+-3) — Standard/Strong MR is
inverted (+4/+5 = "Downward MR" = bearish, -4/-5 = "Upward MR" = bullish).
Every row in the LORP Screener - Pullback table (all the Standard/Strong
Upward/Downward MR rows) was tagged against the opposite direction —
e.g. KR and GRDN showed Unsupported when Supported was correct, GE and
MLTX the reverse. Fixed by mapping from the actual backtestStream code
instead of its sign. (2) The new "TV REMIX" watchlist section (David's
tvremix.xyz dashboard picks, added to the watchlist ~15 Sep — see the
morning-brief-pipeline note on TV Remix) had no explicit case in
normalizeSrc(), so it fell through to the generic "first word of the
section name" fallback — "TV REMIX" -> "TV". Not a new data source, just
this section going unrecognised; given an explicit "TVX" label instead.
Also fixed autocommit-brief.sh to push whenever local main is ahead of
personal/main, not only right after this script's own commit, so a fix
committed directly to the repo (as these were) doesn't sit unpushed until
something else changes.

FIX — LORP/SID candidate lists were ~30% funds/trusts, not equities (17 Sep
2026): David flagged the Sector column as "still having issues" on the 17
Sep brief. Math check confirmed the 16 Sep direction-sign fix is correct --
every resolved Supported/Unsupported/Neutral tag matched hand-calculated
SPDR-vs-SPY rotation. The real problem was upstream: 15 of 51 brief
tickers on 16 Sep and 13 of 40 on 17 Sep were closed-end funds/ETFs/trusts
(TradingView scanner tags these sector "Miscellaneous", which is exactly
why they showed Sector "n/a" -- no SPDR ETF maps to "Miscellaneous").
Neither LORP nor SID is built to trade funds (no earnings cycle, index-
tracking price action, SID's OB/OS-after-earnings logic doesn't apply).
Added isFundOrTrust() to analyse-brief.cjs, excluding any ticker whose
cached sector is "Miscellaneous" from lorpAll and sidPass -- the single
upstream source for every downstream table (Screener/Watch List/Fired-
entry/Long/Short), so one change covers all of them. Cache-miss tickers
default to not-excluded (same fail-open behaviour as the existing 'n/a'
sector-tag fallback). Logged to stderr as [LORP rejected]/[SID rejected]
like other hard filters, for visibility in the pipeline log.

REPO HOUSEKEEPING (13 Sep 2026): the working repo copy on David's Mac had
forked from its GitHub backup — 3 commits existed on GitHub (5 Aug + 11
Sep 2026) never pulled into this working copy, and one of them (11 Sep)
was, unbeknownst to whoever fixed it locally today, an EARLIER fix of the
exact same stale kernel-distance footer line described in fix (2) above —
done independently on the GitHub-only copy on 11 Sep, never seen by this
working copy. Reconciled via git merge, resolved in favour of the working
copy (which had already superseded all three GitHub-only commits more
completely — later RVOL threshold change, VD/Aroon/WRB already dropped
from the footer legend), and pushed back to GitHub; both copies confirmed
back in sync as of 13 Sep 2026.

── Everything below this line is the 11 May 2026 document as originally
   written. Treat Sections 1-12 (indicator/brief architecture) as still
   broadly accurate; treat Section 13's kernel-distance filter proposal
   as superseded by the repaint finding above. ──

LORP Strategy Development — Project Continuity Document
Last updated: 11 May 2026
Status: Morning brief redesigned with dual-layout scanning (LORP + SID layouts).
        TV Screener is the sole gate for LORP. SID section added using SID
        Confluence indicator data window. Brief architecture: LORP scan first
        (120s wait), then SID scan. vs Open column replaces PB% (prev_close
        not available from TV MCP API). See Section 8 for full brief design.

1. Project Overview
LORP is a Lorentzian Classification-based trend-following strategy using the
Lorentzian Classification Premium v3.0 indicator by Justin Dehorty. It identifies
the nearest-neighbour patterns in feature space and fires Long/Short signals
accordingly. David trades LORP Long-only on the daily timeframe.

Key people: David (Brisbane, retired trader)

2. Strategy Characterisation
LORP is a trend-following pullback system, not a mean-reversion strategy.
It works best when:
1. A clear trend is established (EMA21 > EMA34, EMA21 > SMA200)
2. Price has pulled back close to EMA21 (within ~2% — Booker Proximity)
3. The Kernel Regression Estimate supports the direction
4. Institutional accumulation is present (RVOL surging then normalising)
5. Price is in the upper half of Bollinger Bands (%B > 0.5)

This characterisation is validated by the factor study (Section 5).
LORP is fundamentally different from SID — do not apply SID factors to LORP.

3. Current Indicator
Indicator: Lorentzian Classification Premium v3.0
Alert condition: "Open Long" — fires once per bar close
Bar max setting: 3000 (user-configured, not default)
Timezone: Exchange

CSV Export Structure (confirmed 8 May 2026):
  Col A  time                      Unix timestamp
  Col B  open
  Col C  high
  Col D  low
  Col E  close
  Col F  Kernel Regression Estimate
  Col G  Distance Above Kernel     — populated when price above upper envelope
  Col H  Distance Below Kernel     — populated when price below lower envelope
  Col I  Buy                       — entry price when buy signal executes
  Col J  Sell                      — entry price when sell signal executes
  Col K  StopBuy                   — stop level (empty when dynamic exits selected)
  Col L  StopSell                  — stop level (empty when dynamic exits selected)
  Col M  Distance from Kernel      — distance % from kernel regression estimate
  Col N  Upper Envelope: Far
  Col O  Upper Envelope: Average
  Col P  Upper Envelope: Near
  Col Q  Envelope Midline
  Col R  Lower Envelope: Near
  Col S  Lower Envelope: Average
  Col T  Lower Envelope: Far
  Col U  Chars (Regular Down Reversion)
  Col V  Chars (Strong Down Reversion)
  Col W  Chars (Regular Up Reversion)
  Col X  Chars (Strong Up Reversion)
  Col Y  Shapes                    — price level when ShapeY fires (Sell warning 4hr)
  Col Z  Shapes                    — price level when ShapeZ fires (Buy warning 1D)

Key insight (8 May 2026): The Buy column (Col I) records the ENTRY PRICE when
the entry executes — it is NOT a binary flag. The Chars columns (U-X) record
the ML reversion signal. These are separate events that can fire on different bars.

Entry signal logic (confirmed from 4hr INDV CSV analysis):
  Pullback entries: Kernel rising AND Distance from Kernel declining from recent peak
  Breakout entries: Price above Upper Envelope Far (Col G populated)
  Entries fire at different times on 4hr vs 1D — both valid timeframes

ShapeZ (Col Z) on 1D chart:
  Very rare signal — only one instance in INDV 1D history (22 Oct 2025)
  Value = price level when shape appears
  Fired 8 trading days before the subsequent Buy entry (3 Nov 2025)
  Represents a pre-entry warning — watch ticker closely when ShapeZ appears
  Very small visual size on chart — hard to see. Request jdehorty to increase size.

Known Alert Lag Bug (reported to jdehorty 8 May 2026):
  Symptoms observed across 4 tickers on 6-8 May 2026:
  - INDV:  Chars signal 30 Apr, Buy entry 1 May (correct — 1 bar lag)
  - AROC:  Chars signals 30 Apr + 5 May, alert fired 6 May, NO label on chart
  - MDLZ:  Chars signal 29 Apr, Buy entry 8 May (7 trading days late)
  - COLM:  Chars signal 17 Apr, Buy entry 8 May (~3 weeks late)
  Evidence: CSV timestamps confirm exact signal dates. Alert firing dates confirmed
  from TradingView alert notifications received in Brisbane.
  Hypothesis: Alert fires when price re-crosses a level related to original signal,
  not when the Chars signal fires. Possibly Distance from Kernel threshold crossing.
  Status: Under investigation by jdehorty. CSVs and screenshots provided.
  Previous workaround: "Signal must be within 2 bars to be actionable" —
  THIS IS NO LONGER SUFFICIENT given multi-week lags observed.
  New approach: Always verify Buy column (Col I) in CSV for entry date before acting.

4. TradingView Chart Setup (current)
Indicators on LORP chart:
• Lorentzian Classification Premium v3.0 (signal source)
• LORP Moving Averages: MA#1 = EMA50, MA#2 = SMA200
• LORP Confluence v1.4 (companion confluence indicator — see Section 7)
• Bollinger Bands (Basis, Upper, Lower)
• MACD_Cross Zero
• WRB Confluence v1.0
• Average True Range Stop Loss Finder v2.4
• Aroon Oscillator [BigBeluga]
• ADX and DI for v4
• RVOL + Volume Z-Score v2.1
• Volume Delta
• HTF Reversal Divergences [LuxAlgo]
• Sharpe and Sortino Ratios

NOTE: EMA20 is not currently in the export. LORP Moving Averages outputs
EMA50 (MA#1) and SMA200 (MA#2) only. Full EMA stack (8>20>50) validated by
factor study (Section 5) is not fully checkable with current export.
LORP Confluence v1.4 adds EMA21 and EMA34 to the data window.

5. Factor Validation Study
Source: LORP_MultiTicker_Confluence_Report_v2.html
Study: 10 tickers — TSLA, GTES, WFC, CF, JNJ, LUNR, ODFL, CSWC, MTSI, IBKR

Validated factors — KEEP:
Factor                      Verdict       Notes
Aroon Oscillator > 0        9/10          Strongest universal factor. +6.7pp to +40pp.
EMA Stack (20>50, P>50)     8/10          TSLA and MTSI only outliers.
MACD > Zero                 8/10          Same outliers as EMA.
%B above 0.5                8/10          CF edge 0.47 — largest single factor gap.
RVOL declining from peak    7/10          Direction matters, not level alone.
                                          Surge then normalise = accumulation pattern.
WRB Prior 5 Bars            6/10          Moderate positive. Same pattern as RVOL.
PP Prior 3 Bars             6/9           Prior-bar PP > entry-bar PP.
                                          PP on entry bar may mean move has started.

Removed factors — NEGATIVE EDGE:
Factor                      Verdict       Notes
MACD > Signal Line          9/10 fail     Universally counterproductive. Never use.
WRB on Entry Bar            7/10 fail     Chasing the move — wide bar at entry = bad.
Distance from Kernel        7/10 fail     Used internally by LORP. No additive value.

6. Current Analysis Files
File                                          Description
LORP_MultiTicker_Confluence_Report_v2.html    10-ticker factor study (primary reference)

7. LORP Confluence v1.4 — TradingView Indicator

Purpose: Companion indicator showing whether the environment is right for
a LORP entry. Does NOT replace LORP — LORP makes the entry decision.

Current version: v1.4 (deployed May 2026)
File: LORP_Confluence_v1.4.pine

Tier 1 — Hard filters (ALL must pass):
  EMA21 > EMA34        (CAP short-term ribbon bullish)
  EMA21 > SMA200       (broad trend health)
  ADX >= 17            (trend strength present)
  DI+ > DI-            (bullish trend direction)
  ATR% 1–8%            (volatility in tradeable range)

Tier 2 — Confluence scoring (7 effective factors):
  Booker Proximity     DISABLED in Pine Script — hardcoded true, not scored
                       (re-enable when using as pre-entry warning tool)
  Booker Bullish Close close > open on signal bar
  BB %B > 50           or price walking upper band
  Stochastic RSI       K > 20 and K > D
  Aroon Oscillator     >= 15
  RVOL + Vol Delta     RVOL >= 1.0 AND bullish close (or Aroon >= 60)
  WRB                  wide range bar within lookback bars
  MACD                 MACD > Signal AND gap widening

Pass threshold: tier2_min = 4 of 7 effective factors

Visual output:
  Green circle above bar  = Full Confluence Pass (Tier 1 + Tier 2)
  Yellow diamond          = Tier 1 Pass / Tier 2 Marginal
  Red X                   = Tier 1 Fail (shown on last 5 bars only)
  Label on current bar    = status, T2 score/7, proximity tier, dist from EMA21

Data window outputs (for morning brief scanner):
  Full Confluence Pass             — plot on all bars (barstate.islast issue — see bug below)
  Tier 1 Pass / Tier 2 Marginal   — plot on all bars
  Tier 1 Fail                     — plot on all bars
  EMA21                           — current value (reliable)
  EMA34                           — current value (reliable)

Known bug: barstate.islast plots are intended to output 1 only on the
current bar, but the CDP scanner reads historical bar values rather than
the live bar. This causes the indicator flags to be unreliable for scanner use.
The morning brief now calculates Tier 1 and Tier 2 directly from raw data window
values and ignores the indicator pass/fail flags entirely.
This bug should be fixed in the Pine Script when time permits (separate task).

8. Morning Brief — Architecture (as of 11 May 2026)

The morning brief runs at 7:00 AM AEST Tue–Sat via launchd (updated 25 Sep 2026). A US-close
guard in morning-brief.sh waits until 16:25 New York time if started before the close has settled
(applies Nov–Mar, US standard time, when 7:00 AEST = 16:00 NY). A cloud scheduled task 'Daily sector
rotation report' runs 16:15 NY (before the brief) with sector/sub-industry rotation + SID-stage flags.
Since 8 Oct 2026 it also saves sector_rotation_<date>.json, which morning-brief.sh turns into the ROTATION
header at the top of the brief (rotation-header.cjs).
Script: ~/tradingview-mcp-jackson/scripts/morning-brief.sh
Analyser: ~/tradingview-mcp-jackson/scripts/analyse-brief.cjs

Clean-tab fix (26 Sep 2026): the scanner now skips "SID Clean" / "LORP Clean" tabs and selects the page
that actually carries the required study (Lorentzian for LORP) — src/connection.js. Brief of 26 Sep failed
before this fix (LORP layout not matched, fell back to a page without Lorentzian) and was re-run at 09:30.
- **Empty-screener warning (14 Oct):** brief of 14 Oct scanned only 228 symbols because SID Screener, LORP Screener
  and SBT Scans were empty at 07:00 (not refilled after the 13 Oct brief cleared them); TV SID ENTRY watchlist alerts
  dropped for the same reason. morning-brief.sh now checks those three sections after the watchlist sync and, if any
  are empty, logs a warning, adds "⚠ screeners empty" to the notification and puts a warning line at the top of the
  email. Notification LORP count fixed (pattern now matches "LORP — N LC entries").

Required-study wait (2 Oct 2026): the 2 Oct SID scan aborted with REQUIRED STUDY MISSING on the correct
layout even though the indicator computed fine moments later. src/core/morning.js now re-reads study values
every 2s for up to ~20s before counting a symbol as missing. Shared scanner code, so it covers the LORP scan
(Lorentzian) as well as SID.

DUAL-LAYOUT SCAN ARCHITECTURE:
  Scan 1 — LORP layout (runs FIRST):
    Switch to LORP layout → wait 120s → scan LORP SCREENER + LORP BRIEF
    + PULLBACK SCREENER → save brief-DATE-lorp.json
    LORP layout must be open at 6:30am for LC Premium to be pre-calculated.
    Do NOT leave TV on SID layout overnight.

  Scan 2 — SID layout:
    Switch to SID layout → wait 90s → scan SID SCREENER + BTW
    → save brief-DATE-sid.json

  Analysis: analyse-brief.cjs reads both JSON files → combined email output

BRIEF SECTIONS:
  LORP section  — LORP SCREENER + LORP BRIEF tickers
                  TV Screener is sole gate (no additional filtering in code)
                  Columns: Price | Type | Dist | ATR% | RVOL | VD | Aroon |
                           WRB | Range% | vs Open | EMA50 | SMA200
                  Type: Pullback (Dist<1.5) | Trend (1.5-2.5) | Breakout (>2.5)
                  Sorted: Pullback→Trend→Breakout, within each by Dist ascending
                  Split: Buy VD first, Sell VD second (context only)
                  Footer: LORP BRIEF import list (Buy VD tickers alphabetical)

  SID section   — SID SCREENER + BTW (combined, deduplicated)
                  Gate: SID Armed Long/Short = 1 AND Weekly RSI Gate = 1
                  Columns: Price | Dir | SMA200 | Aroon | ADX | ATR% | RVOL | VD | Source
                  Source: BTW flagged separately from SID Screener
                  Split: Long candidates first, Short candidates second

  Pullback section — PULLBACK SCREENER tickers
                  Elevated RVOL (≥2x) table first, then Buy VD, then Sell VD
                  All same-table format with SMA50/SMA200/RVOL/ATR%/VD

  ADX Breakout  — all watchlist tickers with ADX < 18
                  Columns: ADX | RVOL | VD
                  Split: Buy VD first, Sell VD second

KEY COLUMN NOTES:
  Dist      = Distance from Kernel in ATR units (from LC Premium data window)
              Col M in CSV export. Always positive. Low = near kernel.
  vs Open   = (close - open) / open × 100. Negative = pulling back from open.
              Note: prev_close not available from TV MCP API — open used as proxy.
  Range%    = (high - low) / low × 100. Intraday range size.
  WRB       = Wide Range Bar in prior bars (from WRB Confluence indicator)
              Note: currently ~95% pass rate — consider removing if still true
              after 2+ weeks of live data.

WATCHLIST SECTIONS (in TV):
  LORP SCREENER     — LORP tickers from TV Screener (primary)
  LORP BRIEF        — LORP early warning candidates (imported from prior brief)
  SID SCREENER      — SID tickers from TV Screener
  BTW               — SID master ticker universe (99-ticker backtested list; NOT an
                       acronym for a strategy — corrected 15 Sep 2026, see
                       SID_Project_Continuity.md / analysis/sid-btw-universe/)
  PULLBACK SCREENER — Pullback strategy candidates

TV SCREENER CRITERIA (LORP):
  ATR 1–5%, MACD>0, EMA21>EMA34, Vol>500K, RelVol>0.8,
  Price>EMA34, Aroon Down<30%, RSI 45-75

INDICATORS REQUIRED ON LORP LAYOUT:
  ML: Lorentzian Classification Premium  (Kernel, Distance from Kernel)
  LORP Confluence v1.4                   (EMA21, EMA34)
  LORP Moving Averages                   (MA#1=EMA50, MA#2=SMA200)
  WRB Confluence v1.0                    (WRB Prior Bars)
  Volume Delta                           (Vol Delta)
  RVOL + Volume Z-Score v2.1             (RVOL ratio)
  Average True Range Stop Loss Finder    (ATR%)
  ADX and DI for v4                      (ADX — for ADX Breakout section)
  Aroon Oscillator [BigBeluga]           (Aroon Oscillator)

INDICATORS REQUIRED ON SID LAYOUT:
  SID Confluence v1.0 (SID-C)  — outputs to data window:
    SID Armed Long, SID Armed Short, Weekly RSI Gate,
    Weekly MACD Align, Aroon Osc, ADX, ATR%, Gap/ATR Ratio,
    Weekly RSI, SMA200

9. LORP Confluence Checker (Mac Automator) — Version History

Background
Evaluates confluence context for LORP Long signals. All factors INFORMATIONAL
ONLY. No hard gates, no pass/fail, no scoring. The only gate is signal presence.
Signal detection: Long (Chart) = 1 within 2 bars.

CSV export requirements (v3.3):
  Signal:  Long (Chart) col 60
  MA#1:    EMA50 (combined MA indicator, slot 1)
  MA#2:    SMA200 (combined MA indicator, slot 2)
  Other:   Upper, Lower (BB), MACD, Aroon Oscillator, RVOL ratio,
           WRB Prior Bars, Pocket Pivot, Volume Delta (Close),
           ATR% raw (buffer ref), Volume

v3.3 (7 April 2026) — current production
• FIX: RVOL corrected to declining-from-5-bar-peak check (was level-based).
• FIX: "HTF RSI Div" renamed to "Daily RSI Div" throughout output.

v3.2 (7 April 2026)
• FIX: Column detection for new combined MA indicator
• FIX: EMA stack replaced with separate EMA50 + SMA200 context lines
• FIX: Earnings date warning removed (SID-specific)

v3.1 (7 April 2026)
• FIX: Weekly RSI/MACD removed from header (not gates for LORP)

v3.0 (7 April 2026)
• REWRITE: fully informational, no scoring, no threshold
• CHANGE: Signal detection to Long (Chart) = 1, 2-bar lookback
• ADD: Weekly RSI/MACD (informational), HTF Divergence, HTF Pattern, SMA200, ATR%
• REMOVE: Pass/fail, MACD>Signal, WRB on Entry Bar

v2.1 (prior — zsh)
• 7 scored factors, pass threshold 5/7
• Signal: Buy column (now empty in current exports)

10. LORP Daily Scanner — Scope (7 April 2026)
Status: Scoped, not yet built. Morning Brief now partially fulfils this role.

Design Decisions
• Universe: Extended US large-cap/ETF list (~327 tickers in current morning brief)
• Timeframe: Daily bars, weekly HTF
• Scan timing: End of day (GitHub Actions)
• Signal logic: Cannot replicate LORP ML classification in Python. Scanner checks
  confluence conditions that make a LORP signal worth acting on.
• Long-only at this stage.

NOTE: The morning brief (Section 8) now provides a real-time LORP screen at
6:30 AM using live TradingView data. This may reduce the need for a separate
end-of-day scanner.

11. Pending Items (11 May 2026 — see CURRENT STATE at top for Aug 2026 status)
• Fix LORP Confluence v1.4 barstate.islast bug in Pine Script
• Investigate ShapeZ detection in data window for pre-entry warning
• Request jdehorty increase ShapeZ visual size on chart
• Alert lag bug — awaiting response from jdehorty (reported 8 May 2026)
• Review exit signal columns (Col K StopBuy) — empty due to dynamic exits selected
• Confirm envelope band ATR calculation method with jdehorty
• Monitor clean vs full layout for label rendering differences
• Monitor WRB pass rate — if still ~95% after 2 weeks, remove from brief
• Investigate No LC data tickers (CBT, CVS, LINC, MAS, P, POWI) — consistently
  failing to return Distance from Kernel despite LC Premium being on chart
• Validate SID section signal quality over 2–4 weeks of live runs
• Update SID Project Continuity document with new brief architecture

12. LOR HC Nano — Version History

Current version: R5.4 (11 April 2026)
File: LOR_HC_Nano_R5.4.pine
Pine Script overlay indicator for trailing stop management on LORP trades.

R5.4 (11 April 2026) — current
• ADD: Trade Context input group — Entry Price, Initial SL, Manual Stop Override,
  Min Return % Floor, Show RR Levels, Show Live Return Label
• CHANGE: Default Ratchet Mode changed from "Chandelier" to "Both"
• NOTE: ATR multiplier for LORP: 2.0–2.5 for trending names.
  Default 1.4 too tight for higher-volatility stocks. Use 1.4–1.5 for low-vol
  large caps, 2.0–2.5 for higher-volatility names.

R5.3 (February 2026)
• ADD: Manual Stop Override

R5.2 (January 2026)
• ADD: Show Warnings toggle, LL/HH lines in Data Window

R5.1 (prior)
• Core hybrid stop: Chandelier + Structure, more conservative chosen
• Ratchet Mode: None / Chandelier / Chosen / Both

Core mechanics (all versions):
• Chandelier stop: highest(high, lookback) - ATR_mult × ATR
• Structure stop: lowest(low, window) - struct_mult × ATR
• Chosen stop: more conservative (higher for longs) of the two
• Ratchet: one-way tightening — stop can only move in profitable direction

Document originally written: 11 May 2026. See CURRENT STATE section at
top of file for 2 August 2026 status.
Google Doc: https://docs.google.com/document/d/1khM5Pr5ozYhAbsSBiX131hqXaKxMe5I94paVbdo2h5Y/edit

13. LORP Entry Signal Analysis — CSV Findings (8 May 2026, HISTORICAL —
    see CURRENT STATE at top: kernel-distance proved unreliable/repainting)

Findings from CSV analysis of 7 tickers (ARWR, IYW, VSAT, ACA, SPMO, IRM,
INDV), 8 May 2026:
  1. Entry trigger: the Lorentzian Buy price (CSV Col I) = the session LOW
     of the entry bar — the ML classifier fires at the bar extreme.
  2. Two entry types: Kernel Touch (Distance from Kernel < ~1.5 ATR, kernel
     rising) and Breakout (price breaks above Upper Envelope Far).
  3. Pullback-to-trend structure: strong multi-bar rally, mild pullback on
     lower volume, price holds above rising MAs, Lorentzian captures the
     dip as a continuation buy.
  4. Distance from Kernel as a quality indicator (tighter = cleaner pullback)
     — this specific use was later found unreliable; see CURRENT STATE.
  5. ShapeZ (Col Z) sometimes fires days-to-weeks before the Buy entry as
     an early warning, observed on the 1D chart only.
  6. Chars columns (U-X) are ML reversion signals, not entry triggers —
     Buy can fire with all Chars = 0.

The proposed kernel-distance-based morning-brief filter that followed from
these findings was tested and abandoned — see the repainting finding in
CURRENT STATE at the top of this document. David's live-recorded signal
dates remain the reliable anchor going forward.

- **16 Nov 2026 — candidate follow-up tracker:** `scripts/candidate-tracker.py` (run at the end of morning-brief.sh) follows every brief candidate — SID Long/Short rows from brief-<date>-data.csv, LORP rows from data/lorp_signal_log.csv — from the open of the first US session on/after the brief date, recording direction-adjusted close returns at 1/3/5/10 sessions and 5/10-session best/worst moves (Yahoo daily bars). Output data/candidate_tracker.csv + ~/Downloads/Briefs/candidate-review-latest.md. Taken trades marked via data/taken.csv (date,symbol). Purpose: check entry/no-entry decisions against what untaken candidates did.

- **20 Nov 2026 — STB LORP routine revised:** now three steps — 1,2,3 Pullback Bullish (primary), MACD Bullish Signal Line Cross (low priority), 50 DMA Support on 2 consecutive days (back-to-back). Removed: New 52 Week Closing High (live LORP trades near the 52-week high did worse) and both New Uptrend + Volume Surge combos (breakout/chase, not pullback; zero yield). None of the STB scans is validated against LORP trades — candidate feeds only. Export names ("LORP - <scan>-<date>.csv") route to the LORP merge as source SBT.

- **24 Nov 2026 — LORP Pattern column switched to "Candlestick Patterns Identified":** David put Candlestick Patterns Identified (update 1-17-26) on the LORP layout because it agrees with the STB better for LORP. `analyse-brief.cjs` now reads its Data Window flags (1 = fired on the signal bar) for the Pattern column: 🟢 bullish (Bullish Engulfing, Morning Star, Bullish Kicker, Piercing Line, Bullish Harami, Bullish Belt), 🔴 bearish (Bearish Engulfing, Evening Star, Bearish Kicker, Bearish Harami, Hanging Man, Shooting Star), neutral (Hammer, Inverted Hammer, Doji); blank = none, — = indicator missing. Signal bar only (no 20-bar lookback). SID still uses SID Pattern Finder. Supersedes the 19 Oct Pattern Finder column above. Commit 877d647.
- **24 Nov 2026 — LORP audit & layout changes (David):** the scan only reads indicators that are visible (eye on) — hidden ones return no Data Window values. David hid BB, AVWAP, Chandelier and CE (too many on chart), removed CAP Strong Demand (SD), and moved CAP Tools to the LORP Clean layout (first-pass manual check, same as SID Clean) — so CAP/Room/AVWAP/SD columns now show "—" by design. SID Pattern Finder restored on the LORP layout; David is turning Candlestick Patterns off. Brief now uses Candlestick if visible, else falls back to SID Pattern Finder.
- **24 Nov 2026 — Kernel dist fix:** LC Premium stopped exporting "Distance from Kernel" after 10 Nov, so Kernel dist was blank and entry type logged "No LC data". Brief now computes (close − Kernel Regression Estimate) ÷ Wilder ATR14 from the scan bars (checked against AAL 10 Nov: 2.088 exported vs 2.098 recomputed).
- **24 Nov 2026 — Brief layout v2 (LORP):** screener match / not-in-scan lines now sit under the LORP heading, followed by a bold "LORP Keys" bullet block. Section 2 is renamed "Momentum" (MACD0, DI, ADX, RVOL, VD, ATR%, Kernel dist). Path / First hurdle / Room / CAP / SD were dropped (CAP is on LORP Clean; SD removed). Section 3 is renamed "Sector & MACD-cross context" with the AVWAP column dropped (AVWAP hidden). Keys print under each table. An "Object Tree Divider — OFF" Pine script was saved to David's TradingView account. It plots nothing (the scan ignores it) and is used to separate hidden indicators in the Object Tree.
- **29 Nov 2026 — LORP watchlist moved into the repo:** the persistent LORP watchlist (`lorp_watchlist.json`) now lives at `data/lorp_watchlist.json` in this repo (was iCloud Working Files/Trading/MCP). Bitdefender Safe Files protected that iCloud folder and was blocking/prompting on writes; David has since removed it from the protected list. Continuity docs are copied every 15 min to ~/Trading Indicators/continuity (Google Drive synced) instead of iCloud.
- **29 Nov 2026 — Temp Trading Inbox is now a drop box only:** `drive-inbox-pickup.sh` deletes each recognised file from My Drive › Temp Trading Inbox once it is safely copied to ~/Downloads/Briefs or SBT_Latest (Downloads is backed up to Drive as "My Mac Mini", so Briefs is the single lasting copy; Drive Trash keeps Inbox deletions 30 days). The 34 files already there were cleared on the first run.
- **29 Nov 2026 — Candidate follow-up + index filter:** `candidate-review-latest.md` now also lists the newest candidates (1–4 sessions so far, Day 1 / Day 3) so recent briefs show before their 5-session result. Indexes and futures (SPX, NDX, DJI, IXIC, RUSSELL, VIX, … and any '!' ticker, or anything scanned from an index feed such as SP_DLY:) are no longer SID/LORP candidates in the brief and are excluded from the tracker; context-only sections (PRE MARKET CHECKLIST, SECTOR ETFS) keep them. They came from the PRE MARKET CHECKLIST section (which the SID scan also reads; context sections were exempt from the $10–$300 range); only one future ever (PL1!, 10 Nov). No watchlist change needed.
- **29 Nov 2026 — TVX nightly pull re-enabled:** the scheduled task "SID/LORP nightly pull — TVX (TV MCP)" had been switched off since 17 Nov (not by David), so no TVX CSVs reached the merge apps 18–28 Nov. Re-enabled; first run Tue 1 Dec ~07:07 AEST. Old tvmcp_test folder in Briefs (10–11 Nov trial) is obsolete.
- **29 Nov 2026 — Candidate review now judges each entry at day 5 and day 10:** `candidate-tracker.py` (runs with every brief) adds (1) "Reached day 5 / day 10 on this run" tables — every candidate maturing that day with its triage status, Gap/ATR, day 1/5/10, best/worst, whether RSI 50 was reached (and in how many bars) and a SID-style result (next open → close of the RSI 50 cross, or day 15; no stop); (2) a running SID scorecard by triage status. Uses Yahoo daily bars + the SID audit records. Reason: sid-outcomes.cjs has filled no outcomes since 7 Oct (it only sees symbols still present in later SID scans, and candidates drop out of the screener next day). First scorecard (small, Oct–Nov only): shorts Review now/Conditional reached RSI 50 94–96% (avg +4.3%) vs Excluded 67% (−1.9%); longs Excluded did not do worse than Conditional (n 23 vs 52) — keep watching.
- **29 Nov 2026 — CORRECTION to the first scorecard above:** it counted winners that reached RSI 50 early while losers were still open, and modelled no stop, so the 87–96% figures were inflated. Rerun on finished trades only with the SID stop (trading-indicators `analysis/brief-candidates/FIRST_PASS_RESULTS.md`, 196 finished): longs all 71% win / PF 1.21 (Conditional PF 0.97, Excluded PF 0.89), shorts all 53% / PF 1.37 (Conditional PF 4.21, Excluded 0.99). Taken trades: longs 6, 83%, +2.0%; shorts 3/3. Exclusions are mostly EARNINGS_NEAR (longs 12 of 21, shorts 19 of 20), not room. The tracker scorecard now uses finished trades + SID stop.
- **29 Nov 2026 — Earnings-near SID candidates removed entirely (David: never taken):** the brief drops any SID candidate with earnings within 14 trading days from every table and the appendix (`analyse-brief.cjs`), and the follow-up tracker skips them (they stay in the audit file only). Scorecard now also splits Excluded into room (opposing zone / hurdle near) vs other reasons. All Markdown tables in both repos are column-aligned by `Trading Indicators/tools/align_md_tables.py`, which now runs in both daily commit jobs.
- **29 Nov 2026 — Scorecard stop now rebuilt from prices:** the SID stop in the candidate scorecard is now the true setup low/high (latest RSI entry into the zone → signal bar, floor/ceil) from daily prices, not the audit Gap/ATR estimate. Triaged groups barely changed (Review-now longs 9/12 stopped either way; Conditional 28 → 30), so the earlier estimate was close. Recent long candidates have been stopped out often (Review now 25% win, Conditional 49%); shorts holding up (Conditional 65% win, PF 2.19). Taken trades in the model use next-open entry and the rule stop, so they will differ from David's actual fills/stop adjustments.
- **30 Nov 2026 — Drive folder renamed "Trading Inbox" → "Temp Trading Inbox"** (David, so it's clear it is a temporary drop box). Folder id unchanged (1UhrLrms6-DQiH8wBz4xmocsi6sVp6DzC), so the TVX nightly pull and sector rotation scheduled tasks keep uploading to it; `drive-inbox-pickup.sh` INBOX path updated to the new name.
- **30 Nov 2026 — Brief: ADX column added to LORP section 1** (David), after Signals (no Side column — LORP is long-only). Same value/arrow/change as section 2's ADX. Display only, not a gate.
- **9 Dec 2026 — AI Edge Optimizer per-stock LC settings: do NOT transfer to LC Premium / LORP (tested on GM):** the optimizer tunes the open-source LC v2 and scores long+short position flips at bar close. GM trials #200 (score PF 6.76, 49 trades, 75% WR) and follow-up #181 (PF 9.93, 39 trades, 80% WR) loaded into Premium in TradingView gave LORP long trades of: #200 7 trades, 2 wins, about −14% total; #181 12 trades, 4 wins, about −19% total. Current settings on GM (LORP Default exit + kernel stop): 15 trades, 40% WR, −20%. Most Premium entries were the same dates under all three settings, so the settings barely change Premium's Buys; the optimizer's gain comes from scoring its own script's flips (incl. shorts). Max Bars Back also limits signals to the last N bars (1649 ≈ from May 2020), so it partly chooses which years are scored. "Run This Follow-Up" narrowed further and scored higher but did worse in TV. AZTA (#156): 16 trades, 56% WR, +17% vs before 5 trades, 20% WR, −10% (earlier "13 trades / no signals since Dec 2023" was a script bug, corrected). Recommendation (awaiting David): keep current LORP settings; optimizer scores are not evidence for Premium unless it can score Premium long-only with the Default exit.
- **9 Dec 2026 (evening) — IBM: Premium vs LC v2, David's settings vs Optimizer #227 (run via TV MCP, not the chart):** LORP long entries/exits taken from each script's Backtest Stream (+1 / +2), filled at the next open like the Adapter, no stop, common window 26 Feb 2024 – 8 Dec 2026 (Premium output capped at 700 bars). **Premium and the open-source v2 produced identical trades for the same settings.** David's settings (Neighbors 15, MBB 3000, regime −0.1, enhanced smoothing): 8 trades, 50% WR, +2.0% total, PF 1.19. Optimizer #227 (Neighbors 1, MBB 3094, full history, regime/volatility off, kernel 5/31/24, features RSI 44/4, WT 28/9, CCI 29/5, ADX 31, RSI 20/5): 11 trades, 73% WR, +31.1%, PF 8.4. NWE Envelope Strategy (Julien_Eche, 1 share): 27 trades, 52% WR, +37.0%, PF 1.53. IBM buy & hold +55%. So the gap David saw is the settings, not v2 vs Premium. This revises the GM note above ("settings barely change Premium's Buys") — when every #227 setting is applied, Premium changes exactly as v2 does; the GM chart test may not have had every setting applied. Caveat: #227 was tuned on IBM history that includes this window (in-sample); forward test needed.
- **9 Dec 2026 (evening) — Premium vs LC v2 on four tickers (IBM, GM, AAPL, ABT), David's settings and Optimizer #227:** same method as the IBM note (Backtest Stream +1/+2, next-open fills, no stop, ~Feb 2024 – 8 Dec 2026). **Premium and v2 gave identical LORP long trades in all 8 comparisons.** Results (Premium = v2): IBM yours 8 tr/+2.0%/PF 1.19, #227 11/+31.1%/8.4; GM yours 6/+34.7%/11.0, #227 14/+28.0%/2.56; AAPL yours 3/+8.5%/all wins, #227 14/+25.7%/4.33; ABT yours 5/+10.4%/3.5, #227 9/+5.8%/2.12. #227 (tuned on IBM) helped IBM and AAPL, hurt GM and ABT. NWE Envelope Strategy (1 share, no costs): IBM 27/+37.0%/1.53, GM 39/+82.9%/2.40, AAPL 31/+28.2%/1.76, ABT 30/−32.3%/0.55. Buy & hold: IBM +55%, GM +113%, AAPL +95%, ABT −10%. Premium's value is therefore its extras, not the Buy/exit signal: the brief and Adapter use Premium-only outputs — Envelope Far/Average/Near bands, Mean Reversion and First Pullback events (stream ±3/±4/±5), Distance from Kernel (the brief already recomputes this itself). Dropping Premium would remove the FP/MR workflows and envelope columns unless rebuilt. David to decide.
- **10 Dec 2026 — AAPL, Premium + LORP Backtest Adapter, David's settings vs AAPL Optimizer settings (David's chart runs, 1 share):** run A (taken first, assumed standard settings) 24 trades, 37.5% WR, PF 1.49, +$23.78, history from 2017; run B (assumed optimizer settings) 25 trades, 52% WR, PF 0.97, −$1.41, history from 2014 — different start dates because Max Bars Back differs, so headline totals are not comparable. Over the overlapping period (mid-2021 → Dec 2026, 13 trades each): A +11.3% summed (6 wins; one +14.4% trade Apr–Jun 2026 carries it), B +3.7% (7 wins). No improvement from the optimizer settings on AAPL. Clarification from David: "v2" refers to the Optimizer's version numbering, not a LORP base version; Premium has a neighbours-count limit that affects loading some optimizer settings.
- **10 Dec 2026 — Does the NWE Envelope Strategy lead LORP? (David's observation on AAPL):** checked 25 LORP Buys (IBM, GM, AAPL, ABT; David's settings; Feb 2024 – Dec 2026). An NWE entry came 0–10 bars before 68% of LORP Buys vs 62% of all days (0–5 bars: 40% vs 39%; median gap 7 vs 8 bars). NWE fires about every 10–15 bars, so one is almost always just before any given day — no real lead over LORP. NWE on AAPL from 2021 (David's chart, 1 share): 60 trades, 53% WR, PF 1.31, +$57.20 vs LORP Adapter over the same years roughly +$24 (standard) / −$2 (optimizer); NWE trades ~4–5× as often, no costs included. Premium accepts at most 100 neighbours; David's lower-neighbour trial was unimpressive.
- **10 Dec 2026 — Backtest cost standard: 0.3% commission per order (David).** LORP Backtest Adapter → v2.32 (margin 100% long/short so leverage shows 1x instead of "Infinity"; commission 0.3% per order = 0.6% round trip; logic unchanged; v2.31 moved to Trading Indicators/archive/strategies). NWE Envelope Strategy → v1.2 in testing/ with the same costs and margin.
- **11 Dec 2026 — AAPL rerun with Optimizer settings exported directly to TradingView (Premium + Adapter v2.31, 1 share, no commission):** 29 trades from ~May 2021, 48% WR, PF 2.78, +$119.84 (largest trade Apr–Jun 2026 +19.6% / +$50.17; +$69.67 without it). Same period with David's standard settings ≈ +$24; the earlier manually entered optimizer settings ≈ −$2. So the manual entry most likely missed settings (as suspected on GM) — use the direct export. Rough net after 0.3%/order: ≈ +$75 vs ≈ −$10 standard. Still in-sample (tuned on AAPL history including this period); forward test before adopting.
- **11 Dec 2026 — IBM and GM with Optimizer settings exported directly (Premium + Adapter v2.31, 1 share, no commission):** IBM 21 trades from ~Oct 2021 (1 open +12.7%), 52% WR, PF 2.11, +$108.13; GM 23 trades from ~Jun 2021, 61% WR, PF 1.27, +$6.73. Over the common window used before (Feb 2024 → Dec 2026, summed %): IBM ≈ +21% closed (+34% incl. open) vs David's standard settings +2.0%; GM ≈ +4.5% vs standard +34.7% (standard figures from the 9 Dec Backtest Stream method, no stop — approximately comparable). IBM's 2026 had four losses in a row (−2.0/−5.2/−8.8/−4.8%) before recovering. Scorecard so far (in-sample): optimizer settings better on AAPL and IBM, worse on GM. Per-ticker tuning is not consistently better; forward test both before switching. Optimizer credits exhausted for now (daily allowance).
- **11 Dec 2026 — Commission corrected to David's real broker cost: greater of $1 or 0.03% per order** (replaces the 0.3% set on 10 Dec). TradingView can't do "greater of", so each strategy uses the effective % at David's typical position size (live STB entry values: SID median ~$780 → ~0.13%/order, ~0.26% round trip; LORP ~$1,000 → ~0.10%/order). SID Strategy v10.5.28 (v5 + v6) = 0.13%; LORP Backtest Adapter v2.32 and NWE Envelope Strategy v1.2 = 0.10%. The $1 minimum dominates below ~$3,333 per position; above that the cost falls to 0.03%/order. Effect on SID backtest per trade: longs +0.74% gross → ~+0.48% net; shorts −0.12% → ~−0.38%.

- **14 Dec 2026 — To do when David returns to LORP:** set up the same safeguard as SID — a "LIVE RULE SET" section at the top of this doc (changed in the same commit as any rule change) and a `LORP_VERSION_REGISTER.md` (version, brief dates, rules) built from the archived briefs; judge past LORP trades by the version of record, never a current-code re-run.
