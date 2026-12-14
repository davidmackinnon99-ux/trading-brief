import { evaluate, disconnect } from '../../src/connection.js';
const r = await evaluate(`(function(){
 var c = window.TradingViewApi._activeChartWidgetWV.value(); var out=[];
 c.getAllStudies().forEach(function(st){ if(/Nadaraya|SMA|Moving Average/i.test(st.name)){ var s=c.getStudyById(st.id);
  out.push({id:st.id,name:st.name,visible:s.isVisible(),inputs:s.getInputValues().filter(function(i){return i.id!=='text'}).map(function(i){return i.id+'='+JSON.stringify(i.value)}).join(' | ')}); }});
 return out; })()`);
console.log(JSON.stringify(r,null,1)); await disconnect(); process.exit(0);
