'use strict';
// ─────────────────────────────────────────────────────────────────────────────
// SID Daily Brief — triage and review (David, 7 Oct 2026)
// Spec: SID_DAILY_BRIEF_REQUIREMENTS.md (built with Sid & ChatGPT).
//
// Pure functions only: analyse-brief.cjs extracts the raw values from the existing
// SID-layout scan (no extra chart scans) and calls triageAlert() per SID alert.
//
// Principles carried from the spec:
//   • A SID entry signal is an observed event; everything here is CONTEXT.
//   • Status is a workload aid, NOT a trade grade and NOT a new entry signal.
//   • Missing data is n/a and can never create a pass (worst-case it blocks Review now).
//   • Every distance is read in the trade direction.
//   • Every threshold lives in CFG so later outcome testing can change it without
//     touching the logic. All of them are printed in the brief footer.
// ─────────────────────────────────────────────────────────────────────────────

const CFG = {
  VERSION: 'sid-triage-1.13 (8 Dec 2026)',
  ROOM_OPEN_ATR: 1.0,        // room to first hurdle >= this → path "Open"/"Cleared"; below → "Hurdle near"
  ROOM_MIN_ATR: 0.25,        // room below this → limited initial room (priority context, not a gate)
  CLUSTER_ATR: 0.5,          // levels within this of the first hurdle form a cluster
  MA_FLAT_ATR: 0.05,         // 3-bar MA move smaller than this (in ATR) = flat
  MA_GAP_STABLE_ATR: 0.10,   // 3-bar change in SMA50–SMA200 gap smaller than this = stable
  MACD_FAST: 0.15,           // MACD Sep v1.4 "Closing Speed" (1-bar change in separation) >= this → Fast
  MACD_STABLE: 0.02,         // 1-bar separation change smaller than this = stable
  DI_SHIFT_PTS: 1.0,         // 3-bar change in DI gap beyond ±this = a shift
  EARNINGS_TRADING_DAYS: 14, // earnings within this many trading days → Exclude today
  OVERNIGHT_MOVE_ATR: 1.0,   // after-hours move >= this many ATR → Exclude today
  HALF_SIZE_ATR_PCT: 5.0,    // 8 Dec 2026 (David, ADOPTED): ATR% >= this → half position size. Sizing only — status unchanged.
  AH_ROOM_LEFT_ATR: 0.5,     // 8 Dec 2026: favourable after-hours move leaves < this many ATR to the BB mid → caution
  AH_RISK_REWARD: 3.0,       // ... or stop distance ÷ room left to the BB mid (both from the after-hours price) >= this → caution
  ENTRY_MISSED_LOOKBACK: 3,  // same-direction SID alert within this many trading days earlier ...
  ENTRY_MISSED_ATR: 1.0,     // ... and price already moved this far in the trade direction since → missed
  SHORT_RVOL_LOW: 0.75,      // preliminary short context only; never changes status
  STRETCH_UNUSUAL_PCTL: 80,
  SMA50_STRETCH_PCTL: 90,     // 1 Dec 2026: long below SMA50 at >= this pctl of its own 500 bars (SID Stretch v1.5 table) → caution
  RSI_NOGO_LO: 45,           // David's personal execution rule (21 Nov 2026): RSI 45–55 at the alert → Exclude today
  RSI_NOGO_HI: 55,  // SID Stretch percentile >= this (longs below the mid) → warning
};

const STATUS = {
  REVIEW: 'Review now',
  COND: 'Conditional',
  LEARN: 'Learning only',
  EXCL: 'Exclude today',
  DATA: 'Data incomplete',
};
const STATUS_ORDER = [STATUS.REVIEW, STATUS.COND, STATUS.LEARN, STATUS.EXCL, STATUS.DATA];

const isNum = (x) => typeof x === 'number' && Number.isFinite(x);
const r2 = (x) => (isNum(x) ? Math.round(x * 100) / 100 : null);
const fmtP = (x) => (isNum(x) ? x.toFixed(2) : 'n/a');
const fmtA = (x) => (isNum(x) ? x.toFixed(1) : 'n/a');
const signed = (x, d = 1) => (isNum(x) ? (x >= 0 ? '+' : '−') + Math.abs(x).toFixed(d) : 'n/a');

// ── CAP zone helpers ─────────────────────────────────────────────────────────
// CAP Tools Supplement v1.7 exports four zone boundaries. CAP uses ATR only to choose
// which retained pivot-price zones to show — we never rebuild zones from ATR.
function zone(a, b) {
  if (!isNum(a) || !isNum(b)) return null;
  return { lo: Math.min(a, b), hi: Math.max(a, b) };
}
function relation(close, z) {
  if (!z || !isNum(close)) return 'n/a';
  if (close < z.lo) return 'below';
  if (close > z.hi) return 'above';
  return 'inside';
}

// Direction-aware room to the opposing CAP zone (spec §4.2).
//   long  → supply is opposing:  below → (supplyBot − close)/ATR; inside → 0; above → cleared
//   short → demand is opposing:  above → (close − demandTop)/ATR; inside → 0; below → cleared
function capOpposition(dir, close, atr, supply, demand) {
  const z = dir === 'long' ? supply : demand;
  const rel = relation(close, z);
  if (rel === 'n/a') return { state: 'n/a', rel, roomAtr: null, zone: null };
  if (dir === 'long') {
    if (rel === 'below') return { state: 'ahead', rel, zone: z, roomAtr: isNum(atr) && atr > 0 ? (z.lo - close) / atr : null };
    if (rel === 'inside') return { state: 'inside', rel, zone: z, roomAtr: 0 };
    return { state: 'cleared', rel, zone: z, roomAtr: null };
  }
  if (rel === 'above') return { state: 'ahead', rel, zone: z, roomAtr: isNum(atr) && atr > 0 ? (close - z.hi) / atr : null };
  if (rel === 'inside') return { state: 'inside', rel, zone: z, roomAtr: 0 };
  return { state: 'cleared', rel, zone: z, roomAtr: null };
}

function capCell(dir, opp) {
  const zname = dir === 'long' ? 'supply' : 'demand';
  if (opp.state === 'n/a') return 'n/a';
  if (opp.state === 'inside') return `Inside ${zname}`;
  if (opp.state === 'cleared') return dir === 'long' ? 'Above supply' : 'Below demand';
  return `${zname[0].toUpperCase() + zname.slice(1)} ahead ${fmtA(opp.roomAtr)}`;
}

// ── Path / first hurdle (spec §5.1) ─────────────────────────────────────────
function levelsAhead(dir, close, atr, lv) {
  const out = [];
  const add = (name, price) => {
    if (!isNum(price) || !isNum(close)) return;
    const ahead = dir === 'long' ? price > close : price < close;
    if (!ahead) return;
    // 6 Dec 2026 (David): a level beyond the BB mid is not a hurdle — the mid is the target. Only levels
    // between price and the mid count. If price is already through the mid, every level ahead still counts.
    if (isNum(lv.bbMid) && (dir === 'long' ? lv.bbMid > close : lv.bbMid < close)) {
      const beforeMid = dir === 'long' ? price < lv.bbMid : price > lv.bbMid;
      if (!beforeMid) return;
    }
    out.push({ name, price, distAtr: isNum(atr) && atr > 0 ? Math.abs(price - close) / atr : null });
  };
  // The BB midpoint is SID's mean-reversion target, not an obstacle. Keep it
  // in the separate BB target fields and never let it reduce initial room.
  add('SMA50', lv.sma50);
  add('SMA200', lv.sma200);
  if (dir === 'long' && lv.supply) add('CAP supply', lv.supply.lo);
  if (dir === 'short' && lv.demand) add('CAP demand', lv.demand.hi);
  // Pivots and pattern targets: not exported to the SID Data Window today (see notes) → not used.
  return out.sort((a, b) => Math.abs(a.price - close) - Math.abs(b.price - close));
}

function firstHurdle(dir, close, atr, lv) {
  const ahead = levelsAhead(dir, close, atr, lv);
  if (!ahead.length) return { hurdle: null, ahead };
  const first = ahead[0];
  const cluster = ahead.filter((x) => isNum(x.distAtr) && isNum(first.distAtr) && x.distAtr - first.distAtr <= CFG.CLUSTER_ATR);
  const parts = (cluster.length ? cluster : [first]).map((x) => x.name);
  return {
    hurdle: { label: parts.join(' + '), price: first.price, distAtr: first.distAtr, components: (cluster.length ? cluster : [first]) },
    ahead,
  };
}

// ── MA path (spec §5.2) ─────────────────────────────────────────────────────
function maPath(dir, close, atr, sma50, sma200, h) {
  const out = { d50: null, d200: null, sma50Move: 'n/a', sma200Move: 'n/a', gapAtr: null, gapTrend: 'n/a', order: 'n/a', baseline: 'unclear', d50Move: null, d200Move: null };
  if (!isNum(close) || !isNum(atr) || atr <= 0) return out;
  const mv = (now, then) => {
    if (!isNum(now) || !isNum(then)) return 'n/a';
    const d = (now - then) / atr;
    return Math.abs(d) < CFG.MA_FLAT_ATR ? 'flat' : d > 0 ? 'rising' : 'falling';
  };
  if (isNum(sma50)) out.d50 = (close - sma50) / atr;
  if (isNum(sma200)) out.d200 = (close - sma200) / atr;
  out.sma50Move = mv(sma50, h.sma50);
  out.sma200Move = mv(sma200, h.sma200);
  if (isNum(h.close) && isNum(h.sma50) && isNum(out.d50)) out.d50Move = out.d50 - (h.close - h.sma50) / atr;
  if (isNum(h.close) && isNum(h.sma200) && isNum(out.d200)) out.d200Move = out.d200 - (h.close - h.sma200) / atr;
  if (isNum(sma50) && isNum(sma200)) {
    out.order = sma50 > sma200 ? '50>200' : '50<200';
    out.gapAtr = (sma50 - sma200) / atr;
    if (isNum(h.sma50) && isNum(h.sma200)) {
      const gThen = Math.abs(h.sma50 - h.sma200) / atr;
      const d = Math.abs(out.gapAtr) - gThen;
      out.gapTrend = Math.abs(d) < CFG.MA_GAP_STABLE_ATR ? 'stable' : d < 0 ? 'closing' : 'expanding';
    }
  }
  // Operational baseline must be evidence-led (repeated reactions in price history).
  return out;
}

function maCell(m) {
  const one = (lab, d, mv) => (isNum(d) ? `${lab} ${signed(d)}${mv === 'rising' ? '↑' : mv === 'falling' ? '↓' : mv === 'flat' ? '→' : ''}` : `${lab} n/a`);
  const gap = m.gapTrend !== 'n/a' ? ` · gap ${m.gapTrend}` : '';
  return `${one('50', m.d50, m.sma50Move)} · ${one('200', m.d200, m.sma200Move)}${gap}`;
}

// ── DI / ADX (spec §5.3) — only the four agreed tags ────────────────────────
function diState(diPlus, diMinus, diGap3, adx, adxPrev, diGapShift3) {
  const out = { gap: null, gapChange3: null, shiftSource: null, control: null, shift: null, adxDir: 'n/a' };
  if (isNum(diPlus) && isNum(diMinus)) {
    out.gap = diPlus - diMinus;
    out.control = out.gap > 0 ? 'DI Control – Buyers' : out.gap < 0 ? 'DI Control – Sellers' : null;
    if (isNum(diGapShift3)) {
      out.gapChange3 = diGapShift3;
      out.shiftSource = 'data-window';
    } else if (isNum(diGap3)) {
      out.gapChange3 = out.gap - diGap3;
      out.shiftSource = 'saved-scan';
    }
    if (isNum(out.gapChange3)) out.shift = out.gapChange3 > CFG.DI_SHIFT_PTS ? 'DI Shift – Buyers' : out.gapChange3 < -CFG.DI_SHIFT_PTS ? 'DI Shift – Sellers' : null;
  }
  if (isNum(adx) && isNum(adxPrev)) out.adxDir = adx > adxPrev + 0.05 ? 'rising' : adx < adxPrev - 0.05 ? 'falling' : 'flat';
  return out;
}
function diCell(d) {
  const c = d.control ? d.control.replace('DI Control – ', 'Control–') : 'Control n/a';
  const s = d.shift ? d.shift.replace('DI Shift – ', 'Shift–') : isNum(d.gapChange3) ? 'No shift' : 'Shift n/a';
  return `${s}; ${c}`;
}

// ── MACD (spec §5.4) — no "SPEED"/"SEP" wording in output ──────────────────
function macdState(dir, m) {
  const out = { side: 'n/a', aligned: null, trend: 'n/a', pace: null, zero: 'n/a', sep: m.sep ?? null, normPct: null };
  if (!isNum(m.raw)) return out;
  out.side = m.raw >= 0 ? 'above signal' : 'below signal';
  out.aligned = dir === 'long' ? m.raw >= 0 : m.raw < 0;
  if (isNum(m.price) && m.price !== 0) out.normPct = m.raw / m.price * 100;
  if (isNum(m.macd)) out.zero = m.macd >= 0 ? 'above zero' : 'below zero';
  // Spec §5.4 (rev. 7 Oct): MACD Separation & Convergence v1.5 exports the states directly —
  //   "MACD Gap State": -1 CLOSING, 0 STABLE, 1 EXPANDING · "MACD Fast Slow State": 1 FAST, 0 SLOW.
  // Prefer those; fall back to prior-day saved scans / Closing Speed only for older scans.
  out.source = 'n/a';
  const freshByBars = isNum(m.barsSinceCross) && m.barsSinceCross <= 1;
  if (freshByBars || (isNum(m.rawPrev) && Math.sign(m.rawPrev) !== Math.sign(m.raw) && m.rawPrev !== 0)) { out.trend = 'fresh cross'; out.source = freshByBars ? 'v1.5' : 'history'; }
  else if (isNum(m.gapState)) { out.trend = m.gapState < 0 ? 'converging' : m.gapState > 0 ? 'expanding' : 'stable'; out.source = 'v1.5'; }
  else if (isNum(m.sep) && isNum(m.sepPrev)) {
    const d = m.sep - m.sepPrev;
    out.trend = Math.abs(d) < CFG.MACD_STABLE ? 'stable' : d < 0 ? 'converging' : 'expanding';
    out.source = 'history';
  }
  if (isNum(m.fastSlow)) out.pace = m.fastSlow >= 1 ? 'Fast' : 'Slow';
  else if (isNum(m.closingSpeed)) out.pace = m.closingSpeed >= CFG.MACD_FAST ? 'Fast' : 'Slow';
  return out;
}
function macdCell(s) {
  if (s.side === 'n/a') return 'n/a';
  const t = s.trend !== 'n/a' ? `, ${s.trend}` : '';
  const p = s.pace && (s.trend === 'converging' || s.trend === 'expanding') ? ` (${s.pace.toLowerCase()})` : '';
  const n = isNum(s.normPct) ? ` · Hist% ${signed(s.normPct, 2)}%` : '';
  return `${s.side}${t}${p}${n}`;
}

// ── Participation (spec §5.5) ───────────────────────────────────────────────
function participation(dir, rvol, vd) {
  const vdAligned = isNum(vd) ? (dir === 'long' ? vd > 0 : vd < 0) : null;
  let label = 'n/a';
  if (isNum(rvol)) {
    if (dir === 'short' && rvol < CFG.SHORT_RVOL_LOW) label = 'low — preliminary risk';
    else if (dir === 'short' && rvol >= 1 && rvol < 2) label = '1–2 — preliminary support';
    else if (rvol >= 2) label = 'extreme — inspect';
    else label = 'descriptive';
  }
  return { rvol, vdAligned, label, caution: false };
}

// ── Main per-alert triage ───────────────────────────────────────────────────
// a = {
//   sym, dir, close, open, atr, atrPct, gatr, rsi,
//   bbMid, bbUp, bbLo, sma50, sma200,
//   cap: { supBot, supTop, demTop, demBot },
//   macd: { macd, sig, raw, sep, closingSpeed, barsSinceCross, rawPrev, sepPrev, rawHist[] },
//   diPlus, diMinus, adx, rvol, vd,
//   sectorRotation: 'Supported'|'Neutral'|'Unsupported'|null, sectorEtf, sectorName,
//   earnings: { tradingDays, date } | null, ahMovePct, gapPct,
//   hist: { bars, close, sma50, sma200, bbMid, diGap, adxPrev },
//   priorSignals: [{ tradingDaysAgo, close }],
//   isFund
// }
function triageAlert(a) {
  const dir = a.dir;
  const close = a.close;
  const atr = a.atr;
  const reasons = [];        // stable reason codes
  const conditions = [];     // named open conditions (for Conditional)
  const dataGaps = [];       // missing inputs — block Review now, not counted as conditions
  const warnings = [];       // validated or established risk context, used to rank rather than auto-reject
  const notes = [];          // short human evidence lines

  const supply = zone(a.cap?.supBot, a.cap?.supTop);
  const demand = zone(a.cap?.demBot, a.cap?.demTop);
  const capAvailable = !!(supply || demand);
  const opp = capOpposition(dir, close, atr, supply, demand);
  const support = dir === 'long' ? relation(close, demand) : relation(close, supply);

  const bb = {
    mid: a.bbMid ?? null,
    side: isNum(a.bbMid) && isNum(close) ? (close >= a.bbMid ? 'above' : 'below') : 'n/a',
    distAtr: isNum(a.bbMid) && isNum(close) && isNum(atr) && atr > 0 ? (a.bbMid - close) / atr : null,
    slope: isNum(a.bbMid) && isNum(a.hist?.bbMid) ? (a.bbMid > a.hist.bbMid ? 'rising' : a.bbMid < a.hist.bbMid ? 'falling' : 'flat') : 'n/a',
  };
  bb.inDirection = bb.side === 'n/a' ? null : dir === 'long' ? bb.side === 'below' : bb.side === 'above';

  const fh = firstHurdle(dir, close, atr, { bbMid: a.bbMid, sma50: a.sma50, sma200: a.sma200, supply, demand });
  const ma = maPath(dir, close, atr, a.sma50, a.sma200, a.hist || {});
  if (isNum(a.bbMid) && isNum(a.sma50) && isNum(atr) && atr > 0 && Math.abs(a.bbMid - a.sma50) / atr <= CFG.CLUSTER_ATR) ma.baseline = 'cluster';
  const di = diState(a.diPlus, a.diMinus, a.hist?.diGap, a.adx, a.hist?.adxPrev, a.diGapShift3);
  const mc = macdState(dir, { ...(a.macd || {}), price: close });
  const part = participation(dir, a.rvol, a.vd);
  // 21 Nov 2026: short ADX 40–50 removed as an adverse warning (corrected engine: PF 1.03 vs 0.89 — not adverse).
  if (dir === 'short' && isNum(di.gap) && di.gap >= 20) warnings.push('SHORT_DI_RUNOVER');
  // Sector rotation is trade-direction context, not a new SID entry rule. An
  // opposed sector lowers review priority; supportive rotation improves rank
  // only among otherwise comparable candidates and never cancels a risk flag.
  // 21 Nov 2026: sector direction is display context only (corrected engine: no reliable expectancy effect either
  // side). It stays in the Support column; it no longer raises a warning or changes status.
  // 13 Nov 2026 (David): long stretched below the BB mid further than this stock usually goes
  // (SID Stretch v1.0, top 20% of its own 500-bar history). Longs only — no effect on shorts.
  // Evidence: analysis/sid-hurdles/STRETCH_RESULTS.md (63% vs 78% WR; flagged losers larger).
  const stretch = a.stretch && isNum(a.stretch.pctl) ? a.stretch : null;
  // Market-aware (13 Nov 2026): only a caution in calm/rising markets (SPY > 200-day or VIX < 20, or market
  // state unknown); in stressed markets everything is stretched and the flag stops separating — info only.
  let stretchInfo = false;
  if (dir === 'long' && stretch && stretch.side < 0 && stretch.pctl >= CFG.STRETCH_UNUSUAL_PCTL) {
    if (a.marketCalm === false) stretchInfo = true; else warnings.push('LONG_UNUSUAL_STRETCH');
  }
  // 1 Dec 2026 (David): long far below the SMA50 for THIS stock (SID Stretch v1.5 table, own 500-bar history, same side).
  // Corrected engine (analysis/sid-sma50-stockwr/RESULTS.md, 1,288 longs): P90+ 56% vs 68% WR and 41% vs 26% stopped,
  // average return not worse (bigger winners) — a stop-risk caution, not an expectancy gate.
  const sma50Pctl = a.stretch && isNum(a.stretch.sma50Pctl) ? a.stretch.sma50Pctl : null;
  if (dir === 'long' && sma50Pctl !== null && isNum(a.stretch.sma50Dist) && a.stretch.sma50Dist < 0 && sma50Pctl >= CFG.SMA50_STRETCH_PCTL) {
    warnings.push('LONG_SMA50_STRETCH');
  }

  // ── Path state ──
  let path;
  const roomAtr = fh.hurdle ? fh.hurdle.distAtr : null;
  if (!isNum(close) || !isNum(atr) || atr <= 0 || (!capAvailable && !isNum(a.sma50) && !isNum(a.sma200))) path = 'No structural data';
  else if (opp.state === 'inside') path = 'Inside opposition';
  else if (!fh.hurdle) path = opp.state === 'cleared' ? 'Cleared' : 'Open';
  else if (roomAtr < CFG.ROOM_OPEN_ATR) path = 'Hurdle near';
  else path = opp.state === 'cleared' ? 'Cleared' : 'Open';

  // ── Event / execution risk ──
  const events = [];
  if (a.earnings && isNum(a.earnings.tradingDays) && a.earnings.tradingDays >= 0 && a.earnings.tradingDays <= CFG.EARNINGS_TRADING_DAYS) {
    events.push('EARNINGS_NEAR');
  }
  const ahAtr = isNum(a.ahMovePct) && isNum(a.atrPct) && a.atrPct > 0 ? a.ahMovePct / a.atrPct : null;
  if (isNum(ahAtr) && Math.abs(ahAtr) >= CFG.OVERNIGHT_MOVE_ATR) events.push('OVERNIGHT_MOVE_LARGE');
  // 8 Dec 2026 (David, ALH short): an after-hours move IN the trade direction can use up most of the room to the BB mid
  // before the open, while the stop stays where it was. Re-measure both from the after-hours price. Arithmetic, not a
  // tested statistic — a caution on the entry price, not on the setup.
  let ahRoom = null, ahRoomStop = null;
  if (isNum(ahAtr) && isNum(bb.distAtr) && bb.inDirection) {
    const fav = dir === 'long' ? ahAtr : -ahAtr;               // + = moved toward the target
    if (fav > 0) {
      const roomLeft = Math.abs(bb.distAtr) - fav;
      // SID stop = setup extreme (close ± Setup Gap/ATR × ATR) taken to the next whole number (David's rule) — the
      // rounded stop is the real risk, so measure it from the after-hours price.
      let stopFrom = null;
      if (isNum(a.gatr) && isNum(close) && isNum(atr) && atr > 0) {
        const ahPrice = close * (1 + a.ahMovePct / 100);
        const stop = dir === 'long' ? Math.floor(close - a.gatr * atr) : Math.ceil(close + a.gatr * atr);
        stopFrom = Math.abs(ahPrice - stop) / atr;
        ahRoomStop = stop;
      }
      ahRoom = { fav: r2(fav), roomLeft: r2(roomLeft), stopFrom: r2(stopFrom), stop: ahRoomStop, ratio: isNum(stopFrom) && roomLeft > 0 ? r2(stopFrom / roomLeft) : null };
      if (roomLeft < CFG.AH_ROOM_LEFT_ATR || (isNum(ahRoom.ratio) && ahRoom.ratio >= CFG.AH_RISK_REWARD)) warnings.push('AH_ROOM_USED');
    }
  }
  let entryMissed = null;
  const prior = (a.priorSignals || []).filter((p) => p.tradingDaysAgo >= 1 && p.tradingDaysAgo <= CFG.ENTRY_MISSED_LOOKBACK);
  if (prior.length && isNum(close) && isNum(atr) && atr > 0) {
    const first = prior.sort((x, y) => y.tradingDaysAgo - x.tradingDaysAgo)[0];
    if (isNum(first.close)) {
      const moved = (dir === 'long' ? close - first.close : first.close - close) / atr;
      entryMissed = { tradingDaysAgo: first.tradingDaysAgo, movedAtr: moved };
      if (moved >= CFG.ENTRY_MISSED_ATR) events.push('ENTRY_MISSED');
    }
  }

  // ── Status ──
  let status;
  const missingCore = [];
  if (!isNum(close)) missingCore.push('price');
  if (!isNum(atr)) missingCore.push('ATR');
  if (mc.aligned == null) missingCore.push('MACD');
  if (!capAvailable && !isNum(a.sma50) && !isNum(a.sma200)) missingCore.push('CAP + MA hurdle data');

  if (a.leveragedEtf) {
    status = STATUS.EXCL; reasons.push('LEVERAGED_ETF');
    notes.push('leveraged/inverse ETF — excluded from SID by the existing rule (net-negative for SID mean-reversion)');
  } else if (a.notScanned) {
    status = STATUS.DATA; reasons.push('DATA_INCOMPLETE', 'NOT_SCANNED');
    notes.push('TradingView alert received but ticker not in today\'s scan (not on the synced watchlist?)');
  } else if (a.instrumentMismatch) {
    status = STATUS.DATA; reasons.push('DATA_INCOMPLETE', 'INSTRUMENT_MISMATCH');
    notes.push(a.instrumentMismatch);
  } else if (a.isBondEtf) {
    status = STATUS.EXCL; reasons.push('BOND_CASH_ETF');
    notes.push(`bond/cash ETF${a.etfName ? ` (${a.etfName})` : ''} — SID targets equity mean-reversion`);
  } else if (a.isFund) {
    status = STATUS.EXCL; reasons.push('FUND_OR_TRUST');
    notes.push('fund/trust (TradingView sector "Miscellaneous") — existing SID rule');
  } else if (isNum(a.rsi) && a.rsi >= CFG.RSI_NOGO_LO && a.rsi <= CFG.RSI_NOGO_HI) {
    status = STATUS.EXCL; reasons.push('RSI_NO_GO');
    notes.push(`RSI ${a.rsi.toFixed(1)} inside the ${CFG.RSI_NOGO_LO}–${CFG.RSI_NOGO_HI} no-go zone (David's execution rule)`);
  } else if (missingCore.length) {
    status = STATUS.DATA; reasons.push('DATA_INCOMPLETE');
    notes.push(`${missingCore.join(', ')} unavailable`);
  } else if (path === 'Inside opposition') {
    status = STATUS.EXCL; reasons.push('INSIDE_OPPOSING_ZONE');
    notes.push(`${dir} begins inside ${dir === 'long' ? 'supply' : 'demand'} ${fmtP(opp.zone.lo)}–${fmtP(opp.zone.hi)}`);
  } else if (events.length) {
    status = STATUS.EXCL; reasons.push(...events);
  } else {
    // second-pass open conditions
    // 21 Nov 2026: room is display context only (corrected engine: no effect either side). The Path / Room / CAP
    // columns still show it, but a near hurdle no longer lowers the review status.
    const wantShift = dir === 'long' ? 'DI Shift – Sellers' : 'DI Shift – Buyers';
    if (di.shift === wantShift) conditions.push('DI_SHIFT_OPPOSED');
    if (bb.inDirection === false) conditions.push('BB_MID_BEHIND');
    // Data gaps are not trade conditions, but missing data can never create a pass:
    // any gap caps the status at Conditional (and is named in the note).
    // 24 Nov 2026 (David): CAP moved to the SID Clean layout as a manual first-pass check, so the
    // scan never captures it — CAP_NA no longer blocks Review now (it blocked every alert).
    if (di.gapChange3 == null) dataGaps.push('DI_HISTORY_NA');
    // Spec §5.4: a missing earlier scan is never on its own a reason for Data incomplete.
    // Opposed MACD with unknown convergence stays one open condition + a data gap (≤ Conditional).
    if (mc.trend === 'n/a') dataGaps.push('MACD_STATE_NA');

    if (conditions.length || dataGaps.length || warnings.length) { status = STATUS.COND; reasons.push(...conditions, ...warnings, ...dataGaps); }
    else { status = STATUS.REVIEW; reasons.push(path === 'Cleared' ? 'PATH_CLEARED' : 'PATH_OPEN'); }
  }

  // ── Event text ──
  const evParts = [];
  if (a.earnings && isNum(a.earnings.tradingDays) && a.earnings.tradingDays >= 0) evParts.push(`Earnings ${a.earnings.tradingDays}d`);
  if (isNum(ahAtr) && Math.abs(ahAtr) >= 0.3) evParts.push(`AH ${signed(ahAtr)} ATR`);
  if (entryMissed) evParts.push(`Repeat (${entryMissed.tradingDaysAgo}d ago, ${signed(entryMissed.movedAtr)} ATR)`);
  const eventCell = evParts.length ? evParts.join('; ') : '—';

  const rotation = a.sectorRotation === 'Supported' ? 'Rotation supportive'
    : a.sectorRotation === 'Unsupported' ? 'Rotation opposed'
    : a.sectorRotation === 'Neutral' ? 'Rotation neutral' : 'Rotation n/a';

  return {
    sym: a.sym, dir, status, reasons, conditions, warnings, dataGaps, notes,
    atrPct: r2(a.atrPct), halfSize: isNum(a.atrPct) && a.atrPct >= CFG.HALF_SIZE_ATR_PCT,
    stretchPctl: stretch ? r2(stretch.pctl) : null, stretchInfo, sma50Pctl: r2(sma50Pctl), sma50Dist: a.stretch && isNum(a.stretch.sma50Dist) ? r2(a.stretch.sma50Dist) : null, isFund: !!(a.isFund || a.isBondEtf), isEtf: !!a.isEtf, source: a.source || 'Scan',
    path, roomAtr,
    hurdle: fh.hurdle ? { label: fh.hurdle.label, price: r2(fh.hurdle.price), distAtr: r2(fh.hurdle.distAtr) } : null,
    levelsAhead: fh.ahead.map((x) => ({ name: x.name, price: r2(x.price), distAtr: r2(x.distAtr) })),
    cap: { available: capAvailable, supply, demand, opposing: { state: opp.state, relation: opp.rel, roomAtr: r2(opp.roomAtr) }, supportingRelation: support },
    bb: { ...bb, distAtr: r2(bb.distAtr) },
    mid: isNum(bb.distAtr) ? rsi50Reach(dir, dir === 'long' ? bb.distAtr : -bb.distAtr) : null,
    ma: { ...ma, d50: r2(ma.d50), d200: r2(ma.d200), gapAtr: r2(ma.gapAtr), d50Move: r2(ma.d50Move), d200Move: r2(ma.d200Move) },
    di: { ...di, gap: r2(di.gap), gapChange3: r2(di.gapChange3) },
    macd: mc,
    participation: part,
    sector: { rotation, industry: a.industryText || null, structure: 'n/a', turn: 'n/a', etf: a.sectorEtf || null, name: a.sectorName || null },
    weeklyMacd: 'n/a',
    events: { earnings: a.earnings || null, ahMovePct: r2(a.ahMovePct), ahMoveAtr: r2(ahAtr), gapPct: r2(a.gapPct), entryMissed, ahRoom },
    cells: {
      cap: capCell(dir, opp),
      bb: bb.side === 'n/a' ? 'n/a' : [`${bb.side[0].toUpperCase() + bb.side.slice(1)}`, isNum(bb.distAtr) ? `${Math.abs(bb.distAtr).toFixed(1)} ATR` : null, bb.slope !== 'n/a' ? bb.slope : null].filter(Boolean).join(' · '),
      ma: maCell(ma),
      macd: macdCell(mc),
      di: diCell(di),
      adx: isNum(a.adx) ? `${a.adx.toFixed(0)}${di.adxDir !== 'n/a' ? ' ' + di.adxDir : ''}` : 'n/a',
      rvol: isNum(a.rvol) ? a.rvol.toFixed(1) + (a.rvolDir ? ' ' + a.rvolDir : '') + (dir === 'short' && a.rvol < CFG.SHORT_RVOL_LOW ? ' low*' : dir === 'short' && a.rvol >= 1 && a.rvol < 2 ? ' support*' : a.rvol >= 2 ? ' extreme*' : '') : 'n/a',
      sector: rotation.replace('Rotation ', 'Rot. '),
      event: eventCell,
    },
  };
}

// ── Plain-language explanations ─────────────────────────────────────────────
const REASON_TEXT = {
  RSI_NO_GO: 'RSI inside the 45–55 no-go zone — personal execution rule',
  LIMITED_INITIAL_ROOM: 'limited initial room — needs a reaction check at the first hurdle',
  HURDLE_NEAR: 'first hurdle is close — needs to clear it',
  DI_SHIFT_OPPOSED: 'DI shift is still moving against the trade',
  CAP_NA: 'CAP zones not captured — check supply/demand on chart',
  BB_MID_BEHIND: 'price already beyond BB mid (RSI-50 proxy behind it)',
  DI_HISTORY_NA: 'no 3-bar DI history',
  MACD_STATE_NA: 'MACD closing/expanding state unavailable (no v1.5 export or prior scan)',
  EARNINGS_NEAR: 'earnings soon',
  OVERNIGHT_MOVE_LARGE: 'large after-hours move',
  AH_ROOM_USED: 'after-hours move toward the target has used up most of the room to the BB mid — check the risk–reward at the open',
  ENTRY_MISSED: 'original entry was an earlier alert and price has already moved',
  SHORT_ADX_RUNOVER: 'short ADX 40–50 — material run-over risk in the expanded sample, not an automatic veto',
  SHORT_DI_RUNOVER: 'short buyer-DI gap at least 20 — more stops / lower completion (44% vs 53% WR), not an expectancy gate',
  SECTOR_ROTATION_OPPOSED: 'sector rotation is opposed to the trade direction — lower priority, not an automatic veto',
  LONG_UNUSUAL_STRETCH: 'stretched below the BB mid further than this stock usually goes (top 20% of its own history) — weaker longs and larger failures, not a veto',
  LONG_SMA50_STRETCH: 'far below the SMA50 for this stock (top 10% of its own history) — more stop-outs (41% vs 26%, 56% vs 68% WR), average return not worse; a caution, not a veto',
};

function whyLine(t) {
  const h = t.hurdle ? `${t.hurdle.label} ${fmtP(t.hurdle.price)} (${fmtA(t.hurdle.distAtr)} ATR) in the way before the BB mid` : 'nothing in the way before the BB mid';
  const capTxt = t.cap.available
    ? (t.cap.opposing.state === 'cleared' ? `price has cleared the nearest CAP ${t.dir === 'long' ? 'supply' : 'demand'} zone`
      : t.cap.opposing.state === 'ahead' ? `nearest CAP ${t.dir === 'long' ? 'supply' : 'demand'} ${fmtA(t.cap.opposing.roomAtr)} ATR ahead`
      : 'CAP n/a')
    : '';
  const diTxt = [t.di.shift, t.di.control].filter(Boolean).join(', ') || 'DI n/a';
  const base = `Path ${t.path.toLowerCase()} — ${h}${capTxt ? '; ' + capTxt : ''}. MACD ${t.cells.macd.toLowerCase()}; ${diTxt}; ${t.sector.industry || t.sector.rotation.toLowerCase()}.`;
  if (t.status === STATUS.REVIEW) return `Why review now: ${base}`;
  const open = t.conditions.map((c) => REASON_TEXT[c] || c).join('; ');
  const gaps = (t.dataGaps || []).map((c) => REASON_TEXT[c] || c).join('; ');
  const warns = (t.warnings || []).map((c) => REASON_TEXT[c] || c).join('; ');
  return `Why conditional: ${base}${open ? ` Needs check: ${open}.` : ''}${warns ? ` Warning: ${warns}.` : ''}${gaps ? ` Data gap (blocks Review now): ${gaps}.` : ''}`;
}

function appendixLine(t) {
  const parts = [];
  if (t.status === STATUS.LEARN) {
    const ev = [];
    if (t.reasons.includes('EARNINGS_NEAR')) ev.push(`earnings in ${t.events.earnings.tradingDays} trading days`);
    if (t.reasons.includes('OVERNIGHT_MOVE_LARGE')) ev.push(`after-hours move ${signed(t.events.ahMoveAtr)} ATR`);
    if (t.reasons.includes('ENTRY_MISSED')) ev.push(`first alerted ${t.events.entryMissed.tradingDaysAgo}d ago, already ${signed(t.events.entryMissed.movedAtr)} ATR in favour`);
    parts.push(`path ${t.path.toLowerCase()}${t.hurdle ? ` (${t.hurdle.label} ${fmtA(t.hurdle.distAtr)} ATR)` : ''}, but ${ev.join('; ')}`);
  } else if (t.reasons.some(r => ['EARNINGS_NEAR', 'OVERNIGHT_MOVE_LARGE', 'ENTRY_MISSED'].includes(r))) {
    const ev = [];
    if (t.reasons.includes('EARNINGS_NEAR')) ev.push(`earnings in ${t.events.earnings.tradingDays} trading days`);
    if (t.reasons.includes('OVERNIGHT_MOVE_LARGE')) ev.push(`after-hours move ${signed(t.events.ahMoveAtr)} ATR`);
    if (t.reasons.includes('ENTRY_MISSED')) ev.push(`first alerted ${t.events.entryMissed.tradingDaysAgo}d ago, already ${signed(t.events.entryMissed.movedAtr)} ATR in favour`);
    parts.push(ev.join('; '));
  } else {
    parts.push(...t.notes);
  }
  const src = t.source === 'Alert only' ? ' [alert only]' : t.source === 'Scan only' ? ' [scan only — no TV alert]' : '';
  return `${bare(t.sym)} (${t.dir === 'long' ? 'L' : 'S'})${src} — ${t.status}: ${parts.join('; ')}.`;
}

function bare(sym) { return sym.includes(':') ? sym.split(':')[1] : sym; }

function sortTriaged(list) {
  const rank = (s) => STATUS_ORDER.indexOf(s);
  const sectorRank = (t) => t?.sector?.rotation === 'Rotation supportive' ? 0
    : t?.sector?.rotation === 'Rotation neutral' ? 1
    : t?.sector?.rotation === 'Rotation n/a' ? 2 : 3;
  return [...list].sort((a, b) => rank(a.status) - rank(b.status)
    || (a.isFund ? 1 : 0) - (b.isFund ? 1 : 0)
    || (a.warnings || []).length - (b.warnings || []).length   // validated warnings visibly lower priority
    || (a.conditions || []).length - (b.conditions || []).length
    || (a.dataGaps || []).length - (b.dataGaps || []).length   // best-evidenced Conditionals first
    || sectorRank(a) - sectorRank(b)                           // supportive before neutral/n/a/opposed
    || (isNum(b.roomAtr) ? b.roomAtr : -1) - (isNum(a.roomAtr) ? a.roomAtr : -1)
    || a.sym.localeCompare(b.sym));
}


// 5 Dec 2026 (David): room to the BB mid is the main driver of reaching RSI 50 (trading-indicators
// analysis/sid-rsi50-timing, 3,399 corrected-engine trades). Bins: past mid, 0-0.5, 0.5-1, 1-1.5, 1.5-2,
// 2-2.5, 2.5-3, 3+ ATR. reach = RSI crosses 50 within 20 bars ignoring the stop; med = median bars;
// exit = actual trade ended at the RSI 50 exit. Pooled guide, not a forecast; momentum added nothing.
const RSI50_REACH = {
  long:  { reach: [82, 94, 87, 81, 81, 73, 60, 52], med: [4, 7, 5, 7, 8, 11, 12, 14], exit: [77, 76, 77, 63, 63, 56, 43, 33] },
  short: { reach: [80, 81, 78, 73, 65, 62, 52, 43], med: [2, 3, 7, 8, 9, 10, 13, 12], exit: [72, 75, 64, 53, 45, 38, 34, 33] },
};
const MID_WARN_ATR = 2.0;
function rsi50Reach(dir, roomAtr) {
  if (!isNum(roomAtr)) return null;
  const b = roomAtr <= 0 ? 0 : roomAtr <= 0.5 ? 1 : roomAtr <= 1 ? 2 : roomAtr <= 1.5 ? 3 : roomAtr <= 2 ? 4 : roomAtr <= 2.5 ? 5 : roomAtr <= 3 ? 6 : 7;
  const t = RSI50_REACH[dir === 'long' ? 'long' : 'short'];
  return { roomAtr: Math.round(roomAtr * 10) / 10, reach: t.reach[b], med: t.med[b], exit: t.exit[b], warn: roomAtr > MID_WARN_ATR };
}

module.exports = { rsi50Reach, RSI50_REACH, MID_WARN_ATR, CFG, STATUS, STATUS_ORDER, triageAlert, whyLine, appendixLine, sortTriaged, capOpposition, relation, zone, REASON_TEXT, bare };
