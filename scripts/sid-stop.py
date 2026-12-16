#!/usr/bin/env python3
"""SID setup stop for a past signal (16 Dec 2026): floor(lowest low) long / ceil(highest high) short, from the latest
candle entering RSI OS (<=30) / OB (>=70) within the 10 bars up to and including the signal candle — the same rule as
SID Signals Pro v8.5.27 / ATR SL Finder v2.10. Yahoo daily prices. Usage: sid-stop.py TICKER YYYY-MM-DD long|short"""
import sys, os, math, importlib.util
HERE = os.path.dirname(os.path.abspath(__file__))
spec = importlib.util.spec_from_file_location('hhh', os.path.join(HERE, 'sid-hhh.py')); H = importlib.util.module_from_spec(spec); spec.loader.exec_module(H)
tk, d, side = sys.argv[1], sys.argv[2], sys.argv[3].lower()
bars = H.yahoo_bars(tk, '2y'); C = [b[4] for b in bars]; rsi = H.wilder_rsi_series(C)
i = max(j for j, b in enumerate(bars) if b[0] <= d)
anchor = None
for j in range(i, max(i - 11, 1), -1):
    if rsi[j] is None or rsi[j - 1] is None: continue
    if side.startswith('l') and rsi[j] <= 30 < rsi[j - 1]: anchor = j; break
    if side.startswith('s') and rsi[j] >= 70 > rsi[j - 1]: anchor = j; break
if anchor is None: print('none'); sys.exit(0)
ext = min(b[3] for b in bars[anchor:i + 1]) if side.startswith('l') else max(b[2] for b in bars[anchor:i + 1])
print(math.floor(ext) if side.startswith('l') else math.ceil(ext))
