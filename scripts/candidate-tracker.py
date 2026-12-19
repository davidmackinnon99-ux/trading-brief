#!/usr/bin/env python3
"""Candidate follow-up tracker (16 Nov 2026).

Every brief candidate (SID Long/Short rows in brief-<date>-data.csv, LORP rows in
data/lorp_signal_log.csv) is followed for 10 US sessions, whether or not David took it.
Entry reference = OPEN of the first US session on/after the brief date (the brief runs on
the AEST morning after the signal close, so that session is the first one he could trade).
Returns are direction-adjusted (shorts gain when price falls).

Outputs
  data/candidate_tracker.csv            one row per candidate, refreshed each run
  ~/Downloads/Briefs/candidate-review-latest.md   readable summary
data/taken.csv (opened,symbol,side, from STB My Trades) marks the ones actually traded.
Prices: Yahoo Finance daily bars (cached per run).
"""
import csv, glob, json, math, os, re, sys, time, urllib.request, datetime as dt
from statistics import mean

REPO = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
BRIEFS = os.path.expanduser('~/Downloads/Briefs')
OUT = os.path.join(REPO, 'data', 'candidate_tracker.csv')
TAKEN = os.path.join(REPO, 'data', 'taken.csv')
REVIEW = os.path.join(BRIEFS, 'candidate-review-latest.md')
HORIZON = 10
INDEXES = {'SPX', 'NDX', 'DJI', 'VIX', 'RUT', 'COMP', 'IXIC', 'RUSSELL', 'SPXEW', 'OEX', 'NYA'}   # plus futures (ticker contains '!')   # not tradeable candidates (29 Nov 2026)
CHECKS = (1, 3, 5, 10)

def candidates():
    c = {}
    for f in sorted(glob.glob(os.path.join(BRIEFS, 'brief-*-data.csv'))):
        d = re.search(r'brief-(\d{4}-\d{2}-\d{2})-data', f).group(1)
        for r in csv.DictReader(open(f, encoding='utf-8-sig')):
            if (r.get('Section') or '').strip() == 'SID' and r.get('Type') in ('Long', 'Short') and r['Ticker'].upper() not in INDEXES and '!' not in r['Ticker']:
                c[(d, r['Ticker'], 'SID')] = dict(date=d, symbol=r['Ticker'], strategy='SID',
                    direction=r['Type'], brief_price=r.get('Price', ''), detail='')
    lp = os.path.join(REPO, 'data', 'lorp_signal_log.csv')
    if os.path.exists(lp):
        for r in csv.DictReader(open(lp, encoding='utf-8-sig')):
            d, s = r['brief_date'], r['symbol']
            c[(d, s, 'LORP')] = dict(date=d, symbol=s, strategy='LORP', direction='Long',
                brief_price=r.get('price', ''), detail=(r.get('entry_type') or '').strip())
    screener_candidates(c)
    return list(c.values())

MONTHS = {m: i for i, m in enumerate(['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec'], 1)}
SCREEN_CLASSES = ('First', 'Caution', 'Defer', 'Verify', 'Skip')
def screener_candidates(c):
    """19 Dec 2026 (David): SID Pine Screener reviews saved by read-pine-screener.mjs. The screen name carries the
    US session date ("SID Review 29 - 18 Dec 2026 US"); brief date = next AU day, so entry = first US session after it,
    exactly as for brief candidates. A ticker already in that brief is tagged with its screen class; one that is not
    (e.g. BTW) is added, its side taken from that night's brief data. Unknown side -> left out and reported."""
    seen = set()
    for f in sorted(glob.glob(os.path.join(BRIEFS, 'pine-screener-*.json'))):
        try: d = json.load(open(f))
        except Exception: continue
        name = d.get('screen') or ''
        if name in seen: continue          # same screen saved twice: the first copy counts
        seen.add(name)
        m = re.search(r'(\d{1,2})\s+([A-Z][a-z]{2})[a-z]*\s+(\d{4})', name)
        if not m or m.group(2) not in MONTHS:
            print(f'[screener] {os.path.basename(f)}: no US date in screen name "{name}" - skipped'); continue
        us = dt.date(int(m.group(3)), MONTHS[m.group(2)], int(m.group(1)))
        bd = (us + dt.timedelta(days=1)).isoformat()
        hdr = d.get('header') or []
        sides = {}
        bf = os.path.join(BRIEFS, f'brief-{bd}-data.csv')
        if os.path.exists(bf):
            for r in csv.DictReader(open(bf, encoding='utf-8-sig')):
                if r.get('Type') in ('Long', 'Short'): sides.setdefault(r['Ticker'].upper(), r['Type'])
        for row in d.get('rows') or []:
            rec = dict(zip(hdr, row))
            tk = (rec.get('Ticker') or '').upper()
            if not tk: continue
            cls = next((k for k in SCREEN_CLASSES if rec.get(k)), '')
            key = (bd, tk, 'SID')
            if key in c:
                c[key]['screen'] = cls or 'listed'
                continue
            side = sides.get(tk)
            if not side:
                print(f'[screener] {bd} {tk}: side unknown (not in that brief) - not tracked'); continue
            c[key] = dict(date=bd, symbol=tk, strategy='SID', direction=side,
                          brief_price=rec.get(cls, ''), detail='screener only', screen=cls or 'listed')

_cache = {}
def bars(sym):
    if sym in _cache: return _cache[sym]
    y = sym.replace('.', '-')
    url = f'https://query1.finance.yahoo.com/v8/finance/chart/{y}?range=1y&interval=1d'
    out = []
    try:
        req = urllib.request.Request(url, headers={'User-Agent': 'Mozilla/5.0'})
        res = json.load(urllib.request.urlopen(req, timeout=20))['chart']['result'][0]
        q = res['indicators']['quote'][0]
        for i, t in enumerate(res['timestamp']):
            o, h, l, cl = q['open'][i], q['high'][i], q['low'][i], q['close'][i]
            if None in (o, h, l, cl) or min(o, h, l, cl) <= 0: continue
            day = dt.datetime.fromtimestamp(t, dt.timezone(dt.timedelta(hours=-5))).date().isoformat()
            out.append((day, o, h, l, cl))
    except Exception as e:
        print(f'[warn] {sym}: {e}', file=sys.stderr)
    _cache[sym] = out
    time.sleep(0.3)
    return out

SID_EXPIRY = 15   # sessions: RSI 50 must be reached within this many (matches sid-outcomes.cjs)
AUDIT_DIR = os.path.expanduser('~/.tradingview-mcp/briefs')

def rsi_series(closes, n=14):
    out = [None] * len(closes)
    if len(closes) <= n: return out
    g = [max(closes[i] - closes[i-1], 0) for i in range(1, len(closes))]
    l = [max(closes[i-1] - closes[i], 0) for i in range(1, len(closes))]
    ag, al = sum(g[:n]) / n, sum(l[:n]) / n
    out[n] = 100.0 if al == 0 else 100 - 100 / (1 + ag / al)
    for i in range(n + 1, len(closes)):
        ag = (ag * (n - 1) + g[i-1]) / n; al = (al * (n - 1) + l[i-1]) / n
        out[i] = 100.0 if al == 0 else 100 - 100 / (1 + ag / al)
    return out

def sid_outcome(c, a=None):
    """SID-style result (29 Nov 2026): entry = open of the first session after the brief; exit = close of the first
    session where RSI(14) is back across 50 (long >= 50, short <= 50), within SID_EXPIRY sessions. No stop modelled."""
    allb = bars(c['symbol'])
    i0 = next((i for i, x in enumerate(allb) if x[0] >= c['date']), None)
    r = dict(rsi50='', bars_to_rsi50='', sid_ret=None, sid_ret_stop=None, stopped='', finished='')
    if i0 is None: return r
    rs = rsi_series([x[4] for x in allb]); sign = -1 if c['direction'] == 'Short' else 1; e = allb[i0][1]
    # True SID stop rebuilt from prices (29 Nov 2026): signal bar = last session before the brief's first session;
    # setup window = latest bar where RSI enters the zone (long <=30 from >30, short >=70 from <70) within 30 bars,
    # through the signal bar; stop = floor(lowest low) / ceil(highest high). Falls back to the audit Gap/ATR estimate.
    stop = None; sig = i0 - 1
    if sig >= 15:
        st0 = next((k for k in range(sig, max(sig - 30, 14), -1) if rs[k] is not None and rs[k-1] is not None and
                    ((rs[k] <= 30 and rs[k-1] > 30) if sign > 0 else (rs[k] >= 70 and rs[k-1] < 70))), None)
        if st0 is not None:
            stop = math.floor(min(x[3] for x in allb[st0:sig + 1])) if sign > 0 else math.ceil(max(x[2] for x in allb[st0:sig + 1]))
    r['stop_src'] = 'setup' if stop is not None else ''
    if stop is None and a and all(isinstance(a.get(k), (int, float)) for k in ('close', 'atr', 'gatr')) and a['gatr'] > 0:
        stop = math.floor(a['close'] - a['gatr'] * a['atr']) if sign > 0 else math.ceil(a['close'] + a['gatr'] * a['atr'])
        r['stop_src'] = 'audit estimate'
    r['sid_stop'] = stop
    end = min(i0 + SID_EXPIRY, len(allb)); r['finished'] = 'Y' if end - i0 >= SID_EXPIRY else ''
    for k in range(i0, end):
        o, h, l, cl = allb[k][1], allb[k][2], allb[k][3], allb[k][4]
        if stop is not None and r['sid_ret_stop'] is None and (l <= stop if sign > 0 else h >= stop):
            fill = min(stop, o) if sign > 0 else max(stop, o)
            r['sid_ret_stop'] = round(sign * (fill / e - 1) * 100, 2); r['stopped'] = 'Y'
        if rs[k] is not None and (rs[k] >= 50 if sign > 0 else rs[k] <= 50):
            r.update(rsi50='Y', bars_to_rsi50=k - i0 + 1, sid_ret=round(sign * (cl / e - 1) * 100, 2))
            if r['sid_ret_stop'] is None: r['sid_ret_stop'] = r['sid_ret']
            r['finished'] = 'Y'; return r
    if r['finished']:
        r.update(rsi50='N', sid_ret=round(sign * (allb[i0 + SID_EXPIRY - 1][4] / e - 1) * 100, 2))
        if r['sid_ret_stop'] is None: r['sid_ret_stop'] = r['sid_ret']
    elif r['stopped']: r['finished'] = 'Y'
    return r

def audit_index():
    """(brief_date, bare symbol, Long/Short) -> triage status, reasons, Gap/ATR, RVOL from the SID audit records."""
    idx = {}
    for f in sorted(glob.glob(os.path.join(AUDIT_DIR, 'brief-*-sid-audit.json'))):
        try: recs = json.load(open(f)).get('records', [])
        except Exception: continue
        for rec in recs:
            bare = rec.get('symbol', '').split(':')[-1].upper()
            dr = 'Long' if rec.get('direction') == 'long' else 'Short'
            raw = rec.get('raw') or {}; der = rec.get('derived') or {}
            idx[(rec.get('brief_date'), bare, dr)] = dict(
                status=der.get('status') or rec.get('status') or '',
                reasons=' '.join(der.get('reasons') or rec.get('reason_codes') or []),
                gatr=raw.get('gatr'), close=raw.get('close'), atr=raw.get('atr'), rvol=round(raw['rvol'], 2) if isinstance(raw.get('rvol'), (int, float)) else None,
                rsi_alert=raw.get('rsi'))
    return idx

def outcome(c):
    b = [x for x in bars(c['symbol']) if x[0] >= c['date']]
    r = dict(entry_date='', entry=None, sessions=0)
    if not b: return r
    sign = -1 if c['direction'] == 'Short' else 1
    e = b[0][1]; r['entry_date'] = b[0][0]; r['entry'] = round(e, 4)
    win = b[:HORIZON]; r['sessions'] = len(win); r['sessions_total'] = len(b)
    for n in CHECKS:
        if len(win) >= n:
            r[f'ret_d{n}'] = round(sign * (win[n-1][4] / e - 1) * 100, 2)
    for n in (5, 10):
        w = win[:n]
        if len(w) == n:
            hi, lo = max(x[2] for x in w), min(x[3] for x in w)
            fav, adv = (hi, lo) if sign > 0 else (lo, hi)
            r[f'mfe_d{n}'] = round(sign * (fav / e - 1) * 100, 2)
            r[f'mae_d{n}'] = round(sign * (adv / e - 1) * 100, 2)
    return r

def align_tables(lines):
    """Pad markdown table cells so columns line up when the .md is read as plain text (29 Nov 2026).
    Numeric columns (---: in the separator) are right-aligned, centred (:-:) centred, others left."""
    out, block = [], []
    def flush():
        if not block: return
        rows = [[c.strip() for c in l.strip().strip('|').split('|')] for l in block]
        sep_i = next((i for i, r in enumerate(rows) if r and all(set(c) <= set(':-') and c for c in r)), None)
        ncol = max(len(r) for r in rows)
        rows = [r + [''] * (ncol - len(r)) for r in rows]
        kinds = []
        for j in range(ncol):
            c = rows[sep_i][j] if sep_i is not None else ''
            kinds.append('r' if c.endswith(':') and not c.startswith(':') else 'c' if c.startswith(':') and c.endswith(':') else 'l')
        w = [max(3, max(len(r[j]) for i, r in enumerate(rows) if i != sep_i)) for j in range(ncol)]
        for i, r in enumerate(rows):
            if i == sep_i:
                cells = [('-' * (w[j] - 1) + ':') if kinds[j] == 'r' else (':' + '-' * (w[j] - 2) + ':') if kinds[j] == 'c' else '-' * w[j] for j in range(ncol)]
            else:
                cells = [r[j].rjust(w[j]) if kinds[j] == 'r' else r[j].center(w[j]) if kinds[j] == 'c' else r[j].ljust(w[j]) for j in range(ncol)]
            out.append('| ' + ' | '.join(cells) + ' |')
        block.clear()
    for l in lines:
        if l.lstrip().startswith('|'): block.append(l)
        else: flush(); out.append(l)
    flush()
    return out

def main():
    # data/taken.csv: opened,symbol,side (from STB My Trades). A candidate counts as taken when the
    # same symbol and direction was opened from 2 days before (STB dates the entry a day earlier than the AEST brief) to 5 days after the brief date.
    taken = []
    if os.path.exists(TAKEN):
        for r in csv.DictReader(open(TAKEN)):
            taken.append((r['opened'].strip(), r['symbol'].strip().upper(), r.get('side', '').strip().title()))
    def is_taken(c):
        d0 = dt.date.fromisoformat(c['date'])
        for o, s, side in taken:
            if s != c['symbol'].upper() or (side and side != c['direction']): continue
            if -2 <= (dt.date.fromisoformat(o) - d0).days <= 5: return True
        return False
    rows = []
    aud = audit_index()
    for c in candidates():
        c.update(outcome(c))
        if c['strategy'] == 'SID':
            a = aud.get((c['date'], c['symbol'].upper(), c['direction']), {})
            if 'EARNINGS_NEAR' in (a.get('reasons') or ''): continue   # earnings within 14 trading days: never taken (29 Nov 2026)
            c.update(sid_outcome(c, a))
            c.update({k: v for k, v in a.items() if k not in ('close', 'atr')})
        c['taken'] = 'Y' if is_taken(c) else ''
        rows.append(c)
    rows.sort(key=lambda r: (r['date'], r['strategy'], r['symbol']))
    cols = ['date', 'strategy', 'direction', 'symbol', 'detail', 'screen', 'brief_price', 'taken', 'entry_date', 'entry', 'sessions'] + \
           [f'ret_d{n}' for n in CHECKS] + ['mfe_d5', 'mae_d5', 'mfe_d10', 'mae_d10',
           'rsi50', 'bars_to_rsi50', 'sid_ret', 'sid_ret_stop', 'stopped', 'finished', 'sid_stop', 'stop_src', 'status', 'reasons', 'gatr', 'rvol', 'rsi_alert']
    with open(OUT, 'w', newline='') as f:
        w = csv.DictWriter(f, fieldnames=cols, extrasaction='ignore'); w.writeheader(); w.writerows(rows)

    def stats(rs, k):
        v = [r[k] for r in rs if r.get(k) is not None]
        return (len(v), sum(1 for x in v if x > 0) / len(v) * 100 if v else 0, mean(v) if v else 0)
    L = [f'# Brief candidate follow-up — {dt.date.today():%a %d %b %Y}', '',
         'Every brief candidate, followed from the open of the first session after the brief. '
         'Returns are % and direction-adjusted (a short gains when price falls). '
         '"Up" = share of candidates in profit at that close.', '',
         '| Group | n (5 sessions) | Up at day 5 | Avg day 5 | Avg best (5d) | Avg worst (5d) | n (10) | Up at day 10 | Avg day 10 |',
         '|---|---:|---:|---:|---:|---:|---:|---:|---:|']
    groups = [('SID Long', lambda r: r['strategy'] == 'SID' and r['direction'] == 'Long'),
              ('SID Short', lambda r: r['strategy'] == 'SID' and r['direction'] == 'Short'),
              ('LORP', lambda r: r['strategy'] == 'LORP'),
              ('Taken (all)', lambda r: r['taken'] == 'Y'),
              ('Not taken (all)', lambda r: r['taken'] != 'Y')]
    for name, fn in groups:
        g = [r for r in rows if fn(r)]
        n5, u5, a5 = stats(g, 'ret_d5'); n10, u10, a10 = stats(g, 'ret_d10')
        if not n5 and not n10: continue
        mf = mean([r['mfe_d5'] for r in g if r.get('mfe_d5') is not None] or [0])
        ma = mean([r['mae_d5'] for r in g if r.get('mae_d5') is not None] or [0])
        L.append(f'| {name} | {n5} | {u5:.0f}% | {a5:+.2f} | {mf:+.2f} | {ma:+.2f} | {n10} | {u10:.0f}% | {a10:+.2f} |')
    recent = [r for r in rows if r.get('ret_d5') is not None]
    recent = sorted(recent, key=lambda r: r['date'], reverse=True)[:25]
    L += ['', '## Latest candidates with a 5-session result', '',
          '| Brief | Strategy | Symbol | Taken | Day 1 | Day 3 | Day 5 | Best 5d | Worst 5d | Day 10 |',
          '|---|---|---|:-:|---:|---:|---:|---:|---:|---:|']
    f_ = lambda v: '' if v is None else f'{v:+.1f}'
    for r in recent:
        L.append(f"| {r['date']} | {r['strategy']} {r['direction'] if r['strategy']=='SID' else ''} | {r['symbol']} | {r['taken']} | "
                 f"{f_(r.get('ret_d1'))} | {f_(r.get('ret_d3'))} | {f_(r.get('ret_d5'))} | {f_(r.get('mfe_d5'))} | {f_(r.get('mae_d5'))} | {f_(r.get('ret_d10'))} |")
    # ── Reached day 5 / day 10 on this run (29 Nov 2026): did each entry work? ──
    yn = lambda r: '' if r['strategy'] != 'SID' else (f"Y ({r['bars_to_rsi50']})" if r.get('rsi50') == 'Y' else 'N' if r.get('rsi50') == 'N' else 'not yet')
    g_ = lambda r: f"{r['gatr']:.2f}" if isinstance(r.get('gatr'), (int, float)) else ''
    for n in (5, 10):
        just = [r for r in rows if r.get('sessions_total') == n]
        if not just: continue
        L += ['', f'## Reached day {n} on this run — did the entry work?', '',
              '| Brief | Strategy | Symbol | Taken | Triage | Gap/ATR | Day 1 | Day 5 | Day 10 | Best 5d | Worst 5d | RSI 50 (bars) | SID result |',
              '|---|---|---|:-:|---|---:|---:|---:|---:|---:|---:|---|---:|']
        for r in sorted(just, key=lambda r: (r['strategy'], r['direction'], r['symbol'])):
            L.append(f"| {r['date']} | {r['strategy']} {r['direction'] if r['strategy']=='SID' else ''} | {r['symbol']} | {r['taken']} | "
                     f"{r.get('status') or ''} | {g_(r)} | {f_(r.get('ret_d1'))} | {f_(r.get('ret_d5'))} | "
                     f"{f_(r.get('ret_d10'))} | {f_(r.get('mfe_d5'))} | {f_(r.get('mae_d5'))} | {yn(r)} | {f_(r.get('sid_ret_stop'))} |")

    # ── Running scorecard: does the brief's SID triage pick the better ones? ──
    def pf(v):
        g = sum(x for x in v if x > 0); l = -sum(x for x in v if x < 0)
        return '–' if not v else ('inf' if l == 0 else f'{g / l:.2f}')
    sid_done = [r for r in rows if r['strategy'] == 'SID' and r.get('finished') == 'Y']
    if sid_done:
        L += ['', '## SID scorecard — triage status vs outcome (finished trades only)', '',
              'Finished = RSI 50 reached, stopped out, or 15 sessions passed. Entry at the next open; exit at the close of the RSI 50 '
              'cross, at the SID stop (rebuilt from the setup low/high in the price data), or day 15. Win = result > 0.', '',
              '| Direction | Triage status | n | Win (with stop) | Avg (with stop) | PF (with stop) | Stopped | Avg (no stop) |',
              '|---|---|---:|---:|---:|---:|---:|---:|']
        order = ['Review now', 'Conditional', 'Exclude today', 'Data incomplete', '']
        for dr in ('Long', 'Short'):
            room = lambda r: any(k in (r.get('reasons') or '') for k in ('INSIDE_OPPOSING_ZONE', 'HURDLE_NEAR'))
            for stt in order + ['EXCL_ROOM', 'EXCL_OTHER', 'TAKEN']:
                if stt == 'TAKEN': g = [r for r in sid_done if r['direction'] == dr and r['taken'] == 'Y']
                elif stt == 'EXCL_ROOM': g = [r for r in sid_done if r['direction'] == dr and r.get('status') == 'Exclude today' and room(r)]
                elif stt == 'EXCL_OTHER': g = [r for r in sid_done if r['direction'] == dr and r.get('status') == 'Exclude today' and not room(r)]
                else: g = [r for r in sid_done if r['direction'] == dr and (r.get('status') or '') == stt]
                if not g: continue
                v = [r['sid_ret_stop'] for r in g if r.get('sid_ret_stop') is not None]
                v0 = [r['sid_ret'] for r in g if r.get('sid_ret') is not None]
                label = {'TAKEN': 'Taken (your trades)', 'EXCL_ROOM': '↳ excluded for room', 'EXCL_OTHER': '↳ excluded, other reasons'}.get(stt) or (stt or 'no triage record (1–5 Oct)')
                L.append(f"| {dr} | {label} | {len(g)} | {(sum(x > 0 for x in v) / len(v) * 100 if v else 0):.0f}% | "
                         f"{(mean(v) if v else 0):+.2f} | {pf(v)} | {sum(r.get('stopped') == 'Y' for r in g)} | {(mean(v0) if v0 else 0):+.2f} |")
        L += ['', 'Small, single-period sample (from Oct 2026) — a progress check, not proof.']

    # ── 19 Dec 2026 (David): screener candidates NOT taken — were the pass decisions right? Shown for their first
    # 10 sessions only, then they drop off this list (history stays in data/candidate_tracker.csv for later review).
    nt = [r for r in rows if r.get('screen') and r['taken'] != 'Y' and (r.get('sessions_total') or 0) <= HORIZON]
    if nt:
        L += ['', '## Screener picks you did not take — decision check (first 10 sessions)', '',
              'From the saved SID Pine Screener review. Shown until day 10, then dropped from this list (kept in the CSV). '
              'Day N = % move from the next open, direction-adjusted. SID result = RSI 50 exit or SID stop.', '',
              '| Brief | Symbol | Side | Screen | Sessions | Day 1 | Day 5 | Day 10 | Best 5d | Worst 5d | RSI 50 (bars) | SID result |',
              '|---|---|---|---|---:|---:|---:|---:|---:|---:|---|---:|']
        for r in sorted(nt, key=lambda r: (r['date'], SCREEN_CLASSES.index(r['screen']) if r['screen'] in SCREEN_CLASSES else 9, r['symbol']), reverse=False):
            L.append(f"| {r['date']} | {r['symbol']} | {r['direction']} | {r['screen']} | {r.get('sessions', 0)} | "
                     f"{f_(r.get('ret_d1'))} | {f_(r.get('ret_d5'))} | {f_(r.get('ret_d10'))} | {f_(r.get('mfe_d5'))} | "
                     f"{f_(r.get('mae_d5'))} | {yn(r)} | {f_(r.get('sid_ret_stop'))} |")
        if any(r.get('taken') == 'Y' for r in rows if r.get('screen')) is False:
            L += ['', '_No screener pick is marked as taken yet: taken trades come from data/taken.csv._']

    newest = sorted([r for r in rows if r.get('ret_d5') is None and (r.get('sessions') or 0) >= 1], key=lambda r: (r['date'], r['strategy'], r['symbol']), reverse=True)[:40]
    if newest:
        L += ['', '## Newest candidates (fewer than 5 sessions so far)', '',
              '| Brief | Strategy | Symbol | Taken | Sessions | Day 1 | Day 3 |', '|---|---|---|:-:|---:|---:|---:|']
        for r in newest:
            L.append(f"| {r['date']} | {r['strategy']} {r['direction'] if r['strategy']=='SID' else ''} | {r['symbol']} | {r['taken']} | "
                     f"{r.get('sessions', 0)} | {f_(r.get('ret_d1'))} | {f_(r.get('ret_d3'))} |")
    L += ['', f'Full table: `data/candidate_tracker.csv` ({len(rows)} candidates). '
          'Taken trades come from `data/taken.csv` (STB My Trades: opened,symbol,side), refreshed when Claude pulls your STB trade list.']
    open(REVIEW, 'w').write('\n'.join(align_tables(L)) + '\n')
    print(f'[ok] {len(rows)} candidates -> {OUT}; review -> {REVIEW}')

if __name__ == '__main__':
    main()
