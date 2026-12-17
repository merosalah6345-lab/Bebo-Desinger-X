import {Lab} from './dist/engine.js';import {parts as D} from './dist/parts.js';import {project,piece} from './dist/projects.js';import firmware from './dist/firmware.js';import assert from 'node:assert/strict';
for(let d of Object.values(D))if(d.tag)d.pins='GND 5V 3.3V 1 2 GND.1 GND.2 GND.3 TRIG ECHO PWM V+ A C AO VCC OUT A- A+ B- B+ 1.l 2.l'.split(' ').map(name=>({name}));
function sim(k,change=()=>{}){let p=project(k);change(p);let lab=new Lab(p,firmware[k]?.hex);for(let i=0;i<6;i++)lab.tick(.01);return lab}
for(let i of [-1,0,4,5,6,7,8,9,10]){let x=sim('car',p=>{if(i!==-1)p.wires.splice(i,1)}); console.log(i,x.read[3],x.read[4],x.read[5],x.issues)}
let dc=sim('dc');assert(Math.abs(dc.state[3].out.i-.01515)<.00001);
assert(sim('blink').state[3].on);assert(!sim('blink',p=>p.wires.pop()).state[3].on);
assert(sim('step').state[3].angle<0);
assert(sim('sonar').state[3].angle>0);
assert(sim('car').state[3].speed>.75);
assert(!sim('car',p=>p.wires.splice(7,1)).state[3].speed);
assert(sim('car',p=>{p.wires[7].b='3:-';p.wires[8].b='3:+'}).state[3].speed<0);
assert(sim('dc',p=>p.wires.push({a:'1:+',b:'1:-'})).issues.length>0);
assert(sim('ldr',p=>p.pieces[3].v=10).state[3].on);
assert(sim('button',p=>p.pieces[3].on=true).state[3].on);
for(let d of Object.values(D))if(d.cat!==1)new Lab({pieces:[piece(d.id,0,0,1)],wires:[]},null).tick(.01);
let screen=sim('lcd');screen.tick(.05);console.log(screen.state[2].text);assert(screen.state[2].text.startsWith("Hello, VoltLab!"));
