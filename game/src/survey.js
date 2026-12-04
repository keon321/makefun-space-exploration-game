'use strict';
Umbra.FIELD_METHODS={
 remote:{name:'Remote telemetry',seconds:2.8,fuel:3,science:12},
 deep:{name:'Recover specimen',seconds:5.5,fuel:8,science:28}
};
Umbra.FIELD_DATA={
 frost:{signal:'SUBGLACIAL RESERVOIR',perk:'Recover +18% propellant',caption:'Abyssal ice / volatile traces'},
 silt:{signal:'BURIED RELAY CORE',perk:'Future relay jumps cost only 6%',caption:'Silicate dunes / lost transmission'},
 vesper:{signal:'MAGNETIC FILAMENT',perk:'More efficient gravity drive',caption:'Hydrogen storms / orbital filaments'},
 serein:{signal:'BIOLUMINESCENT BLOOM',perk:'Extend scanner range again',caption:'Pelagic biosphere / spectral bloom'},
 anvil:{signal:'EMERGENCY CACHE',perk:'Recover +22% hull',caption:'Derelict dock / structural salvage'},
 cinder:{signal:'REFRACTORY CRYSTAL',perk:'Flare damage reduced by 75%',caption:'Basalt caldera / thermal vents'},
 opal:{signal:'PHASE LOCK',perk:'Gain 12 seconds',caption:'Crystalline ravine / phase anomaly'},
 noctis:{signal:'TIMEKEEPER ARRAY',perk:'Gain 12 seconds',caption:'Twilight observatory / gravity clock'},
 heart:{signal:'FINAL CIVILIZATION RECORD',perk:'Gain 35 additional science',caption:'Stellar sanctuary / ancient signal'}
};
Umbra.fieldSite=function(f){
 return Umbra.SITES.filter(p=>f.found.has(p.id)&&!f.sampled.has(p.id)&&Umbra.FIELD_DATA[p.id]&&Umbra.dist(f.ship,p)<p.r+f.scanRange+25).sort((a,b)=>Umbra.dist(f.ship,a)-Umbra.dist(f.ship,b))[0];
};
Umbra.canField=function(f){return f.mode==='flight'&&!f.survey&&!!Umbra.fieldSite(f)&&Math.hypot(f.ship.vx,f.ship.vy)<38;};
Umbra.openField=function(f){
 if(!Umbra.canField(f))return false;
 const p=Umbra.fieldSite(f);f.survey={site:p,method:null,remaining:0,duration:0};f.auto=null;f.ship.vx=0;f.ship.vy=0;return true;
};
Umbra.cancelField=function(f){if(!f.survey)return false;const active=!!f.survey.method;f.survey=null;if(active){f.toast='FIELD SURVEY ABORTED — expenditure lost';f.toastAge=3;}return true;};
Umbra.beginField=function(f,method){
 const s=f.survey,m=Umbra.FIELD_METHODS[method];
 if(!s||s.method||!m||f.mode!=='flight'||f.fuel<m.fuel||f.time<=m.seconds)return false;
 f.fuel-=m.fuel;s.method=method;s.remaining=m.seconds;s.duration=m.seconds;return true;
};
Umbra.finishField=function(f){
 const s=f.survey,m=Umbra.FIELD_METHODS[s.method],id=s.site.id;
 f.sampled.add(id);f.science+=m.science;
 let detail='+'+m.science+' science. '+m.name+' complete.';
 if(s.method==='deep'){
  switch(id){
   case 'frost':f.fuel=Math.min(100,f.fuel+18);break;
   case 'silt':f.unlocked.add('relay-tuned');break;
   case 'vesper':f.drive=.45;break;
   case 'serein':f.scanRange=95;break;
   case 'anvil':f.hull=Math.min(100,f.hull+22);break;
   case 'cinder':f.shield=.75;break;
   case 'opal':case 'noctis':f.time+=12;break;
   case 'heart':f.science+=35;break;
  }
  detail+=' '+Umbra.FIELD_DATA[id].perk+'.';
 }
 Umbra.notice(f,s.site.name+' / FIELD SAMPLE',detail);f.survey=null;
 f.discovery={site:s.site,age:5,reward:'FIELD SAMPLE RECOVERED',value:m.science+(s.method==='deep'&&id==='heart'?35:0)};
};
Umbra.stepField=function(f,dt){
 if(!f.survey)return false;
 f.ship.vx=0;f.ship.vy=0;f.thrust=0;
 if(f.survey.method){f.survey.remaining-=dt;if(f.survey.remaining<=0)Umbra.finishField(f);}
 return true;
};
Umbra.relayCost=f=>f.unlocked.has('relay-tuned')?6:12;
