const assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm'),path=require('node:path');
global.window=global;
for(const name of ['universe','survey','flight'])vm.runInThisContext(fs.readFileSync(path.join(__dirname,'../game/src',name+'.js'),'utf8'));
const U=Umbra,empty=new Set();
function advance(f,seconds){for(let i=0;i<seconds*60;i++)U.stepFlight(f,1/60,empty);}
function travel(f,id){assert(U.select(f,id),id+' selectable');for(let i=0;i<1800&&f.auto&&f.mode==='flight';i++)U.stepFlight(f,1/60,empty);assert.equal(f.mode,'flight',id+' survived');assert(U.dist(f.ship,U.SITES.find(s=>s.id===id))<U.SITES.find(s=>s.id===id).r+65,id+' reached');console.log(id,'fuel',f.fuel.toFixed(1),'hull',f.hull.toFixed(1),'time',f.time.toFixed(1));}
function survey(f,id){travel(f,id);assert(U.scanSite(f),id+' scanned');assert(f.found.has(id));advance(f,2);}
let f=U.createFlight();assert(!U.extract(f));assert(!U.scanSite(f));
for(const id of ['frost','silt','anvil'])survey(f,id);travel(f,'haven');assert(U.extract(f));assert.equal(f.mode,'success');console.log('PASS outer route',f.science);
f=U.createFlight();for(const id of ['frost','silt'])survey(f,id);assert(U.canJump(f));assert(U.jumpRelay(f));assert(U.scanSite(f));assert(f.unlocked.has('heart'));advance(f,2);travel(f,'haven');assert(U.extract(f));console.log('PASS relay route',f.science);
f=U.createFlight();const b=U.SITES.find(s=>s.id==='vesper');Object.assign(f.ship,U.approach(b));assert(U.shadowAt(f.ship.x,f.ship.y));f.wave={radius:U.dist(f.ship,U.STAR)-25,hit:false};advance(f,.4);assert.equal(f.hull,100);
f=U.createFlight();Object.assign(f.ship,{x:30,y:120});assert(!U.shadowAt(f.ship.x,f.ship.y));f.wave={radius:U.dist(f.ship,U.STAR)-25,hit:false};advance(f,.4);assert(f.hull<100);
f=U.createFlight();f.time=.01;advance(f,.1);assert.equal(f.mode,'failure');
f=U.createFlight();assert.equal(f.found.size,0);assert.equal(f.fuel,100);console.log('PASS shelter, exposed flare, failure, reset');
f=U.createFlight();survey(f,'frost');assert(U.canField(f));assert(U.openField(f));const before=f.time;
assert(U.beginField(f,'deep'));assert(!U.beginField(f,'remote'));advance(f,6);
assert.equal(f.survey,null);assert(f.sampled.has('frost'));assert.equal(f.science,40);assert.equal(f.fuel,100);assert(f.time<before-5.5);assert(!U.canField(f));
survey(f,'silt');assert(U.openField(f));assert(U.beginField(f,'deep'));advance(f,6);assert.equal(U.relayCost(f),6);const fuel=f.fuel;assert(U.jumpRelay(f));assert.equal(f.fuel,fuel-6);
f=U.createFlight();survey(f,'frost');assert(U.openField(f));assert(U.beginField(f,'remote'));const paid=f.fuel;assert(U.cancelField(f));assert.equal(f.fuel,paid);assert(!f.sampled.has('frost'));
f=U.createFlight();survey(f,'frost');assert(U.openField(f));f.fuel=2;assert(!U.beginField(f,'deep'));assert(!U.beginField(f,'remote'));f.time=.01;advance(f,.1);assert.equal(f.mode,'failure');assert.equal(f.survey,null);
console.log('PASS deep survey, real elapsed time and fuel, relay upgrade, cancellation, duplicate/low-resource guard, collapse during survey');
