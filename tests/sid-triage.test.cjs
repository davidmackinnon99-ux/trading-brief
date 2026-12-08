// node --test tests/sid-triage.test.cjs   (spec §10 acceptance criterion 14)
'use strict';
const test = require('node:test');
const assert = require('node:assert');
const T = require('../scripts/sid-triage.cjs');

// A clean long base case: price 100, ATR 2, supply 104–105 ahead, BB mid 103.
function longBase(over = {}) {
  return {
    sym: 'TEST', dir: 'long', close: 100, atr: 2, atrPct: 2, gatr: 2.1,
    bbMid: 103, sma50: 106, sma200: 90,
    cap: { supBot: 104, supTop: 105, demTop: 97, demBot: 96 },
    macd: { macd: -0.5, raw: 0.1, sep: 0.3, sepPrev: 0.2, rawPrev: 0.05, closingSpeed: 0.1, rawHist: [0.02, 0.04, 0.05] },
    diPlus: 18, diMinus: 26, adx: 28, rvol: 1.2,
    hist: { bars: 3, close: 98, sma50: 106.5, sma200: 89.8, bbMid: 103.2, diGap: -12, adxPrev: 29 },
    priorSignals: [], ...over,
  };
}
function shortBase(over = {}) {
  return {
    sym: 'TSHT', dir: 'short', close: 100, atr: 2, atrPct: 2,
    bbMid: 97, sma50: 94, sma200: 110,
    cap: { supBot: 104, supTop: 105, demTop: 96, demBot: 95 },
    macd: { macd: 0.5, raw: -0.1, sep: 0.3, sepPrev: 0.2, rawPrev: -0.05, closingSpeed: 0.1, rawHist: [-0.02, -0.04, -0.05] },
    diPlus: 26, diMinus: 18, adx: 28, rvol: 1.2,
    hist: { bars: 3, close: 102, sma50: 93.5, sma200: 110.2, bbMid: 96.8, diGap: 12, adxPrev: 29 },
    priorSignals: [], ...over,
  };
}

test('long below supply: room measured to CAP supply; BB mid remains the target', () => {
  const t = T.triageAlert(longBase());
  assert.equal(t.cap.opposing.state, 'ahead');
  assert.equal(t.cap.opposing.roomAtr, 2);           // (104-100)/2
  assert.equal(t.hurdle, null);                       // supply 104 is beyond the BB mid 103 → not a hurdle (6 Dec 2026)
  assert.equal(t.bb.distAtr, 1.5);
  assert.equal(t.path, 'Open');
  assert.equal(t.status, T.STATUS.REVIEW);
});

test('long inside supply → Inside opposition → Exclude today', () => {
  const t = T.triageAlert(longBase({ close: 104.5 }));
  assert.equal(t.cap.opposing.state, 'inside');
  assert.equal(t.path, 'Inside opposition');
  assert.equal(t.status, T.STATUS.EXCL);
  assert.ok(t.reasons.includes('INSIDE_OPPOSING_ZONE'));
});

test('long above supply → Cleared, never described as blocked by supply below', () => {
  const t = T.triageAlert(longBase({ close: 101, cap: { supBot: 99, supTop: 100, demTop: 97, demBot: 96 }, bbMid: 104 }));
  assert.equal(t.cap.opposing.state, 'cleared');
  assert.equal(t.cells.cap, 'Above supply');
  assert.ok(!t.levelsAhead.some(l => l.name === 'CAP supply'));
  assert.equal(t.path, 'Cleared');
});

test('short above demand: room = (close − demandTop)/ATR', () => {
  const t = T.triageAlert(shortBase());
  assert.equal(t.cap.opposing.state, 'ahead');
  assert.equal(t.cap.opposing.roomAtr, 2);           // (100-96)/2
  assert.equal(t.hurdle, null);                       // demand 96 is beyond the BB mid 97 → not a hurdle
  assert.equal(t.bb.distAtr, -1.5);
  assert.equal(t.status, T.STATUS.REVIEW);
});

test('short inside demand → Exclude today', () => {
  const t = T.triageAlert(shortBase({ close: 95.5, bbMid: 93 }));
  assert.equal(t.path, 'Inside opposition');
  assert.equal(t.status, T.STATUS.EXCL);
});

test('short below demand → Cleared; demand above price is not an obstacle', () => {
  const t = T.triageAlert(shortBase({ close: 94, bbMid: 91, sma50: 88 }));
  assert.equal(t.cap.opposing.state, 'cleared');
  assert.equal(t.cells.cap, 'Below demand');
  assert.ok(!t.levelsAhead.some(l => l.name === 'CAP demand'));
});

test('missing CAP never creates a pass (max Conditional)', () => {
  const t = T.triageAlert(longBase({ cap: {} }));
  assert.equal(t.cap.available, false);
  assert.equal(t.cells.cap, 'n/a');
  assert.notEqual(t.status, T.STATUS.REVIEW);
  assert.ok(t.reasons.includes('CAP_NA'));
});

test('missing CAP and moving-average hurdle data → Data incomplete', () => {
  const t = T.triageAlert(longBase({ cap: {}, sma50: null, sma200: null }));
  assert.equal(t.status, T.STATUS.DATA);
  assert.equal(t.path, 'No structural data');
});

test('missing MACD → Data incomplete; missing ATR → Data incomplete', () => {
  assert.equal(T.triageAlert(longBase({ macd: {} })).status, T.STATUS.DATA);
  assert.equal(T.triageAlert(longBase({ atr: null })).status, T.STATUS.DATA);
});

test('long Histogram state remains descriptive and does not proxy MACD-line speed', () => {
  const slow = T.triageAlert(longBase({ macd: { macd: -1, raw: -0.2, sep: 0.45, sepPrev: 0.5, rawPrev: -0.3, closingSpeed: 0.05, rawHist: [-0.4, -0.35, -0.3] } }));
  assert.equal(slow.status, T.STATUS.REVIEW);
  assert.deepEqual(slow.warnings, []);
  assert.equal(slow.macd.normPct, -0.2);
});

test('long Histogram convergence and expansion are shown without changing status', () => {
  const conv = T.triageAlert(longBase({ macd: { macd: -1, raw: -0.2, sep: 0.3, sepPrev: 0.5, rawPrev: -0.3, closingSpeed: 0.2, rawHist: [-0.4, -0.35, -0.3] } }));
  assert.equal(conv.status, T.STATUS.REVIEW);
  assert.match(conv.cells.macd, /below signal, converging \(fast\).*Hist% −0.20%/);
  const exp = T.triageAlert(longBase({ macd: { macd: -1, raw: -0.4, sep: 0.6, sepPrev: 0.4, rawPrev: -0.3, closingSpeed: 0.2, rawHist: [-0.1, -0.2, -0.3] } }));
  assert.equal(exp.status, T.STATUS.REVIEW);
  assert.deepEqual(exp.warnings, []);
});

test('MACD tags never use SPEED or SEP wording', () => {
  const t = T.triageAlert(longBase());
  assert.ok(!/SPEED|SEP/i.test(t.cells.macd));
});

test('DI control opposing alone is not a rejection; only the four tags are used', () => {
  const t = T.triageAlert(longBase()); // sellers control (18 vs 26), gap -8 vs -12 → buyer shift
  assert.equal(t.di.control, 'DI Control – Sellers');
  assert.equal(t.di.shift, 'DI Shift – Buyers');
  assert.equal(t.status, T.STATUS.REVIEW);
  const tags = new Set(['DI Control – Buyers', 'DI Control – Sellers', 'DI Shift – Buyers', 'DI Shift – Sellers', null]);
  assert.ok(tags.has(t.di.control) && tags.has(t.di.shift));
});

test('direct Table 3 DI shift works without ticker history and takes precedence over saved scans', () => {
  const t = T.triageAlert(longBase({ diGapShift3: 5, hist: { adxPrev: 29, diGap: 50 } }));
  assert.equal(t.di.gapChange3, 5);
  assert.equal(t.di.shift, 'DI Shift – Buyers');
  assert.equal(t.di.shiftSource, 'data-window');
  assert.ok(!t.dataGaps.includes('DI_HISTORY_NA'));
});

test('earnings within 14 days / after-hours move / missed entry → Exclude today', () => {
  assert.equal(T.triageAlert(longBase({ earnings: { tradingDays: 14, date: '2026-10-27' } })).status, T.STATUS.EXCL);
  assert.equal(T.triageAlert(longBase({ earnings: { tradingDays: 15, date: '2026-10-28' } })).status, T.STATUS.REVIEW);
  assert.equal(T.triageAlert(longBase({ ahMovePct: 3 })).status, T.STATUS.EXCL);     // 3% / 2% ATR = 1.5 ATR
  const m = T.triageAlert(longBase({ priorSignals: [{ tradingDaysAgo: 2, close: 97 }] }));   // +1.5 ATR since
  assert.equal(m.status, T.STATUS.EXCL);
  assert.ok(m.reasons.includes('ENTRY_MISSED'));
  assert.match(T.appendixLine(m), /Exclude today/);
});

test('near hurdle is display context only and does not lower status (21 Nov 2026)', () => {
  const limited = T.triageAlert(longBase({ cap: { supBot: 100.3, supTop: 101, demTop: 97, demBot: 96 } })); // CAP supply 0.15 ATR
  assert.equal(limited.status, T.STATUS.REVIEW);
  assert.ok(!limited.conditions.includes('LIMITED_INITIAL_ROOM'));
  const near = T.triageAlert(longBase({ cap: { supBot: 101.2, supTop: 102, demTop: 97, demBot: 96 } }));    // CAP supply 0.6 ATR
  assert.equal(near.path, 'Hurdle near');
  assert.equal(near.status, T.STATUS.REVIEW);
});

test('structural condition and MACD lower-conviction warning remain visible', () => {
  const t = T.triageAlert(longBase({ cap: { supBot: 101.2, supTop: 102, demTop: 97, demBot: 96 }, macd: { macd: -1, raw: -0.2, sep: 0.3, sepPrev: 0.5, rawPrev: -0.3, closingSpeed: 0.2, rawHist: [-0.4, -0.35, -0.3] } }));
  assert.equal(t.path, 'Hurdle near');
  assert.ok(!t.reasons.includes('HURDLE_NEAR'));
  assert.ok(!t.reasons.includes('MACD_OPPOSED'));
});

test('short buyer-DI >= 20 is a caution; ADX 40-50 no longer is (21 Nov 2026 corrected engine)', () => {
  const t = T.triageAlert(shortBase({ gatr: 0.65, adx: 45, diPlus: 42, diMinus: 18 }));
  assert.equal(t.status, T.STATUS.COND);
  assert.deepEqual(t.warnings, ['SHORT_DI_RUNOVER']);
  assert.match(T.whyLine(t), /more stops/);
});

test('short DI 10–20 and Histogram at least +0.25% remain descriptive rather than warnings', () => {
  const t = T.triageAlert(shortBase({ diPlus: 31, diMinus: 16, macd: { macd: 1, raw: 0.3, sep: 0.3, gapState: -1, fastSlow: 1 } }));
  assert.equal(t.status, T.STATUS.COND);
  assert.equal(t.macd.normPct, 0.3);
  assert.deepEqual(t.warnings, []);
  assert.ok(t.conditions.includes('DI_SHIFT_OPPOSED'));
});

test('SID RVOL is descriptive and never changes status', () => {
  const low = T.triageAlert(shortBase({ rvol: 0.5 }));
  const moderate = T.triageAlert(shortBase({ rvol: 1.4 }));
  assert.equal(low.status, T.STATUS.REVIEW);
  assert.equal(moderate.status, T.STATUS.REVIEW);
  assert.match(low.cells.rvol, /low\*/);
  assert.match(moderate.cells.rvol, /support\*/);
  assert.deepEqual(low.warnings, []);
  assert.deepEqual(moderate.warnings, []);
});

test('long ADX, DI spread and normalised Histogram distance are not vetoes', () => {
  const t = T.triageAlert(longBase({ adx: 45, diPlus: 5, diMinus: 40, hist: { bars: 3, close: 98, sma50: 106.5, sma200: 89.8, bbMid: 103.2, diGap: -40, adxPrev: 44 }, macd: { macd: -1, raw: -0.8, sep: 0.8, gapState: -1, fastSlow: 1 } }));
  assert.equal(t.status, T.STATUS.REVIEW);
  assert.deepEqual(t.warnings, []);
  assert.equal(t.macd.normPct, -0.8);
});

test('long MA position and seller DI remain context, not an unvalidated warning', () => {
  const t = T.triageAlert(longBase({ sma50: 106, sma200: 104, diPlus: 18, diMinus: 26 }));
  assert.equal(t.status, T.STATUS.REVIEW);
  assert.deepEqual(t.warnings, []);
  assert.match(t.cells.ma, /50 −3\.0.*200 −2\.0/);
  assert.equal(t.di.control, 'DI Control – Sellers');
});

test('opposed sector rotation is display context only (21 Nov 2026)', () => {
  const t = T.triageAlert(longBase({ sectorRotation: 'Unsupported', sectorEtf: 'XLI', sectorName: 'Industrials' }));
  assert.equal(t.status, T.STATUS.REVIEW);
  assert.ok(!t.warnings.includes('SECTOR_ROTATION_OPPOSED'));
  assert.equal(t.cells.sector, 'Rot. opposed');
});

test('supportive sector rotation is context and does not erase other warnings', () => {
  const clean = T.triageAlert(longBase({ sectorRotation: 'Supported', sectorEtf: 'XLV' }));
  assert.equal(clean.status, T.STATUS.REVIEW);
  assert.deepEqual(clean.warnings, []);
  const risky = T.triageAlert(shortBase({ sectorRotation: 'Supported', diPlus: 42, diMinus: 18 }));
  assert.equal(risky.status, T.STATUS.COND);
  assert.ok(risky.warnings.includes('SHORT_DI_RUNOVER'));
});

test('sector rotation breaks otherwise equal ranking: supportive, neutral, n/a, opposed', () => {
  const rows = [
    T.triageAlert(longBase({ sym: 'OPP', sectorRotation: 'Unsupported' })),
    T.triageAlert(longBase({ sym: 'NA', sectorRotation: null })),
    T.triageAlert(longBase({ sym: 'NEU', sectorRotation: 'Neutral' })),
    T.triageAlert(longBase({ sym: 'SUP', sectorRotation: 'Supported' })),
  ];
  // Opposed becomes Conditional, while the remaining otherwise-equal Review
  // candidates are ordered supportive, neutral, then unavailable.
  assert.deepEqual(T.sortTriaged(rows).map(x => x.sym), ['SUP', 'NEU', 'NA', 'OPP']);
});

test('data gaps cap at Conditional but are not counted as open conditions', () => {
  const t = T.triageAlert(longBase({ cap: {}, hist: {} }));
  assert.equal(t.status, T.STATUS.COND);
  assert.deepEqual(t.conditions, []);
  assert.ok(t.dataGaps.includes('CAP_NA') && t.dataGaps.includes('DI_HISTORY_NA'));
  assert.match(T.whyLine(t), /Data gap/);
});

test('MA path reports SMA50 and SMA200 separately', () => {
  const t = T.triageAlert(longBase());
  assert.equal(t.ma.d50, -3);    // (100-106)/2
  assert.equal(t.ma.d200, 5);
  assert.equal(t.ma.order, '50>200');
  assert.equal(t.ma.gapTrend, 'closing'); // |16|/2=8 now vs |16.7|/2=8.35 3 bars ago
});

test('opposed MACD with no state available → Conditional with data gap, never Data incomplete', () => {
  const t = T.triageAlert(longBase({ macd: { macd: -1, raw: -0.2, sep: 0.3, closingSpeed: 0.2 } }));
  assert.equal(t.status, T.STATUS.COND);
  assert.ok(t.dataGaps.includes('MACD_STATE_NA'));
});

test('v1.5 exports drive MACD state without turning signal-side into a veto', () => {
  const c = T.triageAlert(longBase({ macd: { macd: -1, raw: -0.2, sep: 0.3, gapState: -1, fastSlow: 1, barsSinceCross: 12 } }));
  assert.equal(c.macd.trend, 'converging'); assert.equal(c.macd.pace, 'Fast'); assert.equal(c.macd.source, 'v1.5');
  assert.equal(c.status, T.STATUS.REVIEW);
  const slow = T.triageAlert(longBase({ macd: { macd: -1, raw: -0.2, sep: 0.3, gapState: -1, fastSlow: 0, barsSinceCross: 12 } }));
  assert.equal(slow.status, T.STATUS.REVIEW);
  const e = T.triageAlert(longBase({ macd: { macd: -1, raw: -0.2, sep: 0.3, gapState: 1, fastSlow: 1, barsSinceCross: 12 } }));
  assert.equal(e.status, T.STATUS.REVIEW);
  const f = T.triageAlert(longBase({ macd: { macd: 1, raw: 0.05, sep: 0.1, gapState: 1, fastSlow: 1, barsSinceCross: 1 } }));
  assert.equal(f.macd.trend, 'fresh cross');
});

test('instrument mismatch and not-scanned alerts → Data incomplete with reason', () => {
  const m = T.triageAlert(longBase({ instrumentMismatch: 'scan read EURONEXT_DLY:AIR, not NYSE:AIR', source: 'Alert only' }));
  assert.equal(m.status, T.STATUS.DATA);
  assert.ok(m.reasons.includes('INSTRUMENT_MISMATCH'));
  assert.match(T.appendixLine(m), /alert only/);
  const n = T.triageAlert({ sym: 'ZZZ', dir: 'long', notScanned: true, cap: {}, macd: {} });
  assert.equal(n.status, T.STATUS.DATA);
  assert.ok(n.reasons.includes('NOT_SCANNED'));
});

test('bond/cash ETF → Exclude with its own reason; equity ETF is reviewed normally', () => {
  const b = T.triageAlert(longBase({ isEtf: true, isBondEtf: true, etfName: 'iShares Core U.S. Aggregate Bond ETF' }));
  assert.equal(b.status, T.STATUS.EXCL); assert.ok(b.reasons.includes('BOND_CASH_ETF'));
  const e = T.triageAlert(longBase({ isEtf: true }));
  assert.equal(e.status, T.STATUS.REVIEW);
});

// 13 Nov 2026 — SID Stretch v1.0 unusual-stretch caution (longs only, market-aware)
const ustr = { pctl: 93, side: -1, atr: -2.4 };
test('unusual stretch long: caution when market calm or unknown', () => {
  for (const marketCalm of [true, null, undefined]) {
    const t = T.triageAlert(longBase({ stretch: ustr, marketCalm }));
    assert.ok(t.warnings.includes('LONG_UNUSUAL_STRETCH'));
    assert.equal(t.status, T.STATUS.COND);
    assert.equal(t.stretchInfo, false);
  }
});
test('unusual stretch long: info only when market stressed', () => {
  const t = T.triageAlert(longBase({ stretch: ustr, marketCalm: false }));
  assert.ok(!t.warnings.includes('LONG_UNUSUAL_STRETCH'));
  assert.equal(t.stretchInfo, true);
  assert.equal(t.status, T.STATUS.REVIEW);
});
test('stretch below threshold, above the mid, or on a short: no caution', () => {
  assert.ok(!T.triageAlert(longBase({ stretch: { pctl: 70, side: -1 }, marketCalm: true })).warnings.includes('LONG_UNUSUAL_STRETCH'));
  assert.ok(!T.triageAlert(longBase({ stretch: { pctl: 95, side: 1 }, marketCalm: true })).warnings.includes('LONG_UNUSUAL_STRETCH'));
  assert.ok(!T.triageAlert(shortBase({ stretch: { pctl: 95, side: 1 }, marketCalm: true })).warnings.includes('LONG_UNUSUAL_STRETCH'));
  assert.equal(T.triageAlert(longBase()).stretchInfo, false); // indicator not on chart → unchanged behaviour
});

// 1 Dec 2026 — SMA50 stretch caution (longs only, own-history P90+)
test('long far below SMA50 (P90+): caution', () => {
  const t = T.triageAlert(longBase({ stretch: { pctl: 50, side: -1, atr: -1.0, sma50Pctl: 94, sma50Dist: -7.1 } }));
  assert.ok(t.warnings.includes('LONG_SMA50_STRETCH'));
  assert.equal(t.status, T.STATUS.COND);
  assert.equal(t.sma50Pctl, 94);
});
test('SMA50 stretch: no caution below P90, above SMA50, on shorts or when missing', () => {
  for (const st of [{ pctl: 50, side: -1, sma50Pctl: 85, sma50Dist: -3 }, { pctl: 50, side: -1, sma50Pctl: 95, sma50Dist: 3 }, { pctl: 50, side: -1 }]) {
    assert.ok(!T.triageAlert(longBase({ stretch: st })).warnings.includes('LONG_SMA50_STRETCH'));
  }
  assert.ok(!T.triageAlert(shortBase({ stretch: { pctl: 50, side: 1, sma50Pctl: 95, sma50Dist: -5 } })).warnings.includes('LONG_SMA50_STRETCH'));
});

// 5 Dec 2026: RSI-50 reach guide by room to the BB mid (analysis/sid-rsi50-timing)
test('rsi50Reach: bins, direction and 2-ATR warning', () => {
  const { rsi50Reach } = require('../scripts/sid-triage.cjs');
  assert.deepStrictEqual(rsi50Reach('long', 1.6), { roomAtr: 1.6, reach: 81, med: 8, exit: 63, warn: false });
  assert.deepStrictEqual(rsi50Reach('short', 2.9), { roomAtr: 2.9, reach: 52, med: 13, exit: 34, warn: true });
  assert.strictEqual(rsi50Reach('short', -0.3).reach, 80);   // already past the mid
  assert.strictEqual(rsi50Reach('long', 3.4).reach, 52);
  assert.strictEqual(rsi50Reach('long', null), null);
});

test('hurdles only count between price and the BB mid (6 Dec 2026)', () => {
  // long: SMA50 102 sits before the mid 103 → in the way; supply 104 beyond the mid → ignored
  const a = T.triageAlert(longBase({ sma50: 102 }));
  assert.equal(a.hurdle.label, 'SMA50');
  assert.equal(a.hurdle.distAtr, 1);
  // short: SMA50 94 beyond the mid 97 → nothing in the way
  const b = T.triageAlert(shortBase());
  assert.equal(b.hurdle, null);
  // price already through the mid → levels ahead still count
  const c = T.triageAlert(longBase({ close: 103.5, bbMid: 103, cap: { supBot: 108, supTop: 109, demTop: 97, demBot: 96 } }));
  assert.equal(c.hurdle.label, 'SMA50');
});

// 8 Dec 2026 — after-hours move that uses up the room to the BB mid
test('AH move toward the target leaving little room → caution; against the target or small → none', () => {
  const sb = shortBase({ close: 26, atr: 0.75, atrPct: 2.9, bbMid: 24.98, gatr: 0.89, ahMovePct: -2.5 });
  const t = T.triageAlert(sb);
  assert.ok(t.warnings.includes('AH_ROOM_USED'), JSON.stringify(t.events.ahRoom));
  assert.ok(!T.triageAlert(shortBase({ close: 26, atr: 0.75, atrPct: 2.9, bbMid: 24.98, gatr: 0.89, ahMovePct: 1.0 })).warnings.includes('AH_ROOM_USED'));
  assert.ok(!T.triageAlert(shortBase({ close: 26, atr: 0.75, atrPct: 2.9, bbMid: 24.98, gatr: 0.89, ahMovePct: -0.3 })).warnings.includes('AH_ROOM_USED'));
});

// 8 Dec 2026 — ATR% >= 5 half-size rule (sizing only, status unchanged)
test('ATR% >= 5 sets halfSize without changing status', () => {
  const a = T.triageAlert(longBase({ atrPct: 5.8 })), b = T.triageAlert(longBase({ atrPct: 4.9 }));
  assert.equal(a.halfSize, true); assert.equal(b.halfSize, false); assert.equal(a.status, b.status);
});
