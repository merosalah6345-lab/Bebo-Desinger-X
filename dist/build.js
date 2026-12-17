import {physical,refs,yt} from './field.js';
const $=id=>document.getElementById(id);
export const anchor=(url,text)=>`<a class="ref" target="_blank" rel="noopener noreferrer" href="${url}">${text} ↗</a>`;
export function hardware({modal,grab,load,p,launch,lesson}){
 const steps=[
 ['تجهيز القطع','اختار درايفر L298N بمشتت ودايودات حماية ومنظّم داخلي وجمابر مستقلة. اتأكد من بيانات المحرك والسلك قبل التشغيل.'],
 ['تركيب الشاسيه','ثبّت موتور على كل جانب والعجلة الحرة في المنتصف من الأمام. ثبّت اللوحة على مباعدات عازلة. سيب العجلات مرفوعة وقت الاختبار وثبّت كابل USB بعيد عن الحركة.'],
 ['تجهيز الدرايفر بدون كهرباء','على الوحدة الموصوفة، خليك على جمبر 5V-EN مركّب مع 9V للمحركات. سيب مسمار 5V فاضي تمامًا. شيل جمبري ENA وENB فقط. لو وحدتك مختلفة راجع نشرتها قبل التوصيل.'],
 ['الأرضي والتمكين','وصّل سالب المصدر وGND الأردوينو بأرضي الدرايفر. D8 إلى ENA وD9 إلى ENB. من كل EN مقاومة 10k مستقلة للأرضي عشان الموتور يفضل مفصول وقت إعادة تشغيل اللوحة.'],
 ['الاتجاه والموتورات','D7 وD6 وD5 وD4 إلى IN1 وIN2 وIN3 وIN4 بالترتيب. OUT1 وOUT2 للشمال، OUT3 وOUT4 لليمين. لو عجلة عكس المطلوب افصل كل الطاقة وبدّل طرفي العجلة دي.'],
 ['لمبات بيان البيت','من D10 ثم D11 ثم D12 مرّر كل خط في مقاومة 330Ω منفصلة ثم الأنود. كل كاثود إلى GND. البرتقالي للصالة، الأخضر للمروحة، الأزرق للمكتب. اللمبات مؤشرات فقط.'],
 ['رفع البرنامج','افصل مصدر الموتورات. وصّل Uno بكابل بيانات USB. افتح الملف في Arduino IDE واختار Arduino Uno ومنفذ اللوحة ثم Upload. جرّب A وa في Serial Monitor بسرعة 9600 وتأكد إن البرتقالي ينور ويطفي. اقفل المراقب قبل فتح USB من الموقع.'],
 ['اختبار القدرة','افصل التغذية قبل الربط. راجع بالملتيميتر الجهد والقطبية وغياب القصر. وصّل موجب 9V عبر فيوز ومفتاح فصل إلى VS أو +12V المطبوع على الموديول. اضبط حد التيار حسب مكوناتك. شغّل USB أولًا ثم مصدر المحركات.'],
 ['أول حركة','ارفع العجل، وخلّي مفتاح الفصل في متناول إيدك. جرّب F مرة واحدة. الكود يقطع التمكين بعد 300ms وقد تستمر العجلة بالقصور الذاتي. لو الدائرة سخنت أو اللوحة أعادت التشغيل افصل الطاقة وراجع التيار.'],
 ['الصوت والبيت','شغّل نَبْض الافتراضي. اختار USB من شاشته واربط اللوحة. الكلام بيتحلل على الكمبيوتر، وبيظهر زر لتأكيد إرسال كل أمر للوحة. الربط مع Home Assistant منفصل من «الربط» ولا يحتاج أسلاك مع كهرباء المنزل.']
 ];
 const parts=[['uno','Arduino Uno R3 × 1','كابل USB بيانات ولابتوب بميكروفون وسماعة'],['bridge','L298N Module × 1','وحدة بمنظّم 5V-EN ومبدّد حرارة'],['gear9_150','9V DC Gearmotor × 2','150 rpm اسمي. اختار نوعًا صغيرًا بتيار توقف موثّق لا يتجاوز 0.4A للموتور في المثال'],['psu','9V DC · 1A','مصدر معزول منظم قابل لتحديد التيار. مفتاح وفيوز على الموجب مناسبين للسلك والمصدر'],['ohm10000','10kΩ × 2','مقاومات سحب لأسفل ربع وات'],['ohm330','330Ω × 3','مقاومة ربع وات لكل ليد'],['green','LED × 3','برتقالي وأخضر وأزرق، مؤشرات عادية تتحمل 10mA على الأقل'],['bread','Breadboard + Jumpers','للإشارات فقط. أسلاك قدرة بموصلات مناسبة للموتورات ومفك وملتيميتر'],[null,'2WD Chassis','شاسيه وعجلتان وعجلة حرة ومباعدات عازلة ومسامير']];
 modal('نَبْض من الصفر',`<div class="course">
 <div class="banner"><small>HARDWARE  /  UNO R3</small><h2>من أول مسمار لأول أمر صوتي</h2><p>نسخة اختبار سلكية منخفضة الجهد. اللابتوب بيسمع وبيرد، والأردوينو بيتحكم في العجل والليدات. وحدة Voice Link وHome Hub موجودين في المحاكاة فقط.</p></div>
 <div class="actions"><button class="primary" id="wireKit">افتح مخطط الهاردوير</button><button class="outline" id="kitFile">تنزيل كود INO</button><button class="outline" id="demoBot">تجربة الصوت و USB</button></div>
 <h3>١ · المعدات والأدوات</h3>${parts.map(([k,n,s])=>`<div class="bill"><div><b dir="ltr">${n}</b><p>${s}</p></div>${k?`<button data-study="${k}">شرح ◀</button>`:''}</div>`).join('')}
 <h3>٢ · خطوات التركيب</h3><p>علّم على كل مرحلة بعد تنفيذها. التقدّم محفوظ على الجهاز.</p><progress id="kitProgress" max="10" value="0"></progress>
 ${steps.map(([n,t],i)=>`<label class="step"><input type="checkbox" id="kit${i}"><span><strong>${i+1}. ${n}</strong><p>${t}</p></span></label>`).join('')}
 <h3>٣ · أطراف كل سلك</h3><p>الجدول مطابق لمخطط الهاردوير في المعمل. مفتاح الفصل والفيوز والـ USB تجهيزات فعلية إضافية. أي طرف GND على Uno يصلح كمرجع مشترك.</p>
 ${table(p)}<h3>٤ · اختبار الأوامر</h3>
 <p>F أمام، B خلف، L شمال، R يمين، S توقف. الحروف A وC وD تنوّر ليدات الصالة والمروحة والمكتب، والحروف الصغيرة تطفيها. حرف ? يوقف الحركة ويطلب تعريف البرنامج.</p>
 <p class="warn">لا توصل أي جهاز 220V بالمشروع. لا تعتمد على الأمر البرمجي كفصل طوارئ. حماية التغذية وتيار التوقف وحرارة الدرايفر مش محسوبين بالكامل في المحاكاة.</p>
 <div class="actions">${anchor(refs.uno,'Uno')+anchor(refs.jumper,'الجمابر')+anchor(refs.chip,'L298')+anchor(refs.serial,'Web Serial')+anchor('https://www.youtube.com/watch?v='+yt.drive,'شرح الدرايفر على YouTube')}</div></div>`,true);
 document.querySelector('dialog').scrollTop=0;
 const boxes=steps.map((_,i)=>$('kit'+i)),sync=()=>{$('kitProgress').value=boxes.filter(t=>t.checked).length};
 boxes.forEach(t=>{try{t.checked=localStorage.getItem('nabd-v1-'+t.id)==='1'}catch{}t.onchange=()=>{sync();try{localStorage.setItem('nabd-v1-'+t.id,t.checked?'1':'0')}catch{}}});sync();
 $('kitFile').onclick=()=>grab('NabdUSB.ino',physical);
 $('wireKit').onclick=()=>load(structuredClone(p));
 $('demoBot').onclick=launch;
 document.querySelectorAll('[data-study]').forEach(t=>t.onclick=()=>lesson(t.dataset.study,true))
}
import {parts as D} from './parts.js';
export function table(p){
 let end=s=>{let [i,k]=s.split(':'),piece=p.pieces.find(x=>x.id==i);return D[piece.k].name+' #'+i+' · '+k};
 return p.wires.map((w,j)=>`<div class="wireline" dir="ltr"><small>${j+1}</small><b>${end(w.a)}</b><i style="background:${w.color}"></i><b>${end(w.b)}</b></div>`).join('')
}
