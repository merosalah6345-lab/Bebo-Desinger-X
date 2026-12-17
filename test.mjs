import {Lab} from './dist/engine.js';
import {parts} from './dist/parts.js';
import {project,titles} from './dist/projects.js';
import firmware from './dist/firmware.js';
for(let d of Object.values(parts))if(d.tag)d.pins='5V GND VCC 1 2 GND.1 3.3V GND.2 GND.3 TRIG ECHO PWM V+ A C AO VCC OUT A- A+ B- B+ 1.l 2.l'.split(' ').map(name=>({name}));
for(let k of Object.keys(titles)){
let p=project(k),ser='',lab=new Lab(p,firmware[k]?.hex,c=>ser+=c);
for(let i=0;i<18;i++)lab.tick(.01);
console.log(k,lab.read,lab.issues,ser.slice(0,32),lab.state[2]?.steps);
}
