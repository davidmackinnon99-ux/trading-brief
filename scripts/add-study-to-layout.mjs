// add-study-to-layout.mjs — open a SAVED Pine script by name and add it to the layout picked by
// TRADINGVIEW_LAYOUT_ID / READY_REQUIRE_STUDY (same tab-selection rules as the brief). Claude, 1 Dec 2026.
// Usage: READY_REQUIRE_STUDY="SID Trading Signals" TRADINGVIEW_LAYOUT_ID=XN1LuowU node scripts/add-study-to-layout.mjs "SID Stretch v1.5"
import { openScript, smartCompile } from '../src/core/pine.js';
import { evaluate, disconnect } from '../src/connection.js';
const name = process.argv[2];
const has = async () => evaluate(`(function(){var w=window.TradingViewApi._activeChartWidgetWV.value();return w.getAllStudies().filter(function(s){return s.name.toLowerCase().indexOf(${JSON.stringify(name.toLowerCase().replace(/ v[\d.]+$/,''))})>=0}).map(function(s){return s.name})})()`);
const before = await has(); console.log('before:', JSON.stringify(before));
if (before && before.length) { console.log('already on layout — nothing to do'); await disconnect(); process.exit(0); }
console.log('open:', JSON.stringify(await openScript({ name })));
await new Promise(r => setTimeout(r, 2500));
console.log('add:', JSON.stringify(await smartCompile()));
await new Promise(r => setTimeout(r, 4000));
console.log('after:', JSON.stringify(await has()));
// 1 Dec 2026: TradingView drops a newly added script into the PRICE pane — move it into its own pane below.
console.log('pane fix:', JSON.stringify(await evaluate(`(function(){var w=window.TradingViewApi._activeChartWidgetWV.value(),r=[];w.getAllStudies().forEach(function(s){if(s.name.toLowerCase().indexOf(${JSON.stringify(name.toLowerCase().replace(/ v[\d.]+$/,''))})<0)return;var st=w.getStudyById(s.id);if(st.paneIndex()===0){st.unmergeDown();r.push(s.id+' moved to pane '+st.paneIndex());}});return r;})()`)));
// NOTE: saving through the Pine editor also re-adds the script to whichever chart owns the editor — check other layouts for a duplicate in the price pane.
await disconnect(); process.exit(0);
