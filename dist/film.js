// Original illustrated micro-lessons. Generate the VP8 frames locally.
export async function playFilm(host,d,lesson){
 const c=document.createElement('canvas'),ctx=c.getContext('2d');
 c.width=960;c.height=540;host.replaceChildren(c);
 const caption=document.createElement('p');host.append(caption);
 const scenes=[['START','VOLT LAB',lesson.purpose],...lesson.wires,['CHECK','TEST',lesson.test]];
 function render(n,t){
 let [a,b,note]=scenes[n],active=n>0&&n<scenes.length-1;
 const ink='#102647',mint='#12af91',blue='#285be5',soft='#e4edff';
 function rect(x,y,w,h,r,color){ctx.fillStyle=color;ctx.beginPath();ctx.roundRect(x,y,w,h,r);ctx.fill()}
 function label(s,x,y,size,color='#fff',mw=900,dir='rtl',align='center'){ctx.fillStyle=color;ctx.direction=dir;ctx.font='bold '+size+'px Lab,Arial,sans-serif';ctx.textAlign=align;ctx.textBaseline='middle';ctx.fillText(s,x,y,mw)}
 rect(0,0,960,540,0,'#0d203e');
 for(let x=16;x<960;x+=26)for(let y=12;y<536;y+=26)rect(x,y,2,2,1,'#23385a');
 label('VOLT  /  LAB',118,48,24,'#6bf4da',198,'ltr');label((n+1)+' / '+scenes.length,866,48,24,'#cce3ff',146,'ltr');
 label(d.name,480,62,33,'white',495,'ltr');label(d.ar,480,106,23,'#cce3ff',650);
 rect(43,145,874,189,26,'#f5f9ff');
 if(active){
 rect(75,191,268,96,16,blue);rect(617,191,268,96,16,ink);
 label(a,204,239,29,'white',232,'ltr');label(b,755,239,27,'white',229,'ltr');
 rect(339,233,282,12,5,soft);rect(339,233,282*t,12,5,mint);
 for(let x of [339,621]){rect(x-14,225,28,28,14,ink);rect(x-7,232,14,14,7,'#5bf9d2')}
 }else{
 label(n?'اختبر التوصيل':'وظيفة المكوّن',480,196,29,blue);
 label(n?'✓   '+d.name:d.group||d.ar,480,256,40,ink,772,n?'ltr':'rtl');
 }
 let lines=[''];ctx.font='bold 28px Lab,Arial,sans-serif';for(let word of note.split(' ')){let v=(lines.at(-1)+' '+word).trim();if(ctx.measureText(v).width>824)lines.push(word);else lines[lines.length-1]=v}
 lines.forEach((l,i)=>label(l,480,419+(i-(lines.length-1)/2)*41,28,'#f6fbff',870));
 const w=876/scenes.length;scenes.forEach((_,i)=>rect(42+w*i,500,w-9,7,3,i<=n?'#46e7be':'#486080'))
 }
 await document.fonts.ready;
 if(!c.isConnected)return;
 render(0,1);caption.textContent='جاري تجهيز الفيديو على جهازك…';
 try{
 if(!document.createElement('video').canPlayType('video/webm; codecs="vp8"')||!c.toDataURL('image/webp').startsWith('data:image/webp'))throw Error();
 let writer=new WebMWriter({quality:.89,frameDuration:125});
 for(let n=0;n<scenes.length;n++){
 if(!c.isConnected)return;
 if(n&&n<scenes.length-1)for(let j=0;j<8;j++){render(n,j/8);writer.addFrame(c)}
 render(n,1);writer.addFrame(c,undefined,(n===0||n===scenes.length-1)?5000:4100);
 await new Promise(r=>setTimeout(r,0))
 }
 const blob=await writer.complete();if(!c.isConnected)return;
 let url=URL.createObjectURL(blob);
 let v=document.createElement('video');v.controls=true;v.playsInline=true;v.autoplay=true;v.muted=true;v.setAttribute('aria-label','توصيل '+d.name);
 const a=document.createElement('a');a.href=url;a.download='VoltLab-'+d.id+'.webm';a.textContent='تنزيل فيديو التوصيل ↓';
 v.onerror=()=>{if(host.isConnected)fallback()};
 v.src=url;host.replaceChildren(v,a);
 const observer=new MutationObserver(()=>{if(!v.isConnected||!host.closest('dialog')?.open){v.pause();URL.revokeObjectURL(url);observer.disconnect()}});
 observer.observe(document.querySelector('dialog'),{attributes:true,childList:true,subtree:true,attributeFilter:['open']})
 }catch{fallback()}
 function fallback(){
 let n=0;const next=document.createElement('button');next.textContent='المشهد التالي';host.replaceChildren(c,next);render(0,1);
 next.onclick=()=>render(n=(n+1)%scenes.length,1);
 let timer=setInterval(()=>{if(!c.isConnected||!host.closest('dialog')?.open)return clearInterval(timer);next.click()},5000)
 }
}
