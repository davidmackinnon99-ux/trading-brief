import { evaluate, disconnect } from '../../src/connection.js';
const r = await evaluate(`(function(){
 var c = window.TradingViewApi._activeChartWidgetWV.value(); var out = {symbol: c.symbol(), studies: []};
 c.getAllStudies().forEach(function(st){
   var s = c.getStudyById(st.id); var o = {id: st.id, name: st.name, visible: s.isVisible()};
   if (/Tram|SID/.test(st.name)) { try { o.inputs = s.getInputValues().filter(function(i){ return i.id !== 'text' && i.id !== 'pineId' && i.id !== 'pineVersion'; }).map(function(i){ return i.id + '=' + JSON.stringify(i.value); }).join(' | '); } catch(e) { o.err = String(e); } }
   out.studies.push(o);
 });
 return out;
})()`);
console.log(JSON.stringify(r, null, 1)); await disconnect(); process.exit(0);
