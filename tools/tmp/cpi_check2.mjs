import { evaluate, disconnect } from '../../src/connection.js';
const sleep = ms => new Promise(r=>setTimeout(r,ms));
const C = 'window.TradingViewApi._activeChartWidgetWV.value()';
await evaluate(`${C}.getStudyById('ivIsEk').setVisible(true)`);
await sleep(8000);
const r = await evaluate(`(function(){
 var c=${C}; var src=c._chartWidget.model().model().dataSourceForId('ivIsEk');
 var d=src.data(); var n=d.size(); var cnt={};
 var titles=['Doji','BearHar','BullHar','BearEng','BullEng','Pierce','Belt','BullKick','BearKick','Hang','EveStar','MornStar','Shoot','Ham','IH','DarkCloud','BullBaby','BearBaby'];
 for(var i=0;i<n;i++){ var v=d.valueAt? null:null; }
 var arr=[]; d.each && d.each(function(idx,val){ arr.push(val); return false; });
 arr.forEach(function(val){ for(var p=0;p<18;p++){ if(val[1+p*3]) cnt[titles[p]]=(cnt[titles[p]]||0)+1; } });
 return {status: JSON.stringify(src.status()), bars:n, rows:arr.length, counts:cnt, visible: c.getStudyById('ivIsEk').isVisible()};
})()`);
console.log(JSON.stringify(r));
await evaluate(`${C}.getStudyById('ivIsEk').setVisible(false)`);
await disconnect(); process.exit(0);
