# SID daily TradesViz sync — runbook for the scheduled Claude task (16 Dec 2026)

Runs Tue–Sat 07:05 Brisbane, before the morning brief's analysis step. Read-only on TradesViz unless David confirms a write.
Preserve all SID entry, sizing and exit rules. Everything produced is observational.

## A. Refresh open trades (item 2)
1. TradesViz MCP: `get_user_context`, `list_accounts` (Paper Trading), `search_trades` with status=open.
2. For each open trade: `list_executions` → side, quantity, entry price, `native_currency`, open date.
   Stop: `read_trade_targets` if authorised; otherwise run on the Mac
   `python3 ~/tradingview-mcp-jackson/scripts/sid-stop.py TICKER <US signal date> long|short`
   (US signal date = session before the first fill; David records AU dates, allow ±1 day).
   Strategy: SID if `read_trade_plans` (trade_ref) shows the "SID Trade Plan", else LORP/other per David's tags.
3. Write `~/Trading Indicators/data/open_trades.csv` with header
   `symbol,entry_date,exchange,strategy,direction,entry,stop,shares,currency,target,tz_trade_ref,stop_source,target_source,account`
   - `exchange` and `currency` = the TRADED listing and its currency (e.g. CAE → `TSX`, `CAD`), from the executions'
     `native_currency` and the journal symbol — never the US listing for a foreign fill (A01/A02, 17 Dec 2026).
   - `stop_source` / `target_source` = `journal` (read from TradesViz) or `model` (sid-stop.py estimate); blank if unknown.
   - **Confirmed values win (A01):** first read `~/Trading Indicators/data/open_trades_confirmed.csv`. For any trade listed
     there (match `tz_trade_ref`, else symbol + direction), copy its exchange, currency, entry, shares, stop, target and
     their sources unchanged. Never replace a confirmed value with a model estimate. If the journal disagrees, keep the
     confirmed value and report the difference to David. The brief also applies this file, so a stale sync cannot override it.
   Keep a dated copy under `~/Trading Indicators/data/trades/open_trades_YYYY-MM-DD.csv`.

4. **Taken list (19 Dec 2026, David):** for every SID Paper Trading and LORP Paper Trading trade opened since the last run,
   append `opened,symbol,side` (AU open date from the first fill, bare ticker, Long/Short) to
   `~/tradingview-mcp-jackson/data/taken.csv` if not already there. This replaces the old STB pull (last row 1 Oct 2026) and
   is what marks brief and screener candidates as taken in `candidate-review-latest.md`.

## B. SID Trade Plan values for new SID trades (item 5)
1. New = SID trades opened since the last run whose SID Trade Plan has no numeric answers.
2. Compute the 26 values exactly as `analysis/live-trades/build_sid_backfill_2026-12-14_v3.py` does, at the US signal
   close (version of record = that night's archived brief, `~/.tradingview-mcp/briefs/brief-<next AU date>-sid.json`):
   TV "SID Backfill v1.0" (USER;f23090d16c6245309876150f4460ae3f) for ATR%, SMA distances, gap change, MACD H% + change,
   Tramlines/NWE rates, BB/NWE distances, body, flip counts (flips only once the trade has closed); "DMI Lookup v1.0"
   (USER;9734e3d3cbc84b9a89fb145f868c0d90) for ADX/DI; Gap/ATR and RVOL from the archived brief; SPY vs SMA200, VIX,
   Regime and Sector support (STB sector → SPDR ETF, 3-session ±0.3% rule).
2a. **Screener context (19 Dec 2026, David):** look the trade up in `~/tradingview-mcp-jackson/data/candidate_tracker.csv`
   (same symbol and direction, `date` = brief date of the signal). If its `screen` column is filled, add to the plan notes:
   "Screener class: <First/Caution/Defer/Verify/Skip>". Observational only; leave blank if the ticker was not on the screen.
   (The task has no access to ~/Downloads, so use the tracker CSV, not the pine-screener JSON files.)
3. Append rows to `analysis/live-trades/SID_trade_plan_new_<date>.csv`, then `prepare_trade_plan_change` and send David
   the preview. Commit ONLY after David explicitly confirms in the run's session. If write scope is not granted, stop at
   the CSV and say so.

## D. TradingView paper orders (19 Dec 2026, David)
TradingView paper account **"USA"** (TV MCP `list_paper_accounts`; USD, id 25357397 on 19 Dec 2026 — match by name) is where
David places his limit orders. Read-only: never place, modify or cancel orders.
1. `list_paper_orders` with status=active → working orders. Keep entry orders only (no `parent_order_id`); attach each one's
   stop/target from its own `stop_loss`/`take_profit` or from working bracket children with that `parent_order_id`.
2. `list_paper_orders` status=all, date_from = 14 days ago → filled entry orders (no `parent_order_id`, status filled).
   A fill is "in TradesViz" if `search_trades` finds the same symbol (bare ticker) and side opened within ±1 day of the
   fill (Brisbane date) in SID Paper Trading or LORP Paper Trading. Otherwise it is "filled_not_in_tz". (LORP Paper Trading added to
   the connector 19 Dec 2026. If either account is ever missing from list_accounts, still list the fill with
   "note": "<account> journal not readable" so David checks it by hand.) Stop/target from the
   order's `stop_loss`/`take_profit`, else its bracket children.
3. Skip symbols listed in `~/tradingview-mcp-jackson/data/tv_paper_ignore.txt`.
4. Write `~/Trading Indicators/data/tv_paper_status.json` (json.dump, indent 1):
   {"as_of_brisbane": "YYYY-MM-DDTHH:MM", "account": "USA", "pending": [{"symbol","side","qty","limit","placed_brisbane",
   "stop","target","order_id"}], "filled_not_in_tz": [{"symbol","side","qty","fill_price","filled_brisbane","stop","target",
   "order_id","note"}]}. Times = Brisbane, "YYYY-MM-DD HH:MM". The brief prints it (`scripts/tv-paper-status.py`).
5. Never write to TradesViz from this step; it only lists what David still has to enter.
6. **Stop history (19 Dec 2026, David — TradesViz keeps none, A10):** from the same order history (status=all, last 60 days),
   for every filled entry order collect its stop orders: bracket children with that `parent_order_id`, plus later stop orders on
   the same symbol and opposite side created while that position was open (TradingView cancels a moved stop with
   `cancel_reason` "Change brackets for position" and creates a new one). Upsert one row per stop order into
   `~/Trading Indicators/data/stop_history.csv`: `symbol,side,entry_date,stop,set_brisbane,ended_brisbane,end_reason,source`
   (side = the position's side; entry_date = US session of the entry fill; end_reason = filled / moved / cancelled / working;
   source = tv). Never delete rows; key = symbol + side + entry_date + set_brisbane.
   **Correction 19 Dec 2026 (David):** a stop dragged on the chart can be MODIFIED IN PLACE — the order keeps its id and
   `created_at` but shows the new price (INTU: TV shows 272 with the order's 3 Dec timestamp, but David set 263 first and moved
   it later). So the order history alone cannot give the original stop. Therefore also: every run, snapshot the CURRENT price of
   each working stop order into the same file with `end_reason` = `seen` and `set_brisbane` = this run's time; a price that
   differs from the last snapshot for that order id is a move (record it, dated to this run). Original stop = the first
   snapshot, or the SID-rule stop (`scripts/sid-stop.py`) when the trade opened before snapshots began — label which.

## E. Closed trades for the loss review (19 Dec 2026, David)
For SID Paper Trading and LORP Paper Trading trades closed since the last run (`search_trades` status=closed, newest first,
last 14 days), upsert into `~/Trading Indicators/data/closed_trades.csv`:
`closed_brisbane,symbol,exchange,side,strategy,entry_date,entry,exit_date,exit,qty,net_pnl,tz_trade_ref,account`
(entry_date / exit_date = US session dates of the first and last fills from `list_executions`; entry / exit = average fill
prices; net_pnl = base_net_pnl; strategy from tags or account). The brief's `scripts/loss-review.py` reviews every losing trade
once. Read-only on TradesViz.

## C. Log
Append one line to `SID_Project_Continuity.md`: date, open trades written, new trades valued, anything unresolved.
