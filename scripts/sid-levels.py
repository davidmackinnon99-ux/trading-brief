#!/usr/bin/env python3
"""A18 B2 (David, 17 Dec 2026): reference levels for every SID signal (long and short) — BB midpoint (SMA20) as the
principal reference and the NWE centreline alongside, both as prices and directional ATR distances at the signal close.
DISPLAY ONLY — never changes signals, status, ranking, sizing, stops or the RSI 50 exit.
Data: Yahoo daily via sid-hhh.yahoo_bars (USD listings only); the signal session must exist and the close must match
the TradingView close within 1%, otherwise the row is left blank with a reason (no estimate).
Usage: sid-levels.py <brief-DATE-sid.json> <brief-DATE-levels.json>
"""
import sys, os, json, importlib.util, datetime
HERE = os.path.dirname(os.path.abspath(__file__))
spec = importlib.util.spec_from_file_location('hhh', os.path.join(HERE, 'sid-hhh.py')); H = importlib.util.module_from_spec(spec); spec.loader.exec_module(H)
sys.path.insert(0, HERE); import sid_context as X   # 19 Dec 2026: BB-mid drift + earnings VWAP (David)
EARN_WINDOW = 15   # sessions after earnings during which the earnings VWAP is shown

def signals(scan):
    out = []
    for t in scan.get('symbols_scanned', []):
        if t.get('timeframe') != '1D' or 'error' in t: continue
        st = (t.get('indicators') or {}).get('studies') or []
        sid = next((s for s in st if s.get('name', '').startswith('SID Trading Signals Pro')), None)
        if not sid: continue
        side = 'long' if H.num(sid['values'].get('Long Entry Signal')) == 1 else 'short' if H.num(sid['values'].get('Short Entry Signal')) == 1 else None
        if not side: continue
        q = t.get('quote') or {}
        out.append(dict(ticker=t['symbol'].split(':')[-1], listing=t['symbol'], side=side,
                        session=H.us_date(q['time']) if q.get('time') else None, tv_close=H.num(q.get('close'))))
    return out

def levels(s):
    r = dict(side=s['side'], listing=s['listing'], session=s['session'], reason=None)
    bars = H.yahoo_bars(s['ticker'])
    if not bars: r['reason'] = 'no USD price data'; return r
    idx = [i for i, b in enumerate(bars) if b[0] == s['session']]
    if not idx: r['reason'] = 'signal session missing from price data'; return r
    b = bars[:idx[0] + 1]; Hh = [x[2] for x in b]; L = [x[3] for x in b]; C = [x[4] for x in b]
    if s.get('tv_close') and abs(C[-1] / s['tv_close'] - 1) > 0.01:
        r['reason'] = 'close mismatch Yahoo %.2f vs TV %.2f' % (C[-1], s['tv_close']); return r
    if len(C) < 28: r['reason'] = 'insufficient history'; return r
    d = 1 if s['side'] == 'long' else -1
    atr = H.atr14(Hh, L, C); mid = sum(C[-20:]) / 20; rate, c0, c1 = H.nwe_rate(C)
    dist = lambda lv: d * (lv - C[-1]) / atr if atr else None   # + = level lies ahead in the trade direction
    r.update(close=C[-1], atr14=atr, bb_mid=mid, bb_mid_atr=dist(mid), nwe_centre=c0, nwe_atr=dist(c0),
             nwe_dir='rising' if rate and rate > 0 else 'falling' if rate and rate < 0 else 'flat')
    # 19 Dec 2026 (David, INTU review): which way the BB mid is moving, and where price sits against the earnings-anchored
    # VWAP in the sessions after earnings. Context only, untested as a filter.
    try:
        bv = [x for x in (X.bars_v(s['ticker']) or []) if x[0] <= s['session']]
        if len(bv) >= 25 and bv[-1][0] == s['session']:
            dr = X.mid_drift(bv)
            if dr is not None and atr: r['mid_5d_atr'] = dr / atr          # price units -> ATR, + = mid rising
            ed = s.get('earnings')
            if ed:
                vw, since = X.earnings_vwap(bv, ed)
                if vw is not None and since is not None and since <= EARN_WINDOW:
                    r.update(earn_date=ed, earn_sessions=since, earn_vwap=vw, earn_vwap_atr=(C[-1] - vw) / atr if atr else None)
    except Exception as e:
        r['context_error'] = str(e)[:80]
    return r

def main(src, dst):
    sig = signals(json.load(open(src)))
    ern = X.last_earnings([x['listing'] for x in sig])
    for x in sig: x['earnings'] = ern.get(x['listing'])
    res = {s['ticker']: levels(s) for s in sig}
    json.dump(dict(generated_at=datetime.datetime.utcnow().isoformat() + 'Z', source=os.path.basename(src), results=res), open(dst, 'w'), indent=1)
    print('[sid-levels] %d SID signals: %s' % (len(res), ', '.join('%s=%s' % (k, 'ok' if not v['reason'] else v['reason']) for k, v in res.items())))

if __name__ == '__main__':
    main(sys.argv[1], sys.argv[2])
