#!/usr/bin/env python3
"""Loss review (19 Dec 2026, David — "review each loss immediately afterwards"). REVIEW ONLY: never changes any rule.
For each LOSING closed trade not yet reviewed, prints a short review into the morning brief and saves a copy:
  - original stop vs the stop the trade actually exited on (TradingView paper order history, via the daily sync)
  - the SID-rule stop for SID trades (scripts/sid-stop.py) and what would have happened with it
  - which way the BB mid (SMA20) moved between entry and exit
  - where price sat against the earnings-anchored VWAP if earnings came in the 15 sessions before entry
  - three questions for David to answer in the trade's TradesViz notes
Inputs (written by the 'SID daily TradesViz sync', runbook §D/§E):
  ~/Trading Indicators/data/closed_trades.csv  closed_brisbane,symbol,exchange,side,strategy,entry_date,entry,exit_date,exit,qty,net_pnl,tz_trade_ref,account
  ~/Trading Indicators/data/stop_history.csv   symbol,side,entry_date,stop,set_brisbane,ended_brisbane,end_reason,source
Done list: data/loss_reviews_done.csv (tz_trade_ref,reviewed_on). Saved copies: ~/Trading Indicators/analysis/loss-reviews/.
Usage: loss-review.py [--all]   (--all re-prints already reviewed losses)"""
import csv, os, sys, subprocess, datetime as dt, importlib.util
HERE = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, HERE)
import sid_context as X
spec = importlib.util.spec_from_file_location('hhh', os.path.join(HERE, 'sid-hhh.py')); H = importlib.util.module_from_spec(spec); spec.loader.exec_module(H)
TID = os.environ.get('LOSS_REVIEW_TID') or os.path.expanduser('~/Trading Indicators')   # override for tests
CLOSED = os.path.join(TID, 'data', 'closed_trades.csv'); STOPS = os.path.join(TID, 'data', 'stop_history.csv')
DONE = os.path.join(HERE, '..', 'data', 'loss_reviews_done.csv'); OUTDIR = os.path.join(TID, 'analysis', 'loss-reviews')
num = lambda v: float(v) if v not in (None, '') else None

def stops_for(t, rows):
    d0 = dt.date.fromisoformat(t['entry_date'])
    m = [r for r in rows if r['symbol'].upper() == t['symbol'].upper() and r['side'].lower() == t['side'].lower()
         and r.get('entry_date') and abs((dt.date.fromisoformat(r['entry_date']) - d0).days) <= 3]
    m.sort(key=lambda r: r.get('set_brisbane') or '')
    return m

def review(t, stop_rows):
    sym, side = t['symbol'].upper(), t['side'].lower(); d = 1 if side == 'long' else -1
    entry, exitp = num(t['entry']), num(t['exit'])
    L = [f"### Loss review — {sym} {side} ({t.get('strategy') or '?'}) · closed {t['exit_date']} · {t.get('net_pnl')}", '']
    b = X.bars_v(sym) or []
    if not b: return L + ['Price data unavailable — review by hand.', '']
    C = [x[4] for x in b]; rsi = H.wilder_rsi_series(C)
    ie = max((i for i, x in enumerate(b) if x[0] <= t['entry_date']), default=None)
    ix = max((i for i, x in enumerate(b) if x[0] <= t['exit_date']), default=None)
    if ie is None or ix is None: return L + ['Entry/exit sessions not in price data — review by hand.', '']
    atr = X.atr14(b[:ie + 1])
    st = stops_for(t, stop_rows)
    orig = num(st[0]['stop']) if st else None; final = num(st[-1]['stop']) if st else None
    sid_stop = None
    if (t.get('strategy') or '').upper().startswith('SID'):
        try:
            sig = b[ie - 1][0] if ie > 0 else t['entry_date']   # signal = session before the first fill
            out = subprocess.run([sys.executable, os.path.join(HERE, 'sid-stop.py'), sym, sig, side], capture_output=True, text=True, timeout=60).stdout.strip()
            sid_stop = float(out) if out not in ('', 'none') else None
        except Exception: pass
    fmt = lambda v: '—' if v is None else f'{v:.2f}'
    L.append(f"- **Entry / exit:** {fmt(entry)} on {t['entry_date']} → {fmt(exitp)} on {t['exit_date']} ({ix - ie} sessions). ATR at entry {atr:.2f}.")
    # TradingView can modify a stop in place (same order, new price, original timestamp), so the first recorded price
    # is only the original if snapshots were running when the trade opened (19 Dec 2026, David — INTU).
    if st and (st[0].get('set_brisbane') or '') < '2026-12-20':
        st = []
    if st:
        moves = ' → '.join(f"{fmt(num(r['stop']))} ({(r.get('set_brisbane') or '')[:10]})" for r in st)
        L.append(f"- **Stops:** original {fmt(orig)} ({abs(entry - orig) / atr:.1f} ATR from entry), exited on {fmt(final)}. History: {moves}." if orig and entry else f"- **Stops:** {moves}.")
    else:
        L.append('- **Stops:** no reliable stop history for this trade (TradesViz keeps none; daily TradingView stop snapshots start 22 Dec 2026). Check your own record of the original stop against the SID-rule stop below.')
    if sid_stop is not None:
        L.append(f"- **SID-rule stop:** {sid_stop:.2f} ({abs(entry - sid_stop) / atr:.1f} ATR from entry)" + (' — same as the original.' if orig and abs(orig - sid_stop) < 0.01 else '.'))
    # what-if: the widest of original / SID-rule stop, from entry to today
    alt = [s for s in (orig, sid_stop) if s is not None and (final is None or abs(s - final) > 0.005)]
    if alt:
        s0 = min(alt) if d == 1 else max(alt)
        after = b[ie:]
        hit = next((x[0] for x in after if (x[3] <= s0 if d == 1 else x[2] >= s0)), None)
        r50 = next((b[i][0] for i in range(ie + 1, len(b)) if rsi[i] is not None and (rsi[i] >= 50 if d == 1 else rsi[i] <= 50)), None)
        last = b[-1]
        if hit and (not r50 or hit <= r50):
            L.append(f"- **With the {s0:.2f} stop:** stopped on {hit} — the loss would have been larger ({d * (s0 - entry):+.2f}/share).")
        elif r50:
            ex = next(b[i][4] for i in range(len(b)) if b[i][0] == r50)
            L.append(f"- **With the {s0:.2f} stop:** not stopped; RSI 50 on {r50}, close {ex:.2f} → {d * (ex - entry):+.2f}/share ({d * (ex - entry) / entry * 100:+.1f}%).")
        else:
            L.append(f"- **With the {s0:.2f} stop:** not stopped and RSI 50 not reached yet (peak RSI {max(r for r in rsi[ie:] if r is not None):.0f}); last close {last[4]:.2f} on {last[0]} → {d * (last[4] - entry):+.2f}/share ({d * (last[4] - entry) / entry * 100:+.1f}%) still open.")
    if ie >= 20 and ix >= 20:
        m = lambda k: sum(C[k - 19:k + 1]) / 20
        drift = m(ix) - m(ie)
        L.append(f"- **BB mid:** {m(ie):.2f} at entry → {m(ix):.2f} at exit ({drift:+.2f}, {drift / atr:+.1f} ATR) — "
                 + ('moved toward price: less room to the target.' if d * drift < -0.25 * atr else 'moved away from price: more room.' if d * drift > 0.25 * atr else 'little change.'))
    ed = X.last_earnings([sym]).get(sym)
    if ed:
        ie_e = next((i for i, x in enumerate(b) if x[0] >= ed), None)
        if ie_e is not None and 0 <= ie - ie_e <= 15:
            vw, since = X.earnings_vwap(b[:ie + 1], ed)
            L.append(f"- **Earnings:** {ed}, {since} sessions before entry. Entry was {'above' if C[ie] >= vw else 'below'} the earnings VWAP ({vw:.2f}, {(C[ie] - vw) / atr:+.1f} ATR)"
                     + (' — a long still under the post-earnings average.' if d == 1 and C[ie] < vw else ' — a short still above the post-earnings average.' if d == -1 and C[ie] > vw else '.'))
    L += ['', '**For your TradesViz notes:** (1) Did the trade follow the Trade Plan at entry? (2) Was any stop or target change planned, or decided in the moment? (3) One thing to do differently next time.', '']
    return L

def main():
    if not os.path.exists(CLOSED): return
    done = set()
    if os.path.exists(DONE): done = {r['tz_trade_ref'] for r in csv.DictReader(open(DONE))}
    stop_rows = list(csv.DictReader(open(STOPS))) if os.path.exists(STOPS) else []
    todo = [t for t in csv.DictReader(open(CLOSED)) if num(t.get('net_pnl')) is not None and num(t['net_pnl']) < 0
            and ('--all' in sys.argv or t.get('tz_trade_ref') not in done)]
    if not todo: return
    os.makedirs(OUTDIR, exist_ok=True)
    out = ['', '## Loss review — trades closed at a loss since the last brief', '']
    new = []
    for t in todo:
        L = review(t, stop_rows); out += L
        open(os.path.join(OUTDIR, f"{t['exit_date']}_{t['symbol'].upper()}_{t['side'].lower()}.md"), 'w').write('\n'.join(L) + '\n')
        new.append(t.get('tz_trade_ref'))
    print('\n'.join(out))
    if '--all' not in sys.argv:
        first = not os.path.exists(DONE)
        with open(DONE, 'a', newline='') as f:
            w = csv.writer(f)
            if first: w.writerow(['tz_trade_ref', 'reviewed_on'])
            for r in new: w.writerow([r, dt.date.today().isoformat()])

if __name__ == '__main__':
    main()
