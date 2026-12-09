// quote-spreads.mjs — READ-ONLY: bid/ask for a list of symbols via TradingView's own quote session (window.getQuoteSessionInstance)
// on the SID tab. Nothing on the chart changes. Usage: node scripts/quote-spreads.mjs NYSE:PCG NASDAQ:COIN ...  (Claude, 9 Dec 2026)
import CDP from 'chrome-remote-interface';
const syms = process.argv.slice(2);
const t = (await (await fetch('http://localhost:9222/json/list')).json()).find(x => x.type==='page' && x.url.includes('XN1LuowU'));
const c = await CDP({ host:'localhost', port:9222, target:t.id });
const expr = `new Promise(function(res){
  var syms=${JSON.stringify(syms)}, got={}, qs;
  try { qs = window.getQuoteSessionInstance('full'); } catch(e) { try { qs = window.getQuoteSessionInstance(); } catch(e2) { return res(JSON.stringify({err:'no session: '+e2.message})); } }
  var info={proto:Object.getOwnPropertyNames(Object.getPrototypeOf(qs)).join(',')};
  syms.forEach(function(s){ try { qs.subscribe('claude-spreads', s, function(d){ var v=(d&&d.values)||d||{}; got[s]=Object.assign(got[s]||{}, {bid:v.bid, ask:v.ask, lp:v.lp, ch:v.ch, st:v.current_session}); }); } catch(e){ got[s]={err:e.message}; } });
  setTimeout(function(){ try{ syms.forEach(function(s){ qs.unsubscribe('claude-spreads', s); }); }catch(e){} res(JSON.stringify({info:info, got:got})); }, 10000);
})`;
const r = await c.Runtime.evaluate({ expression: expr, awaitPromise: true, returnByValue: true });
console.log(r.result.value || JSON.stringify(r.exceptionDetails||r.result)); await c.close(); process.exit(0);
