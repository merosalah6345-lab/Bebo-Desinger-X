import {Lab} from './dist/engine.js';
import {parts as D} from './dist/parts.js';
import {piece,project,gallery,titles} from './dist/projects.js';
import firmware from './dist/firmware.js';
import assert from 'node:assert/strict';
const pins={'arduino-uno':'GND.1 GND.2 GND.3 5V 3.3V A0 A1 A2 A3 A4 A5 0 1 2 3 4 5 6 7 8 9 10 11 12 13','arduino-nano':'GND.1 GND.2 5V 3.3V 2 3','servo':'GND V+ PWM','hc-sr04':'GND VCC TRIG ECHO','led':'A C','resistor':'1 2','buzzer':'1 2','potentiometer':'GND SIG VCC','slide-potentiometer':'GND SIG VCC','slide-switch':'1 2 3','lcd1602':'VCC GND SDA SCL','pushbutton':'1.l 2.l 1.r 2.r','photoresistor-sensor':'VCC GND AO DO','stepper-motor':'A- A+ B+ B-'};
for(let d of Object.values(D))if(d.tag)d.pins=(pins[d.tag]||'').split(' ').map(name=>({name}));
assert.equal(gallery.length,124);assert.equal(new Set(gallery.map(b=>b.title)).size,124);assert.equal(Object.keys(D).length,1100);
for(let d of Object.values(D))if(d.cat!==1){let x=new Lab({pieces:[piece(d.id,0,0,1)],wires:[]});x.tick(.003);assert([...x.values.values()].every(Number.isFinite),d.id)}
for(const {id,p} of gallery.concat(Object.keys(titles).slice(1).map(k=>({id:k,p:project(k)})))){
 const endpoints=new Set(p.pieces.flatMap(t=>D[t.k].pins.map(n=>t.id+':'+n.name)));
 for(let w of p.wires)assert(endpoints.has(w.a)&&endpoints.has(w.b),id+JSON.stringify(w));
 let has=p.pieces.find(t=>D[t.k].avr);if(has){assert(firmware[id]);assert(firmware[id].source===p.code&&has.k===firmware[id].board)}
 let log='',x=new Lab(p,firmware[id]?.hex,s=>log+=s);for(let i=0;i<17;i++)x.tick(.006);
 if(x.issues.length)console.log(id,p.title,x.issues);
 assert([...x.values.values()].every(Number.isFinite));
 if(id==='lab1'){
 assert(x.state[6].link);
 for(let c of 'FACD'){assert(x.m.uart.writeByte(c.charCodeAt(0)));x.tick(.005)}
 console.log('Robot',x.state[7].devices,x.read[3],log);
 assert(x.state[7].devices.every(Boolean)&&x.state[3].speed>0);
 x.m.uart.writeByte(83);x.tick(.005);assert(!x.state[3].speed);
 }
}
console.log('All checked')
import {classify} from './dist/speech.js';
for(const [text,code] of Object.entries({'اتحرك قدام':'F','ارجع ورا':'B','توقف':'S','وقف':'S','لف شمال':'L','لف يمين':'R','شغل المروحة ونور الصالة':'CA','شغل نور الصالة و نور المكتب واطفي المروحة':'ADc','بلاش تشغل المروحة':'neg','حالة البيت':'status','قولي درجة الحرارة':'other','شغل نور المكتب':'D','اطفي نور المكتب':'d','شغل المروحة':'C','اطفي المروحة':'c','اطفي نور الصالة':'a','شغل نور الصالة':'A'}))assert.equal(classify(text),code,text);
console.log("Language cases passed");
import {lesson} from './dist/lessons.js';
for(let d of Object.values(D)){let l=lesson(d);assert(l.purpose&&l.test&&l.ref&&l.wires.length>=2&&l.wires.every(t=>t.length===3&&t.every(Boolean)),d.id)}
console.log('Lessons',Object.keys(D).length);
let sources=gallery.filter(t=>t.p.source);
assert.equal(sources.length,24);
const hw=sources[0];let loghw='',physicalBot=new Lab(hw.p,firmware[hw.id].hex,s=>loghw+=s);
const tick=(n)=>{while(n--)physicalBot.tick(.005)};
tick(10);
assert(loghw.includes('NABD-USB-1'));
const pulse=c=>{assert(physicalBot.m.uart.writeByte(c.charCodeAt(0)));tick(3)};
for(let [c,a,b] of [['F',1,1],['B',-1,-1],['R',1,-1],['L',-1,1]]){
 pulse(c);assert.equal(Math.sign(physicalBot.state[3].speed),a);assert.equal(Math.sign(physicalBot.state[4].speed),b);tick(62);assert.equal(physicalBot.state[3].speed,0);assert.equal(physicalBot.state[4].speed,0)
}
pulse('F');pulse('S');assert(!physicalBot.state[3].speed);
for(let [i,c] of [...'ACD'].entries()){
 pulse(c);assert(physicalBot.state[9+2*i].on);pulse(c.toLowerCase());assert(!physicalBot.state[9+2*i].on)
}
console.log('Serial and motor interlock checked');
