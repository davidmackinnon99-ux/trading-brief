// study-panes.mjs — READ-ONLY by default: list studies matching a filter with their pane index on every open chart tab.
// With --unmerge <layoutName>: move each matching study that sits in the PRICE pane (pane 0) of that layout into its own
// pane below (study API unmergeDown). Claude, 1 Dec 2026.
import CDP from 'chrome-remote-interface';
const filt = (process.argv[2] || 'SID Stretch').toLowerCase();
const unmergeIdx = process.argv.indexOf('--unmerge'); const unmergeLayout = unmergeIdx > 0 ? process.argv[unmergeIdx + 1] : null;
const targets = (await (await fetch('http://localhost:9222/json/list')).json()).filter(t => t.type === 'page' && /tradingview\.com\/chart/i.test(t.url));
for (const t of targets) {
  let c; try {
    c = await CDP({ host: 'localhost', port: 9222, target: t.id });
    const expr = `(function(){ var api=window.TradingViewApi, w=api._activeChartWidgetWV.value(), name=api.layoutName?api.layoutName():null, out=[];
      w.getAllStudies().forEach(function(s){ if (s.name.toLowerCase().indexOf(${JSON.stringify(filt)})<0) return;
        var st=w.getStudyById(s.id), pi=null; try{ pi=st.paneIndex(); }catch(e){}
        var acted=null;
        if (${JSON.stringify(unmergeLayout)} && name===${JSON.stringify(unmergeLayout)} && pi===0) { try { st.unmergeDown(); acted='unmerged'; pi=st.paneIndex(); } catch(e){ acted='ERR '+e.message; } }
        out.push({id:s.id, name:s.name, pane:pi, acted:acted}); });
      return JSON.stringify({layout:name, symbol:w.symbol(), studies:out}); })()`;
    const r = await c.Runtime.evaluate({ expression: expr, returnByValue: true });
    const v = JSON.parse(r.result.value || '{}'); if (v.studies && v.studies.length) console.log(JSON.stringify(v));
  } catch (e) { console.log(t.title, 'ERR', e.message); } finally { if (c) await c.close(); }
}
process.exit(0);
