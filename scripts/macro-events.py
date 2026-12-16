#!/usr/bin/env python3
"""Macro events in the next 3 US sessions for the morning brief (David, 16 Dec 2026). CONTEXT ONLY.

Source: TradingView public economic calendar (US, high importance + PCE/PMI/ISM/GDP, which STB rates HIGH) + the three releases tested on SID trades
(FOMC rate decision, CPI, Employment Situation/NFP — analysis 16 Dec 2026: SID longs/shorts entered with one of these
in the first 3 sessions did worse in 2 of 3 samples; shorts over FOMC worse in both short samples. Not a rule).
Usage: macro-events.py <brief-DATE-macro.json out> [YYYY-MM-DD brief date, default today]
Never fails the brief: on any error writes {"error": ...}.
"""
import json, sys, subprocess, datetime
TESTED = (('FOMC', ('Interest Rate', 'Fed Funds', 'FOMC')), ('CPI', ('CPI', 'Consumer Price Index')),
          ('Jobs', ('Non Farm Payrolls', 'Non-Farm Payrolls', 'Nonfarm Payrolls')))

def next_sessions(brief_date, n=3):
    # brief runs on the Brisbane morning after US session D = brief_date - 1 day; next sessions are weekdays after D
    d = datetime.date.fromisoformat(brief_date) - datetime.timedelta(days=1)
    out = []
    while len(out) < n:
        d += datetime.timedelta(days=1)
        if d.weekday() < 5: out.append(d)
    return out

def main():
    out_path = sys.argv[1]
    brief_date = sys.argv[2] if len(sys.argv) > 2 else datetime.date.today().isoformat()
    try:
        sess = next_sessions(brief_date)
        frm = (sess[0] - datetime.timedelta(days=1)).isoformat() + 'T00:00:00.000Z'
        to = (sess[-1] + datetime.timedelta(days=2)).isoformat() + 'T00:00:00.000Z'
        url = ('https://economic-calendar.tradingview.com/events?from=%s&to=%s&countries=US&minImportance=0' % (frm, to))
        raw = subprocess.run(['curl', '-fsS', '--max-time', '25', '-H', 'Origin: https://www.tradingview.com', url],
                             capture_output=True, check=True).stdout
        evs = []
        for e in json.loads(raw).get('result', []):
            ts = datetime.datetime.fromisoformat(e['date'].replace('Z', '+00:00'))
            us_day = (ts - datetime.timedelta(hours=5)).date()          # ET date (EST; release times are 8:30–14:00 ET)
            if us_day not in sess: continue
            title = e.get('title') or e.get('indicator') or ''
            # high importance, plus the medium-rated releases STB lists as HIGH (PCE, PMIs, ISM, GDP)
            if e.get('importance', 0) < 1 and not any(k in title for k in ('PCE', 'PMI', 'ISM', 'GDP')): continue
            tag = next((t for t, keys in TESTED if any(k.lower() in (title + ' ' + (e.get('indicator') or '')).lower() for k in keys)), None)
            evs.append(dict(us_date=us_day.isoformat(), weekday=us_day.strftime('%a'), et_time=(ts - datetime.timedelta(hours=5)).strftime('%H:%M'),
                            title=title, tested=tag, forecast=e.get('forecast'), previous=e.get('previous')))
        evs.sort(key=lambda x: (x['us_date'], x['et_time']))
        fam = lambda t: 'S&P Global PMIs (flash)' if 'S&P Global' in t else 'PCE / Core PCE' if 'PCE' in t else 'ISM PMIs' if 'ISM' in t else t
        seen, short = set(), []
        for e in evs:
            k = (e['us_date'], fam(e['title']))
            if k in seen: continue
            seen.add(k); short.append(dict(e, title=fam(e['title'])))
        evs = short
        res = dict(generated_at=datetime.datetime.utcnow().isoformat() + 'Z', sessions=[d.isoformat() for d in sess], events=evs,
                   tested_in_window=sorted({e['tested'] for e in evs if e['tested']}))
    except Exception as ex:
        res = dict(error=str(ex)[:200])
    json.dump(res, open(out_path, 'w'), indent=1)
    print('[macro-events]', res.get('error') or '%d high-impact US events in next 3 sessions; tested: %s' % (len(res['events']), ', '.join(res['tested_in_window']) or 'none'))

if __name__ == '__main__':
    main()
