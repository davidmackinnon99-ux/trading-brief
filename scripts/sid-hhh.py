#!/usr/bin/env python3
"""SID HHH forward validation (David, 15 Dec 2026 — spec: Trading Indicators/analysis/SID_HHH_2026-12-15/Claude_HHH_requirement.md).

RESEARCH ONLY. Never changes statuses, ordering, sizing or exits in the brief.

HHH (SID LONGS only), frozen 15 Dec 2026, all inclusive, on the completed US daily signal candle:
  1. Wilder ADX(14 DI, 14 smoothing) >= 25
  2. DI- minus DI+ >= 15
  3. Non-repainting NWE centreline rate <= -0.50 %/bar:
       centre[t] = sum_{lag=0..26} w_lag * close[t-lag] / sum(w),  w_lag = (1 + lag^2/1024)^-8
       rate = 100 * (centre[t] - centre[t-1]) / close[t]   (needs two complete endpoints = 28 closes)
  Missing / stale / mismatched-session / invalid input -> unknown ("?"). No other conditions.
Prices: Yahoo daily chart OHLC (same source as the 15 Dec validation study). TradingView ADX/DI from the
brief scan are recorded alongside as a cross-check only.

Commands
  compute <brief-DATE-sid.json> <out brief-DATE-hhh.json>   # before analyse-brief: status per SID long signal
  log <brief-DATE-sid.json> <brief-DATE-hhh.json> <brief-DATE-sid-audit.json>
                                                             # after analyse-brief: append eligible longs to forward log
  outcomes                                                   # (re)derive outcomes for every logged record
  selftest                                                   # acceptance checks
Files: data/sid-hhh/forward_log.jsonl (append-only originals; corrections go to corrections.jsonl),
       data/sid-hhh/outcomes.csv (derived, rebuilt each run).
"""
import json, sys, os, math, datetime, subprocess, csv, time

HERE = os.path.dirname(os.path.abspath(__file__))
DATA = os.path.join(HERE, '..', 'data', 'sid-hhh')
LOG = os.path.join(DATA, 'forward_log.jsonl')
OUT = os.path.join(DATA, 'outcomes.csv')
COST_PP = 0.26
EPS = 1e-9
ADX_MIN, DI_LEAD_MIN, NWE_MAX = 25.0, 15.0, -0.50
STARTED = '2026-12-16'   # first prospective run after deployment; nothing earlier is logged

# ---------- pure calculations ----------
def num(v):
    if v is None: return None
    try:
        x = float(str(v).replace('−', '-'))
        return x if math.isfinite(x) else None
    except ValueError:
        return None

def nwe_centre(closes, t):
    if t < 26: return None
    sw = s = 0.0
    for lag in range(27):
        w = (1 + lag * lag / 1024.0) ** -8
        s += w * closes[t - lag]; sw += w
    return s / sw

def nwe_rate(closes):
    t = len(closes) - 1
    if t < 27: return None, None, None
    c0, c1 = nwe_centre(closes, t), nwe_centre(closes, t - 1)
    return 100.0 * (c0 - c1) / closes[t], c0, c1

def wilder_dmi(H, L, C, n=14):
    """Returns (adx, di_plus, di_minus) for the last bar, Wilder sums (as ADX and DI Wilder Table v3.4)."""
    if len(C) < 2 * n + 1: return None, None, None
    tr, pdm, mdm = [], [], []
    for i in range(1, len(C)):
        up, dn = H[i] - H[i - 1], L[i - 1] - L[i]
        pdm.append(up if (up > dn and up > 0) else 0.0)
        mdm.append(dn if (dn > up and dn > 0) else 0.0)
        tr.append(max(H[i] - L[i], abs(H[i] - C[i - 1]), abs(L[i] - C[i - 1])))
    s_tr = s_p = s_m = 0.0; dx = []; adx = None; dip = dim = None
    for i in range(len(tr)):
        s_tr = s_tr - s_tr / n + tr[i]; s_p = s_p - s_p / n + pdm[i]; s_m = s_m - s_m / n + mdm[i]
        if i < n - 1: continue
        dip = 100 * s_p / s_tr if s_tr else 0.0; dim = 100 * s_m / s_tr if s_tr else 0.0
        d = 100 * abs(dip - dim) / (dip + dim) if (dip + dim) else 0.0
        dx.append(d)
        if len(dx) == n: adx = sum(dx) / n
        elif len(dx) > n: adx = (adx * (n - 1) + d) / n
    return adx, dip, dim

def wilder_rsi_series(C, n=14):
    out = [None] * len(C)
    if len(C) <= n: return out
    g = [max(C[i] - C[i - 1], 0) for i in range(1, len(C))]; l = [max(C[i - 1] - C[i], 0) for i in range(1, len(C))]
    ag, al = sum(g[:n]) / n, sum(l[:n]) / n
    out[n] = 100 if al == 0 else 100 - 100 / (1 + ag / al)
    for i in range(n, len(g)):
        ag = (ag * (n - 1) + g[i]) / n; al = (al * (n - 1) + l[i]) / n
        out[i + 1] = 100 if al == 0 else 100 - 100 / (1 + ag / al)
    return out

def atr14(H, L, C, n=14):
    tr = [H[0] - L[0]] + [max(H[i] - L[i], abs(H[i] - C[i - 1]), abs(L[i] - C[i - 1])) for i in range(1, len(C))]
    if len(tr) < n: return None
    a = sum(tr[:n]) / n
    for x in tr[n:]: a = (a * (n - 1) + x) / n
    return a

def classify(adx, di_plus, di_minus, rate):
    """'pass' | 'fail' | 'unknown' — frozen 15 Dec 2026 thresholds, inclusive, native precision."""
    if any(v is None or not math.isfinite(v) for v in (adx, di_plus, di_minus, rate)): return 'unknown'
    ok = adx >= ADX_MIN - EPS and (di_minus - di_plus) >= DI_LEAD_MIN - EPS and rate <= NWE_MAX + EPS
    return 'pass' if ok else 'fail'

# ---------- data ----------
_cache = {}
def yahoo_bars(ticker, rng='2y'):
    key = (ticker, rng)
    if key in _cache: return _cache[key]
    ysym = ticker.replace('.', '-')
    url = 'https://query1.finance.yahoo.com/v8/finance/chart/%s?range=%s&interval=1d' % (ysym, rng)
    bars = None
    for attempt in range(2):
        try:
            v = subprocess.run(['curl', '--max-time', '25', '-fsS', '-A', 'Mozilla/5.0', url], capture_output=True, check=True)
            r = json.loads(v.stdout)['chart']['result'][0]
            if r['meta'].get('currency') != 'USD': break
            q = r['indicators']['quote'][0]; bars = []; m = r['meta']; n = len(r['timestamp'])
            for i, t in enumerate(r['timestamp']):
                o, h, l, c = q['open'][i], q['high'][i], q['low'][i], q['close'][i]
                # 16 Dec 2026: Yahoo often leaves the just-closed session's bar empty for hours after the close.
                # Fill it from meta (regular-session price / day high / day low) when meta is for that same session.
                if i == n - 1 and c is None and m.get('regularMarketTime') and \
                        us_date(m['regularMarketTime']) == (datetime.datetime.utcfromtimestamp(t) + datetime.timedelta(hours=-5)).date().isoformat():
                    c, h, l = m.get('regularMarketPrice'), m.get('regularMarketDayHigh'), m.get('regularMarketDayLow')
                    o = o if o is not None else c
                if None in (o, h, l, c): continue
                d = (datetime.datetime.utcfromtimestamp(t) + datetime.timedelta(hours=-5)).date().isoformat()
                bars.append((d, o, h, l, c))
            break
        except Exception:
            time.sleep(2)
    _cache[key] = bars
    return bars

def us_date(ts):
    return (datetime.datetime.utcfromtimestamp(ts) + datetime.timedelta(hours=-5)).date().isoformat()

def sid_long_signals(scan):
    out = []
    for t in scan.get('symbols_scanned', []):
        if t.get('timeframe') != '1D' or 'error' in t: continue
        studies = (t.get('indicators') or {}).get('studies') or []
        sid = next((s for s in studies if s.get('name', '').startswith('SID Trading Signals Pro')), None)
        if not sid or num(sid['values'].get('Long Entry Signal')) != 1: continue
        dmi = next((s for s in studies if s.get('name', '').startswith('ADX and DI')), None)
        slf = next((s for s in studies if 'Stop Loss Finder' in s.get('name', '')), None)
        q = t.get('quote') or {}
        out.append(dict(listing=t['symbol'] if ':' in t['symbol'] else (q.get('symbol') or t['symbol']),
                        ticker=t['symbol'].split(':')[-1], version=sid['name'], session=us_date(q['time']) if q.get('time') else None,
                        tv_close=num(q.get('close')), tv_adx=num(dmi['values'].get('ADX')) if dmi else None,
                        tv_di_plus=num(dmi['values'].get('DI+')) if dmi else None, tv_di_minus=num(dmi['values'].get('DI-')) if dmi else None,
                        setup_stop=num((slf or {}).get('values', {}).get('SID Stop L')) or num(sid['values'].get('DBG active_sl')),
                        tv_atr_pct=num(sid['values'].get('ATR%'))))
    return out

def evaluate(sig):
    r = dict(status='unknown', reason=None)
    bars = yahoo_bars(sig['ticker'])
    if not bars: r['reason'] = 'no price data'; return r
    if not sig.get('session'): r['reason'] = 'no signal session'; return r
    idx = [i for i, b in enumerate(bars) if b[0] == sig['session']]
    if not idx: r['reason'] = 'signal session %s missing from price data (stale/mismatched)' % sig['session']; return r
    b = bars[:idx[0] + 1]
    H = [x[2] for x in b]; L = [x[3] for x in b]; C = [x[4] for x in b]
    if sig.get('tv_close') and abs(C[-1] / sig['tv_close'] - 1) > 0.01:
        r['reason'] = 'close mismatch Yahoo %.2f vs TV %.2f' % (C[-1], sig['tv_close']); return r
    adx, dip, dim = wilder_dmi(H, L, C); rate, c0, c1 = nwe_rate(C); a = atr14(H, L, C)
    r.update(adx=adx, di_plus=dip, di_minus=dim, nwe_rate=rate, centre_t=c0, centre_t1=c1, signal_close=C[-1],
             atr14=a, atr_pct=100 * a / C[-1] if a else None)
    r['status'] = classify(adx, dip, dim, rate)
    if r['status'] == 'unknown': r['reason'] = 'insufficient history'
    return r

# ---------- commands ----------
def cmd_compute(sid_path, out_path):
    scan = json.load(open(sid_path)); res = {}
    for s in sid_long_signals(scan):
        e = evaluate(s); e.update({k: s[k] for k in ('listing', 'version', 'session', 'tv_adx', 'tv_di_plus', 'tv_di_minus', 'setup_stop')})
        res[s['ticker']] = e
    json.dump(dict(generated_at=datetime.datetime.utcnow().isoformat() + 'Z', source=os.path.basename(sid_path),
                   rule='HHH frozen 2026-12-15: ADX14>=25, DI- minus DI+ >=15, NWE rate <= -0.50%/bar (longs only)', results=res),
              open(out_path, 'w'), indent=1)
    print('[sid-hhh] %d SID long signals: %s' % (len(res), ', '.join('%s=%s' % (k, v['status']) for k, v in res.items())))

def read_log():
    if not os.path.exists(LOG): return []
    return [json.loads(l) for l in open(LOG) if l.strip()]

def cmd_log(sid_path, hhh_path, audit_path):
    hhh = json.load(open(hhh_path))['results']
    audit = json.load(open(audit_path)); brief_date = audit.get('brief_date') or os.path.basename(audit_path)[6:16]
    if brief_date < STARTED: print('[sid-hhh] before start date, not logged'); return
    have = {(r['listing'], r['signal_date'], r['direction'], r['version']) for r in read_log()}
    os.makedirs(DATA, exist_ok=True); n = 0
    with open(LOG, 'a') as f:
        for rec in audit.get('records', []):
            if rec.get('direction') != 'long' or (rec.get('signal') or {}).get('long_entry') != 1: continue
            tk = rec['symbol'].split(':')[-1]; h = hhh.get(tk)
            if not h:
                # 16 Dec 2026: long signal present in the brief but not in the SID scan (e.g. alert-only) — evaluate it here
                # so the forward log keeps every eligible long. Stop derived from Gap/ATR x ATR (flagged).
                raw = rec.get('raw') or {}
                close, atr, g = raw.get('close'), raw.get('atr'), raw.get('gatr')
                sig = dict(ticker=tk, session=rec.get('bar_date'), tv_close=close)
                h = evaluate(sig)
                h.update(listing=rec['symbol'], version='not in SID scan (%s)' % (raw.get('source') or 'alert'), session=rec.get('bar_date'),
                         tv_adx=raw.get('adx'), tv_di_plus=raw.get('diPlus'), tv_di_minus=raw.get('diMinus'),
                         setup_stop=(math.floor(close - g * atr) if None not in (close, atr, g) else None))
                h['reason'] = ((h.get('reason') or '') + '; stop derived from Gap/ATR').strip('; ')
            key = (h['listing'], h['session'], 'long', h['version'])
            if key in have: continue
            raw = rec.get('raw') or {}
            row = dict(logged_at=datetime.datetime.utcnow().isoformat() + 'Z', brief_date=brief_date, signal_date=h['session'],
                       listing=h['listing'], ticker=tk, direction='long', version=h['version'],
                       version_register='SID_VERSION_REGISTER.md row for ' + h['version'].split()[-1],
                       source=raw.get('source'), brief_status=(rec.get('derived') or {}).get('status'),
                       hhh=h['status'], hhh_reason=h.get('reason'),
                       adx=h.get('adx'), di_plus=h.get('di_plus'), di_minus=h.get('di_minus'),
                       centre_t=h.get('centre_t'), centre_t1=h.get('centre_t1'), nwe_rate=h.get('nwe_rate'),
                       signal_close=h.get('signal_close'), atr14=h.get('atr14'), atr_pct=h.get('atr_pct'), setup_stop=h.get('setup_stop'),
                       tv_adx=h.get('tv_adx'), tv_di_plus=h.get('tv_di_plus'), tv_di_minus=h.get('tv_di_minus'),
                       bullish_confirmation=None, price_source='Yahoo daily chart')
            f.write(json.dumps(row) + '\n'); have.add(key); n += 1
    print('[sid-hhh] logged %d new long signal(s)' % n)

def simulate(bars, signal_date, stop):
    """Next-open entry; exit next open after low<=stop (precedence) or RSI14 close>50. No time stop."""
    i0 = next((i for i, b in enumerate(bars) if b[0] > signal_date), None)
    if i0 is None: return dict(state='pending', note='no entry session yet')
    C = [b[4] for b in bars]; rsi = wilder_rsi_series(C)
    entry = bars[i0][1]
    if stop is None: return dict(state='unknown', note='no setup stop')
    if entry <= stop: return dict(state='skipped', entry_date=bars[i0][0], entry=entry, note='open at/below stop')
    hi = lo = None
    for j in range(i0, len(bars)):
        hi = bars[j][2] if hi is None else max(hi, bars[j][2]); lo = bars[j][3] if lo is None else min(lo, bars[j][3])
        trig = 'stop' if bars[j][3] <= stop else ('rsi50' if (rsi[j] is not None and rsi[j] > 50) else None)
        if not trig: continue
        if j + 1 >= len(bars):
            return dict(state='pending', entry_date=bars[i0][0], entry=entry, trigger=trig, trigger_date=bars[j][0], note='awaiting fill session')
        fill = bars[j + 1][1]
        net = (fill / entry - 1) * 100 - COST_PP
        return dict(state='closed', entry_date=bars[i0][0], entry=entry, trigger=trig, trigger_date=bars[j][0],
                    exit_date=bars[j + 1][0], exit=fill, bars_held=j + 1 - i0, mfe_pct=(hi / entry - 1) * 100,
                    mae_pct=(1 - lo / entry) * 100, net_pct=net,
                    r_multiple=((fill - entry) - COST_PP / 100 * entry) / (entry - stop))
    return dict(state='pending', entry_date=bars[i0][0], entry=entry, note='open')

def cmd_outcomes():
    rows = read_log(); out = []
    for r in rows:
        bars = yahoo_bars(r['ticker'])
        o = simulate(bars, r['signal_date'], r['setup_stop']) if bars else dict(state='unknown', note='no price data')
        if o.get('net_pct') is not None and r.get('atr_pct'): o['net_per_atr_pct'] = o['net_pct'] / r['atr_pct']
        out.append(dict(signal_date=r['signal_date'], listing=r['listing'], version=r['version'], hhh=r['hhh'],
                        brief_status=r.get('brief_status'), **o))
    cols = ['signal_date', 'listing', 'version', 'hhh', 'brief_status', 'state', 'note', 'entry_date', 'entry', 'trigger',
            'trigger_date', 'exit_date', 'exit', 'bars_held', 'mfe_pct', 'mae_pct', 'net_pct', 'net_per_atr_pct', 'r_multiple']
    os.makedirs(DATA, exist_ok=True)
    with open(OUT, 'w', newline='') as f:
        w = csv.DictWriter(f, fieldnames=cols, extrasaction='ignore'); w.writeheader(); w.writerows(out)
    q = sum(1 for r in rows if r['hhh'] == 'pass')
    print('[sid-hhh] %d logged, %d HHH, outcomes rebuilt (%s)' % (len(rows), q, OUT))

def cmd_selftest():
    ok = True
    def check(name, got, want):
        nonlocal ok
        print(('PASS ' if got == want else 'FAIL ') + name, got); ok &= (got == want)
    # exact equality passes: ADX 25, DI+ 10, DI- 25, close 100, centre 95 -> 94.50
    rate = 100 * (94.50 - 95.0) / 100.0
    check('equality passes', classify(25.0, 10.0, 25.0, rate), 'pass')
    check('ADX just under fails', classify(24.9999, 10.0, 25.0, rate), 'fail')
    check('DI lead just under fails', classify(25.0, 10.0001, 25.0, rate), 'fail')
    check('NWE -0.4999 fails', classify(25.0, 10.0, 25.0, -0.4999), 'fail')
    check('missing input unknown', classify(25.0, None, 25.0, rate), 'unknown')
    check('NaN unknown', classify(float('nan'), 10, 25, rate), 'unknown')
    # NWE formula on a straight line: slope 1/bar -> centre lags but rate = 100*1/close
    C = [100.0 + i for i in range(40)]; r, c0, c1 = nwe_rate(C)
    check('NWE linear rate', round(r, 6), round(100.0 / C[-1], 6))
    check('NWE needs 28 closes', nwe_rate(C[:27])[0], None)
    # Friday signal -> Monday entry; stop precedence; pending
    bars = [('2026-12-11', 10, 11, 9, 10), ('2026-12-14', 10.5, 10.6, 9.0, 9.5), ('2026-12-15', 9.4, 9.6, 9.3, 9.5)]
    s = simulate(bars, '2026-12-11', 9.0)
    check('Friday->Monday entry', s.get('entry_date'), '2026-12-14')
    check('stop precedence trigger', s.get('trigger'), 'stop')
    check('fill next open', s.get('exit'), 9.4)
    check('pending without fill bar', simulate(bars[:2], '2026-12-11', 9.0)['state'], 'pending')
    check('open at stop skipped', simulate([bars[0], ('2026-12-14', 9.0, 9.5, 8.9, 9.2)], '2026-12-11', 9.0)['state'], 'skipped')
    print('ALL PASS' if ok else 'SOME FAILED'); sys.exit(0 if ok else 1)

if __name__ == '__main__':
    a = sys.argv[1:]
    {'compute': lambda: cmd_compute(a[1], a[2]), 'log': lambda: cmd_log(a[1], a[2], a[3]),
     'outcomes': cmd_outcomes, 'selftest': cmd_selftest}[a[0]]()
