#!/usr/bin/env node
// Read the Pine Screener results open in TradingView Desktop (19 Dec 2026, David).
// TradingView's MCP cannot see saved Pine Screener setups, so this reads the Pine Screener page over CDP
// (same debug port the brief uses). Read-only: never clicks, edits or saves anything.
// Needs: TradingView Desktop running with the debug port, and a Pine Screener tab showing the saved screen.
// Usage: node scripts/read-pine-screener.mjs [--out DIR] [--expect "SID Review"] [--skip-if-same]
// Writes <DIR>/pine-screener-<YYYY-MM-DD_HHMM>.csv and .json (default DIR ~/Downloads/Briefs) and prints a summary.
import CDP from 'chrome-remote-interface';
import fs from 'fs';
import os from 'os';
import path from 'path';

const args = process.argv.slice(2);
const opt = (k, d) => { const i = args.indexOf(k); return i >= 0 ? args[i + 1] : d; };
const outDir = opt('--out', path.join(os.homedir(), 'Downloads', 'Briefs'));
const expect = opt('--expect', '');
const skipSame = args.includes('--skip-if-same');   // don't save again if the newest saved file is the same screen with the same rows
const PORT = process.env.CDP_PORT || 9222;

const fail = (m) => { console.error(`[pine-screener] ${m}`); process.exit(1); };
let list;
try { list = await (await fetch(`http://localhost:${PORT}/json/list`)).json(); }
catch (e) { fail(`TradingView debug port ${PORT} not reachable: ${e.message}`); }
const page = list.find(t => t.type === 'page' && /tradingview\.com\/pine-screener/.test(t.url || ''));
if (!page) fail('No Pine Screener tab open in TradingView Desktop. Open Products → Screeners → Pine and select the saved screen.');

const c = await CDP({ target: page.webSocketDebuggerUrl });
await c.Runtime.enable();
const r = await c.Runtime.evaluate({ returnByValue: true, expression: `(function(){
  const txt = s => (s||'').replace(/\\s+/g,' ').trim();
  const btn = [...document.querySelectorAll('button')].map(b => txt(b.innerText));
  // Saved screen name, script and timeframe are the three buttons in the screener toolbar.
  const i = btn.findIndex((b, k) => k >= 2 && /^(\\d+[mhDWM]|[DWM])$/.test(b));
  const screen = i >= 2 ? btn[i-2] : '', script = i >= 1 ? btn[i-1] : '', tf = i >= 0 ? btn[i] : '';
  const tables = [...document.querySelectorAll('table')].filter(t => t.rows.length > 1);
  const tb = tables.sort((a,b) => b.rows.length - a.rows.length)[0];
  if (!tb) return {screen, script, tf, header: [], rows: []};
  const cells = row => [...row.cells].map(td => txt(td.innerText));
  const header = cells(tb.rows[0]);
  // Symbol cell: read the ticker/description links and the row key (EXCHANGE:TICKER), not the cell text —
  // symbols without a logo show a letter avatar that would otherwise be read as the ticker (DFAS → "D").
  const rows = [...tb.rows].slice(1).map(row => {
    const td = row.cells[0];
    const tk = txt(td.querySelector('a[class*="tickerName"]')?.innerText);
    const ds = txt(td.querySelector('a[class*="tickerDescription"]')?.innerText);
    return [row.getAttribute('data-rowkey') || '', tk, ds, ...cells(row).slice(1)];
  }).filter(r => r[1]);
  return {screen, script, tf, header, rows};
})()` });
await c.close();
const v = r.result?.value;
if (!v) fail('Could not read the Pine Screener page.');
if (!v.header.length || !v.rows.length) fail(`Screen "${v.screen}" shows no results table (not scanned yet, or still loading).`);
if (expect && !v.screen.includes(expect)) fail(`Open screen is "${v.screen}", expected "${expect}". Nothing written.`);

let header = ['Symbol', 'Ticker', 'Description', ...v.header.slice(1)];
let rows = v.rows.map(r => r.map(x => x === '—' ? '' : x));
// Drop trailing columns that are empty in the header and every row (TradingView adds a spacer column).
while (header.length && header[header.length - 1] === '' && rows.every(r => !r[header.length - 1])) { header.pop(); rows = rows.map(r => r.slice(0, header.length)); }
if (skipSame && fs.existsSync(outDir)) {
  const prev = fs.readdirSync(outDir).filter(f => /^pine-screener-.*\.json$/.test(f)).sort().pop();
  if (prev) {
    try {
      const p = JSON.parse(fs.readFileSync(path.join(outDir, prev), 'utf8'));
      if (p.screen === v.screen && JSON.stringify(p.rows) === JSON.stringify(rows)) {
        console.log(`[pine-screener] "${v.screen}" unchanged since ${prev} — not saved again`); process.exit(0);
      }
    } catch (_) {}
  }
}
const stamp = new Date().toLocaleString('sv-SE', { timeZone: 'Australia/Brisbane' }).slice(0, 16).replace(' ', '_').replace(':', '');
fs.mkdirSync(outDir, { recursive: true });
const base = path.join(outDir, `pine-screener-${stamp}`);
const csv = [header, ...rows].map(r => r.map(x => /[",]/.test(x) ? `"${x.replace(/"/g, '""')}"` : x).join(',')).join('\n') + '\n';
fs.writeFileSync(`${base}.csv`, csv);
fs.writeFileSync(`${base}.json`, JSON.stringify({ read_at_brisbane: stamp, screen: v.screen, script: v.script, timeframe: v.tf, header, rows }, null, 1));
console.log(`[pine-screener] "${v.screen}" · ${v.script} · ${v.tf} · ${rows.length} rows → ${base}.csv`);
