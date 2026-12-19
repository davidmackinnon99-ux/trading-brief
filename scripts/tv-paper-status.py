#!/usr/bin/env python3
"""TradingView paper account — pending orders and fills not yet in TradesViz (19 Dec 2026, David).
Display only. Reads ~/Trading Indicators/data/tv_paper_status.json, written each morning by the 'SID daily TradesViz sync'
scheduled task (runbook docs/SID_DAILY_TRADESVIZ_SYNC.md §D) from the TradingView paper account "USA" via TV MCP.
TradingView is the record of what was placed and filled (limit orders, Brisbane-morning placement); TradesViz is the journal.
A fill stays on this list until a matching trade exists in TradesViz. Symbols in data/tv_paper_ignore.txt are left out.
Prints a markdown section to stdout (appended to the brief); prints nothing if the file is missing or stale (> 2 days)."""
import json, os, sys, datetime as dt
P = os.path.expanduser('~/Trading Indicators/data/tv_paper_status.json')
IGN = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'data', 'tv_paper_ignore.txt')
if not os.path.exists(P): sys.exit(0)
d = json.load(open(P))
ign = set()
if os.path.exists(IGN):
    ign = {l.split('#')[0].strip().upper() for l in open(IGN) if l.split('#')[0].strip()}
keep = lambda r: r.get('symbol', '').upper() not in ign and r.get('symbol', '').split(':')[-1].upper() not in ign
asof = d.get('as_of_brisbane', '')
try:
    if (dt.datetime.now() - dt.datetime.fromisoformat(asof[:16])).days > 2:
        print(f"\n**TradingView paper orders:** status file is stale ({asof}) — the daily sync did not refresh it.\n"); sys.exit(0)
except Exception: pass
pend = [r for r in d.get('pending', []) if keep(r)]
unent = [r for r in d.get('filled_not_in_tz', []) if keep(r)]
f = lambda v: '' if v in (None, '') else str(v)
print(f"\n## TradingView paper orders — {d.get('account', 'USA')} (as of {asof} Brisbane)\n")
if unent:
    print("**Filled in TradingView, not yet in TradesViz — enter these:**\n")
    print("| Symbol | Side | Qty | Fill price | Filled (Brisbane) | Stop | Target |")
    print("|---|---|---:|---:|---|---:|---:|")
    for r in unent:
        print(f"| {f(r.get('symbol'))} | {f(r.get('side'))} | {f(r.get('qty'))} | {f(r.get('fill_price'))} | {f(r.get('filled_brisbane'))} | {f(r.get('stop'))} | {f(r.get('target'))} |")
else:
    print("Filled, not yet in TradesViz: none.")
print()
if pend:
    print("**Pending (working) entry orders:**\n")
    print("| Symbol | Side | Qty | Limit | Placed (Brisbane) | Stop | Target |")
    print("|---|---|---:|---:|---|---:|---:|")
    for r in pend:
        print(f"| {f(r.get('symbol'))} | {f(r.get('side'))} | {f(r.get('qty'))} | {f(r.get('limit'))} | {f(r.get('placed_brisbane'))} | {f(r.get('stop'))} | {f(r.get('target'))} |")
else:
    print("Pending entry orders: none.")
print()
