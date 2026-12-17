// Only a user-confirmed command is forwarded. Require the matching firmware banner.
let port,reader,active=false,opening=false,seq=0,pending=false;
const el=id=>document.getElementById(id);
const note=t=>{if(el('usbinfo'))el('usbinfo').textContent=t};
const wait=ms=>new Promise(r=>setTimeout(r,ms));
async function write(ch){
 if(!port?.writable||port.writable.locked)return false;
 const w=port.writable.getWriter();
 try{await w.write(new TextEncoder().encode(ch));return true}finally{w.releaseLock()}
}
export async function unplug(){
 seq++;let p=port,r=reader,was=active;
 active=false;opening=false;pending=false;
 if(el('usbbtn'))el('usbbtn').textContent='USB';
 if(el('usbstop'))el('usbstop').hidden=true;
 document.querySelectorAll('.sendUSB').forEach(t=>t.remove());
 try{if(was)await write('S')}catch{}
 if(p===port){port=null;reader=null}
 try{await r?.cancel()}catch{}
 try{r?.releaseLock()}catch{}
 try{await p?.close()}catch{}
 note('')
}
export async function plug(){
 if(port||opening){await unplug();return}
 if(!window.isSecureContext||!navigator.serial){note('استخدم Chrome على الكمبيوتر من رابط HTTPS، أو Arduino IDE مع Serial Monitor بسرعة 9600.');return}
 if(!confirm('هل رفعت كود NabdUSB على Uno ورفعت العجل وجهّزت مفتاح الفصل؟ اختار منفذ اللوحة دي فقط. فتح المنفذ قد يعيد تشغيلها.'))return;
 let id=++seq;
 try{
 opening=true;note('اختار منفذ Uno من نافذة المتصفح…');
 const p=await navigator.serial.requestPort();
 if(id!==seq)return;
 await p.open({baudRate:9600});
 if(id!==seq){await p.close();return}
 port=p;reader=p.readable.getReader();let r=reader;
 note('في انتظار توقيع البرنامج. لو احتجت اضغط زر Reset على Uno.');
 let timeout=setTimeout(()=>{if(!active&&seq===id)unplug().then(()=>note('لم يظهر تعريف NabdUSB. راجع الكود واقفل أي مراقب تسلسلي آخر.'))},8000);
 let buf='',decode=new TextDecoder();
 while(seq===id){
 let {value,done}=await r.read();if(done||id!==seq)break;
 buf+=decode.decode(value,{stream:true});let lines=buf.split('\n');buf=lines.pop().slice(-80);
 for(let line of lines){
 let s=line.trim();
 if(s==='NABD-USB-1'){
 active=true;opening=false;clearTimeout(timeout);el('usbbtn').textContent='فصل USB';el('usbstop').hidden=false;
 note('Uno متصل · التنفيذ الفعلي يتطلب تأكيد كل أمر')
 }else if(active&&/^[FBLRSACDacd]$/.test(s))note('اللوحة استلمت '+s+' · ده تأكيد استلام فقط')
 }
 }
 clearTimeout(timeout);
 if(seq===id){await unplug();note('انقطع اتصال USB. افصل تغذية المحركات عند الحاجة.')}
 }catch{if(id===seq){await unplug();note('تعذر الاتصال. راجع المنفذ وإذن المتصفح، واقفل Serial Monitor قبل المحاولة.')}}
}
export async function stopUSB(){
 if(!active)return;
 try{if(!await write('S'))throw Error()}catch{note('تعذّر إرسال التوقف. استخدم مفتاح الفصل.')}
}
export function offerUSB(code){
 if(!active||!(/^[FBLRS]$|^[ACDacd]{1,3}$/.test(code)))return;
 const b=document.createElement('button'),id=seq,feed=el('messages');
 b.className='approve sendUSB';b.textContent='تأكيد إرسال '+code+' إلى اللوحة الحقيقية عبر USB'+(/^[FBLR]$/.test(code)?' · حركة 300ms':'');
 let expiry=Date.now()+15000;setTimeout(()=>b.remove(),15000);
 b.onclick=async()=>{
 if(!active||id!==seq||pending||Date.now()>expiry)return;
 pending=true;b.remove();
 try{if(!await write(code))throw Error();await wait(550)}catch{note('تعذّر إرسال أمر USB. راجع اللوحة.')}finally{pending=false}
 };
 feed.append(b);feed.scrollTop=feed.scrollHeight
}
