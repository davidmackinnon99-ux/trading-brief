"""Indicator Funnel Test v1.0 (4 Dec 2026)

Replicates the robustness funnel from a popular TradingView "36 indicators" backtest video
(BTC/crypto, daily, EMA 200 filter, real stop, let it run) on David's market: US stocks, daily,
long-only. Tests three entries x four exits x EMA200 filter on/off:

  Entries : Donchian 20 breakout | EMA 9/21 cross | Nadaraya-Watson kernel turns up
            (rational-quadratic kernel, LC Premium defaults h=8, r=8, x0=25, non-repainting)
  Exits   : OWN   = the indicator's own opposite signal
                    (Donchian: close < prior 10-bar low; EMA: 9 crosses below 21; NW: kernel turns down)
            2R    = fixed target at 2R
            MACD0 = MACD line (12/26) closes below zero   (current LORP prime loss-cutter)
            KERN  = NW kernel turns down                   (LORP "kernel going red")
  Control : coin flip = RANDOM entries (3% of days) with the identical exit, stop and filter
            (for OWN, the indicator's own exit) - the drift baseline any indicator must beat.
  Every variant has a real initial stop: entry - 1.5 x ATR(14), never moved.
  Filter  : EMA200 = only enter when close > EMA 200.

Execution: signals on the close, fill at next open; stop fills at the stop or the open if it gaps
through; 0.10% cost per side (0.20% round trip). One position per ticker at a time.

Funnel (adapted from the video):
  G1 Edge     : PF >= 1.15 x the coin-flip PF (video: "beat the coin by 15%") AND >= 1.15 x the same
                system's PF on shuffled-bar data (same ticker's bars in random order - pure drift,
                no trends). Added because, in testing on synthetic data, the coin-flip test alone let
                trendless noise through.
  G2 Halves   : PF > 1 in both 2015-2020 and 2021-2026
  G3 Sectors  : PF > 1 in at least 3 of 4 sector groups
  G4 Weekly   : PF > 1 when re-run on weekly bars (the video used 4H; David trades daily)
Ranked by expectancy (avg R per trade) among survivors.

Usage (Mac mini, where yfinance works):  python3 funnel.py [--refresh]
Writes REPORT.md, results.csv, trades.csv next to this file. Data cached in ./cache (git-ignored).
"""
import os, sys, time, warnings
warnings.filterwarnings("ignore")
import numpy as np
import pandas as pd

VERSION = "v1.0"
HERE = os.path.dirname(os.path.abspath(__file__))
CACHE = os.path.join(HERE, "cache")
START, END = "2014-01-01", "2026-12-04"
SPLIT = pd.Timestamp("2021-01-01")
COST = 0.001          # per side
STOP_ATR = 1.5        # matches the video (1.5 ATR stop)

# ---- Universe: liquid US large/mid caps, 4 sector groups -------------------------------------
GROUPS = {
    "Tech/Comm": ["AAPL", "MSFT", "NVDA", "AMD", "AVGO", "ORCL", "CRM", "ADBE", "CSCO", "INTC",
                  "QCOM", "TXN", "AMAT", "MU", "NOW", "GOOGL", "META", "NFLX", "DIS", "TMUS",
                  "CMCSA", "VZ", "T", "ADI", "CDNS"],
    "Cyclical":  ["AMZN", "TSLA", "HD", "LOW", "NKE", "SBUX", "MCD", "TJX", "BKNG", "CMG",
                  "CAT", "DE", "HON", "GE", "UNP", "UPS", "LMT", "BA", "ETN", "PH",
                  "XOM", "CVX", "COP", "LIN", "FCX"],
    "Defensive": ["JNJ", "UNH", "LLY", "PFE", "MRK", "ABT", "TMO", "ABBV", "AMGN", "ISRG",
                  "PG", "KO", "PEP", "WMT", "COST", "PM", "MO", "CL", "MDLZ", "GIS",
                  "NEE", "DUK", "SO", "AEP", "AWK"],
    "Financial": ["JPM", "BAC", "WFC", "C", "GS", "MS", "SCHW", "BLK", "AXP", "SPGI",
                  "MA", "V", "PGR", "CB", "MMC", "AJG", "ALL", "USB", "PNC", "COF",
                  "PLD", "AMT", "EQIX", "O", "SPG"],
}
TICKER_GROUP = {t: g for g, ts in GROUPS.items() for t in ts}


def fetch(refresh=False):
    import yfinance as yf
    os.makedirs(CACHE, exist_ok=True)
    out = {}
    for tk in TICKER_GROUP:
        f = os.path.join(CACHE, f"{tk}.csv")
        if refresh or not os.path.exists(f):
            for _ in range(3):
                try:
                    d = yf.download(tk, start=START, end=END, auto_adjust=True, progress=False)
                    if d is not None and len(d) > 500:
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


# ---- Indicators ------------------------------------------------------------------------------
def ema(s, n):
    return s.ewm(span=n, adjust=False).mean()


def atr(d, n=14):
    pc = d["Close"].shift()
    tr = pd.concat([d["High"] - d["Low"], (d["High"] - pc).abs(), (d["Low"] - pc).abs()], axis=1).max(axis=1)
    return tr.ewm(alpha=1.0 / n, adjust=False).mean()   # Wilder / RMA, as TradingView


def nw_kernel(close, h=8.0, r=8.0, x0=25):
    """jdehorty rationalQuadratic as used in LC Premium: weights over bars 0..x0+1, non-repainting."""
    i = np.arange(0, x0 + 2)
    w = (1.0 + (i ** 2) / (h ** 2 * 2.0 * r)) ** (-r)
    c = close.values
    out = np.full(len(c), np.nan)
    for t in range(len(i) - 1, len(c)):
        win = c[t - i]
        out[t] = (win * w).sum() / w.sum()
    return pd.Series(out, index=close.index)


def add_indicators(d):
    d = d.copy()
    c = d["Close"]
    d["ema9"], d["ema21"], d["ema200"] = ema(c, 9), ema(c, 21), ema(c, 200)
    d["macd"] = ema(c, 12) - ema(c, 26)
    d["atr"] = atr(d)
    d["dc_hi"] = d["High"].rolling(20).max().shift(1)
    d["dc_lo10"] = d["Low"].rolling(10).min().shift(1)
    k = nw_kernel(c)
    d["k_up"] = k > k.shift(1)
    d["k_turn_up"] = d["k_up"] & ~d["k_up"].shift(1, fill_value=False)
    d["k_turn_dn"] = ~d["k_up"] & d["k_up"].shift(1, fill_value=False)
    x_up = (d["ema9"] > d["ema21"]) & (d["ema9"].shift() <= d["ema21"].shift())
    x_dn = (d["ema9"] < d["ema21"]) & (d["ema9"].shift() >= d["ema21"].shift())
    d["ent_DONCH"] = c > d["dc_hi"]
    d["ent_EMA921"] = x_up
    d["ent_NW"] = d["k_turn_up"]
    d["own_DONCH"] = c < d["dc_lo10"]
    d["own_EMA921"] = x_dn
    d["own_NW"] = d["k_turn_dn"]
    # Control: random entries (same exits/stops) - shows how much of any edge is just upward drift
    rng = np.random.default_rng(abs(hash(round(float(c.iloc[0]), 4))) % (2 ** 32))
    d["ent_RANDOM"] = rng.random(len(d)) < 0.03
    d["own_RANDOM"] = rng.random(len(d)) < 0.05
    return d


# ---- Simulator -------------------------------------------------------------------------------
def simulate(d, entry, exit_mode, use_filter, warm=210, own_from=None):
    o, h, l, c = d["Open"].values, d["High"].values, d["Low"].values, d["Close"].values
    ent = d[f"ent_{entry}"].values
    own = d[f"own_{own_from or entry}"].values
    macd0 = (d["macd"] < 0).values
    kdn = d["k_turn_dn"].values
    above = (d["Close"] > d["ema200"]).values
    a = d["atr"].values
    idx = d.index
    trades = []
    pos = False
    n = len(d)
    t = warm
    while t < n - 1:
        if not pos:
            if ent[t] and (above[t] or not use_filter) and not np.isnan(a[t]):
                e_px = o[t + 1]
                stop = e_px - STOP_ATR * a[t]
                risk = e_px - stop
                tgt = e_px + 2 * risk
                e_i = t + 1
                pos = True
                t = t + 1
                continue
        else:
            x_px, x_i = None, None
            # intrabar stop / target on bar t (stop checked first = conservative)
            if l[t] <= stop:
                x_px, x_i = min(o[t], stop), t
            elif exit_mode == "2R" and h[t] >= tgt:
                x_px, x_i = max(o[t], tgt), t
            else:
                sig = {"OWN": own[t], "2R": False, "MACD0": macd0[t], "KERN": kdn[t]}[exit_mode]
                if sig and t + 1 < n:
                    x_px, x_i = o[t + 1], t + 1
            if x_px is not None:
                ret = (x_px * (1 - COST)) / (e_px * (1 + COST)) - 1
                trades.append((idx[e_i], idx[x_i], ret, ret * e_px / risk, x_i - e_i))
                pos = False   # next bar (t+1) may take a fresh entry signal on its close
        t += 1
    return trades


def pf(r):
    g, ls = r[r > 0].sum(), -r[r < 0].sum()
    return np.inf if ls == 0 else g / ls


def stats(tr):
    if len(tr) == 0:
        return dict(n=0, win=np.nan, avg=np.nan, pf=np.nan, avgR=np.nan, bars=np.nan)
    r = tr["ret"]
    return dict(n=len(tr), win=(r > 0).mean() * 100, avg=r.mean() * 100, pf=pf(r),
                avgR=tr["R"].mean(), bars=tr["bars"].mean())


def shuffled(d, seed):
    """Same ticker, same daily bars, random order: keeps drift, volatility and bar shape but
    destroys any trend persistence. Any system that 'works' here is profiting from drift alone."""
    pc = d["Close"].shift()
    rel = pd.DataFrame({k: d[k] / pc for k in ["Open", "High", "Low", "Close"]}).iloc[1:]
    rel = rel.iloc[np.random.default_rng(seed).permutation(len(rel))].values
    c = d["Close"].iloc[0] * np.cumprod(rel[:, 3])
    prev = np.r_[d["Close"].iloc[0], c[:-1]]
    out = pd.DataFrame({"Open": rel[:, 0] * prev, "High": rel[:, 1] * prev, "Low": rel[:, 2] * prev,
                        "Close": c, "Volume": 0.0}, index=d.index[1:])
    return out


def run_all(data, label):
    rows = []
    for tk, d in data.items():
        di = add_indicators(d)
        warm = 210 if label == "D" else 45
        for entry in ["DONCH", "EMA921", "NW"]:
            for ex in ["OWN", "2R", "MACD0", "KERN"]:
                for flt in [True, False]:
                    for tr in simulate(di, entry, ex, flt, warm):
                        rows.append((tk, TICKER_GROUP[tk], entry, ex, flt) + tr)
                    # coin-flip twin: random entries, identical exit (incl. this indicator's own exit)
                    if ex == "OWN" or entry == "DONCH":
                        name = f"RANDOM_{entry}" if ex == "OWN" else "RANDOM"
                        for tr in simulate(di, "RANDOM", ex, flt, warm, own_from=entry):
                            rows.append((tk, TICKER_GROUP[tk], name, ex, flt) + tr)
    return pd.DataFrame(rows, columns=["ticker", "group", "entry", "exit", "ema200", "in", "out",
                                       "ret", "R", "bars"])


def buy_hold(data):
    rows = []
    for tk, d in data.items():
        c = d["Close"].iloc[210:]
        rows.append(c.iloc[-1] / c.iloc[0] - 1)
    return np.median(rows) * 100


def fmt_table(df, cols, heads, fmts):
    cells = [[f(v) for f, v in zip(fmts, row)] for row in df[cols].itertuples(index=False)]
    widths = [max(len(h), *(len(x[i]) for x in cells)) if cells else len(h) for i, h in enumerate(heads)]
    line = lambda xs: "| " + " | ".join(x.rjust(w) if i else x.ljust(w) for i, (x, w) in enumerate(zip(xs, widths))) + " |"
    sep = "|" + "|".join("-" * (w + 2) for w in widths) + "|"
    return "\n".join([line(heads), sep] + [line(r) for r in cells])


def main():
    data = fetch("--refresh" in sys.argv)
    print("tickers loaded:", len(data))
    weekly = {tk: d.resample("W-FRI").agg({"Open": "first", "High": "max", "Low": "min",
                                           "Close": "last", "Volume": "sum"}).dropna()
              for tk, d in data.items()}
    td = run_all(data, "D")
    tw = run_all(weekly, "W")
    tn = run_all({tk: shuffled(d, i) for i, (tk, d) in enumerate(data.items())}, "D")
    noise = {(e, ex, flt): pf(g["ret"]) for (e, ex, flt), g in tn.groupby(["entry", "exit", "ema200"])}
    td.to_csv(os.path.join(HERE, "trades.csv"), index=False)

    res = []
    coin = {(e, ex, flt): pf(g["ret"]) for (e, ex, flt), g in
            td[td.entry.str.startswith("RANDOM")].groupby(["entry", "exit", "ema200"])}
    for (entry, ex, flt), g in td.groupby(["entry", "exit", "ema200"]):
        if entry.startswith("RANDOM"):
            continue
        s = stats(g)
        s["noise"] = noise.get((entry, ex, flt), np.nan)
        s["coin"] = coin[(f"RANDOM_{entry}" if ex == "OWN" else "RANDOM", ex, flt)]
        h1, h2 = pf(g[g["in"] < SPLIT]["ret"]), pf(g[g["in"] >= SPLIT]["ret"])
        gp = {k: pf(x["ret"]) for k, x in g.groupby("group")}
        w = tw[(tw.entry == entry) & (tw.exit == ex) & (tw.ema200 == flt)]
        wpf = pf(w["ret"]) if len(w) else np.nan
        sec_ok = sum(v > 1 for v in gp.values())
        g1, g2, g3, g4 = (s["pf"] >= 1.15 * s["coin"] and s["pf"] >= 1.15 * s["noise"]), (h1 > 1 and h2 > 1), sec_ok >= 3, wpf > 1
        res.append(dict(system=f"{entry} / {ex}", filt="EMA200" if flt else "none", **s,
                        pf_h1=h1, pf_h2=h2, sectors=sec_ok, pf_wk=wpf,
                        gates=int(g1) + int(g2 and g1) + int(g3 and g2 and g1) + int(g4 and g3 and g2 and g1),
                        g1=g1, g2=g2, g3=g3, g4=g4, **{f"pf_{k}": v for k, v in gp.items()}))
    R = pd.DataFrame(res).sort_values(["gates", "avgR"], ascending=False)
    R.to_csv(os.path.join(HERE, "results.csv"), index=False)

    funnel = [("Indicator systems tested", len(R)), ("G1 beats coin flip AND shuffled data by 15%+", int(R.g1.sum())),
              ("G2 + profit in both halves", int((R.g1 & R.g2).sum())),
              ("G3 + 3 of 4 sector groups", int((R.g1 & R.g2 & R.g3).sum())),
              ("G4 + profit on weekly too", int((R.g1 & R.g2 & R.g3 & R.g4).sum()))]
    f2 = lambda v: "inf" if v == np.inf else ("—" if pd.isna(v) else f"{v:.2f}")
    f1 = lambda v: "—" if pd.isna(v) else f"{v:.1f}"
    fi = lambda v: f"{int(v)}"
    fs = lambda v: str(v)
    cols = ["system", "filt", "n", "win", "avg", "pf", "coin", "noise", "avgR", "bars", "pf_h1", "pf_h2", "sectors", "pf_wk", "gates"]
    heads = ["System", "Filter", "Trades", "Win%", "Avg%", "PF", "Coin PF", "Shuf PF", "AvgR", "Bars", "PF 15-20", "PF 21-26", "Sect", "PF Wk", "Gates"]
    fmts = [fs, fs, fi, f1, lambda v: f"{v:.2f}", f2, f2, f2, lambda v: f"{v:.3f}", f1, f2, f2, fi, f2, fi]

    ti = td[~td.entry.str.startswith("RANDOM")]
    by_exit = ti[ti.ema200].groupby("exit").apply(lambda g: pd.Series(stats(g))).reset_index()
    by_exit_tbl = fmt_table(by_exit, ["exit", "n", "win", "avg", "pf", "avgR", "bars"],
                            ["Exit (all entries, EMA200 on)", "Trades", "Win%", "Avg%", "PF", "AvgR", "Bars"],
                            [fs, fi, f1, lambda v: f"{v:.2f}", f2, lambda v: f"{v:.3f}", f1])
    flt = ti.groupby("ema200").apply(lambda g: pd.Series(stats(g))).reset_index()
    flt["ema200"] = flt["ema200"].map({True: "EMA200 on", False: "EMA200 off"})
    flt_tbl = fmt_table(flt, ["ema200", "n", "win", "avg", "pf", "avgR"],
                        ["Filter (all systems)", "Trades", "Win%", "Avg%", "PF", "AvgR"],
                        [fs, fi, f1, lambda v: f"{v:.2f}", f2, lambda v: f"{v:.3f}"])

    md = [f"# Indicator Funnel Test {VERSION} — US stocks, daily, long-only", "",
          f"Run {pd.Timestamp.now():%Y-%m-%d %H:%M}. {len(data)} tickers, {START[:4]}–2026, 4 sector groups. "
          "Costs 0.20% round trip, fill next open, initial stop 1.5×ATR(14) on every system.", "",
          f"Benchmark: median ticker buy-and-hold over the test window = {buy_hold(data):+.0f}%.", "",
          "## Funnel", "", fmt_table(pd.DataFrame(funnel, columns=["Gate", "Survivors"]),
                                      ["Gate", "Survivors"], ["Gate", "Survivors"], [fs, fi]), "",
          "## All systems (ranked: gates passed, then avg R)", "", fmt_table(R, cols, heads, fmts), "",
          "## Exits compared", "", by_exit_tbl, "", "## EMA 200 filter effect", "", flt_tbl, ""]
    open(os.path.join(HERE, "REPORT.md"), "w").write("\n".join(md))
    print("\n".join(md))


if __name__ == "__main__":
    main()
