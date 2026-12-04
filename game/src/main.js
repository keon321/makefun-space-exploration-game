'use strict';
(()=>{const $=id=>document.getElementById(id),canvas=$('space'),render=Umbra.makeRenderer(canvas),renderField=Umbra.makeSurveyRenderer($('fieldView')),sound=Umbra.audio(),keys=new Set();let f=Umbra.createFlight(),last=performance.now(),uiAt=0,logKey='',ended=false;
 function restart(){f=Umbra.createFlight();ended=false;logKey='';$('ending').hidden=true;update();render(f);}
 function scan(){if(Umbra.scanSite(f))sound.play('scan');update();}
 function extract(){Umbra.extract(f);update();}
 function jump(){if(Umbra.jumpRelay(f))sound.play('scan');update();}
 function toggleField(){if(f.survey)Umbra.cancelField(f);else Umbra.openField(f);update();}
 function sample(method){if(Umbra.beginField(f,method))sound.play('scan');update();}
 function updateField(){
  const s=f.survey;$('fieldPanel').hidden=!s;$('field').disabled=!s&&!Umbra.canField(f);
  $('field').textContent=s?'CLOSE LAB · F':'FIELD LAB · F';
  if(!s)return;
  const info=Umbra.FIELD_DATA[s.site.id];$('fieldName').textContent=s.site.name;$('fieldCaption').textContent=info.caption;
  $('fieldPerk').textContent='RECOVER BONUS: '+info.perk;
  $('remoteSample').disabled=!!s.method||f.fuel<3||f.time<=2.8;
  $('deepSample').disabled=!!s.method||f.fuel<8||f.time<=5.5;
  for(const [id,method] of [['remoteSample','remote'],['deepSample','deep']]){$(id).classList.toggle('selected',s.method===method);$(id).setAttribute('aria-pressed',String(s.method===method));}
  $('fieldProgress').style.width=(s.method?100*(1-s.remaining/s.duration):0)+'%';
  $('fieldState').textContent=s.method?Umbra.FIELD_METHODS[s.method].name.toUpperCase()+' · '+Math.max(0,s.remaining).toFixed(1)+'s REMAINING':'CHOOSE A SAMPLE · FLIGHT CLOCK ACTIVE';
 }
 function update(){
  updateField();
  const time=Math.max(0,Math.ceil(f.time));$('clock').textContent=String(Math.floor(time/60)).padStart(2,'0')+':'+String(time%60).padStart(2,'0');
  $('timebar').style.width=Math.min(100,time/Umbra.COLLAPSE_SECONDS*100)+'%';const inShadow=!!Umbra.shadowAt(f.ship.x,f.ship.y);
  const waveDistance=Umbra.dist(f.ship,Umbra.STAR)-(f.wave?f.wave.radius:Umbra.STAR.r);
  const arrival=f.wave&&!f.wave.hit?Math.max(0,waveDistance/135):f.flareIn+(Umbra.dist(f.ship,Umbra.STAR)-Umbra.STAR.r)/135;
  $('flare').textContent='IMPACT IN '+Math.ceil(arrival)+'s · '+(inShadow?'SHELTERED':'EXPOSED');
  for(const name of ['fuel','hull']){const value=Math.max(0,Math.ceil(f[name]));$(name).textContent=value+'%';$(name+'bar').style.width=value+'%';$(name+'bar').style.background=value<25?'#ee8a70':'#8fdbc8';}
  $('missionProgress').textContent=f.found.size>=3?'3+ FINDINGS SECURED · RETURN TO HAVEN':(3-f.found.size)+' MORE FINDINGS NEEDED · SURVEY AND RETURN';
  $('science').textContent=String(f.science).padStart(2,'0');$('charted').textContent=f.found.size+'/9';$('logcount').textContent=String(f.log.length).padStart(2,'0');
  const site=Umbra.SITES.find(s=>s.id===f.target);$('targetName').textContent=site.name;$('targetInfo').textContent=site.desc;
  const d=Umbra.dist(f.ship,site),cost=Math.max(0,Math.round((d-site.r)/12*f.drive*1.48));const approach=Umbra.approach(site),safe=Umbra.shadowAt(approach.x,approach.y);
  $('routeInfo').textContent=(f.found.has(site.id)?'✓ SURVEY COMPLETE':Math.round(d)+' AU / ~'+cost+'% FUEL')+' · '+(safe?'SHADOW':'EXPOSED');
  const key=f.log.map(x=>x.title).join('|');if(key!==logKey){logKey=key;$('log').replaceChildren(...f.log.slice(0,4).map(x=>{const div=document.createElement('div');div.className='entry';const title=document.createElement('b');title.textContent=x.title;const body=document.createElement('span');body.textContent=x.text;div.append(title,body);return div;}));}
  $('toast').textContent=f.toast;$('toast').classList.toggle('show',f.toastAge>0);$('scan').disabled=!!f.survey||!Umbra.canScan(f)||f.scan>0||f.mode!=='flight';$('evac').disabled=f.mode!=='flight'||Umbra.dist(f.ship,Umbra.SITES[0])>86||f.found.size<3;
  $('relay').hidden=!f.unlocked.has('relay');$('relay').disabled=!Umbra.canJump(f);
  $('flightStatus').textContent=Umbra.shadowAt(f.ship.x,f.ship.y)?'ECLIPSE SHELTER':f.auto?'AUTOPILOT ENGAGED':'MANUAL / COASTING';
  if(f.mode!=='flight'&&!ended){ended=true;$('ending').hidden=false;const rating=f.science>=170?'LEGENDARY':f.science>=95?'EXEMPLARY':'SUCCESSFUL';$('endTitle').textContent=f.mode==='success'?rating+' EXPEDITION':'EXPEDITION LOST';$('endSummary').textContent=f.found.size+' discoveries · '+f.science+' science points · '+Math.max(0,Math.round(f.hull))+'% hull · '+Math.max(0,Math.round(f.fuel))+'% fuel. '+(f.mode==='success'?'Your findings survived the collapse.':'Use planetary shadows and refuel at Boreal.');}
 }
 window.addEventListener('keydown',e=>{const k=e.key.toLowerCase();if([' ','arrowup','arrowdown','arrowleft','arrowright'].includes(k))e.preventDefault();keys.add(k);if(e.repeat)return;if(k===' ')scan();if(k==='e')extract();if(k==='r')jump();if(k==='f')toggleField();if(k==='escape'&&f.survey)toggleField();});
 window.addEventListener('keyup',e=>keys.delete(e.key.toLowerCase()));window.addEventListener('blur',()=>keys.clear());
 canvas.addEventListener('pointerdown',e=>{const rect=canvas.getBoundingClientRect(),scale=Math.min(rect.width/1000,rect.height/690),x=(e.clientX-rect.left-(rect.width-1000*scale)/2)/scale,y=(e.clientY-rect.top-(rect.height-690*scale)/2)/scale;
 const site=Umbra.SITES.filter(s=>!s.locked||f.unlocked.has('heart')).find(s=>Math.hypot(s.x-x,s.y-y)<s.r+28);if(site)Umbra.select(f,site.id);else if(x>10&&x<990&&y>10&&y<680){Umbra.cancelField(f);f.auto={x,y};}update();});
 $('field').onclick=toggleField;$('fieldClose').onclick=toggleField;$('remoteSample').onclick=()=>sample('remote');$('deepSample').onclick=()=>sample('deep');$('scan').onclick=scan;$('evac').onclick=extract;$('relay').onclick=jump;$('restart').onclick=restart;$('again').onclick=restart;$('sound').onclick=()=>{$('sound').textContent=sound.toggle()?'SOUND ON':'SOUND OFF';};
 function frame(now){const dt=Math.min(.05,(now-last)/1000);last=now;const wave=f.wave;Umbra.stepFlight(f,dt,keys);if(!wave&&f.wave)sound.play('flare');render(f);if(f.survey)renderField(f.survey,f.elapsed);if(now-uiAt>100){update();uiAt=now;}requestAnimationFrame(frame);}
 update();requestAnimationFrame(frame);
})();