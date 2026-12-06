#!/usr/bin/env python3
"""STB (swingtradebot.com) sector / industry per ticker — the brief's classification from 6 Dec 2026 (David).

Reads the public equity page (no login) and takes the sector and industry from its breadcrumb, e.g. VRDN →
Healthcare / Biotechnology. Cache: data/stb-sector-map.json (ticker → {sector, industry, sector_url, industry_url,
fetched}); entries older than 120 days are refreshed. Polite: one request every 12 s, 120 s back-off on HTTP 429 (STB rate-limits hard); at most STB_MAX_FETCH
(default 15) per run so the brief isn't held up — uncached tickers fall back to the TradingView classification, at most MAX_FETCH per run.
Usage: python3 stb-sectors.py SCAN.json [SCAN.json ...]   (symbols taken from the scan files' results)
       python3 stb-sectors.py --symbols AAPL,VRDN
Never fails the brief: any error is logged and the run continues.
"""
import json, os, re, sys, time, datetime, urllib.request

HERE = os.path.dirname(os.path.abspath(__file__))
CACHE = os.path.join(HERE, "..", "data", "stb-sector-map.json")
MAX_FETCH, STALE_DAYS = int(os.environ.get('STB_MAX_FETCH', '15')), 120
UA = {"User-Agent": "Mozilla/5.0 (Macintosh) morning-brief"}

def symbols_from(args):
    out = []
    if args and args[0] == "--symbols":
        return [s.strip().upper() for s in args[1].split(",") if s.strip()]
    for f in args:
        try:
            txt = open(f).read()
        except Exception:
            continue
        out += re.findall(r'"symbol"\s*:\s*"(?:[A-Z_]+:)?([A-Z][A-Z0-9.\-]{0,9})"', txt)
    return sorted(set(out))

def fetch(sym):
    url = f"https://swingtradebot.com/equities/{sym.replace('.', '-')}"
    with urllib.request.urlopen(urllib.request.Request(url, headers=UA), timeout=20) as r:
        html = r.read().decode("utf-8", "replace")
    sec = re.search(r'"name":\s*"([^"]+) Sector",\s*"(?:@id|url)":\s*"(https://swingtradebot\.com/sectors/[^"]+)"', html)
    ind = re.search(r'"name":\s*"([^"]+) Industry",\s*"(?:@id|url)":\s*"(https://swingtradebot\.com/industries/[^"]+)"', html)
    if not sec and not ind:
        sec = re.search(r'"name":\s*"([^"]+) Sector"', html); ind = re.search(r'"name":\s*"([^"]+) Industry"', html)
        return dict(sector=sec and sec.group(1), industry=ind and ind.group(1))
    return dict(sector=sec and sec.group(1), sector_url=sec and sec.group(2),
                industry=ind and ind.group(1), industry_url=ind and ind.group(2))

def main():
    syms = symbols_from(sys.argv[1:])
    try:
        cache = json.load(open(CACHE))
    except Exception:
        cache = {}
    today = datetime.date.today()
    def stale(e):
        try:
            return (today - datetime.date.fromisoformat(e.get("fetched", "2000-01-01"))).days > STALE_DAYS
        except Exception:
            return True
    todo = [s for s in syms if s not in cache or stale(cache[s])][:MAX_FETCH]
    got = 0
    blocked = False
    for n, s in enumerate(todo):
        if blocked: break
        for attempt in (1, 2):
            try:
                e = fetch(s)
                if e.get("sector") or e.get("industry"):
                    e["fetched"] = today.isoformat(); cache[s] = e; got += 1
                break
            except Exception as ex:
                if "403" in str(ex):          # STB has blocked this IP — stop at once, don't make it worse
                    print(f"[stb-sectors] STB returned 403 (blocked) at {s} — stopping this run", file=sys.stderr)
                    blocked = True; break
                if "429" in str(ex) and attempt == 1:
                    time.sleep(120); continue
                print(f"[stb-sectors] {s}: {ex}", file=sys.stderr); break
        if got and got % 25 == 0:
            json.dump(dict(sorted(cache.items())), open(CACHE, "w"), indent=1)
        time.sleep(12.0)
    if got:
        json.dump(dict(sorted(cache.items())), open(CACHE, "w"), indent=1)
    print(f"[stb-sectors] {len(syms)} symbols, {len(todo)} fetched, {got} saved, cache {len(cache)}")

if __name__ == "__main__":
    try:
        main()
    except Exception as ex:
        print(f"[stb-sectors] failed: {ex}", file=sys.stderr)
