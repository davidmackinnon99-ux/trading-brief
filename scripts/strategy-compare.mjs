// strategy-compare.mjs — READ-ONLY. For every open TradingView chart tab (CDP 9222): layout, symbol,
// main-series settings (dividend adjustment, session/extended hours, etc.), and for each study whose name
// matches the filter: inputs + strategy trade list (if exposed). Nothing is clicked or changed.
// Usage: node scripts/strategy-compare.mjs "SID Strategy"   (Claude, 1 Dec 2026)
import CDP from 'chrome-remote-interface';
const filt = (process.argv[2] || 'SID Strategy').toLowerCase();
const targets = (await (await fetch('http://localhost:9222/json/list')).json())
  .filter(t => t.type === 'page' && /tradingview\.com\/chart/i.test(t.url));
const out = [];
for (const t of targets) {
  let c;
  try {
    c = await CDP({ host: 'localhost', port: 9222, target: t.id });
    const expr = `(function(){
      var res = {};
      try {
        var api = window.TradingViewApi, w = api._activeChartWidgetWV.value();
        try { res.layoutName = api.layoutName ? api.layoutName() : null; } catch(e) {}
        res.symbol = w.symbol(); res.resolution = w.resolution();
        try {
          var cm = w._chartWidget.model(); var ms = cm.mainSeries(), st = ms.properties().state ? ms.properties().state() : null, flat = {};
          if (st) for (var k in st) { var v = st[k]; if (v === null || typeof v !== 'object') flat[k] = v; }
          res.seriesProps = flat;
          try { res.seriesBars = ms.bars().size(); res.firstBarTime = ms.bars().first().value[0]; } catch(e) { res.barsErr = e.message; }
        } catch(e) { res.seriesErr = e.message; }
        res.studies = [];
        w.getAllStudies().forEach(function(s){
          if (s.name.toLowerCase().indexOf(${JSON.stringify(filt)}) < 0) return;
          var o = { id: s.id, name: s.name };
          try { var sa = w.getStudyById(s.id); o.inputs = sa.getInputValues().filter(function(i){ return !(typeof i.value==='string' && i.value.length>200); }); } catch(e) { o.inputErr = e.message; }
          try {
            var srcs = w._chartWidget.model().model().dataSources(), src = null;
            for (var j = 0; j < srcs.length; j++) { try { if (srcs[j].id && srcs[j].id() === s.id) { src = srcs[j]; break; } } catch(e) {} }
            var rep = null;
            if (src && src.reportData) { rep = typeof src.reportData === 'function' ? src.reportData() : src.reportData; if (rep && typeof rep.value === 'function') rep = rep.value(); }
            if (rep) {
              o.perf = rep.performance && rep.performance.all ? { trades: rep.performance.all.totalTrades, win: rep.performance.all.numberOfWiningTrades } : null;
              o.repKeys = Object.keys(rep); o.trades = (rep.trades || []).map(function(tr){ return { e: tr.e && tr.e.tm, ep: tr.e && tr.e.p, x: tr.x && tr.x.tm, xp: tr.x && tr.x.p, xc: tr.x && tr.x.c }; });
              o.openTrades = (rep.filledOrders || []).length;
            } else o.reportErr = 'no report';
            try { var p = src.properties().state(); o.props = {}; ['strategyProps','inputs'].forEach(function(){}); if (p && p.strategyProps) o.strategyProps = p.strategyProps; } catch(e) {}
          } catch(e) { o.reportErr = e.message; }
          res.studies.push(o);
        });
      } catch(e) { res.error = e.message; }
      return JSON.stringify(res);
    })()`;
    const r = await c.Runtime.evaluate({ expression: expr, returnByValue: true });
    out.push({ title: t.title, chart_id: t.url.match(/\/chart\/([^/?]+)/)?.[1] || null, ...JSON.parse(r.result.value || '{}') });
  } catch (e) { out.push({ title: t.title, error: e.message }); }
  finally { if (c) await c.close(); }
}
console.log(JSON.stringify(out, null, 1));
process.exit(0);
