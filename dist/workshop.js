import {addField} from "./field.js";
import {parts as D,colors} from './parts.js';
import {codes} from './demos.js';
export const blueprints=[];
export function buildGallery(project,piece){
 const add=(category,title,tip,template,setup)=>{
 const p=project(template),parts=p.pieces,w=p.wires;
 const put=(k,x,y,v)=>{const t=piece(k,x,y,parts.length+1);if(v!==undefined)t.v=v;parts.push(t);return t};
 const connect=(a,pin,b,pin2,c=1,via=[])=>w.push({a:a.id+':'+pin,b:b.id+':'+pin2,color:colors[c],via});
 const u=parts[0]||put('uno',0,215);
 const W=(n,b,m,c=2,via=[])=>connect(u,n,b,m,c,via);
 const power=p=>{W('5V',p,'VCC',0);W('GND.2',p,'GND',1)};
 function input(k,pin='A0',x=455,y=322){
 let t=put(k,x,y);
 power(t);W(pin,t,k==='light'?'AO':D[k].tag==='potentiometer'||k==='slide'?'SIG':k==='gas'||k==='sound'||k==='flame'?'AOUT':'OUT',3);
 return t;
 }
 function lamp(k='led',pin=13,j=0){
 let r=put('ohm330',414,14+120*j),l=put(k,672,120*j-24);
 W(pin,r,1,[2,5,6][j%3],[[155+(13-pin)*12,28+120*j]]);
 connect(r,2,l,'A',0);W('GND.3',l,'C',1,[[222,533],[790+j*15,533],[790+j*15,70+120*j],[697,70+120*j]]);
 }
 function relay(){
 const t=put('relay',456,92),s=put('a5',698,320),m=put('dc',771,46);
 power(t);W(12,t,'IN',5);connect(s,'+',t,'COM',0);connect(t,'NO',m,'+',2);connect(s,'-',m,'-');
 }
 function servo(){
 let s=put('servo',567,12),a=put('a5',641,394);
 W(9,s,'PWM',5,[[202,114]]);W('GND.3',a,'-',1,[[222,525],[564,525],[564,344],[751,344]]);connect(a,'-',s,'GND',1);connect(a,'+',s,'V+',0);
 }
 const sketch=(pins,body,top='',init='')=>p.code=top+'\nvoid setup() {\n  Serial.begin(9600);\n'+pins.map(n=>'  pinMode('+n+', OUTPUT);').join('\n')+'\n'+init+'\n}\n\nvoid loop() {\n  '+body.replaceAll('\n','\n  ')+'\n}\n';
 setup({p,parts,u,w,put,connect,W,power,input,lamp,relay,servo,sketch});
 p.title=title;p.guide=tip;p.lesson='lab'+(blueprints.length+1);
 blueprints.push({id:p.lesson,category,title,tip,p});
 };
 const motor=codes.car.split('void setup')[0],driveInit='  for (int pin=4; pin<=7; pin++) pinMode(pin, OUTPUT);';
 add('الروبوتات','نَبْض · روبوت البيت الذكي','اتكلم أو اكتب أمرًا. راقب وصوله إلى الأردوينو وتغيّر حركة الروبوت أو أجهزة البيت.','car',({put,power,W,sketch})=>{
 let voice=put('voice',68,-166),hub=put('home',407,-166);
 W('5V',voice,'VCC',0,[[198,392],[-52,392],[-52,-153]]);
 W('GND.1',voice,'GND',1,[[143,18],[15,18],[15,-133]]);
 W(0,voice,'TX',2,[[317,-26],[32,-26],[32,-113]]);
 W(1,voice,'RX',3,[[305,-10],[49,-10],[49,-93]]);
 W('5V',hub,'VCC',0,[[198,392],[-52,392],[-52,-206],[359,-206],[359,-153]]);
 W('GND.1',hub,'GND',1,[[143,18],[335,18],[335,-133]]);
 ['LIGHT','FAN','DESK'].forEach((n,i)=>W(10+i,hub,n,4+i,[[190-i*12,-113+20*i]]));
 sketch([10,11,12],`if (Serial.available()) {
  char cmd=Serial.read();
  switch (cmd) {
    case 'F': drive(1,1); break;
    case 'B': drive(-1,-1); break;
    case 'R': drive(1,-1); break;
    case 'L': drive(-1,1); break;
    case 'S': drive(0,0); break;
    case 'A': case 'a': digitalWrite(10,cmd=='A'); break;
    case 'C': case 'c': digitalWrite(11,cmd=='C'); break;
    case 'D': case 'd': digitalWrite(12,cmd=='D'); break;
  }
  if (cmd=='L'||cmd=='R') until=millis()+395;
  if (cmd=='F'||cmd=='B') until=millis()+1500;
  Serial.println(cmd);
}
if (until && (long)(millis()-until)>=0) {
  drive(0,0); until=0;
}`,motor+'unsigned long until=0;',driveInit);
 });
 const measurements=[
 ['sense0','تشغيل التهوية مع الحرارة',30,'fan'],['sense1','مراقبة سخونة سطح',60,'alarm'],['sense2','ترمومتر بعقرب متحرك',40,'servo'],['sense3','درجة الحرارة بالفهرنهايت',80,'bar'],['sense4','إنذار زيادة تيار الحمل',3.2,'alarm'],['sense5','مؤشر اتجاه التيار',0,'dual'],['sense6','مقياس التيار بعقرب',10,'servo'],['sense7','تنبيه هبوط ضغط الهواء',28,'low'],['sense8','ميزان لفرز الطرود',12,'dual'],['sense9','شفاط يعمل بالرطوبة',62,'fan'],['sense10','حماية من الرياح الشديدة',18,'alarm'],['sense11','مؤشر الطاقة الشمسية',400,'bar'],['sense12','مؤشر ضعف تدفق الماء',6,'low'],['sense13','مؤشر عكارة الماء',80,'dual'],['sense14','مقارنة الحموضة والتعادل',7,'dual'],['sense15','جرس ارتفاع مؤشر UV',7,'alarm'],['sense16','إنذار اهتزاز ماكينة',55,'alarm'],['sense17','قفاز يحرك إصبعًا آليًا',90,'servo'],['sense18','مؤشر قوة القبضة',35,'bar'],['sense19','تهوية حسب تركيز CO₂',900,'fan'],['sense20','تشغيل مرشّح الغبار',90,'fan'],['sense23','مستويات خزان الماء',85,'bar'],['sense25','مؤشر سرعة عمود دوّار',1800,'servo'],['sense26','تحذير هبوط جهد بطارية',11,'low']];
 const horn=`void rotateTo(int angle) {
  int us=map(constrain(angle,0,180),0,180,1000,2000);
  digitalWrite(9,HIGH);
  delayMicroseconds(us);
  digitalWrite(9,LOW);
  delay(18);
}\n`;
 for(let [k,t,limit,mode] of measurements){
 const d=D[k],label=d.ar;
 add('القياس والاستشعار',t,'غيّر قيمة '+label+' من خصائص الحساس. '+(mode==='servo'?'تابع زاوية المؤشر.':mode==='bar'?'الإضاءة بتزيد على ثلاث مراحل.':'عتبة التجربة '+limit+' '+d.unit+'.')+' القراءة في Serial Monitor. القيم للتدريب فقط.','blank',({input,servo,lamp,relay,sketch,put,W})=>{
 input(k,'A0',426,383);
 let pins=[],task='';
 if(mode==='fan'){relay();pins=[12];task='digitalWrite(12, reading > '+limit+');'}
 if(mode==='servo'){servo();pins=[9];task='rotateTo(map(raw,0,1023,0,180));'}
 if(mode==='alarm'){let buz=put('buzz',490,189);W(11,buz,2,5);W('GND.1',buz,1,1);lamp();pins=[13,11];task='bool alert = reading > '+limit+';\ndigitalWrite(13,alert);\ndigitalWrite(11,alert);'}
 if(mode==='low'){lamp('orange');pins=[13];task='digitalWrite(13,reading < '+limit+');'}
 if(mode==='dual'){lamp('green');lamp('led',12,1);pins=[13,12];task='digitalWrite(13,reading <= '+limit+');\ndigitalWrite(12,reading > '+limit+');'}
 if(mode==='bar'){['green','orange','led'].forEach((c,j)=>lamp(c,13-j,j));pins=[13,12,11];task=pins.map((n,i)=>'digitalWrite('+n+', reading >= '+(limit*(.5+i*.5)).toFixed(2)+');').join('\n')}
 sketch(pins,`int raw=analogRead(A0);
float volts=raw*5.0/1023;
float reading=(volts-${d.bias})/${d.gain}+${d.offset};
Serial.println(reading);
${task}${mode==='servo'?'':'\ndelay(70);'}`,mode==='servo'?horn:'')
 })
 }
 const triggers=[
 ['detect0','إنذار باب المخزن','alarm'],['detect1','إيقاف عند نهاية المشوار','reverse'],['detect2','مضخة خزان بعوّامة','reverse'],['detect3','عدّاد عبور شعاع','count'],['detect4','تبديل المصباح بالطرق','flip'],['detect5','تنبيه تسرّب تحت الحوض','alarm'],['detect7','كشف الخط الأسود','led'],['detect9','إغلاق نافذة عند المطر','servo'],['detect11','مؤشر إشغال مقعد','led'],['detect14','تشغيل بالدواسة','motor'],['detect17','جرس دخول بالضغط','alarm'],['detect18','تبديل الإضاءة بالتصفيق','flip']];
 for(let [k,t,mode] of triggers)add('التحكم الرقمي',t,'بدّل حالة '+D[k].ar+' أثناء التشغيل. '+({flip:'كل نبضة تغيّر حالة الضوء.',count:'تابع العدّ في Serial Monitor.',reverse:'تفعيل الحساس يوقف الموتور.',motor:'الموتور يعمل مع تفعيل الدواسة.',servo:'راقب زاوية النافذة.'}[mode]||'لاحظ استجابة المؤشر.'),'blank',({input,servo,lamp,relay,sketch,put,W})=>{
 input(k,2,425,350);
 let task='digitalWrite(13,signal);',pins=[13];
 if(['motor','reverse'].includes(mode)){relay();task='digitalWrite(12,'+(mode==='motor'?'':'!')+'signal);';pins=[12]}
 else if(mode==='servo'){servo();pins=[9];task='rotateTo(signal ? 0 : 100);'}
 else{lamp(mode==='alarm'?'led':'green');if(mode==='alarm'){let b=put('buzz',531,177);W(11,b,2,5);W('GND.1',b,1,1);task+='\ndigitalWrite(11,signal);';pins.push(11)}
 if(mode==='flip')task='digitalWrite(13,count%2);';
 }
 sketch(pins,`bool signal=digitalRead(2);
if (signal && !previous) {count++; Serial.println(count);}
previous=signal;
${task}
delay(5);`,'// '+D[k].name+'\nint count=0;\nbool previous=false;\n'+(mode==='servo'?horn:''),'  pinMode(2,INPUT);')
 });
 const displays=[['pot','ضبط نسبة السطوع','Dimmer %',100],['light','قياس الإضاءة على الشاشة','Light %',100],['soil','محطة رطوبة التربة','Soil %',100],['water','شاشة مستوى الماء','Water %',100],['sense26','فولتميتر رقمي بشاشة','DC volts',25],['sense25','عداد لفات الماكينة','Speed rpm',5000],['sense8','ميزان رقمي بشاشة','Weight kg',50],['sense12','عرض تدفق السائل','Flow L/min',60]];
 for(let [k,t,label,max] of displays)add('الشاشات',t,'حرّك منزلق '+D[k].ar+' وشاهد القيمة على شاشة I²C.','lcd',({p,input})=>{
 input(k,'A0',120,541);
 p.code=codes.lcd.replace('Hello, VoltLab!',label).replace('void loop() {}',`void loop() {
  sendLCD(0xc0,0);
  int value=map(analogRead(A0),0,1023,0,${max});
  char number[8];
  itoa(value,number,10);
  for (int i=0;number[i];i++) sendLCD(number[i],1);
  for (int i=0;i<5;i++) sendLCD(' ',1);
  delay(120);
}`);
 });
 const paths=[
 ['دوران حول المركز',[[1,-1,1550],[0,0,350]]],['مناورة رجوع للركن',[[-1,-1,900],[-1,0,490],[-1,-1,650],[0,0,700]]],['مسار متعرّج',[[1,1,600],[1,0,380],[1,1,600],[0,1,380]]],['دوران نصف لفة',[[1,1,1050],[1,-1,790],[0,0,350]]],['مربع بالتفاف محوري',[[1,1,1400],[1,-1,395]]],['مسار مستطيل',[[1,1,1900],[1,-1,394],[1,1,920],[1,-1,394]]],['قيادة متقطعة',[[1,1,310],[0,0,540]]],['تقدّم واختبار الرجوع',[[1,1,1350],[0,0,200],[-1,-1,1350],[0,0,450]]],['معايرة كل عجلة',[[1,0,500],[-1,0,500],[0,1,500],[0,-1,500]]],['قيادة على شكل مثلث',[[1,1,1470],[1,-1,526]]]];
 for(const [title,stages] of paths)add('العربيات',title,'شغّل المحاكاة وشاهد مسار العجلتين. عدّل فترات الحركة في الكود لتغيير المسار.','car',({sketch})=>sketch([],stages.map(([a,b,n])=>'drive('+a+','+b+'); delay('+n+');').join('\n'),motor,driveInit));
 const steps=[['طاولة فهرسة رباعية',50,1,9],['نقل خطي ترددي',130,2,6],['ماسح بزاوية ٦٠ درجة تقريبًا',33,2,12],['عدّاد خطوات بطيء',1,1,140],['تغذية لولبية مستمرة',200,1,4],['نصف خطوة في اتجاهين',200,2,5]];
 steps.forEach(([title,n,dirs,ms],i)=>add('محركات الخطوة',title,'يتحرّك المحرك '+n+' نبضة في كل مرحلة. تابع إشارة DIR وموضع الملفين.','step',({p,parts,W})=>{
 if(i===5)W('5V',parts[1],'M0',2);
 p.code=codes.step.replace('dir<2','dir<'+dirs).replace('step<100','step<'+n).replace('delay(14)','delay('+ms+')').replace('delay(300)','delay('+(i===4?0:240)+')').replace('full steps',i===5?'half steps':'full steps')
 }));
 const sweeps=[['ذراع تحكم يدوي','pot','map(raw,0,1023,0,180)'],['بوابة اقتراب','ir','raw > 512 ? 100 : 5'],['ماسح يمين وشمال',null,'abs(180-(int)((millis()/9)%360))'],['ستارة تتبع الضوء','light','map(raw,0,1023,165,15)'],['حاجز لموقف السيارات','detect11','raw > 512 ? 20 : 115'],['مقبض بثلاث وضعيات','slide','raw<340 ? 0 : raw<680 ? 90 : 180']];
 for(let [name,k,formula] of sweeps)add('السيرفو',name,k?'غيّر '+D[k].ar+' وتابع حركة الذراع.':'شاهد المسح التلقائي بين ٠ و١٨٠ درجة.','blank',({input,servo,sketch})=>{if(k)input(k,'A0',413,341);servo();sketch([9],(k?'int raw=analogRead(A0);\n':'')+'int position='+formula+';\nrotateTo(position);\nSerial.println(position);',horn)});
 const lights=[['إشارة مرور',[1,2,4,2],[1200,350,1100,350]],['مؤشر عدّ ثنائي',[0,1,2,3,4,5,6,7]],['إنارة متحركة',[1,2,4,2]],['إشارة تحذير مزدوجة',[1,0,1,0,4,0,4,0]],['منارة استغاثة',[7,0,7,0,7,0,7,0,7,0,7,0,7,0,7,0,7,0],[100,100,100,100,100,300,300,100,300,100,300,300,100,100,100,100,100,600]],['عداد تنازلي ثلاثي',[7,3,1,0],[700,700,700,900]],['مؤشر إقلاع متدرّج',[0,1,3,7,0]],['إضاءة بالتبادل',[5,2,5,2,0]],['اختبار المصابيح',[1,0,2,0,4,0,7,0]],['عداد جراي',[0,1,3,2,6,7,5,4]]];
 for(let [title,sequence,times] of lights)add('إشارات وإضاءة',title,'تابع تتابع المخارج 13 و12 و11، وغيّر مدة كل حالة في الكود.','blank',({lamp,sketch})=>{
 ['led','orange','green'].forEach((k,i)=>lamp(k,13-i,i));
 sketch([13,12,11],sequence.map((v,i)=>'show('+v+'); delay('+(times?.[i]||300)+');').join('\n'),'void show(int bits) {\n  for(int i=0;i<3;i++) digitalWrite(13-i, (bits>>i)&1);\n}\n')
 });
 for(let [k,title,k2] of [['AND','تشغيل بشرطين'],['OR','طلب من مفتاحين'],['XOR','سلم بمفتاحين'],['NAND','منع التزامن'],['NOR','كشف غياب الإشارتين'],['XNOR','مقارنة حالتين'],['NOT','عاكس منطقي'],['XOR','اختبار تساوي بعاكس','NOT'],['AND','إنذار عند غياب شرط','NOT'],['OR','تشغيل عندما يكون المفتاحان مغلقين على الأرضي','NOT']]){
 add('المنطق الرقمي',title,'بدّل حالة المفاتيح من خصائصها وراجع الجهد على Y.','blank',({p,put,connect:c})=>{
 p.pieces.length=0;
 let b=put('psu',12,305),a=put(k,338,120),r=put('ohm470',757,130),l=put('green',975,78),v=put('volt',722,320);
 const power=g=>{c(b,'+',g,'VCC',0);c(b,'-',g,'GND')};power(a);
 for(let i=0;i<(k==='NOT'?1:2);i++){let sw=put('switch',60+i*141,i*112);c(b,'+',sw,'3',0);c(b,'-',sw,'1');c(sw,'2',a,i?'B':'A',i?5:3)}
 if(k2){let g=put(k2,536,120);power(g);c(a,'Y',g,'A',2);a=g}
 c(a,'Y',r,1,2);c(r,2,l,'A',0);c(l,'C',b,'-');c(v,'+',a,'Y',3);c(v,'-',b,'-')
 });
 }
 const circuits=[['توصيل المقاومات على التوالي','ohm220','ohm470'],['تقسيم الجهد للنصف','ohm1000','ohm1000'],['مجزئ جهد ٣٫٣ فولت','ohm1000','ohm2000'],['مقاومتان على التوازي','ohm1000','ohm4700',1],['تقاسم التيار بين فرعين','ohm330','ohm330',1],['شحن مكثف تدريجي','ohm10000','ely100_16'],['مرشح RC بطيء','ohm22000','ely220_16'],['قياس عتبة دايود','ohm1000','d1N4148'],['مقارنة هبوط شوتكي','ohm1000','dSS14'],['مثبّت زينر ٣٫٣ فولت','ohm220','z3.3',2],['مقاومة ضوئية مع مقسّم','ohm10000','ldr'],['استجابة ملف لدخل مستمر','ohm100','coil9.1'],['تحديد تيار ليد أزرق','ohm470','blue']];
 for(let [title,k,l,mode] of circuits)add('دوائر القياس',title,'غيّر جهد المصدر. تابع تيار الدائرة وفرق الجهد بين طرفي العنصر الثاني في القياسات.','blank',({p,put,connect:c})=>{
 p.pieces.length=0;let b=put('psu',30,296),r=put(k,231,97),t=put(l,546,79),a=put('amp',803,116),v=put(l.startsWith('ely')?'scope':'volt',485,320);
 let [n,m]=D[l].tag==='resistor'?['1','2']:D[l].vf?['A','C']:['+','-'];if(mode===2)[n,m]=[m,n];
 c(b,'+',r,1,0);if(mode===1){c(b,'+',t,n,0);c(r,2,a,'+',2)}else c(r,2,t,n,2);
 c(t,m,a,'+',5);c(a,'-',b,'-',1,[[922,508],[140,508]]);c(v,'+',t,n,3);c(v,'-',t,m);
 });
 addField(add);return blueprints;
}
