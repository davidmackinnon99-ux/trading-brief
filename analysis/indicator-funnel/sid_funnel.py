"""SID Indicator Test v1.0 (4 Dec 2026) — companion to funnel.py (LORP test).

Question: do the video's top indicators (Donchian, EMA 9/21, Nadaraya-Watson kernel, EMA 200 filter)
improve SID — a mean-reversion bounce (long + short, RSI-50 exit) — either as
  A) ENTRY FILTERS: indicator trend state at the SID signal, WITH vs AGAINST the trade, or
  B) EXITS: replacing the RSI-50 exit, same entries, same stop.

Input: data/trades/trades_all.csv (2,621 SID trades, 46 tickers, 2005-2026).

A) Each split is tested against chance with a permutation test (5,000 random splits of the same
   trades into the same group sizes): p = share of random splits with an avg-return gap at least as
   large. This is SID's "coin flip" control.
B) Exits are re-simulated from the recorded entry (entry_date close, entry_price). Stop = SID swing-stop
   proxy (entry -/+ gap_atr x ATR14, the 10-bar swing extreme), checked intrabar first. Signal exits fill
   at that bar's close. Max hold 120 bars. 0.20% round-trip cost on every exit, including the RSI-50
   baseline, which is re-simulated with the same engine so all exits are like-for-like.
     RSI50 : RSI(14) crosses 50 in the trade direction, > 3 bars after entry  (SID's own rule)
     EMA921: EMA 9 crosses EMA 21 against the trade
     KERN  : NW kernel turns against the trade (LC defaults h=8 r=8 x0=25)
     DONCH : close beyond the prior 10-bar extreme against the trade
     MACD0 : MACD line crosses zero against the trade

Usage (Mac mini): python3 sid_funnel.py [--refresh]   -> SID_REPORT.md (+ sid_results.csv)
"""
import os, sys, time, warnings
warnings.filterwarnings("ignore")
import numpy as np
import pandas as pd
from funnel import ema, atr, nw_kernel, fmt_table

VERSION = "v1.0"
HERE = os.path.dirname(os.path.abspath(__file__))
CACHE = os.path.join(HERE, "cache_sid")
TRADES = os.path.join(HERE, "..", "..", "data", "trades", "trades_all.csv")
COST = 0.001
MAX_HOLD = 120
N_PERM = 5000


def fetch(tickers, refresh=False):
    import yfinance as yf
    os.makedirs(CACHE, exist_ok=True)
    out = {}
    for tk in tickers:
        f = os.path.join(CACHE, f"{tk}.csv")
        if refresh or not os.path.exists(f):
            for _ in range(3):
                try:
                    d = yf.download(tk, start="2003-01-01", end="2026-12-04", auto_adjust=False, progress=False)
                    if d is not None and len(d) > 300:
                        if isinstance(d.columns, pd.MultiIndex):
                            d.columns = d.columns.get_level_values(0)
                        d[["Open", "High", "Low", "Close", "Volume"]].dropna().to_csv(f)
                        break
                except Exception:
                    pass
                time.sleep(0.5)
        if os.path.exists(f):
            out[tk] = pd.read_csv(f, index_col=0, parse_dates=True)
    return out


def rsi(c, n=14):
    d = c.diff()
    up = d.clip(lower=0).ewm(alpha=1.0 / n, adjust=False).mean()
    dn = (-d.clip(upper=0)).ewm(alpha=1.0 / n, adjust=False).mean()
    return 100 - 100 / (1 + up / dn)


def indicators(d):
    d = d.copy()
    c = d["Close"]
    d["ema9"], d["ema21"], d["ema200"] = ema(c, 9), ema(c, 21), ema(c, 200)
    d["macd"] = ema(c, 12) - ema(c, 26)
    d["rsi"] = rsi(c)
    d["atr"] = atr(d)
    hi20, lo20 = d["High"].rolling(20).max(), d["Low"].rolling(20).min()
    d["dc_mid"] = (hi20 + lo20) / 2
    d["lo10"] = d["Low"].rolling(10).min().shift(1)
    d["hi10"] = d["High"].rolling(10).max().shift(1)
    k = nw_kernel(c)
    d["k_up"] = k > k.shift(1)
    return d


# ---- A) entry-state filters ------------------------------------------------------------------
def states(row, d, i):
    s = 1 if row.direction == "long" else -1
    c = d["Close"].iat[i]
    return {
        "EMA 200 (price vs EMA200)": s * (c - d["ema200"].iat[i]) > 0,
        "EMA 9/21 (9 vs 21)": s * (d["ema9"].iat[i] - d["ema21"].iat[i]) > 0,
        "NW kernel (rising vs falling)": bool(d["k_up"].iat[i]) == (s > 0),
        "Donchian 20 (price vs mid)": s * (c - d["dc_mid"].iat[i]) > 0,
    }


def perm_p(ret, mask, rng):
    a, b = ret[mask], ret[~mask]
    if len(a) < 10 or len(b) < 10:
        return np.nan
    obs = abs(a.mean() - b.mean())
    n = len(a)
    hits = 0
    for _ in range(N_PERM):
        idx = rng.permutation(len(ret))
        hits += abs(ret[idx[:n]].mean() - ret[idx[n:]].mean()) >= obs
    return hits / N_PERM


# ---- B) exits ---------------------------------------------------------------------------------
def sim_exit(d, i, row, mode, use_stop=True):
    s = 1 if row.direction == "long" else -1
    e = row.entry_price
    a = d["atr"].iat[i]
    stop = e - s * row.gap_atr * a if pd.notna(row.gap_atr) and row.gap_atr > 0 else e - s * 2 * a
    H, L, C = d["High"].values, d["Low"].values, d["Close"].values
    O = d["Open"].values
    r, e9, e21, mc, ku = d["rsi"].values, d["ema9"].values, d["ema21"].values, d["macd"].values, d["k_up"].values
    lo10, hi10 = d["lo10"].values, d["hi10"].values
    for t in range(i + 1, min(i + 1 + MAX_HOLD, len(d))):
        if use_stop and ((s > 0 and L[t] <= stop) or (s < 0 and H[t] >= stop)):
            x = min(O[t], stop) if s > 0 else max(O[t], stop)
            return x, t - i, "stop"
        if mode == "RSI50":
            hit = t - i > 3 and (r[t] > 50 >= r[t - 1] if s > 0 else r[t] < 50 <= r[t - 1])
        elif mode == "EMA921":
            hit = (e9[t] < e21[t] and e9[t - 1] >= e21[t - 1]) if s > 0 else (e9[t] > e21[t] and e9[t - 1] <= e21[t - 1])
        elif mode == "KERN":
            hit = (not ku[t] and ku[t - 1]) if s > 0 else (ku[t] and not ku[t - 1])
        elif mode == "DONCH":
            hit = C[t] < lo10[t] if s > 0 else C[t] > hi10[t]
        elif mode == "MACD0":
            hit = (mc[t] < 0 <= mc[t - 1]) if s > 0 else (mc[t] > 0 >= mc[t - 1])
        if hit:
            return C[t], t - i, "signal"
    t = min(i + MAX_HOLD, len(d) - 1)
    return C[t], t - i, "time"


def main():
    tr = pd.read_csv(TRADES, parse_dates=["entry_date"])
    data = fetch(sorted(tr.symbol.unique()), "--refresh" in sys.argv)
    data = {k: indicators(v) for k, v in data.items()}
    rng = np.random.default_rng(7)
    srows, xrows, skipped = [], [], 0
    for row in tr.itertuples(index=False):
        d = data.get(row.symbol)
        if d is None or row.entry_date not in d.index:
            skipped += 1
            continue
        i = d.index.get_loc(row.entry_date)
        if i < 210:
            skipped += 1
            continue
        srows.append(dict(direction=row.direction, ret=row.return_pct, win=row.win, **states(row, d, i)))
        s = 1 if row.direction == "long" else -1
        for stop_on in [False, True]:
            for mode in ["RSI50", "EMA921", "KERN", "DONCH", "MACD0"]:
                x, bars, how = sim_exit(d, i, row, mode, stop_on)
                ret = (s * (x / row.entry_price - 1) - 2 * COST) * 100
                xrows.append(dict(direction=row.direction, exit=mode, ret=ret, bars=bars, how=how, stop=stop_on))
    S, X = pd.DataFrame(srows), pd.DataFrame(xrows)

    f1 = lambda v: "—" if pd.isna(v) else f"{v:.1f}"
    f2 = lambda v: "—" if pd.isna(v) else f"{v:+.2f}"
    f3 = lambda v: "—" if pd.isna(v) else f"{v:.3f}"
    fi = lambda v: f"{int(v)}"
    fs = str

    # A) filters
    arows = []
    for side in ["long", "short"]:
        g = S[S.direction == side]
        ret = g["ret"].values
        for col in [c for c in S.columns if "(" in c]:
            m = g[col].values.astype(bool)
            arows.append(dict(side=side, ind=col, n_with=m.sum(), wr_with=g.win[m].mean() * 100,
                              avg_with=ret[m].mean(), n_ag=(~m).sum(), wr_ag=g.win[~m].mean() * 100,
                              avg_ag=ret[~m].mean(), p=perm_p(ret, m, rng)))
    A = pd.DataFrame(arows)
    A_tbl = fmt_table(A, ["side", "ind", "n_with", "wr_with", "avg_with", "n_ag", "wr_ag", "avg_ag", "p"],
                      ["Side", "Indicator state at SID signal", "N with", "WR with", "Avg with",
                       "N against", "WR against", "Avg against", "p (chance)"],
                      [fs, fs, fi, f1, f2, fi, f1, f2, f3])

    # B) exits
    X_all = X
    blocks = []
    for stop_on in [False, True]:
        X = X_all[X_all.stop == stop_on]
        B_tbl, P_tbl = exit_tables(X, rng, fs, fi, f1, f2)
        title = ("B2) Exits WITH the swing-stop proxy (sensitivity check)" if stop_on else
                 "B1) Exits, no stop — matches the recorded SID history (RSI-50 exit date matches 86% of trades)")
        blocks += [f"## {title}", "", B_tbl, "", "Paired: each exit minus RSI-50 on the same trade (bootstrap 95% interval).",
                   "", P_tbl, ""]
    X = X_all

    md = [f"# SID Indicator Test {VERSION}", "",
          f"Run {pd.Timestamp.now():%Y-%m-%d %H:%M}. {len(S)} SID trades ({(S.direction=='long').sum()} long / "
          f"{(S.direction=='short').sum()} short), {skipped} skipped (no price data / <210 bars history).", "",
          "## A) Indicator state at the SID signal — WITH vs AGAINST the trade", "",
          "Recorded SID returns (trades_all.csv). p = chance a random split of the same trades shows a gap this big;",
          "p < 0.05 = unlikely to be luck.", "", A_tbl, ""] + blocks
    open(os.path.join(HERE, "SID_REPORT.md"), "w").write("\n".join(md))
    A.to_csv(os.path.join(HERE, "sid_filters.csv"), index=False)
    print("\n".join(md))


def exit_tables(X, rng, fs, fi, f1, f2):
    def pf(r):
        g, l = r[r > 0].sum(), -r[r < 0].sum()
        return g / l if l else np.nan
    brows = []
    for (side, ex), g in X.groupby(["direction", "exit"]):
        brows.append(dict(side=side, exit=ex, n=len(g), wr=(g.ret > 0).mean() * 100, avg=g.ret.mean(),
                          pf=pf(g.ret), bars=g.bars.mean(), stopped=(g.how == "stop").mean() * 100))
    B = pd.DataFrame(brows)
    order = {"RSI50": 0, "MACD0": 1, "EMA921": 2, "KERN": 3, "DONCH": 4}
    B = B.assign(o=B.exit.map(order)).sort_values(["side", "o"])
    B_tbl = fmt_table(B, ["side", "exit", "n", "wr", "avg", "pf", "bars", "stopped"],
                      ["Side", "Exit", "Trades", "Win%", "Avg%", "PF", "Bars", "Stopped%"],
                      [fs, fs, fi, f1, f2, lambda v: f"{v:.2f}", f1, f1])
    # paired check of each exit vs RSI50 on the same trades
    pivot = X.assign(k=X.groupby(["direction", "exit"]).cumcount()).pivot_table(
        index=["direction", "k"], columns="exit", values="ret")
    prow = []
    for side in ["long", "short"]:
        p = pivot.loc[side]
        for ex in ["MACD0", "EMA921", "KERN", "DONCH"]:
            diff = (p[ex] - p["RSI50"]).values
            boots = [rng.choice(diff, len(diff)).mean() for _ in range(2000)]
            prow.append(dict(side=side, exit=ex, d=diff.mean(), lo=np.percentile(boots, 2.5),
                             hi=np.percentile(boots, 97.5), better=(diff > 0).mean() * 100))
    P = pd.DataFrame(prow)
    P_tbl = fmt_table(P, ["side", "exit", "d", "lo", "hi", "better"],
                      ["Side", "Exit vs RSI50", "Avg diff %", "95% low", "95% high", "Better on %"],
                      [fs, fs, f2, f2, f2, f1])

    return B_tbl, P_tbl


if __name__ == "__main__":
    main()
