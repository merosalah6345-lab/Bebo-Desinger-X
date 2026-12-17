import {parts as D,cats,colors,setupParts} from './parts.js';
import {graphic} from './art.js';
import {icon} from './icons.js';
import {Lab,key} from './engine.js';
import {piece,project,titles,gallery} from './projects.js';
import {face,openRobot,refreshRobot,sendCommand,closeRobot,newSession} from './robot.js';
import firmware from './firmware.js';
const $=s=>document.querySelector(s),$$=s=>Array.from(document.querySelectorAll(s)),el=id=>document.getElementById(id),click=(id,f)=>el(id).onclick=f,clip=(x,a,b)=>Math.min(b,Math.max(a,x)),mobile=()=>innerWidth<=960;
const esc=t=>String(t).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;');
const E=el('canvas'),ins=el('inspect'),dlg=$('dialog'),out=el('output'),ws=el('workspace');
$$('[data-i]').forEach(e=>{e.innerHTML=icon(e.dataset.i);if(e.title)e.setAttribute('aria-label',e.title)});
for(let j of [1,-1])for(let i=0;i<4;i++){
 let x=145+j*(11+i*15),y=122-i*8.5;
 el('leads').innerHTML+=`<path d="M${x} ${y-5}l${j*10} 6v8l${j*10} 6 7 -4 -10 -6v-8l${-j*10} -6Z" fill="#d9e8ff" transform="${j<0?'translate(-7 0)':''}"/>`;
 let q=145+j*(84+i*13),a=65+i*17;
 el('traces').innerHTML+=`<path d="M${145+j*51} ${72+i*10} L${q-j*15} ${a} h${j*24}"/><circle cx="${q+j*9}" cy="${a}" r="3.4" fill="white"/><path d="M${x} ${53+i*3}v-17l${j*22} -13"/><circle cx="${x+j*22}" cy="${23+i*3}" r="3" fill="white"/>`;
}
setupParts();
let P=project(),z=1,tx=0,ty=0,cat=0,list=false,tool='pointer',color=colors[3],sel=null,wi=-1,start=null,via=[],hover,drag=null,lab=null,serial='',tab='',past=[],future=[],generation=0,toastId,car,worker,osc,audio;
const data=()=>JSON.stringify(P),model=(d,p)=>`<div class="model" style="width:${d.w}px;height:${d.h}px;--s:${Math.min(100/d.w,60/d.h,1.4)}">${graphic(d,p)}</div>`;
const named=(id)=>P.pieces.find(p=>p.id==id);
function toast(t){clearTimeout(toastId);el('notice').textContent=t;toastId=setTimeout(()=>el('notice').textContent='',3200)}
function modal(t,b,wide=false){dlg.classList.toggle('wide',wide);$('.dhead h2').textContent=t;el('body').innerHTML=b;if(!dlg.open)dlg.showModal()}
click('close',()=>dlg.close());dlg.onclick=e=>{if(e.target===dlg&&e.offsetX<0)dlg.close()};
function save(){el('wiringGuide').hidden=!P.pieces.length;el('name').textContent=P.title;try{localStorage.setItem('volt-current',data())}catch{toast('تعذر الحفظ المحلي. صدّر المشروع من القائمة')}el('undo').disabled=!past.length;el('redo').disabled=!future.length;el('del').disabled=!sel&&wi<0}
function snapshot(){past.push(data());if(past.length>60)past.shift();future=[]}
function history(back){let a=back?past:future,b=back?future:past;if(!a.length)return;stop();b.push(data());P=JSON.parse(a.pop());clear();draw();save()}
click('undo',()=>history(true));click('redo',()=>history(false));
const catsIcons=['grid','wire','cpu','radar','cog','battery','circuit','light','gauge','toggle'];
let family='',limit=36;
const clean=s=>s.toLowerCase().replace(/[إأآ]/g,'ا').replace(/ة/g,'ه').replace(/[َُِّْ]/g,'').replace(/\s/g,'').replace(/μ/g,'µ');
function library(more=false){
 $('nav').innerHTML=cats.map((n,i)=>`<button class="${i===cat?'active':''}" data-cat="${i}">${icon(catsIcons[i],22)}${n}</button>`).join('');
 $$('[data-cat]').forEach(b=>b.onclick=()=>{family='';limit=36;cat=+b.dataset.cat;el('query').value='';library()});
 const q=clean(el('query').value),base=Object.values(D).filter(d=>!cat||d.cat===cat),groups=[...new Set(base.map(d=>d.group).filter(Boolean))];
 const items=base.filter(d=>(!family||family===d.group)&&clean([d.name,d.ar,d.search||'',d.group||'',d.id,cats[d.cat],d.cat===2?'اردوينو arduino':'',d.cat===4?'motor موتور':'',d.cat===5?'power supply بطاريه':'',d.cat===3?'sensor حساس':''].join(' ')).includes(q));
 el('family').innerHTML=groups.length?'<select aria-label="عائلة المكوّنات" id="families"><option value="">كل الأنواع والقيم</option>'+groups.map(g=>'<option>'+g+'</option>').join('')+'</select>':'';
 if(el('families')){el('families').value=family;el('families').onchange=e=>{family=e.target.value;limit=36;library()}}
 el('ctitle').innerHTML=`${q?'النتائج':cat?cats[cat]:'كل المكوّنات'} <small>${items.length}</small><div class="gap"></div><button id="list" title="قائمة" class="${list?'active':''}">${icon('list',18)}</button><button id="grid" title="شبكة" class="${list?'':'active'}">${icon('grid',17)}</button>`;
 click('list',()=>{list=true;library()});click('grid',()=>{list=false;library()});
 let box=el('items');box.classList.toggle('list',list);const top=more?box.scrollTop:0;
 box.innerHTML=items.slice(0,limit).map(d=>`<div class="tileWrap"><button class="tile" aria-label="${d.name} · ${d.ar}" draggable="true" data-k="${d.id}" title="${d.ar}${d.cat===2?(d.avr?' · يدعم الكود':' · تحكم يدوي'):''}"><em>${icon('plus',15)}</em><div class="thumb" aria-hidden="true">${model(d)}</div><div><b>${d.name}</b><span dir="rtl">${d.ar}</span></div></button><button class="viewClip" data-clip="${d.id}" aria-label="شرح ${d.name}">▶ شرح</button></div>`).join('')||'<p dir="rtl" style="grid-column:1/-1">مفيش نتائج. جرّب اسم تاني أو رقم القطعة.</p>';
 if(items.length>limit){box.insertAdjacentHTML('beforeend','<button id="nextparts">عرض المزيد · '+(items.length-limit)+'</button>');click('nextparts',()=>{limit+=36;library(true)})}
 box.scrollTop=top;
 $$('[data-clip]').forEach(t=>t.onclick=()=>study(t.dataset.clip));
 $$('.tile').forEach(b=>{b.ondragstart=e=>{e.dataTransfer.setData('text/plain',b.dataset.k);e.dataTransfer.effectAllowed='copy'};b.onclick=()=>{if(Date.now()>(b.suppress||0))add(b.dataset.k)};

 b.onpointerdown=e=>{
 if(e.pointerType!=='touch')return;
 const x=e.clientX,y=e.clientY,k=b.dataset.k;
 let ghost,hold=setTimeout(()=>{
 b.suppress=Date.now()+1500;
 ghost=document.createElement('div');ghost.className='ghost';ghost.textContent=D[k].name;
 document.body.appendChild(ghost);document.body.classList.remove('drawer');move(e)
 },280);
 function move(t){
 if(!ghost){if(Math.hypot(t.clientX-x,t.clientY-y)>10)clearTimeout(hold);return}
 ghost.style.left=t.clientX+'px';ghost.style.top=t.clientY+'px';
 }
 function finish(t){
 clearTimeout(hold);window.removeEventListener('pointermove',move);window.removeEventListener('pointerup',finish);window.removeEventListener('pointercancel',finish);
 if(!ghost)return;ghost.remove();b.suppress=Date.now()+500;
 if(t.type==='pointerup'&&E.contains(document.elementFromPoint(t.clientX,t.clientY)))add(k,point(local(t)));
 }
 window.addEventListener('pointermove',move);window.addEventListener('pointerup',finish);window.addEventListener('pointercancel',finish)
 }});
}
el('query').oninput=()=>{cat=0;limit=36;family='';library()};
click('mobile',()=>document.body.classList.add('drawer'));click('collapse',()=>{document.body.classList.remove('drawer');if(!mobile()){document.body.classList.add('closed');fit()}});click('show',()=>{document.body.classList.remove('closed');fit()});
function bounds(){return [E.clientWidth,E.clientHeight]}
function local(e){let r=E.getBoundingClientRect();return [e.clientX-r.left,e.clientY-r.top]}
const point=([x,y])=>[(x-tx)/z,(y-ty)/z];
function transform(){el('world').style.transform=`translate(${tx}px,${ty}px) scale(${z})`;E.style.backgroundSize=(22*z)+'px '+(22*z)+'px';E.style.backgroundPosition=tx+'px '+ty+'px';el('scale').textContent=Math.round(z*100)+'%'}
function zoom(s,pos=bounds().map(x=>x/2)){let [a,b]=point(pos);z=clip(s,.12,4);tx=pos[0]-a*z;ty=pos[1]-b*z;transform()}
function fit(){
 if(!P.pieces.length){z=1;tx=ty=0;transform();return}
 let [w,h]=bounds(),x=Infinity,y=Infinity,a=-Infinity,b=-Infinity;
 for(let p of P.pieces){let d=D[p.k],m=p.r%180?(d.h-d.w)/2:0;x=Math.min(x,p.x-m);y=Math.min(y,p.y+m);a=Math.max(a,p.x+d.w+m);b=Math.max(b,p.y+d.h-m+62)}
 for(let wire of P.wires)for(let [u,v] of wire.via){x=Math.min(x,u);y=Math.min(y,v);a=Math.max(a,u);b=Math.max(b,v)}
 z=clip(Math.min((w-52)/(a-x+10),(h-142)/(b-y+10)),.12,1.35);tx=(w-(a+x)*z)/2;ty=(h-(y+b)*z)/2;transform()
}
click('minus',()=>zoom(z/1.22));click('plus',()=>zoom(z*1.22));click('fit',fit);click('scale',()=>zoom(1));
E.onwheel=e=>{e.preventDefault();zoom(z*(e.deltaY>0?.88:1.13),local(e))};window.onresize=fit;
function add(k,pos){
 const d=D[k];if(!Object.hasOwn(D,k))return;
 document.body.classList.remove('drawer');clear();
 if(d.cat===1){color=d.color;setTool('wire');toast('اضغط على نقطة البداية ثم على نقطة النهاية');return}
 if(P.pieces.length>=100)return toast('الحد الحالي 100 قطعة للدائرة');
 stop();snapshot();setTool('pointer');
 let [w,h]=bounds();if(!pos&&d.w*z>w*.73)zoom(w*.73/d.w);
 let [u,v]=pos||point([w*(mobile()?.5:.6),h*.46]),x=u-d.w/2,y=v-d.h/2;
 if(!pos)for(let j=0;j<35;j++){let px=x+Math.cos(j*2.4)*Math.sqrt(j)*65,py=y+Math.sin(j*2.4)*Math.sqrt(j)*65;if(!P.pieces.some(t=>px<t.x+D[t.k].w+18&&px+d.w+18>t.x&&py<t.y+D[t.k].h+45&&py+d.h+45>t.y)){x=px;y=py;break}}
 let p=piece(k,x,y,Math.max(0,...P.pieces.map(t=>t.id))+1);P.pieces.push(p);draw();save();
 if(!pos&&(x*z+tx<0||y*z+ty<50||(x+d.w)*z+tx>w||(y+d.h)*z+ty>h-45))fit();
}
E.ondragover=e=>e.preventDefault();E.ondrop=e=>{e.preventDefault();add(e.dataTransfer.getData('text/plain'),point(local(e)))};
function orient(p){return `left:${p.x}px;top:${p.y}px;width:${D[p.k].w}px;height:${D[p.k].h}px;transform:rotate(${p.r}deg)`}
function draw(){
 el('empty').hidden=!!P.pieces.length;
 el('pieces').innerHTML=P.pieces.map(p=>{
 const d=D[p.k];return `<div class="part" data-type="${p.k}" data-id="${p.id}" id="p${p.id}" style="${orient(p)}">${model(d,p)}${d.pins.map(n=>`<div class="pin" data-pin="${key(p,n.name)}" style="left:${n.x}px;top:${n.y}px"></div>`).join('')}<div class="label" style="transform:translateX(-50%) rotate(${-p.r}deg)">${esc(p.alias||d.name)}${p.k==='res'?' · '+p.v+' Ω':''} <b></b></div></div>`
 }).join('');
 selected();lines();update();
}
function pinPos(k){
 let [id,n]=k.split(':'),p=named(id),d=D[p.k],t=d.pins.find(x=>x.name===n),r=p.r*Math.PI/180;
 return [p.x+d.w/2+(t.x-d.w/2)*Math.cos(r)-(t.y-d.h/2)*Math.sin(r),p.y+d.h/2+(t.x-d.w/2)*Math.sin(r)+(t.y-d.h/2)*Math.cos(r)]
}
function path(a,b,mid){
 let [x,y]=a,[u,v]=b;
 if(!mid.length){
 if(Math.abs(x-u)<3||Math.abs(y-v)<3)return 'M'+a+' L'+b;
 mid=Math.abs(x-u)>Math.abs(y-v)?[[(x+u)/2,y],[(x+u)/2,v]]:[[x,(y+v)/2],[u,(y+v)/2]]
 }
 const pts=[a,...mid,b],near=(a,b)=>{let l=Math.min(.45,9/(Math.hypot(a[0]-b[0],a[1]-b[1])||1));return a.map((v,i)=>v+(b[i]-v)*l)};
 return 'M'+a+mid.map((t,i)=>'L'+near(t,pts[i])+' Q'+t+' '+near(t,pts[i+2])).join('')+' L'+b
}
function lines(){
 el('wires').innerHTML=P.wires.map((w,i)=>{
 const a=pinPos(w.a),b=pinPos(w.b),d=path(a,b,w.via);return `<g fill="none" stroke-linecap="round"><path d="${d}" stroke="${i===wi?'#93baff':'#10234429'}" stroke-width="${i===wi?10:5.5}"/><path d="${d}" stroke="${w.color}" stroke-width="4"/><path d="${d}" class="wirehit" data-wire="${i}"/>${[a,b].map(([x,y])=>`<circle cx="${x}" cy="${y}" r="4.5" stroke="white" fill="${w.color}"/>`).join('')}</g>`
 }).join('')+(start&&hover?`<path d="${path(pinPos(start),hover,via)}" stroke="${color}" stroke-width="4" fill="none" stroke-dasharray="7 4"/>`:'');
}
function selected(){$$('.part').forEach(n=>n.classList.toggle('selected',n.id==='p'+sel?.id));el('del').disabled=!sel&&wi<0}
function clear(){sel=null;wi=-1;start=null;via=[];ins.innerHTML='';el('tooltip').textContent='';E.classList.remove('wiring');$$('.hot').forEach(t=>t.classList.remove('hot'));selected();lines()}
function setTool(k){clear();tool=k;for(let t of ['pointer','wire','hand'])el(t).classList.toggle('active',k===t);E.style.cursor=k==='wire'?'crosshair':k==='hand'?'grab':'';$('#palette span').style.background=color}
for(let t of ['pointer','wire','hand'])click(t,()=>setTool(t));
function remove(){if(!sel&&wi<0)return;stop();snapshot();if(sel){P.pieces=P.pieces.filter(p=>p!==sel);P.wires=P.wires.filter(w=>![w.a,w.b].some(a=>a.startsWith(sel.id+':')))}else P.wires.splice(wi,1);clear();draw();save()}
click('del',remove);
function pinAt(e){
 const p=e.target.closest('.pin');if(p)return p;
 let [x,y]=local(e),min=e.pointerType==='touch'?15:7,best;
 for(let t of $$('.pin')){let r=t.getBoundingClientRect(),dist=Math.hypot(x+E.offsetLeft-r.left-r.width/2+E.getBoundingClientRect().left,y-r.top-r.height/2+E.getBoundingClientRect().top);if(dist<min){min=dist;best=t}}
 return best;
}
function connect(pin){
 let end=pin.dataset.pin;
 if(!start){clear();start=end;hover=pinPos(start);pin.classList.add('hot');E.classList.add('wiring');toast('اختار الطرف التاني أو اضغط في الفراغ لتحديد مسار السلك');return}
 if(start!==end&&!P.wires.some(w=>[w.a,w.b].includes(start)&&[w.a,w.b].includes(end))){
 stop();snapshot();P.wires.push({a:start,b:end,color,via});save()
 }
 clear();toast('')
}
E.onpointerdown=e=>{
 if(e.button>1)return;
 let xy=local(e),pin=pinAt(e),p=e.target.closest('.part'),wire=e.target.dataset.wire;
 drag={x:e.clientX,y:e.clientY,tx,ty,kind:'pan',moved:false,pid:e.pointerId};
 if(tool==='hand'||e.button===1)return;
 if(pin){drag.kind='pin';drag.pin=pin;if(!start){connect(pin);drag.fresh=true}return}
 if(start){if(p){sel=named(p.dataset.id);inspect();ins.querySelector('details').open=true;drag=null;return}drag.kind='via';return}
 if(wire!=null){clear();wi=+wire;lines();inspect();drag=null;return}
 if(p){clear();sel=named(p.dataset.id);selected();drag.kind='part';drag.x0=sel.x;drag.y0=sel.y;return}
 clear()
};
window.addEventListener('pointermove',e=>{
 if(!drag&&E.contains(e.target)||drag?.kind==='pin'){
 let t=pinAt(e),tt=el('tooltip'),[x,y]=local(e);
 tt.textContent=t?t.dataset.pin.split(':')[1]:'';
 tt.style.left=Math.max(5,Math.min(x+10,E.clientWidth-85))+'px';tt.style.top=Math.max(5,y-45)+'px';
 }
 if(start){hover=point(local(e));lines()}
 if(!drag||e.pointerId!==drag.pid)return;
 const dx=e.clientX-drag.x,dy=e.clientY-drag.y;if(Math.hypot(dx,dy)<4&&!drag.moved)return;
 if(drag.kind==='part'&&sel){if(!drag.moved)snapshot();sel.x=drag.x0+dx/z;sel.y=drag.y0+dy/z;el('p'+sel.id).style.cssText=orient(sel);lines()}
 if(drag.kind==='pan'){tx=drag.tx+dx;ty=drag.ty+dy;transform()}
 drag.moved=true
});
E.onpointerleave=()=>el('tooltip').textContent='';
window.onpointerup=e=>{
 if(!drag||drag.pid!==e.pointerId)return;let q=drag;drag=null;if(e.pointerType==='touch')el('tooltip').textContent='';
 if(q.kind==='part'){if(q.moved){clear();save()}else inspect()}
 if(q.kind==='via'){via.push(point(local(e)));lines()}
 if(q.kind==='pin'){let dest=q.moved?pinAt({target:document.elementFromPoint(e.clientX,e.clientY)||E,clientX:e.clientX,clientY:e.clientY,pointerType:e.pointerType}):q.pin;if(dest&&(!q.fresh||dest!==q.pin))connect(dest)}
};
let fingers=new Map,pinch;
E.addEventListener('pointerdown',e=>{
 if(e.pointerType!=='touch')return;
 fingers.set(e.pointerId,local(e));
 if(fingers.size>=2){e.stopImmediatePropagation();drag=null;let [a,b]=[...fingers.values()];pinch={z,dist:Math.max(1,Math.hypot(a[0]-b[0],a[1]-b[1])),center:point([(a[0]+b[0])/2,(a[1]+b[1])/2])}}
},true);
window.addEventListener('pointermove',e=>{
 if(!fingers.has(e.pointerId))return;
 fingers.set(e.pointerId,local(e));
 if(fingers.size===2&&pinch){e.stopImmediatePropagation();let [a,b]=[...fingers.values()];z=clip(pinch.z*Math.hypot(a[0]-b[0],a[1]-b[1])/pinch.dist,.12,4);tx=(a[0]+b[0])/2-pinch.center[0]*z;ty=(a[1]+b[1])/2-pinch.center[1]*z;transform()}
},true);
for(let name of ['pointerup','pointercancel'])window.addEventListener(name,e=>{fingers.delete(e.pointerId);if(fingers.size<2)pinch=null},true);
window.onpointercancel=()=>drag=null;E.oncontextmenu=e=>{e.preventDefault();clear()};

function inspect(){
 selected();
 let p=sel,d=p&&D[p.k],w=P.wires[wi];
 const info={ground:'كل رموز الأرضي متصلة داخليًا. وصّل أطراف GND اللي عايز تجمعها بالرمز ده.',bread:'في كل عمود، a إلى e متصلين مع بعض، و f إلى j متصلين بشكل مستقل.',bridge:'نموذج وظيفي. وصل VS و GND بمصدر 7–12V، واشترك في الأرضي مع لوحة التحكم. ترتيب الأطراف مبسّط.',hc:'توصيل TRIG و ECHO مباشرة بلوحة Uno أو Nano. غيّر المسافة أثناء التشغيل.',servo:'مصدر خارجي 5V وأرضي مشترك. النبضات 1–2 ms تقابل 0–180° في النموذج.',dht:'إشارة بيانات رقمية مبسطة على SDA مع مقاومة رفع داخل النموذج.',stepper:'وصّل ملفّي المحرك بمخارج DRV8825 أو A4988.',amp:'وصّل الأميتر على التوالي مع الحمل.',volt:'وصل الطرفين على التوازي مع العنصر المطلوب.',scope:'رصد الجهد عند خطوات الحساب. الإشارات السريعة قد لا تظهر.',btn:'اضغط للتبديل بين الضغط المستمر والتحرير.',relay:'IN مرتفع يوصل COM مع NO.',res:'حدّ القدرة المفترض ¼ وات.',buzz:'الطرف 2 موجب والطرف 1 سالب.'};
 let description=d?.robot?'وحدة افتراضية لربط المحادثة وبيئة المنزل بالمحاكي.':d?.gain?'خرج تماثلي تقريبي بالڤولت من القيمة المختارة. بديل وظيفي للتدريب.':d?.group&&!d.motor&&!d.sensor?d.group+' · نموذج مبسّط بقيم اسمية':d?.cat===2?d.avr?'تشغيل كود ATmega328P على أول Uno أو Nano. التغذية من USB مفترضة.':'نموذج توصيل وتغذية مع تحكّم يدوي بالمخارج. لا ينفذ كودًا.':d?.lcd?'واجهة I²C بعنوان 0x27. وصّل SDA على A4 و SCL على A5. يدعم النصوص الأساسية عبر PCF8574.':d?.driver?'ارفع RESET و SLEEP ووصّل الأرضي المشترك. محاكاة الخطوات لا تشمل ضبط التيار.':d?.sensor?'النموذج بيحوّل القيمة اللي بتحددها لإشارة كهربائية تقريبية.':d?.motor?'محرك '+d.motor+'V. أول موتور تضيفه هو العجلة الشمال والتاني اليمين.':info[p?.k]||'';
 let ports=d?.pins.filter(a=>/^(D?\d+|A\d+)$/.test(a.name)&&!['D34','D35'].includes(a.name));
 let field=(k,label,v,min,max,step)=>`<label>${label}<div class="row"><input dir="ltr" type="range" data-key="${k}" min="${min}" max="${max}" step="${step}" value="${v}"><input style="width:88px;flex:none" dir="ltr" type="number" data-key="${k}" min="${min}" max="${max}" step="${step}" value="${v}"></div></label>`;
 ins.innerHTML=`<div class="row"><strong dir="auto">${p?d.name:w?'خصائص السلك':'لون السلك'}</strong><div class="gap"></div><button id="iclose">${icon('x',17)}</button></div>`+(p?`<p>${d.ar} · #${p.id}</p><p>${description}</p><button class="explainer" id="partInfo">▶ الشرح والتوصيل</button><input id="alias" maxlength="30" placeholder="اسم في الدائرة (اختياري)" value="${esc(p.alias||'')}">
 ${d.label?field('v',d.label,p.v,d.min,d.max,d.step):''}${d.amps?field('amp','حد التحذير A',p.amp,.01,20,.01):''}${d.hum?field('hum','الرطوبة %',p.hum,0,100,1):''}${d.yval?field('yval','المحور الرأسي %',p.yval,0,100,1):''}
 ${d.toggle||d.jump?`<button id="toggle" class="outline">${d.jump?'ENA + ENB':p.k==='btn'?'الضغط':'الحالة'} · ${p.on||p.jump?'ON':'OFF'}</button>`:''}
 ${d.cat===2&&!d.avr?`<div class="row"><select id="io">${ports.map(a=>'<option>'+a.name+'</option>').join('')}</select><select id="value"><option value="">INPUT</option><option value="1">HIGH</option><option value="0">LOW</option></select></div>`:''}
 <div id="iv" dir="ltr"></div>
 <details><summary>أطراف التوصيل (${d.pins.length})</summary><div class="actions">${d.pins.map(n=>`<button data-terminal="${key(p,n.name)}">${n.name}</button>`).join('')}</div></details>
 <div class="actions"><button title="تدوير" id="rotate">${icon('rotate')}</button><button title="نسخ" id="copy">${icon('copy')}</button><button title="حذف" id="erase">${icon('trash')}</button></div>`:`${w?'<p dir="ltr">'+[w.a,w.b].map(v=>D[named(v.split(':')[0]).k].name+' · '+v.split(':')[1]).join(' ↔ ')+'</p>':''}<div class="actions">${colors.map(c=>`<button class="swatch ${(w?.color||color)===c?'sel':''}" style="background:${c}" data-color="${c}"></button>`).join('')}</div>${w?'<div class="actions"><button id="erase">حذف السلك</button></div>':''}`);
 click('iclose',clear);
 if(p||w)click('erase',remove);
 $$('[data-color]').forEach(b=>b.onclick=()=>{color=b.dataset.color;if(w){snapshot();w.color=color;save()}setTool(w?'pointer':'wire')});
 if(!p)return;
 click('partInfo',()=>study(p.k));el('alias').onchange=e=>{snapshot();p.alias=e.target.value.trim();draw();save()};
 click('rotate',()=>{snapshot();p.r=(p.r+90)%360;draw();save()});
 click('copy',()=>{let a={...p,io:{...p.io}};add(p.k);let b=P.pieces.at(-1);if(b!==p&&b.k===p.k){Object.assign(b,a,{x:b.x,y:b.y,id:b.id});draw();save()}});
 $$('[data-terminal]').forEach(b=>b.onclick=()=>connect($('[data-pin="'+b.dataset.terminal+'"]')));
 if(el('toggle'))click('toggle',()=>{snapshot();let k=d.jump?'jump':'on';p[k]=!p[k];inspect();update();save()});
 if(el('io')){let io=el('io'),val=el('value');io.onchange=()=>val.value=p.io[io.value]??'';io.onchange();val.onchange=()=>{snapshot();if(val.value==='')delete p.io[io.value];else p.io[io.value]=+val.value;save()}};
 $$('[data-key]').forEach(n=>{
 n.onfocus=()=>snapshot();
 const change=()=>{let k=n.dataset.key;if(!n.value||!Number.isFinite(+n.value))n.value=p[k];p[k]=clip(+n.value,+n.min,+n.max);$$('[data-key="'+k+'"]').forEach(x=>x.value=p[k]);save()};
 if(n.type==='range')n.oninput=change;
 n.onchange=()=>{change();draw()}
 })
}
click('palette',()=>{clear();inspect()});
function grab(name,text){let a=document.createElement('a');a.href=URL.createObjectURL(new Blob([text],{type:'text/plain'}));a.download=name;a.click();setTimeout(()=>URL.revokeObjectURL(a.href),5000)}
click('project',()=>{modal('اسم المشروع','<input id="nameField" maxlength="60" value="'+esc(P.title)+'"><div class="actions"><button id="rename" class="primary">حفظ</button></div>');let f=el('nameField');f.select();click('rename',()=>{snapshot();P.title=f.value.trim()||titles.blank;save();dlg.close()});f.onkeydown=e=>{if(e.key==='Enter')el('rename').click()}});
function codeView(err=''){
 modal('كود Arduino',`<p>يدعم تشغيل أول Uno R3 أو Nano كلاسيك. يتوفر Arduino AVR Core و SPI و Wire. المكتبات الخارجية غير مضافة. سرعة التنفيذ تعتمد على جهازك.</p><textarea spellcheck="false" dir="ltr" id="editor">${esc(P.code)}</textarea><pre dir="ltr" style="white-space:pre-wrap;color:#bd3445">${esc(err)}</pre><div class="actions"><button id="apply" class="primary">حفظ الكود</button><button id="execute">حفظ وتشغيل</button><button id="ino">تنزيل INO</button></div>`,true);
 const apply=()=>{stop();snapshot();P.code=el('editor').value;save();dlg.close()};click('apply',apply);click('execute',()=>{apply();run()});click('ino',()=>grab('project.ino',el('editor').value))
}
click('code',()=>codeView());
function validate(x){
 if(!x||!Array.isArray(x.pieces)||!Array.isArray(x.wires)||typeof x.title!=='string'||typeof x.code!=='string'||x.pieces.length>100||x.wires.length>500)throw Error();
 let ports=new Set(),ids=new Set(),pieces=x.pieces.map(q=>{
 if(!Object.hasOwn(D,q.k)||D[q.k].cat===1||!Number.isSafeInteger(q.id)||q.id<=0||ids.has(q.id)||![q.x,q.y].every(Number.isFinite))throw Error();
 ids.add(q.id);let p=piece(q.k,q.x,q.y,q.id),d=D[q.k];d.pins.forEach(n=>ports.add(key(p,n.name)));
 for(let k of ['amp','v','hum','yval'])if(p[k]!=null&&Number.isFinite(q[k]))p[k]=k==='v'&&!d.label?d.v:clip(q[k],k==='v'?d.min:k==='amp'?.01:0,k==='v'?d.max:k==='amp'?20:100);
 if([0,90,180,270].includes(q.r))p.r=q.r;
 for(let [k,v] of Object.entries(q.io||{}))if(/^([DA]?\d+)$/.test(k)&&[1,0].includes(v))p.io[k]=v;
 if(typeof q.alias==='string')p.alias=q.alias.slice(0,30);
 p.on=!!q.on;p.jump=!!q.jump;return p;
 });
 let wires=x.wires.map(({a,b,color,via})=>{if(!ports.has(a)||!ports.has(b)||!colors.includes(color)||!Array.isArray(via)||!via.every(pt=>Array.isArray(pt)&&pt.length===2&&pt.every(Number.isFinite)))throw Error();return {a,b,color,via}});
 let verified=gallery.find(t=>t.id===x.lesson||t.p.title===x.title);
 return {pieces,wires,lesson:verified?.id,source:verified?.p.source,video:verified?.p.video,usb:verified?.p.usb,guide:typeof x.guide==='string'?x.guide.slice(0,400):'',title:x.title.slice(0,60),code:x.code};
}
function load(x){newSession();dlg.close();document.body.classList.remove('drawer');stop();snapshot();clear();P=x;serial='';setTab('');draw();fit();save();if(x.guide)toast(x.guide)}
const allProjects=[...gallery,...Object.keys(titles).slice(1).map(id=>({id,title:titles[id],p:project(id),category:'المشاريع الأصلية',tip:'افتح الدائرة لتعديل التوصيلات وتجربة المحاكاة.'}))];
let rememberFilter='';
async function launch(){
 if(!P.pieces.some(p=>p.k==='voice')){
 if(P.pieces.length||P.code!==project().code){
 try{let shelf=JSON.parse(localStorage.getItem('volt-shelf')||'[]');shelf.unshift({...P,date:new Date().toLocaleString('ar-EG')});localStorage.setItem('volt-shelf',JSON.stringify(shelf))}catch{toast('صدّر المشروع الحالي قبل فتح الروبوت');return}
 }
 load(structuredClone(gallery[0].p))
 }
 document.body.classList.remove('drawer');
 if(!lab)await run();
 if(!lab)return;
 modal('مساعد المنزل', '',true);
 openRobot(()=>({lab,car,motors:motors()}))
}
el('assistant').innerHTML=face+'<span>نَبْض</span>';click('assistant',launch);
dlg.addEventListener('close',()=>{if(dlg.open)return;dlg.classList.remove('robotOpen');closeRobot()});
function files(){
 let saved=[];try{saved=JSON.parse(localStorage.getItem('volt-shelf')||'[]')}catch{}
 modal('المشاريع',`<div class="filebar"><button id="blank">${icon('new',17)}جديد</button><button id="archive">${icon('save',17)}حفظ نسخة</button><button id="export">${icon('download',17)}تصدير</button><button id="open">${icon('upload',17)}استيراد</button></div>
 ${saved.length?'<details id="shelf"><summary>مشاريعي المحفوظة ('+saved.length+')</summary>'+saved.map((s,i)=>`<button data-save="${i}" class="option">${esc(s.title)}<span>${esc(s.date)}</span></button>`).join('')+'</details>':''}
 <div id="headline"><div class="portrait">${face}</div><div><h2>نَبْض · روبوت البيت الذكي</h2><p>اتكلم مع الروبوت وجرّب الحركة والإضاءة والتهوية.</p><div class="row"><button id="trybot">جرّب نَبْض</button><button id="realbot">البناء من الصفر</button><button id="wirebot">افتح الدائرة</button></div></div></div>
 <div class="shelfTitle"><h3>معرض المشاريع <small>${allProjects.length}</small></h3><button id="guide">${icon('help',17)} دليل المعمل</button></div>
 <div class="browse"><input type="search" id="findproject" placeholder="ابحث عن مشروع أو قطعة…" aria-label="بحث المشاريع"><select id="theme" aria-label="الفئة"><option value="">كل الأقسام</option>${[...new Set(allProjects.map(b=>b.category))].map(c=>`<option>${c}</option>`).join('')}</select></div>
 <div id="projectGrid"></div><p>آخر مشروع بيتحفظ على المتصفح ده. صدّر نسخة JSON عشان تنقلها لجهاز تاني.</p>`,true);
 click('blank',()=>load(project()));click('archive',()=>{try{saved.unshift({...P,date:new Date().toLocaleString('ar-EG')});localStorage.setItem('volt-shelf',JSON.stringify(saved));dlg.close();toast('اتحفظت نسخة في مشاريعي')}catch{toast('المساحة غير كافية')}});click('export',()=>grab('VoltLab.json',data()));click('open',()=>el('import').click());
 $$('[data-save]').forEach(b=>b.onclick=()=>load(validate(saved[b.dataset.save])));
 click('realbot',hardwareBook);click('guide',help);click('trybot',launch);click('wirebot',()=>load(structuredClone(gallery[0].p)));
 function showProjects(){
 let q=clean(el('findproject').value),g=el('theme').value;rememberFilter=g;
 let results=allProjects.filter(b=>(!g||b.category===g)&&clean(b.title+' '+b.category+' '+b.tip+' '+b.p.pieces.map(t=>D[t.k].name+' '+D[t.k].ar).join(' ')).includes(q));
 el('projectGrid').innerHTML=results.map(b=>{
 const unique=[...new Set(b.p.pieces.map(t=>t.k))],hero=unique.find(k=>!['uno','nano','psu','pack','a5','bridge','ohm330'].includes(k))||unique[0];
 return `<button data-example="${b.id}" class="projectCard"><div class="mini">${model(D[hero])}</div><div><small>${b.category}</small><b>${b.title}</b><span>القطع ${b.p.pieces.length} · الأسلاك ${b.p.wires.length}</span></div></button>`
 }).join('')||'<p>مفيش نتائج. جرّب اسم مختلف أو غيّر القسم.</p>';
 $$('[data-example]').forEach(b=>b.onclick=()=>load(structuredClone(allProjects.find(t=>t.id===b.dataset.example).p)))
 }
 el('findproject').oninput=showProjects;el('theme').value=rememberFilter;el('theme').onchange=showProjects;showProjects();dlg.scrollTop=0;
}
function guide(){
 const ref=P.source?anchor(P.source,'المشروع المرجعي')+(P.video?anchor('https://www.youtube.com/watch?v='+P.video,'فيديو مرتبط'):''):'';
 const bill=Array.from(new Set(P.pieces.map(p=>p.k))).map(k=>'<button class="bom" data-learn="'+k+'">'+D[k].name+' × '+P.pieces.filter(t=>t.k===k).length+'</button>').join('');

 const rows=P.wires.map(w=>[w.a,w.b].map(x=>{let [id,n]=x.split(':'),p=named(id);return esc(p.alias||D[p.k].name)+' #'+id+' · '+n}));
 modal('دليل الدائرة',`<h3>${esc(P.title)}</h3><p>${esc(P.guide||'راجع مسارات الأسلاك واتجاه أطراف المكونات قبل التشغيل.')}</p><div class="actions"><button id="backTo" class="primary">العودة للدائرة</button><button id="editSketch">الكود</button></div><div class="actions">${ref}${P.usb||P.pieces.some(q=>q.k==='voice')?'<button id="realguide" class="outline">بناء نَبْض من الصفر</button>':''}</div>${P.source?'<p>التوصيلات والكود هنا تطبيق خاص بالمعمل للفكرة. أي فيديو مرتبط مرجع إضافي وقد يختلف عن الأطراف المستخدمة هنا.</p>':''}<h3>القطع · اضغط للشرح</h3><div class="actions">${bill}</div><h3 style="margin-top:20px">التوصيلات</h3>${rows.map(([a,b],i)=>`<div class="measure" dir="ltr"><span>${a}</span><span style="color:${P.wires[i].color}">⟷</span><span>${b}</span></div>`).join('')||'<p>لم توصل أي أسلاك بعد.</p>'}`);
 dlg.scrollTop=0;if(el('realguide'))click('realguide',hardwareBook);
 $$('[data-learn]').forEach(t=>t.onclick=()=>study(t.dataset.learn));
 click('backTo',()=>dlg.close());click('editSketch',()=>codeView())
}
click('wiringGuide',guide);
el('import').onchange=async e=>{try{let f=e.target.files[0];if(f.size>2500000)throw Error();load(validate(JSON.parse(await f.text())))}catch{dlg.close();toast('ملف المشروع غير صالح')}e.target.value=''};
click('files',files);
function help(){modal('دليل المعمل',`<h3>بناء الدائرة</h3><p>اختار القسم، وبعدها اسحب القطعة أو اضغط عليها. على الموبايل، اضغط مطوّلًا على القطعة للسحب، أو اضغط مرة واحدة لإضافتها. اضغط أي طرف ثم الطرف التاني، أو اسحب بينهما. أثناء التوصيل، اضغط في الفراغ لإضافة انحناء. تقاطع سلكين لا يوصلهما. لتوصيل فرع استخدم نفس الطرف.</p>
 <p>اضغط على القطعة لتعديل قيمها أو تدويرها. اضغط على السلك لتغيير لونه أو حذفه. كبّر الدائرة بعجلة الماوس أو بأزرار التكبير. Esc للإلغاء و Delete للحذف.</p>
 <h3>المحاكاة</h3><p>اضغط تشغيل ثم تابع القياسات والتنبيهات. اختر العربية لعرض حركة أول محركين DC. للأرضي المشترك وصّل نقاط GND بالسلك. الكود بيعمل على أول Uno R3 أو Nano كلاسيك، وباقي اللوحات للتحكم اليدوي في مخارجها. لتجربة مشروع كامل افتح المشاريع.</p>
 <h3>حدود النموذج</h3><p>محاكاة تعليمية لدوائر الجهد المنخفض. تحليل عقدي مع مقاومات داخلية تقريبية ودايودات خطية على مراحل. عناصر RLC بخطوات زمنية محدودة. المحركات والبطاريات والترانزستورات والحساسات نماذج سلوكية مبسطة. مفيش حساب دقيق للحرارة أو العزم أو التفريغ أو النبضات السريعة. عدم ظهور تنبيه لا يضمن سلامة الدائرة الفعلية.</p><p>توزيع بعض الأطراف تخطيطي، راجع بيانات طرازك قبل التوصيل الفعلي. بعض الحساسات تستخدم مستوى افتراضي بدل معايرة القطعة. قياس HC-SR04 والسيرفو والستيبر يتطلب توصيل الإشارات مباشرة بمخارج اللوحة. وحدة L298N تفترض تشغيل منظم 5V. الحركة ثنائية الأبعاد تقريبية.</p>
 <p><a href="https://docs.arduino.cc/hardware/uno-rev3/" target="_blank">Uno</a> · <a href="https://docs.arduino.cc/hardware/nano/" target="_blank">Nano</a> · <a href="https://docs.sunfounder.com/projects/sf-components/en/latest/component_l298n_module.html" target="_blank">L298N</a> · <a href="https://www.ti.com/product/DRV8825" target="_blank">DRV8825</a></p>
 <p dir="ltr">Credits · <a href="wokwi-LICENSE.txt">Wokwi Elements</a> · <a href="avr/LICENSE.txt">avr8js</a> · <a href="lucide-LICENSE.txt">Lucide</a> · <a href="font-LICENSE.txt">Vazirmatn</a> · <a href="gcc/LICENSES/SOURCES.md">Silinx AVR GCC</a></p>`)}
click('help',help);

const motors=()=>P.pieces.filter(p=>D[p.k].motor);
function setTab(t){
 tab=t;ws.style.setProperty('--output',!tab?'0px':tab==='car'?'min(33dvh,300px)':'min(21dvh,190px)');ws.classList.toggle('expanded',!!t);out.innerHTML='';
 $$('[data-tab]').forEach(n=>n.classList.toggle('active',n.dataset.tab===t));if(t==='car'&&motors().length>=2)out.innerHTML='<canvas id="vehicle" width="900" height="300"></canvas>';
 output();fit()
}
$$('[data-tab]').forEach(n=>n.onclick=()=>setTab(n.dataset.tab===tab?'':n.dataset.tab));click('up',()=>setTab(tab?'':'meter'));
function output(){
 if(!tab)return;
 if(tab==='serial')return serialOut();
 if(tab==='car'&&motors().length>=2&&lab){if(!el('vehicle'))out.innerHTML='<canvas id="vehicle" width="900" height="300"></canvas>';vehicle();return}
 let msg=tab==='car'&&motors().length<2?'أضف محركين DC ووصلهم بالدرايفر، أو اختار مشروع العربية من قائمة المشاريع.':!lab?'شغّل المحاكاة لعرض النتائج.':tab==='issues'?lab.issues.map(t=>'<div class="measure">'+esc(t)+'</div>').join('')||'لا توجد تنبيهات في حدود النموذج.':P.pieces.map(p=>`<div class="measure"><span dir="ltr">${esc(p.alias||D[p.k].name)} #${p.id}</span><b dir="ltr">${lab.read[p.id]??(p.on?'ON':'—')}</b></div>${p.k==='scope'?'<svg viewBox="0 0 360 80" width="100%" height="80" style="background:#182841"><path stroke="#4cfbc4" fill="none" d="M'+lab.state[p.id].samples.map((v,i)=>i*2+','+clip(65-v*5,1,79)).join(' L')+'"/></svg>':''}`).join('');
 out.innerHTML=msg
}
function motion(dt){
 const ms=motors();if(ms.length<2)return;
 let a=lab.state[ms[0].id].speed*(D[ms[0].k].rpm||180)/180,b=lab.state[ms[1].id].speed*(D[ms[1].k].rpm||180)/180;
 car.theta+=(a-b)*2.21*dt;
 let x=Math.cos(car.theta),y=Math.sin(car.theta);
 const block=(u,v)=>u<23||u>877||v<24||v>276||car.blocks.some(([xx,yy,w,h])=>u>xx-20&&u<xx+w+20&&v>yy-20&&v<yy+h+20);
 let nx=car.x+x*(a+b)*47*dt,ny=car.y+y*(a+b)*47*dt;
 if(!block(nx,ny)){car.x=nx;car.y=ny}
 let last=car.trail.at(-1);if(!last||Math.hypot(car.x-last[0],car.y-last[1])>2){car.trail.push([car.x,car.y]);if(car.trail.length>1300)car.trail.shift()}
 let h=P.pieces.find(p=>p.k==='hc');if(h){let r=0;while(r<400&&!block(car.x+r*x,car.y+r*y))r++;lab.state[h.id].range=Math.max(2,r)}
}
function vehicle(){
 const cv=el('vehicle');if(!cv)return;
 let c=cv.getContext('2d');c.fillStyle='#f2f6fc';c.fillRect(0,0,900,300);c.fillStyle='#d5e0f0';for(let x=10;x<900;x+=20)for(let y=10;y<300;y+=20)c.fillRect(x,y,2,2);
 c.fillStyle='#a6b8cd';for(let b of car.blocks)c.fillRect(...b);
 c.beginPath();for(let a of car.trail)c.lineTo(...a);c.strokeStyle='#76acf6';c.lineWidth=3;c.stroke();
 c.save();c.translate(car.x,car.y);c.rotate(car.theta);
 for(let y of [-20,12])for(let x of [-19,7]){c.fillStyle='#182135';c.fillRect(x,y,15,9);c.fillStyle='#728399';for(let j=0;j<4;j++)c.fillRect(x+j*4,y,1,9)}
 c.fillStyle='#f1b425';c.beginPath();c.roundRect(-22,-14,46,28,7);c.fill();c.fillStyle='#2563eb';c.fillRect(-13,-10,23,20);c.fillStyle='#1c3248';c.fillRect(-9,-6,9,12);c.fillStyle='white';for(let y of [-10,4])c.fillRect(17,y,6,6);c.restore();
 c.fillStyle='#233959';c.font='bold 15px monospace';c.fillText(motors().slice(0,2).map((p,i)=>(i?'R':'L')+' #'+p.id+' '+Math.round(lab.state[p.id].speed*(D[p.k].rpm||180))+' rpm').join('     '),16,22);
}
function update(){
 if(lab)refreshRobot(lab,car);
 let sounding=false;
 for(let p of P.pieces){
 let n=el('p'+p.id);if(!n)continue;
 let s=lab?.state[p.id],d=D[p.k],view=n.querySelector('.model').firstElementChild;
 let text=lab?.read[p.id]||'';let b=n.querySelector('.label b');if(text!==b.textContent)b.textContent=text;
 if(d.cat===2&&d.tag){view.ledPower=!!s;view.led13=!!s?.on}
 if(d.vf&&d.tag){view.value=!!s?.on;view.brightness=s?.vals[0]||0}
 if(d.motor)n.querySelector('.spin').setAttribute('transform','rotate('+(s?.angle||0)+' 65 53)');
 if(d.tag==='servo'||d.tag==='stepper-motor')view.angle=s?.angle??d.props?.angle??0;
 if(d.lcd){view.backlight=!!s?.power&&!!s?.back;let txt=s?.power?s.text:'';if(view.text!==txt)view.text=txt}
 if(['pot','slide'].includes(d.base||p.k))view.value=p.v/100*(view.max||100);
 if(p.k==='switch')view.value=+p.on;
 if(p.k==='btn')view.pressed=p.on;
 if(p.k==='seg')view.values=s?.vals.map(v=>+(v>.01))||Array(8).fill(0);
 if(p.k==='rgb')[view.ledRed,view.ledGreen,view.ledBlue]=s?.vals||[0,0,0];
 if((d.base||p.k)==='buzz'&&s?.on)sounding=d.freq||750;
 }
 if(sounding&&audio&&!osc){osc=audio.createOscillator();let g=audio.createGain();g.gain.value=.025;osc.frequency.value=sounding;osc.connect(g).connect(audio.destination);osc.start()}
 if(!sounding&&osc){osc.stop();osc=null}
 if(el('iv')&&sel)el('iv').textContent=lab?.read[sel.id]||'';
 const count=lab?.issues.length||0;$('#issues small').textContent=count;el('issues').classList.toggle('warn',count>0);
 el('status').textContent=lab?'تشغيل · '+lab.time.toFixed(2)+' s':'جاهز للمحاكاة';output()
}
function runButton(){
 ws.classList.toggle('live',!!lab);let b=el('run');b.disabled=false;b.classList.toggle('stop',!!lab);b.innerHTML=icon(lab?'square':'play',16)+(lab?'إيقاف':'تشغيل')+' <span>المحاكاة</span>'
}
function stop(){generation++;if(worker){worker.terminate();worker=null}lab=null;runButton();update()}
const cache=new Map;
async function run(){
 if(lab){stop();return}
 if(!P.pieces.length){toast('أضف مكوّنًا من المكتبة الأول');if(mobile())document.body.classList.add('drawer');return}
 if(P.pieces.some(p=>D[p.k].tag==='buzzer')&&window.AudioContext){audio??=new AudioContext();audio.resume()}
 clear();serial='';serialIn=[];let ticket=++generation;let b=P.pieces.find(p=>D[p.k].avr);
 let hex=null;
 try{
 if(b){
 let k=b.k+' '+P.code;
 hex=Object.values(firmware).find(f=>f.board===b.k&&f.source===P.code)?.hex||cache.get(k);
 if(!hex){
 el('run').textContent='جاري الترجمة…';el('run').disabled=true;
 let r=await new Promise((resolve,reject)=>{
 let w=worker=new Worker('./compiler.js',{type:'module'}),t=setTimeout(()=>reject(Error('انتهت مهلة المترجم')),45000);
 w.onmessage=e=>{clearTimeout(t);resolve(e.data)};w.onerror=e=>{clearTimeout(t);reject(Error(e.message||'تعذّر تشغيل المترجم'))};w.postMessage({source:P.code,board:b.k})
 });
 if(ticket!==generation)return;
 worker.terminate();worker=null;
 if(!r.ok){runButton();codeView(r.log);return}
 hex=r.hex;cache.set(k,hex);
 }
 }
 car={x:275,y:48,theta:0,trail:[],blocks:[[575,0,37,151],[113,144,47,120],[739,218,85,40]]};
 lab=new Lab(P,hex,c=>{serial=(serial+c).slice(-5000)});runButton();
 if(P.usb)setTab('serial');else if(motors().length>=2&&!P.pieces.some(p=>p.k==='voice'))setTab('car');else if(P.source&&P.code.includes('Serial.print'))setTab('serial');else if(tab==='car')setTab('meter');
 let last=performance.now(),display=0;
 const frame=now=>{
 if(ticket!==generation||!lab)return;
 try{
 let dt=clip((now-last)/1000,.001,.033);last=now;
 let end=performance.now()+13;
 while(dt>0){let step=Math.min(dt,.006);sendCommand(lab);if(serialIn.length&&lab.m?.uart.writeByte(serialIn[0]))serialIn.shift();lab.tick(step);motion(step);dt-=step;if(performance.now()>end)break}
 if(now-display>47){update();display=now}
 requestAnimationFrame(frame)
 }catch(e){stop();toast(String(e))}
 };
 requestAnimationFrame(frame)
 }catch(e){stop();toast(String(e))}
}
click('run',run);
window.onkeydown=e=>{
 if(dlg.open||e.target.matches('input,textarea,select'))return;
 if(e.key==='Escape'){setTool('pointer');document.body.classList.remove('drawer')}
 if(e.key==='Delete'||e.key==='Backspace')remove();
 if(e.key==='/'){e.preventDefault();document.body.classList.add('drawer');el('query').focus()}
 if(e.ctrlKey&&['s','z','y'].includes(e.key)){e.preventDefault();if(e.key==='s')files();else history(e.key==='z'&&!e.shiftKey)}
};
try{let s=localStorage.getItem('volt-current');if(s)P=validate(JSON.parse(s))}catch{}
library();setTool('pointer');draw();runButton();save();if(P.pieces.length)fit()

import {hardware,anchor,table} from './build.js';
import {lesson as describe} from './lessons.js';
import {playFilm} from './film.js';
import {yt,physical} from './field.js';
const sourced=allProjects.filter(b=>b.p.source);
const hardwareBook=()=>hardware({modal,grab,load,p:sourced[0].p,launch,lesson:study});
function learn(){
 modal('أكاديمية VoltLab',`<div class="course"><div class="banner"><small>VOLT LAB　/　WORKSHOP</small><h2>ابنِ روبوت نَبْض من الصفر</h2><p>ركّب الشاسيه ووصل الموتورات، وبعدها جرّب أول أمر صوتي من اللابتوب.</p><button class="primary" id="buildbot">المعدات والتوصيلات ←</button></div>
 <div class="shelfTitle"><h3>ورش من مصادر منشورة · ${sourced.length}</h3><button id="moreprojects">كل المشاريع</button></div>
 <p>كل ورشة تطبيق كتبناه للمعمل. افتح دليل الدائرة لمراجعة المرجع والفرق عن التجربة الأصلية. فيديوهات يوتيوب مرتبطة بالموضوع وقد تختلف أطرافها.</p>
 <div class="studygrid">${sourced.map((b,i)=>`<button data-field="${i}"><small>${new URL(b.p.source).hostname.replace('www.','')} ${b.p.video?' • ▶':''}</small><b>${b.title}</b><span>${b.p.wires.length} وصلة · كود Arduino</span></button>`).join('')}</div></div>`,true);
 click('buildbot',hardwareBook);click('moreprojects',files);
 $$('[data-field]').forEach(t=>t.onclick=()=>{load(structuredClone(sourced[t.dataset.field].p));guide()});
 dlg.scrollTop=0
}
function study(k,kit=false){
 const d=D[k],l=describe(d),matches=allProjects.filter(b=>b.p.pieces.some(q=>q.k===k));
 const spec=[d.v!=null?(d.label||'قيمة النموذج')+' · '+d.v:null,d.amps?d.amps+' A':null,d.vf?d.vf+' V':null,d.motor?d.motor+' V':null,d.ma?d.ma+' mA':null,d.watts?d.watts+' W':null,d.rating?d.rating+' V':null,d.rpm?d.rpm+' rpm':null,d.angle?d.angle+'°':null,d.freq?d.freq+' Hz':null,d.range?d.range+'°':null,d.rate?d.rate+'°/s':null,d.label?d.min+' – '+d.max:null].filter(Boolean);
 modal('دليل المكوّن',`<div class="course"><div class="bill"><div><h2 dir="auto">${d.name}</h2><p>${d.ar} · ${cats[d.cat]}</p></div><div class="lessonthumb">${model(d)}</div></div>
 <p>${l.purpose}</p><div class="values">${spec.map(x=>`<span dir="auto">${x}</span>`).join('')}</div>
 <div id="movie"></div>
 <div class="actions"><button class="primary" id="lessonplay">▶ فيديو التوصيل</button><button id="lessonadd" class="outline">${d.cat===1?'اختيار اللون':'أضف للدائرة'}</button>${kit?'<button id="kitBack">رجوع للمعدات</button>':''}</div>
 <h3>التوصيل وسببه</h3>${l.wires.map(([a,b,t])=>`<div class="bill"><b dir="ltr">${a} ↔ ${b}</b><p>${t}</p></div>`).join('')}
 <p class="warn">${l.test}</p>
 <details><summary>بيانات النموذج · ${d.pins.length} طرف</summary><p dir="ltr">${d.pins.map(n=>n.name).join(' · ')||'Jumper wire'}</p><p>وصف تعليمي لنموذج المحاكاة. طابق مسميات الأطراف والجهد مع نشرة الشركة عند التنفيذ. الحساسات العامة بتمثّل خرج وحدة مهيأة للقراءة.</p></details>
 <div class="actions">${anchor(l.ref,'مرجع تعليمي')}${l.video?anchor('https://www.youtube.com/watch?v='+l.video,'فيديو مرتبط على YouTube'):''}</div>
 ${matches.length?'<h3>جرّب القطعة في مشروع</h3>'+matches.slice(0,5).map((b,i)=>`<button class="option" data-match="${i}">${b.title} ←</button>`).join(''):''}</div>`,true);
 dlg.scrollTop=0;
 click('lessonplay',()=>{el('lessonplay').hidden=true;playFilm(el('movie'),d,l)});
 click('lessonadd',()=>{dlg.close();add(k)});if(kit)click('kitBack',hardwareBook);
 $$('[data-match]').forEach(t=>t.onclick=()=>load(structuredClone(matches[t.dataset.match].p)))
}
click('school',learn);click('learnBot',hardwareBook);click('learnMore',learn);
let serialIn=[];
function route(){
 if(location.hash==='#academy')learn();
 if(location.hash==='#nabd')hardwareBook();
 if(location.hash.startsWith('#part-')){let key=location.hash.slice(6);if(Object.hasOwn(D,key))study(key)}
}
window.addEventListener('hashchange',route);
route();
function serialOut(){
 if(!el('serialForm')){
 out.innerHTML='<form id="serialForm"><input dir="ltr" id="serialText" maxlength="64" placeholder="F / B / L / R / S" aria-label="بيانات للمحاكي"><button class="primary">إرسال للمحاكي</button></form><pre id="serialRead"></pre>';
 el('serialForm').onsubmit=e=>{e.preventDefault();if(!lab?.m?.uart)return toast('شغّل مشروع Uno أو Nano الأول');let text=el('serialText').value;serialIn.push(...new TextEncoder().encode(text));el('serialText').value=''}
 }
 let pr=el('serialRead');pr.textContent=serial||'Serial Monitor · '+(lab?'…':'ابدأ المحاكاة لعرض البيانات');pr.scrollTop=pr.scrollHeight
}
