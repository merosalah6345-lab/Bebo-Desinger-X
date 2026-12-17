import {offerUSB,unplug,plug,stopUSB} from './real.js';
import {classify} from './speech.js';
export const face=`<svg viewBox="0 0 138 122" fill="none" aria-hidden="true"><defs><linearGradient id="shell" x1="0" x2=".3" y2="1"><stop stop-color="#fff"/><stop offset="1" stop-color="#a9c6f4"/></linearGradient></defs><ellipse cx="69" cy="113" rx="45" ry="6" fill="#0a2258" opacity=".26"/><path d="M69 21V9" stroke="#8fa5ca" stroke-width="4"/><circle cx="69" cy="7" r="6" fill="#3cfbe2"/><g fill="#71a7ef"><rect x="7" y="43" width="16" height="34" rx="8"/><rect x="115" y="43" width="16" height="34" rx="8"/></g><rect x="37" y="70" width="64" height="42" rx="19" fill="url(#shell)"/><rect x="17" y="18" width="104" height="72" rx="32" fill="url(#shell)"/><rect x="25" y="27" width="88" height="53" rx="25" fill="#112449"/><g fill="#5ff9ec" class="eyes"><rect x="44" y="41" width="10" height="20" rx="5"/><rect x="84" y="41" width="10" height="20" rx="5"/></g><path d="M61 62Q69 71 77 62" stroke="#60f9ee" stroke-width="3" stroke-linecap="round"/><rect x="54" y="96" width="30" height="6" rx="3" fill="#2670f0"/></svg>`;
const room=`<svg viewBox="0 0 900 300" id="room" aria-label="البيت الافتراضي"><defs><pattern width="50" height="50" patternUnits="userSpaceOnUse" id="floor"><path d="M50 0H0V50" fill="none" stroke="#334871" stroke-width="2"/></pattern><radialGradient id="glow"><stop stop-color="#ffd97c" stop-opacity=".85"/><stop offset="1" stop-color="#ffde80" stop-opacity="0"/></radialGradient></defs>
<rect width="900" height="300" fill="#1a3057"/><rect width="900" height="300" fill="url(#floor)"/><rect x="5" y="5" width="890" height="290" rx="19" fill="none" stroke="#56719d" stroke-width="10"/>
<rect x="260" y="88" width="240" height="165" rx="25" fill="#214477"/><rect x="271" y="99" width="218" height="143" rx="20" stroke="#416198" stroke-width="3" fill="none"/>
<path d="M593 0V151M136 268V150" stroke="#6c82a8" stroke-width="38"/>
<rect x="739" y="218" width="85" height="40" rx="9" fill="#c99460"/><rect x="755" y="222" width="40" height="24" rx="4" fill="#112543" stroke="#9fb2cf" stroke-width="3"/>
<g id="lampglow" opacity="0"><circle cx="360" cy="144" r="190" fill="url(#glow)"/></g><g id="deskglow" opacity="0"><circle cx="801" cy="230" r="115" fill="url(#glow)"/></g><circle cx="802" cy="230" r="12" fill="#ffe297"/>
<g transform="translate(718,90)"><circle r="52" fill="#112544" stroke="#5574ac" stroke-width="4"/><g id="blades" fill="#73b8e1"><path id="blade" d="M0 0Q-42 -41 0 -45Q20 -44 0 0"/><use href="#blade" transform="rotate(120)"/><use href="#blade" transform="rotate(240)"/></g><circle r="10" fill="#ddf4ff"/></g>
<path id="trace" fill="none" stroke="#5efbe3" stroke-dasharray="4 7" stroke-linecap="round" stroke-width="3"/><g id="rover"><circle r="33" fill="#0ce1cf" opacity=".22"/><path d="M26 -9L42 0 26 9Z" fill="#5affd9"/><rect x="-13" y="-26" width="26" height="52" rx="6" fill="#101a34"/><circle r="22" fill="#eaf4ff" stroke="#80aaf4" stroke-width="3"/><rect x="-6" y="-17" width="22" height="34" rx="10" fill="#111f42"/><path d="M5 -10V-6M5 6V10" stroke="#54fce6" stroke-width="5" stroke-linecap="round"/></g></svg>`;
const $=id=>document.getElementById(id),sleep=ms=>new Promise(r=>setTimeout(r,ms));
let speech,replyAudio=true,account=null,model=null,previous=[],commands=[],turn=0,conversation=[],session,remotePending=false,serviceAbort;
const devices=['نور الصالة','المروحة','نور المكتب'],onCodes='ACD';
const Speech=window.SpeechRecognition||window.webkitSpeechRecognition;
export function closeRobot(){
 unplug();
 turn++;speech?.abort();speech=null;commands=[];window.speechSynthesis?.cancel();serviceAbort?.abort();
}
export function newSession(){session=null;conversation=[];previous=[];commands=[]}
function say(t){
 if(!replyAudio||!window.speechSynthesis)return;
 window.speechSynthesis.cancel();
 let msg=new SpeechSynthesisUtterance(t);msg.lang='ar-EG';
 let voices=speechSynthesis.getVoices(),v=voices.find(v=>v.lang==='ar-EG')||voices.find(v=>v.lang.startsWith('ar'));if(v)msg.voice=v;
 msg.onerror=e=>{if(!['interrupted','canceled'].includes(e.error)&&$('voiceMsg'))$('voiceMsg').textContent='تعذّر النطق. اختار صوت عربي في إعدادات الجهاز.'};
 speechSynthesis.speak(msg)
}
function message(text,who='bot',speak=true){
 let feed=$('messages');if(!feed)return;
 let b=document.createElement('div');b.className='bubble '+who;b.textContent=text;feed.append(b);feed.scrollTop=feed.scrollHeight;
 if(who!=='note'){conversation.push([text,who]);if(conversation.length>40)conversation.shift()}
 if(who==='bot'&&speak)say(text)
}
const part=(lab,k)=>lab?.P.find(p=>p.k===k),state=(lab,k)=>lab?.state[part(lab,k)?.id];
const status=lab=>state(lab,'home')?.power?devices.map((name,i)=>name+(state(lab,'home').devices[i]?' شغال':' مطفي')+(i===1?'ة':'')).join('، '):'اتأكد من تغذية وحدة البيت.';
function endpoint(s){
 let u=new URL(s);if(u.username||u.password||u.search||u.hash||u.pathname!=='/'||!(u.protocol==='https:'||u.protocol==='http:'&&['localhost','127.0.0.1'].includes(u.hostname)))throw Error('استخدم رابط HTTPS للخادم بدون مسار، أو localhost على جهازك.');
 return u.origin
}
async function request(url,token,body){
 const abort=new AbortController();serviceAbort=abort;
 const id=setTimeout(()=>abort.abort(),20000);
 try{
 let res=await fetch(url,{method:body?'POST':'GET',redirect:'error',credentials:'omit',cache:'no-store',referrerPolicy:'no-referrer',headers:{...(token?{Authorization:'Bearer '+token}:{}),...(body?{'Content-Type':'application/json'}:{})},body:body?JSON.stringify(body):undefined,signal:abort.signal});
 if(!res.ok)throw Error('HTTP '+res.status);return await res.json()
 }finally{clearTimeout(id)}
}
async function askLM(text,id){
 const conf=model;
 $('voiceMsg').textContent='بفكّر في سؤالك…';
 try{
 const data=await request(conf.url+'/v1/chat/completions','',{model:conf.name,messages:[{role:'system',content:'أنت نبض، مساعد معمل إلكترونيات. أجب بالمصري بإيجاز. لا تدّع تنفيذ أي أمر أو تغيير جهاز. لا تملك صلاحيات تحكم.'},...previous.slice(-8),{role:'user',content:text}],max_tokens:250});
 if(turn!==id)return;
 const answer=data.choices?.[0]?.message?.content;if(typeof answer!=='string')throw Error();
 previous.push({role:'user',content:text},{role:'assistant',content:answer});message(answer);$('voiceMsg').textContent='تم الرد من النموذج المتصل'
 }catch{if(turn===id)message('تعذّر الوصول لنموذج المحادثة. راجع عنوان LM Studio وسماح المتصفح بالاتصال. أوامر المعمل شغّالة محليًا.')}
}
function offer(i,on,id){
 if(!account?.targets[i]||remotePending)return;
 const cfg=account,entity=cfg.targets[i],feed=$('messages'),b=document.createElement('button');
 b.className='approve';b.textContent=(on?'تشغيل':'إطفاء')+' الجهاز الحقيقي '+entity+'؟ اضغط للتأكيد';
 b.onclick=async()=>{
 if(id!==turn||cfg!==account||remotePending)return;
 remotePending=true;b.disabled=true;b.textContent='جاري التحقق…';
 try{
 await request(cfg.url+'/api/services/'+entity.split('.')[0]+'/'+(on?'turn_on':'turn_off'),cfg.token,{entity_id:entity});
 await sleep(450);
 let actual=await request(cfg.url+'/api/states/'+entity,cfg.token);
 if(turn===id)message(actual.state===(on?'on':'off')?'المنزل أكد تغيير حالة '+devices[i]+' الحقيقي.':'اتبعت الطلب، لكن الجهاز ما أكدش الحالة المطلوبة.','note')
 }catch{if(turn===id)message('تعذّر التأكد من حالة الجهاز الحقيقي. راجع تطبيق المنزل قبل إعادة المحاولة.','note')}
 finally{remotePending=false;b.remove()}
 };
 feed.appendChild(b);feed.scrollTop=feed.scrollHeight;
}
async function talk(text){
 text=text.trim().slice(0,380);if(!text||!session)return;
 serviceAbort?.abort();let id=++turn;
 document.querySelectorAll('.approve').forEach(n=>n.remove());
 message(text,'user');const {get}=session,lab=get().lab;
 if(!lab)return message('شغل المحاكاة الأول.');
 let code=classify(text),batch=/^[AaCcDd]{2,3}$/.test(code);
 $('voiceMsg').textContent='فهم الأوامر محليًا · بيت افتراضي';
 let movement={F:'هتقدّم خطوة.',B:'هرجع لورا.',R:'هلف يمين.',L:'هلف شمال.',S:'أرسلت أمر الوقوف.'};
 if(batch||Object.hasOwn(movement,code)||onCodes.includes(code.toUpperCase())||code==='off'){
 if(!state(lab,'voice')?.link)return message('وصلة الصوت مش متصلة. راجع التغذية ووصّل TX على صفر و RX على واحد.');
 let i=onCodes.indexOf(code.toUpperCase()),on=code===code.toUpperCase();
 if(code==='S')commands=[];
 commands.push(...(code==='off'?'Sacd':code));
 for(let n=0;n<42&&commands.length;n++)await sleep(60);
 if(id!==turn)return;
 if(commands.length){commands=[];return message('مفيش استجابة من المنفذ التسلسلي. راجع الكود.')}
 await sleep(115);if(id!==turn)return;
 if(batch){
 const hub=state(lab,'home'),choices=[...code].map(c=>[onCodes.indexOf(c.toUpperCase()),c===c.toUpperCase()]);
 if(!hub?.power||!choices.every(([j,want])=>hub.devices[j]===want&&lab.linked(part(lab,'home'),['LIGHT','FAN','DESK'][j])))return message('مش كل الأجهزة استجابت. '+status(lab));
 message('في المحاكاة، '+status(lab)+'.');
 for(let [j,want] of choices)offer(j,want,id);offerUSB(code);
 return
 }
 if(code==='off')return message('بعت أمر التوقف وإطفاء البيت الافتراضي. '+status(lab));
 if(i>=0){
 let hub=state(lab,'home');
 if(!hub?.power||hub.devices?.[i]!==on||!lab.linked(part(lab,'home'),['LIGHT','FAN','DESK'][i]))return message('حالة الجهاز ما اتغيّرتش زي المطلوب. راجع خطوط التحكم والكود.');
 message(devices[i]+(i===1?(on?' اشتغلت':' اتطفت'):(on?' اشتغل':' اتطفى'))+' في المحاكاة.');offer(i,on,id);offerUSB(code);return
 }
 let {motors}=get();if(motors.length<2||lab.issues.some(a=>a.includes('L298N')||a.includes('Motor')))return message('في مشكلة في دائرة الحركة. راجع التنبيهات.');
 message(movement[code]);offerUSB(code);return
 }
 let {motors}=get(),bat=part(lab,'pack');
 const responses={
 neg:'تمام، مش هنفّذ الأمر ده.',multi:'خلّينا ننفّذ أمر واحد في كل مرة.',hello:'أهلاً! أنا نبض، جاهز نجرّب الدائرة مع بعض.',
 about:'أنا نبض. أقدر أتحرك، أتحكم في النور والمروحة، وأقولك حالة الدائرة وسرعة العجل.',
 time:'الساعة '+new Date().toLocaleTimeString('ar-EG',{hour:'numeric',minute:'2-digit'}),date:new Date().toLocaleDateString('ar-EG',{dateStyle:'full'}),
 status:status(lab),power:bat?'قراءة بطارية الموتور '+lab.read[bat.id]:'بطارية المشروع الأصلية مش موجودة.',
 speed:motors.slice(0,2).map((p,i)=>(i?'اليمين ':'الشمال ')+lab.read[p.id]).join('، ')||'مفيش مواتير متوصلة.',
 fault:lab.issues.length?lab.issues.join('، '):'مفيش تنبيهات في النموذج حاليًا.',
 how:'بفهم الأمر وببعت حرف على المنفذ التسلسلي. الأردوينو بيشغّل الدرايفر من المخارج ٤ لحد ٧، وبيتحكم في البيت من ١٠ لحد ١٢.'
 };
 if(responses[code])return message(responses[code]);
 if(model)return askLM(text,id);
 message('مش متأكد إني فهمتك. جرّب «لف يمين» أو «حالة البيت». للأسئلة المفتوحة اربط نموذج محادثة من الإعدادات.')
}
function configure(){
 let page=$('botsettings');page.hidden=!page.hidden;$('botpanel').hidden=!page.hidden;
 if(page.hidden)return;
 page.innerHTML=`<h3>محادثة مفتوحة</h3><p>أوامر الحركة والمنزل بتشتغل محليًا. لو ربطت LM Studio، الأسئلة اللي النموذج المحلي مش فاهمها وآخر ٤ رسائل وردود من المحادثة المفتوحة هتتبعت للسيرفر ده. الردود النصية مالهاش صلاحية تشغيل الأجهزة.</p>
 <label>خادم LM Studio<input id="lmurl" type="url" dir="ltr" placeholder="http://localhost:1234"></label><label>اسم النموذج المحمّل<input dir="ltr" id="lmname" placeholder="Model ID"></label>
 <button id="lmset" class="outline">تفعيل المحادثة</button>
 <h3>ربط البيت الحقيقي</h3><p>اختياري عبر Home Assistant. كل أمر حقيقي محتاج تأكيد منفصل بعد المحاكاة. استخدم خادمك الموثوق فقط وحسابًا محدود الصلاحيات. بيانات الاتصال في الذاكرة فقط وتُمسح عند تحديث الصفحة. أدخل معرّف جهاز واحد لكل خانة.</p>
 <label>عنوان Home Assistant<input id="haurl" type="url" dir="ltr" placeholder="https://home.example.com"></label><label>رمز وصول Home Assistant<input dir="ltr" id="hatoken" type="password" autocomplete="off"></label>
 ${devices.map((name,i)=>`<label>${name}<input dir="ltr" id="ha${i}" placeholder="${['light.living_room','fan.living_room','light.desk'][i]}"></label>`).join('')}
 <p>الاتصال يحتاج HTTPS أو خادمًا محليًا على نفس الجهاز. لازم الخادم يسمح بطلبات CORS من عنوان الموقع ده فقط.</p><code dir="ltr" style="overflow-wrap:anywhere">${location.origin}</code>
 <div class="actions"><button id="haset" class="outline">فحص الأجهزة وربطها</button><button id="disconnect">فصل الكل</button></div>
 <p><a href="https://developers.home-assistant.io/docs/api/rest/" target="_blank" rel="noreferrer">Home Assistant REST</a> · <a href="https://lmstudio.ai/docs/developer/openai-compat/chat-completions" target="_blank" rel="noreferrer">LM Studio</a></p>`;
 let note=t=>{$('botnote').textContent=t;$('botnote').scrollIntoView({block:'nearest'})};
 $('lmurl').value=model?.url||'';$('lmname').value=model?.name||'';$('haurl').value=account?.url||'';
 devices.forEach((_,i)=>$('ha'+i).value=account?.targets[i]||'');
 $('lmset').onclick=()=>{try{
 let url=endpoint($('lmurl').value),name=$('lmname').value.trim();if(!name)throw Error('اكتب اسم النموذج');
 model={url,name};previous=[];note('تم ضبط خادم المحادثة. جرّب سؤالًا مفتوحًا.')
 }catch{note('راجع العنوان واسم النموذج.')}}
 $('haset').onclick=async()=>{
 let btn=$('haset');btn.disabled=true;account=null;let check=++turn;
 try{
 let url=endpoint($('haurl').value),token=$('hatoken').value.trim(),targets=devices.map((_,i)=>$('ha'+i).value.trim());
 $('hatoken').value='';
 if(!token||!targets.some(Boolean)||targets.some((n,i)=>n&&!(i===1?/^fan\.[a-z0-9_]+$/:/^light\.[a-z0-9_]+$/).test(n)))throw Error();
 note('جاري فحص الأجهزة بدون تشغيلها…');
 for(let entity of targets.filter(Boolean)){
 let data=await request(url+'/api/states/'+entity,token);if(data.entity_id!==entity||!['on','off'].includes(data.state)||turn!==check)throw Error()
 }
 if(check===turn){account={url,token,targets};note('تم التحقق من الأجهزة وربطها للجلسة الحالية.')}
 }catch{if(check===turn)note('تعذر التحقق. راجع رابط HTTPS والصلاحيات ومعرّفات الأجهزة و CORS.')}finally{btn.disabled=false}
 };
 $('disconnect').onclick=()=>{turn++;serviceAbort?.abort();account=model=null;previous=[];page.querySelectorAll('input').forEach(t=>t.value='');note('اتمسحت بيانات الاتصال.')}
}
export function openRobot(get){
 session={get};const box=$('body');
 box.innerHTML=`<div id="botpanel"><div class="botTop"><div class="avatar">${face}</div><div><strong>نَبْض</strong><div id="connected">روبوت البيت الذكي</div></div><div class="gap"></div><button id="soundbot"></button><button id="usbbtn">USB</button><button id="usbstop" hidden>إيقاف USB</button><button id="settingsbot">الربط</button><button id="circuitbot">الدائرة</button></div>
 <div id="usbinfo" role="status"></div><div class="roomwrap">${room}<div class="sensors" dir="ltr"><span id="speedbot"></span><span id="voltsbot"></span></div></div>
 <div class="switches">${devices.map((n,i)=>`<button id="device${i}"><i></i>${n}</button>`).join('')}</div>
 <div id="messages" aria-live="polite"></div>
 <div class="directions">${['اتحرك قدام','لف يمين','توقف','لف شمال','ارجع ورا','حالة البيت'].map(t=>`<button>${t}</button>`).join('')}</div>
 <form id="talk"><button type="button" id="mic" title="تكلم مع نبض"><svg width="21" height="21" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24"><rect x="9" y="2" width="6" height="13" rx="3"/><path d="M5 10v2a7 7 0 0 0 14 0v-2M12 19v4M8 23h8"/></svg></button><input id="question" autocomplete="off" maxlength="380" placeholder="اكتب أمر أو سؤال لنبض…"><button class="primary">إرسال</button></form><div id="voiceMsg">التعرّف الصوتي حسب المتصفح، وقد يرسل الصوت لخدمة التعرّف.</div></div>
 <div id="botsettings" hidden></div><div id="botnote"></div><button id="backbot" hidden>الرجوع للمحادثة</button>`;
 $('body').closest('dialog').classList.add('robotOpen');
 const prev=conversation;conversation=[];
 if(!prev.length)message('أهلًا! جرّب تقول «شغّل المروحة» أو «اتحرّك قدام». أقدر كمان أفحص معاك الدائرة.','bot',false);
 else prev.forEach(([t,w])=>message(t,w,false));
 $('usbbtn').onclick=plug;$('usbstop').onclick=stopUSB;
 $('circuitbot').onclick=()=>document.querySelector('dialog').close();
 let sound=()=>$('soundbot').textContent=replyAudio?'الصوت شغّال':'الصوت مكتوم';sound();
 $('soundbot').onclick=()=>{replyAudio=!replyAudio;sound();if(replyAudio)say('أهلا');else window.speechSynthesis?.cancel()};
 $('settingsbot').onclick=()=>{unplug();speech?.abort();configure();$('backbot').hidden=false;$('botnote').textContent='';box.closest('dialog').scrollTop=0};
 $('backbot').onclick=()=>{configure();$('botsettings').innerHTML='';$('backbot').hidden=true;$('botnote').textContent=''};
 $('talk').onsubmit=e=>{e.preventDefault();talk($('question').value);$('question').value=''};
 for(let t of document.querySelectorAll('.directions button'))t.onclick=()=>talk(t.textContent);
 devices.forEach((name,i)=>$('device'+i).onclick=()=>talk((state(get().lab,'home')?.devices?.[i]?'اطفي ':'شغل ')+name));
 $('mic').onclick=()=>{
 if(!Speech){message('التعرف على الصوت مش متاح في المتصفح ده. استخدم الكتابة أو ميكروفون لوحة المفاتيح.','note');return}
 if(speech){speech.stop();return}
 window.speechSynthesis?.cancel();let rec=speech=new Speech();rec.lang='ar-EG';rec.interimResults=false;rec.continuous=false;
 rec.onstart=()=>{if($('mic')){$('mic').classList.add('listen');$('voiceMsg').textContent='سامعك…'}};
 rec.onresult=e=>{if(speech===rec)talk(e.results[0][0].transcript)};
 rec.onerror=()=>{if(speech===rec)$('voiceMsg').textContent='ماسمعتكش. راجع إذن الميكروفون أو اكتب الأمر.'};
 rec.onend=()=>{if(speech===rec){speech=null;$('mic')?.classList.remove('listen')}};
 try{rec.start()}catch{speech=null;message('تعذّر تشغيل الميكروفون.','note')}
 };
 refreshRobot(get().lab,get().car)
}
export function sendCommand(lab){
 if(commands.length&&state(lab,'voice')?.link&&lab.m?.uart?.writeByte(commands[0].charCodeAt(0)))commands.shift()
}
export function refreshRobot(lab,car){
 if(!session||!lab||!$('rover'))return;
 const {motors}=session.get(),hub=state(lab,'home'),dev=hub?.devices||[];
 $('connected').textContent=state(lab,'voice')?.link?'متصل بالدائرة · بيت افتراضي':'واجهة الصوت مفصولة';
 $('rover').setAttribute('transform',`translate(${car.x} ${car.y}) rotate(${car.theta*180/Math.PI})`);
 $('trace').setAttribute('d',car.trail.length?'M'+car.trail.slice(-190).map(a=>a.join(' ')).join(' L'):'');
 $('lampglow').setAttribute('opacity',+!!dev[0]);$('deskglow').setAttribute('opacity',+!!dev[2]);
 $('blades').classList.toggle('moving',!!dev[1]);
 devices.forEach((_,i)=>$('device'+i).classList.toggle('lit',!!dev[i]));
 $('speedbot').textContent=motors.slice(0,2).map((p,i)=>(i?'R ':'L ')+Math.round(lab.state[p.id].speed*180)+' rpm').join('   ·   ');
 $('voltsbot').textContent=lab.read[part(lab,'pack')?.id]||'';
}
