#!/usr/bin/env python3
"""Dual-listing check for SID signal tickers (David, 16 Dec 2026 — after CAE: signal on the US listing (BATS/NYSE:CAE,
USD 29.09) but the paper order went to TSX:CAE in CAD (C$42.06), so the USD stop and size did not apply).

For every ticker with a SID entry signal in the scan, asks TradingView symbol search for listings with the same ISIN.
If the primary listing is outside the US, the brief flags it: trade the US listing in USD. Cache: data/dual-listing.json
(refreshed after 90 days). Usage: dual-listing.py <brief-DATE-sid.json>. Never fails the brief.
"""
import json, sys, os, subprocess, datetime, urllib.parse
HERE = os.path.dirname(os.path.abspath(__file__))
CACHE = os.path.join(HERE, '..', 'data', 'dual-listing.json')
STALE = 90

def search(tk):
    url = 'https://symbol-search.tradingview.com/symbol_search/v3/?text=%s&hl=0&exchange=&lang=en&search_type=stock&domain=production' % urllib.parse.quote(tk)
    out = subprocess.run(['curl', '-fsS', '--max-time', '20', '-H', 'Origin: https://www.tradingview.com', url], capture_output=True, check=True).stdout
    d = json.loads(out); return d.get('symbols', d) if isinstance(d, dict) else d

def check(tk):
    rows = search(tk)
    us = [r for r in rows if r.get('symbol') == tk and r.get('country') == 'US' and r.get('isin')]
    if not us: return dict(status='unknown', note='no US listing with ISIN found')
    isin = us[0]['isin']
    same = [r for r in rows if r.get('isin') == isin]
    prim = next((r for r in same if r.get('is_primary_listing')), None)
    foreign = sorted({'%s:%s (%s)' % (r.get('exchange'), r.get('symbol'), r.get('currency_code')) for r in same if r.get('country') != 'US'})
    if prim and prim.get('country') != 'US':
        return dict(status='dual', isin=isin, primary='%s:%s' % (prim.get('exchange'), prim.get('symbol')), currency=prim.get('currency_code'), others=foreign)
    return dict(status='us', isin=isin, others=foreign)

def main():
    scan = json.load(open(sys.argv[1]))
    try: cache = json.load(open(CACHE))
    except Exception: cache = {}
    today = datetime.date.today()
    tks = set()
    for t in scan.get('symbols_scanned', []):
        for s in (t.get('indicators') or {}).get('studies') or []:
            if s.get('name', '').startswith('SID Trading Signals Pro'):
                v = s.get('values', {})
                if str(v.get('Long Entry Signal', '')).startswith('1') or str(v.get('Short Entry Signal', '')).startswith('1'):
                    tks.add(t['symbol'].split(':')[-1])
    n = 0
    for tk in sorted(tks):
        c = cache.get(tk)
        if c and (today - datetime.date.fromisoformat(c['checked'])).days < STALE: continue
        try: r = check(tk)
        except Exception as e: r = dict(status='unknown', note=str(e)[:100])
        r['checked'] = today.isoformat(); cache[tk] = r; n += 1
    os.makedirs(os.path.dirname(CACHE), exist_ok=True)
    json.dump(dict(sorted(cache.items())), open(CACHE, 'w'), indent=1)
    duals = [k for k in tks if cache.get(k, {}).get('status') == 'dual']
    print('[dual-listing] %d signal tickers, %d checked, dual: %s' % (len(tks), n, ', '.join(duals) or 'none'))

if __name__ == '__main__':
    main()
