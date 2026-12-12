import { evaluate, disconnect } from '../../src/connection.js';
const r = await evaluate(`(function(){
 var c = window.TradingViewApi._activeChartWidgetWV.value();
 var out = {};
 ['mpEG2t','ivIsEk'].forEach(function(id){
   var s = c.getStudyById(id); if(!s){out[id]='missing';return;}
   var o = {visible: s.isVisible(), inputs: s.getInputValues().slice(0,2)};
   try { var st = s.getStyleValues ? s.getStyleValues() : null; } catch(e){}
   try { o.props = JSON.stringify(s.getPropertyValue ? 0 : 0); } catch(e){}
   try {
     var src = c._chartWidget.model().model().dataSourceForId(id);
     o.status = src && src.status && JSON.stringify(src.status());
     o.pane = src && src.priceScale && src.priceScale() && src.priceScale().id && src.priceScale().id();
     var d = src && src.data && src.data(); o.bars = d && d.size && d.size();
     var last = d && d.last && d.last(); o.last = last && last.value;
     o.styles = src && src.properties && JSON.stringify(Object.keys(src.properties().childs().styles.childs()).slice(0,3));
     var sty = src.properties().childs().styles.childs();
     o.plot0 = JSON.stringify(sty.plot_0 && sty.plot_0.state && sty.plot_0.state());
   } catch(e){ o.err = String(e); }
   out[id]=o;
 });
 return out;
})()`);
console.log(JSON.stringify(r,null,1)); await disconnect(); process.exit(0);
