// quote-probe.mjs — READ-ONLY: look for TradingView's internal quote API (bid/ask) on the SID tab. Claude, 9 Dec 2026.
import CDP from 'chrome-remote-interface';
const t = (await (await fetch('http://localhost:9222/json/list')).json()).find(x => x.type==='page' && x.url.includes('XN1LuowU'));
const c = await CDP({ host:'localhost', port:9222, target:t.id });
const r = await c.Runtime.evaluate({ returnByValue:true, expression:`(function(){
  var out={}; var api=window.TradingViewApi; 
  try{ out.apiKeys=Object.keys(api).filter(function(k){return /quote/i.test(k)}); }catch(e){}
  try{ var ca=api._chartApiInstance||api.chartApi&&api.chartApi(); out.chartApi=!!ca; if(ca){ out.caKeys=[]; for (var k in ca){ if(/quote/i.test(k)) out.caKeys.push(k);} } }catch(e){out.err=e.message}
  try{ out.winKeys=Object.keys(window).filter(function(k){return /quote/i.test(k)}).slice(0,20);}catch(e){}
  return JSON.stringify(out); })()` });
console.log(r.result.value); await c.close(); process.exit(0);
