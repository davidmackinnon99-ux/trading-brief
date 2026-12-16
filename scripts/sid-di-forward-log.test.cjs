'use strict';
const assert = require('assert'); const fs = require('fs'); const os = require('os'); const path = require('path');
const L = require('./sid-di-forward-log.cjs');
let pass = 0; const ok = (c, m) => { assert.ok(c, m); pass++; };
ok(L.label(14.999) === 'Normal', '14.999 Normal'); ok(L.label(15) === 'Elevated', '15 Elevated');
ok(L.label(24.999) === 'Elevated', '24.999 Elevated'); ok(L.label(25) === 'Extreme', '25 Extreme');
ok(L.label(-30) === 'Normal', 'seller lead Normal'); ok(L.label(null) === 'NA', 'missing NA');
const f = path.join(fs.mkdtempSync(path.join(os.tmpdir(), 'a16-')), 'log.csv');
const tri = [
  { sym: 'NYSE:AAA', _barDate: '2026-12-17', _input: { dir: 'short', diPlus: 40, diMinus: 15 } },   // 25 Extreme
  { sym: 'NASDAQ:BBB', _barDate: '2026-12-17', _input: { dir: 'short', diPlus: null, diMinus: 20 } }, // missing
  { sym: 'NYSE:CCC', _barDate: '2026-12-17', _input: { dir: 'long', diPlus: 30, diMinus: 10 } },     // long ignored
];
ok(L.logShorts(tri, '/x/brief-2026-12-18-sid.json', { file: f, version: 'v8.5.27', now: 'T' }) === 2, '2 shorts written');
ok(L.logShorts(tri, '/x/brief-2026-12-18-sid.json', { file: f, version: 'v8.5.27', now: 'T2' }) === 0, 'rerun adds none');
const rows = fs.readFileSync(f, 'utf8').trim().split('\n');
ok(rows.length === 3, 'header + 2 rows'); ok(rows[0] === L.HEADER.join(','), 'header');
ok(rows[1].includes(',25,Extreme,ok,'), 'AAA lead 25 Extreme');
ok(rows[2].includes(',,,,NA,missing_di,'), 'BBB missing -> blank + NA, never 0');
ok(!rows.join('\n').includes('CCC'), 'long not logged');
console.log(`A16 selftest: ${pass}/${pass} PASS`);
