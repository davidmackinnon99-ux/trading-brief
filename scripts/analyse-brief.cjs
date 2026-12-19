#!/usr/bin/env node
/**
 * LORP/SID/ADX Breakout/Pullback Morning Brief Analyser
 * Reads a brief JSON (from `tv brief`) and produces session bias output
 * aligned with Mac Automator confluence checkers:
 *   - SID Confluence Checker v2.9
 *   - LORP Confluence Checker v3.5
 *   - ADX Breakout Confluence Checker v1.0
 *   - Pullback Confluence Checker v1.1
 *
 * ── SID (OB/OS Bounce strategy) ─────────────────────────────────
 * NOTE: SID runs on its OWN chart layout — NOT the LORP chart.
 * This script reads the LORP chart only. SID signals are always null here.
 * Run the separate SID scan tool for SID OB/OS signals.
 *
 * ── LORP (trend-following pullback, Long-only daily) ─────────────
 * Signal: confirmed by Lorentzian Classification (not available in data window)
 * Available from data window (6 of 14 v3.5 factors):
 *   ✅ Price vs EMA50 (MA#1)
 *   ✅ Price vs SMA200 (MA#2) + EMA50 > SMA200
 *   ✅ MACD0 (MACD vs Signal) — VALIDATED entry gate (flag only); 26-trade study: 0/17 winners MACD<Sig, 4/9 losers did
 *   ✅ Aroon (BigBeluga) > 0 — context only; validated NOT a discriminator, kept for visual trend read
 *   ✅ Volume Delta direction
 *   ✅ RVOL value (⚠️ no 5-bar peak history — declining check needs CSV)
 *   ❌ EMA8/EMA20 stack — not in data window
 *   ❌ %B above 0.5 — BB not in data window
 *   ❌ WRB prior 5 bars — not in data window
 *   ✅ Pocket Pivot — available (added to LORP layout May 2026)
 *   ❌ Weekly RSI/MACD direction — needs OHLCV calc
 *   ❌ Daily RSI Divergence — needs OHLCV calc
 *   ❌ HTF Weekly Pattern — needs OHLCV calc
 *
 * ── ADX BREAKOUT (Rob Booker ADX Breakout + Quality Volume Breakout) ──
 * COILING SCREEN — scanned from dedicated ADX Breakout layout page (6hvBVx9e)
 * Indicator hint: "Rob Booker - ADX Breakout DM Final"
 * TV Screener pre-filters ADX 15–18 · BBWP is the primary brief filter:
 *   ✅ BBWP ≤ 5  → ⚡ COILING section (bandwidth at multi-year low = impending move)
 *   ✅ BBWP ≥ 98 → ⚠️ EXTENDED section (bandwidth at multi-year high = caution)
 *   ✅ Basis (SMA20) — price vs SMA20 direction context (↑/↓)
 *   ✅ Booker Quality Up/Down — 🔔 BQ signal on latest bar
 *   ❌ ADX direction (rising vs prior bar) — verify on chart
 *   ❌ Breakout direction (close vs box) — verify on chart
 *
 * ── PULLBACK (long-only trend pullback) ──────────────────────────
 * Entry trigger: Pullback=1 OR Breakout=1 from ADX + EMA21 Trend Setup (Booker Method)
 * MA filtering handled upstream by TV Screener (PULLBACK SCREENER section)
 *   ✅ Pullback / Breakout signal — from indicator data window
 *   ✅ RVOL — available
 *   ✅ ATR% — available
 *   ✅ Volume Delta — available (reference)
 *   ✅ GP Zone — available (reference)
 */

const fs   = require('fs');
const path = require('path');
const os   = require('os');

// Editable brief reminders: edit reminders/sid.md / lorp.md. Each non-comment line = one reminder;
// prefix a line with # to turn just that one off. <!-- --> blocks are ignored.
function readReminders(name) {
  try {
    return fs.readFileSync(path.join(__dirname, '..', 'reminders', name + '.md'), 'utf8')
      .replace(/<!--[\s\S]*?-->/g, '')
      .split('\n').map(l => l.trim())
      .filter(l => l.length && !l.startsWith('#'));
  } catch { return []; }
}

// ── Per-ticker factor scores for the brief tables ─────────────────────────────
// SID: direction-aware. Shorts carry heavy DI/ADX gates — a fail there appends ⛔.
function sidScore(r) {
  const macd0  = (r.macd != null && r.macdSig != null) ? (r.macd - r.macdSig) : null;
  const spread = (r.diPlus != null && r.diMinus != null) ? (r.diPlus - r.diMinus) : null;
  const gatr   = r.gatrRatio;
  if (r.isLongPass) {
    const f = [ true,                                        // RSI oversold & rising = the long signal itself
                macd0 != null && macd0 >= 0,                 // MACD at/above signal
                gatr != null && gatr >= 1.0 && gatr < 2.0,   // Gap/ATR 1.0–2.0 = best long band (anchored definition, 23 Nov 2026)
                r.wrsi != null && r.wrsi <= 50 ];            // weekly RSI agrees
    return `${f.filter(Boolean).length}/4`;
  }
  const fDI = spread != null && spread < 20;                 // heavy
  const fADX = true;                                         // 21 Nov 2026: ADX 40–50 no longer adverse (corrected engine)
  const fGatr = gatr == null || gatr <= 3.0;                 // >3.0 = wide stop, tail-loss risk (anchored definition, 23 Nov 2026)
  // MACD0 level is NOT scored for shorts: an OB-bounce short is ~always above signal (99% in the
  // data), so the value doesn't discriminate. The MACD *turn* is the entry trigger; the real gate
  // is trend-strength (DI spread / ADX).
  const pass = [fDI, fADX, fGatr].filter(Boolean).length;
  return `${pass}/3${(!fDI || !fADX) ? ' ⛔' : ''}`;
}
// LORP score — REBUILT 13 Jul 2026 from an outcome test on 670 simulated LORP trades
// (38 tickers, 1.5-ATR trail) rather than inherited assumptions. Factors kept only if their
// edge SURVIVED outlier removal (drop-top-5) and had a consistent median:
//   Buy VD > 0            mean +1.22  median +0.52  drop5 +1.31  (p=0.070, robust)
//   Aroon > 0             mean +0.46  median +0.57  drop5 +1.07  (p=0.243, weak but consistent)
//   RVOL declining 5b     mean +1.00  median +0.15  drop5 +1.12  (p=0.045, the only significant one)
//     ^ NOT SCORED YET: the scan captures only current-bar RVOL (no 5-bar history).
//       Fix = plot a "RVOL Declining" boolean on the RVOL Pine indicator so the scan reads it.
// DROPPED (no discriminating power / negative):
//   MACD > Signal  — true at 80% of LC Buys (near-universal, can't discriminate). Its apparent
//                    negative edge was outlier-driven (p=0.066, collapsed on drop-top-5) — so it
//                    is neither harmful nor useful. Remains a precondition, not a scored factor.
//   MACD > 0       — true at 94% of LC Buys. Same story.
//   %B > 0.5       — true at ~100%. No variation.
//   BB expanding   — NEGATIVE (+0.05% expanding vs +0.93% contracting). Edge is in the coil, not
//                    the expansion. Do not add as a positive factor.
// Small edges on a simplified sim — triage aid, not a strong filter.
// LORP score — WITHDRAWN 13 Jul 2026. Every factor tested on 128 REAL adapter trades
// (5 tickers, TradingView List-of-Trades exports w/ real MFE/MAE) failed:
//   ADX 25-30 / ADX>=25 : aggregate lift +15.9pp was ONE TICKER (TGT 57.9%). AMD and CYRX
//                         were WORSE with ADX>=25. Unproven — check the adapter's own
//                         "Sortino ADX<25 / >=25" table rows per ticker instead.
//   Buy VD > 0          : +1.6pp = nothing. Flips day to day. Context only, not a score.
//   Aroon > 0           : +1.2pp = nothing — AND mis-specified: Aroon is a CONTRADICTION
//                         check (warn when it disagrees), never a point-earning factor.
//   RVOL declining      : REVERSED on real trades (-11.3pp).
// The real, verified finding is the EXIT, not entry filters: winners reach a median
// +11.7% MFE and keep only +4.65% (~40% capture); losers reach +2.9% before dying.
// A/B trailAtrMult and useBreakeven in the adapter — do not triage on the factors above.
// Rebuild this only after the full LORP watchlist trade lists are exported and tested.
function lorpScore(r) {
  return '—';   // no score: no factor has survived testing on real trades
}

// ── Persistent LORP Watchlist ─────────────────────────────────────
// Tracks LORP Buy VD tickers across brief runs so they stay visible
// through the pullback phase even after dropping out of TV Screener.
// Moved into the repo 29 Nov 2026 (was iCloud Working Files/Trading/MCP — Bitdefender Safe Files blocked writes there).
const LORP_WATCHLIST_PATH = path.join(__dirname, '..', 'data', 'lorp_watchlist.json');

function loadLorpWatchlist() {
  try {
    if (fs.existsSync(LORP_WATCHLIST_PATH))
      return JSON.parse(fs.readFileSync(LORP_WATCHLIST_PATH, 'utf8'));
  } catch (e) {
    process.stderr.write(`[watchlist] Load failed: ${e.message}\n`);
  }
  return {};
}

function saveLorpWatchlist(wl) {
  try {
    fs.writeFileSync(LORP_WATCHLIST_PATH, JSON.stringify(wl, null, 2), 'utf8');
    process.stderr.write(`[watchlist] Saved ${Object.keys(wl).length} entries\n`);
  } catch (e) {
    process.stderr.write(`[watchlist] Save failed: ${e.message}\n`);
  }
}

// Count weekdays Mon–Fri between two ISO date strings (proxy for trading bars).
// The day after fromDate is bar 1 — so countTradingDays(D, D) === 0.
function countTradingDays(fromDateStr, toDateStr) {
  const from = new Date(fromDateStr + 'T00:00:00');
  const to   = new Date(toDateStr   + 'T00:00:00');
  if (from >= to) return 0;
  let count = 0;
  const cur = new Date(from);
  cur.setDate(cur.getDate() + 1);
  while (cur <= to) {
    const d = cur.getDay();
    if (d !== 0 && d !== 6) count++;
    cur.setDate(cur.getDate() + 1);
  }
  return count;
}

// Strip exchange prefix: "NASDAQ:AAPL" → "AAPL"
function bareSym(sym) { return sym.includes(':') ? sym.split(':')[1] : sym; }

// ── Sector/Industry support tagging (David, 13 Sep 2026) ──────────────────
// Compares each ticker's own sector against live sector-ETF-vs-SPY rotation to tag
// every LORP/SID row Supported/Neutral/Unsupported for its signal direction. Two
// best-effort inputs, neither of which can ever crash the brief on failure:
//   1. sector-map.json (repo root) - manually-curated ticker -> sector/industry,
//      built from stockanalysis.com. Ticker missing here -> tag omitted ('n/a'),
//      never guessed. Add entries as new tickers show up.
//   2. brief-<date>-sectors.json (produced by morning-brief.sh's SECTOR ETF ROTATION
//      scan) - today's % change for SPY + the 11 SPDR sector ETFs over the same
//      lookback window, via the same tv symbol/ohlcv mechanism used everywhere else.
//      Missing/partial file -> tag omitted, brief still runs.
const normalizeSectorName = s => (s || '').toLowerCase().trim().replace(/\s+/g, ' ');
function loadJsonSafe(p) {
  try { return JSON.parse(fs.readFileSync(p, 'utf8')); } catch (_) { return null; }
}

// ── Sector/Industry support tagging — REBUILT 15 Sep 2026 ─────────────────
// Was a hand-maintained ticker->sector JSON map added 13 Sep 2026; David flagged
// that this can never keep up with 5000+ tickers. Replaced with an auto-populated
// cache: sector-map.json now holds whatever TradingView's public scanner API
// (scanner.tradingview.com/america/scan — no login/auth, same endpoint the free
// web screener uses) has already told us, and any ticker missing from it is
// fetched live (one batched request for the whole rules.json watchlist) and
// written back to the cache. Nothing to hand-edit; safe to delete the cache file
// entirely, it just refills on the next run. Network failure (offline, TV
// endpoint down/rate-limited) never crashes the brief — affected tickers simply
// show 'n/a', same as a cache miss always has.
//
// TradingView's own "sector" field uses its own ~20-bucket taxonomy (e.g.
// "Technology Services", "Producer Manufacturing"), not the 11 GICS/SPDR sectors
// the ETF-rotation scan (sectors.json) is keyed on. TV_SECTOR_TO_ETF below is the
// crosswalk between the two. It's a standard, documented mapping (not a
// per-ticker guess) — a few TV buckets genuinely straddle more than one GICS
// sector in reality (Retail Trade, {Commercial,Distribution,Industrial} Services)
// and are mapped to their single most common case, so treat Supported/Unsupported
// tags for tickers in those buckets as slightly less precise than the rest.
const TV_SECTOR_TO_ETF = {
  'commercial services': 'XLI',
  'communications': 'XLC',
  'consumer durables': 'XLY',
  'consumer non-durables': 'XLP',
  'consumer services': 'XLY',
  'distribution services': 'XLI',
  'electronic technology': 'XLK',
  'energy minerals': 'XLE',
  'finance': 'XLF',
  'health services': 'XLV',
  'health technology': 'XLV',
  'industrial services': 'XLI',
  'non-energy minerals': 'XLB',
  'process industries': 'XLB',
  'producer manufacturing': 'XLI',
  'retail trade': 'XLY',
  'technology services': 'XLK',
  'transportation': 'XLI',
  'utilities': 'XLU',
  'real estate': 'XLRE',
  // 'government' and 'miscellaneous' intentionally left unmapped — no sane ETF
  // equivalent; those tickers just show 'n/a'.
  // David (8 Oct 2026): GICS-style names, as used by the old hand-built map (TNK/PTEN
  // were "Energy" → ETF n/a). Kept as aliases so any such entry still resolves.
  'energy': 'XLE', 'healthcare': 'XLV', 'health care': 'XLV', 'technology': 'XLK',
  'information technology': 'XLK', 'consumer discretionary': 'XLY', 'consumer staples': 'XLP',
  'financials': 'XLF', 'financial services': 'XLF', 'industrials': 'XLI', 'materials': 'XLB',
  'basic materials': 'XLB', 'communication services': 'XLC',
};

// David (22 Sep 2026): caught XHR showing sector "Finance" / ETF XLF when it's
// actually a REIT (real estate). Root cause: TradingView's scanner buckets ALL
// REITs (and real-estate developers) under its broad "Finance" sector -- the
// finer-grained split lives in the "industry" field ("Real Estate Investment
// Trusts", "Real Estate Development"), which TV_SECTOR_TO_ETF never looked at.
// Affected every REIT in the cache (52 tickers on the 22 Sep audit: SPG, PLD,
// AMT, O, VICI, XHR, SKT, ... all mis-tagged Finance/XLF instead of Real
// Estate/XLRE). This override checks industry FIRST and reclassifies to Real
// Estate/XLRE regardless of what TV's coarse sector bucket says.
function isRealEstateIndustry(industry) {
  return /real estate/i.test(industry || '');
}
const SECTOR_MAP_PATH = path.join(__dirname, '..', 'sector-map.json');
const RULES_PATH       = path.join(__dirname, '..', 'rules.json');

function loadSectorCache() {
  const raw = loadJsonSafe(SECTOR_MAP_PATH) || {};
  const out = {};
  for (const [sym, info] of Object.entries(raw)) {
    if (sym.startsWith('_')) continue;
    // 8 Oct 2026: entries from the pre-15-Sep hand-built map have no 'fetched' date and no
    // 'etf' — drop them so they are re-fetched from the TradingView scanner like every other
    // ticker (they were never refreshed, leaving ETF/Sector Support n/a, e.g. TNK).
    if (info && typeof info === 'object' && !info.fetched && !info.etf) continue;
    out[sym] = info;
  }
  return out;
}

function saveSectorCache(map) {
  try {
    const withComment = {
      _comment: "AUTO-POPULATED CACHE — do not hand-edit. ticker -> {sector, industry, etf} " +
        "fetched from TradingView's public scanner API (scanner.tradingview.com/america/scan). " +
        "Any ticker missing here is fetched automatically on the next brief run. Safe to delete " +
        "this whole file; it rebuilds itself.",
      ...map,
    };
    fs.writeFileSync(SECTOR_MAP_PATH, JSON.stringify(withComment, null, 2), 'utf8');
  } catch (e) {
    process.stderr.write(`[sector] cache save failed: ${e.message}\n`);
  }
}

// Fetch sector/industry for whatever tickers aren't already cached, in ONE
// batched request. Best-effort only — any failure leaves those tickers as 'n/a'
// and never throws.
function fetchMissingSectors(tickers, cache) {
  const missing = [...new Set(tickers.map(bareSym))].filter(t => !cache[t]);
  if (!missing.length) return cache;
  try {
    // "filter: name in_range" (NOT "symbols.tickers") -- this whole pipeline only
    // ever carries BARE tickers (rules.json has no exchange prefix anywhere), and
    // the tickers-list form requires EXCHANGE:TICKER, silently returning zero
    // matches for bare input. The name filter matches on ticker text directly and
    // resolves the exchange for us as a side effect (unused here, but free).
    const body = JSON.stringify({
      filter: [{ left: 'name', operation: 'in_range', right: missing }],
      columns: ['name', 'sector', 'industry'],
    });
    const res = require('child_process').execFileSync('curl', [
      '-s', '--max-time', '20',
      '-X', 'POST', 'https://scanner.tradingview.com/america/scan',
      '-H', 'Content-Type: application/json',
      '-d', body,
    ], { encoding: 'utf8' });
    const parsed = JSON.parse(res);
    let found = 0;
    for (const row of (parsed.data || [])) {
      const [ticker, sector, industry] = row.d || [];
      if (!ticker) continue;
      // Industry override takes priority over TV's coarse sector bucket (see
      // isRealEstateIndustry comment above) -- REITs/real-estate developers get
      // reclassified to Real Estate/XLRE even though TV files them under Finance.
      let displaySector = sector || null;
      let etf = TV_SECTOR_TO_ETF[normalizeSectorName(sector)] || null;
      if (isRealEstateIndustry(industry)) { displaySector = 'Real Estate'; etf = 'XLRE'; }
      cache[ticker] = { sector: displaySector, industry: industry || null, etf, fetched: localDateStr() };
      found++;
    }
    process.stderr.write(`[sector] fetched ${found}/${missing.length} new ticker(s) from TradingView scanner\n`);
    saveSectorCache(cache);
  } catch (e) {
    process.stderr.write(`[sector] live fetch failed (${e.message}) — ${missing.length} ticker(s) will show 'n/a' this run\n`);
  }
  return cache;
}

// rules.json's watchlist is BARE tickers (no exchange prefix) -- no good for the
// scanner API, which needs EXCHANGE:TICKER. Just load the cache here; the actual
// fetch happens below once `brief`/`sidBrief` are loaded and we have real
// fully-qualified symbols from the scan results themselves.
let sectorMap = loadSectorCache();

// SECTOR_REL_THRESHOLD: how far a sector ETF must diverge from SPY (percentage
// points, over the scan's lookback window) before it counts as actually rotating
// rather than just noise. Starting value -- tune once this has run for a while.
const SECTOR_REL_THRESHOLD = 0.3;
// David (22 Sep 2026): "with the current market" a single day's 4-bar snapshot was
// too noisy -- a ticker could flip Supported/Unsupported day to day on nothing more
// than sector-ETF noise near the threshold. Now requires the SAME side of the
// threshold on the last 3 available sector-scan days (today + the 2 prior trading
// days it ran on) before tagging Supported/Unsupported; any disagreement across
// those 3 days -> Neutral. sectorEtfData keeps pointing at the latest single day
// (used nowhere else currently, kept for compatibility); sectorHistoryData is the
// most-recent-first array of up to 3 days actually used for tagging.
let sectorEtfData = null; // populated below once sectorsBriefFile is resolved (latest day only)
let sectorHistoryData = []; // most-recent-first, up to 3 parsed sectors JSON objects
const SECTOR_HISTORY_DAYS = 3;
function sectorRelPctFor(data, etf) {
  if (!data || !etf) return null;
  const etfPct = data.etfs ? data.etfs[etf] : null;
  const spyPct = data.spy_change_pct;
  if (etfPct == null || spyPct == null) return null;
  return etfPct - spyPct;
}
// 17 Nov 2026 — DAVID'S INTENDED RULE (the code had measured sector-vs-SPY relative strength
// since 22 Sep, which was never the intent): the trade is SUPPORTED when SPY and the ticker's
// sector ETF are BOTH moving in the trade direction over the 3 days to the entry (the latest
// sector scan: 4 daily bars = 3 days of change). Short: SPY down and sector down → Supported.
// Long: both up → Supported. Both moving against the trade → Unsupported. SPY and sector
// disagreeing, or either flat (within ±SECTOR_REL_THRESHOLD %) → Neutral.
// Uses the latest usable scan only (no multi-scan agreement — the 3-day window is the smoothing).
function moveDir(pct) { return pct == null ? null : pct > SECTOR_REL_THRESHOLD ? 1 : pct < -SECTOR_REL_THRESHOLD ? -1 : 0; }
function spyAlignedTag(etf, direction) {
  if (!etf || !direction || !sectorHistoryData.length) return null;
  const d = sectorHistoryData[0]; // latest usable scan (today's; empty if today's scan failed)
  const spy = moveDir(d.spy_change_pct), sec = moveDir(d.etfs ? d.etfs[etf] : null);
  if (spy == null || sec == null) return null;
  const want = direction === 'long' ? 1 : direction === 'short' ? -1 : 0;
  if (!want) return null;
  if (spy === want && sec === want) return 'Supported';
  if (spy === -want && sec === -want) return 'Unsupported';
  return 'Neutral';
}
// 14 Dec 2026 (David): Sector Support / name / ETF now follow the STB sector first (as sectorEtfOf does);
// the TradingView classification mis-filed e.g. BA as XLK, TTI as XLB, TGT as XLY. TV stays the fallback.
function sectorSupportTag(bareSymbol, direction) {
  const etf = sectorEtfOf(bareSymbol);
  if (!etf) return null;
  return spyAlignedTag(etf, direction);
}
function sectorTagDisplay(bareSymbol, direction) {
  const tag = sectorSupportTag(bareSymbol, direction);
  return tag === 'Supported' ? '🟢 Supported' : tag === 'Unsupported' ? '🔴 Unsupported' : tag === 'Neutral' ? '⚪ Neutral' : 'n/a';
}
// David (22 Sep 2026): the existing "Sector" column was actually the rotation
// verdict (Supported/Neutral/Unsupported), not the ticker's actual sector name —
// renamed that column to "Sector Support" and added this to show the real sector
// name TradingView returned (already cached in sector-map.json for the ETF
// lookup, just never surfaced in the table before).
function sectorNameDisplay(bareSymbol) {
  const s = stbInfo(bareSymbol); if (s && s.sector && s.sector !== 'n/a') return s.sector;
  const info = sectorMap[bareSymbol];
  return (info && info.sector) ? info.sector : 'n/a';
}
// David (22 Sep 2026): show which SPDR ETF the Sector Support verdict is actually
// being derived from (e.g. Health Technology -> XLV), next to the sector name.
function sectorEtfCodeDisplay(bareSymbol) {
  const e = sectorEtfOf(bareSymbol); if (e) return e;
  const info = sectorMap[bareSymbol];
  return (info && info.etf) ? info.etf : 'n/a';
}

// ── Industry rotation state (5 Dec 2026, David) — replaces the 3-day Sector Support ──
// industry ETF / SPY ratio vs its 50-day average + 20-bar change → Leading / Weakening / Lagging / Improving,
// from scripts/industry-rs.py (brief-DATE-industry-rs.json). Industry ETF from industry-etf-map.json via the cached
// TradingView industry, else the SPDR sector ETF. Evidence (trading-indicators analysis/sid-industry-rotation,
// RESULTS_WIDE.md, 8,393 SID trades): longs in groups ABOVE their relative 50-day (Leading/Weakening) 68-69% WR vs
// Lagging 58%, 38% vs ~25% stopped; shorts no reliable effect; the old 3-day Support was backwards for longs.
let INDUSTRY_ETF_MAP = {};
try { INDUSTRY_ETF_MAP = JSON.parse(fs.readFileSync(path.join(__dirname, '..', 'industry-etf-map.json'), 'utf8')); } catch (_) {}
// 6 Dec 2026 (David): STB sector / industry definitions take priority (scripts/stb-sectors.py → data/stb-sector-map.json,
// mapped to ETFs by stb-industry-etf-map.json). TradingView classification is the fallback when STB has no entry.
let STB_SECTORS = {}, STB_ETF = { industries: {}, sectors: {} };
try { STB_SECTORS = JSON.parse(fs.readFileSync(path.join(__dirname, '..', 'data', 'stb-sector-map.json'), 'utf8')); } catch (_) {}
try { STB_ETF = JSON.parse(fs.readFileSync(path.join(__dirname, '..', 'stb-industry-etf-map.json'), 'utf8')); } catch (_) {}
function stbInfo(bareSymbol) {
  const e = STB_SECTORS[bareSymbol];
  if (!e || (!e.sector && !e.industry)) return null;
  const secEtf = (e.sector && STB_ETF.sectors[e.sector]) || null;
  const indEtf = (e.industry && STB_ETF.industries[e.industry]) || null;
  return { sector: e.sector || 'n/a', industry: e.industry || 'n/a', secEtf, indEtf };
}
// Sector 5D column (6 Dec 2026, David): the sector ETF's status from the cloud sector rotation report
// (sector_rotation_<date>.json in ~/Downloads/Briefs). Display only — 5-day rotation showed no reliable SID effect.
let SECTOR_ROT = null;
try {
  const d = path.join(os.homedir(), 'Downloads', 'Briefs');
  const f = fs.readdirSync(d).filter(x => /^sector_rotation_\d{4}-\d{2}-\d{2}\.json$/.test(x)).sort().pop();
  if (f) { const j = JSON.parse(fs.readFileSync(path.join(d, f), 'utf8')); SECTOR_ROT = { date: j.date, by: Object.fromEntries((j.groups || []).map(g => [g.ticker, g])) }; }
} catch (_) {}
const ROT_SHORT = { 'STRONG INFLOW': 'Strong inflow', 'NEW INFLOW': 'New inflow', 'FADING': 'Fading', 'PERSISTENT OUTFLOW': 'Outflow', 'NEUTRAL/MIXED': 'Mixed' };
function sectorEtfOf(bareSymbol) {
  const s = stbInfo(bareSymbol); if (s && s.secEtf) return s.secEtf;
  const info = sectorMap[bareSymbol]; return info && info.etf && info.etf !== 'n/a' ? info.etf : null;
}
function sector5dCell(bareSymbol) {
  if (!SECTOR_ROT) return 'n/a';
  const etf = sectorEtfOf(bareSymbol); const g = etf && SECTOR_ROT.by[etf];
  if (!g) return 'n/a';
  const rs = typeof g.rs5 === 'number' ? ` (RS ${g.rs5 >= 0 ? '+' : ''}${g.rs5.toFixed(1)})` : '';
  return `${etf} ${ROT_SHORT[g.status] || g.status}${rs}`;
}
function sectorIndustryText(bareSymbol) {
  const s = stbInfo(bareSymbol); return s ? `${s.sector} / ${s.industry}` : null;
}
let INDUSTRY_RS = null;   // { asof, states: { ETF: { state, ... } } }
function loadIndustryRS(dir) {
  try {
    const files = fs.readdirSync(dir).filter(f => /^brief-\d{4}-\d{2}-\d{2}-industry-rs\.json$/.test(f)).sort().reverse();
    for (const f of files.slice(0, 4)) {
      const d = JSON.parse(fs.readFileSync(path.join(dir, f), 'utf8'));
      if (d && d.states && Object.keys(d.states).length) return d;
    }
  } catch (_) {}
  return null;
}
function industryStateOf(bareSymbol) {
  if (!INDUSTRY_RS) return null;
  const sb = stbInfo(bareSymbol);
  if (sb && (sb.indEtf || sb.secEtf)) {
    const etf = sb.indEtf || sb.secEtf, st = INDUSTRY_RS.states[etf];
    if (st) return { etf, state: st.state, level: sb.indEtf ? 'industry' : 'sector' };
  }
  const info = sectorMap[bareSymbol];
  if (!info) return null;
  const ind = info.industry && INDUSTRY_ETF_MAP[info.industry];
  const etf = ind || info.etf;
  const st = etf && INDUSTRY_RS.states[etf];
  return st ? { etf, state: st.state, level: ind ? 'industry' : 'sector' } : null;
}
const IND_ARROW = { Leading: '↑', Weakening: '↘', Lagging: '↓', Improving: '↗' };
// Long-side rating only (validated); shorts are context.
function industryRating(st, direction) {
  if (!st || direction !== 'long') return null;
  return st.state === 'Leading' || st.state === 'Weakening' ? 'Supported' : st.state === 'Lagging' ? 'Unsupported' : 'Neutral';
}
function industryCell(bareSymbol, direction) {
  const st = industryStateOf(bareSymbol);
  if (!st) return 'n/a';
  const r = industryRating(st, direction);
  const mark = r === 'Supported' ? '✓ ' : r === 'Unsupported' ? '⚠️ ' : '';
  return `${mark}${st.state} ${IND_ARROW[st.state]} (${st.etf})`;
}

// David (17 Sep 2026): ~30% of a typical brief's tickers (15/51 on 16 Sep, 13/40 on
// 17 Sep) were closed-end funds/trusts/ETFs, not real operating-company equities --
// TradingView's scanner tags these sector 'Miscellaneous' (which is exactly why they
// showed Sector 'n/a': no SPDR ETF maps to 'Miscellaneous', see TV_SECTOR_TO_ETF above).
// LORP/SID aren't built to trade funds (no earnings cycle, index-tracking price action),
// so exclude them at the candidate-list level rather than just at sector-tag display --
// covers every downstream table (Screener/Watch List/Fired-entry/Long/Short) from one
// place. Cache miss (ticker not yet fetched) defaults to NOT excluded -- same
// fail-open behaviour as the existing 'n/a' sector-tag fallback.
function isFundOrTrust(sym) {
  const info = sectorMap[bareSym(sym)];
  return !!(info && info.sector === 'Miscellaneous');
}

// ── Flags ────────────────────────────────────────────────────────
// --debug : dump all raw study names + value keys for first symbol, then exit
// --keys  : alias for --debug
const DEBUG = process.argv.includes('--debug') || process.argv.includes('--keys');

// ── Load brief files ─────────────────────────────────────────────
// First non-flag arg = LORP JSON, second = SID JSON
const briefsDir = path.join(process.env.HOME, '.tradingview-mcp', 'briefs');
const nonFlagArgs = process.argv.slice(2).filter(a => !a.startsWith('--'));
let briefFile    = nonFlagArgs[0];
let sidBriefFile = nonFlagArgs[1];

// Local-date string (YYYY-MM-DD) — brief files are named with local date by
// morning-brief.sh (date +%Y-%m-%d). Using toISOString() here would give the UTC
// date, which in the morning (AEST) is still the previous day → reads stale files.
function localDateStr(dt = new Date()) {
  const y = dt.getFullYear();
  const m = String(dt.getMonth() + 1).padStart(2, '0');
  const d = String(dt.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

if (!briefFile) {
  const today = localDateStr();
  briefFile = path.join(briefsDir, `brief-${today}-lorp.json`);
  if (!fs.existsSync(briefFile)) {
    // Fallback to legacy single-file format
    briefFile = path.join(briefsDir, `brief-${today}.json`);
  }
  if (!fs.existsSync(briefFile)) {
    const yesterday = localDateStr(new Date(Date.now() - 86400000));
    const yFile = path.join(briefsDir, `brief-${yesterday}-lorp.json`);
    if (fs.existsSync(yFile)) {
      briefFile = yFile;
      console.log(`(No brief for today — using ${yesterday})\n`);
    } else {
      console.error(`No brief found. Run: bash scripts/morning-brief.sh`);
      process.exit(1);
    }
  }
}

// Auto-find SID brief if not specified
if (!sidBriefFile) {
  const dateMatch = briefFile.match(/brief-(\d{4}-\d{2}-\d{2})/);
  if (dateMatch) {
    const candidate = path.join(briefsDir, `brief-${dateMatch[1]}-sid.json`);
    if (fs.existsSync(candidate)) sidBriefFile = candidate;
  }
}

// Auto-find REGIME brief if not specified
let regimeBriefFile = nonFlagArgs[2];
if (!regimeBriefFile) {
  const dateMatch = briefFile.match(/brief-(\d{4}-\d{2}-\d{2})/);
  if (dateMatch) {
    const candidate = path.join(briefsDir, `brief-${dateMatch[1]}-regime.json`);
    if (fs.existsSync(candidate)) regimeBriefFile = candidate;
  }
}

// Auto-find PULLBACK brief if not specified
let pullbackBriefFile = nonFlagArgs[3];
if (!pullbackBriefFile) {
  const dateMatch = briefFile.match(/brief-(\d{4}-\d{2}-\d{2})/);
  if (dateMatch) {
    const candidate = path.join(briefsDir, `brief-${dateMatch[1]}-pullback.json`);
    if (fs.existsSync(candidate)) pullbackBriefFile = candidate;
  }
}

// Auto-find ADX BREAKOUT brief if not specified
let adxBriefFile = nonFlagArgs[4];
if (!adxBriefFile) {
  const dateMatch = briefFile.match(/brief-(\d{4}-\d{2}-\d{2})/);
  if (dateMatch) {
    const candidate = path.join(briefsDir, `brief-${dateMatch[1]}-adx.json`);
    if (fs.existsSync(candidate)) adxBriefFile = candidate;
  }
}

// Sector ETF rotation file (David, 13 Sep 2026 sector/industry support feature) —
// produced by morning-brief.sh's SECTOR ETF ROTATION scan. Slot 5, after the two
// retired-but-still-parsed pullback/adx slots, so old invocations without it just
// keep working (sectorEtfData stays null -> tags show 'n/a', nothing else changes).
let sectorsBriefFile = nonFlagArgs[5];
if (!sectorsBriefFile) {
  const dateMatch = briefFile.match(/brief-(\d{4}-\d{2}-\d{2})/);
  if (dateMatch) {
    const candidate = path.join(briefsDir, `brief-${dateMatch[1]}-sectors.json`);
    if (fs.existsSync(candidate)) sectorsBriefFile = candidate;
  }
}
if (sectorsBriefFile && fs.existsSync(sectorsBriefFile)) {
  sectorEtfData = loadJsonSafe(sectorsBriefFile);
  if (!sectorEtfData) process.stderr.write(`[sector] failed to parse ${sectorsBriefFile} — sector tags will show 'n/a'\n`);

  // Build the 3-day history (today + up to 2 prior trading days it ran on) that
  // sectorSupportTag requires for consistency (David, 22 Sep 2026). Walks the
  // briefs dir for every past brief-YYYY-MM-DD-sectors.json, keeps the ones on or
  // before today's date, and takes the most recent 3.
  try {
    const sectorsDir = path.dirname(sectorsBriefFile);
    const todayBase = path.basename(sectorsBriefFile);
    const allSectorFiles = fs.readdirSync(sectorsDir)
      .filter(f => /^brief-\d{4}-\d{2}-\d{2}-sectors\.json$/.test(f))
      .sort(); // filenames embed ISO dates -> lexicographic sort is chronological
    const cutoffIdx = allSectorFiles.indexOf(todayBase);
    const upToToday = cutoffIdx >= 0 ? allSectorFiles.slice(0, cutoffIdx + 1) : allSectorFiles;
    // 13 Nov 2026: skip failed scans (no SPY change or no ETF values, e.g. 12 Nov 2026
    // wrote an empty file) so one bad morning doesn't blank Sector Support for 3 days.
    const usable = d => d && d.spy_change_pct != null && d.etfs && Object.keys(d.etfs).length > 0;
    sectorHistoryData = upToToday.map(f => loadJsonSafe(path.join(sectorsDir, f))).filter(usable)
      .slice(-SECTOR_HISTORY_DAYS).reverse(); // most-recent-first, last 3 usable scans
    if (!usable(loadJsonSafe(sectorsBriefFile))) sectorHistoryData = []; // today's own scan failed → n/a, never stale-only
    if (!sectorHistoryData.length) {
      process.stderr.write(`[sector] today's sector scan unusable — Sector Support will show 'n/a'\n`);
    }
  } catch (e) {
    process.stderr.write(`[sector] failed to build ${SECTOR_HISTORY_DAYS}-day history (${e.message}) — Sector Support will show 'n/a'\n`);
  }
} else {
  process.stderr.write(`[sector] no sectors file found for today — sector tags will show 'n/a'\n`);
}

// Safe JSON loader — extracts the FIRST complete JSON object from the file.
// Handles the case where a double-run writes two concatenated JSON objects.
function loadFirstJSON(filePath) {
  const raw = fs.readFileSync(filePath, 'utf8').replace(/^[^{]*/, '');
  try {
    return JSON.parse(raw);
  } catch(e) {
    // Find the end of the first JSON object by counting braces
    let depth = 0, i = 0, inStr = false, escape = false;
    for (; i < raw.length; i++) {
      const c = raw[i];
      if (escape)         { escape = false; continue; }
      if (c === '\\')     { escape = true;  continue; }
      if (c === '"')      { inStr = !inStr; continue; }
      if (inStr)          { continue; }
      if (c === '{')      { depth++; }
      else if (c === '}') { depth--; if (depth === 0) { i++; break; } }
    }
    process.stderr.write(`[warn] Brief file appears corrupted (double-run?) — extracting first JSON object (${i} chars)\n`);
    return JSON.parse(raw.slice(0, i));
  }
}
const brief = loadFirstJSON(briefFile);

// Load SID brief if available
let sidBrief = null;
if (sidBriefFile && fs.existsSync(sidBriefFile)) {
  try {
    sidBrief = loadFirstJSON(sidBriefFile);
  } catch(e) {
    process.stderr.write(`[warn] Could not load SID brief: ${e.message}\n`);
  }
}


// ── MACD cross quality (David, 24 Sep 2026) ────────────────────────────────────
// Study: 6,673 MACD/signal crosses, 44 journal tickers, 2018–2026
// (analysis/macd-cross-quality/RESULTS.md). Separation at the cross bar predicts
// whether the cross holds: >=0.22x normal halves 3-bar reversals (20% -> ~10%).
// Verdict is direction-aware, same Supported/Neutral/Unsupported language as Sector:
//   Unsupported = MACD is on the wrong side of its signal line for this trade
//   Supported   = right side AND separation >= 0.22x (cross-bar value from MACD Sep
//                 v1.3 when on the chart; otherwise today's separation from v1.2)
//   Neutral     = right side but separation still < 0.22x (weak / unconfirmed cross)
const MACD_CROSS_OK = 0.22;
function macdSepIndex(scan) {
  const m = new Map();
  for (const s of ((scan && scan.symbols_scanned) || [])) {
    const st = (s.indicators?.studies || []).find(x => x.name.toLowerCase().includes('macd separation'));
    if (st) m.set(s.symbol, st.values || {});
  }
  return m;
}
function macdCrossTag(v, direction) {
  if (!v || !direction) return null;
  const n = k => { const x = v[k]; if (x == null || x === '∅') return null; const f = parseFloat(String(x).replace('−', '-').replace(/[^0-9.\-]/g, '')); return isNaN(f) ? null : f; };
  const raw = n('Raw MACD-Signal Distance');
  if (raw == null) return null;
  const want = direction === 'long' ? 1 : -1;
  if (Math.sign(raw) !== want) return 'Unsupported';
  const crossSep = n('Cross Bar Separation');   // v1.3 only
  const nowSep   = n('MACD Separation');
  const sep = crossSep != null ? Math.max(crossSep, nowSep ?? 0) : nowSep;
  if (sep == null) return null;
  return sep >= MACD_CROSS_OK ? 'Supported' : 'Neutral';
}
function macdCrossDisplay(map, sym, direction) {
  const t = macdCrossTag(map.get(sym), direction);
  return t === 'Supported' ? '🟢 Supported' : t === 'Unsupported' ? '🔴 Unsupported' : t === 'Neutral' ? '⚪ Neutral' : 'n/a';
}
const macdSepLorp = macdSepIndex(brief);
const macdSepSid  = macdSepIndex(sidBrief);

// Populate the sector cache for today's actual universe -- the fully-qualified
// EXCHANGE:TICKER symbols living in the scan results themselves (rules.json's
// watchlist has no exchange prefix, so it can't be used for this lookup).
{
  const todaysSymbols = [];
  for (const s of (brief.symbols_scanned || [])) if (s && s.symbol) todaysSymbols.push(s.symbol);
  for (const s of ((sidBrief && sidBrief.symbols_scanned) || [])) if (s && s.symbol) todaysSymbols.push(s.symbol);
  if (todaysSymbols.length) sectorMap = fetchMissingSectors(todaysSymbols, sectorMap);
  INDUSTRY_RS = loadIndustryRS(briefsDir);
  if (!INDUSTRY_RS) process.stderr.write('[industry-rs] no industry rotation file in the last 4 briefs — Industry column n/a\n');
}

// SPY Regime Gate removed 28 Aug 2026 (David) — "still not correct, reading the same
// as yesterday, & I always check first anyway." Never got the field mapping reliably
// right across two attempts (EMA21 Trend Setup, then Regime Filter [BigBeluga]); not
// worth further debugging time. Full deletion, not wrapped — this one never worked.

// Load previous brief for ADX slope (↑/↓ direction arrow in ADX Breakout section)
// Looks back up to 7 calendar days for the most recent prior main brief file.
const prevAdxMap    = {};
// 30 Nov 2026 (David): ADX ~3 trading days before the signal bar, for the short "✓ ADX falling" tick.
const adxSlopeMap   = new Map();
const prevDiPlusMap  = {};
const prevDiMinusMap = {};
const prevSigMap     = {};   // ticker -> Set of signal markers fired in the most recent prior brief (freshness de-dup)
{
  const dateMatch = briefFile.match(/brief-(\d{4}-\d{2}-\d{2})/);
  if (dateMatch) {
    const currentDate = new Date(dateMatch[1] + 'T12:00:00Z');
    for (let i = 1; i <= 7; i++) {
      const priorDate = new Date(currentDate);
      priorDate.setUTCDate(priorDate.getUTCDate() - i);
      const priorDateStr = priorDate.toISOString().split('T')[0];
      const priorFile = path.join(briefsDir, `brief-${priorDateStr}-lorp.json`);
      if (fs.existsSync(priorFile)) {
        try {
          const priorBrief = loadFirstJSON(priorFile);
          (priorBrief.symbols_scanned || []).forEach(s => {
            if (s.error) return;
            const sts = s.indicators?.studies || [];
            const adxSt2    = getStudy(sts, 'ADX and DI', 'Average Directional Index', 'ADX');
            const adxPrev   = parseNum(getVal(adxSt2?.values, 'ADX'));
            const diPlusPrev  = parseNum(getVal(adxSt2?.values, 'DI+'));
            const diMinusPrev = parseNum(getVal(adxSt2?.values, 'DI-'));
            if (adxPrev    != null) prevAdxMap[s.symbol]    = adxPrev;
            if (diPlusPrev  != null) prevDiPlusMap[s.symbol]  = diPlusPrev;
            if (diMinusPrev != null) prevDiMinusMap[s.symbol] = diMinusPrev;
            // Signal-marker set for prior-brief freshness de-dup (display-layer only).
            const lcV  = getStudy(sts, 'Lorentzian Classification Premium', 'Lorentzian', 'LC Premium')?.values || {};
            const ppV  = getStudy(sts, 'Pocket Pivot')?.values || {};
            const capV = getStudy(sts, 'CAP Tools Supplement', 'CAP Tools')?.values || {};
            const arV  = getStudy(sts, 'Aroon')?.values || {};
            const _has = (o,k) => Object.prototype.hasOwnProperty.call(o,k);
            const _pos = (o,k) => { const x = parseNum(o[k]); return x != null && x > 0; };
            const _fired = new Set();
            if (_has(lcV,'Buy')  && _pos(lcV,'Buy'))   _fired.add('LC');
            if (_has(lcV,'Sell') && _pos(lcV,'Sell'))  _fired.add('LCs');
            if (_has(arV,'Long'))           _fired.add('A_L');
            if (_has(arV,'Short'))          _fired.add('A_S');
            if (_pos(arV,'Long (Chart)'))   _fired.add('AC_L');
            if (_pos(arV,'Short (Chart)'))  _fired.add('AC_S');
            if (_pos(ppV,'Pocket Pivot'))   _fired.add('PP');
            if (_pos(capV,'Climax Demand')) _fired.add('CD');
            if (_pos(capV,'Strong Demand')) _fired.add('SD');
            if (_pos(capV,'Climax Supply')) _fired.add('CS');
            if (_pos(capV,'Strong Supply')) _fired.add('SS');
            if (_fired.size) prevSigMap[s.symbol] = _fired;
          });
          process.stderr.write(`[adx-slope] Prior ADX/DI loaded from ${priorDateStr} (${Object.keys(prevAdxMap).length} symbols)\n`);
        } catch(e) {
          process.stderr.write(`[adx-slope] Could not load prior brief ${priorDateStr}: ${e.message}\n`);
        }
        break;
      }
    }
    if (Object.keys(prevAdxMap).length === 0) {
      process.stderr.write(`[adx-slope] No prior brief found — ADX direction unavailable\n`);
    }
  }
}

// ── Approach B (Jul 2026): multi-brief history for LORP classification ──
//   LC Premium is closed (can't add a Pine barssince plot), so we read its exported reversion
//   chars from the last few SAVED scans. Reversion-Down chars are numeric indices '15' (Standard)
//   and '16' (Strong) — the named 'Chars' key only holds the LAST char, so read by index.
//   Pullback = reversion-Down within last 4 briefs. Breakout needs ADX & D+ rising over 2 bars
//   -> compare today vs the 2nd prior brief found.
const revDownRecentMap = {};
const adx2BackMap = {}, diPlus2BackMap = {};
{
  const dm = briefFile.match(/brief-(\d{4}-\d{2}-\d{2})/);
  if (dm) {
    const cur = new Date(dm[1] + 'T12:00:00Z');
    let found = 0;
    for (let i = 1; i <= 10 && found < 4; i++) {
      const pd = new Date(cur); pd.setUTCDate(pd.getUTCDate() - i);
      const pf = path.join(briefsDir, `brief-${pd.toISOString().split('T')[0]}-lorp.json`);
      if (!fs.existsSync(pf)) continue;
      let pb; try { pb = loadFirstJSON(pf); } catch { continue; }
      found++;
      (pb.symbols_scanned || []).forEach(s => {
        if (s.error) return;
        const sts = s.indicators?.studies || [];
        const lcv = getStudy(sts, 'Lorentzian Classification Premium', 'ML: Lorentzian', 'Lorentzian')?.values || {};
        const dReg = parseNum(lcv['15']), dStr = parseNum(lcv['16']);
        if ((dReg != null && Math.abs(dReg) > 0) || (dStr != null && Math.abs(dStr) > 0)) revDownRecentMap[s.symbol] = true;
        if (found === 2) {
          const av = getStudy(sts, 'ADX and DI', 'Average Directional Index', 'ADX')?.values || {};
          const a = parseNum(getVal(av, 'ADX')), dp = parseNum(getVal(av, 'DI+', '+DI'));
          if (a  != null) adx2BackMap[s.symbol]    = a;
          if (dp != null) diPlus2BackMap[s.symbol] = dp;
        }
      });
    }
    process.stderr.write(`[lorp-class] history: ${found} briefs | revDown ${Object.keys(revDownRecentMap).length} | adx2back ${Object.keys(adx2BackMap).length}\n`);
  }
}

// ── 19 Oct 2026: CAP Tools Strong Demand in the last ~10 saved LORP briefs ──
//   sdAgoMap[sym] = how many briefs back Strong Demand last fired (1 = previous brief).
//   Backtest (612 trades, analysis/lorp-donchian): SD within 10 bars before the LC Buy
//   averaged +0.94% vs +0.01% without; live 24 vs 17 trades +0.45% vs -0.12%. CONTEXT ONLY.
const sdAgoMap = {};
{
  const dm = briefFile.match(/brief-(\d{4}-\d{2}-\d{2})/);
  if (dm) {
    const cur = new Date(dm[1] + 'T12:00:00Z');
    let found = 0;
    for (let i = 1; i <= 16 && found < 10; i++) {
      const pd = new Date(cur); pd.setUTCDate(pd.getUTCDate() - i);
      const pf = path.join(briefsDir, `brief-${pd.toISOString().split('T')[0]}-lorp.json`);
      if (!fs.existsSync(pf)) continue;
      let pb; try { pb = loadFirstJSON(pf); } catch { continue; }
      found++;
      (pb.symbols_scanned || []).forEach(s => {
        if (s.error || sdAgoMap[s.symbol] != null) return;
        const cv = getStudy(s.indicators?.studies || [], 'CAP Tools Supplement')?.values || {};
        const sd = parseNum(getVal(cv, 'Strong Demand'));
        if (sd != null && sd > 0) sdAgoMap[s.symbol] = found;
      });
    }
  }
}

// ── 20 Oct 2026: price-structure label — aligned with LORP adapter v2.31 ──
//   Swing points = confirmed 2-bar pivots. A PB is a confirmed higher high followed by a
//   confirmed higher low whose pivot is no more than 7 completed bars old. Otherwise TREND
//   means close is higher than 7 bars ago. All remaining rows are OTHER. The same HH -> HL
//   structure is retained as HIST20 context while the higher-low pivot is <=20 bars old.
//   This is descriptive context only and never filters an entry. LORP's native signal label
//   remains separately visible in Type.
function lorpDip(bars) {
  if (!Array.isArray(bars) || bars.length < 30) return null;
  const H = bars.map(b => b[2]), L = bars.map(b => b[3]), C = bars.map(b => b[4]);
  const n = bars.length, SW = 2, X = 7, LONG = 20;
  let previousPH = null, previousPL = null;
  let lastHHBar = null, lastHLBar = null;
  for (let k = SW; k < n - SW; k++) {
    let ph = true, pl = true;
    for (let j = k - SW; j <= k + SW; j++) { if (j === k) continue; if (!(H[k] > H[j])) ph = false; if (!(L[k] < L[j])) pl = false; }
    if (ph) {
      if (previousPH != null && H[k] > previousPH) lastHHBar = k;
      previousPH = H[k];
    }
    if (pl) {
      if (previousPL != null && L[k] > previousPL) lastHLBar = k;
      previousPL = L[k];
    }
  }
  const i = n - 1;
  const activeHHHL = lastHHBar != null && lastHLBar != null && lastHLBar > lastHHBar;
  const hlAge = lastHLBar != null ? i - lastHLBar : null;
  const pb = activeHHHL && hlAge <= X;
  const trend = !pb && C[i] > C[i - X];
  const hist20 = activeHHHL && hlAge <= LONG && !pb;
  const cls = pb ? 'PB' : trend ? 'TREND' : 'OTHER';
  return { cls: cls + (hist20 ? ' · HIST20' : ''), lastClose: C[i] };
}

// Load section assignments from rules.json
const rulesPath = path.join(__dirname, '../rules.json');
const rules = fs.existsSync(rulesPath) ? JSON.parse(fs.readFileSync(rulesPath, 'utf8')) : {};
const etfUniverse = new Set(rules.etf_universe || []);
const watchlistSections = rules.watchlist_sections || {};

// Tickers to permanently exclude from all brief output (e.g. delisted, wrong exchange, data unavailable)
// EQR: resolves to ASX_DLY:EQR (EQ Resources Ltd, Australia) instead of NYSE:EQR — exclude until
// the watchlist entry is updated to use the full NASDAQ:EQR or NYSE:EQR prefix.
const EXCLUDED_TICKERS = new Set(['TPH', 'EQR', 'ASX_DLY:EQR']);
// SID-ONLY exclusion: leveraged & inverse ETFs are net-negative for SID's
// mean-reversion entry (daily-rebalanced products fight a dip-buy; bootstrapped
// June 2026 — leveraged bucket PF 0.96, net neg). Scoped to SID only; these may
// still be valid for LORP/trend strategies, so NOT added to EXCLUDED_TICKERS.
const SID_LEVERAGED_EXCLUDE = new Set([
  'SOXL', 'SQQQ', 'TNA', 'SH', 'CRSH',                                  // BTW leveraged/inverse
  'TQQQ', 'UPRO', 'SSO', 'QLD', 'BULZ', 'AAPU', 'AMZU', 'AVGX', 'ORCX'  // SID SCREENER leveraged
]);
// Build reverse map: ticker → section name
const tickerSection = {};
for (const [section, tickers] of Object.entries(watchlistSections)) {
  for (const ticker of tickers) {
    if (!tickerSection[ticker]) tickerSection[ticker] = section;
  }
}
// Section sets — one per TV watchlist section
const lorpScreenerSet  = new Set(watchlistSections['LORP SCREENER']        || []);
const lorpContextOnlySet = new Set([...(watchlistSections['PRE MARKET CHECKLIST'] || []), ...(watchlistSections['SECTOR ETFS'] || [])]);
const lorpBriefSet     = new Set(watchlistSections['LORP BRIEF']            || []);
const sidScreenerSet   = new Set(watchlistSections['SID SCREENER']          || []);
const sidBriefSet      = new Set(watchlistSections['SID BRIEF']             || []);
const btwSet           = new Set(watchlistSections['BTW']                   || []);
const adxScreenerSet   = new Set(watchlistSections['ADX BREAKOUT SCREENER'] || []);
const adxBriefSet      = new Set(watchlistSections['ADX BREAKOUT BRIEF']    || []);
const pullbackBriefSet    = new Set(watchlistSections['PULLBACK BRIEF']        || []);
const pullbackScreenerSet = new Set(watchlistSections['PULLBACK SCREENER']     || []);
// Combined universes
const sidUniverseSet   = new Set([...sidScreenerSet, ...sidBriefSet, ...btwSet]);
// ADX coiling candidates come only from SCREENER — BRIEF is the output destination, not a second input.
// Scanning BRIEF would cause it to grow each run (coiling candidates pushed back → scanned again next day).
const adxUniverseSet   = new Set([...adxScreenerSet]);

// ── 23 Nov 2026 (David): $10-$300 range for SID and LORP candidates ──────────────
// Screeners only filter price when a ticker is ADDED to a watchlist section; tickers that later fall
// outside $10-$300 stay in the section and were still being scanned (e.g. COTY $3.95 in SID SCREENER).
// Context-only sections (PRE MARKET CHECKLIST, SECTOR ETFS) are exempt. Missing price = kept.
const MIN_PRICE = 10;
const MAX_PRICE = 300;
const outsidePriceRange = new Map();   // bare ticker -> last price
function passesPriceRange(s) {
  if (!s || s.error) return true;
  const px = s.quote?.last;
  const bare = String(s.symbol || '').includes(':') ? String(s.symbol).split(':')[1] : String(s.symbol || '');
  if (px == null || !isFinite(px)) return true;
  if (lorpContextOnlySet.has(bare) || lorpContextOnlySet.has(s.symbol)) return true;
  if (px >= MIN_PRICE && px <= MAX_PRICE) return true;
  outsidePriceRange.set(bare.toUpperCase(), px);
  return false;
}
// Indexes are not tradeable candidates (29 Nov 2026: SPX scanned as SP_DLY:SPX and reached the candidate tracker).
const INDEX_FEED = /^(SP|SP_DLY|TVC|DJ|DJ_DLY|CBOE|CBOE_DLY|INDEX|NASDAQ_DLY|NYSE_DLY|RUSSELL|CBOT|CME|ECONOMICS)$/;
const INDEX_TICKERS = new Set(['SPX', 'NDX', 'DJI', 'VIX', 'RUT', 'COMP', 'IXIC', 'RUSSELL', 'SPXEW', 'OEX', 'NYA']);
const indexesDropped = new Set();
function notIndex(s, keepContext = false) {
  if (!s) return true;
  const resolved = String(s.state?.symbol || s.symbol || '');
  const ex = resolved.includes(':') ? resolved.split(':')[0].toUpperCase() : '';
  const bare = (resolved.includes(':') ? resolved.split(':')[1] : resolved).toUpperCase();
  const listed = String(s.symbol || ''), listedBare = listed.includes(':') ? listed.split(':')[1] : listed;
  if (keepContext && (lorpContextOnlySet.has(listedBare) || lorpContextOnlySet.has(listed))) return true;   // LORP context rows (PRE MARKET CHECKLIST etc.) keep their indexes/futures; never SID candidates
  if (INDEX_FEED.test(ex) || INDEX_TICKERS.has(bare) || bare.includes('!')) { indexesDropped.add(bare); return false; }
  return true;
}
function priceRangeNote() {
  if (indexesDropped.size) console.log(`\n> 📉 Indexes are not candidates — dropped: ${[...indexesDropped].join(', ')} (remove from the SID watchlist sections to stop alerts)`);
  if (!outsidePriceRange.size) return;
  const list = [...outsidePriceRange.entries()].sort((a, b) => a[1] - b[1]).map(([t, px]) => `${t} $${px.toFixed(2)}`).join(', ');
  console.log(`\n> 💲 Outside the $${MIN_PRICE}-$${MAX_PRICE} candidate range — not included as SID/LORP candidates (remove from the TradingView watchlist to stop alerts): ${list}`);
}

// ── Process SID brief (from SID layout scan) ─────────────────────
const sidResults = sidBrief ? sidBrief.symbols_scanned.filter(s => !EXCLUDED_TICKERS.has(s.symbol) && !SID_LEVERAGED_EXCLUDE.has(s.symbol.includes(':') ? s.symbol.split(':')[1] : s.symbol) && notIndex(s) && passesPriceRange(s)).map(s => {
  if (s.error) return { sym: s.symbol, error: s.error };
  const studies = s.indicators?.studies || [];
  const price   = s.quote?.last;

  // SID layout has two SID indicators:
  //   s7  "SID Strategy v10.5.4.15"        — entry/exit signals only
  //   s18 "SID Trading Signals Pro v8.5.10" — full confluence (Aroon, ADX, ATR%, SMA200, Weekly RSI, etc.)
  // Prefer v8.5 for confluence data; fall back to v10.5 for entry signals if v8.5 not yet loaded.
  const sidV85St = getStudy(studies, 'SID Trading Signals Pro', 'SID Trading Signals', 'SID v8.5', 'SID-C', 'SID Confluence');
  const sidCSt   = sidV85St; // v8.5.10 is the sole source — entry signals + all confluence data
  // David (28 Aug 2026): SMA50 isn't exported by the indicator (sidCSt) at all — only
  // "SMA200" is. Reading it from the strategy study instead, via its own exact key
  // ('SMA50 Value'). Deliberately NOT using getVal's fuzzy fallback for this — that
  // fallback does bidirectional substring matching (k.includes(vkl) || vkl.includes(k)),
  // which matched plain numeric keys like '0' against the search term 'sma50' (since
  // 'sma50' contains the digit '0'), producing a nonsense 543% reading on JLL. Exact
  // key access on the correct study avoids the bug entirely rather than dodging it.
  const sidStrategySt = getStudy(studies, 'SID Strategy');
  const rvolSt  = getStudy(studies, 'RVOL + Volume Z-Score', 'RVOL Ratio', 'RVOL-Z', 'RVOL Z', 'RVOL');
  const vdSt    = getStudy(studies, 'Volume Delta');
  const atrSt   = getStudy(studies, 'Average True Range Stop Loss', 'ATR Stop Loss', 'ATR%');
  const aroonSt = getStudy(studies, 'Aroon Oscillator', 'Aroon');
  const adxSt   = getStudy(studies, 'ADX and DI', 'Average Directional Index', 'ADX');
  const gpStSID = getStudy(studies, 'GP Zone', 'Golden Pocket', 'GP_Zone', 'GP Flag');

  // v8.5.21 (21 Oct 2026): 'Scan Long/Short Entry' read first — ungated by barstate.isconfirmed,
  // because the reloaded chart's last bar is unconfirmed until the next session opens.
  // Entry signals from v8.5.10 (SID Trading Signals Pro) — the indicator, not the strategy.
  // v8.5.10 'Long/Short Entry Signal' is a plotshape on the last closed bar: correct for
  // a morning brief that reads before the US open. v10.5.4.15 is the strategy variant
  // (long-term backtesting) and is not used for entry detection.
  const sidArmedLong  = parseNum(getVal(sidCSt?.values, 'Scan Long Entry', 'Long Entry Signal',  'SID Armed Long',  'RSI Enters OS',  'Armed Long'));
  const sidArmedShort = parseNum(getVal(sidCSt?.values, 'Scan Short Entry', 'Short Entry Signal', 'SID Armed Short', 'RSI Enters OB',  'Armed Short'));
  // Exit signals
  const sidLongExit   = parseNum(getVal(sidCSt?.values, 'Long Exit Signal',  'Long Exit'));
  const sidShortExit  = parseNum(getVal(sidCSt?.values, 'Short Exit Signal', 'Short Exit'));
  // Confluence factors — from SID Trading Signals Pro v8.5.12 (embedded in indicator)
  // REMOVED: Weekly RSI Gate & Weekly MACD Align (proved unreliable in coding); Aroon Osc
  // (dropped in favour of ADX + DI+/DI-).
  const wrsi          = parseNum(getVal(sidCSt?.values, 'Weekly RSI'));
  const sma200        = parseNum(getVal(sidCSt?.values, 'SMA200'));
  // David (28 Aug 2026): same pattern as SMA200, but read directly from sidStrategySt's
  // exact 'SMA50 Value' key (not getVal's fuzzy fallback — see the comment above).
  const sma50         = parseNum(sidStrategySt?.values?.['SMA50 Value']);
  const adxVal        = parseNum(getVal(sidCSt?.values, 'ADX'));
  const diPlusSid     = parseNum(getVal(sidCSt?.values, 'DI+', '+DI', 'DI Plus'));
  const diMinusSid    = parseNum(getVal(sidCSt?.values, 'DI-', '-DI', 'DI Minus'));
  const atrPctSid     = parseNum(getVal(sidCSt?.values, 'ATR%'));
  // 22 Nov 2026 (SID Trading Signals Pro v8.5.27): Gap/ATR = SID setup excursion / ATR(14) on the signal candle —
  // raw extreme from the latest OS/OB-entry candle through the signal candle vs the signal close (NOT an overnight
  // gap, NOT the old rolling 10-bar proxy, NOT the whole-dollar stop). 'Gap/ATR Long/Short' are entry-candle values
  // (na otherwise); 'Setup Gap/ATR L/S' are anchored candidates while a setup is open; 'Entry Gap/ATR' is frozen
  // while the indicator is in a trade. Missing stays missing — never 0, never the legacy proxy.
  const gatrLongV     = parseNum(sidCSt?.values?.['Gap/ATR Long']);
  const gatrShortV    = parseNum(sidCSt?.values?.['Gap/ATR Short']);
  const gatrSetupL    = parseNum(sidCSt?.values?.['Setup Gap/ATR L']);
  const gatrSetupS    = parseNum(sidCSt?.values?.['Setup Gap/ATR S']);
  const gatrEntryV    = parseNum(sidCSt?.values?.['Entry Gap/ATR']);
  const sidVer        = (String(sidCSt?.name || '').match(/v(\d+)\.(\d+)\.(\d+)/) || []).slice(1).map(Number);
  const sidVerNew     = sidVer.length === 3 && (sidVer[0] * 1e6 + sidVer[1] * 1e3 + sidVer[2]) >= 8005027;
  const gatrIsNew     = sidVerNew || (sidCSt?.values != null && ('Setup Gap/ATR L' in sidCSt.values || 'Entry Gap/ATR' in sidCSt.values));
  // MACD0 (MACD vs Signal) for the SID table — same source as the LORP path.
  const macdStSid  = getStudy(studies, 'MACD_Cross Zero', 'MACD Cross Zero', 'MACD');
  const macdSid    = parseNum(getVal(macdStSid?.values, 'MACD', 'MACD Line', 'MACD line'));
  const macdSigSid = parseNum(getVal(macdStSid?.values, 'Signal Line', 'Signal', 'signal'));

  // Fallback to standalone indicators if SID-C not found
  const adx     = adxVal     ?? parseNum(getVal(adxSt?.values, 'ADX', 'adx'));
  const diPlus  = diPlusSid  ?? parseNum(getVal(adxSt?.values, 'DI+', '+DI'));
  const diMinus = diMinusSid ?? parseNum(getVal(adxSt?.values, 'DI-', '-DI'));
  const atrPct  = atrPctSid  ?? parseNum(getVal(atrSt?.values, 'ATR% raw (buffer ref)', 'ATR%', 'ATR %'));
  const vd     = parseVD(getVal(vdSt?.values, 'Volume Delta', 'Vol Delta', 'Delta', 'delta'));
  const vdPos  = vd != null ? vd > 0 : null;

  let rvol = null;
  if (rvolSt) {
    const rawVol = parseVolStr(getVal(rvolSt.values, 'Volume'));
    const smaVol = parseVolStr(getVal(rvolSt.values, 'SMA(Volume)', 'SMA Volume'));
    if (rawVol != null && smaVol != null && smaVol > 0) {
      rvol = rawVol / smaVol;
    } else {
      rvol = parseNum(getVal(rvolSt.values, 'RVOL ratio', 'RVOL Ratio', 'RVOL', 'ratio', 'Ratio', 'rvol'));
    }
  }

  // GP Zone flag
  const gpFlag = parseNum(getVal(gpStSID?.values, 'GP_Flag', 'GP Flag', 'GP flag'));
  const gpTop  = parseNum(getVal(gpStSID?.values, 'GP_Top',  'GP Top'));
  const gpBot  = parseNum(getVal(gpStSID?.values, 'GP_Bot',  'GP Bot'));

  // SMA200 position
  const aboveSMA200 = (price != null && sma200 != null) ? price > sma200 : null;
  const sma200Pct   = pct(price, sma200);
  // SMA50 position (28 Aug 2026, same pattern as SMA200)
  const aboveSMA50 = (price != null && sma50 != null) ? price > sma50 : null;
  const sma50Pct   = pct(price, sma50);

  // Signal passes on entry firing alone. Raw Weekly RSI exposed for a manual by-eye direction
  // check; the computed Weekly RSI Gate & Weekly MACD Align were removed (unreliable). Aroon → ADX+DI.
  const isLongPass  = sidArmedLong  === 1;
  const isShortPass = sidArmedShort === 1;
  const isArmed     = sidArmedLong  === 1 || sidArmedShort === 1;

  // Section source
  const inSIDScreener = sidScreenerSet.has(s.symbol);
  const inSIDBrief    = sidBriefSet.has(s.symbol);
  const inBTW         = btwSet.has(s.symbol);

  // ── SID triage raw inputs (David, 7 Oct 2026 — SID_DAILY_BRIEF_REQUIREMENTS.md) ──
  // Exact study names + exact Data Window keys only (no fuzzy getVal fallback — see the
  // SMA50 '0' collision note above). All of these are already in this same SID scan payload.
  const exactStudy = (prefix) => studies.find(x => String(x.name || '').startsWith(prefix));
  const exactNum   = (st, key) => (st && st.values && Object.prototype.hasOwnProperty.call(st.values, key)) ? parseNum(st.values[key]) : null;
  const bbSt   = exactStudy('Bollinger Bands');
  const capSt  = exactStudy('CAP Tools Supplement');
  const msepSt = exactStudy('MACD Separation & Convergence');
  const adxExactSt = exactStudy('ADX and DI');
  // David (7 Oct 2026): SMA50/SMA200 come from the Moving Average Ribbon (MA #2 = SMA50,
  // MA #4 = SMA200) — the values he uses on the chart.
  const ribbonSt = exactStudy('Moving Average Ribbon');
  // 13 Nov 2026 (David): SID Stretch v1.0 — how unusual the stretch from the BB mid is for THIS stock.
  const stretchSt = exactStudy('SID Stretch');
  const triageRaw = {
    stretch: stretchSt ? {
      pctl: exactNum(stretchSt, 'Stretch Pctl'), atr: exactNum(stretchSt, 'Stretch ATR'),
      side: exactNum(stretchSt, 'Stretch Side'), unusual: exactNum(stretchSt, 'Unusual Stretch'),
      sma50Pctl: exactNum(stretchSt, 'SMA50 Pctl'), sma50Dist: exactNum(stretchSt, 'SMA50 Dist ATR'),  // 1 Dec 2026 (Stretch v1.1+ table)
    } : null,
    ma50: exactNum(ribbonSt, 'MA #2'), ma200: exactNum(ribbonSt, 'MA #4'),
    resolvedSymbol: s.state?.symbol || null,
    close: s.quote?.close ?? s.quote?.last ?? null,
    open:  s.quote?.open ?? null,
    barTime: s.quote?.time ?? null,
    rsi:   exactNum(sidCSt, 'RSI (0-100)'),
    armedLong: exactNum(sidCSt, 'SID Armed Long'), armedShort: exactNum(sidCSt, 'SID Armed Short'),
    bbMid: exactNum(bbSt, 'Basis'), bbUp: exactNum(bbSt, 'Upper'), bbLo: exactNum(bbSt, 'Lower'),
    cap: {
      supBot: exactNum(capSt, 'Near Supply Bot'), supTop: exactNum(capSt, 'Near Supply Top'),
      demTop: exactNum(capSt, 'Near Demand Top'), demBot: exactNum(capSt, 'Near Demand Bot'),
    },
    capOnChart: !!capSt,
    diGap: exactNum(adxExactSt, 'DI Gap'),
    diGapShift3: exactNum(adxExactSt, 'DI Gap Shift 3B'),
    macdRaw: exactNum(msepSt, 'Raw MACD-Signal Distance'),
    macdSep: exactNum(msepSt, 'MACD Separation'),
    macdClosingSpeed: exactNum(msepSt, 'MACD Closing Speed'),
    macdBarsSinceCross: exactNum(msepSt, 'Bars Since Cross'),
    macdFastSlow: exactNum(msepSt, 'MACD Fast Slow State'),   // v1.5: 1 FAST, 0 SLOW
    macdGapState: exactNum(msepSt, 'MACD Gap State'),         // v1.5: -1 CLOSING, 0 STABLE, 1 EXPANDING
  };

  // Entry-candle value first, then the anchored setup candidate, then a frozen in-trade entry value.
  // Charts still on <= v8.5.26 export only the 10-bar proxy: shown as missing (no silent fallback).
  const gatrDirV = !gatrIsNew ? null
    : isLongPass  ? (gatrLongV  ?? gatrSetupL ?? gatrEntryV)
    : isShortPass ? (gatrShortV ?? gatrSetupS ?? gatrEntryV)
    : null;
  const gatrRatio = gatrDirV != null && gatrDirV >= 0 ? gatrDirV : null;
  return {
    triageRaw,
    sym: s.symbol, price, isLongPass, isShortPass, isArmed,
    sidArmedLong, sidArmedShort, sidLongExit, sidShortExit,
    wrsi, sma200, aboveSMA200, sma200Pct,
    sma50, aboveSMA50, sma50Pct,
    adx, diPlus, diMinus, atrPct, gatrRatio, rvol, rvolDir: rvolDirOf(rvolSt), vd, vdPos,
    macd: macdSid, macdSig: macdSigSid,
    inSIDScreener, inSIDBrief, inBTW,
    gpFlag, gpTop, gpBot,
    high: s.quote?.high, low: s.quote?.low,
  };
}) : [];


// ── SID triage glue (David, 7 Oct 2026) ───────────────────────────────────────
// Builds the triage inputs for each SID alert from data ALREADY captured:
//   • today's SID-layout scan (sidResults.triageRaw)
//   • prior SID-layout scan files in the briefs dir (3-bar DI/MA/BB history, MACD
//     prior-day state, earlier alerts) — no new chart scans
//   • ONE batched TradingView scanner HTTP call for earnings date + after-hours move
//     (same endpoint the sector lookup already uses; not a chart scan)
// Writes brief-YYYY-MM-DD-sid-audit.json next to the SID scan (spec §8).
const sidTriageLib = require('./sid-triage.cjs');
const sidDiForwardLog = require('./sid-di-forward-log.cjs'); // A16 research-only DI log (16 Dec 2026)

function etDateOf(epochSec) {
  if (epochSec == null) return null;
  return new Date(epochSec * 1000).toLocaleDateString('en-CA', { timeZone: 'America/New_York' });
}

function sidBriefDateStr() {
  const m = (sidBriefFile || briefFile || '').match(/brief-(\d{4}-\d{2}-\d{2})/);
  return m ? m[1] : localDateStr();
}

function loadSidHistory(symSet) {
  const out = new Map(); // sym -> [{tdAgo, date, ...}] (newest first)
  try {
    const dir = sidBriefFile ? path.dirname(sidBriefFile) : briefsDir;
    const today = sidBriefDateStr();
    const files = fs.readdirSync(dir)
      .filter(f => /^brief-\d{4}-\d{2}-\d{2}-sid\.json$/.test(f))
      .map(f => ({ f, date: f.slice(6, 16) }))
      .filter(x => x.date < today)
      .sort((a, b) => b.date.localeCompare(a.date))
      .slice(0, 8);
    for (const { f, date } of files) {
      const tdAgo = countTradingDays(date, today);
      if (tdAgo < 1 || tdAgo > 7) continue;
      let j;
      try {
        const st = fs.statSync(path.join(dir, f));
        if (!st.size) continue;
        j = loadFirstJSON(path.join(dir, f));
      } catch (e) { process.stderr.write(`[sid-triage] history ${f} unreadable (${e.message})\n`); continue; }
      for (const s of (j.symbols_scanned || [])) {
        if (s.error || !symSet.has(s.symbol)) continue;
        const sts = s.indicators?.studies || [];
        const ex = (p) => sts.find(x => String(x.name || '').startsWith(p));
        const num = (st, k) => (st && st.values && Object.prototype.hasOwnProperty.call(st.values, k)) ? parseNum(st.values[k]) : null;
        const pro = ex('SID Trading Signals Pro'), strat = ex('SID Strategy'), bb = ex('Bollinger Bands');
        const ms = ex('MACD Separation & Convergence'), adxS = ex('ADX and DI'), rib = ex('Moving Average Ribbon');
        const dip = num(adxS, 'DI+'), dim = num(adxS, 'DI-');
        const rec = {
          tdAgo, date,
          close: s.quote?.close ?? s.quote?.last ?? null, high: s.quote?.high ?? null, low: s.quote?.low ?? null,
          sma50: num(rib, 'MA #2') ?? num(strat, 'SMA50 Value'), sma200: num(rib, 'MA #4') ?? num(pro, 'SMA200'), bbMid: num(bb, 'Basis'),
          diGap: (dip != null && dim != null) ? dip - dim : null, adx: num(adxS, 'ADX') ?? num(pro, 'ADX'),
          macdRaw: num(ms, 'Raw MACD-Signal Distance'), macdSep: num(ms, 'MACD Separation'),
          longSig: (num(pro, 'Scan Long Entry') ?? num(pro, 'Long Entry Signal')) === 1, shortSig: (num(pro, 'Scan Short Entry') ?? num(pro, 'Short Entry Signal')) === 1,
        };
        if (!out.has(s.symbol)) out.set(s.symbol, []);
        out.get(s.symbol).push(rec);
      }
    }
    for (const arr of out.values()) arr.sort((a, b) => a.tdAgo - b.tdAgo);
    process.stderr.write(`[sid-triage] history: ${files.length} prior SID scan file(s) considered\n`);
  } catch (e) {
    process.stderr.write(`[sid-triage] history unavailable (${e.message}) — 3-bar fields will show n/a\n`);
  }
  return out;
}

// 13 Nov 2026 (David): market state for the SID Stretch caution. The stretch flag separates winners from
// losers in calm/rising markets (SPY > 200-day or VIX < 20) and not in stressed ones
// (trading-indicators analysis/sid-hurdles/STRETCH_RESULTS.md). One call to TradingView's public scanner.
function fetchMarketState() {
  try {
    const body = JSON.stringify({ symbols: { tickers: ['AMEX:SPY', 'CBOE:VIX'] }, columns: ['name', 'close', 'SMA200', 'price_52_week_high'] });
    const res = require('child_process').execFileSync('curl', ['-s', '--max-time', '20', '-X', 'POST',
      'https://scanner.tradingview.com/global/scan', '-H', 'Content-Type: application/json', '-d', body], { encoding: 'utf8' });
    const rows = Object.fromEntries((JSON.parse(res).data || []).map(r => [r.s, r.d]));
    const spy = rows['AMEX:SPY'], vix = rows['CBOE:VIX'];
    const st = {
      spy: spy ? spy[1] : null, spy200: spy ? spy[2] : null, vix: vix ? vix[1] : null,
      spyHigh52: spy ? spy[3] : null,
    };
    // 21 Nov 2026: SID research regime — stress = VIX >= 30 or SPY >= 10% below its 52-week high
    // (research used the 252-session closing high; the scanner's 52-week high is intraday — close enough).
    st.spyDd = st.spy != null && st.spyHigh52 ? 1 - st.spy / st.spyHigh52 : null;
    st.stress = (st.vix != null && st.vix >= 30) || (st.spyDd != null && st.spyDd >= 0.10);
    st.calmRegime = st.vix != null && st.vix < 20 && st.spyDd != null && st.spyDd < 0.05;
    st.spyAbove200 = st.spy != null && st.spy200 != null ? st.spy > st.spy200 : null;
    // Calm = either condition holds. Unknown (fetch failed) → null → triage keeps the caution (fail-safe).
    st.calm = st.spyAbove200 == null && st.vix == null ? null
      : (st.spyAbove200 === true) || (st.vix != null && st.vix < 20);
    process.stderr.write(`[sid-triage] market: SPY ${st.spy} vs 200d ${st.spy200 && st.spy200.toFixed(2)}, VIX ${st.vix} → ${st.calm ? 'steady' : st.calm === false ? 'unsettled' : 'unknown'}\n`);
    return st;
  } catch (e) {
    process.stderr.write(`[sid-triage] market state fetch failed (${e.message}) — stretch caution applied regardless\n`);
    return { calm: null };
  }
}

function fetchSidEvents(bareTickers) {
  const out = new Map();
  if (!bareTickers.length) return out;
  try {
    const body = JSON.stringify({
      filter: [{ left: 'name', operation: 'in_range', right: bareTickers }],
      columns: ['name', 'exchange', 'earnings_release_next_date', 'postmarket_change', 'gap', 'typespecs', 'description'],
    });
    const res = require('child_process').execFileSync('curl', ['-s', '--max-time', '20', '-X', 'POST',
      'https://scanner.tradingview.com/america/scan', '-H', 'Content-Type: application/json', '-d', body], { encoding: 'utf8' });
    const MAJOR = ['NYSE', 'NASDAQ', 'AMEX', 'NYSE ARCA', 'CBOE'];
    for (const row of (JSON.parse(res).data || [])) {
      const [name, exch, earnTs, ah, gap, typespecs, description] = row.d || [];
      if (!name) continue;
      const prev = out.get(name);
      const isMajor = MAJOR.includes(String(exch || '').toUpperCase());
      if (prev && prev.isMajor && !isMajor) continue;
      out.set(name, { earnTs, ah, gap, isMajor, exch, isEtf: Array.isArray(typespecs) && typespecs.includes('etf'), description: description || '' });
    }
    process.stderr.write(`[sid-triage] events: ${out.size}/${bareTickers.length} tickers returned by scanner\n`);
  } catch (e) {
    process.stderr.write(`[sid-triage] earnings/after-hours fetch failed (${e.message}) — Event column will show n/a\n`);
  }
  return out;
}

// The completed-bar scan is authoritative for the morning brief. Alerts are deliberately not
// consumed here: the brief contains only durable SID entries reproduced by the completed-bar
// scan after the chart reloads.
const US_EXCH = new Set(['BATS', 'NYSE', 'NASDAQ', 'AMEX', 'NYSE ARCA', 'ARCA', 'CBOE']);
// 23 Oct 2026 (David): alerts restored as a CROSS-CHECK only — the scan still decides which
// rows exist. Rows are tagged A+S (alert + scan agree) or S (scan only); alerts the scan does
// not confirm are listed separately and never promoted. Matched by bare ticker on US listings
// (alert pro_symbol e.g. NYSE:PAGS vs scan BATS:PAGS).
function loadSidAlertLog() {
  try {
    const p = (sidBriefFile || '').replace(/-sid\.json$/, '-sid-alerts.json');
    if (!p || p === sidBriefFile || !fs.existsSync(p)) return null;
    return JSON.parse(fs.readFileSync(p, 'utf8'));
  } catch (e) { process.stderr.write(`[sid-alerts] unreadable (${e.message})\n`); return null; }
}
function sidReviewSet(scanFired, alertLog) {
  const qualified = (r) => String(r?.triageRaw?.resolvedSymbol || r?.sym || '').toUpperCase();
  const alerted = new Set(((alertLog && alertLog.sid) || []).map(a => String(a.ticker || '').toUpperCase()));
  return scanFired.map(r => {
    const q = qualified(r) || r.sym;
    const usBare = US_EXCH.has(String(q).split(':')[0]) ? bareSym(q) : null;
    const src = !alertLog ? 'Scan' : (usBare && alerted.has(usBare) ? 'Alert + scan' : 'Scan only');
    return { ...r, sym: q, sidSource: src };
  });
}
function sidAlertOnly(scanFired, alertLog) {
  const scanBare = new Set(scanFired.map(r => bareSym(String(r?.triageRaw?.resolvedSymbol || r?.sym || '')).toUpperCase()));
  return ((alertLog && alertLog.sid) || []).map(a => String(a.ticker || '').toUpperCase()).filter(t => t && !scanBare.has(t) && !outsidePriceRange.has(t));
}

// David (7 Oct 2026): TradingView files EVERY ETF under sector "Miscellaneous", so the
// 17 Sep fund/trust rule was removing equity ETFs too (XLF, XLRE, HDV…), against the
// "prefer ETFs" rule. Now: equity ETFs are reviewed; bond/cash ETFs go to the appendix.
const BOND_CASH_ETF_RE = /\b(bond|treasury|treasuries|muni|municipal|aggregate|fixed income|t-?bill|money market|ultra[- ]short|short[- ]term|floating rate|govt|government|credit|corporate|mortgage|tips|duration|high yield|maturity|cash)\b/i;
const SECTOR_ETFS = new Set(['XLK', 'XLF', 'XLY', 'XLU', 'XLV', 'XLC', 'XLB', 'XLRE', 'XLI', 'XLP', 'XLE']);
function rotationForEtf(etf, direction) {
  return spyAlignedTag(etf, direction); // 17 Nov 2026: same SPY-direction rule as stocks (the ETF is its own sector)
}

// ── 21 Nov 2026: SID context from the corrected v10.5.25 research engine (trading-indicators repo, private) ──
const TI_DATA = path.join(os.homedir(), 'Trading Indicators', 'data');
function loadSidTickerHistory() {
  const m = new Map();
  try {
    const lines = fs.readFileSync(path.join(TI_DATA, 'sid_ticker_history.csv'), 'utf8').trim().split('\n').slice(1);
    for (const l of lines) { const [sym, dir, n, wins, wr, pf] = l.split(','); m.set(`${sym}|${dir}`, { n: +n, wins: +wins, wr: +wr, pf: pf === '' ? null : +pf }); }
  } catch { /* file missing → n/a */ }
  return m;
}
function loadSidThresholds() {
  try { return JSON.parse(fs.readFileSync(path.join(TI_DATA, 'sid_brief_thresholds.json'), 'utf8')); } catch { return {}; }
}
function historyCell(hm, sym, dir) {
  const h = hm.get(`${sym}|${dir}`);
  if (!h) return 'n/a';
  if (h.n < 10) return `Unrated (${h.n})`;
  const lab = h.wr < 40 ? 'Poor' : h.wr < 60 ? 'Med' : 'Good';
  return `${h.wins}/${h.n} ${Math.round(h.wr)}% PF ${h.pf == null ? '∞' : h.pf.toFixed(2)} ${lab}`;
}
// Open positions for the stress-long exposure line: data/open_trades.csv may carry direction, entry, stop, shares.
function stressLongExposure() {
  try {
    const lines = fs.readFileSync(path.join(TI_DATA, 'open_trades.csv'), 'utf8').trim().split('\n');
    const hdr = lines[0].split(',').map(x => x.trim().toLowerCase()); const ix = k => hdr.indexOf(k);
    if (ix('direction') < 0 || ix('entry') < 0 || ix('stop') < 0 || ix('shares') < 0) return { configured: false, rows: [] };
    const rows = lines.slice(1).map(l => l.split(',')).filter(c => (c[ix('direction')] || '').trim().toLowerCase() === 'long')
      .map(c => ({ sym: c[ix('symbol')], risk: Math.max(0, (+c[ix('entry')] - +c[ix('stop')]) * +c[ix('shares')]) }))
      .filter(r => isFinite(r.risk));
    return { configured: true, rows };
  } catch { return { configured: false, rows: [] }; }
}

let sidMarket = null; // set by buildSidTriage (SPY vs 200-day, VIX) — used by the stretch caution + market line
function buildSidTriage(fired) {
  const T = sidTriageLib;
  const hist = loadSidHistory(new Set(fired.map(r => bareSym(r.sym))));  // saved scans key rows by bare ticker
  const events = fetchSidEvents([...new Set(fired.map(r => bareSym(r.sym)))]);
  sidMarket = fired.length ? fetchMarketState() : null;
  const pick = (arr, prefs) => { for (const p of prefs) { const h = arr.find(x => x.tdAgo === p); if (h) return h; } return null; };
  const triaged = fired.map(r => {
    const dir = r.isLongPass ? 'long' : 'short';
    const tr = r.triageRaw || {};
    const close = tr.close ?? r.price;
    const atr = (r.atrPct != null && close != null) ? r.atrPct / 100 * close : null;
    const h = hist.get(bareSym(r.sym)) || [];
    const h3 = pick(h, [3, 4, 2]);
    const h1 = pick(h, [1, 2]);
    adxSlopeMap.set(r.sym, h3 && h3.adx != null ? { adx3: h3.adx, bars: h3.tdAgo } : null);
    const ev = events.get(bareSym(r.sym));
    const barDate = etDateOf(tr.barTime);
    let earnings = null;
    if (ev && ev.earnTs) {
      const ed = etDateOf(ev.earnTs);
      if (barDate && ed && ed >= barDate) earnings = { date: ed, tradingDays: countTradingDays(barDate, ed) };
    }
    const a = {
      sym: r.sym, dir, close, open: tr.open, atr, atrPct: r.atrPct, gatr: r.gatrRatio, rsi: tr.rsi,
      bbMid: tr.bbMid, bbUp: tr.bbUp, bbLo: tr.bbLo, sma50: tr.ma50 ?? r.sma50, sma200: tr.ma200 ?? r.sma200,
      cap: tr.cap || {},
      stretch: tr.stretch || null,
      marketCalm: sidMarket ? sidMarket.calm : null,
      macd: {
        macd: r.macd, sig: r.macdSig, raw: tr.macdRaw ?? ((r.macd != null && r.macdSig != null) ? r.macd - r.macdSig : null),
        sep: tr.macdSep, closingSpeed: tr.macdClosingSpeed, barsSinceCross: tr.macdBarsSinceCross,
        fastSlow: tr.macdFastSlow, gapState: tr.macdGapState,
        rawPrev: h1 ? h1.macdRaw : null, sepPrev: h1 ? h1.macdSep : null,
      },
      diPlus: r.diPlus, diMinus: r.diMinus, diGapShift3: tr.diGapShift3, adx: r.adx, rvol: r.rvol, rvolDir: r.rvolDir, vd: r.vd,
      // 5 Dec 2026: industry rotation state replaces the 3-day Sector Support (rating for longs only).
      sectorRotation: industryRating(industryStateOf(bareSym(r.sym)), dir) ?? (industryStateOf(bareSym(r.sym)) ? 'Neutral' : null),
      industryText: (() => { const st = industryStateOf(bareSym(r.sym)); return st ? `industry ${st.state} ${IND_ARROW[st.state]} (${st.etf})` : null; })(),
      sectorEtf: SECTOR_ETFS.has(bareSym(r.sym)) ? bareSym(r.sym) : sectorEtfCodeDisplay(bareSym(r.sym)), sectorName: sectorNameDisplay(bareSym(r.sym)),
      earnings, ahMovePct: ev ? ev.ah : null, gapPct: ev ? ev.gap : null,
      hist: h3 || h1 ? {
        bars: h3 ? h3.tdAgo : null, close: h3?.close ?? null, sma50: h3?.sma50 ?? null, sma200: h3?.sma200 ?? null,
        bbMid: h1?.bbMid ?? null, diGap: h3?.diGap ?? null, adxPrev: h1?.adx ?? null,
      } : {},
      priorSignals: h.filter(x => dir === 'long' ? x.longSig : x.shortSig).map(x => ({ tradingDaysAgo: x.tdAgo, close: x.close })),
      isEtf: !!(ev && ev.isEtf),
      isBondEtf: !!(ev && ev.isEtf && BOND_CASH_ETF_RE.test(ev.description)),
      etfName: ev ? ev.description : null,
      // non-ETF "Miscellaneous" (closed-end funds, trusts) stay excluded per the 17 Sep rule
      isFund: isFundOrTrust(r.sym) && !(ev && ev.isEtf),
      source: r.sidSource || 'Scan',
      notScanned: !!r.notScanned,
      leveragedEtf: !!r.leveragedEtf,
      instrumentMismatch: (() => {
        const ex = String(tr.resolvedSymbol || '').split(':')[0].toUpperCase();
        if (!tr.resolvedSymbol || US_EXCH.has(ex)) return null;
        const want = r.alertInfo ? r.alertInfo.pro_symbol : 'the US listing';
        return `scan read ${tr.resolvedSymbol}, not ${want}`;
      })(),
    };
    const t = T.triageAlert(a);
    t._input = a;
    t._barDate = barDate;
    return t;
  });
  const sorted = T.sortTriaged(triaged);
  // A16 (David, 16 Dec 2026): log every SID short's DI buyer lead for forward research. Logging only — never affects the brief.
  try { const n = sidDiForwardLog.logShorts(triaged, sidBriefFile); if (n) process.stderr.write(`[A16] logged ${n} SID short(s) to data/sid_di_forward_log.csv\n`); } catch (e) { process.stderr.write(`[A16] log failed: ${e.message}\n`); }

  // ── Audit record (spec §8) ──
  try {
    const auditPath = (sidBriefFile || '').replace(/-sid\.json$/, '-sid-audit.json');
    if (auditPath && auditPath !== sidBriefFile) {
      const records = sorted.map(t => {
        const { _input, _barDate, cells, ...derived } = t;
        const r = fired.find(x => x.sym === t.sym);
        return {
          symbol: t.sym, direction: t.dir, bar_date: _barDate, brief_date: sidBriefDateStr(),
          signal: { long_entry: r.sidArmedLong, short_entry: r.sidArmedShort, src: normalizeSrc(r) },
          raw: _input,
          derived, status: t.status, reason_codes: t.reasons,
          in_detailed_review: t.status === T.STATUS.REVIEW || t.status === T.STATUS.COND,
          outcome: null, // filled later by scripts/sid-outcomes.cjs from subsequent SID scans
        };
      });
      fs.writeFileSync(auditPath, JSON.stringify({ version: T.CFG.VERSION, generated_at: new Date().toISOString(), config: T.CFG, records }, null, 1));
      process.stderr.write(`[sid-triage] audit written: ${auditPath} (${records.length} alerts)\n`);
    }
  } catch (e) {
    process.stderr.write(`[sid-triage] audit write failed (${e.message})\n`);
  }
  return sorted;
}

// ── Helpers ──────────────────────────────────────────────────────
function getStudy(studies, ...substrings) {
  for (const sub of substrings) {
    const found = studies.find(s => s.name.toLowerCase().includes(sub.toLowerCase()));
    if (found) return found;
  }
  return undefined;
}

// Try multiple possible key names — returns first match, or null
function getVal(values, ...keys) {
  if (!values) return null;
  for (const k of keys) {
    const v = values[k];
    if (v != null && v !== '' && v !== '∅') return v;
  }
  // Fuzzy fallback: case-insensitive partial match on remaining keys
  const lowerKeys = keys.map(k => k.toLowerCase());
  for (const [vk, vv] of Object.entries(values)) {
    if (vv == null || vv === '' || vv === '∅') continue;
    const vkl = vk.toLowerCase();
    if (lowerKeys.some(k => vkl.includes(k) || k.includes(vkl))) return vv;
  }
  return null;
}

// Read the LORP adapter's on-chart summary table captured by the morning scan.
// The table is the only current TV surface that exposes per-ticker PB/TREND/OTHER
// trade count, win rate and return PF; strategy Data Window values are not returned.
function parseLorpHistoryTable(pineTables) {
  const study = (pineTables?.studies || []).find(x =>
    String(x.name || '').toLowerCase().includes('lorp backtest adapter'));
  const rows = (study?.tables || []).flatMap(t => t.rows || []);
  const out = {};
  for (const row of rows) {
    const cells = String(row).split('|').map(x => x.trim());
    const label = cells[0] || '';
    const key = /^PB\b/i.test(label) ? 'PB'
      : /^TREND\b/i.test(label) ? 'TREND'
      : /^OTHER\b/i.test(label) ? 'OTHER'
      : null;
    if (!key || cells.length < 5) continue;
    out[key] = {
      count: parseNum(cells[1]),
      winRate: parseNum(cells[2]),
      returnPF: parseNum(cells[4]),
    };
  }
  return out;
}

// RVOL direction (16 Oct 2026, David — Option A): fast HMA(Volume) vs SMA(Volume) from
// RVOL-Z v2.1 on the current bar. ↑ = volume building (HMA > SMA by >5%), ↓ = fading
// (HMA < SMA by >5%), → = flat. Exact keys only (fuzzy match would hit "Volume").
// Context only — never a gate.
function rvolDirOf(rvolSt) {
  const v = rvolSt?.values;
  if (!v) return null;
  const h = parseVolStr(v['HMA(Volume)']);
  const m = parseVolStr(v['SMA(Volume)']);
  if (h == null || m == null || m <= 0) return null;
  const d = h / m - 1;
  return d > 0.05 ? '↑' : d < -0.05 ? '↓' : '→';
}
function fmtRvol(rvol, dir, dp = 1) {
  return rvol == null ? '—' : rvol.toFixed(dp) + (dir ? ' ' + dir : '');
}

function parseNum(val) {
  if (val == null) return null;
  // Normalise Unicode minus sign (U+2212 '−') to ASCII hyphen-minus before stripping
  let s = String(val).trim().replace(/−/g, '-');
  s = s.replace(/[^0-9.\-+]/g, '');
  const n = parseFloat(s);
  return isNaN(n) ? null : n;
}

function parseVD(val) {
  if (val == null) return null;
  const s   = String(val).trim();
  const neg = s.startsWith('−') || s.startsWith('-');
  const n   = parseFloat(s.replace(/[^0-9.]/g, ''));
  return isNaN(n) ? null : (neg ? -n : n);
}

// Parse volume strings with K/M/B suffixes → absolute number
// Handles Unicode narrow non-breaking space ( ) used by RVOL + Volume Z-Score v2.1
// e.g. "1.03 M" → 1030000,  "993.79 K" → 993790
function parseVolStr(v) {
  if (v == null) return null;
  // Strip commas and all whitespace/non-breaking variants, then extract number + suffix
  const s = String(v).replace(/,/g, '').replace(/[  \s]/g, ' ').trim();
  const m = s.match(/^([0-9.]+)\s*([KMBkmb]?)/);
  if (!m) return null;
  const n = parseFloat(m[1]);
  if (isNaN(n)) return null;
  const mult = { K: 1e3, M: 1e6, B: 1e9, k: 1e3, m: 1e6, b: 1e9 }[m[2]] || 1;
  return n * mult;
}

function pct(a, b) {
  if (a == null || b == null || b === 0) return null;
  return ((a - b) / b) * 100;
}

function sign(n) { return n >= 0 ? '+' : ''; }

// ── DEBUG: dump raw study names + keys, then exit ────────────────
if (DEBUG) {
  const first = brief.symbols_scanned.find(s => !s.error);
  if (!first) { console.log('No successful symbols in brief.'); process.exit(0); }
  const studies = first.indicators?.studies || [];
  console.log(`\n=== DEBUG: Raw data window values for ${first.symbol} ===\n`);
  console.log(`${studies.length} studies found:\n`);
  studies.forEach((st, i) => {
    console.log(`  [${i + 1}] "${st.name}"`);
    const vals = st.values || {};
    const keys = Object.keys(vals);
    if (keys.length === 0) {
      console.log('       (no values)');
    } else {
      keys.forEach(k => console.log(`       "${k}" = ${JSON.stringify(vals[k])}`));
    }
    console.log('');
  });
  console.log(`\nExpected study → key mappings in analyse-brief.cjs:`);
  console.log(`  MACD: "MACD_Cross Zero" → keys: MACD, Signal Line`);
  console.log(`  MAs:  "LORP Moving" → keys: MA #1 (EMA50), MA #2 (SMA200)`);
  console.log(`  SID:  "SID Trading Signals" → keys: RSI (0-100), RSI Enters OS, RSI Enters OB`);
  console.log(`  RVOL: "RVOL Ratio" or "RVOL-Z" → key: RVOL ratio / RVOL / ratio`);
  console.log(`  Aroon:"Aroon Oscillator" → key: Aroon Oscillator`);
  console.log(`  VD:   "Volume Delta" → key: Volume Delta`);
  console.log(`  ATR%: "Average True Range Stop Loss" → key: ATR% raw (buffer ref) / ATR%`);
  console.log(`  ADX:  "Average Directional Index" → key: ADX`);
  console.log('\nIf a study name or key doesn\'t match, update the lookups in analyse-brief.cjs.\n');
  process.exit(0);
}

// ── Extract per symbol ───────────────────────────────────────────
const results = brief.symbols_scanned.filter(s => !EXCLUDED_TICKERS.has(s.symbol) && notIndex(s, true) && passesPriceRange(s)).map(s => {
  if (s.error) return { sym: s.symbol, error: s.error };

  const studies = s.indicators?.studies || [];
  const price   = s.quote?.last;

  // Study lookups — multiple name substrings tried in order (first match wins)
  const macdSt  = getStudy(studies, 'MACD_Cross Zero', 'MACD Cross Zero', 'MACD');
  const lorpMA  = getStudy(studies, 'LORP Moving', 'LORP MA', 'LORP Moving Averages', 'Moving Averages');
  // SID indicator is on the SID chart layout only — not available here
  // "RVOL + Volume Z-Score v2.1" — confirmed name from debug
  const rvolSt  = getStudy(studies, 'RVOL + Volume Z-Score v2.1', 'RVOL + Volume Z-Score', 'RVOL Ratio', 'RVOL-Z', 'RVOL Z', 'RVOL');
  const aroonSt = getStudy(studies, 'Aroon Oscillator [BigBeluga]', 'Aroon Oscillator', 'Aroon');
  const vdSt    = getStudy(studies, 'Volume Delta');
  const atrSt   = getStudy(studies, 'Average True Range Stop Loss', 'ATR Stop Loss', 'ATR%');
  const adxSt   = getStudy(studies, 'ADX and DI', 'Average Directional Index', 'ADX');  // matches "ADX and DI for v4"
  // Newly confirmed available on LORP chart (from --debug)
  const bbSt    = getStudy(studies, 'Bollinger Bands');
  const wrbSt   = getStudy(studies, 'WRB Confluence');
  const ppSt    = getStudy(studies, 'Pocket Pivot');
  // New indicators on LORP layout (added May 2026)
  const capSt   = getStudy(studies, 'CAP Tools Supplement');           // Climax/Strong Demand+Supply flags
  const chandSt = getStudy(studies, 'Chandelier Exit');                // Long Stop level
  const wtSt    = getStudy(studies, 'WaveTrend 3D');                  // Bullish/Bearish Cross dots (28 Aug 2026)
  const avwapSt = getStudy(studies, 'Anchored VWAP Levels');           // Y/Q/M/E context
  // (LORP Confluence v1.4 + Volumatic VIDYA retired from brief 2026-06-05 — LORP-C
  //  duplicated factors the brief reads individually; VIDYA is visual-only on chart.)

  // Value key lookups — multiple key names tried in order (first non-null wins)
  const macd    = parseNum(getVal(macdSt?.values, 'MACD', 'MACD Line', 'MACD line'));
  const macdSig = parseNum(getVal(macdSt?.values, 'Signal Line', 'Signal', 'signal'));
  const ma1     = parseNum(getVal(lorpMA?.values, 'MA #1', 'MA#1', 'MA 1', 'EMA50', 'EMA 50'));    // EMA50
  const ma2     = parseNum(getVal(lorpMA?.values, 'MA #2', 'MA#2', 'MA 2', 'SMA200', 'SMA 200')); // SMA200
  // RSI, rsiOS, rsiOB removed — from SID indicator, not available on LORP chart
  // RVOL: prefer computed Volume/SMA(Volume) ratio (2 decimal precision) over display-rounded
  // integer key "RVOL ratio" from "RVOL + Volume Z-Score v2.1" (rounds 0.79→1, misleading).
  let rvol = null;
  if (rvolSt) {
    const rawVol = parseVolStr(getVal(rvolSt.values, 'Volume'));
    const smaVol = parseVolStr(getVal(rvolSt.values, 'SMA(Volume)', 'SMA Volume'));
    if (rawVol != null && smaVol != null && smaVol > 0) {
      rvol = rawVol / smaVol;
    } else {
      // Fallback: use display key (may be integer-rounded)
      rvol = parseNum(getVal(rvolSt.values, 'RVOL ratio', 'RVOL Ratio', 'RVOL', 'ratio', 'Ratio', 'rvol'));
    }
  }
  const aroon       = parseNum(getVal(aroonSt?.values, 'Aroon Oscillator', 'Aroon', 'aroon'));
  const aroonSignal = parseNum(getVal(aroonSt?.values, 'Signal Line', 'Signal', 'signal'));
  // Aroon [BigBeluga] signal columns — exact-key only (fuzzy would match 'Long (Chart)' for 'Long')
  const _arVals        = aroonSt?.values ?? {};
  const aroonLongChart  = parseNum(_arVals['Long (Chart)']);   // BB — always present, > 0 when fired
  const aroonShortChart = parseNum(_arVals['Short (Chart)']);  // BC — always present, > 0 when fired
  const aroonLong  = Object.prototype.hasOwnProperty.call(_arVals, 'Long')  ? 1 : null;  // BF — key absent unless signal fires
  const aroonShort = Object.prototype.hasOwnProperty.call(_arVals, 'Short') ? 1 : null;  // BG — key absent unless signal fires
  // WaveTrend 3D — dot markers. Same presence-based pattern as Aroon above: key only
  // exists in the export on the bar the cross actually fires (28 Aug 2026, David).
  const _wtVals    = wtSt?.values ?? {};
  const wtBullCross = Object.prototype.hasOwnProperty.call(_wtVals, 'Bullish Cross') ? 1 : null;
  const wtBearCross = Object.prototype.hasOwnProperty.call(_wtVals, 'Bearish Cross') ? 1 : null;
  const vd      = parseVD(getVal(vdSt?.values, 'Volume Delta', 'Vol Delta', 'Delta', 'delta'));
  // ATR%: Average True Range Stop Loss Finder v2.4
  // 5 Dec 2026: the ATR SL study is no longer on the LORP layout, so ATR% was blank on every row —
  // falls back to Wilder ATR14 from the captured bars (computed below with the Bar column).
  let   atrPct  = parseNum(getVal(atrSt?.values, 'ATR% raw (buffer ref)', 'ATR%', 'ATR %', 'atr%', 'ATR Percent', 'atr percent'));
  let   atrRaw  = parseNum(getVal(atrSt?.values, 'ATR (raw $)', 'ATR raw', 'ATR', 'atr'));
  const adx     = parseNum(getVal(adxSt?.values, 'ADX', 'adx', 'Average Directional Index'));
  const diPlus  = parseNum(getVal(adxSt?.values, 'DI+'));
  const diMinus = parseNum(getVal(adxSt?.values, 'DI-'));
  // Bollinger Bands → calculate %B
  const bbUpper = parseNum(getVal(bbSt?.values, 'Upper'));
  const bbLower = parseNum(getVal(bbSt?.values, 'Lower'));
  const bbPct   = (bbUpper != null && bbLower != null && price != null && (bbUpper - bbLower) > 0)
    ? (price - bbLower) / (bbUpper - bbLower)
    : null;
  // WRB: WRB Prior Bars > 0 means WRB in prior 5 bars
  const wrbPrior   = parseNum(getVal(wrbSt?.values, 'WRB Prior Bars', 'WRB Bar'));
  const wrbInPrior = wrbPrior != null ? wrbPrior > 0 : null;
  // Pocket Pivot v1.3
  const ppVal      = parseNum(getVal(ppSt?.values, 'Pocket Pivot'));
  const pocketPivot = ppVal != null ? ppVal > 0 : null;
  // CAP Tools Supplement v1.3 — volume climax/strong demand+supply signals
  const capClimaxDemand  = parseNum(getVal(capSt?.values, 'Climax Demand'));
  const capClimaxSupply  = parseNum(getVal(capSt?.values, 'Climax Supply'));
  const capStrongDemand  = parseNum(getVal(capSt?.values, 'Strong Demand'));
  const capStrongSupply  = parseNum(getVal(capSt?.values, 'Strong Supply'));
  const capSupBot        = parseNum(getVal(capSt?.values, 'Near Supply Bot'));
  const capSupTop        = parseNum(getVal(capSt?.values, 'Near Supply Top'));
  const capDemTop        = parseNum(getVal(capSt?.values, 'Near Demand Top'));
  const capDemBot        = parseNum(getVal(capSt?.values, 'Near Demand Bot'));
  const capDemandFired   = capClimaxDemand > 0 || capStrongDemand > 0;   // any bullish volume signal
  const capSupplyFired   = capClimaxSupply > 0 || capStrongSupply > 0;   // any bearish volume signal
  const avwapAboveCount  = parseNum(getVal(avwapSt?.values, 'Above count (0-4)'));
  const avwapDistances   = [
    ['Y', parseNum(getVal(avwapSt?.values, 'Dist Year (ATR)'))],
    ['Q', parseNum(getVal(avwapSt?.values, 'Dist Quarter (ATR)'))],
    ['M', parseNum(getVal(avwapSt?.values, 'Dist Month (ATR)'))],
    ['E', parseNum(getVal(avwapSt?.values, 'Dist Earnings (ATR)'))],
  ].filter(([, v]) => v != null);
  // Chandelier Exit — dynamic trailing stop
  const chandStop  = parseNum(getVal(chandSt?.values, 'Long Stop', 'Short Stop', 'Stop'));
  // GP Zone flag (requires GP Zone Exporter indicator on LORP chart — empty if not added)
  const gpStLORP = getStudy(studies, 'GP Zone Exporter', 'GP Zone', 'Golden Pocket', 'GP_Zone', 'GP Flag');
  const gpFlag   = parseNum(getVal(gpStLORP?.values, 'GP_Flag', 'GP Flag', 'GP flag'));
  const gpTop    = parseNum(getVal(gpStLORP?.values, 'GP_Top',  'GP Top'));
  const gpBot    = parseNum(getVal(gpStLORP?.values, 'GP_Bot',  'GP Bot'));

  // LC Premium — Kernel values from data window
  const lcSt           = getStudy(studies, 'Lorentzian Classification', 'LC Premium', 'ML: Lorentzian');
  const kernelVal      = parseNum(getVal(lcSt?.values, 'Kernel Regression Estimate', 'Kernel'));
  // 24 Nov 2026: LC Premium no longer exports "Distance from Kernel" (gone after 10 Nov) — fall back to
  // (close − Kernel Regression Estimate) ÷ Wilder ATR14 from the captured bars. Verified against the
  // last exported value (AAL 10 Nov: exported 2.088, recomputed 2.098).
  const distFromKernel = (() => {
    const v = parseNum(getVal(lcSt?.values, 'Distance from Kernel'));
    if (v != null) return v;
    const B = s.bars;
    if (kernelVal == null || !Array.isArray(B) || B.length < 16) return null;
    const n = 14, tr = i => Math.max(B[i][2] - B[i][3], Math.abs(B[i][2] - B[i-1][4]), Math.abs(B[i][3] - B[i-1][4]));
    let atr = 0; for (let i = 1; i <= n; i++) atr += tr(i); atr /= n;
    for (let i = n + 1; i < B.length; i++) atr = (atr * (n - 1) + tr(i)) / n;
    const c = B[B.length - 1][4];
    const px = parseNum(s.quote?.close ?? s.quote?.last);
    if (!(atr > 0) || (px != null && Math.abs(c - px) / px > 0.03)) return null;   // stale/wrong-symbol bars
    return (c - kernelVal) / atr;
  })();
  const distAboveKernel = parseNum(getVal(lcSt?.values, 'Distance Above Kernel'));
  const lorpHistory = parseLorpHistoryTable(s.pine_tables);

  // ── Native LORP Backtest Stream (Stage 1, 25 Aug 2026) ──
  // Confirmed key name 'Backtest Stream' via live Data Window screenshot (ETON, 25 Aug 2026).
  // Native codes per LORP_Code_Streams.txt: 1 Long, -1 Short, 2 Long Exit, -2 Short Exit,
  // 3 Upward First Pullback, -3 Downward First Pullback, 4/5 Standard/Strong Downward MR,
  // -4/-5 Standard/Strong Upward MR. 6/-6 seen live but UNCONFIRMED — flagged, not routed.
  // Routing (confirmed with David 25 Aug 2026): Trend table = 1/-1 only. Pullback table =
  // 3/-3 (First Pullback) AND 4/5/-4/-5 (Mean Reversion). First column = label, not raw code.
  const backtestStream = parseNum(getVal(lcSt?.values, 'Backtest Stream'));
  const lorpNativeLabel =
    backtestStream === 1  ? 'LORP Long'
  : backtestStream === -1 ? 'LORP Short'
  : backtestStream === 2  ? 'Long Exit'
  : backtestStream === -2 ? 'Short Exit'
  : backtestStream === 3  ? 'Upward First Pullback'
  : backtestStream === -3 ? 'Downward First Pullback'
  : backtestStream === 4  ? 'Standard Downward MR'
  : backtestStream === 5  ? 'Strong Downward MR'
  : backtestStream === -4 ? 'Standard Upward MR'
  : backtestStream === -5 ? 'Strong Upward MR'
  : (backtestStream === 6 || backtestStream === -6) ? 'Unclassified (±6)'
  : null;
  const lorpNativeTable =
    (backtestStream === 1 || backtestStream === -1) ? 'Trend'
  : (backtestStream === 3 || backtestStream === -3 || backtestStream === 4
     || backtestStream === 5 || backtestStream === -4 || backtestStream === -5) ? 'Pullback'
  : null;  // exits, unclassified ±6, and 0/na never populate a table row

  // reversion-now for LORP classification (Jul 2026); adx/diPlus/diMinus already read above
  const revDownNow = (() => { const a = parseNum(lcSt?.values?.['15']), b = parseNum(lcSt?.values?.['16']); return (a != null && Math.abs(a) > 0) || (b != null && Math.abs(b) > 0); })();
  // LC envelope (indicator's own "too far" band) — flags an EXTENDED long as a look-closer cue.
  // NOT the Mean Reversion Down signal (those plotchar flags don't surface reliably in the data
  // window — vet with confluence_check.py). Kernel-layer value: repaints on history, live read only.
  const upperEnvFar    = parseNum(getVal(lcSt?.values, 'Upper Envelope: Far'));
  const lowerEnvFar    = parseNum(getVal(lcSt?.values, 'Lower Envelope: Far'));
  const upperEnvNear   = parseNum(getVal(lcSt?.values, 'Upper Envelope: Near'));
  const upperEnvAvg    = parseNum(getVal(lcSt?.values, 'Upper Envelope: Average'));
  const lowerEnvNear   = parseNum(getVal(lcSt?.values, 'Lower Envelope: Near'));
  const lowerEnvAvg    = parseNum(getVal(lcSt?.values, 'Lower Envelope: Average'));
  const extendedAbove  = (price != null && upperEnvFar != null) ? price > upperEnvFar : null;
  // LC Premium signal keys — exact match only (key absent or 0 when no signal).
  // Buy/Sell/StopBuy/StopSell contain the signal price when active, empty otherwise.
  // Must use hasOwnProperty — fuzzy getVal('Buy') would match 'StopBuy' as a fallback.
  const _lcVals    = lcSt?.values ?? {};
  const lcBuy      = Object.prototype.hasOwnProperty.call(_lcVals, 'Buy')      ? parseNum(_lcVals['Buy'])      : null;
  const lcSell     = Object.prototype.hasOwnProperty.call(_lcVals, 'Sell')     ? parseNum(_lcVals['Sell'])     : null;
  const lcStopBuy  = Object.prototype.hasOwnProperty.call(_lcVals, 'StopBuy')  ? parseNum(_lcVals['StopBuy'])  : null;
  const lcStopSell = Object.prototype.hasOwnProperty.call(_lcVals, 'StopSell') ? parseNum(_lcVals['StopSell']) : null;
  // Valid LORP entry signal: Buy > 0 only. StopBuy/StopSell are EXIT signals — confirmed by
  // the persistent-watch updater, which treats lcStopBuy>0 as 'Exited: StopBuy fired'. Counting
  // StopBuy as a buy made a closed/extended position read as a fresh entry for days after it
  // ran (e.g. BIRK: Buy=∅, StopBuy=49.28 still populated, Dist 2.23 = extended). Entry = Buy/Sell.
  const lorpBuySignal  = (lcBuy  != null && lcBuy  > 0);
  const lorpSellSignal = (lcSell != null && lcSell > 0);

  // ── CE (Confluence Engine) signals — read by header name, not column position ──
  // 'Buy Label'  → CE Buy signal  (non-zero = fired this bar)
  // 'Sell Label' → CE Sell signal (non-zero = fired this bar)
  // Active CE Buy = Buy Label fired more recently than Sell Label.
  // From a single CDP snapshot we can only detect "fired this bar". If the indicator
  // holds the value for multiple bars, the 2-bar window described below will work naturally.
  const ceBuyRaw    = parseNum(_lcVals['Buy Label']);
  const ceSellRaw   = parseNum(_lcVals['Sell Label']);
  const ceBuyFired  = ceBuyRaw  != null && ceBuyRaw  > 0;
  const ceSellFired = ceSellRaw != null && ceSellRaw > 0;
  // Active CE Buy: Buy Label fired this bar AND Sell Label has NOT fired this bar
  const ceBuyActive  = ceBuyFired && !ceSellFired;
  const ceSellActive = ceSellFired && !ceBuyFired;

  // ── CCI signals — separate 'CCI_S' indicator on the LORP layout ──
  // Read by header name, not column position.
  // ⚠️ "Fired within last 2 bars" relies on the indicator holding its output value
  // for at least 2 bars. From a single CDP snapshot, value > 0 = fired on current bar.
  const cciSt         = getStudy(studies, 'CCI_S');
  const _cciVals      = cciSt?.values ?? {};
  const cciOSEntryRaw = parseNum(_cciVals['Enter Long (into OS)']);
  const cciOSExitRaw  = parseNum(_cciVals['Exit Long (recover OS — long entry)']);
  const cciOBEntryRaw = parseNum(_cciVals['Enter Short (into OB)']);
  const cciOBExitRaw  = parseNum(_cciVals['Exit Short (fall from OB — fade)']);

  const cciOSEntry = cciOSEntryRaw != null && cciOSEntryRaw > 0;  // CCI OS entry — Enter Long into OS
  const cciOSExit  = cciOSExitRaw  != null && cciOSExitRaw  > 0;  // CCI OS exit confirmation
  const cciOBEntry = cciOBEntryRaw != null && cciOBEntryRaw > 0;  // CCI OB entry — Enter Short into OB
  const cciOBExit  = cciOBExitRaw  != null && cciOBExitRaw  > 0;  // CCI OB exit confirmation

  // ── Derived LORP + CCI confluence states ──
  // Pre-entry CCI flag: Enter Long (into OS) fired within last 2 bars AND no LORP Buy signal yet
  const cciPreEntryLong  = cciOSEntry && !lorpBuySignal;
  // CCI confirmation long: Exit Long (recover OS) fired same day or within 1 bar of LORP Buy
  const cciConfirmLong   = cciOSExit  && lorpBuySignal;
  // CCI pre-entry short / confirmation short (context only — LORP is long-only)
  const cciPreEntryShort = cciOBEntry;
  const cciConfirmShort  = cciOBExit;

  // Entry type — TV AI recommended thresholds (adopted May 2026):
  // Pullback: 0.00–0.50 (price touching/inside kernel)
  // Trend:    0.50–1.50 (price above kernel, not extended)
  // Breakout: 1.50+     (price launching from kernel)
  // LORP classification — REBUILT Jul 2026 (approach B, saved-brief history).
  //   Pullback: LC reversion-Down (Standard/Strong) within last 4 briefs — OVERRIDES all else.
  //   Breakout: ADX>25 & rising(2b) · RVOL>1.2 · D+ rising(2b) · raw ATR>2 · MACD>0.
  //   Trend:    not Pullback/Breakout · ADX>20 · MACD>0 · RVOL>0.8.  Else '—'.
  //   ("MACD>0" uses macdPos = MACD above zero line, which the LORP screener already gates on;
  //    say if you meant MACD-vs-Signal instead.)
  const _revWindow = revDownRecentMap[s.symbol] === true || revDownNow === true;  // reversion within 4 bars up to & incl. the entry bar
  const _adx2 = adx2BackMap[s.symbol], _dip2 = diPlus2BackMap[s.symbol];
  const _adxRising = (adx != null && _adx2 != null) ? adx > _adx2 : false;
  const _dipRising = (diPlus != null && _dip2 != null) ? diPlus > _dip2 : false;
  const _macd0Pos  = (macd != null && macd > 0);
  const _isPullback = (lorpBuySignal === true) && _revWindow;  // LC entry is PRIMARY; reversion (incl. entry bar) sub-classifies it
  // David (28 Aug 2026): RVOL threshold loosened 2 -> 1.2. Note: this is the Breakout
  // classification's RVOL gate — the only RVOL>2 threshold anywhere in this file.
  // Breakout folds into the Trend stream (not Pullback) in the current table split.
  const _isBreakout = !_isPullback && adx != null && adx > 25 && _adxRising
                      && rvol != null && rvol > 1.2 && _dipRising
                      && atrRaw != null && atrRaw > 2 && _macd0Pos;
  const _isTrend    = !_isPullback && !_isBreakout && adx != null && adx > 20 && _macd0Pos && rvol != null && rvol > 0.8;
  const entryType = distFromKernel == null ? 'No LC data'
    : _isPullback ? 'Pullback 🔄'
    : _isBreakout ? 'Breakout 🚀'
    : _isTrend    ? 'Trend ↗'
    : '—';

  // ════════════════════════════════════════════════════════════════
  // LORP — Screener pre-filters already applied (ATR 1-5%, MACD>0,
  // EMA21>EMA34, Vol>500K, RelVol>0.8, Price>EMA34, Aroon Down<30%, RSI 45-75)
  // Brief shows ALL tickers — no additional filtering applied here.
  // Contextual columns from chart indicators for manual judgment only.
  // ════════════════════════════════════════════════════════════════
  const aboveEMA50       = price != null && ma1 != null ? price > ma1 : null;
  const ema50AboveSMA200 = ma1   != null && ma2 != null ? ma1   > ma2 : null;
  const aboveSMA200      = price != null && ma2 != null ? price > ma2 : null;
  const macdPos          = macd  != null ? macd > 0 : null;
  const aroonPos         = aroon != null ? aroon > 0 : null;
  const vdPos            = vd    != null ? vd > 0 : null;

  const ema50pct  = pct(price, ma1);
  const sma200pct = pct(price, ma2);

  const ema50Detail  = ma1 != null ? `P:${price?.toFixed(2)} EMA50:${ma1.toFixed(2)} (${ema50pct != null ? sign(ema50pct) + ema50pct.toFixed(1) : '?'}%)` : 'EMA50 n/a';
  const sma200Detail = ma2 != null ? `P:${price?.toFixed(2)} SMA200:${ma2.toFixed(2)} (${sma200pct != null ? sign(sma200pct) + sma200pct.toFixed(1) : '?'}%)` : 'SMA200 n/a';

  const aroonCtxLORP = aroon != null
    ? aroon > 50  ? `${aroon.toFixed(1)} — strong uptrend`
    : aroon > 0   ? `${aroon.toFixed(1)} — mild uptrend`
    : aroon === 0 ? `${aroon.toFixed(1)} — neutral`
    : `${aroon.toFixed(1)} — downtrend present`
    : 'n/a';

  const vdCtxLORP = vd != null
    ? vd > 0 ? 'Net buy pressure ✓' : vd < 0 ? 'Net sell pressure ⚠️' : 'Neutral'
    : 'n/a';

  const rvolCtx = rvol != null
    ? (rvol < 0.75 ? `${rvol.toFixed(0)} ⚠️ low` : `${rvol.toFixed(0)}`)
    : 'n/a';

  const bbPctCtx = bbPct != null
    ? bbPct > 1.0  ? `%B ${bbPct.toFixed(2)} — above upper band`
    : bbPct >= 0.5 ? `%B ${bbPct.toFixed(2)} ✓ upper half`
    : bbPct >= 0.0 ? `%B ${bbPct.toFixed(2)} ⚠️ lower half`
    : `%B ${bbPct.toFixed(2)} — below lower band`
    : 'n/a';

  const wrbCtx = wrbInPrior === true ? 'WRB in prior 5 bars ✓'
    : wrbInPrior === false ? 'No WRB'
    : 'n/a';

  const atrCtxOf = v => v != null
    ? v > 5  ? `${v.toFixed(2)}% [HIGH RISK]`
    : v >= 3 ? `${v.toFixed(2)}% ⚠️ elevated`
    : `${v.toFixed(2)}% ✓`
    : 'n/a';
  let atrCtxLORP = atrCtxOf(atrPct);

  // All tickers pass — Screener is the gate
  const strategy = 'LORP';
  // 19 Oct 2026: price-based Dip + CAP Strong Demand recency (context columns)
  let dip = lorpDip(s.bars);
  if (dip && price != null && Math.abs(dip.lastClose - price) / price > 0.03) dip = null; // bars from wrong symbol/stale
  const sdAgo = (capStrongDemand != null && capStrongDemand > 0) ? 0 : (sdAgoMap[s.symbol] ?? null);
  // 24 Nov 2026: LORP Pattern column now reads "Candlestick Patterns Identified" (David: agrees with
  // the STB better for LORP). Signal-bar candle patterns, 1 = fired. SID keeps SID Pattern Finder.
  // Bullish first (🟢), then bearish (🔴), then neutral (Doji/Hammer/Inverted Hammer as plotted white).
  const patSt = getStudy(studies, 'Candlestick Patterns Identified', 'Candlestick Patterns');
  // 12 Dec 2026: + Abandoned Baby (both) and Dark Cloud Cover from Candlestick Patterns Identified – SID v1.0 (absent = ignored).
  const CANDLE_BULL = ['Bullish Engulfing', 'Morning Star', 'Bullish Kicker', 'Piercing Line', 'Bullish Harami', 'Bullish Belt', 'Bullish Abandoned Baby'];
  const CANDLE_BEAR = ['Bearish Engulfing', 'Evening Star', 'Bearish Kicker', 'Bearish Harami', 'Hanging Man', 'Shooting Star', 'Dark Cloud Cover', 'Bearish Abandoned Baby'];
  const CANDLE_NEUT = ['Hammer', 'Inverted Hammer', 'Doji'];
  const fired = k => { const v = parseNum(getVal(patSt?.values, k)); return v != null && v !== 0; };
  const pfSt = getStudy(studies, 'SID Pattern Finder', 'SID Patterns');
  const PF_NAMES = { 1: 'H&S', 2: 'INV H&S', 3: 'Dbl Top', 4: 'Dbl Bottom' };
  const pattern = patSt ? (() => {
    const out = [
      ...CANDLE_BULL.filter(fired).map(k => '🟢 ' + k),
      ...CANDLE_BEAR.filter(fired).map(k => '🔴 ' + k),
      ...CANDLE_NEUT.filter(fired),
    ];
    return out.length ? out.join(', ') : 'none';
  })()
    // fallback: SID Pattern Finder (most recent pattern in last 20 bars) when Candlestick is off the chart
    : pfSt ? (() => {
      const k = parseNum(getVal(pfSt.values, 'Recent Pattern Kind'));
      const b = parseNum(getVal(pfSt.values, 'Recent Pattern Bars'));
      const st = parseNum(getVal(pfSt.values, 'Recent Pattern State'));
      return (k != null && k > 0 && PF_NAMES[k]) ? `${PF_NAMES[k]}${st === 0 ? ' (forming)' : ''}${b != null ? ' ' + b + 'b' : ''}` : 'none';
    })()
    : null;

  // 10 Nov 2026: bar-based ATR(14, Wilder) + last bar range from the captured OHLC bars, so the
  // Bar column works even when the ATR SL study is missing from the scan. Bars = [t,o,h,l,c].
  let barRangeAtr = null;
  if (Array.isArray(s.bars) && s.bars.length >= 16) {
    const B = s.bars, n = 14;
    const tr = i => Math.max(B[i][2] - B[i][3], Math.abs(B[i][2] - B[i-1][4]), Math.abs(B[i][3] - B[i-1][4]));
    let atr = 0; for (let i = 1; i <= n; i++) atr += tr(i); atr /= n;
    for (let i = n + 1; i < B.length; i++) atr = (atr * (n - 1) + tr(i)) / n;
    const L = B[B.length - 1];
    const fresh = price == null || Math.abs(L[4] - price) / price <= 0.03;   // same guard as Dip
    if (atr > 0 && fresh) {
      barRangeAtr = (L[2] - L[3]) / atr;
      if (atrRaw == null) atrRaw = atr;
      if (atrPct == null && L[4] > 0) { atrPct = atr / L[4] * 100; atrCtxLORP = atrCtxOf(atrPct); }
    }
  }

  return {
    sym: s.symbol, price, strategy, barRangeAtr,
    // LORP context
    aboveEMA50, ema50Detail, aboveSMA200, sma200Detail,
    ema50AboveSMA200, macdPos, aroonPos, aroonCtxLORP,
    vdPos, vdCtxLORP, rvol, rvolDir: rvolDirOf(rvolSt), rvolCtx, atrCtxLORP,
    bbPct, bbPctCtx, wrbInPrior, wrbPrior, wrbCtx,
    ma1, ma2,
    // LC Premium kernel values
    kernelVal, distFromKernel, distAboveKernel, entryType, lorpHistory,
    upperEnvNear, upperEnvAvg, upperEnvFar, lowerEnvNear, lowerEnvAvg, lowerEnvFar, extendedAbove,
    // Native LORP Backtest Stream (Stage 1, 25 Aug 2026) — raw code, label, table routing
    backtestStream, lorpNativeLabel, lorpNativeTable,
    // LC Premium signal keys (null = key absent / no signal on this bar)
    lcBuy, lcSell, lcStopBuy, lcStopSell, lorpBuySignal, lorpSellSignal,
    // CE signals (Buy Label / Sell Label from LC Premium)
    ceBuyRaw, ceSellRaw, ceBuyFired, ceSellFired, ceBuyActive, ceSellActive,
    // CCI signals (Enter/Exit Long OS · Enter/Exit Short OB from LC Premium)
    cciOSEntryRaw, cciOSExitRaw, cciOBEntryRaw, cciOBExitRaw,
    cciOSEntry, cciOSExit, cciOBEntry, cciOBExit,
    // Derived CCI confluence states
    cciPreEntryLong, cciConfirmLong, cciPreEntryShort, cciConfirmShort,
    // Aroon [BigBeluga] signal columns
    aroonLong, aroonShort, aroonLongChart, aroonShortChart,
    // WaveTrend 3D dot markers
    wtBullCross, wtBearCross,
    // GP Zone flag (null if indicator not on LORP chart)
    gpFlag, gpTop, gpBot,
    // Pocket Pivot
    pocketPivot,
    // New indicators (May 2026 LORP layout)
    capDemandFired, capSupplyFired, capClimaxDemand, capClimaxSupply, capStrongDemand, capStrongSupply,
    capSupBot, capSupTop, capDemTop, capDemBot,
    avwapAboveCount, avwapDistances,
    chandStop,
    dip, sdAgo, pattern,
    // Raw numeric values
    macd, macdSig, aroon, aroonSignal, ema50pct, sma200pct,
    adx, diPlus, diMinus, vd, atrPct, atrRaw,
    // Quote data
    high: s.quote?.high,
    low:  s.quote?.low,
    open: s.quote?.open,
  };
});

// ── Process Pullback results (from PULLBACK layout scan) ──
// PULLBACK SCREENER + PULLBACK BRIEF tickers scanned on the PULLBACK layout
const pbBrief = pullbackBriefFile && fs.existsSync(pullbackBriefFile)
  ? loadFirstJSON(pullbackBriefFile)
  : null;
const pbRaw = pbBrief?.symbols_scanned ?? [];
const pbHasData = Array.isArray(pbRaw) && pbRaw.length > 0 && !pbRaw[0]?.layout_error;

const pbProcessed = pbHasData ? pbRaw.map(s => {
  if (s.error) return { sym: s.symbol, error: s.error };
  const studies = s.indicators?.studies || [];
  const price   = s.quote?.last;

  const slingShot = getStudy(studies, 'CM_SlingShotSystem', 'SlingShotSystem', 'Sling Shot');
  const booker    = getStudy(studies, 'ADX + EMA21 Trend Setup', 'Booker Method', 'EMA21 Trend Setup');
  const gpSt      = getStudy(studies, 'GP Zone Exporter', 'GP Zone', 'GP_Zone');
  const ppSt      = getStudy(studies, 'Pocket Pivot');
  const rvolSt    = getStudy(studies, 'RVOL + Volume Z-Score', 'RVOL Ratio', 'RVOL');
  const vdSt      = getStudy(studies, 'Volume Delta');
  const wrbSt     = getStudy(studies, 'WRB Confluence');
  const capStPB   = getStudy(studies, 'CAP Tools Supplement');

  // EMA38 (upper/fast band) and EMA62 (lower/slow band) from SlingShotSystem
  // CM_SlingShotSystem plots SLOW MA first, FAST MA second — both labeled 'Slow MA' in the
  // data window. data.js stores values by numeric index (String(i)) to preserve both.
  // Confirmed: index '1' = EMA38 (fast/upper), index '0' = EMA62 (slow/lower).
  // Named keys kept as fallback for forward compatibility.
  // CM_SlingShotSystem — both bands labeled 'Slow MA' in the data window (duplicate title bug)
  // Index-based lookup is the only reliable method — confirmed May 2026
  // Index '1' = EMA38 (fast/upper band), index '0' = EMA62 (slow/lower band)
  const ema38 = parseNum(getVal(slingShot?.values, '1'));
  const ema62 = parseNum(getVal(slingShot?.values, '0'));

  // From Booker Method indicator
  const ema21     = parseNum(getVal(booker?.values, 'EMA 21', 'EMA21', 'EMA_21'));
  const pb_flag   = parseNum(getVal(booker?.values, 'Pullback', 'PB Flag', 'pb_flag')) >= 1 ? 1 : 0;
  const up_arrow  = parseNum(getVal(booker?.values, 'Breakout', 'Up Arrow', 'Conservative', 'up_arrow')) >= 1 ? 1 : 0;
  const buy_entry = parseNum(getVal(booker?.values, 'Buy Entry', 'Entry', 'buy_entry', 'Breakout'));

  // GP Zone
  const gpFlag = parseNum(getVal(gpSt?.values, 'GP_Flag', 'GP Flag', 'GP flag'));
  const gpTop  = parseNum(getVal(gpSt?.values, 'GP_Top',  'GP Top'));
  const gpBot  = parseNum(getVal(gpSt?.values, 'GP_Bot',  'GP Bot'));

  // Pocket Pivot
  const ppFlag = parseNum(getVal(ppSt?.values, 'Pocket Pivot', 'PP', 'pp_flag'));

  // ATR from WRB for GP proximity
  const atr = parseNum(getVal(wrbSt?.values, 'ATR(14)', 'ATR', 'atr'));

  // RVOL
  let rvol = null;
  if (rvolSt) {
    const rawVol = parseVolStr(getVal(rvolSt.values, 'Volume'));
    const smaVol = parseVolStr(getVal(rvolSt.values, 'SMA(Volume)', 'SMA Volume'));
    if (rawVol != null && smaVol != null && smaVol > 0) {
      rvol = rawVol / smaVol;
    } else {
      rvol = parseNum(getVal(rvolSt.values, 'RVOL ratio', 'RVOL Ratio', 'RVOL', 'ratio'));
    }
  }

  // Volume Delta
  const vd = parseVD(getVal(vdSt?.values, 'Volume Delta', 'Vol Delta', 'Delta'));
  const vdPos = vd != null ? vd > 0 : null;

  // Band slope check: ema38 > ema62 (upper band above lower band)
  const bandValid = ema38 != null && ema62 != null ? ema38 > ema62 : null;

  // CAP Tools Supplement — visual reference (Climax/Strong Demand+Supply)
  const pbCapClimaxDemand = parseNum(getVal(capStPB?.values, 'Climax Demand'));
  const pbCapClimaxSupply = parseNum(getVal(capStPB?.values, 'Climax Supply'));
  const pbCapStrongDemand = parseNum(getVal(capStPB?.values, 'Strong Demand'));
  const pbCapStrongSupply = parseNum(getVal(capStPB?.values, 'Strong Supply'));
  const pbCapDemand = pbCapClimaxDemand > 0 || pbCapStrongDemand > 0;
  const pbCapSupply = pbCapClimaxSupply > 0 || pbCapStrongSupply > 0;

  return {
    sym: s.symbol, price,
    ema38, ema62, ema21,
    pb_flag, up_arrow, buy_entry,
    gpFlag, gpTop, gpBot,
    ppFlag, atr,
    rvol, rvolDir: rvolDirOf(rvolSt), vd, vdPos,
    bandValid,
    pbCapDemand, pbCapSupply, pbCapClimaxDemand, pbCapClimaxSupply, pbCapStrongDemand, pbCapStrongSupply,
  };
}) : [];

// ── Process ADX Breakout results (from dedicated ADX BREAKOUT layout scan) ──
// ADX BREAKOUT SCREENER + ADX BREAKOUT BRIEF tickers scanned on the ADX Breakout layout.
// "Rob Booker - ADX Breakout DM Final" provides Box Upper/Lower consolidation range.
const adxBriefRaw = adxBriefFile && fs.existsSync(adxBriefFile)
  ? loadFirstJSON(adxBriefFile)
  : null;
const adxRawSyms = adxBriefRaw?.symbols_scanned ?? [];

const adxPageMap = {}; // sym → { bbwp, bbwpMa, basis, bbwp, bookerQualUp, bookerQualDown, adx, diPlus, diMinus, rvol, vd, gpFlag, price }
adxRawSyms.forEach(s => {
  if (s.error) return;
  const studies = s.indicators?.studies || [];
  const price   = s.quote?.last;

  const bookerAdx  = getStudy(studies, 'Rob Booker - ADX Continuation DM', 'ADX Continuation DM', 'Rob Booker - ADX Breakout DM Final', 'ADX Breakout DM');
  const bookerQV   = getStudy(studies, 'Rob Booker-Quality Volume Breakout', 'Quality Volume Breakout');
  const adxSt      = getStudy(studies, 'ADX and DI', 'Average Directional Index', 'ADX');
  const gpSt       = getStudy(studies, 'GP Zone Exporter', 'GP Zone');
  const rvolSt     = getStudy(studies, 'RVOL + Volume Z-Score', 'RVOL Ratio', 'RVOL');
  const vdSt       = getStudy(studies, 'Volume Delta');
  const atrSt      = getStudy(studies, 'Average True Range', 'ATR');
  // Bollinger Bands — provides Basis (SMA20), Upper, Lower
  const bbSt       = getStudy(studies, 'Bollinger Bands');
  // BBWP — Bollinger Band Width Percentile; try common indicator name variants
  const bbwpSt     = getStudy(studies, 'BBWP', 'BB Width Percentile', 'Bollinger Band Width Percentile', 'BBW Percentile');

  const boxUpper      = parseNum(getVal(bookerAdx?.values, 'Box Upper (Active)', 'Box Upper', '0'));
  const boxLower      = parseNum(getVal(bookerAdx?.values, 'Box Lower (Active)', 'Box Lower', '1'));
  const bookerQualUp  = parseNum(getVal(bookerQV?.values,  'Booker Quality Up',   '0'));
  const bookerQualDown= parseNum(getVal(bookerQV?.values,  'Booker Quality Down',  '1'));

  const adx    = parseNum(getVal(adxSt?.values, 'ADX', 'adx', '2'));
  const diPlus = parseNum(getVal(adxSt?.values, 'DI+', '0'));
  const diMinus= parseNum(getVal(adxSt?.values, 'DI-', '1'));

  // GP Zone
  const gpFlag = parseNum(getVal(gpSt?.values, 'GP_Flag', 'GP Flag', '0'));

  // RVOL: "RVOL + Volume Z-Score (Textbook)" exports raw volumes, not ratio — compute it
  let rvol = null;
  if (rvolSt) {
    const rawVol = parseVolStr(getVal(rvolSt.values, 'Volume', 'Volume|0'));
    const smaVol = parseVolStr(getVal(rvolSt.values, 'SMA(Volume)', 'SMA(Volume)|4'));
    if (rawVol != null && smaVol != null && smaVol > 0) rvol = rawVol / smaVol;
  }

  const vd    = parseVD(getVal(vdSt?.values, 'Volume Delta', 'Vol Delta', 'Delta'));

  // ATR: "Average True Range" — kept for potential future use
  const atrVal     = parseNum(getVal(atrSt?.values, 'ATR', '0'));
  const boxRangeATR = (boxUpper != null && boxLower != null && atrVal != null && atrVal > 0)
    ? (boxUpper - boxLower) / atrVal
    : null;

  // Bollinger Bands: Basis = SMA20 centre line
  const basis   = parseNum(getVal(bbSt?.values, 'Basis'));

  // BBWP: primary coiling/extended filter
  const bbwp   = parseNum(getVal(bbwpSt?.values, 'BBWP'));
  const bbwpMa = parseNum(getVal(bbwpSt?.values, 'MA'));

  adxPageMap[s.symbol] = { price, boxUpper, boxLower, boxRangeATR, atrVal, bookerQualUp, bookerQualDown, adx, diPlus, diMinus, rvol, rvolDir: rvolDirOf(rvolSt), vd, gpFlag, basis, bbwp, bbwpMa };
});

// ── Output mode flags ────────────────────────────────────────────
// Default: clean table output  |  --verbose: original detailed format
const VERBOSE = process.argv.includes('--verbose') || process.argv.includes('-v');

// ── Shared signal sets (used by both output modes) ───────────────
const ts = new Date(brief.generated_at).toLocaleString('en-AU', { timeZone: 'Australia/Brisbane' });

// LORP signals — sourced from LORP Confluence v1.4 indicator flags
const lorp      = results.filter(r => r.strategy === 'LORP');
const lorpWatch = results.filter(r => r.strategy === 'LORP_WATCH');

// ── 19 Oct 2026: LORP signal log — repaint-proof record of every LC Buy the brief sees ──
//   LC Buys vanish from chart history (31 of 41 live trades, 19 Oct check), so backtests on
//   the historical Buy column are biased. This file is the clean test set going forward.
//   One row per (brief date, symbol); re-running the same day does not duplicate rows.
try {
  const logPath = path.join(__dirname, '..', 'data', 'lorp_signal_log.csv');
  const bd = (briefFile.match(/brief-(\d{4}-\d{2}-\d{2})/) || [])[1] || new Date().toISOString().slice(0, 10);
  const hdr = 'brief_date,symbol,price,native_label,entry_type,structure,pattern,sd_ago,extended_above,macd0,dist_kernel,adx,rvol,src\n';
  if (!fs.existsSync(path.dirname(logPath))) fs.mkdirSync(path.dirname(logPath), { recursive: true });
  const existing = fs.existsSync(logPath) ? fs.readFileSync(logPath, 'utf8') : hdr;
  const seen = new Set(existing.split('\n').slice(1).map(l => l.split(',').slice(0, 2).join(',')));
  const q = v => v == null ? '' : String(v).replace(/,/g, ';');
  const n2 = v => v == null || Number.isNaN(v) ? '' : Number(v).toFixed(2);
  const rows = lorp.filter(r => r.lorpBuySignal === true && !seen.has(`${bd},${r.sym}`)).map(r => [
    bd, r.sym, n2(r.price), q(r.lorpNativeLabel), q(r.entryType),
    r.dip ? r.dip.cls : '', q(r.pattern),
    r.sdAgo ?? '', r.extendedAbove === true ? 1 : 0,
    (r.macd != null && r.macdSig != null) ? n2(r.macd - r.macdSig) : '', n2(r.distFromKernel), n2(r.adx), n2(r.rvol), q(normalizeSrc(r)),
  ].join(','));
  fs.writeFileSync(logPath, existing + (rows.length ? rows.join('\n') + '\n' : ''), 'utf8');
  process.stderr.write(`[lorp-log] ${rows.length} new LC Buy rows -> ${logPath}\n`);
} catch (e) { process.stderr.write(`[lorp-log] skipped: ${e.message}\n`); }
// ── ADX Breakout BBWP split ───────────────────────────────────────────────────
// Primary filter: BBWP ≤ 5 = coiling, BBWP ≥ 98 = extended, 6–97 = ignored.
// Falls back to ADX < 18 if BBWP indicator is not on the layout.
// Falls back to LORP scan data if no dedicated ADX scan was run at all.
const adxHasDedicatedScan = Object.keys(adxPageMap).length > 0;
const adxHasBBWP = adxHasDedicatedScan && Object.values(adxPageMap).some(r => r.bbwp != null);

// CONTINUATION screen (was coiling): trending name (ADX >= 25), DI confirms direction,
// and price has broken the box. Matches ADX Continuation DM (isBuyValid/isSellValid).
// The 25-40 band cap is applied upstream by the TV Screener, so the brief only floors at 25.
const ADX_TREND = 25;
const adxCoiling = (() => {
  if (!adxHasDedicatedScan) {
    process.stderr.write('[adx] No dedicated ADX scan — falling back to LORP scan (ADX>=25 + DI, no box)\n');
    return results.filter(r => !r.error && r.adx != null && r.adx >= ADX_TREND
      && r.diPlus != null && r.diMinus != null && r.diPlus !== r.diMinus
      && adxUniverseSet.has(r.sym));
  }
  return Object.entries(adxPageMap)
    .filter(([sym, r]) => adxUniverseSet.has(sym) && r.adx != null && r.adx >= ADX_TREND
      && r.diPlus != null && r.diMinus != null && r.price != null
      && r.boxUpper != null && r.boxLower != null
      && ((r.price > r.boxUpper && r.diPlus > r.diMinus)     // long continuation breakout
       || (r.price < r.boxLower && r.diMinus > r.diPlus)))   // short continuation breakout
    .map(([sym, r]) => ({ sym, ...r }));
})();

const adxExtended = adxHasBBWP
  ? Object.entries(adxPageMap)
      .filter(([sym, r]) => adxUniverseSet.has(sym) && r.bbwp != null && r.bbwp >= 98)
      .map(([sym, r]) => ({ sym, ...r }))
  : [];

// Combined set — used by alsoTag(_adxCoilSyms) and secondary references
const adxCoilingAll = [...adxCoiling, ...adxExtended];
const lorpSymSet = new Set(lorp.map(r => r.sym));
// ── Stage classifier for Pullback v2.0 ──
function classifyStage(r) {
  const { price, ema38, ema62, ema21, pb_flag, up_arrow, buy_entry } = r;
  const inBand = price != null && ema62 != null && ema38 != null
    ? price >= ema62 && price <= ema38
    : false;
  const pctAboveEma21 = price != null && ema21 != null && ema21 > 0
    ? (price - ema21) / ema21 * 100
    : null;

  // Entry gate: price must be at or above EMA21 (non-negative %). A negative %
  // means price has pushed back DOWN through EMA21 — a broken pullback, not a
  // valid long entry, so it is not classified as Stage 3.
  const aboveEma21 = pctAboveEma21 != null && pctAboveEma21 >= 0;

  // Stage 3 split (point #2): Breakout (up_arrow signal) vs In-Band (price in
  // EMA38/EMA62 band). Both require price at/above EMA21.
  if (up_arrow === 1 && aboveEma21) {
    return {
      stage: 3,
      kind: 'breakout',
      label: '🟢 BREAKOUT',
      detail: buy_entry != null && buy_entry > 0 ? `Entry $${buy_entry.toFixed(2)}` : 'Breakout',
      pctAboveEma21,
    };
  }
  if (inBand && aboveEma21) {
    return {
      stage: 3,
      kind: 'inband',
      label: '🔵 IN-BAND',
      detail: 'In EMA38/62 band',
      pctAboveEma21,
    };
  }
  if (pb_flag === 1 && pctAboveEma21 != null && pctAboveEma21 >= 0 && pctAboveEma21 <= 3.0) {
    return {
      stage: 2,
      label: '🟠 EMA21',
      detail: `${pctAboveEma21.toFixed(1)}% above EMA21`,
      pctAboveEma21,
    };
  }
  if (pb_flag === 1) {
    return {
      stage: 1,
      label: '🟡 PB',
      detail: pctAboveEma21 != null ? `${pctAboveEma21.toFixed(1)}% above EMA21` : '',
      pctAboveEma21,
    };
  }
  return {
    stage: 0,
    label: '⬜ WATCH',
    detail: pctAboveEma21 != null ? `${pctAboveEma21.toFixed(1)}% above EMA21` : '',
    pctAboveEma21,
  };
}

// ── GP Zone status for Pullback v2.0 ──
function pbGpStatus(gpFlag, gpTop, gpBot, price, atr) {
  if (gpFlag >= 1) return '⛔ IN ZONE';
  if (gpTop == null || atr == null || atr === 0) return gpTop != null ? '—' : '—';
  const nearThreshold = gpTop + atr;
  const gapR = ((price - gpTop) / atr).toFixed(1);
  if (price <= nearThreshold) return `⚠ NEAR (${gapR}R)`;
  return `✓ ${gapR}R`;
}

// Apply stage classification to all processed tickers
const pbWithStage = pbProcessed
  .filter(r => !r.error)
  .map(r => ({ ...r, stageInfo: classifyStage(r) }));

// Hard gate 1: band inverted (suppress row)
// Hard gate 2: inside GP zone (suppress row, add to invalidated list)
// Section gate: only tickers from PULLBACK SCREENER or PULLBACK BRIEF sections
const pbInvalidatedGP = pbWithStage.filter(r => r.gpFlag >= 1);
const pullbackAll = pbWithStage.filter(r =>
  (pullbackScreenerSet.has(r.sym) || pullbackBriefSet.has(r.sym)) &&  // section gate
  r.bandValid !== false &&   // gate 1: band must not be inverted
  (r.gpFlag == null || r.gpFlag < 1)  // gate 2: not inside GP zone
);

// Pullback-UNIQUE: passes pullback screen but not already in LORP full confluence
const pullbackUnique = pullbackAll.filter(r => !lorpSymSet.has(r.sym));
const neutral   = results.filter(r => r.strategy === 'NEUTRAL');
const errors    = results.filter(r => r.error);

// ── Cross-strategy membership sets (for "Also" column) ──────────────
// SID sets built later (sidLongs/sidShorts defined inside table block) —
// we use deferred sets populated at render time via a closure.
const _sidLongSyms  = new Set();
const _sidShortSyms = new Set();
const _pbStage123   = new Set(pullbackAll.filter(r => r.stageInfo?.stage >= 1).map(r => r.sym));
const _adxCoilSyms  = new Set(adxCoilingAll.map(r => r.sym));
// lorpSymSet already defined above

function alsoTag(sym, excludeStrategy) {
  const tags = [];
  if (excludeStrategy !== 'LORP'     && lorpSymSet.has(sym))   tags.push('LORP');
  if (excludeStrategy !== 'SID_LONG' && _sidLongSyms.has(sym)) tags.push('SID↑');
  if (excludeStrategy !== 'SID_SHORT'&& _sidShortSyms.has(sym))tags.push('SID↓');
  if (excludeStrategy !== 'PB'       && _pbStage123.has(sym))  tags.push('PB');
  if (excludeStrategy !== 'ADX'      && _adxCoilSyms.has(sym)) tags.push('BO');
  return tags.length ? tags.join(' ') : '—';
}

// David (28 Aug 2026): moved here from near the SID section (~line 1700). Function
// hoisting assigns the value only when execution REACHES that line — the old spot ran
// after the LORP table already needed it (LORP prints before SID in the script), so
// baseTicker was still `undefined` when normalizeSrc() called it. True top-level,
// before first use, fixes it regardless of print order. (Second time this exact class
// of bug has bitten this file — see the SID Market Breadth retirement note too.)
function baseTicker(sym) { return sym.includes(':') ? sym.split(':')[1] : sym; }

// 19 Dec 2026 (David): where a ticker came from in the Nightly Merge — STB (SwingTradeBot), TS (TrendSpider), TVX
// (cloud pull). Read from data/ticker_sources.json (written by tools/sbt-nightly-merge/run.sh); the most recent merge day
// in the last 10 that lists the ticker wins. Blank = not from a merge (added by hand, BTW, or older than 10 days).
let _tickerSources = null;
function originTag(sym, strat) {
  if (_tickerSources === null) {
    try { _tickerSources = JSON.parse(require('fs').readFileSync(require('path').join(__dirname, '..', 'data', 'ticker_sources.json'), 'utf8')); }
    catch (_) { _tickerSources = {}; }
  }
  const cutoff = new Date(Date.now() - 10 * 864e5).toISOString().slice(0, 10);
  const bare = baseTicker(String(sym || '')).toUpperCase();
  for (const day of Object.keys(_tickerSources).sort().reverse()) {
    if (day < cutoff) break;
    const m = (_tickerSources[day] || {})[strat] || {};
    const hit = Object.keys(m).find(k => k.toUpperCase() === String(sym).toUpperCase() || baseTicker(k).toUpperCase() === bare);
    if (hit) return m[hit].map(x => x === 'SBT' ? 'STB' : x).join('+');
  }
  return '';
}
const withOrigin = (label, sym, strat) => { const o = originTag(sym, strat); return o ? `${label} · ${o}` : label; };

function normalizeSrc(r) {
  if (r.inBTW) return 'BTW';
  if (r.inSIDScreener || r.inSIDBrief) return 'SID';
  const sec = (tickerSection[baseTicker(r.sym)] || '').toUpperCase();
  if (sec.includes('LORP')) return 'LORP';
  // PB/BO/CAP branches removed (David, 10 Sep 2026) — corresponded to watchlist sections
  // (standalone Pullback/ADX Breakout scans, CAP) retired months ago; dead code paths that
  // no longer actually trigger.
  if (sec.includes('SID')) return 'SID';
  if (sec.includes('BTW')) return 'BTW';
  // Claude (16 Sep 2026): "TV REMIX" (David's tvremix.xyz dashboard picks, added to the
  // watchlist ~15 Sep) fell through to the generic fallback below, which takes the section
  // name's first word -- "TV REMIX".split(' ')[0] = "TV". That's why tickers from this
  // section were showing Src "TV" instead of a watchlist-section tag: it's not a new data
  // source, it's this section going unrecognised. Explicit case, same style as SID/LORP/BTW.
  if (sec.includes('TV REMIX')) return 'TVX';
  return sec ? sec.split(' ')[0] : 'OTHER';
}

function gpCaution(rows) {
  const near = (rows || []).filter(r => r.gpFlag === 1 || r.gpFlag === 2);
  if (!near.length) return;
  console.log('');
  console.log(`> GP zone proximity (invalidation reference): ${near.map(r => `${r.sym} (${r.gpFlag === 2 ? 'IN' : 'NEAR'})`).join(', ')}`);
}

// ── Helpers for table formatting ─────────────────────────────────
function fmt(n, decimals = 2) { return n != null ? n.toFixed(decimals) : '—'; }
function fmtPct(n) { return n != null ? (n >= 0 ? '+' : '') + n.toFixed(1) + '%' : '—'; }
function div(char, n) { return char.repeat(n); }
function gpLabel(gpFlag) {
  if (gpFlag === 2) return '🟢 GP: IN';
  if (gpFlag === 1) return '🟡 GP: NEAR';
  return '';
}

// LORP Confluence v1.2 — Tier 2 breakdown for Watch tickers
// Shows which of the calculable Tier 2 factors are passing or failing
function lorpT2Breakdown(r) {
  const factors = [];
  if (r.bbPct != null) {
    factors.push(r.bbPct > 0.5 ? '%B ✓' : '%B ✗');
  }
  if (r.aroon != null) {
    factors.push(r.aroon > 0 ? 'Aroon ✓' : 'Aroon ✗');
  }
  if (r.macd != null && r.macdSig != null) {
    factors.push(r.macd > r.macdSig ? 'MACD ✓' : 'MACD ✗');
  }
  if (r.rvol != null && r.vdPos != null) {
    factors.push((r.rvol >= 0.8 && r.vdPos === true) ? 'Vol ✓' : 'Vol ✗');
  }
  // WRB removed as a confluence factor (David, 10 Sep 2026): "almost irrelevant... not a factor."
  // r.wrbInPrior is left computed elsewhere (still shown as a raw context column) but no longer
  // contributes to this factor breakdown.
  return factors.length ? factors.join(' · ') : 'breakdown n/a';
}

// ══════════════════════════════════════════════════════════════════
// MARKDOWN OUTPUT (default)
// ══════════════════════════════════════════════════════════════════
if (!VERBOSE) {

  const scanned = results.filter(r => !r.error).length;
  const dateStr = new Date(brief.generated_at).toLocaleString('en-AU', {
    timeZone: 'Australia/Brisbane', weekday: 'short', day: '2-digit',
    month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit',
  });

  // ── Header ──
  console.log(`## 📊 MORNING BRIEF — ${dateStr} · ${scanned} scanned\n`);
  priceRangeNote();   // layout v2 (24 Nov 2026): price-range note under the header

  // ── LORP ──
  console.log('---\n');
  const lorpAll = results.filter(r => !r.error && r.strategy === 'LORP').filter(r => {
  if (isFundOrTrust(r.sym)) { process.stderr.write(`[LORP rejected] ${r.sym}: fund/trust (sector=Miscellaneous), not a real equity for LORP\n`); return false; }
  // David (18 Oct 2026): market-context sections are reference only — indices (IXIC, NDX…) and
  // sector ETFs are not LORP candidates and were padding the Pullback table / Brief Output.
  if (lorpContextOnlySet.has(r.sym)) { process.stderr.write(`[LORP rejected] ${r.sym}: PRE MARKET CHECKLIST / SECTOR ETFS context ticker\n`); return false; }
  return true;
});

  // Split by source section — deduplicate LORP BRIEF against LORP SCREENER
  const lorpScreener = lorpAll.filter(r => lorpScreenerSet.has(r.sym));
  const lorpBriefTickers = lorpAll.filter(r => lorpBriefSet.has(r.sym) && !lorpScreenerSet.has(r.sym));
  const lorpOther = lorpAll.filter(r => !lorpScreenerSet.has(r.sym) && !lorpBriefSet.has(r.sym));

  // Screener comparison — which screener tickers are in the brief?
  const screenerMatched = [...lorpScreenerSet].filter(t => lorpAll.find(r => r.sym === t));
  const screenerMissed  = [...lorpScreenerSet].filter(t => !lorpAll.find(r => r.sym === t));

  const totalLorp = lorpScreener.length + lorpBriefTickers.length;

  // Apply brief-level filters to get true candidate counts.
  // PRECEDENCE: a fired LC entry (Buy) is the anchor — it always passes. RVOL/VD/MACD0 are
  // context that annotate the row, never gates that remove it. Non-fired screener rows still
  // get the RVOL sanity bounds (they're trend candidates, not confirmed entries).
  function applyBriefFilters(tickers) {
    return tickers.filter(r => {
      if (r.lorpBuySignal || r.lorpSellSignal) return true;   // fired entry — never filtered
      if (r.entryType === 'No LC data') return false;
      if (r.rvol != null && r.rvol < 1.0) return false;
      if (r.rvol != null && r.rvol >= 4) return false;
      // Aroon demoted to context only — not a hard filter (redundant with MA stack for LORP)
      return true;
    });
  }
  // Fired LC entries sitting in OTHER watchlist sections (caught now the scan reads all
  // sections). They anchor regardless of section; the Also column tags where they came from.
  const lorpFiredOther = lorpOther.filter(r => r.lorpBuySignal || r.lorpSellSignal);
  const lorpScreenerFiltered = applyBriefFilters(lorpScreener);
  const lorpBriefFiltered    = applyBriefFilters(lorpBriefTickers);
  const lorpFiredOtherFiltered = applyBriefFilters(lorpFiredOther);
  const allLorpFiltered = [...lorpScreenerFiltered, ...lorpBriefFiltered, ...lorpFiredOtherFiltered];
  // Actionable = LONG (LORP is long-only) AND (fired LC Buy / Pullback entry) OR MACD0 in the
  // -1..+2 band. The band keeps near-the-cross momentum and excludes EXTENDED names (MACD0 > 2,
  // e.g. MTZ 6.08) and deep-below (< -1). Extended/out-of-band non-fired rows drop to context.
  const macd0Band = r => { const m = (r.macd != null && r.macdSig != null) ? (r.macd - r.macdSig) : null; return m != null && m >= -1 && m <= 2; };
  const isBuyVD  = r => r.lorpBuySignal === true;  // #1 (Jul 2026): actionable = LC entry signal (VD no longer used as a gate)
  const filteredBuyVD  = allLorpFiltered.filter(isBuyVD).length;
  const filteredSellVD = allLorpFiltered.filter(r => !isBuyVD(r)).length;
  const totalFiltered  = filteredBuyVD + filteredSellVD;

  if (totalFiltered === 0) {
    console.log('**✅ LORP — 0 candidates** *(TV Screener returned no tickers passing brief filters)*\n');
  } else {
    // David (5 Nov 2026): header counts the fired LC rows actually shown — Buys in the table,
    // Sells listed as context (LORP is long-only). Old wording "+N context = no live entry" was misleading.
    const _firedSeen = new Set();
    const _fired = allLorpFiltered.filter(r => (r.lorpBuySignal || r.lorpSellSignal) && !_firedSeen.has(r.sym) && _firedSeen.add(r.sym));
    const _nBuy = _fired.filter(r => r.lorpBuySignal).length, _nSell = _fired.length - _nBuy;
    console.log(`**✅ LORP — ${_nBuy} LC Buy${_nBuy === 1 ? '' : 's'}** *(+${_nSell} LC Sell${_nSell === 1 ? '' : 's'} — context only, LORP is long-only)*`);
    // layout v2 (24 Nov 2026): screener match + LORP Keys block under the LORP heading
    if (lorpScreenerSet.size > 0) {
      console.log(`\n*📊 Screener match: ${screenerMatched.length}/${lorpScreenerSet.size} tickers scanned*`);
      if (screenerMissed.length > 0) console.log(`\n*⚠️ Not in scan: ${screenerMissed.join(' · ')}*`);
    }
    console.log('\n**LORP Keys:**\n');
    console.log('• Every row below is a genuine LC entry. PB/TREND/OTHER/HIST20 uses the revised 7/20-bar price-structure definition; momentum fields are context, not gates.');
    console.log([
      '• Structure (confirmed 2-bar pivots)',
      '• PB = confirmed HH followed by confirmed HL, with the HL no more than 7 completed bars old',
      '• TREND = not PB and price higher than 7 bars ago · OTHER = neither',
      '• HIST20 = the same HH→HL structure is 8–20 bars old',
      '• Pattern = Candlestick Patterns Identified on the signal bar (🟢 bullish · 🔴 bearish) when visible on the LORP chart, otherwise SID Pattern Finder (most recent pattern in the last 20 bars, n bars ago) · blank = none · — = neither visible',
      '• Context only — not gates; the revised structure definition has not yet been outcome-validated.',
    ].join('\n') + '\n');
  }

  function lorpRowCells(r) {
    // Pullback entries: negative VD is expected (pullback IS the selling pressure) — show as note not warning
    const isPullback = r.entryType?.startsWith('Pullback');
    const vdStr = r.vdPos === true  ? 'Buy ✓'
                : r.vdPos === false && isPullback
                  ? `↓ (PB ${r.vd != null ? r.vd.toFixed(0) : ''})`
                : r.vdPos === false ? 'Sell ⚠️'
                : '—';
    const atrStr   = r.atrPct != null ? r.atrPct.toFixed(1) + '%' : '—';
    const rvolStr  = fmtRvol(r.rvol, r.rvolDir);
    const aroonStr = r.aroon != null ? r.aroon.toFixed(0) : '—';
    // MACD0 (MACD vs Signal histogram) — the validated LORP entry gate (flag, not filter).
    // Shows ✓ above / (no marker) below, with histogram value so a narrowing (converging)
    // gap is visible. David (26 Aug 2026): dropped the ⚠️ on negative values — Pullback
    // rows are EXPECTED to be negative here, so a warning glyph was noise, not signal.
    const macd0Str = (r.macd != null && r.macdSig != null)
      ? (r.macd >= r.macdSig ? `✓ ${(r.macd - r.macdSig).toFixed(2)}` : `${(r.macd - r.macdSig).toFixed(2)}`)
      : '—';
    // Cf = context-alignment tally (0–N). NOT validated as predictive (26-trade study:
    // only MACD0 separated winners/losers). Supporting "is everything pointing the same
    // way" colour only — never a gate. Long-bias checks: ADX≥25&DI+>DI-, Aroon>0, RVOL≥1, ATR%<5.
    const cfChecks = [
      (r.adx != null && r.diPlus != null && r.diMinus != null) ? (r.adx >= 25 && r.diPlus > r.diMinus) : null,
      r.aroon  != null ? r.aroon > 0   : null,
      r.rvol   != null ? r.rvol >= 1.0 : null,
      r.atrPct != null ? r.atrPct < 5  : null,
    ].filter(c => c !== null);
    const cfStr = cfChecks.length ? `${cfChecks.filter(c => c).length}/${cfChecks.length}` : '—';
    const wrbStr   = r.wrbInPrior === true ? 'WRB ✓' : r.wrbInPrior === false ? '✗' : '—';
    // Sig column — FRESH signals this bar only. Markers already present for this
    // ticker in the most recent prior brief are filtered as carried-over (held), so
    // indicators that hold their plotted value for ~2 bars (Pocket Pivot, CAP) no
    // longer surface stale fires. Display-layer only — underlying flags are untouched.
    const _prevSig = prevSigMap[r.sym];
    const _fresh   = (code) => !(_prevSig && _prevSig.has(code));
    const sigParts = [];
    let carriedOver = 0;
    const addSig = (cond, code, label) => {
      if (!cond) return;
      if (_fresh(code)) sigParts.push(label);
      else carriedOver++;
    };
    // David (27 Aug 2026): a native +1 code IS a fired LC entry — show 🟢 LC for it too,
    // not just the separately-tracked lorpBuySignal flag (they should usually coincide,
    // but the native code is the authoritative signal per the Trend/Pullback tables).
    addSig(r.lorpBuySignal || r.backtestStream === 1,           'LC',   '🟢 LC');
    addSig(r.lorpSellSignal,                                    'LCs',  '🔴 LC');
    // Aroon [BigBeluga] Sig markers removed (David, 4 Sep 2026) — Aroon being removed
    // from the LORP chart entirely, per the WT3D+OBV/ADX-vs-Aroon confirmation test.
    // Aroon fields (r.aroon, r.aroonLong etc.) are left in place elsewhere in this file
    // since they already degrade gracefully to null/blank once the study is gone from
    // the chart — no crash risk, so not worth the surgery of removing them everywhere.
    addSig(r.pocketPivot === true,                             'PP',   '★ PP');
    addSig(r.capClimaxDemand > 0,                              'CD',   '🔥 CD');
    addSig(r.capStrongDemand > 0,                              'SD',   '💪 SD');
    addSig(r.capClimaxSupply > 0,                              'CS',   '🔥 CS');
    addSig(r.capStrongSupply > 0,                              'SS',   '💪 SS');
    // David (28 Aug 2026): mirrors the exact Trend classification already built into
    // the "ADX and DI for v4 Wilder Table" Pine indicator itself (ADX>20 and DI gap>=5
    // in either direction) — same thresholds, same source study, just read here too.
    // David (10 Sep 2026): ADX threshold 20->25 for consistency with what he considers a
    // genuine "trending" LORP ticker (e.g. BRO was showing the marker below 25, which he
    // flagged as inconsistent).
    addSig(r.adx != null && r.adx > 25 && r.diPlus  != null && r.diMinus != null && (r.diPlus  - r.diMinus) >= 5, 'ADX_U', '🟢 ADX');
    addSig(r.adx != null && r.adx > 25 && r.diPlus  != null && r.diMinus != null && (r.diMinus - r.diPlus)  >= 5, 'ADX_D', '🔴 ADX');
    // WT3D is visual research only. It is intentionally excluded from the automated brief
    // and must not appear as an entry signal or carried-over marker.
    let sigStr = sigParts.length ? sigParts.join(' ') : '—';
    if (carriedOver > 0) sigStr += `${sigParts.length ? ' ' : ''}·${carriedOver}c`;  // ·Nc = N carried-over (held from prior brief)
    const distStr  = r.distFromKernel != null ? r.distFromKernel.toFixed(2) : '—';
    const rangePct = (r.high != null && r.low != null && r.low > 0)
      ? ((r.high - r.low) / r.low * 100).toFixed(1) + '%' : '—';
    // PB% = change from open (intraday move) — prev_close not available from TV MCP
    const pbDepth  = (r.price != null && r.open != null && r.open > 0)
      ? ((r.price - r.open) / r.open * 100).toFixed(1) + '%' : '—';
    const ma1Str    = r.ma1      != null ? r.ma1.toFixed(2)      : '—';
    const ma2Str    = r.ma2      != null ? r.ma2.toFixed(2)      : '—';
    const chandStr  = r.chandStop!= null ? r.chandStop.toFixed(2): '—';
    // ADX + DI+ / DI- with direction vs prior brief
    const prevAdx  = prevAdxMap[r.sym];
    const adxDelta = prevAdx != null ? r.adx - prevAdx : null;
    const adxDir   = adxDelta != null ? (adxDelta > 0.5 ? '↑' : adxDelta < -0.5 ? '↓' : '→') : '';
    const adxStrength = adxDelta != null
      ? (Math.abs(adxDelta) >= 3 ? ` (${adxDelta > 0 ? '+' : ''}${adxDelta.toFixed(1)} ●●)`
       : Math.abs(adxDelta) >= 1 ? ` (${adxDelta > 0 ? '+' : ''}${adxDelta.toFixed(1)} ●)`
       : adxDir !== '' ? ` (${adxDelta > 0 ? '+' : ''}${adxDelta.toFixed(1)})` : '')
      : '';
    const adxStr   = r.adx != null ? `${r.adx.toFixed(1)}${adxDir}${adxStrength}` : '—';
    const prevDiP  = prevDiPlusMap[r.sym];
    const prevDiM  = prevDiMinusMap[r.sym];
    const diPDir   = (r.diPlus  != null && prevDiP  != null) ? (r.diPlus  > prevDiP  ? '↑' : r.diPlus  < prevDiP  ? '↓' : '→') : '';
    const diMDir   = (r.diMinus != null && prevDiM  != null) ? (r.diMinus > prevDiM  ? '↑' : r.diMinus < prevDiM  ? '↓' : '→') : '';
    const diPStr   = r.diPlus  != null ? `${r.diPlus.toFixed(1)}${diPDir}`  : '—';
    const diMStr   = r.diMinus != null ? `${r.diMinus.toFixed(1)}${diMDir}` : '—';
    const bbStr = r.bbPct != null
      ? r.bbPct > 1.0  ? `${r.bbPct.toFixed(2)} ↑BB`
      : r.bbPct >= 0.5 ? `${r.bbPct.toFixed(2)} ✓`
      : r.bbPct >= 0.0 ? `${r.bbPct.toFixed(2)} ⚠️`
      : `${r.bbPct.toFixed(2)} ↓BB`
      : '—';
    // David (26 Aug 2026): dropped the ⚠️ — extended-above is expected context for
    // Pullback rows too, treating it as a warning was noise, not signal.
    // David (6 Sep 2026): for Pullback-table rows, show which specific reversion type
    // applies (Standard/Strong Upward/Downward MR, Upward/Downward First Pullback) using
    // the native code label, rather than the generic Dist-based "Trend/Pullback" text —
    // the generic label doesn't distinguish which reversion condition actually fired.
    // David (28 Aug 2026): Also column removed, Src column added (matches SID table's
    // source-watchlist-section tag via normalizeSrc, defined near alsoTag above).
    // David (4 Sep 2026): dropped the "⚠ Aroon" override — Aroon being removed from the
    // LORP chart entirely, so r.aroon is always null going forward and this branch would
    // never fire anyway. Explicit removal here rather than relying on that silently.
    // David (9 Sep 2026): Sig moved to the front of the row, matching SID's layout
    // (Ticker, Sig, Price, ...) instead of sitting after ADX.
    // David (10 Sep 2026): Score column removed entirely — lorpScore() has returned '—'
    // unconditionally since 13 Jul 2026 (every factor tested against 128 real adapter
    // trades failed; see the withdrawal note above). Confirmed dead, not worth keeping.
    // David (10 Sep 2026): DI+/DI- values now displayed for LORP too (matches SID's existing
    // "DI" column format) — previously only the raw ADX number was shown, DI+/DI- were used
    // internally for the 🟢/🔴 ADX marker but never surfaced as their own data.
    const diStr = (r.diPlus != null && r.diMinus != null) ? `${r.diPlus.toFixed(0)}/${r.diMinus.toFixed(0)}` : '—';
    // Claude (16 Sep 2026): backtestStream's SIGN does not track bullish/bearish
    // consistently across all native codes -- Long/Short (+-1) and First Pullback (+-3)
    // do follow sign (positive = Long/Upward), but Standard/Strong MR is INVERTED: +4/+5
    // = 'Downward MR' (bearish) and -4/-5 = 'Upward MR' (bullish). The old sign-only check
    // tagged every MR row backwards, so the Sector Supported/Unsupported column was
    // computed against the wrong direction for the entire LORP Screener - Pullback table
    // (e.g. KR/GRDN showed Unsupported when Supported was correct, and vice versa for
    // MLTX/GE). Map from the actual code instead of its sign.
    const LORP_BULLISH_CODES = new Set([1, 3, -4, -5]);   // LORP Long, Upward First Pullback, Upward MR
    const LORP_BEARISH_CODES = new Set([-1, -3, 4, 5]);   // LORP Short, Downward First Pullback, Downward MR
    // The live Buy/Sell signal is authoritative. Current LC builds commonly expose raw
    // stream code +6 on the same bar; +6 has no documented direction, so using the raw
    // stream alone made Sector Support and MACD Cross incorrectly fall back to n/a.
    const lorpDirection = r.lorpBuySignal ? 'long'
                        : r.lorpSellSignal ? 'short'
                        : LORP_BULLISH_CODES.has(r.backtestStream) ? 'long'
                        : LORP_BEARISH_CODES.has(r.backtestStream) ? 'short'
                        : null;
    const sectorStr = industryCell(bareSym(r.sym), null);   // 5 Dec 2026: industry state, context only for LORP (rating validated on SID longs)
    const sectorNameStr = sectorNameDisplay(bareSym(r.sym));
    const sectorEtfStr = sectorEtfCodeDisplay(bareSym(r.sym));
    const macdXStr = macdCrossDisplay(macdSepLorp, r.sym, lorpDirection);
    // 19 Oct 2026: Dip = price-based pullback check; SD = CAP Strong Demand (0 = today, n = briefs ago)
    const dipStr = r.dip ? r.dip.cls : '—';
    const sdStr  = r.sdAgo == null ? '' : r.sdAgo === 0 ? 'SD now' : `SD ${r.sdAgo}`;
    const patStr = r.pattern == null ? '—' : r.pattern === 'none' ? '' : r.pattern;

    // LORP path: nearest CAP opposing zone in the trade direction. LC envelopes are
    // model bands, not demonstrated supply/resistance, so they must not be labelled
    // as hurdles. These are review context, never entry gates.
    const candidates = [];
    const addHurdle = (label, level) => {
      if (level == null || r.price == null) return;
      const ahead = lorpDirection === 'long' ? level >= r.price : lorpDirection === 'short' ? level <= r.price : false;
      if (ahead) candidates.push({ label, level, distance: Math.abs(level - r.price) });
    };
    const insideSupply = lorpDirection === 'long' && r.price != null && r.capSupBot != null && r.capSupTop != null
      && r.price >= Math.min(r.capSupBot, r.capSupTop) && r.price <= Math.max(r.capSupBot, r.capSupTop);
    const insideDemand = lorpDirection === 'short' && r.price != null && r.capDemBot != null && r.capDemTop != null
      && r.price >= Math.min(r.capDemBot, r.capDemTop) && r.price <= Math.max(r.capDemBot, r.capDemTop);
    if (lorpDirection === 'long') {
      addHurdle('CAP supply', r.capSupBot);
    } else if (lorpDirection === 'short') {
      addHurdle('CAP demand', r.capDemTop);
    }
    candidates.sort((a, b) => a.distance - b.distance);
    const hurdle = candidates[0] || null;
    const roomAtr = hurdle && r.atrRaw != null && r.atrRaw > 0 ? hurdle.distance / r.atrRaw : null;
    const pathStr = insideSupply || insideDemand ? 'Inside opposing zone'
      : !hurdle && lorpDirection ? 'No CAP hurdle'
      : roomAtr == null ? 'Path n/a'
      : roomAtr < 1 ? 'Hurdle near'
      : roomAtr < 2 ? 'Some room'
      : 'Path open';
    const hurdleStr = hurdle ? `${hurdle.label} ${hurdle.level.toFixed(2)}` : '—';
    const roomStr = roomAtr == null ? '—' : roomAtr.toFixed(1);
    const capStr = lorpDirection === 'short'
      ? (r.capDemTop != null && r.capDemBot != null ? `D ${r.capDemBot.toFixed(2)}–${r.capDemTop.toFixed(2)}` : '—')
      : (r.capSupBot != null && r.capSupTop != null ? `S ${r.capSupBot.toFixed(2)}–${r.capSupTop.toFixed(2)}` : '—');
    const nearestAvwap = Array.isArray(r.avwapDistances) && r.avwapDistances.length
      ? [...r.avwapDistances].sort((a, b) => Math.abs(a[1]) - Math.abs(b[1]))[0] : null;
    const avwapStr = r.avwapAboveCount == null && !nearestAvwap ? '—'
      : `${r.avwapAboveCount == null ? '—' : r.avwapAboveCount}/4 above${nearestAvwap ? ` · ${nearestAvwap[0]} ${nearestAvwap[1] >= 0 ? '+' : ''}${nearestAvwap[1].toFixed(1)}A` : ''}`;
    const vdBrief = r.vd == null ? '—' : `${r.vd >= 0 ? '+' : ''}${r.vd.toFixed(2)}`;
    const atrBrief = r.atrPct == null ? '—' : `${r.atrPct.toFixed(1)}%`;
    // David (10 Nov 2026): signal-bar size in ATR. A big candle on the entry bar = chasing
    // (WRB-on-entry-bar was negative on 7/10 tickers in the LORP confluence study).
    // ⚠️ >= 1.5 ATR, 🚩 >= 2.0 ATR. Context only — not a gate.
    const barAtr = r.barRangeAtr != null ? r.barRangeAtr
      : (r.high != null && r.low != null && r.atrPct != null && r.price != null && r.atrPct > 0 && r.price > 0)
      ? (r.high - r.low) / (r.atrPct / 100 * r.price) : null;
    const barR = barAtr == null ? null : Math.round(barAtr * 10) / 10;
    const barStr = barR == null ? '—' : `${barR.toFixed(1)}A${barR >= 2.0 ? ' 🚩' : barR >= 1.5 ? ' ⚠️' : ''}`;

    // History flag for the current structure class. Small samples are deliberately
    // labelled rather than promoted as favourable/unfavourable evidence.
    const histStr = (() => {
      const structureKey = dipStr.startsWith('PB') ? 'PB' : dipStr.startsWith('TREND') ? 'TREND' : 'OTHER';
      const hist = r.lorpHistory?.[structureKey];
      const n = hist?.count;
      const wr = hist?.winRate;
      const pf = hist?.returnPF;
      if (n == null || n <= 0) return '—';
      const details = `n${Math.round(n)}${wr != null ? ` WR${wr.toFixed(0)}%` : ''}${pf != null ? ` PF${pf.toFixed(2)}` : ''}`;
      if (n < 6) return `⚪ small · ${details}`;
      if ((pf != null && pf < 1.0) || (wr != null && wr < 40)) return `🔴 weak · ${details}`;
      if ((pf == null || pf >= 1.25) && (wr == null || wr >= 50)) return `🟢 positive · ${details}`;
      return `🟡 mixed · ${details}`;
    })();

    return {
      // 30 Nov 2026 (David): ADX added to section 1 after Signals (LORP has no Side column — long-only).
      entry: [r.sym, sigStr, adxStr, `$${fmt(r.price)}`, barStr, dipStr, histStr, patStr],
      // layout v2 (24 Nov 2026): Path/First hurdle/Room/CAP/SD and AVWAP dropped — CAP is on LORP Clean,
      // AVWAP hidden, SD removed by David. (pathStr/capStr/avwapStr/sdStr kept for the CSV/log paths.)
      path: [r.sym, macd0Str, diStr, adxStr, rvolStr, vdBrief, atrBrief, distStr],
      context: [r.sym, sectorIndustryText(bareSym(r.sym)) || `${sectorNameStr} / ${sectorEtfStr}`, sector5dCell(bareSym(r.sym)), sectorStr, macdXStr, withOrigin(r._srcLabel || normalizeSrc(r), r.sym, 'LORP')],
    };
  }

  function printLorpTable(rows, printKey = true, keyOnly = false) {
    if (keyOnly) rows = [];
    const packets = rows.map(lorpRowCells);
    const render = (title, key, headers, right = new Set()) => {
      const cells = packets.map(p => p[key]);
      const widths = headers.map((h, i) => Math.max(h.length, ...cells.map(c => String(c[i]).length)));
      const pad = (x, i) => { const sx = String(x); const g = Math.max(0, widths[i] - sx.length); return right.has(i) ? ' '.repeat(g) + sx : sx + ' '.repeat(g); };
      console.log(`**${title}**\n`);
      console.log('| ' + headers.map((h, i) => pad(h, i)).join(' | ') + ' |');
      console.log('|-' + widths.map(w => '-'.repeat(w)).join('-|-') + '-|');
      cells.forEach(c => console.log('| ' + c.map((x, i) => pad(x, i)).join(' | ') + ' |'));
      console.log('');
    };
    if (!keyOnly) {
    render('1. Entry, structure & ticker history', 'entry', ['Ticker', 'Signals', 'ADX', 'Price', 'Bar', 'Structure', 'Matching history', 'Pattern'], new Set([3, 4]));
    console.log('• Bar = signal candle’s high–low in ATR (⚠️ ≥1.5, 🚩 ≥2.0 — big entry candle = chasing; context, not a gate)');
    console.log('• Matching history = this ticker’s prior adapter results for the current PB / TREND / OTHER structure, using the adapter’s selected test range and exits; fewer than 6 trades is always labelled small. It is a triage flag, not a gate.\n');
    render('2. Momentum', 'path', ['Ticker', 'MACD0', 'DI', 'ADX', 'RVOL', 'VD', 'ATR%', 'Kernel dist'], new Set([4, 5, 6, 7]));
    console.log('• Kernel dist = (close − LC Kernel Regression Estimate) ÷ ATR14\n');
    render('3. Sector & MACD-cross context', 'context', ['Ticker', 'Sector / Industry', 'Sector 5D', 'Industry vs SPY', 'MACD Cross', 'Src']);
    }
    if (printKey) console.log('• RVOL, VD, ATR%, sector rotation and MACD Cross are context, not new entry gates.\n');
  }

  const sortLorp = arr => [...arr].sort((a, b) => {
    // #3 (Jul 2026): LC entry signal first, then ADX (desc), then distance-from-kernel (asc).
    const fired = r => (r.lorpBuySignal || r.lorpSellSignal) ? 0 : 1;
    const fDiff = fired(a) - fired(b);
    if (fDiff !== 0) return fDiff;
    const adxA = a.adx != null ? a.adx : -Infinity, adxB = b.adx != null ? b.adx : -Infinity;
    if (adxB !== adxA) return adxB - adxA;
    const dA = a.distFromKernel != null ? a.distFromKernel : Infinity;
    const dB = b.distFromKernel != null ? b.distFromKernel : Infinity;
    return dA - dB;
  });

  function printLorpCombined(groups) {
    const seen = new Set(), buys = [], sells = [];
    groups.forEach(([rows, tag], gi) => {
      sortLorp(rows).forEach(r => {
        if (!(r.lorpBuySignal || r.lorpSellSignal) || seen.has(r.sym)) return;
        if (lorpContextOnlySet.has(r.sym)) return;
        seen.add(r.sym);
        const row = { ...r, _srcLabel: tag || normalizeSrc(r), _grp: gi };
        (r.lorpBuySignal ? buys : sells).push(row);
      });
    });
    if (!buys.length && !sells.length) { console.log('*No LC entries on this bar.*\n'); return; }
    if (buys.length) printLorpTable(buys, false);
    if (sells.length) console.log(`• LC Sell signals (context only — LORP is long-only): ${sells.map(r => `${bareSym(r.sym)} (${r._srcLabel})`).join(' · ')}`);
    if (buys.length) printLorpTable([], true, true);
  }

  function printLorpSection(tickers, label) {
    if (tickers.length === 0 && label !== 'LORP Screener') return;

    // ── Brief-level filters (applied after TV Screener) ──────────
    // 2. Exclude No LC data
    // 4. RVOL < 4 (exclude extreme RVOL)
    // 5. Aroon > 50
    // 6. Breakout (Dist>1.5) requires 2+ consecutive WRB (wrbPrior >= 2)
    // 7. VD > 0.5 for Buy (positive VD confirmed)
    const filtered = tickers.filter(r => {
      const buy  = r.lcBuy     != null ? r.lcBuy.toFixed(2)     : r.lorpBuySignal  ? '✓' : '0';
      const sell = r.lcSell    != null ? r.lcSell.toFixed(2)    : r.lorpSellSignal ? '✓' : '0';
      const rvol  = r.rvol  != null ? r.rvol.toFixed(2)  : 'n/a';
      const aroon = r.aroon != null ? r.aroon.toFixed(1) : 'n/a';
      const vd    = r.vd    != null ? r.vd.toFixed(2)    : 'n/a';
      // PRECEDENCE: a fired LC entry anchors the row — it is never filtered out. RVOL/VD only
      // annotate. (Pre-fix, AVLV's fired Buy @ $90.79 was dropped here for RVOL 0.53 < 1.0.)
      if (r.lorpBuySignal || r.lorpSellSignal) return true;
      if (r.entryType === 'No LC data')                                               { process.stderr.write(`[LORP rejected] ${r.sym}: No LC data  Buy=${buy} Sell=${sell} RVOL=${rvol} Aroon=${aroon} VD=${vd}\n`); return false; }
      // David (10 Sep 2026): RVOL floor 1.0->0.8 for consistency - note this doesn't actually
      // affect Trend rows (they bypass this filter entirely via the fired-signal precedence
      // above), only Pullback/other non-signal rows.
      if (r.rvol != null && r.rvol < 0.8)                                             { process.stderr.write(`[LORP rejected] ${r.sym}: RVOL too low  Buy=${buy} Sell=${sell} RVOL=${rvol} Aroon=${aroon} VD=${vd}\n`); return false; }
      if (r.rvol != null && r.rvol >= 4)                                              { process.stderr.write(`[LORP rejected] ${r.sym}: RVOL too high  Buy=${buy} Sell=${sell} RVOL=${rvol} Aroon=${aroon} VD=${vd}\n`); return false; }
      // Aroon demoted to context only — not a hard filter for LORP
      // WRB requirement removed — WRB shown as context column only
      return true;
    });

    // Show each genuine LC entry exactly once. Native LORP signal/reversion type is kept
    // in Type; the independent HH/HL price-structure description is kept in Structure.
    // Do not route the same row through competing old/new Pullback and Trend taxonomies.
    const seen = new Set();
    const entryTickers = filtered.filter(r => {
      if (!(r.lorpBuySignal || r.lorpSellSignal)) return false;
      if (seen.has(r.sym)) return false;
      seen.add(r.sym);
      return true;
    });
    if (entryTickers.length > 0) {
      console.log(`*${label} — LC entries (${entryTickers.length}):*\n`);
      printLorpTable(sortLorp(entryTickers));
      console.log('');
    }
  }

  { const _rs = readReminders('lorp'); if (_rs.length) console.log('\n' + _rs.map(x => `\uD83D\uDCCC ${x}`).join('\n') + '\n'); }
  // David (5 Nov 2026): one LORP table set instead of one per watchlist section — the split
  // was by section only (same columns, same Key repeated). Src shows the origin: Screener,
  // Watch list (carry forward) or the other section's tag. Screener rows sort first.
  // LC Buys only in the tables; LC Sells are one context line (LORP is long-only).
  printLorpCombined([[lorpScreener, 'Screener'], [lorpBriefTickers, 'Watch list'], [lorpFiredOther, null]]);

  // Screener comparison
  // (layout v2: screener match moved under the LORP heading)

  // David (27 Aug 2026): separate native-code Trend/Pullback tables retired — folded into
  // the "LORP Screener" section above (see printLorpSection). lorpPullbackRows kept as the
  // authoritative native-Pullback set feeding Brief Output below ("watched as a set").
  const lorpPullbackRows = lorpAll.filter(r => r.lorpNativeTable === 'Pullback').sort((a, b) => a.sym.localeCompare(b.sym));

  // ── Persistent LORP Watchlist — update + output ──────────────────
  // David (10 Sep 2026): repurposed from tracking LC entries (Trend) to tracking Pullback/
  // reversion signals instead. Trend entries should be shown once and never repeated (#5,
  // confirmed) — no persistence layer feeds Trend at all anymore. Pullback tickers persist
  // up to 5 trading days since reversions take time to develop (#1, "happy with 5" as a max).
  // Old watchlist entries from the prior (LC-entry) scheme will self-expire within 5 days
  // since they won't match today's Pullback classification — no manual reset needed.
  {
    // Today's brief date
    const briefDateStr = (brief.generated_at
      ? new Date(brief.generated_at).toISOString()
      : new Date().toISOString()).split('T')[0];

    const todayPullback = lorpAll.filter(r => r.lorpNativeTable === 'Pullback');
    const todayPullbackSyms = new Set(todayPullback.map(r => bareSym(r.sym)));

    const lorpWatchlist = loadLorpWatchlist();

    // Step 1: Add/refresh Pullback tickers seen today
    for (const r of todayPullback) {
      const sym = bareSym(r.sym);
      if (!lorpWatchlist[sym] || lorpWatchlist[sym].status !== 'active') {
        lorpWatchlist[sym] = {
          first_seen:      briefDateStr,
          last_seen:       briefDateStr,
          pb_first_date:   briefDateStr,
          pb_first_price:  r.price,
          pb_native_label: r.lorpNativeLabel || null,
          status:          'active',
        };
        process.stderr.write(`[watchlist] Added: ${sym} @ $${r.price?.toFixed(2)} on ${briefDateStr} (${r.lorpNativeLabel || 'Pullback'})\n`);
      } else {
        lorpWatchlist[sym].last_seen = briefDateStr;
        if (r.lorpNativeLabel) lorpWatchlist[sym].pb_native_label = r.lorpNativeLabel;
      }
    }

    // Bare-symbol set of current LORP SCREENER membership (for evict-on-drop check)
    const screenerBareSet = new Set([...lorpScreenerSet].map(t => bareSym(t)));

    // Step 2: Check active entries for exit / expiry
    for (const [sym, entry] of Object.entries(lorpWatchlist)) {
      if (entry.status !== 'active') continue;
      const r = lorpAll.find(t => bareSym(t.sym) === sym);
      if (r) entry.last_seen = briefDateStr;
      // Evict: name has dropped out of LORP SCREENER entirely
      if (!screenerBareSet.has(sym)) {
        entry.status = 'dropped';
        process.stderr.write(`[watchlist] Dropped: ${sym} — no longer in LORP SCREENER on ${briefDateStr}\n`);
        continue;
      }
      // Fired: an LC entry has fired for this ticker — David (13 Sep 2026): once a
      // Pullback fires an actual entry it's his call to act on or not, immediately,
      // not something to keep carrying forward. Evict right away, not on the 5-day
      // expiry timer (which is for reversions that never fire at all).
      if (r && (r.lorpBuySignal || r.lorpSellSignal)) {
        entry.status = 'fired';
        process.stderr.write(`[watchlist] Fired: ${sym} — LC entry fired on ${briefDateStr}, removed from watch\n`);
        continue;
      }
      // Expire: 5 trading bars since first_seen with no Pullback classification today
      const bars = countTradingDays(entry.first_seen, briefDateStr);
      if (bars > 5 && !todayPullbackSyms.has(sym)) {
        entry.status = 'expired';
        process.stderr.write(`[watchlist] Expired: ${sym} — ${bars} bars since ${entry.first_seen}\n`);
      }
    }

    // Step 3: Save updated watchlist
    saveLorpWatchlist(lorpWatchlist);

    // Step 4: Output section
    const activeWatch = Object.entries(lorpWatchlist)
      .filter(([, e]) => e.status === 'active')
      .sort((a, b) => a[1].first_seen.localeCompare(b[1].first_seen));

    if (activeWatch.length > 0) {
      console.log('---\n');
      console.log(`**📋 LORP PULLBACK WATCH — ${activeWatch.length} tickers**`);
      console.log('*Tracks reversion tickers for up to 5 trading days while the pullback develops*\n');
      console.log('| Ticker | Price | Bar | Days | First Seen | Entry $ | Type | Status |');
      console.log('|--------|-------|-----|------|------------|---------|------|--------|');

      for (const [sym, entry] of activeWatch) {
        const r = lorpAll.find(t => bareSym(t.sym) === sym);

        const priceStr  = r?.price != null ? `$${fmt(r.price)}` : '—';
        const days      = countTradingDays(entry.first_seen, briefDateStr);
        const seenDate  = entry.first_seen
          ? new Date(entry.first_seen + 'T00:00:00')
              .toLocaleDateString('en-AU', { day: '2-digit', month: 'short' })
          : '—';
        const entryPrice = entry.pb_first_price != null ? `$${entry.pb_first_price.toFixed(2)}` : '—';
        const typeStr     = entry.pb_native_label || r?.lorpNativeLabel || '—';
        const statusStr   = r ? 'Active' : 'Active ⚠ not in scan';
        const bA = r?.barRangeAtr;   // 10 Nov 2026: today's candle size in ATR (⚠️ >=1.5, 🚩 >=2.0)
        const bR = bA == null ? null : Math.round(bA * 10) / 10;
        const barCell = bR == null ? '—' : `${bR.toFixed(1)}A${bR >= 2.0 ? ' 🚩' : bR >= 1.5 ? ' ⚠️' : ''}`;

        console.log(`| ${sym} | ${priceStr} | ${barCell} | ${days} | ${seenDate} | ${entryPrice} | ${typeStr} | ${statusStr} |`);
      }
      console.log('');

      // Show recent exits/expirations (last 5 trading days)
      const recentGone = Object.entries(lorpWatchlist)
        .filter(([, e]) => e.status === 'exited' || e.status === 'expired')
        .filter(([, e]) => countTradingDays(e.last_seen ?? e.first_seen, briefDateStr) <= 5);
      if (recentGone.length > 0) {
        console.log(`*Recent exits: ${recentGone.map(([s, e]) => `${s} (${e.status})`).join(' · ')}*\n`);
      }
    }

    // Expose updated watchlist for sidecar generation below
    // (used to include active persistent tickers in LORP BRIEF push)
    Object.defineProperty(globalThis, '_lorpWatchlist', { value: lorpWatchlist, configurable: true });
  }

  // ── SID Market Breadth (ETF vs Stock OB/OS counts) — retired 27 Aug 2026 ──
  // David: "not needed as it shows in the tables below" (same counts derivable from the
  // Long/Short candidate tables). Wrapped rather than deleted, matching this file's own
  // convention for retired sections (see the Pullback section above).
  // NOTE (28 Aug 2026): baseTicker() moved to true top-level scope, near normalizeSrc()
  // (~line 1250) — it's needed there now too, and needs to exist BEFORE that point in
  // execution order, not just outside any dead block. See the comment at its new
  // location for the full story; this is the second time this class of bug has bitten
  // this file, so it's staying documented in both places.
  if (false) {
  console.log('---\n');
  {
    const sidScanned = sidResults.filter(r => !r.error && (r.wrsi != null || r.sidArmedLong != null || r.sidArmedShort != null || r.adx != null));
    // Use all scanned SID results that have RSI data to calculate breadth
    // OB = armed short (RSI has been >= 70), OS = armed long (RSI has been <= 30)
    const allSidScanned = sidResults.filter(r => !r.error);

    // Split by ETF vs stock using etfUniverse from rules.json
    // Extract base ticker (strip exchange prefix if present e.g. NASDAQ:AAPL → AAPL)
    function baseTicker(sym) { return sym.includes(':') ? sym.split(':')[1] : sym; }

    // Use isLongPass/isShortPass so breadth counts match the signals table exactly
    // (entry signal firing alone — Weekly RSI Gate removed as a gate)
    const etfOB    = allSidScanned.filter(r => r.isShortPass && etfUniverse.has(baseTicker(r.sym)));
    const etfOS    = allSidScanned.filter(r => r.isLongPass  && etfUniverse.has(baseTicker(r.sym)));
    const stockOB  = allSidScanned.filter(r => r.isShortPass && !etfUniverse.has(baseTicker(r.sym)));
    const stockOS  = allSidScanned.filter(r => r.isLongPass  && !etfUniverse.has(baseTicker(r.sym)));

    const etfTotal   = etfOB.length   + etfOS.length;
    const stockTotal = stockOB.length + stockOS.length;

    // Ratio flag
    let breadthFlag = '';
    if (etfOB.length > 0 && etfOS.length > 0) {
      const ratio = etfOB.length / etfOS.length;
      if (ratio >= 2)      breadthFlag = '🔴 Market Extended — ETF OB dominant (favour OS longs)';
      else if (ratio <= 0.5) breadthFlag = '🟢 Market Oversold — ETF OS dominant (favour OB shorts with caution)';
      else                   breadthFlag = '✅ Balanced — both setups valid';
    } else if (etfOB.length  > 3) breadthFlag = '🔴 Market Extended — ETF OB dominant';
    else if (etfOS.length > 3)    breadthFlag = '🟢 Market Oversold — ETF OS dominant';
    else                          breadthFlag = '✅ Neutral breadth';

    console.log(`**📊 SID MARKET BREADTH**\n`);
    console.log(`| | Short Entry (OB) | Long Entry (OS) | Total |`);
    console.log(`|-|-----------------|-----------------|-------|`);
    console.log(`| **ETFs** | ${etfOB.length} | ${etfOS.length} | ${etfTotal} |`);
    console.log(`| **Stocks** | ${stockOB.length} | ${stockOS.length} | ${stockTotal} |`);
    console.log('');
    console.log(`*${breadthFlag}*\n`);
    if (etfOB.length > 0) console.log(`*ETF Short Entry: ${etfOB.map(r => baseTicker(r.sym)).join(' · ')}*`);
    if (etfOS.length > 0) console.log(`*ETF Long Entry:  ${etfOS.map(r => baseTicker(r.sym)).join(' · ')}*`);
    console.log('');
  }
  } // end retired SID Market Breadth (David, 27 Aug 2026)

  // ── SID ── (rebuilt 7 Oct 2026: triage & review — see scripts/sid-triage.cjs and
  // SID_DAILY_BRIEF_REQUIREMENTS.md. Old score-led tables replaced by plain-language
  // statuses; every alert is kept in the review table or the compact appendix.)
  console.log('---\n');
  const sidAllFired = sidResults.filter(r => !r.error && (r.isLongPass || r.isShortPass));
  // Funds/trusts are still not SID candidates (17 Sep 2026 rule) but are now kept in the
  // appendix instead of being dropped silently.
  const sidPass = sidAllFired.filter(r => {
    if (isFundOrTrust(r.sym)) { process.stderr.write(`[SID rejected] ${r.sym}: fund/trust (sector=Miscellaneous), not a real equity for SID\n`); return false; }
    return true;
  });
  const sidLongs  = sidPass.filter(r => r.isLongPass);
  const sidShorts = sidPass.filter(r => r.isShortPass);
  // Populate cross-strategy SID membership sets (used by alsoTag)
  sidLongs.forEach(r  => _sidLongSyms.add(r.sym));
  sidShorts.forEach(r => _sidShortSyms.add(r.sym));

  const sidIndicatorFound = sidResults.some(r => !r.error && r.sidArmedLong != null);
  if (!sidBrief) {
    console.log('**⚡ SID — no SID scan data** *(SID layout not scanned)*\n');
  } else if (!sidIndicatorFound && sidBrief) {
    console.log('**⚡ SID — ⚠️ SID indicator not found in data window**\n');
    console.log('*Add "SID Trading Signals Pro" (v8.5.17+) to the SID layout and enable its data window outputs.*\n');
  } else if (sidAllFired.length === 0) {
    console.log('**⚡ SID — 0 signals** *(no entry signals fired today)*\n');
  } else {
    const T = sidTriageLib;
    const alertLog = loadSidAlertLog();
    const reviewSet = sidReviewSet(sidAllFired, alertLog);
    // 29 Nov 2026 (David): earnings within 14 trading days are NEVER taken — drop them from the brief entirely
    // (still kept in the audit file so the follow-up tracker can see and skip them).
    const triaged = buildSidTriage(reviewSet).filter(t => !(t.reasons || []).includes('EARNINGS_NEAR'));
    const by = s => triaged.filter(t => t.status === s);
    const nL = triaged.filter(t => t.dir === 'long').length, nS = triaged.length - nL;
    const nFund = triaged.filter(t => t.isFund).length;
    console.log(`**⚡ SID — ${triaged.length} signals** *(${nL} Long · ${nS} Short${nFund ? ` · incl. ${nFund} fund/bond ETF` : ''})* — triage ${T.CFG.VERSION}`);
    console.log(`*Completed-bar scan confirmed ${sidAllFired.length} entry signals.*`);
    if (alertLog) {
      const nA = ((alertLog.sid) || []).length, onlyA = sidAlertOnly(sidAllFired, alertLog);
      const both = reviewSet.filter(r => r.sidSource === 'Alert + scan').length;
      console.log(`*TradingView sent ${nA} SID ENTRY alert${nA === 1 ? '' : 's'} for the ${alertLog.bar_date} bar — ${both} match the scan (Src A+S).${onlyA.length ? ` Alert only, not confirmed by the completed-bar scan (not reviewed): ${onlyA.join(', ')}.` : ''}*`);
    } else {
      console.log('*TradingView alert log not available this run — Src shows scan only.*');
    }
    console.log('*Statuses organise the morning review — they are not trade grades and do not replace the chart check.*\n');
    console.log('```');
    console.log(`SID alerts:      ${triaged.length}`);
    console.log(`Review now:      ${by(T.STATUS.REVIEW).length}`);
    console.log(`Conditional:     ${by(T.STATUS.COND).length}`);
    console.log(`Learning only:   ${by(T.STATUS.LEARN).length}`);
    console.log(`Excluded today:  ${by(T.STATUS.EXCL).length}`);
    console.log(`Data incomplete: ${by(T.STATUS.DATA).length}`);
    console.log('```');
    { const _rs = readReminders('sid'); if (_rs.length) console.log('\n' + _rs.map(x => `📌 ${x}`).join('\n') + '\n'); }

    const primary = triaged.filter(t => t.status === T.STATUS.REVIEW || t.status === T.STATUS.COND);
    const rowOf = new Map(reviewSet.map(r => [r.sym, r]));
    if (primary.length) {
      // Keep each decision layer in its own narrow table: structural triage first,
      // validated momentum cautions second, descriptive context last.
      const mdTable = (hdr, rows, right = new Set()) => {
        const w = hdr.map((h, i) => Math.max(h.length, ...rows.map(c => String(c[i]).length)));
        const pad = (x, i) => { const sx = String(x), g = ' '.repeat(Math.max(0, w[i] - sx.length)); return right.has(i) ? g + sx : sx + g; };
        console.log('| ' + hdr.map(pad).join(' | ') + ' |');
        console.log('|' + w.map((x, i) => right.has(i) ? '-'.repeat(x + 1) + ':' : '-'.repeat(x + 2)).join('|') + '|');
        rows.forEach(c => console.log('| ' + c.map(pad).join(' | ') + ' |'));
      };
      const short = (x) => String(x).replace('Opposed, ', 'Opp, ').replace('Aligned, ', 'Aln, ').replace('converging', 'conv').replace('expanding', 'exp').replace(' (fast)', ' fast').replace(' (slow)', ' slow');
      const srcTag = t => t.source === 'Alert + scan' ? 'A+S' : t.source === 'Alert only' ? 'A' : t.source === 'Scan only' ? 'S' : '-';
      if (sidMarket && (sidMarket.spy != null || sidMarket.vix != null)) {
        const m = sidMarket;
        const spyTxt = m.spy != null && m.spy200 != null ? `SPY ${m.spy.toFixed(2)} ${m.spyAbove200 ? 'above' : 'below'} 200-day (${m.spy200.toFixed(2)})` : 'SPY n/a';
        const vixTxt = m.vix != null ? `VIX ${m.vix.toFixed(1)}` : 'VIX n/a';
        console.log(`\n**Market:** ${spyTxt} · ${vixTxt} → ${m.calm ? 'steady (SPY above 200-day or VIX < 20) — unusual-stretch caution active for longs' : m.calm === false ? 'unsettled (SPY below 200-day and VIX ≥ 20) — unusual stretch shown as info only' : 'unknown'}`);
        // 21 Nov 2026: SID research regime (corrected engine). Stress widens long win/loss tails; it is not a long veto.
        const ddTxt = m.spyDd != null ? `SPY ${(m.spyDd * 100).toFixed(1)}% below 52-wk high` : 'SPY drawdown n/a';
        const reg = m.stress ? 'STRESS' : m.calmRegime ? 'calm' : 'middle';
        console.log(`**SID regime:** ${reg} (${ddTxt}; stress = VIX ≥ 30 or ≥ 10% drawdown)${m.stress ? ' — long losses run about twice as large in stress; size for it, and treat several open longs as one market bet' : ''}`);
        // 16 Dec 2026 (David): macro events in the next 3 US sessions (scripts/macro-events.py). CONTEXT ONLY — tested 16 Dec:
        // SID trades with FOMC / CPI / Jobs in the first 3 sessions did worse in 2 of 3 samples (shorts over FOMC worse in both).
        try {
          const mac = JSON.parse(fs.readFileSync(String(sidBriefFile).replace(/-sid\.json$/, '-macro.json'), 'utf8'));
          if (mac.error) console.log('**Macro events (next 3 sessions):** n/a (calendar unavailable)');
          else {
            const list = (mac.events || []).map(e => `${e.weekday} ${e.title}${e.tested ? ' ⚑' : ''}`).join(' · ') || 'none high-impact';
            const tested = (mac.tested_in_window || []).length
              ? ` — ⚑ ${mac.tested_in_window.join('/')} ahead: SID entries before these did worse in testing; consider half size or waiting a day${mac.tested_in_window.includes('FOMC') ? ' (shorts especially)' : ''}`
              : '';
            console.log(`**Macro events (next 3 sessions, US):** ${list}${tested}`);
          }
        } catch (_) { /* no macro file — print nothing */ }
        if (m.stress) {
          const ex = stressLongExposure();
          if (!ex.configured) console.log('**Open long risk (stress monitor):** not available — add direction, entry, stop, shares columns to trading-indicators data/open_trades.csv');
          else {
            const tot = ex.rows.reduce((a, r) => a + r.risk, 0);
            console.log(`**Open long risk (stress monitor):** ${ex.rows.length} open long${ex.rows.length === 1 ? '' : 's'}, $${tot.toFixed(0)} combined planned risk${ex.rows.length ? ' (' + ex.rows.map(r => `${r.sym} $${r.risk.toFixed(0)}`).join(', ') + ')' : ''} — monitoring only; no validated cap yet`);
          }
        }
      }
      console.log(`\n**Review now + Conditional (${primary.length}) — open these charts first:**\n`);
      // 17 Dec 2026 A18 B1 (David approved): execution facts first — listing, currency, completed signal session, price,
      // RSI, status, ADX/DI (existing presentation kept, B3 not approved) and cautions. Path, room and RSI-50 reach
      // moved to section 4 as untested detail. Row order and statuses unchanged.
      console.log('**1. Execution facts**\n');
      const warningCell = t => (t.warnings || []).map(w => ({
        SHORT_DI_RUNOVER: 'Buyer DI≥20 (more stops)',
        LONG_UNUSUAL_STRETCH: `Unusual stretch P${Math.round(t.stretchPctl ?? 0)}`,
        LONG_SMA50_STRETCH: `Far below SMA50 P${Math.round(t.sma50Pctl ?? 0)}`,
        AH_ROOM_USED: `AH used room (${(t.events?.ahRoom?.roomLeft ?? 0).toFixed(1)} ATR left)`,
      }[w] || w)).concat(diFlags(t)).concat(extraFlags(t))
        .concat(t.stretchInfo ? [`ℹ️ Stretch P${Math.round(t.stretchPctl ?? 0)} (unsettled mkt)`] : []).join(', ') || '—';
      // 21 Nov 2026 (corrected engine): separate flags, never combined into a score.
      function extraFlags(t) {
        const r = rowOf.get(t.sym), out = [], g = r && r.gatrRatio;
        // 23 Nov 2026 (David): bands from the anchored Gap/ATR re-test — longs 3.0+ weakest; shorts >3.0 tail losses.
        if (t.dir === 'long' && g != null && g >= 3.0) out.push('Gap/ATR 3.0+ (weak long band)');
        if (t.dir !== 'long' && g != null && g > 3.0) out.push('Gap/ATR >3.0 (short tail-loss risk)');
        if (t.dir !== 'long' && sidMarket && sidMarket.stress === false) out.push('Non-stress short');
        if (adxFallingShort(t)) out.push('✓ ADX falling');
        if (t.halfSize) out.push(`½ SIZE (ATR% ${t.atrPct.toFixed(1)})`);  // 8 Dec 2026 rule
        // 16 Dec 2026 (CAE): primary listing abroad — trade the US listing in USD (stop and size are USD).
        try { const dl = JSON.parse(fs.readFileSync(path.join(__dirname, '..', 'data', 'dual-listing.json'), 'utf8'))[T.bare(t.sym)];
              if (dl && dl.status === 'dual') out.push(`Dual-listed: primary ${dl.primary} (${dl.currency}) — figures here are the US listing in USD`); } catch (_) {}
        return out;
      }
      // 30 Nov 2026 (David): shorts entered with ADX falling over ~3 bars (< −0.5) — corrected engine 63% vs 49% WR,
      // PF 1.52 vs 0.87, 30% vs 46% stops (trading-indicators analysis/sid-di-zones/ADX_SLOPE_RESULTS.md). Supportive only.
      function adxFallingShort(t) {
        if (t.dir === 'long') return null;
        const r = rowOf.get(t.sym), h = adxSlopeMap.get(t.sym);
        if (!r || r.adx == null || !h) return null;
        return r.adx - h.adx3 < -0.5 ? { from: h.adx3, to: r.adx } : null;
      }
      // DI flags (David, 12 Nov 2026 — items 2 & 4 of the DI/ADX review; info only, never a gate).
      // DI against = DI+ − DI− for shorts, DI− − DI+ for longs. Source: analysis/sid-whipsaw.
      function diFlags(t) {
        const r = rowOf.get(t.sym);
        if (!r || r.diPlus == null || r.diMinus == null) return [];
        const against = t.dir === 'long' ? r.diMinus - r.diPlus : r.diPlus - r.diMinus;
        if (t.dir !== 'long' && against < 10) return ['✓ DI supportive'];
        if (t.dir === 'long' && against >= 20) return ['ℹ️ Rough ride'];
        return [];
      }
      // 19 Nov 2026 (David): RSI column after Side (SID indicator's RSI 0-100 on the signal bar).
      // layout v2 (24 Nov 2026, David): DI (shift + control) moved here from section 2 — part of the first
      // pass with price position and tramlines. CAP column dropped (CAP checked by eye; on SID1/SID2 since 19 Dec 2026).
      // 27 Nov 2026 (David): Sh/Ct words replaced by numbers. Ct read "against the trade" on ~97% of SID
      // entries, so it told nothing (trading-indicators analysis/sid-di-zones). Shows the signed DI gap
      // (DI+ − DI−) and the 3-bar % change in the SIZE of the gap (− narrowing, + widening; "flip" = the
      // leader changed). ℹ️ long gap ≤ −20 / ⚠️ short gap ≥ +20 = the validated thresholds. Matches ADX/DI Table v3.4.
      const diCell = t => {
        const g = t.di && t.di.gap, c = t.di && t.di.gapChange3;
        if (g == null) return 'n/a';
        const sg = v => (v > 0 ? '+' : v < 0 ? '−' : '') + Math.abs(v).toFixed(0);
        let out = sg(g);
        if (c != null) {
          const p = g - c;
          if (p !== 0 && g !== 0 && Math.sign(p) !== Math.sign(g)) out += ' flip';
          else if (Math.abs(p) >= 1) { const pct = (Math.abs(g) - Math.abs(p)) / Math.abs(p) * 100; out += ` (${pct > 0 ? '+' : pct < 0 ? '−' : ''}${Math.abs(pct).toFixed(0)}%)`; }
        }
        if (t.dir === 'long' && g <= -20) out += ' ℹ️';
        if (t.dir !== 'long' && g >= 20) out += ' ⚠️';
        return out;
      };
      // 30 Nov 2026 (David): ADX column after Side (same value/arrow as section 2's ADX).
      // 5 Dec 2026 (David): room to the BB mid drives reaching RSI 50 — shown next to Status with the pooled
      // reach % / median bars (sid-triage rsi50Reach, analysis/sid-rsi50-timing). ⚠️ beyond 2 ATR.
      const midCell = t => t.mid ? `${t.mid.roomAtr.toFixed(1)}${t.mid.warn ? ' ⚠️' : ''}` : 'n/a';
      const reachCell = t => t.mid ? `${t.mid.reach}% · ${t.mid.med}b` : 'n/a';
      const dualOf = sym => { try { return JSON.parse(fs.readFileSync(path.join(__dirname, '..', 'data', 'dual-listing.json'), 'utf8'))[T.bare(sym)] || null; } catch (_) { return null; } };
      const listingCell = t => { const ex = String(t.sym).includes(':') ? String(t.sym).split(':')[0] : 'US'; const dl = dualOf(t.sym);
        return `${ex} · USD${dl && dl.status === 'dual' ? ` (also ${dl.primary} ${dl.currency})` : ''}`; };
      mdTable(['Ticker', 'Listing', 'Session', 'Side', 'Price', 'RSI', 'Status', 'ADX', 'DI', 'Cautions'],
        primary.map(t => {
          const r = rowOf.get(t.sym);
          const gW = r.gatrRatio != null && (t.dir === 'long' ? r.gatrRatio >= 3.0 : r.gatrRatio > 3.0);
          const s2Warn = (t.warnings || []).length > 0 || gW;
          const rsi = r.triageRaw && r.triageRaw.rsi != null ? Number(r.triageRaw.rsi).toFixed(1) : '-';
          const adx = t.cells && t.cells.adx ? t.cells.adx.replace('rising', '↑').replace('falling', '↓').replace('flat', '→') : 'n/a';
          return [T.bare(t.sym), listingCell(t), t._barDate || 'n/a', t.dir === 'long' ? 'Long' : 'Short', fmt(r.triageRaw.close ?? r.price), rsi,
            t.status + (s2Warn ? ' ⚠️' : ''), adx, diCell(t), warningCell(t)];
        }), new Set([4, 5]));
      console.log('\n**Section 1 Keys:**\n');
      console.log([
        '• Listing = exchange · currency of the data used (US listings, USD); "also" = the company has a primary listing abroad — check which listing you trade · Session = completed US signal session; execution is next candle',
        '• ⚠️ on Status = section 2 has a caution (Gap/ATR long ≥ 3.0 / short > 3.0, short buyer DI ≥ 20 or long unusual stretch) · Cautions = separate flags, not a score',
        '• Far below SMA50 P = how far below the SMA50 vs this stock’s own last 500 bars (SID Stretch v1.5 table; ≥ P90 flagged, longs only) — more stop-outs, average not worse',
        '• Unusual stretch P = how far below the BB mid vs this stock’s own last 500 bars (SID Stretch v1.0; ≥ P80 flagged, longs only; a caution only when SPY > 200-day or VIX < 20, otherwise ℹ️ info)',
        '• Path, room and RSI 50 reach are in section 4 (untested detail)',
        '• Hist% = (MACD − signal) / price × 100; conv/exp and fast/slow describe MACD Histogram behaviour, not the validated MACD-line speed measure',
        '• DI = gap DI+ − DI− (− sellers lead, + buyers lead) · (%) = 3-bar change in the size of the gap: − narrowing (the leader losing ground), + widening · flip = leader changed in the last 3 bars · ℹ️ long gap ≤ −20 (rough ride) · ⚠️ short gap ≥ +20 (more stops) — matches the ADX/DI Table v3.4 on the chart',
      ].join('\n') + '\n');
      primary.forEach(t => console.log(`- **${T.bare(t.sym)}** — ${T.whyLine(t)}\n`));
      console.log('\n**2. Momentum & validated cautions**\n');
      const tHist = loadSidTickerHistory(), tThr = loadSidThresholds();
      const gatrCell = (t, g) => g == null ? '-' : g.toFixed(2) + (t.dir === 'long'
        ? (g >= 3.0 ? ' ⚠️' : (g >= 1.0 && g < 2.0) ? ' ⭐' : '')
        : (g > 3.0 ? ' ⚠️' : ''));
      const bodyCell = t => {
        const r = rowOf.get(t.sym), tr = (r && r.triageRaw) || {};
        const c = tr.close ?? (r && r.price), atr = r && r.atrPct != null && c != null ? r.atrPct / 100 * c : null;
        if (t.dir === 'long' || tr.open == null || c == null || !atr) return '-';
        const b = Math.abs(c - tr.open) / atr;
        return b.toFixed(2) + (tThr.short_body_atr_q75 != null && b >= tThr.short_body_atr_q75 ? ' ▲' : '');
      };
      // 15 Dec 2026 (David, spec analysis/SID_HHH_2026-12-15/Claude_HHH_requirement.md): HHH RESEARCH column, longs only.
      // Reads brief-DATE-hhh.json written by scripts/sid-hhh.py. Display only — never changes status, order or sizing.
      const hhhRes = (() => { try { return JSON.parse(fs.readFileSync(String(sidBriefFile).replace(/-sid\.json$/, '-hhh.json'), 'utf8')).results || {}; } catch (_) { return null; } })();
      const hhhCell = t => t.dir !== 'long' ? '' : (() => { const h = hhhRes && hhhRes[T.bare(t.sym)]; return !h || h.status === 'unknown' ? '?' : h.status === 'pass' ? '✓' : '–'; })();
      // 17 Dec 2026 A18 B4 (David approved): HHH column hidden — HHH and short-DI research logging continue in the background.
      void hhhCell;
      mdTable(['Ticker', 'MACD', 'ADX', 'RVOL', 'Gap/ATR', 'Body', 'History', 'Caution'],
        primary.map(t => {
          const r = rowOf.get(t.sym);
          return [T.bare(t.sym), short(t.cells.macd),
            t.cells.adx.replace('rising', '↑').replace('falling', '↓').replace('flat', '→'), t.cells.rvol.replace(/\*/g, '⭐'),
            gatrCell(t, r.gatrRatio), bodyCell(t), historyCell(tHist, T.bare(t.sym), t.dir), warningCell(t)];
        }), new Set([3, 4, 5]));
      console.log('\n**Section 2 Keys:**\n');
      console.log([
        '• RVOL ↑/↓/→ = volume building/fading/flat (HMA vs SMA of volume) · ⭐ RVOL labels (low/support/extreme) are preliminary short context only and never change status',
        '• Gap/ATR (SID setup extreme vs signal close ÷ ATR14) ⭐ = long 1.0–2.0, the best long band · ⚠️ = long ≥ 3.0 (weakest band) or short > 3.0 (tail-loss risk)',
        '• Body = short signal-candle body in ATR, ▲ = top quartile (favourable short context; no threshold rule)',
        '• History = this ticker’s corrected-engine SID record in this direction (wins/trades, win rate, PF); Unrated below 10 trades; n/a = not in the research archive; descriptive only, never a gate',
        '• Cautions are separate flags, not a score. ✓ ADX falling = short entered with ADX down > 0.5 over ~3 bars (supportive, not a gate).',
        '• Research logged in the background, not shown: HHH (longs) and short DI buyer-lead bands — no effect on status, order or size.',
      ].join('\n'));
      printSidCallouts();   // layout v2: validated-caution call-outs sit with section 2
      console.log('\n**3. Price, sector & event context**\n');
      const supportCell = t => {
        const rot = t.sector && t.sector.rotation;
        return rot === 'Rotation supportive' ? '🟢 Supported' : rot === 'Rotation opposed' ? '🔴 Unsupported'
             : rot === 'Rotation neutral' ? '⚪ Neutral' : 'n/a';
      };
      mdTable(['Ticker', 'BB mid', 'SMA50 / SMA200 (ATR)', 'Sector / Industry', 'Sector 5D', 'Industry vs SPY', 'Event', 'Src'],
        primary.map(t => {
          const sector = (t.sector && t.sector.name && t.sector.name !== 'n/a' && t.sector.name !== 'Miscellaneous') ? t.sector.name : (t.isEtf ? 'ETF' : 'n/a');
          const etf = (t.sector && t.sector.etf && t.sector.etf !== 'n/a') ? t.sector.etf : 'n/a';
          return [T.bare(t.sym), t.cells.bb.replace(' ATR', ''), t.cells.ma.replace('50 ', '').replace(' · 200 ', ' / ').replace(' · gap ', ' · '),
            sectorIndustryText(T.bare(t.sym)) || `${sector} / ${etf}`, sector5dCell(T.bare(t.sym)), industryCell(T.bare(t.sym), t.dir), t.cells.event, withOrigin(srcTag(t), t.sym, 'SID')];
        }));
      console.log('\n**Section 3 Keys:**\n');
      console.log(`• Sector / Industry = STB (swingtradebot) definitions; TradingView sector / SPDR ETF where STB has none · Sector 5D = the sector ETF's status in the sector rotation report${SECTOR_ROT ? ` (${SECTOR_ROT.date})` : ''} with its 5-day strength vs SPY (RS, % points) — display only, 5-day rotation showed no reliable SID effect`);
      console.log('• Industry vs SPY = the industry ETF ÷ SPY line (sector ETF if no industry match): Leading ↑ above its 50-day and rising · Weakening ↘ above, falling · Lagging ↓ below, falling · Improving ↗ below, rising. Longs: ✓ Leading/Weakening (68–69% WR), ⚠️ Lagging (58%, more stops) — caution, not a veto. Shorts: context only (no reliable effect). Replaces the 3-day Sector Support, which was backwards for longs · Src A = TV alert, S = scan · STB / TS / TVX = where the Nightly Merge got the ticker (blank = not from a merge)\n');

      // 17 Dec 2026 A18 B1/B2 (David approved): path and room as secondary, untested detail. BB midpoint is the principal
      // reference; NWE centreline alongside (sid-levels.py → brief-DATE-levels.json). Exits stay RSI 50 / stop.
      console.log('**4. Path & reference levels (untested detail)**\n');
      const lv = (() => { try { return JSON.parse(fs.readFileSync(String(sidBriefFile).replace(/-sid\.json$/, '-levels.json'), 'utf8')).results || {}; } catch (_) { return {}; } })();
      const lvCell = (price, atr) => price == null ? 'n/a' : `${price.toFixed(2)} · ${atr == null ? 'n/a' : (atr <= 0 ? 'already beyond' : atr.toFixed(1) + ' ATR')}`;
      // 19 Dec 2026 (David, INTU review): BB mid 5-day drift and the earnings-anchored VWAP (≤ 15 sessions after earnings).
      const driftCell = L => L.mid_5d_atr == null ? 'n/a' : `${L.mid_5d_atr >= 0 ? '+' : ''}${L.mid_5d_atr.toFixed(1)} ATR ${L.mid_5d_atr > 0.25 ? '↑' : L.mid_5d_atr < -0.25 ? '↓' : '→'}`;
      const earnCell = (L, t) => L.earn_vwap == null ? '—' : `${L.earn_vwap.toFixed(2)} · ${L.earn_vwap_atr >= 0 ? 'above' : 'below'} ${Math.abs(L.earn_vwap_atr).toFixed(1)} ATR · ${L.earn_sessions}d${(t.dir === 'long' && L.earn_vwap_atr < 0) || (t.dir === 'short' && L.earn_vwap_atr > 0) ? ' ⚠️' : ''}`;
      mdTable(['Ticker', 'BB mid (principal)', 'Mid 5d', 'Earnings VWAP', 'NWE centre', 'RSI 50 reach', 'Path', 'In the way', 'Room to it'],
        primary.map(t => {
          const L = lv[T.bare(t.sym)] || {};
          const bbTxt = L.bb_mid != null ? lvCell(L.bb_mid, L.bb_mid_atr) : (t.mid ? `${t.mid.roomAtr.toFixed(1)} ATR` : 'n/a');
          const nweTxt = L.nwe_centre != null ? `${lvCell(L.nwe_centre, L.nwe_atr)} · ${L.nwe_dir}` : (L.reason ? `n/a (${L.reason})` : 'n/a');
          return [T.bare(t.sym), bbTxt + (t.mid && t.mid.warn ? ' ⚠️' : ''), driftCell(L), earnCell(L, t), nweTxt, reachCell(t), t.path,
            t.hurdle ? `${t.hurdle.label} ${t.hurdle.price.toFixed(2)}` : '—', t.hurdle && t.hurdle.distAtr != null ? t.hurdle.distAtr.toFixed(1) : '—'];
        }), new Set([5, 8]));
      console.log('\n**Section 4 Keys:**\n');
      console.log([
        '• Untested detail — not a forecast, not a ranking input. BB mid (SMA20) is the principal price reference; NWE centre shown alongside. Each: price at the signal close · ATR distance in the trade direction (already beyond = level is behind price) · ⚠️ BB mid beyond 2 ATR',
        '• Testing (R03): exiting at the first BB/NWE touch cost longs 0.17 / 0.26 ATR versus RSI 50 and showed no clear gain for shorts — reference only; exits stay RSI 50 / stop',
        '• RSI 50 reach = how often SID trades this far from the BB mid reached RSI 50 within 20 bars, and the median bars (3,399 corrected-engine trades; pooled guide)',
        '• In the way = nearest SMA50 / SMA200 / CAP zone between price and the BB mid; — = clear · Room to it = ATR · context only (barrier tests: MAs hold price no better than a random line)',
        '• Mid 5d = how far the BB mid (SMA20) moved over the last 5 sessions, in ATR (↓ falling, ↑ rising). A target that keeps moving toward or away from price changes the room — a falling mid on a long means less to gain at RSI 50 (INTU, Dec 2026) · untested detail',
        '• Earnings VWAP = VWAP anchored at the last earnings session (as David\'s Anchored VWAP Levels), shown for 15 sessions after earnings: price above/below it in ATR · sessions since. ⚠️ = long below it / short above it — price not yet back through the post-earnings average · untested detail, caution only',
      ].join('\n') + '\n');

      // Validated cautions (unchanged logic) — shown for the reviewed rows only.
      function printSidCallouts() {
      const rv = primary.map(t => rowOf.get(t.sym));
      const rvS = rv.filter(r => r.isShortPass);
      const diGap = r => (r.diPlus != null && r.diMinus != null) ? (r.diPlus - r.diMinus) : null;
      // 21 Nov 2026: ADX 40–50 short warning removed (corrected engine: not adverse).
      const diWide = rvS.filter(r => { const g = diGap(r); return g != null && g >= 20; });
      if (diWide.length) console.log(`\n> ⚠️ SHORT completion risk — buyer DI gap ≥ 20 (corrected engine: 44% vs 53% win rate, 52% vs 41% stops; not an expectancy gate): ${diWide.map(r => `${T.bare(r.sym)} (${diGap(r).toFixed(0)})`).join(', ')}`);
      const diSup = rvS.filter(r => { const g = diGap(r); return g != null && g < 10; });
      if (diSup.length) console.log(`\n> ✓ SHORT DI supportive — DI against < 10 (best short group: +0.03% avg, 29% whipsaw): ${diSup.map(r => `${T.bare(r.sym)} (${diGap(r).toFixed(0)})`).join(', ')}`);
      const rough = rv.filter(r => r.isLongPass && diGap(r) != null && -diGap(r) >= 20);
      { const af = primary.filter(t => adxFallingShort(t));
        if (af.length) console.log(`\n> ✓ SHORT ADX falling at entry (corrected engine: 63% vs 49% win rate, PF 1.52 vs 0.87, 30% vs 46% stopped out; supportive, not a gate — only ~11% of shorts qualify): ${af.map(t => { const a = adxFallingShort(t); return `${T.bare(t.sym)} (${a.from.toFixed(0)}→${a.to.toFixed(0)})`; }).join(', ')}`); }
      if (rough.length) console.log(`\n> ℹ️ LONG rough ride — sellers lead the DI by ≥ 20 (corrected engine: 55% vs 67% win rate, PF 1.10 vs 1.52, 39% vs 30% stopped out; a heads-up, not a skip — the bigger the lead, the rougher): ${rough.map(r => `${T.bare(r.sym)} (${(-diGap(r)).toFixed(0)})`).join(', ')}`);
      const ustr = primary.filter(t => (t.warnings || []).includes('LONG_UNUSUAL_STRETCH'));
      if (ustr.length) console.log(`\n> ⚠️ LONG unusual stretch — further below the BB mid than this stock usually goes (top 20% of its own 500 bars; 63% vs 78% WR, flagged losers larger): ${ustr.map(t => `${T.bare(t.sym)} (P${Math.round(t.stretchPctl)})`).join(', ')}`);
      const farMid = primary.filter(t => t.mid && t.mid.warn);
      if (farMid.length) console.log(`\n> 📏 FAR FROM THE BB MID — more than 2 ATR to travel; RSI 50 reached less often and later (corrected engine: longs 73% → 52%, shorts 62% → 43% as room goes 2 → 3+ ATR; actual RSI-50 exits 56% → 33% / 38% → 33%): ${farMid.map(t => `${T.bare(t.sym)} (${t.mid.roomAtr.toFixed(1)} ATR, ${t.mid.reach}% in ~${t.mid.med} bars, RSI-50 exit ${t.mid.exit}%)`).join(', ')}`);
      // 8 Dec 2026 (David, ADOPTED): ATR% >= 5 → half size. Corrected engine: win rate unchanged but average loss ~4× larger
      // (−12.5% vs −2.7%); live trades Sep–Dec ATR% >= 5: 1 of 6 won. A sizing rule — does not change status.
      const half = primary.filter(t => t.halfSize);
      if (half.length) console.log(`\n> ½ SIZE — ATR% ≥ 5 (rule adopted 8 Dec 2026: losses ~4× larger in % terms): ${half.map(t => `${T.bare(t.sym)} ${t.dir === 'long' ? 'L' : 'S'} (${t.atrPct.toFixed(1)}%)`).join(', ')}`);
      const ahu = primary.filter(t => (t.warnings || []).includes('AH_ROOM_USED'));
      if (ahu.length) console.log(`\n> ⚠️ After-hours move has used up the room — measured from the after-hours price, little is left to the BB mid while the stop is unchanged (arithmetic, not a tested statistic; re-check at the open): ${ahu.map(t => { const r = t.events.ahRoom; return `${T.bare(t.sym)} ${t.dir === 'long' ? 'L' : 'S'} (${r.roomLeft.toFixed(1)} ATR to mid vs ${r.stopFrom != null ? r.stopFrom.toFixed(1) : 'n/a'} ATR to stop)`; }).join(', ')}`);
      const usma = primary.filter(t => (t.warnings || []).includes('LONG_SMA50_STRETCH'));
      if (usma.length) console.log(`\n> ⚠️ LONG far below SMA50 — top 10% of this stock's own 500 bars (corrected engine: 56% vs 68% win rate, 41% vs 26% stopped out; average return not worse — expect a rougher ride, not a veto): ${usma.map(t => `${T.bare(t.sym)} (P${Math.round(t.sma50Pctl)}, ${Math.abs(t.sma50Dist ?? 0).toFixed(1)} ATR)`).join(', ')}`);
      // Gap/ATR reminder (David, 6 Nov 2026; bands revised 23 Nov 2026 on the anchored SID definition —
      // analysis/sid-gap-atr-episode/RESULTS_REENTRY_CANDLE.md). Context, not a hard filter.
      const gWide = rv.filter(r => r.gatrRatio != null && (r.isLongPass ? r.gatrRatio >= 3.0 : r.gatrRatio > 3.0));
      if (gWide.length) console.log(`\n> ⚠️ Gap/ATR wide stop — longs ≥ 3.0 are the weakest band; shorts > 3.0 carry tail losses: ${gWide.map(r => `${T.bare(r.sym)} ${r.isLongPass ? 'L' : 'S'} (${r.gatrRatio.toFixed(2)})`).join(', ')}`);
      console.log(`\n> 📏 Gap/ATR (SID setup extreme vs signal close ÷ ATR14): longs 1.0–2.0 = best band (prioritise) · 2.0–3.0 weaker · 3.0+ weakest · shorts > 3.0 = tail-loss risk. None is a gate.`);
      }
    } else {
      console.log('\n*No alert reached Review now or Conditional today — see the appendix for every alert and its reason.*');
    }

    // ── Compact appendix — every non-promoted alert, with its primary reason ──
    const rest = triaged.filter(t => t.status !== T.STATUS.REVIEW && t.status !== T.STATUS.COND);
    if (rest.length) {
      console.log(`\n*Appendix — not promoted today (${rest.length}):*\n`);
      for (const st of [T.STATUS.LEARN, T.STATUS.EXCL, T.STATUS.DATA]) {
        const g = rest.filter(t => t.status === st);
        if (!g.length) continue;
        console.log(`**${st} (${g.length})**`);
        g.forEach(t => console.log(`- ${T.appendixLine(t)}`));
        console.log('');
      }
    }

    // ── Data availability + thresholds (so nothing is buried in code) ──
    const capN = triaged.filter(t => t.cap.available).length;
    const sma50N = triaged.filter(t => t.ma.d50 != null).length;
    const C = T.CFG;
    console.log(`*Data: CAP is checked by eye on the SID1/SID2 review layouts (not scanned) · SMA50/200 (MA Ribbon MA #2/#4) for ${sma50N}/${triaged.length} · BB mid = path proxy for RSI 50 (not a guaranteed target) · Pivots, pattern targets, Weekly MACD and sector structure/turn are not in the SID Data Window → n/a · WT3D/OBV-MACD excluded by design.*`);
    console.log(`*Thresholds: Open/Cleared ≥${C.ROOM_OPEN_ATR} ATR room · limited initial room <${C.ROOM_MIN_ATR} ATR (context, not an automatic exclusion) · cluster ${C.CLUSTER_ATR} ATR · MACD fast ≥${C.MACD_FAST} · DI shift ±${C.DI_SHIFT_PTS} pts over 3 bars · earnings ≤${C.EARNINGS_TRADING_DAYS} trading days · after-hours move ≥${C.OVERNIGHT_MOVE_ATR} ATR · missed entry = earlier alert ≤${C.ENTRY_MISSED_LOOKBACK}d and ≥${C.ENTRY_MISSED_ATR} ATR in favour · multiple context conditions lower review priority but do not create an exclusion.*\n`);
  }
  // SPY Regime Gate removed 28 Aug 2026 — see extraction removal note near top of file.

  // ── Pullback Section (output retired 26 Aug 2026 — see wrapped block below) ──

  // Stage counts
  const stage3 = pullbackUnique.filter(r => r.stageInfo.stage === 3);
  const stage2 = pullbackUnique.filter(r => r.stageInfo.stage === 2);
  const stage1 = pullbackUnique.filter(r => r.stageInfo.stage === 1);
  const stage0 = pullbackUnique.filter(r => r.stageInfo.stage === 0);
  // Stage 3 split: breakout vs in-band
  const stage3Breakout = stage3.filter(r => r.stageInfo.kind === 'breakout');
  const stage3InBand   = stage3.filter(r => r.stageInfo.kind === 'inband');

  // Sort: stage desc then RVOL desc — Stage 0 WATCH hidden from output
  const pbSorted = [...stage3, ...stage2, ...stage1]
    .sort((a, b) => {
      if (b.stageInfo.stage !== a.stageInfo.stage) return b.stageInfo.stage - a.stageInfo.stage;
      return (b.rvol ?? 0) - (a.rvol ?? 0);
    });

  // Check whether Pullback-specific indicators were present in the scan data
  const pbBookerFound    = pbProcessed.some(r => r.pb_flag != null || r.up_arrow != null);
  const pbSlingshotFound = pbProcessed.some(r => r.ema38 != null || r.ema62 != null);
  const pbIndicatorWarn  = (!pbBookerFound || !pbSlingshotFound) && pbProcessed.length > 0
    ? '\n    ⚠️ INDICATOR DATA MISSING — add to PULLBACK layout data window:\n' +
      (!pbBookerFound    ? '       · ADX + EMA21 Trend Setup [Booker Method] (Pullback/Breakout signals)\n' : '') +
      (!pbSlingshotFound ? '       · CM_SlingShotSystem (EMA38/EMA62 bands)\n' : '')
    : '';

  const pbHeader2 = `${'═'.repeat(44)}\n📈 PULLBACK SCREENER  —  ${pbSorted.length} tickers shown (${stage0.length} WATCH hidden)\n    Stage 3 🟢 BREAKOUT: ${stage3Breakout.length}  |  🔵 IN-BAND: ${stage3InBand.length}  |  Stage 2 🟠 EMA21: ${stage2.length}  |  Stage 1 🟡 PB: ${stage1.length}\n    Entries require price ≥ EMA21 (no negative %). ADX 20–40 filter applied upstream.\n    ⚑ LuxAlgo HTF Divergence: manual chart check required.${pbIndicatorWarn}\n${'═'.repeat(44)}`;

  // ── Pullback section retired (David, 26 Aug 2026): "delete all references to the
  // old Pullback & ADX Continuation" — folded into LORP Trend/Pullback tables instead.
  // Wrapped rather than deleted, matching the existing ADX Continuation precedent below.
  if (false) {
  if (pbSorted.length === 0) {
    const watchNote = stage0.length > 0 ? ` *(${stage0.length} WATCH-only hidden)*` : '';
    console.log(`**📈 PULLBACK** — No Stage 1–3 candidates${watchNote}\n`);
  } else {
    console.log(pbHeader2 + '\n');

    const pbTableHeader  = '| Ticker | Price | Stage | EMA38 | EMA62 | EMA21 | % EMA21 | Band↑ | VD | GP Zone | PP | CAP | Also |';
    const pbTableDivider = '|--------|-------|-------|-------|-------|-------|---------|-------|----|---------|-----|-----|------|';
    console.log(pbTableHeader);
    console.log(pbTableDivider);

    pbSorted.forEach(r => {
      const stageStr  = `${r.stageInfo.label}`;
      const ema38Str  = r.ema38 != null ? `$${r.ema38.toFixed(2)}` : '—';
      const ema62Str  = r.ema62 != null ? `$${r.ema62.toFixed(2)}` : '—';
      const ema21Str  = r.ema21 != null ? `$${r.ema21.toFixed(2)}` : '—';
      const pctE21     = r.stageInfo?.pctAboveEma21;
      const pctE21Str  = pctE21 != null ? `${pctE21 >= 0 ? '+' : ''}${pctE21.toFixed(1)}%` : '—';
      const bandStr   = r.bandValid === true ? '✓' : r.bandValid === false ? '✗' : '—';
      const vdStr     = r.vdPos === true ? '▲' : r.vdPos === false ? '▼' : '—';
      const gpStr     = pbGpStatus(r.gpFlag, r.gpTop, r.gpBot, r.price, r.atr);
      const ppStr     = r.ppFlag != null && r.ppFlag >= 1 ? '★' : '—';
      // Show ALL firing CAP signals (demand AND supply), not just the highest priority.
      // Supply (SS/CS) matters as much as demand (SD/CD) and must not be masked.
      const capParts = [];
      if (r.pbCapClimaxDemand > 0) capParts.push('🔥 CD');
      if (r.pbCapStrongDemand > 0) capParts.push('💪 SD');
      if (r.pbCapClimaxSupply > 0) capParts.push('🔥 CS');
      if (r.pbCapStrongSupply > 0) capParts.push('💪 SS');
      const capStr = capParts.length ? capParts.join(' ') : (r.pbCapDemand != null ? '—' : '');
      console.log(`| ${r.sym} | $${fmt(r.price)} | ${stageStr} | ${ema38Str} | ${ema62Str} | ${ema21Str} | ${pctE21Str} | ${bandStr} | ${vdStr} | ${gpStr} | ${ppStr} | ${capStr} | ${alsoTag(r.sym, 'PB')} |`);
    });
    console.log('');

    // Invalidated by GP zone
    if (pbInvalidatedGP.length > 0) {
      console.log(`*⛔ GP Zone invalidated (suppressed): ${pbInvalidatedGP.map(r => r.sym).join(' · ')}*\n`);
    }
  }
  } // end retired Pullback section (David, 26 Aug 2026)

  // ── ADX Breakout ── REMOVED from brief per user #8 (Jul 2026); ADX now shown in the LORP table
  {
    function printAdxContRow(r) {
      const closeStr = r.price != null ? `$${fmt(r.price)}` : '—';
      const adxStr   = r.adx   != null ? r.adx.toFixed(1)   : '—';
      const diStr    = (r.diPlus != null && r.diMinus != null) ? `${r.diPlus.toFixed(0)}/${r.diMinus.toFixed(0)}` : '—';
      const brk      = (r.price != null && r.boxUpper != null && r.price > r.boxUpper) ? '↑ box'
                     : (r.price != null && r.boxLower != null && r.price < r.boxLower) ? '↓ box'
                     : '—';
      const bqTag    = r.bookerQualUp === 1 ? ' 🔔 BQ↑' : r.bookerQualDown === 1 ? ' 🔔 BQ↓' : '';
      console.log(`| ${r.sym}${bqTag} | ${closeStr} | ${adxStr} | ${diStr} | ${brk} | ${alsoTag(r.sym, 'ADX')} |`);
    }
    function printAdxBBWPRow(r) {
      const closeStr   = r.price != null ? `$${fmt(r.price)}` : '—';
      const adxStr     = r.adx   != null ? r.adx.toFixed(1)   : '—';
      const bbwpStr    = r.bbwp  != null ? r.bbwp.toFixed(1)  : '—';
      const aboveSMA20 = r.basis != null && r.price != null ? r.price > r.basis : null;
      const direction  = aboveSMA20 === true ? '↑' : aboveSMA20 === false ? '↓' : '—';
      const bqTag      = r.bookerQualUp  === 1 ? ' 🔔 BQ↑'
                       : r.bookerQualDown === 1 ? ' 🔔 BQ↓'
                       : '';
      console.log(`| ${r.sym}${bqTag} | ${closeStr} | ${adxStr} | ${bbwpStr} | ${direction} | ${alsoTag(r.sym, 'ADX')} |`);
    }

    const hasCoiling  = adxCoiling.length  > 0;   // now: continuation candidates
    const hasExtended = adxExtended.length > 0;

    if (false && (hasCoiling || hasExtended)) {  // #8: ADX Breakout section suppressed
      if (hasCoiling) {
        console.log(`**⚡ ADX CONTINUATION (ADX ≥ 25) — ${adxCoiling.length} tickers**\n`);
        console.log('| Ticker | Close | ADX | DI+/DI- | Break | Also |');
        console.log('|--------|-------|-----|---------|-------|------|');
        adxCoiling.forEach(printAdxContRow);
        console.log('');
      }
      if (hasExtended) {
        console.log(`**⚠️ BBWP EXTENDED (≥98%) — ${adxExtended.length} tickers**\n`);
        console.log('| Ticker | Close | ADX | BBWP | vs SMA20 | Also |');
        console.log('|--------|-------|-----|------|----------|------|');
        adxExtended.forEach(printAdxBBWPRow);
        console.log('');
      }
      console.log('*ADX ≥ 25 + DI direction + close beyond Box = continuation breakout · 25–40 cap applied by TV Screener · 🔔 BQ = Booker Quality signal*\n');
      console.log('*⚠️ Confirm breakout direction + ADX rising on chart before acting*\n');
    }
    // No output when neither section has candidates — correct and expected
  }

  // ── Below EMA50 ──
  {
    const belowEMA50 = neutral.filter(r => r.aboveEMA50 === false).map(r => r.sym);
    if (belowEMA50.length) {
      console.log('---\n');
      console.log(`**⬇️ BELOW EMA50 — ${belowEMA50.length} symbols**\n`);
      for (let i = 0; i < belowEMA50.length; i += 8) {
        console.log(belowEMA50.slice(i, i+8).join(' · '));
      }
      console.log('');
    }
  }

  // ── Errors ──
  if (errors.length) {
    console.log('---\n');
    console.log(`**⚠️ SCAN ERRORS — ${errors.length} symbols**\n`);
    errors.forEach(r => console.log(`- ${r.sym}: ${r.error}`));
    console.log('');
  }

  // ── Footer ──
  console.log('---\n');
  console.log('*⚠️ Preliminary screen only — confirm on chart before acting*  ');
  console.log('*LORP: Pre-filtered by TV Screener (ATR<5%, MACD>0, EMA21>EMA34, Vol>500K, RelVol>1.0, Price>EMA34, Aroon Down<30%, RSI 45-75)*  ');
  console.log('*Context-list filters: RVOL>0.8, RVOL<4 and valid LC data; a genuine LC entry is always retained and annotated*');
  console.log('*Structure: PB = confirmed HH→HL with HL ≤7 completed bars old · TREND = not PB and price above 7 bars ago · HIST20 = HH→HL aged 8–20 bars · OTHER = neither*  ');
  console.log('');
  console.log('📐 **CONFLUENCE FACTORS BY STRATEGY**\n');
  console.log('**LORP:** 🟢 LC Premium Buy signal · momentum and sector/MACD-cross context shown for review (CAP checked by eye on LORP Clean)  ');
  console.log('         Sig = FRESH fires only — markers already in the prior brief are filtered as carried-over · ·Nc = N held-over markers suppressed\n');
  console.log('**SID:**  Long: RSI crossed below 30 (OS touch) · RSI rising  ');
  console.log('          Short: RSI crossed above 70 (OB touch) · RSI falling  ');
  console.log('          Mechanical confirmation: RSI and the MACD line turn together inside the fresh-touch window · MACD/signal crossover is NOT required · Weekly RSI direction is mandatory  ');
  console.log('          Long context: faster upward MACD-line turn is supportive, but its validated speed measure is not yet exported here · no ADX/DI/MACD-distance/SMA/volume veto  ');
  console.log('          Short context: buyer DI gap ≥20 = more stops / lower completion (not an expectancy gate) · ADX 40–50 warning dropped 21 Nov (corrected engine) · no Hist% +0.25 veto  ');
  console.log('          Path: BB midpoint = target · MA = possible hurdles and ATR room (CAP checked by eye on SID/LORP Clean) · Gap/ATR is displayed execution context, not a validated selection gate  ');
  console.log('          Pattern context: confirmed Double Bottom with measured target still open was supportive in the 75-symbol SID v10.5.21 study; Double Top was not · if a target was reached, distinguish reversed back through from still beyond · context only, not a gate · chart review required until target state is exported  ');
  console.log('**MACD State:** Hist% = (MACD − signal) / price × 100 · converging/expanding and fast/slow describe MACD Histogram behaviour · MACD means the MACD line  ');
  console.log('          RVOL/volume, ATR%, sector rotation and MA position are context only and do not create or veto an entry\n');

  // ── CSV Export ──
  // Save alongside the LORP JSON but with standardised name for email attachment
  const csvPath = briefFile.replace(/-lorp\.json$/, '-data.csv').replace(/\.json$/, '-data.csv');
  const csvRows = [];

  // Header — new fields aligned with current brief design
  csvRows.push('Section,Ticker,Price,Type,Dist,ATR%,RVOL,VD,Aroon,WRB,EMA50,SMA200,GP_Flag,GP_Top,GP_Bot');

  // LORP SCREENER
  lorpScreener.forEach(r => {
    const vdStr  = r.vdPos === true ? 'Buy' : r.vdPos === false ? 'Sell' : '';
    const wrbStr = r.wrbInPrior === true ? 'WRB' : '';
    csvRows.push([
      'LORP SCREENER', r.sym, fmt(r.price), r.entryType ?? '',
      r.distFromKernel != null ? r.distFromKernel.toFixed(2) : '',
      r.atrPct != null ? r.atrPct.toFixed(1) : '',
      r.rvol   != null ? r.rvol.toFixed(1)   : '',
      vdStr,
      r.aroon  != null ? r.aroon.toFixed(0)  : '',
      wrbStr,
      r.ma1    != null ? r.ma1.toFixed(2)    : '',
      r.ma2    != null ? r.ma2.toFixed(2)    : '',
      '', '', '',  // GP_Flag, GP_Top, GP_Bot — not on LORP layout
    ].join(','));
  });

  // LORP BRIEF
  lorpBriefTickers.forEach(r => {
    const vdStr  = r.vdPos === true ? 'Buy' : r.vdPos === false ? 'Sell' : '';
    const wrbStr = r.wrbInPrior === true ? 'WRB' : '';
    csvRows.push([
      'LORP BRIEF', r.sym, fmt(r.price), r.entryType ?? '',
      r.distFromKernel != null ? r.distFromKernel.toFixed(2) : '',
      r.atrPct != null ? r.atrPct.toFixed(1) : '',
      r.rvol   != null ? r.rvol.toFixed(1)   : '',
      vdStr,
      r.aroon  != null ? r.aroon.toFixed(0)  : '',
      wrbStr,
      r.ma1    != null ? r.ma1.toFixed(2)    : '',
      r.ma2    != null ? r.ma2.toFixed(2)    : '',
      '', '', '',  // GP_Flag, GP_Top, GP_Bot — not on LORP layout
    ].join(','));
  });

  // Screener tickers not found in scan
  if (screenerMissed.length > 0) {
    screenerMissed.forEach(t => {
      csvRows.push(`LORP SCREENER (not scanned),${t},,,,,,,,,,,,,,`);
    });
  }

  // SID
  sidResults.filter(r => !r.error && (r.isLongPass || r.isShortPass)).forEach(r => {
    const dirStr = r.isLongPass ? 'Long' : 'Short';
    const vdStr  = r.vdPos === true ? 'Buy' : r.vdPos === false ? 'Sell' : '';
    csvRows.push([
      'SID', r.sym, fmt(r.price), dirStr,
      '', '',
      r.rvol   != null ? r.rvol.toFixed(1)   : '',
      vdStr,
      r.aroon  != null ? r.aroon.toFixed(0)  : '',
      '',
      '', '',
      r.gpFlag != null ? r.gpFlag.toFixed(0) : '',
      r.gpTop  != null ? r.gpTop.toFixed(2)  : '',
      r.gpBot  != null ? r.gpBot.toFixed(2)  : '',
    ].join(','));
  });

  // PULLBACK
  pullbackUnique.forEach(r => {
    const vdStr   = r.vdPos === true ? 'Buy' : r.vdPos === false ? 'Sell' : '';
    const stageStr = r.stageInfo ? `Stage ${r.stageInfo.stage}` : '';
    csvRows.push([
      'PULLBACK', r.sym, fmt(r.price), stageStr,
      '', '', r.rvol != null ? r.rvol.toFixed(1) : '',
      vdStr, '', '',
      r.ema38 != null ? r.ema38.toFixed(2) : '',
      r.ema62 != null ? r.ema62.toFixed(2) : '',
      r.gpFlag != null ? r.gpFlag.toFixed(0) : '',
      r.gpTop  != null ? r.gpTop.toFixed(2)  : '',
      r.gpBot  != null ? r.gpBot.toFixed(2)  : '',
    ].join(','));
  });

  // ADX BREAKOUT SCREENER (coiling only — BBWP ≤5)
  adxCoiling.forEach(r => {
    const vdStr   = r.vd    != null ? (r.vd > 0 ? 'Buy' : 'Sell') : '';
    const bbwpStr = r.bbwp  != null ? r.bbwp.toFixed(1) : '';
    const dirStr  = r.basis != null && r.price != null ? (r.price > r.basis ? 'above' : 'below') : '';
    csvRows.push([
      'ADX BREAKOUT SCREENER', r.sym, fmt(r.price), '',
      '', '', r.rvol != null ? r.rvol.toFixed(1) : '',
      vdStr, bbwpStr, dirStr, '', '',
      '', '', '',  // GP_Flag, GP_Top, GP_Bot — not on ADX layout
    ].join(','));
  });

  const fsSync = require('fs');
  fsSync.writeFileSync(csvPath, csvRows.join('\n'), 'utf8');
  process.stderr.write(`[csv] Written to ${csvPath}\n`);

  // ── LORP BRIEF Import File ──
  // David (13 Sep 2026): Rebuilt to match David's actual instruction — Brief Output
  // for LORP carries ONLY tickers still waiting on a reversion signal that have not
  // yet fired an actual LC entry. The old lorpBriefScreenerSyms gate (any LORP-screener
  // ticker with positive Buy VD, regardless of signal) is removed: it was pulling in
  // ~40+ tickers/day that never appeared in the printed Trend/Pullback tables — the same
  // bloat pattern fixed for the Trend table's own display on 9 Sep 2026, but never
  // mirrored into this list. Once a ticker fires an LC entry it belongs in Trend and is
  // David's call to act on or not — it stops being carried forward as a "watch."
  const firedTodaySet = new Set(
    lorpAll.filter(r => r.lorpBuySignal || r.lorpSellSignal).map(r => bareSym(r.sym))
  );
  // Today's native-Pullback (reversion-only, not-yet-fired) tickers.
  const lorpNativePullbackSyms = lorpPullbackRows
    .map(r => bareSym(r.sym))
    .filter(sym => !firedTodaySet.has(sym));
  // Persistent watchlist tickers still active AND not fired since — included so a
  // reversion being watched keeps getting scanned even if it briefly drops out of
  // today's native-Pullback classification, without carrying anything that has fired.
  const lorpWatchlistActive = globalThis._lorpWatchlist
    ? Object.entries(globalThis._lorpWatchlist)
        .filter(([sym, e]) => e.status === 'active' && !firedTodaySet.has(sym))
        .map(([sym]) => sym)
        .filter(sym => !lorpNativePullbackSyms.includes(sym))
    : [];
  const lorpBriefImport = [...new Set([...lorpWatchlistActive, ...lorpNativePullbackSyms])].sort();

  const importPath = briefFile.replace('.json', '-brief-import.txt');
  fsSync.writeFileSync(importPath, lorpBriefImport.join('\n') + '\n', 'utf8');
  process.stderr.write(`[import] LORP BRIEF import (${lorpBriefImport.length} tickers) written to ${importPath}\n`);

  // ── Watchlist Updates Sidecar ──
  // Generates a JSON sidecar consumed by push-watchlist.cjs to update TV BRIEF sections
  const briefDateMatch = briefFile.match(/brief-(\d{4}-\d{2}-\d{2})/);
  const briefDate = briefDateMatch ? briefDateMatch[1] : localDateStr();

  const sidBriefTickers = sidResults
    .filter(r => !r.error && (r.isLongPass || r.isShortPass))
    .map(r => r.sym);

  // ADX Continuation and Pullback retired (David, 26 Aug 2026) — no longer contribute to
  // Brief Output. Kept as unused local computations elsewhere in the file rather than
  // deleted outright, matching how the print sections themselves were retired above.

  // Merge LORP + SID outputs into a single deduplicated, sorted list
  const briefOutputTickers = [
    ...new Set([
      ...lorpBriefImport,
      ...sidBriefTickers.map(s => bareSym(s)),
    ]),
  ].sort();

  // David (13 Sep 2026): fix for the 9 Sep "ASX/invalid" bug. Root cause: this sidecar
  // was writing BARE tickers (no exchange prefix); push-watchlist.cjs's
  // resolveExchangePrefix can only recover a prefix by finding the ticker somewhere ELSE
  // in the current TV watchlist, which fails for a ticker that's brand new to the
  // watchlist — exactly the case for fresh LORP Pullback/reversion candidates (MLYS, PBR,
  // RHI, SHG on 9 Sep). None were actually ASX-listed; they just had nowhere to borrow a
  // prefix from, fell back to bare, and sync-watchlist.cjs's isValidTicker regex (which
  // requires EXCHANGE:TICKER) then rejected them and mislabelled them "ASX/invalid".
  // Fix: never lose the prefix in the first place. Today's scans (lorpAll, sidResults)
  // already carry fully-qualified symbols before bareSym() strips them for display —
  // build a lookup back to that qualified form for the sidecar TV actually consumes.
  // The printed footer and brief-import.txt stay bare (unchanged, for readability).
  const qualifiedSymOf = new Map();
  for (const r of [...lorpAll, ...sidResults]) {
    if (r && r.sym) qualifiedSymOf.set(bareSym(r.sym), r.sym);
  }
  const briefOutputTickersQualified = briefOutputTickers.map(sym => qualifiedSymOf.get(sym) || sym);

  const watchlistUpdates = {
    date: briefDate,
    generated_at: new Date().toISOString(),
    sections: {
      'Brief Output': briefOutputTickersQualified,
    },
  };

  const sidecarPath = /-lorp\.json$/.test(briefFile)
    ? briefFile.replace(/-lorp\.json$/, '-watchlist-updates.json')
    : briefFile.replace(/\.json$/, '-watchlist-updates.json');
  fsSync.writeFileSync(sidecarPath, JSON.stringify(watchlistUpdates, null, 2), 'utf8');
  process.stderr.write(`[watchlist] Updates written to ${sidecarPath}\n`);

  // Also append to tables output
  if (lorpBriefImport.length > 0) {
    const importNote = `\n---\n\n**📋 Brief Output — ${briefOutputTickers.length} tickers** *(LORP · SID — pushed to watchlist)*\n\n${briefOutputTickers.join(' · ')}\n`;
    process.stdout.write(importNote);
  }

// ══════════════════════════════════════════════════════════════════
// VERBOSE OUTPUT (--verbose flag)
// ══════════════════════════════════════════════════════════════════
} else {

  console.log(`\nLORP / SID / ADX BREAKOUT / PULLBACK MORNING BRIEF — ${ts}`);
  console.log(`Preliminary screen only. Run Mac Automator before acting on any signal.\n`);
  console.log('═'.repeat(60));

  // ── SUMMARY TABLE ────────────────────────────────────────────────
  {
    console.log('\nSUMMARY\n');
    const COL_SYM  = 8;
    const COL_STRAT = 20;
    const header = 'SYMBOL'.padEnd(COL_SYM) + 'STRATEGY'.padEnd(COL_STRAT) + 'DETAIL';
    console.log('  ' + header);
    console.log('  ' + '─'.repeat(header.length));

    const summaryRows = results
      .filter(r => !r.error)
      .map(r => {
        let strategy, detail;
        if (r.strategy === 'LORP') {
          strategy = 'LORP PASS';
          detail   = `Full confluence ✓`;
        } else if (r.strategy === 'LORP_WATCH') {
          strategy = 'LORP WATCH';
          detail   = `Tier 1 pass, Tier 2 marginal`;
        } else if (adxCoilingAll.find(a => a.sym === r.sym)) {
          strategy = 'ADX BREAKOUT';
          const adxEntry = adxCoilingAll.find(a => a.sym === r.sym);
          detail = adxEntry?.bbwp != null
            ? `BBWP ${adxEntry.bbwp.toFixed(1)}${adxEntry.bbwp <= 5 ? ' (coiling)' : adxEntry.bbwp >= 98 ? ' (extended)' : ''}`
            : `ADX ${adxEntry?.adx?.toFixed(1) ?? '?'} (coiling)`;
        } else if (pullbackAll.find(a => a.sym === r.sym)) {
          strategy = 'PULLBACK';
          detail   = `Partial screen ✓`;
        } else {
          strategy = 'Neutral';
          detail   = r.aboveEMA50 === false ? 'Below EMA50' : 'No signal';
        }
        return { sym: r.sym, strategy, detail };
      });

    summaryRows.forEach(row => {
      console.log('  ' + row.sym.padEnd(COL_SYM) + row.strategy.padEnd(COL_STRAT) + row.detail);
    });

    const active = summaryRows.filter(r => r.strategy !== 'Neutral').length;
    console.log(`\n  ${active} active signal${active !== 1 ? 's' : ''} / ${summaryRows.length} symbols scanned`);
    if (errors.length) console.log(`  ⚠️  ${errors.length} symbol${errors.length !== 1 ? 's' : ''} with errors (see bottom)`);
    console.log('');
  }

  // ── SID note ──
  console.log('\n⚡ SID OB/OS — see SID section at bottom of this email (BTW universe · RSI OB≥70 / OS≤30)\n');

  // ── LORP Pass ──
  if (lorp.length > 0) {
    console.log('═'.repeat(60));
    console.log(`\n✅ LORP PASS — ${lorp.length} signals (Tier 1 + Tier 2 confirmed)\n`);
    console.log('  Check chart for LORP entry signal before acting.\n');
    console.log('  Ticker  Price       ADX    ATR%   RVOL   VD          Aroon');
    console.log('  ' + '─'.repeat(75));
    lorp.forEach(r => {
      const vdStr    = r.vdPos === true ? 'Buy ✓' : r.vdPos === false ? 'Sell ⚠️' : '—';
      const adxStr   = r.adx     != null ? r.adx.toFixed(1)     : '—';
      const atrStr   = r.atrPct  != null ? r.atrPct.toFixed(1) + '%' : '—';
      const rvolStr  = fmtRvol(r.rvol, r.rvolDir);
      const aroonStr = r.aroon   != null ? r.aroon.toFixed(0)   : '—';
      console.log(`  ${r.sym.padEnd(6)}  $${String(r.price?.toFixed(2)).padEnd(10)}  ${adxStr.padEnd(5)}  ${atrStr.padEnd(6)} ${rvolStr.padEnd(6)} ${vdStr.padEnd(10)}  ${aroonStr}`);
    });
    console.log('');
  }

  // ── LORP Watch ──
  if (lorpWatch.length > 0) {
    console.log('═'.repeat(60));
    console.log(`\n⚠️ LORP WATCH — ${lorpWatch.length} signals (Tier 1 pass, Tier 2 marginal)\n`);
    console.log('  Review Tier 2 breakdown before acting.\n');
    lorpWatch.forEach(r => {
      const adxStr   = r.adx     != null ? `ADX ${r.adx.toFixed(1)}` : 'ADX n/a';
      const atrStr   = r.atrPct  != null ? `ATR% ${r.atrPct.toFixed(1)}%` : 'ATR% n/a';
      console.log(`  ${r.sym.padEnd(6)}  $${String(r.price?.toFixed(2)).padEnd(10)}  ${adxStr}  ${atrStr}`);
      console.log(`         Tier 2: ${lorpT2Breakdown(r)}`);
      console.log('');
    });
  }

  // ── ADX Breakout ──
  {
    console.log('\n' + '═'.repeat(60));
    if (adxCoiling.length > 0 || adxExtended.length > 0) {
      if (adxCoiling.length > 0) {
        console.log(`\n⚡ ADX BREAKOUT — BBWP COILING (≤5%) — ${adxCoiling.length} tickers\n`);
        adxCoiling.forEach(r => {
          const bbwpStr = r.bbwp != null ? `BBWP ${r.bbwp.toFixed(1)}` : `ADX ${r.adx?.toFixed(1) ?? '?'}`;
          const bqStr   = r.bookerQualUp === 1 ? ' 🔔 BQ↑' : r.bookerQualDown === 1 ? ' 🔔 BQ↓' : '';
          const dirStr  = r.basis != null && r.price != null ? (r.price > r.basis ? ' ↑ above SMA20' : ' ↓ below SMA20') : '';
          console.log(`  ${r.sym.padEnd(6)} ${bbwpStr}${bqStr}${dirStr}`);
        });
      }
      if (adxExtended.length > 0) {
        console.log(`\n⚠️  ADX BREAKOUT — BBWP EXTENDED (≥98%) — ${adxExtended.length} tickers\n`);
        adxExtended.forEach(r => {
          const bbwpStr = r.bbwp != null ? `BBWP ${r.bbwp.toFixed(1)}` : `ADX ${r.adx?.toFixed(1) ?? '?'}`;
          const bqStr   = r.bookerQualUp === 1 ? ' 🔔 BQ↑' : r.bookerQualDown === 1 ? ' 🔔 BQ↓' : '';
          const dirStr  = r.basis != null && r.price != null ? (r.price > r.basis ? ' ↑ above SMA20' : ' ↓ below SMA20') : '';
          console.log(`  ${r.sym.padEnd(6)} ${bbwpStr}${bqStr}${dirStr}`);
        });
      }
      console.log('');
    } else {
      console.log('\n📦 ADX BREAKOUT: No coiling (BBWP ≤5) or extended (BBWP ≥98) candidates\n');
    }
  }

  // ── Pullback ──
  {
    console.log('═'.repeat(60));
    if (pullbackAll.length > 0) {
      const ma1Label = pbHasData ? 'SMA50' : 'EMA50 proxy';
      console.log(`\n📈 PULLBACK SCREEN${pbHasData ? '' : ' — PARTIAL'} (Long-only trend pullback)\n`);
      if (!pbHasData) {
        console.log('  ⚠️  MA#1 = EMA50 in this scan — Pullback uses SMA50. Verify on Pullback chart.');
      }
      console.log('  ⚠️  EMA21 extension check requires Pullback CSV export via Mac Automator v1.1\n');
      pullbackAll.forEach(r => {
        const vdStr = r.vd != null ? (r.vd > 0 ? 'net buy pressure ✓' : 'net sell pressure ⚠️') : 'n/a';
        console.log(`  ${r.sym.padEnd(6)} Price ${r.price?.toFixed(2)} > ${ma1Label} ${r.ma1?.toFixed(2)} > SMA200 ${r.ma2?.toFixed(2)} ✓`);
        console.log(`         RVOL ${r.rvol != null ? fmtRvol(r.rvol, r.rvolDir, 2) : 'n/a'} ✓  ATR% ${r.atrPct != null ? r.atrPct.toFixed(2)+'%' : 'n/a'} ✓`);
        console.log(`         Vol Δ: ${vdStr}  ⚠️  Verify EMA21 extension via Automator v1.1`);
        console.log('');
      });
    } else {
      console.log('\n📈 PULLBACK SCREEN: No candidates\n');
    }
  }

  // ── Neutral ──
  if (neutral.length > 0) {
    console.log('\n' + '═'.repeat(60));
    console.log('\n— NEUTRAL\n');
    const belowEMA50 = neutral.filter(r => r.aboveEMA50 === false).map(r => r.sym);
    const mixed      = neutral.filter(r => r.aboveEMA50 !== false).map(r => r.sym);
    if (belowEMA50.length) console.log(`  Below EMA50: ${belowEMA50.join(', ')}`);
    if (mixed.length)      console.log(`  Mixed/flat:  ${mixed.join(', ')}`);
  }

  if (errors.length > 0) {
    console.log('\n⚠️  ERRORS');
    errors.forEach(r => console.log(`  ${r.sym}: ${r.error}`));
  }

  console.log('\n' + '═'.repeat(60));
  console.log('\nPRELIMINARY SCREEN LIMITATIONS:');
  console.log('  SID:      See SID section at bottom of email (BTW universe, RSI OB/OS scan).');
  console.log('  LORP:     Signals from LORP Confluence v1.2 indicator. Missing:');
  console.log('            HTF divergence — verify on chart before acting.');
  console.log('  ADX:      Box data + breakout direction — verify on chart before acting.');
  console.log('  PULLBACK: Pullback=1/Breakout=1 from ADX + EMA21 Trend Setup (Booker Method).\n');

} // end VERBOSE
