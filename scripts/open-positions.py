#!/usr/bin/env python3
"""Open SID positions review for the morning brief (David/ChatGPT request, 16 Dec 2026). OBSERVATIONAL ONLY —
never changes SID entry, sizing or exit rules; nothing here is a validated warning.

Reads Trading Indicators/data/open_trades.csv (written each morning from TradesViz):
  symbol,entry_date,exchange,strategy,direction,entry,stop,shares,currency,target,tz_trade_ref
Prices: Yahoo daily (completed sessions). Prints a markdown section to stdout.
Per position: days held, P&L % and R, RSI now vs entry (progress to 50 / deterioration), adverse DI lead vs entry,
NWE centre and SMA10 direction, RVOL, sector ETF 3-day move vs the trade, MFE / MAE, profit giveback, BB mid / NWE
centre reached since entry, distance to stop (ATR), currency / listing check.
Usage: open-positions.py [open_trades.csv]
"""
import csv, os, sys, json, math, importlib.util, datetime
HERE = os.path.dirname(os.path.abspath(__file__))
spec = importlib.util.spec_from_file_location('hhh', os.path.join(HERE, 'sid-hhh.py')); H = importlib.util.module_from_spec(spec); spec.loader.exec_module(H)
TI = os.path.expanduser('~/Trading Indicators/data/open_trades.csv')
STB = os.path.join(HERE, '..', 'data', 'stb-sector-map.json'); ETFMAP = os.path.join(HERE, '..', 'stb-industry-etf-map.json')

def series_at(fn, bars, i):
    sub = bars[:i + 1]; return fn([b[2] for b in sub], [b[3] for b in sub], [b[4] for b in sub])

def sma(C, n): return sum(C[-n:]) / n if len(C) >= n else None

def bb_mid(C): return sma(C, 20)

def fmt(x, d=1, plus=False):
    if x is None or (isinstance(x, float) and not math.isfinite(x)): return 'n/a'
    return ('%+.' + str(d) + 'f' if plus else '%.' + str(d) + 'f') % x

def review(p, etf_of):
    tk = p['symbol'].split(':')[-1]; s = 1 if p['direction'].lower().startswith('l') else -1
    bars = H.yahoo_bars(tk, '2y')
    if not bars: return dict(sym=tk, note='no price data')
    ed = p['entry_date'][:10]
    ie = next((i for i, b in enumerate(bars) if b[0] >= ed), None)
    if ie is None: return dict(sym=tk, note='entry date after last bar')
    sig = ie - 1  # signal candle = session before the entry fill
    C = [b[4] for b in bars]; last = len(bars) - 1
    entry = float(p['entry']) if p.get('entry') else bars[ie][1]
    stop = float(p['stop']) if p.get('stop') not in (None, '') else None
    rsi = H.wilder_rsi_series(C)
    adx_e, dip_e, dim_e = H.wilder_dmi([b[2] for b in bars[:sig + 1]], [b[3] for b in bars[:sig + 1]], C[:sig + 1])
    adx_n, dip_n, dim_n = H.wilder_dmi([b[2] for b in bars], [b[3] for b in bars], C)
    adv = lambda dp, dm: (dm - dp) if s == 1 else (dp - dm)   # opposing side's DI lead
    nwe_now = H.nwe_rate(C)[0]; sma10_now, sma10_prev = sma(C, 10), sma(C[:-1], 10)
    atr = H.atr14([b[2] for b in bars], [b[3] for b in bars], C)
    vol = None
    hi = max(b[2] for b in bars[ie:]); lo = min(b[3] for b in bars[ie:])
    mfe = s * ((hi if s == 1 else lo) / entry - 1) * 100; mae = -s * ((lo if s == 1 else hi) / entry - 1) * 100
    pnl = s * (C[-1] / entry - 1) * 100
    r = (s * (C[-1] - entry) / (s * (entry - stop))) if stop and s * (entry - stop) > 0 else None
    # targets reached since entry
    mid_hit = nwe_hit = False
    for j in range(ie, last + 1):
        m = bb_mid(C[:j + 1]); c = H.nwe_centre(C, j)
        if m and ((s == 1 and bars[j][2] >= m) or (s == -1 and bars[j][3] <= m)): mid_hit = True
        if c and ((s == 1 and bars[j][2] >= c) or (s == -1 and bars[j][3] <= c)): nwe_hit = True
    prog = None
    if rsi[sig] is not None and rsi[-1] is not None and abs(50 - rsi[sig]) > 0.5:
        prog = (rsi[-1] - rsi[sig]) / (50 - rsi[sig]) * 100
    etf = etf_of(tk); sec3 = None
    if etf:
        eb = H.yahoo_bars(etf, '1mo')
        if eb and len(eb) >= 4: sec3 = s * (eb[-1][4] / eb[-4][4] - 1) * 100
    flags = []
    if (p.get('currency') or 'USD') != 'USD': flags.append('⚠ %s fill — SID stop/size are USD on the US listing' % p['currency'])
    if stop and atr and s * (C[-1] - stop) / atr < 0.5: flags.append('stop < 0.5 ATR away')
    if prog is not None and prog < 0: flags.append('RSI moving away from 50')
    if dip_e is not None and dip_n is not None and adv(dip_n, dim_n) - adv(dip_e, dim_e) > 5: flags.append('opposing DI lead grew > 5')
    if mfe > 0 and mfe - pnl > 0.5 * mfe and mfe >= 2: flags.append('gave back > half of MFE')
    return dict(sym=tk, side='L' if s == 1 else 'S', days=last - ie + 1, pnl=pnl, r=r,
                rsi='%s→%s' % (fmt(rsi[sig], 0), fmt(rsi[-1], 0)), prog=prog,
                di='%s→%s' % (fmt(adv(dip_e, dim_e) if dip_e is not None else None, 0), fmt(adv(dip_n, dim_n), 0)),
                nwe=('with' if nwe_now is not None and s * nwe_now > 0 else 'against'),
                sma10=('with' if sma10_now and sma10_prev and s * (sma10_now - sma10_prev) > 0 else 'against'),
                sec='%s %s' % (etf or '—', fmt(sec3, 1, True) if sec3 is not None else ''), mfe=mfe, mae=mae, give=(mfe - pnl) if mfe > 0 else 0,
                tgt=('BB mid ✓' if mid_hit else 'BB mid –') + (' · NWE ✓' if nwe_hit else ' · NWE –'),
                stop_atr=(s * (C[-1] - stop) / atr) if stop and atr else None, flags=flags, last=bars[-1][0])

def main():
    path = sys.argv[1] if len(sys.argv) > 1 else TI
    try: rows = [r for r in csv.DictReader(open(path)) if r.get('symbol')]
    except Exception: rows = []
    print('\n**Open SID positions (observational — no rule changes)**\n')
    rows = [r for r in rows if (r.get('strategy') or 'SID').upper().startswith('SID')]
    if not rows or 'direction' not in rows[0]:
        print('Not available — open_trades.csv not yet populated from TradesViz.'); return
    try: stb = json.load(open(STB)); emap = json.load(open(ETFMAP))['sectors']
    except Exception: stb, emap = {}, {}
    try: tvmap = json.load(open(os.path.join(HERE, '..', 'sector-map.json')))
    except Exception: tvmap = {}
    etf_of = lambda t: emap.get((stb.get(t) or {}).get('sector')) or ((tvmap.get(t) or {}).get('etf') if isinstance(tvmap.get(t), dict) else None)
    res = [review(p, etf_of) for p in rows]
    print('| Ticker | Side | Days | P&L % |    R | RSI sig→now | to RSI50 | Opp. DI sig→now | NWE | SMA10 | Sector 3d | MFE % | MAE % | Giveback | Targets | Stop (ATR) |')
    print('|--------|------|-----:|------:|-----:|-------------|---------:|-----------------|-----|-------|-----------|------:|------:|---------:|---------|-----------:|')
    for x in res:
        if 'note' in x: print('| %s | | | | | %s | | | | | | | | | | |' % (x['sym'], x['note'])); continue
        print('| %s | %s | %d | %s | %s | %s | %s | %s | %s | %s | %s | %s | %s | %s | %s | %s |' % (
            x['sym'], x['side'], x['days'], fmt(x['pnl'], 1, True), fmt(x['r'], 2, True), x['rsi'], (fmt(x['prog'], 0) + '%') if x['prog'] is not None else 'n/a',
            x['di'], x['nwe'], x['sma10'], x['sec'], fmt(x['mfe'], 1), fmt(x['mae'], 1), fmt(x['give'], 1), x['tgt'], fmt(x['stop_atr'], 1)))
    notes = ['- **%s** — %s' % (x['sym'], '; '.join(x['flags'])) for x in res if x.get('flags')]
    if notes: print('\n' + '\n'.join(notes))
    print('\n• Closes to %s (Yahoo daily). RSI sig→now = RSI on the signal candle and today; to RSI50 = share of the way to the RSI-50 exit (negative = moving away). Opp. DI = the opposing side\'s DI lead. NWE / SMA10 = direction now vs the trade. Giveback = MFE − current P&L. Targets = BB mid / NWE centre touched since entry. All observational; exits stay RSI 50 / stop.' % (res[0].get('last', 'n/a') if res else 'n/a'))

if __name__ == '__main__':
    main()
