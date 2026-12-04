'use strict';
Umbra.createFlight=function(){
 return {ship:{x:854,y:566,vx:0,vy:0,angle:-2.8},fuel:100,hull:100,time:Umbra.COLLAPSE_SECONDS,elapsed:0,science:0,found:new Set(),sampled:new Set(),survey:null,unlocked:new Set(),log:[{title:'Expedition launched',text:'Recover 3 findings and return to Haven.'}],target:'frost',auto:null,flareIn:18,wave:null,scan:0,discovery:null,toast:'',toastAge:0,mode:'flight',thrust:0,shield:0,scanRange:31,drive:1,history:[]};
};
Umbra.notice=function(f,title,text){f.log.unshift({title,text});f.toast=title+' — '+text;f.toastAge=4;};
Umbra.select=function(f,id){const p=Umbra.SITES.find(s=>s.id===id);if(!p||(p.locked&&!f.unlocked.has('heart')))return false;Umbra.cancelField(f);f.target=id;f.auto=Umbra.approach(p);return true;};
Umbra.nearest=function(f){return Umbra.SITES.filter(p=>p.id!=='haven'&&(!p.locked||f.unlocked.has('heart'))&&!f.found.has(p.id)).sort((a,b)=>Umbra.dist(f.ship,a)-a.r-Umbra.dist(f.ship,b)+b.r)[0];};
Umbra.canScan=function(f,p=Umbra.nearest(f)){return p&&Umbra.dist(f.ship,p)<p.r+f.scanRange+18;};
Umbra.scanSite=function(f){
 if(f.mode!=='flight'||f.scan>0||f.survey)return false;
 const p=Umbra.nearest(f);
 if(!Umbra.canScan(f,p)){f.toast='NO SIGNAL IN RANGE — approach a survey site.';f.toastAge=2;return false;}
 f.scan=1.6;f.discovery={site:p,age:5};f.found.add(p.id);f.science+=p.value;
 switch(p.id){
 case 'frost': f.fuel=Math.min(100,f.fuel+32);break;
 case 'silt': f.unlocked.add('relay');break;
 case 'vesper': f.drive=.62;break;
 case 'serein': f.scanRange=65;break;
 case 'anvil': f.hull=Math.min(100,f.hull+45);break;
 case 'cinder': f.shield=.55;break;
 case 'opal': f.unlocked.add('heart');break;
 case 'noctis': f.time+=20;break;
 }
 Umbra.notice(f,p.name+' / '+p.reward,p.desc);return true;
};
Umbra.canJump=function(f){const p=Umbra.SITES.find(s=>s.id==='silt');return f.mode==='flight'&&f.unlocked.has('relay')&&!f.survey&&f.fuel>=Umbra.relayCost(f)&&Umbra.dist(f.ship,p)<p.r+65;};
Umbra.jumpRelay=function(f){if(!Umbra.canJump(f))return false;const to=Umbra.approach(Umbra.SITES.find(s=>s.id==='opal'));Object.assign(f.ship,{x:to.x,y:to.y,vx:0,vy:0});f.fuel-=Umbra.relayCost(f);f.auto=null;f.target='opal';f.toast='RELAY TRANSIT — Opal Drift reached';f.toastAge=3;return true;};
Umbra.extract=function(f){
 const gate=Umbra.SITES[0];
 if(Umbra.dist(f.ship,gate)>gate.r+62||f.mode!=='flight'){f.toast='RETURN TO HAVEN GATE TO EXTRACT';f.toastAge=2;return false;}
 if(f.found.size<3){f.toast='NEED '+(3-f.found.size)+' MORE DISCOVERIES';f.toastAge=2;return false;}
 Umbra.cancelField(f);f.mode='success';return true;
};
Umbra.stepFlight=function(f,dt,keys){
 if(f.mode!=='flight')return;
 const p=f.ship,clamp=Umbra.clamp,star=Umbra.STAR;
 f.elapsed+=dt;f.time-=dt;if(f.discovery){f.discovery.age-=dt;if(f.discovery.age<=0)f.discovery=null;}f.scan=Math.max(0,f.scan-dt);f.toastAge=Math.max(0,f.toastAge-dt);f.flareIn-=dt;
 if(f.flareIn<=0){f.flareIn=26;f.wave={radius:star.r,hit:false};}
 if(f.wave){const prev=f.wave.radius;f.wave.radius+=dt*135;
 const d=Umbra.dist(p,star);if(!f.wave.hit&&prev<=d+12&&f.wave.radius>=d-12){f.wave.hit=true;const shelter=Umbra.shadowAt(p.x,p.y);if(shelter){f.toast='ECLIPSE SHELTER — flare absorbed';f.toastAge=3;}else{f.hull-=25*(1-f.shield);f.toast='FLARE IMPACT — find planetary shadow';f.toastAge=3;}}
 if(f.wave.radius>1200)f.wave=null;
 }
 if(f.time<=0||f.hull<=0){f.survey=null;f.mode='failure';return;}
 let ax=0,ay=0;const manual=keys.has('w')||keys.has('a')||keys.has('s')||keys.has('d')||keys.has('arrowup')||keys.has('arrowleft')||keys.has('arrowdown')||keys.has('arrowright');
 if(f.survey&&manual)Umbra.cancelField(f);
 if(Umbra.stepField(f,dt))return;
 if(manual){f.auto=null;ax=(keys.has('d')||keys.has('arrowright')?1:0)-(keys.has('a')||keys.has('arrowleft')?1:0);ay=(keys.has('s')||keys.has('arrowdown')?1:0)-(keys.has('w')||keys.has('arrowup')?1:0);}
 else if(f.auto){const dx=f.auto.x-p.x,dy=f.auto.y-p.y,d=Math.hypot(dx,dy);if(d<10&&Math.hypot(p.vx,p.vy)<9){f.auto=null;}else{const speed=Math.min(108,Math.sqrt(d*80));ax=(dx/Math.max(1,d)*speed-p.vx)/36;ay=(dy/Math.max(1,d)*speed-p.vy)/36;}}
 const m=Math.hypot(ax,ay);if(m>1){ax/=m;ay/=m;}f.thrust=f.fuel>0?Math.min(1,m):0;
 if(f.fuel>0){p.vx+=ax*48*dt;p.vy+=ay*48*dt;f.fuel=Math.max(0,f.fuel-f.thrust*2.05*f.drive*dt);}
 for(const b of Umbra.SITES){if(['gate','station','archive','ruin'].includes(b.kind))continue;const dx=b.x-p.x,dy=b.y-p.y,d=Math.hypot(dx,dy);if(d>b.r&&d<b.r+105){const g=12*(1-(d-b.r)/105)*(b.r/43);p.vx+=dx/d*g*dt;p.vy+=dy/d*g*dt;}}
 const drag=Math.exp(-.12*dt);p.vx*=drag;p.vy*=drag;const speed=Math.hypot(p.vx,p.vy);if(speed>140){p.vx*=140/speed;p.vy*=140/speed;}
 p.x=clamp(p.x+p.vx*dt,18,982);p.y=clamp(p.y+p.vy*dt,18,672);
 for(const b of [star,...Umbra.SITES.filter(s=>!['gate','station','archive','ruin'].includes(s.kind))]){const d=Umbra.dist(p,b),r=b.r+7;if(d<r&&d>0){const nx=(p.x-b.x)/d,ny=(p.y-b.y)/d;p.x=b.x+nx*r;p.y=b.y+ny*r;const v=p.vx*nx+p.vy*ny;if(v<0){p.vx-=v*nx*1.45;p.vy-=v*ny*1.45;f.hull-=Math.min(12,Math.abs(v)*.1);}}}
 if(f.thrust>.1)p.angle=Math.atan2(ay,ax);else if(speed>8)p.angle=Math.atan2(p.vy,p.vx);
 if(f.time<=0||f.hull<=0||(f.fuel<=0&&speed<3)){f.mode='failure';}
};