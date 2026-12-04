'use strict';
Umbra.makeRenderer=function(canvas){
 const ctx=canvas.getContext('2d'),W=1000,H=690;
 let seed=7141;const rand=()=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296;};
 const back=document.createElement('canvas');back.width=W;back.height=H;const b=back.getContext('2d');
 b.fillStyle='#070d19';b.fillRect(0,0,W,H);
 for(const [x,y,r,c] of [[140,340,320,'rgba(159,66,40,0.22)'],[690,190,450,'rgba(59,87,132,0.20)'],[920,580,280,'rgba(42,116,111,0.15)'],[480,630,300,'rgba(105,67,122,0.16)']]){const g=b.createRadialGradient(x,y,0,x,y,r);g.addColorStop(0,c);g.addColorStop(1,'transparent');b.fillStyle=g;b.fillRect(0,0,W,H);}
 for(let i=0;i<1200;i++){const x=rand()*W,y=rand()*H,r=rand()<.025?1.45:rand()*.8+.2;b.fillStyle='rgba(216,228,241,'+(rand()*.6+.10)+')';b.beginPath();b.arc(x,y,r,0,Math.PI*2);b.fill();}
 b.strokeStyle='#809bb014';b.lineWidth=1;
 for(let x=20;x<W;x+=50){b.beginPath();b.moveTo(x,0);b.lineTo(x,H);b.stroke();}
 for(let y=20;y<H;y+=50){b.beginPath();b.moveTo(0,y);b.lineTo(W,y);b.stroke();}
 b.strokeStyle='#b28d6530';for(let r=180;r<1000;r+=145){b.beginPath();b.ellipse(150,340,r,r*.84,0,0,Math.PI*2);b.stroke();}
 const textures=new Map();
 function planet(p){
  const n=180,tx=document.createElement('canvas');tx.width=tx.height=n;const t=tx.getContext('2d'),r=85,c=90;
  const grd=t.createRadialGradient(52,53,1,104,105,120);grd.addColorStop(0,p.color);grd.addColorStop(.54,p.color);grd.addColorStop(1,'#142032');
  t.save();t.beginPath();t.arc(c,c,r,0,Math.PI*2);t.clip();t.fillStyle=grd;t.fillRect(0,0,n,n);
  if(p.kind==='gas'){for(let i=0;i<34;i++){let y=rand()*n;t.strokeStyle=i%3?'rgba(46,34,47,.20)':'rgba(255,231,179,.28)';t.lineWidth=rand()*7+2;t.beginPath();t.moveTo(-10,y);t.bezierCurveTo(55,y-8,110,y+12,190,y-2);t.stroke();}}
  else{for(let i=0;i<130;i++){let x=rand()*n,y=rand()*n,sz=rand()*22+2;t.fillStyle=i%3?'rgba(16,39,61,.14)':'rgba(245,234,204,.23)';t.beginPath();t.ellipse(x,y,sz,sz*.48,rand()*6,0,7);t.fill();}if(p.kind==='lava'){for(let i=0;i<26;i++){let x=rand()*180,y=rand()*180;t.strokeStyle='#ffbc71aa';t.lineWidth=1.2;t.beginPath();t.moveTo(x,y);t.lineTo(x+10,y+5);t.lineTo(x+15,y-3);t.lineTo(x+27,y+11);t.stroke();}}}
  const dx=p.x-Umbra.STAR.x,dy=p.y-Umbra.STAR.y,d=Math.hypot(dx,dy),shade=t.createLinearGradient(c-dx/d*r,c-dy/d*r,c+dx/d*r,c+dy/d*r);shade.addColorStop(0,'rgba(255,230,183,.23)');shade.addColorStop(.38,'rgba(4,12,27,.04)');shade.addColorStop(1,'rgba(3,7,18,.93)');t.fillStyle=shade;t.fillRect(0,0,n,n);t.restore();textures.set(p.id,tx);
 }
 for(const p of Umbra.SITES)if(!['gate','station','archive','ruin'].includes(p.kind))planet(p);
 function label(text,x,y,color='#dbe5df',font='bold 15px Segoe UI'){ctx.font=font;ctx.fillStyle=color;ctx.shadowColor='#070d19';ctx.shadowBlur=5;ctx.fillText(text,x,y);ctx.shadowBlur=0;}
 function circle(x,y,r,color,width=1){ctx.strokeStyle=color;ctx.lineWidth=width;ctx.beginPath();ctx.arc(x,y,r,0,Math.PI*2);ctx.stroke();}
 function diamond(x,y,r,color){ctx.strokeStyle=color;ctx.lineWidth=2;ctx.beginPath();ctx.moveTo(x,y-r);ctx.lineTo(x+r,y);ctx.lineTo(x,y+r);ctx.lineTo(x-r,y);ctx.closePath();ctx.stroke();}
 function render(f){
 ctx.clearRect(0,0,W,H);ctx.drawImage(back,0,0);
 const s=Umbra.STAR,p=f.ship;
 for(const site of Umbra.SITES){
  if(!textures.has(site.id))continue;
  const dx=site.x-s.x,dy=site.y-s.y,d=Math.hypot(dx,dy),ux=dx/d,uy=dy/d,nx=-uy,ny=ux,L=300,r=site.r*.86,far=r+L*.09;
  const g=ctx.createLinearGradient(site.x,site.y,site.x+ux*L,site.y+uy*L);g.addColorStop(0,'#132b3eae');g.addColorStop(1,'#27596725');ctx.fillStyle=g;ctx.beginPath();ctx.moveTo(site.x+nx*r,site.y+ny*r);ctx.lineTo(site.x+ux*L+nx*far,site.y+uy*L+ny*far);ctx.lineTo(site.x+ux*L-nx*far,site.y+uy*L-ny*far);ctx.lineTo(site.x-nx*r,site.y-ny*r);ctx.closePath();ctx.fill();ctx.strokeStyle='#78d8cb42';ctx.setLineDash([4,6]);ctx.stroke();ctx.setLineDash([]);
 }
 if(f.wave){circle(s.x,s.y,f.wave.radius,'#f4ad7555',14);circle(s.x,s.y,f.wave.radius,'#ffd398',2);}
 const corona=ctx.createRadialGradient(s.x,s.y,s.r*.4,s.x,s.y,180);corona.addColorStop(0,'#ffdf9b');corona.addColorStop(.30,'#ffb56eaa');corona.addColorStop(.62,'#ca5e302c');corona.addColorStop(1,'transparent');ctx.fillStyle=corona;ctx.fillRect(s.x-180,s.y-180,360,360);
 ctx.save();ctx.beginPath();ctx.arc(s.x,s.y,s.r,0,7);ctx.clip();const sun=ctx.createRadialGradient(s.x-25,s.y-20,2,s.x,s.y,s.r);sun.addColorStop(0,'#fff9d8');sun.addColorStop(.6,'#ffd28b');sun.addColorStop(1,'#d97039');ctx.fillStyle=sun;ctx.fillRect(s.x-80,s.y-80,160,160);
 for(let i=0;i<35;i++){const a=i*2.399+f.elapsed*.025,rr=13+(i*29)%73;ctx.strokeStyle=i%2?'#e9864c45':'#fff7c92b';ctx.lineWidth=4+(i%5);ctx.beginPath();ctx.arc(s.x+Math.cos(a)*rr,s.y+Math.sin(a)*rr,9+i%13,a,a+2);ctx.stroke();}ctx.restore();circle(s.x,s.y,s.r+2,'#ffd5a3',2);label('HELIOS',s.x-32,s.y+s.r+26,'#ffc994','bold 17px Segoe UI');label('UNSTABLE STAR',s.x-46,s.y+s.r+43,'#d3a08b','11px Segoe UI');
 if(f.unlocked.has('relay')){const a=Umbra.SITES.find(p=>p.id==='silt'),z=Umbra.SITES.find(p=>p.id==='opal');ctx.strokeStyle='#bea4efaa';ctx.lineWidth=2;ctx.setLineDash([6,8]);ctx.beginPath();ctx.moveTo(a.x,a.y);ctx.quadraticCurveTo(400,470,z.x,z.y);ctx.stroke();ctx.setLineDash([]);label('RELAY LINK',450,460,'#c7b8f3','bold 13px Segoe UI');}
 const selected=Umbra.SITES.find(x=>x.id===f.target);
 if(f.auto){ctx.strokeStyle='#b6f0d7a0';ctx.lineWidth=2;ctx.setLineDash([7,7]);ctx.beginPath();ctx.moveTo(p.x,p.y);ctx.quadraticCurveTo(p.x+p.vx*.65,p.y+p.vy*.65,f.auto.x,f.auto.y);ctx.stroke();ctx.setLineDash([]);diamond(f.auto.x,f.auto.y,7,'#b1f1d3');}
 for(const site of Umbra.SITES){
  if(site.locked&&!f.unlocked.has('heart')){diamond(site.x,site.y,10,'#8b8b9b');label('UNKNOWN SIGNAL',site.x-58,site.y-19,'#9c96ac','bold 12px Segoe UI');continue;}
  if(textures.has(site.id)){
   if(site.kind==='gas'){ctx.save();ctx.translate(site.x,site.y);ctx.rotate(-.37);ctx.strokeStyle='#e6c59b88';ctx.lineWidth=8;ctx.beginPath();ctx.ellipse(0,0,site.r*1.55,site.r*.35,0,0,7);ctx.stroke();ctx.restore();}
   ctx.drawImage(textures.get(site.id),site.x-site.r,site.y-site.r,site.r*2,site.r*2);
   circle(site.x,site.y,site.r+2,site.color+'99',2);
  }else{ctx.save();ctx.translate(site.x,site.y);const r=site.r;ctx.strokeStyle=site.color;ctx.fillStyle='#132c37';ctx.lineWidth=2;
   if(site.kind==='gate'){ctx.beginPath();ctx.arc(0,0,r,0,7);ctx.fill();ctx.stroke();ctx.rotate(f.elapsed*.4);for(let i=0;i<6;i++){ctx.rotate(Math.PI/3);ctx.fillStyle='#b3e6d3';ctx.fillRect(-3,r-9,6,12);}circle(0,0,r*.66,'#90e5d3',2);}
   else{ctx.rotate(Math.PI/4);ctx.fillRect(-r*.65,-r*.65,r*1.3,r*1.3);ctx.strokeRect(-r*.65,-r*.65,r*1.3,r*1.3);ctx.fillStyle=site.color;ctx.fillRect(-5,-5,10,10);}
   ctx.restore();
  }
  if(site===selected){circle(site.x,site.y,site.r+9,'#f0d3a4',2);circle(site.x,site.y,site.r+15,'#f0d3a44f',1);}
  const found=f.found.has(site.id),text=(found?'✓ ':'')+site.name.toUpperCase();ctx.font='bold 15px Segoe UI';const tw=ctx.measureText(text).width;label(text,Math.max(5,Math.min(W-tw-8,site.x-tw/2)),site.y+site.r+20,found?'#a7ead2':'#ede8d5');
  if(site.id==='haven')label('EXTRACTION',site.x-38,site.y+site.r+35,'#84d9c7','11px Segoe UI');
 }
 if(f.scan>0){circle(p.x,p.y,(1.6-f.scan)*83+12,'#a5ffdf',2);circle(p.x,p.y,(1.6-f.scan)*55+8,'#a5ffdf70',5);}
 const shelter=Umbra.shadowAt(p.x,p.y);circle(p.x,p.y,25,shelter?'#82ebd3':'#c5dfeb55',1);
 ctx.save();ctx.translate(p.x,p.y);ctx.rotate(p.angle);if(f.thrust>.05){const len=18+f.thrust*29+Math.sin(f.elapsed*24)*4;const flame=ctx.createLinearGradient(-9,0,-len,0);flame.addColorStop(0,'#e9fff5');flame.addColorStop(.3,'#79e2d6');flame.addColorStop(1,'transparent');ctx.fillStyle=flame;ctx.beginPath();ctx.moveTo(-8,-5);ctx.lineTo(-len,0);ctx.lineTo(-8,5);ctx.fill();}
 ctx.fillStyle='#f8ebca';ctx.strokeStyle='#263847';ctx.lineWidth=1.6;ctx.beginPath();ctx.moveTo(18,0);ctx.lineTo(-10,-12);ctx.lineTo(-5,-4);ctx.lineTo(-13,-3);ctx.lineTo(-13,3);ctx.lineTo(-5,4);ctx.lineTo(-10,12);ctx.closePath();ctx.fill();ctx.stroke();ctx.fillStyle='#408b9d';ctx.fillRect(1,-2,7,4);ctx.restore();
 label('OSPREY',p.x+20,p.y-17,'#c5f5e3','bold 13px Segoe UI');if(shelter)label('IN SHADOW',p.x+20,p.y-3,'#89dec6','11px Segoe UI');
 if(f.wave)label('STELLAR FLARE IN TRANSIT',24,95,'#ffd1a0','bold 16px Segoe UI');
 if(f.discovery){
  const site=f.discovery.site,x=24,y=116,w=310,h=99;
  ctx.fillStyle='#102631ef';ctx.fillRect(x,y,w,h);ctx.strokeStyle='#79c9b8';ctx.lineWidth=1;ctx.strokeRect(x,y,w,h);
  ctx.fillStyle='#79c9b8';ctx.fillRect(x,y,4,h);
  if(textures.has(site.id))ctx.drawImage(textures.get(site.id),x+13,y+13,70,70);
  else{diamond(x+48,y+48,28,site.color);diamond(x+48,y+48,16,site.color);circle(x+48,y+48,8,'#d9fff0',2);}
  label('SURVEY ACQUIRED',x+94,y+20,'#8bdbca','bold 12px Segoe UI');
  label(site.name,x+94,y+43,'#f8e3b7','bold 21px Segoe UI');
  label(f.discovery.reward||site.reward,x+94,y+64,'#d8eee7','bold 12px Segoe UI');
  label('+'+(f.discovery.value??site.value)+' SCIENCE',x+94,y+83,'#a9dfcf','bold 12px Segoe UI');
 }
 }
 return render;
};