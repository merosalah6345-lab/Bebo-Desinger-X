import {gallery} from './dist/projects.js';import {parts} from './dist/parts.js';
import {createAvrGcc} from './dist/gcc/index.js';
import {codes} from './dist/demos.js';
import fs from 'node:fs';
import zlib from 'node:zlib';
const data=zlib.gunzipSync(fs.readFileSync('dist/gcc/resources.bin')),map=new Map;
for(let i=0;i<data.length;){let n=data.readUInt32LE(i),l=data.readUInt32LE(i+4);i+=8;let name=data.toString('utf8',i,i+n);i+=n;map.set(name,data.subarray(i,i+l));i+=l}
const gcc=await createAvrGcc({read:p=>map.get(p)});
let firmware={};
for(let b of gallery)if(b.p.pieces.some(p=>parts[p.k].avr))codes[b.id]=b.p.code;
for(const [k,source] of Object.entries(codes)){
 let board=k==='step'||gallery.find(b=>b.id===k)?.p.pieces[0].k==='nano'?'nano':'uno',r=await gcc.buildSketch({files:{'project.ino':source},board:'arduino-'+board});
 console.log(k,r.ok,r.log.slice(0,500));if(!r.ok) process.exit(1);
 firmware[k]={board,source,hex:r.hex};
}
fs.writeFileSync('dist/firmware.js','export default '+JSON.stringify(firmware));
