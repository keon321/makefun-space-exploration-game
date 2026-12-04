'use strict';
window.Umbra = {};
Umbra.STAR = {x:150,y:340,r:76};
Umbra.COLLAPSE_SECONDS = 100;
Umbra.SIZE = {w:1000,h:690};
Umbra.SITES = [
{id:'haven',name:'Haven Gate',x:910,y:560,r:24,kind:'gate',color:'#85dbcb',desc:'Return here with 3 discoveries. Extra discoveries improve your expedition grade.'},
{id:'frost',name:'Boreal',x:778,y:462,r:43,kind:'ice',color:'#8cd8dc',desc:'Ice reservoirs replenish 32% propellant.',reward:'FUEL RESERVE',value:12},
{id:'silt',name:'Silt Archive',x:650,y:560,r:28,kind:'ruin',color:'#c0a27b',desc:'A lost relay reveals the hidden shortcut.',reward:'RELAY DECODED',value:25},
{id:'vesper',name:'Vesper',x:590,y:315,r:68,kind:'gas',color:'#d8a483',desc:'Massive gravity well. Its long eclipse shields the outer route.',reward:'GRAVITY DRIVE',value:26},
{id:'serein',name:'Serein',x:805,y:190,r:48,kind:'ocean',color:'#7d9ed4',desc:'Unknown life forms reveal a more efficient scanner.',reward:'BIO-SCANNER',value:24},
{id:'anvil',name:'Anvil Station',x:900,y:340,r:19,kind:'station',color:'#d8e0cc',desc:'Abandoned shipyard restores hull integrity.',reward:'HULL RESTORED',value:12},
{id:'cinder',name:'Cinder',x:365,y:440,r:43,kind:'lava',color:'#e48c57',desc:'Rare thermal crystals upgrade the shield.',reward:'THERMAL SHIELD',value:35},
{id:'opal',name:'Opal Drift',x:443,y:178,r:36,kind:'crystal',color:'#b9a0dc',desc:'Unusual crystals reveal a near-star archive.',reward:'ARCHIVE LOCATION',value:33},
{id:'noctis',name:'Noctis',x:694,y:88,r:25,kind:'dark',color:'#9698c4',desc:'Hidden observatory buys 20 seconds before collapse.',reward:'TIME FORECAST',value:44},
{id:'heart',name:'Heart of Helios',x:275,y:235,r:22,kind:'archive',color:'#f0bd7d',desc:'The final record of an extinct civilization.',reward:'CIVILIZATION RECORD',value:80,locked:true}
];
Umbra.dist=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y);
Umbra.clamp=(n,a,b)=>Math.max(a,Math.min(b,n));
Umbra.shadowAt=function(x,y,sites=Umbra.SITES){
 const s=Umbra.STAR;
 return sites.find(p=>{
 if(['gate','station','archive','ruin'].includes(p.kind))return false;
 const dx=p.x-s.x,dy=p.y-s.y,len=Math.hypot(dx,dy),ux=dx/len,uy=dy/len;
 const along=(x-p.x)*ux+(y-p.y)*uy,across=Math.abs((x-p.x)*uy-(y-p.y)*ux);
 return along>p.r*.65 && along<300 && across<p.r*.86+along*.09;
 });
};
Umbra.approach=function(p){const s=Umbra.STAR,d=Umbra.dist(s,p),offset=p.r+19;return {x:p.x+(p.x-s.x)/d*offset,y:p.y+(p.y-s.y)/d*offset};};