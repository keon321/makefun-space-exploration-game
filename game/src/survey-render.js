'use strict';
Umbra.makeSurveyRenderer=function(canvas){
 const c=canvas.getContext('2d'),W=canvas.width,H=canvas.height;
 let cachedId='',base=null;
 const palettes={
 ice:['#102a40','#56859d','#c9eff2','#375b76'],
 ruin:['#34243a','#a16d59','#eed2a0','#59445b'],
 gas:['#3d2836','#c37d6e','#ffd3a0','#875569'],
 ocean:['#102d47','#326b88','#8ad6cf','#193c50'],
 station:['#102432','#425f73','#c7d4d6','#293842'],
 lava:['#3e1f27','#a44a39','#f8b875','#5d292a'],
 crystal:['#211c43','#76619b','#c6a9f4','#443664'],
 dark:['#161b37','#494968','#a6b3e5','#292b49'],
 archive:['#382625','#b8824e','#ffe0a4','#574035']
 };
 function create(site){
  let seed=site.id.split('').reduce((a,ch)=>a*31+ch.charCodeAt(0),813)>>>0;
  const rand=()=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296;};
  const off=document.createElement('canvas');off.width=W;off.height=H;const g=off.getContext('2d');
  const [night,haze,light,rock]=palettes[site.kind]||palettes.ruin;
  let sky=g.createLinearGradient(0,0,0,H*.8);sky.addColorStop(0,night);sky.addColorStop(.65,haze);sky.addColorStop(1,light);g.fillStyle=sky;g.fillRect(0,0,W,H);
  for(let i=0;i<190;i++){const x=rand()*W,y=rand()*H*.58;g.fillStyle='rgba(236,241,235,'+(rand()*.6+.08)+')';g.fillRect(x,y,rand()*1.7+.4,rand()*1.6+.3);}
  const sun=g.createRadialGradient(360,57,2,360,57,118);sun.addColorStop(0,'#fff4c8');sun.addColorStop(.12,'#ffc68d90');sun.addColorStop(1,'transparent');g.fillStyle=sun;g.fillRect(240,0,240,180);
  g.fillStyle='#fff1c5';g.beginPath();g.arc(360,57,11,0,Math.PI*2);g.fill();
  if(site.kind==='gas'){
   for(let i=0;i<28;i++){const y=35+i*8;g.strokeStyle=i%2?light+'33':night+'44';g.lineWidth=8+rand()*6;g.beginPath();g.moveTo(-20,y);g.bezierCurveTo(120,y-35,340,y+55,500,y-12);g.stroke();}
   g.strokeStyle=light+'80';g.lineWidth=3;g.beginPath();g.ellipse(190,100,270,45,-.24,0,Math.PI*2);g.stroke();
  }else{
   for(let layer=0;layer<4;layer++){
    const baseY=H*(.48+layer*.125);g.beginPath();g.moveTo(0,H);g.lineTo(0,baseY);
    for(let x=0;x<=W;x+=8){const y=baseY+Math.sin(x*(.012+layer*.005)+layer*2)* (19-layer*3)+Math.sin(x*.048+layer)*7+(rand()-.5)*(20-layer*3);g.lineTo(x,y);}
    g.lineTo(W,H);g.closePath();g.fillStyle=[haze,rock,night,night][layer];g.fill();
   }
   for(let i=0;i<155;i++){const x=rand()*W,y=H*.70+rand()*H*.30;g.strokeStyle=i%3?light+'35':haze+'90';g.lineWidth=.6+rand()*1.1;g.beginPath();g.moveTo(x,y);g.lineTo(x+5+rand()*14,y-1-rand()*4);g.stroke();}
  }
  if(['ruin','archive','station','dark'].includes(site.kind)){
   g.fillStyle=rock;g.strokeStyle=light+'ad';g.lineWidth=1.3;
   for(let i=0;i<5;i++){const x=70+i*55,y=182-(i%2)*11,h=25+rand()*45;g.fillRect(x,y-h,10,h);g.strokeRect(x,y-h,10,h);g.fillRect(x-5,y-h-6,20,6);}
   g.beginPath();g.moveTo(190,184);g.lineTo(215,95);g.lineTo(240,184);g.closePath();g.stroke();g.fillStyle=light+'70';g.fillRect(212,106,6,72);
  }else if(site.kind==='crystal'||site.kind==='ice'){
   for(let i=0;i<13;i++){const x=30+rand()*390,y=166+rand()*55,h=13+rand()*47;g.fillStyle=light+'72';g.strokeStyle=light+'cc';g.beginPath();g.moveTo(x-7,y);g.lineTo(x-1,y-h);g.lineTo(x+8,y-h*.35);g.lineTo(x+13,y);g.closePath();g.fill();g.stroke();}
  }else if(site.kind==='lava'){
   g.strokeStyle='#ffc174';g.lineWidth=3;g.beginPath();g.moveTo(100,182);g.lineTo(180,194);g.lineTo(161,218);g.lineTo(260,241);g.lineTo(290,H);g.stroke();
  }else if(site.kind==='ocean'){
   g.strokeStyle='#9be3da80';for(let i=0;i<9;i++){g.beginPath();g.ellipse(224,177+i*5,28+i*12,3+i*.8,0,0,Math.PI*2);g.stroke();}
  }
  g.save();g.translate(W*.5,H*.82);g.fillStyle='#172534';g.strokeStyle='#dce5df';g.lineWidth=1.4;
  g.beginPath();g.moveTo(0,-13);g.lineTo(10,12);g.lineTo(4,9);g.lineTo(0,14);g.lineTo(-4,9);g.lineTo(-10,12);g.closePath();g.fill();g.stroke();g.restore();
  base=off;cachedId=site.id;
 }
 return function(s,elapsed){
  if(!s)return;
  if(cachedId!==s.site.id)create(s.site);
  c.drawImage(base,0,0);
  const x=W*.45,y=H*.51,phase=elapsed*3,progress=s.method?1-s.remaining/s.duration:0;
  c.strokeStyle='#bdf8dfc0';c.lineWidth=1;c.setLineDash([5,5]);c.beginPath();c.moveTo(W*.5,H*.8);c.lineTo(x,y);c.stroke();c.setLineDash([]);
  c.strokeStyle='#b5f5d9';c.lineWidth=2;c.beginPath();c.arc(x,y,21+Math.sin(phase)*2,0,Math.PI*2);c.stroke();
  for(let i=0;i<4;i++){c.save();c.translate(x,y);c.rotate(i*Math.PI/2);c.beginPath();c.moveTo(27,0);c.lineTo(37,0);c.stroke();c.restore();}
  if(s.method){c.fillStyle='#b1f5db28';c.beginPath();c.moveTo(W*.5,H*.8);c.lineTo(x-24,y);c.lineTo(x+24,y);c.closePath();c.fill();c.strokeStyle='#c1ffe8';c.lineWidth=4;c.beginPath();c.arc(x,y,27,-Math.PI/2,-Math.PI/2+Math.PI*2*progress);c.stroke();}
  c.fillStyle='#081522d9';c.fillRect(0,0,W,29);c.fillRect(0,H-28,W,28);c.fillStyle='#c6f4df';c.font='bold 12px Segoe UI';c.fillText('OSPREY  /  FIELD OPTICS',10,19);c.fillText('LIVE',W-42,19);c.fillText(Umbra.FIELD_DATA[s.site.id].signal,10,H-10);c.fillText('◉ LOCK',W-58,H-10);
 };
};