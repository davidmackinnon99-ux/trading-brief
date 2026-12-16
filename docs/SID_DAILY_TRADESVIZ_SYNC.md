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

## B. SID Trade Plan values for new SID trades (item 5)
1. New = SID trades opened since the last run whose SID Trade Plan has no numeric answers.
2. Compute the 26 values exactly as `analysis/live-trades/build_sid_backfill_2026-12-14_v3.py` does, at the US signal
   close (version of record = that night's archived brief, `~/.tradingview-mcp/briefs/brief-<next AU date>-sid.json`):
   TV "SID Backfill v1.0" (USER;f23090d16c6245309876150f4460ae3f) for ATR%, SMA distances, gap change, MACD H% + change,
   Tramlines/NWE rates, BB/NWE distances, body, flip counts (flips only once the trade has closed); "DMI Lookup v1.0"
   (USER;9734e3d3cbc84b9a89fb145f868c0d90) for ADX/DI; Gap/ATR and RVOL from the archived brief; SPY vs SMA200, VIX,
   Regime and Sector support (STB sector → SPDR ETF, 3-session ±0.3% rule).
3. Append rows to `analysis/live-trades/SID_trade_plan_new_<date>.csv`, then `prepare_trade_plan_change` and send David
   the preview. Commit ONLY after David explicitly confirms in the run's session. If write scope is not granted, stop at
   the CSV and say so.

## C. Log
Append one line to `SID_Project_Continuity.md`: date, open trades written, new trades valued, anything unresolved.
