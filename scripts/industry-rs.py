#!/usr/bin/env python3
"""Industry rotation state for the morning brief (5 Dec 2026, David; replaces the 3-day Sector Support).
For every industry ETF in industry-etf-map.json plus the SPDR sector ETFs: ratio = ETF / SPY (adjusted closes);
state from the latest completed close — Leading (ratio above its 50-day average and higher than 20 bars ago),
Weakening (above, lower), Lagging (below, lower), Improving (below, higher).
Evidence: trading-indicators analysis/sid-industry-rotation (RESULTS_WIDE.md) — SID longs in groups above their
relative 50-day 68-69% WR vs 58% Lagging; shorts no reliable effect.
Usage: python3 industry-rs.py OUT.json   (runs on the Mac mini; Yahoo is blocked from the cloud). Never fails the brief."""
import json, sys, os, warnings; warnings.filterwarnings("ignore")
HERE = os.path.dirname(os.path.abspath(__file__))
SECTORS = ["XLK", "XLV", "XLF", "XLI", "XLE", "XLY", "XLP", "XLU", "XLRE", "XLC", "XLB"]
def main(out):
    import pandas as pd, yfinance as yf
    m = json.load(open(os.path.join(HERE, "..", "industry-etf-map.json")))
    etfs = sorted({v for k, v in m.items() if not k.startswith("_")} | set(SECTORS))
    x = yf.download(etfs + ["SPY"], period="9mo", auto_adjust=True, progress=False)["Close"]
    x = x.dropna(how="all")
    res = {}
    for e in etfs:
        if e not in x or x[e].dropna().shape[0] < 60: continue
        r = (x[e] / x["SPY"]).dropna()
        ma = r.iloc[-50:].mean(); above = bool(r.iloc[-1] > ma); rising = bool(r.iloc[-1] > r.iloc[-21])
        state = {(True, True): "Leading", (True, False): "Weakening", (False, False): "Lagging", (False, True): "Improving"}[(above, rising)]
        res[e] = dict(state=state, above50=above, rising20=rising, ratio_vs_ma50_pct=round((r.iloc[-1] / ma - 1) * 100, 2),
                      ratio_chg20_pct=round((r.iloc[-1] / r.iloc[-21] - 1) * 100, 2))
    json.dump(dict(asof=str(x.index[-1].date()), states=res), open(out, "w"), indent=1)
    print(f"[industry-rs] {len(res)} ETFs as of {x.index[-1].date()} -> {out}")
if __name__ == "__main__":
    try: main(sys.argv[1])
    except Exception as ex: print(f"[industry-rs] failed: {ex}")
