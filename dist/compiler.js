import {createAvrGcc} from './gcc/index.js';
let loader;
async function load(){
 const r=await fetch('./gcc/resources.bin');
 if(!r.ok)throw Error('Compiler data unavailable');
 const bytes=await new Response(r.body.pipeThrough(new DecompressionStream('gzip'))).arrayBuffer();
 const data=new DataView(bytes),map=new Map();
 for(let i=0;i<bytes.byteLength;){
  const n=data.getUint32(i,true),l=data.getUint32(i+4,true); i+=8;
  const name=new TextDecoder().decode(new Uint8Array(bytes,i,n)); i+=n;
  map.set(name,new Uint8Array(bytes,i,l));i+=l;
 }
 return createAvrGcc({read:p=>map.get(p)});
}
self.onmessage=async ({data:{source,board}})=>{
 try{
 const gcc=await (loader??=load());
 const {ok,hex,log}=await gcc.buildSketch({files:{'project.ino':source},board:'arduino-'+board});
 self.postMessage({ok,hex,log});
 }catch(e){self.postMessage({ok:false,log:String(e)})}
};
