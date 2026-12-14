# SID version register — which rules produced which signals

**Purpose:** every SID trade must be judged by the rules that were live when it was taken. Look up the
trade's US signal date here. Do NOT re-run today's indicator over old bars and call the result "what
happened" (14 Dec 2026, David — after the backfill audit found a v8.5.27 re-run disagreeing with the
archived briefs on 13 trades).

**Source of truth for a past signal:** the archived brief for that night
(`~/.tradingview-mcp/briefs/brief-YYYY-MM-DD-sid.json`, dated the Brisbane morning after the US session).
Its SID study name gives the version. A re-run with current code is allowed only as a labelled comparison
("current-rules re-run"), never as the record.

| Indicator (strategy) | Briefs from      | US sessions approx. | Entry trigger                             | Weekly RSI filter                  | Other rule notes                              |
| -------------------- | ---------------- | ------------------- | ----------------------------------------- | ---------------------------------- | --------------------------------------------- |
| v8.5.10              | 23 May           | 22 May – 1 Jun      | MACD turn                                 | None                               |                                               |
| v8.5.12 (v10.5.4.15) | 3 Jun            | 2 Jun – 7 Jul       | MACD turn                                 | None                               |                                               |
| v8.5.13              | 9 Jul            | 8 Jul – 3 Aug       | MACD turn                                 | None (display flags removed 7 Jul) |                                               |
| v8.5.14              | 5 Aug            | 4 Aug – 24 Aug      | MACD turn                                 | None                               |                                               |
| v8.5.16 (v10.5.12)   | 26 Aug           | 25 Aug              | **MACD cross** (±5 bars of RSI touch)     | None                               |                                               |
| v8.5.17 (v10.5.13)   | 27 Aug           | 26 Aug – 28 Sep     | **MACD cross** + still on confirming side | None                               | Brief gap 4–9 Sep                             |
| v8.5.18 (v10.5.18)   | 30 Sep           | 29 Sep – 9 Oct      | MACD turn (cross optional, off)           | None                               |                                               |
| v8.5.19 (v10.5.19)   | 13 Oct           | 12 – 15 Oct         | MACD turn                                 | **On** (repainting)                |                                               |
| v8.5.20 (v10.5.20)   | 17 Oct           | 16 – 20 Oct         | MACD turn                                 | On (non-repainting)                |                                               |
| v8.5.21              | 22 Oct           | 21 – 22 Oct         | MACD turn                                 | On                                 | Closed-bar brief export                       |
| v8.5.22 (v10.5.21)   | 24 Oct           | 23 Oct – 10 Nov     | MACD turn                                 | On                                 | Chart markers on closed bar                   |
| v8.5.23 (v10.5.22)   | 12 Nov           | 11 – 21 Nov         | MACD turn                                 | On (**corrected** weekly calc)     |                                               |
| v8.5.25–26           | never in a brief | —                   | MACD turn                                 | On                                 | Stutter/re-entry exits removed (warning only) |
| v8.5.27 (v10.5.27)   | 24 Nov           | 23 Nov →            | MACD turn                                 | On (corrected)                     | Gap/ATR anchored-setup correction             |

Before 7 Jul 2026, "Weekly RSI Gate" / "Weekly MACD Align" were display flags only and never blocked a signal.
Stutter/re-entry exits (closed trades early, re-arming setups) were live until v8.5.24; this changes setup state,
so a current re-run can miss setups the live version had armed (e.g. HAE 31 Aug).

## Maintenance rule
Any change to SID entry, exit, filter or Gap/ATR logic adds a row here **the same day**, with the date the
brief first runs it. Briefs are kept permanently — never delete or prune `brief-*-sid.json`.
