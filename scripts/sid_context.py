"""Shared helpers (19 Dec 2026, David): daily bars WITH volume, last earnings date, earnings-anchored VWAP, BB-mid drift.
Used by sid-levels.py (brief section 4) and loss-review.py. Display / review only — never changes any rule.
Earnings anchor = the session TradingView files the earnings on (same as Anchored VWAP Levels v1.0 / TV's built-in VWAP),
taken from TradingView's public scanner field earnings_release_trading_date_fq. Typical price hlc3 x volume, as in that indicator."""
import json, subprocess, time, datetime

_bars = {}
def bars_v(ticker, rng='1y'):
    """[(date, o, h, l, c, v)] US sessions, Yahoo daily, USD listings only; None if unavailable."""
    if (ticker, rng) in _bars: return _bars[(ticker, rng)]
    url = 'https://query1.finance.yahoo.com/v8/finance/chart/%s?range=%s&interval=1d' % (ticker.replace('.', '-'), rng)
    out = None
    for _ in range(2):
        try:
            p = subprocess.run(['curl', '--max-time', '25', '-fsS', '-A', 'Mozilla/5.0', url], capture_output=True, check=True)
            r = json.loads(p.stdout)['chart']['result'][0]
            if r['meta'].get('currency') != 'USD': break
            q = r['indicators']['quote'][0]; out = []
            for i, t in enumerate(r['timestamp']):
                row = (q['open'][i], q['high'][i], q['low'][i], q['close'][i], q['volume'][i])
                if None in row: continue
                d = (datetime.datetime.utcfromtimestamp(t) - datetime.timedelta(hours=5)).date().isoformat()
                out.append((d,) + tuple(row))
            break
        except Exception:
            time.sleep(2)
    _bars[(ticker, rng)] = out
    return out

_earn = {}
def last_earnings(listings):
    """{EXCHANGE:TICKER: 'YYYY-MM-DD'} last reported earnings session, from TradingView's public US scanner."""
    need = [s for s in listings if s not in _earn]
    bare = [s for s in need if ':' not in s]
    if bare:   # brief scans can carry bare tickers: look them up by name, primary US listing preferred
        body = json.dumps({"filter": [{"left": "name", "operation": "in_range", "right": bare}],
                           "columns": ["name", "is_primary", "earnings_release_trading_date_fq"], "range": [0, 2000]})
        try:
            p = subprocess.run(['curl', '--max-time', '30', '-fsS', '-X', 'POST', 'https://scanner.tradingview.com/america/scan',
                                '-H', 'Content-Type: application/json', '-d', body], capture_output=True, check=True)
            best = {}
            for r in json.loads(p.stdout).get("data", []):
                name, prim, ts = r["d"][0].upper(), bool(r["d"][1]), r["d"][2]
                if name not in best or (prim and not best[name][0]): best[name] = (prim, ts)
            for b_ in bare:
                ts = best.get(b_.upper(), (None, None))[1]
                _earn[b_] = datetime.datetime.utcfromtimestamp(ts).date().isoformat() if ts else None
        except Exception:
            pass
        need = [s for s in need if ':' in s]
    if need:
        # earnings_release_trading_date_fq = the session TradingView files the last report on (UTC midnight of that day).
        # curl, not urllib: macOS system Python cannot verify TLS certificates here (19 Dec 2026).
        body = json.dumps({"symbols": {"tickers": need}, "columns": ["earnings_release_trading_date_fq"]})
        try:
            p = subprocess.run(['curl', '--max-time', '30', '-fsS', '-X', 'POST', 'https://scanner.tradingview.com/america/scan',
                                '-H', 'Content-Type: application/json', '-d', body], capture_output=True, check=True)
            for r in json.loads(p.stdout).get("data", []):
                ts = r["d"][0]
                _earn[r["s"]] = datetime.datetime.utcfromtimestamp(ts).date().isoformat() if ts else None
        except Exception:
            pass
    return {s: _earn.get(s) for s in listings}

def atr14(b):
    tr = [b[0][2] - b[0][3]] + [max(b[i][2] - b[i][3], abs(b[i][2] - b[i-1][4]), abs(b[i][3] - b[i-1][4])) for i in range(1, len(b))]
    a = sum(tr[:14]) / 14
    for x in tr[14:]: a = (a * 13 + x) / 14
    return a

def earnings_vwap(b, edate):
    """VWAP of hlc3 from the earnings session (first bar on/after edate) to the last bar of b; (vwap, sessions_since) or (None, None)."""
    if not edate: return None, None
    idx = next((i for i, x in enumerate(b) if x[0] >= edate), None)
    if idx is None: return None, None
    pv = sum((x[2] + x[3] + x[4]) / 3 * x[5] for x in b[idx:]); v = sum(x[5] for x in b[idx:])
    return (pv / v if v else None), len(b) - 1 - idx

def mid_drift(b, n=5):
    """Change in the 20-day SMA (BB mid) over the last n sessions, in price units."""
    if len(b) < 20 + n: return None
    m = lambda k: sum(x[4] for x in b[len(b) - k - 20:len(b) - k]) / 20
    return m(0) - m(n)
