#!/usr/bin/env python3
"""Open SID positions review for the morning brief. OBSERVATIONAL ONLY — never changes SID entry, sizing or exit rules
(RSI 50 / existing stop methodology / next-candle execution; no time stop).

17 Dec 2026 (David approved A01, A02, A18 B5/B6):
- A01/A02: every figure comes from the TRADED listing in its own currency. Prices are fetched for the listing's
  exchange (e.g. TSX:CAE -> Yahoo CAE.TO) and the feed's currency and exchange are checked against the trade. On any
  mismatch or missing data the affected calculations are left blank with the reason — no US / other-listing fallback.
- Confirmed values (data/open_trades_confirmed.csv, David-confirmed) always override the daily TradesViz sync file,
  so a later sync can never replace them with model estimates.
- B5: neutral progress / deterioration reporting (no warnings, no countdown). SMA10 kept.
- B6: each value labelled confirmed (David) / journal (TradesViz) / model (estimate); unknown stays blank.
Inputs: Trading Indicators/data/open_trades.csv
  symbol,entry_date,exchange,strategy,direction,entry,stop,shares,currency,target,tz_trade_ref[,stop_source,target_source,account]
Usage: open-positions.py [open_trades.csv] [--json out.json]
"""
import csv, os, sys, json, math, importlib.util, datetime, subprocess, time
HERE = os.path.dirname(os.path.abspath(__file__))
spec = importlib.util.spec_from_file_location('hhh', os.path.join(HERE, 'sid-hhh.py')); H = importlib.util.module_from_spec(spec); spec.loader.exec_module(H)
TID = os.path.expanduser('~/Trading Indicators/data')
TI = os.path.join(TID, 'open_trades.csv'); CONF = os.path.join(TID, 'open_trades_confirmed.csv')
STB = os.path.join(HERE, '..', 'data', 'stb-sector-map.json'); ETFMAP = os.path.join(HERE, '..', 'stb-industry-etf-map.json')

# exchange -> (Yahoo suffix, currency, accepted Yahoo exchangeName codes)
US = {'NYQ', 'NMS', 'NGM', 'NCM', 'NAS', 'ASE', 'PCX', 'BTS', 'NYS'}
EXCH = {'TSX': ('.TO', 'CAD', {'TOR'}), 'TSXV': ('.V', 'CAD', {'VAN'}), 'LSE': ('.L', 'GBP', {'LSE'}), 'ASX': ('.AX', 'AUD', {'ASX'}),
        'NYSE': ('', 'USD', US), 'NASDAQ': ('', 'USD', US), 'AMEX': ('', 'USD', US), 'NYSEARCA': ('', 'USD', US), 'BATS': ('', 'USD', US), '': ('', 'USD', US)}

def fetch(ysym, ccy, codes):
    """Daily bars (date, o, h, l, c, v) for a listing, validated against currency and exchange. Returns (bars, meta, reason)."""
    url = 'https://query1.finance.yahoo.com/v8/finance/chart/%s?range=2y&interval=1d' % ysym
    for _ in range(2):
        try:
            v = subprocess.run(['curl', '--max-time', '25', '-fsS', '-A', 'Mozilla/5.0', url], capture_output=True, check=True)
            r = json.loads(v.stdout)['chart']['result'][0]; m = r['meta']
            if m.get('currency') != ccy: return None, m, 'feed currency %s ≠ trade currency %s' % (m.get('currency'), ccy)
            if m.get('exchangeName') not in codes: return None, m, 'feed exchange %s ≠ traded listing' % m.get('exchangeName')
            q = r['indicators']['quote'][0]; off = m.get('gmtoffset', -18000); bars = []; n = len(r['timestamp'])
            for i, t in enumerate(r['timestamp']):
                o, h, l, c, vol = q['open'][i], q['high'][i], q['low'][i], q['close'][i], q['volume'][i]
                d = datetime.datetime.utcfromtimestamp(t + off).date().isoformat()
                if i == n - 1 and c is None and m.get('regularMarketTime') and \
                        datetime.datetime.utcfromtimestamp(m['regularMarketTime'] + off).date().isoformat() == d:
                    c, h, l = m.get('regularMarketPrice'), m.get('regularMarketDayHigh'), m.get('regularMarketDayLow'); o = o if o is not None else c
                if None in (o, h, l, c): continue
                bars.append((d, o, h, l, c, vol or 0))
            return bars, m, None
        except Exception as e:
            err = str(e); time.sleep(2)
    return None, None, 'no price data (%s)' % err[:60]

def sma(C, n): return sum(C[-n:]) / n if len(C) >= n else None
def num(v):
    try: x = float(v); return x if math.isfinite(x) else None
    except (TypeError, ValueError): return None
def fmt(x, d=1, plus=False):
    if x is None or (isinstance(x, float) and not math.isfinite(x)): return ''
    return ('%+.' + str(d) + 'f' if plus else '%.' + str(d) + 'f') % x

def load_confirmed():
    try: return [r for r in csv.DictReader(open(CONF)) if r.get('symbol')]
    except Exception: return []

def merge(p, conf):
    """Apply David-confirmed values over the sync row; record each value's source (B6)."""
    p = dict(p); src = {}
    for k in ('entry', 'shares'): src[k] = 'journal' if p.get(k) not in (None, '') else ''
    src['stop'] = (p.get('stop_source') or ('journal' if p.get('stop') not in (None, '') else '')).strip()
    src['target'] = (p.get('target_source') or ('journal' if p.get('target') not in (None, '') else '')).strip()
    for c in conf:
        same = (c.get('tz_trade_ref') and c['tz_trade_ref'] == p.get('tz_trade_ref')) or \
               (c['symbol'].split(':')[-1] == p['symbol'].split(':')[-1] and c.get('direction', '').lower() == p.get('direction', '').lower())
        if not same: continue
        for k in ('exchange', 'currency', 'entry', 'shares', 'direction', 'stop', 'target'):
            if c.get(k) not in (None, ''):
                if k in ('stop', 'target', 'entry', 'shares') and p.get(k) not in (None, '') and num(p[k]) != num(c[k]):
                    src[k + '_overridden'] = '%s %s replaced' % (src.get(k) or 'sync', p[k])
                p[k] = c[k]; src[k] = c.get(k + '_source') or 'confirmed'
    return p, src

def review(p, src, etf_of):
    ex = (p.get('exchange') or '').upper(); ccy = (p.get('currency') or 'USD').upper(); tk = p['symbol'].split(':')[-1]
    s = 1 if p['direction'].lower().startswith('l') else -1
    base = dict(sym=tk, listing='%s:%s' % (ex or 'US', tk), ccy=ccy, side='L' if s == 1 else 'S', src=src)
    if ex not in EXCH: return dict(base, note='unknown exchange %s — calculations left blank' % ex)
    suf, want_ccy, codes = EXCH[ex]
    if want_ccy != ccy: return dict(base, note='trade currency %s does not match %s listing (%s) — calculations left blank' % (ccy, ex, want_ccy))
    bars, meta, why = fetch(tk.replace('.', '-') + suf, ccy, codes)
    if not bars: return dict(base, note='%s — calculations left blank (no fallback to another listing)' % why)
    ed = p['entry_date'][:10]
    ie = next((i for i, b in enumerate(bars) if b[0] >= ed), None)
    if ie is None or ie < 30: return dict(base, note='entry session %s not in %s data — calculations left blank' % (ed, base['listing']))
    sig = ie - 1; last = len(bars) - 1
    Hh = [b[2] for b in bars]; L = [b[3] for b in bars]; C = [b[4] for b in bars]; V = [b[5] for b in bars]
    entry = num(p.get('entry')); stop = num(p.get('stop')); tgt = num(p.get('target')); qty = num(p.get('shares'))
    out = dict(base, last=bars[-1][0], close=C[-1], days=last - ie + 1, entry=entry, stop=stop, tgt=tgt, qty=qty, exch_code=meta.get('exchangeName'))
    if entry is None: return dict(out, note='entry price unknown — calculations left blank')
    if not (bars[ie][3] - 1e-6 <= entry <= bars[ie][2] + 1e-6):
        out['fill_note'] = 'fill %.2f outside the %s range %.2f–%.2f on %s — check entry date' % (entry, base['listing'], bars[ie][3], bars[ie][2], bars[ie][0])
    rsi = H.wilder_rsi_series(C)
    adx_e, dip_e, dim_e = H.wilder_dmi(Hh[:sig + 1], L[:sig + 1], C[:sig + 1]); adx_n, dip_n, dim_n = H.wilder_dmi(Hh, L, C)
    opp = lambda dp, dm: None if dp is None or dm is None else ((dm - dp) if s == 1 else (dp - dm))
    atr = H.atr14(Hh, L, C); nwe_rate = H.nwe_rate(C)[0]; s10, s10p = sma(C, 10), sma(C[:-1], 10)
    risk_ps = s * (entry - stop) if stop is not None else None
    risk_ok = risk_ps is not None and risk_ps > 0
    out.update(pnl_pct=s * (C[-1] / entry - 1) * 100, pnl_ccy=(s * (C[-1] - entry) * qty) if qty else None,
               risk_ccy=(risk_ps * qty) if (risk_ok and qty) else None, r=(s * (C[-1] - entry) / risk_ps) if risk_ok else None,
               to_tgt_ccy=(s * (tgt - entry) * qty) if (tgt is not None and qty) else None,
               stop_atr=(s * (C[-1] - stop) / atr) if (stop is not None and atr) else None,
               rsi_sig=rsi[sig], rsi_now=rsi[-1],
               prog=((rsi[-1] - rsi[sig]) / (50 - rsi[sig]) * 100) if (rsi[sig] is not None and rsi[-1] is not None and abs(50 - rsi[sig]) > 0.5) else None,
               opp_sig=opp(dip_e, dim_e), opp_now=opp(dip_n, dim_n),
               nwe=('with' if nwe_rate is not None and s * nwe_rate > 0 else 'against' if nwe_rate is not None else ''),
               sma10=('with' if s10 and s10p and s * (s10 - s10p) > 0 else 'against' if s10 and s10p else ''),
               rvol=(V[-1] / (sum(V[-21:-1]) / 20)) if len(V) > 21 and sum(V[-21:-1]) > 0 and V[-1] else None)
    # excursions since entry (entry candle included), with dates
    pk = max(range(ie, last + 1), key=lambda j: s * (Hh[j] if s == 1 else -L[j]) * s)
    tr = max(range(ie, last + 1), key=lambda j: -s * (L[j] if s == 1 else -Hh[j]) * s)
    best = Hh[pk] if s == 1 else L[pk]; worst = L[tr] if s == 1 else Hh[tr]
    out.update(mfe=s * (best / entry - 1) * 100, mae=s * (worst / entry - 1) * 100, mfe_date=bars[pk][0], mae_date=bars[tr][0],
               peak=best, trough=worst)
    out['give_atr'] = (s * (best - C[-1]) / atr) if (atr and out['mfe'] > 0) else None
    out['give_pct'] = (out['mfe'] - out['pnl_pct']) if out['mfe'] > 0 else 0.0
    hit = lambda j, lv: lv is not None and ((s == 1 and Hh[j] >= lv) or (s == -1 and L[j] <= lv))
    out['bb_hit'] = next((bars[j][0] for j in range(ie, last + 1) if hit(j, sma(C[:j + 1], 20))), None)
    out['nwe_hit'] = next((bars[j][0] for j in range(ie, last + 1) if hit(j, H.nwe_centre(C, j))), None)
    out['tgt_hit'] = next((bars[j][0] for j in range(ie, last + 1) if hit(j, tgt)), None) if tgt is not None else None
    if ex in ('', 'NYSE', 'NASDAQ', 'AMEX', 'NYSEARCA', 'BATS'):
        etf = etf_of(tk)
        if etf:
            eb = H.yahoo_bars(etf, '1mo')
            if eb and len(eb) >= 4: out['sec'] = '%s %s' % (etf, fmt(s * (eb[-1][4] / eb[-4][4] - 1) * 100, 1, True))
    else:
        out['sec'] = 'n/a (no matching %s sector series)' % ex
    return out

LBL = {'confirmed': 'confirmed', 'journal': 'journal', 'model': 'model est.', '': 'unknown'}

def main():
    args = [a for a in sys.argv[1:] if not a.startswith('--')]
    path = args[0] if args else TI
    try: rows = [r for r in csv.DictReader(open(path)) if r.get('symbol')]
    except Exception: rows = []
    print('\n**Open SID positions (observational — exits stay RSI 50 / stop; no time stop)**\n')
    rows = [r for r in rows if (r.get('strategy') or 'SID').upper().startswith('SID')]
    if not rows or 'direction' not in rows[0]:
        print('Not available — open_trades.csv not yet populated from TradesViz.'); return
    try: stb = json.load(open(STB)); emap = json.load(open(ETFMAP))['sectors']
    except Exception: stb, emap = {}, {}
    etf_of = lambda t: emap.get((stb.get(t) or {}).get('sector'))
    conf = load_confirmed(); res = []
    for p in rows:
        q, src = merge(p, conf); x = review(q, src, etf_of); x['account'] = q.get('account') or 'SID Paper Trading'; res.append(x)
    # Summary (B5): execution facts and progress only
    print('| Ticker | Listing | Side | Days | Close | P&L | R | RSI sig→now | to RSI50 | Stop dist (ATR) |')
    print('|--------|---------|------|-----:|------:|----:|--:|-------------|---------:|----------------:|')
    for x in res:
        if 'note' in x and 'close' not in x:
            print('| %s | %s · %s | %s | | | | | | | |' % (x['sym'], x['listing'], x['ccy'], x['side'])); continue
        cc = x['ccy']
        print('| %s | %s · %s | %s | %d | %s %s (%s) | %s%% %s | %s | %s→%s | %s | %s |' % (
            x['sym'], x['listing'], cc, x['side'], x['days'], cc, fmt(x['close'], 2), x['last'],
            fmt(x.get('pnl_pct'), 1, True), ('(%s %s)' % (cc, fmt(x.get('pnl_ccy'), 2, True))) if x.get('pnl_ccy') is not None else '',
            fmt(x.get('r'), 2, True), fmt(x.get('rsi_sig'), 0), fmt(x.get('rsi_now'), 0),
            (fmt(x.get('prog'), 0) + '%') if x.get('prog') is not None else '', fmt(x.get('stop_atr'), 1)))
    # Detail (B5/B6)
    for x in res:
        src = x.get('src', {}); cc = x['ccy']
        print('\n- **%s** (%s · %s · %s)' % (x['sym'], x['listing'], cc, x.get('account', '')))
        if 'note' in x: print('  - ⚠ %s' % x['note'])
        if 'close' not in x: continue
        lab = lambda k: LBL.get(src.get(k, ''), src.get(k, ''))
        print('  - Position: fill %s %s (%s) · qty %s (%s) · original stop %s (%s) · target %s (%s) · original risk %s · gross to target %s' % (
            cc, fmt(x['entry'], 2), lab('entry'), fmt(x['qty'], 0) or '?', lab('shares'),
            ('%s %s' % (cc, fmt(x['stop'], 2))) if x['stop'] is not None else 'blank', lab('stop'),
            ('%s %s' % (cc, fmt(x['tgt'], 2))) if x['tgt'] is not None else 'blank', lab('target'),
            ('%s %s' % (cc, fmt(x.get('risk_ccy'), 2))) if x.get('risk_ccy') is not None else 'blank (stop unknown)',
            ('%s %s' % (cc, fmt(x.get('to_tgt_ccy'), 2))) if x.get('to_tgt_ccy') is not None else 'blank'))
        ov = [v for k, v in src.items() if k.endswith('_overridden')]
        if ov: print('  - Sync values not used (confirmed values kept): %s' % '; '.join(ov))
        if x.get('fill_note'): print('  - %s' % x['fill_note'])
        print('  - Momentum: opposing DI lead %s→%s · NWE %s · SMA10 %s · RVOL %s · sector 3d %s' % (
            fmt(x.get('opp_sig'), 0), fmt(x.get('opp_now'), 0), x.get('nwe') or 'n/a', x.get('sma10') or 'n/a', fmt(x.get('rvol'), 2) or 'n/a', x.get('sec', 'n/a')))
        print('  - Levels touched since entry: BB mid %s · NWE centre %s · journal target %s' % (
            x.get('bb_hit') or 'not yet', x.get('nwe_hit') or 'not yet', (x.get('tgt_hit') or 'not yet') if x['tgt'] is not None else 'n/a'))
        print('  - Excursions: best %s %s on %s (MFE %s%%) · worst %s %s on %s (MAE %s%%) · giveback from best %s%% (%s ATR)' % (
            cc, fmt(x['peak'], 2), x['mfe_date'], fmt(x['mfe'], 1, True), cc, fmt(x['trough'], 2), x['mae_date'], fmt(x['mae'], 1, True),
            fmt(x['give_pct'], 1), fmt(x.get('give_atr'), 2) or 'n/a'))
    print('\n• Data: daily bars of the traded listing in its own currency (Yahoo; feed currency and exchange checked against the trade — on mismatch figures are left blank, never taken from another listing). Close = last completed session. R = move ÷ original risk per share. to RSI50 = share of the way from the signal-candle RSI to 50 (negative = further away). Opposing DI = the other side\'s DI lead. Sources: confirmed = David-confirmed (data/open_trades_confirmed.csv, never overwritten by the sync) · journal = TradesViz · model est. = estimate · blank = unknown. Observational only — exits stay RSI 50 / stop.')
    if '--json' in sys.argv:
        json.dump(res, open(sys.argv[sys.argv.index('--json') + 1], 'w'), indent=1, default=str)

if __name__ == '__main__':
    main()
