'use strict';
// A16 (approved by David 16 Dec 2026): research-only forward log of EVERY SID short the brief produces,
// traded or skipped. Buyer lead = DI+ minus DI− (unrounded). Bands: Normal < 15, Elevated 15 to < 25, Extreme >= 25.
// Review at 100 distinct forward shorts or 12 months from first logged session, whichever first.
// Logging only: never alters signal inclusion, ranking, entry, sizing, stop or exit. Append-only; first write wins.
const fs = require('fs');
const path = require('path');

const REPO = path.join(__dirname, '..');
const LOG = process.env.SID_DI_LOG || path.join(REPO, 'data', 'sid_di_forward_log.csv'); // env override for verification runs
const REGISTER = path.join(REPO, 'SID_VERSION_REGISTER.md');
const HEADER = ['signal_session_et', 'symbol', 'listing', 'side', 'version_of_record', 'di_plus', 'di_minus',
  'buyer_lead', 'label', 'data_status', 'brief_file', 'first_logged_at'];

const isNum = v => typeof v === 'number' && Number.isFinite(v);
function label(lead) {
  if (!isNum(lead)) return 'NA';
  if (lead >= 25) return 'Extreme';
  if (lead >= 15) return 'Elevated';
  return 'Normal';
}
function liveVersion() {
  try {
    const rows = fs.readFileSync(REGISTER, 'utf8').split('\n').filter(l => /^\|\s*v\d/.test(l));
    const last = rows[rows.length - 1];
    return last ? last.split('|')[1].trim() : '';
  } catch { return ''; }
}
const csvCell = v => { const s = v == null ? '' : String(v); return /[",\n]/.test(s) ? '"' + s.replace(/"/g, '""') + '"' : s; };
function keyOf(session, listing, side) { return [session, listing, side].join('|'); }
function existingKeys(file) {
  const keys = new Set();
  if (!fs.existsSync(file)) return keys;
  const lines = fs.readFileSync(file, 'utf8').split('\n').slice(1).filter(Boolean);
  for (const l of lines) { const c = l.split(','); keys.add(keyOf(c[0], c[2], c[3])); }
  return keys;
}
// triaged: objects from buildSidTriage (each has .sym, ._barDate, ._input {dir, diPlus, diMinus})
function logShorts(triaged, briefFile, opts = {}) {
  const file = opts.file || LOG;
  const now = opts.now || new Date().toISOString();
  const version = opts.version ?? liveVersion();
  const keys = existingKeys(file);
  const out = [];
  for (const t of triaged || []) {
    const a = t && t._input; if (!a || a.dir !== 'short') continue;
    const listing = String(t.sym || a.sym || '');
    const symbol = listing.includes(':') ? listing.split(':').pop() : listing;
    const session = t._barDate || '';
    if (!session || !listing) continue;
    const k = keyOf(session, listing, 'short');
    if (keys.has(k)) continue;
    keys.add(k);
    const ok = isNum(a.diPlus) && isNum(a.diMinus);
    const lead = ok ? a.diPlus - a.diMinus : null;
    out.push([session, symbol, listing, 'short', version, ok ? a.diPlus : '', ok ? a.diMinus : '',
      ok ? +lead.toFixed(6) : '', label(lead), ok ? 'ok' : 'missing_di', briefFile ? path.basename(briefFile) : '', now]);
  }
  if (!out.length) return 0;
  fs.mkdirSync(path.dirname(file), { recursive: true });
  const head = fs.existsSync(file) ? '' : HEADER.join(',') + '\n';
  fs.appendFileSync(file, head + out.map(r => r.map(csvCell).join(',')).join('\n') + '\n');
  return out.length;
}
module.exports = { logShorts, label, LOG, HEADER };
