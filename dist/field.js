import {codes} from './demos.js';
const docs=["https://docs.arduino.cc/built-in-examples/basics/AnalogReadSerial/","https://docs.arduino.cc/built-in-examples/basics/DigitalReadSerial/","https://docs.arduino.cc/built-in-examples/digital/BlinkWithoutDelay/","https://docs.arduino.cc/built-in-examples/digital/Button/","https://docs.arduino.cc/built-in-examples/digital/Debounce/","https://docs.arduino.cc/built-in-examples/digital/InputPullupSerial/","https://docs.arduino.cc/built-in-examples/digital/StateChangeDetection/","https://docs.arduino.cc/built-in-examples/analog/AnalogInOutSerial/","https://docs.arduino.cc/built-in-examples/analog/AnalogInput/","https://docs.arduino.cc/built-in-examples/analog/Smoothing/","https://docs.arduino.cc/built-in-examples/control-structures/Arrays/","https://docs.arduino.cc/built-in-examples/control-structures/ForLoopIteration/","https://docs.arduino.cc/built-in-examples/control-structures/SwitchCase/","https://docs.arduino.cc/built-in-examples/control-structures/ifStatementConditional/","https://docs.arduino.cc/built-in-examples/display/BarGraph/","https://docs.arduino.cc/built-in-examples/control-structures/WhileStatementConditional/"];
export const refs={
drive:'https://howtomechatronics.com/tutorials/arduino/arduino-dc-motor-control-tutorial-l298n-pwm-h-bridge/',
jumper:'https://lastminuteengineers.com/l298n-dc-stepper-driver-arduino-tutorial/',
chip:'https://www.st.com/en/motor-drivers/l298.html',
radar:'https://howtomechatronics.com/projects/arduino-radar-project/',
sonic:'https://randomnerdtutorials.com/complete-guide-for-ultrasonic-sensor-hc-sr04/',
park:'https://randomnerdtutorials.com/arduino-ultrasonic-sensor-with-leds-and-buzzer/',
temp:'https://learn.adafruit.com/experimenters-guide-for-metro/circ10-intro',
step:'https://www.makerguides.com/drv8825-stepper-motor-driver-arduino-tutorial/',
servo:'https://docs.arduino.cc/learn/electronics/servo-motors/',
uno:'https://docs.arduino.cc/hardware/uno-rev3/',
serial:'https://developer.chrome.com/docs/capabilities/serial/',
basic:'https://docs.arduino.cc/built-in-examples/',
polarity:'https://learn.sparkfun.com/tutorials/polarity'
};
export const yt={drive:'I7IFsQ4tQU8',radar:'H-1tqitwIco',park:'32hKTgKh2Wk',step:'9TsCbVWJvaY',pot:'PUte1cmJ44A',button:'XWL6Ydsmi0s'};
export const physical=`// NABD USB v1 | UNO R3, L298N. ENA/ENB jumpers OFF, 10k pulldowns.
// USB Serial 9600. One bounded pulse per command. No automatic restart.
const byte enA=8, enB=9, a1=7, a2=6, b1=5, b2=4;
unsigned long since;
bool moving=false;
void halt(){
  digitalWrite(enA, LOW); digitalWrite(enB, LOW);
  for(byte p=4;p<=7;p++) digitalWrite(p,LOW);
  moving=false;
}
void setup(){
  for(byte p=4;p<=12;p++){digitalWrite(p,LOW);pinMode(p,OUTPUT);}
  halt(); Serial.begin(9600);
  Serial.println("NABD-USB-1");
}
void loop(){
  if(moving && (unsigned long)(millis()-since)>=300) halt();
  if(!Serial.available()) return;
  char c=Serial.read();
  if(c=='?'){halt();Serial.println("NABD-USB-1");return;}
  if(c=='S'){halt();Serial.println("S");return;}
  if(c=='F'||c=='B'||c=='L'||c=='R'){
    if(moving)return;
    bool left=(c=='F'||c=='R'),right=(c=='F'||c=='L');
    digitalWrite(a1,left); digitalWrite(a2,!left);
    digitalWrite(b1,right); digitalWrite(b2,!right);
    since=millis(); moving=true;
    digitalWrite(enA,HIGH); digitalWrite(enB,HIGH);
  } else if(c=='A'||c=='a') digitalWrite(10,c=='A');
  else if(c=='C'||c=='c') digitalWrite(11,c=='C');
  else if(c=='D'||c=='d') digitalWrite(12,c=='D');
  else {halt();return;}
  Serial.println(c);
}`;
export function addField(add){
 const category='ورش موثّقة';
 const field=(title,ref,video,tip,template,make)=>add(category,title,tip,template,ctx=>{
 const p=ctx.p;
 p.source=typeof ref==='number'?docs[ref]:refs[ref];p.video=yt[video]||'';
 make(ctx)
 });
 field('نَبْض على أرض الواقع · USB','drive','drive','ارفع الكود على Uno. في المحاكي ابعت F أو S من نافذة Serial Monitor. افتح دليل البناء لتفاصيل الهاردوير.','car',({p,parts,W,connect,put})=>{
 const b=parts[1];b.jump=false;
 for(let j of [2,3]){parts[j].k='gear9_150';parts[j].alias=j===2?'Left':'Right'}
 Object.assign(parts[4],{k:'psu',v:9,amp:1});
 for(let j=0;j<2;j++){
 let pin=j?'ENB':'ENA',r=put('ohm10000',427+j*256,-132);
 W(8+j,b,pin,3+j,[[215+j*20,31+j*12],[405-j*15,31+j*12],[405-j*15,164+130*j]]);
 connect(b,pin,r,1,3+j,[[405-j*15,164+130*j],[405-j*15,-118]]);
 W('GND.1',r,2,1,[[143,-201],[579+j*256,-201]])
 }
 for(let j=0;j<3;j++){
 let r=put('ohm330',-308,52+126*j),l=put(['orange','green','blue'][j],-451,16+126*j);
 W(10+j,r,2,3+j,[[190-j*12,-17+j*19],[-46-j*17,-17+j*19],[-46-j*17,66+j*126]]);
 connect(r,1,l,'A',3+j);W('GND.3',l,'C',1,[[222,465],[-494,465],[-494,106+j*126],[-442,106+j*126]]);
 }
 p.usb=true;p.code=physical
 });
 const range=`long readCM(){
 digitalWrite(7,LOW); delayMicroseconds(4);
 digitalWrite(7,HIGH);delayMicroseconds(12);digitalWrite(7,LOW);
 long t=pulseIn(8,HIGH,27000);return t?t/58:-1;
}`;
 const sonar=({put,power,W})=>{let h=put('hc',497,415);power(h);W(7,h,'TRIG');W(8,h,'ECHO',3)};
 field('مساعدة الركن بثلاث مسافات','park','park','جرّب ١٠ و٣٠ و٨٠ سم. استبدلنا الجرس بإشارة حمراء، وبرتقالي للتنبيه وأخضر للمسافة الأكبر.','blank',ctx=>{
 sonar(ctx);['led','orange','green'].forEach((k,i)=>ctx.lamp(k,13-i,i));
 ctx.sketch([7,13,12,11],`long d=readCM();
Serial.println(d);
digitalWrite(13,d>=0&&d<=15);
digitalWrite(12,d>15&&d<=40);
digitalWrite(11,d>40);
delay(70);`,range)
 });
 field('ماسح راداري بالسيرفو','radar','radar','راقب الزاوية والمسافة في Serial Monitor. قياس واحد لكل زاوية، والمسافة في المحاكاة بتتحدد يدويًا.','sonar',({sketch})=>{
 sketch([7,9],`for(int i=0;i<5;i++){
  int pulse=map(angle,0,180,1000,2000);
  digitalWrite(9,HIGH); delayMicroseconds(pulse); digitalWrite(9,LOW); delay(18);
}
Serial.print(angle);Serial.print(',');Serial.println(readCM());
if(angle>=150||angle<=30)delta=-delta;
angle+=delta;`,range+'\nint angle=30,delta=-5;')
 });
 field('قياس المسافة بالسنتيمتر والبوصة','sonic','park','عدّل المسافة وشوف تحويل الوحدات. عند غياب الصدى هتشوف NO ECHO.','blank',ctx=>{
 sonar(ctx);ctx.sketch([7],`long d=readCM();
if(d<0)Serial.println("NO ECHO");
else{Serial.print(d);Serial.print(" cm | ");Serial.print(d/2.54);Serial.println(" in");}
delay(120);`,range)
 });
 field('ترمومتر رقمي TMP36','temp',null,'خرج TMP36 عند صفر مئوي حوالي 0.5V. غيّر الحرارة وتابع النتيجة بعد طرح الإزاحة.','blank',({input,sketch})=>{
 input('sense0');sketch([],`float v=analogRead(A0)*5.0/1023.0;
float c=(v-0.5)*100;
Serial.print(c);Serial.print(" C | ");Serial.print(c*1.8+32);Serial.println(" F");delay(200);`)
 });
 field('منصة نانو تتحرّك حول الصفر','step','step','الموضع الابتدائي صفر برمجي. المنصة تروح إلى +٢٠ ثم −٢٠. لازم معايرة فعلية لو مطلوب مرجع ميكانيكي.','step',({p})=>{
 p.code=`long pos=0, target=20;
void setup(){pinMode(2,OUTPUT);pinMode(3,OUTPUT);Serial.begin(9600);}
void loop(){
 int dir=target>pos?1:-1;
 digitalWrite(2,dir>0);delayMicroseconds(5);
 digitalWrite(3,HIGH);delayMicroseconds(5);digitalWrite(3,LOW);
 pos+=dir;delay(12);
 if(pos==target){Serial.println(pos);target=-target;delay(350);}
}`;
 });
 field('تجربة كل موتور على حدة','drive','drive','مع كل ضغطة على الزر اختبر عجلة لمدة ربع ثانية. ارفع العجلات عن الأرض قبل الاختبار.','car',({put,W,sketch})=>{
 let b=put('btn',77,478);W(2,b,'1.l');W('GND.3',b,'2.l',1);
 sketch([4,5,6,7],`if(!digitalRead(2)){
 drive(side,!side);delay(250);drive(0,0);
 while(!digitalRead(2)) delay(5);
 side=!side;delay(50);
}`,codes.car.split('void setup')[0]+'bool side=true;','pinMode(2,INPUT_PULLUP);')
 });
 field('تعتيم بإصبعين وزرين','digital','button','اضغط الزر المتصل بـ D2 لزيادة السطوع و D3 لتقليله. تابع النسبة في المنفذ التسلسلي. السطوع النبضي بصري تقريبي.','blank',({p,put,W,lamp,sketch})=>{
 p.source=docs[7];lamp('green',9);for(let i=0;i<2;i++){let b=put('btn',455+i*184,274);W(i+2,b,'1.l');W('GND.2',b,'2.l',1)}
 sketch([9],`level+=(!digitalRead(2)-!digitalRead(3))*15;
level=constrain(level,0,255);
analogWrite(9,level);Serial.println(level);delay(100);`,'int level=120;','pinMode(2,INPUT_PULLUP);pinMode(3,INPUT_PULLUP);')
 });
 const items=[
 ['قراءة المقبض الخام','p','كل لفة بتغيّر قيمة A0 من ٠ إلى ١٠٢٣.','Serial.println(analogRead(A0));delay(90);'],
 ['قراءة الزر بمقاومة سحب لأسفل','b','مقاومة 10k بتمنع المدخل من الطفو. الضغط يرفع المدخل إلى ١.','Serial.println(digitalRead(2));delay(50);'],
 ['وميض من غير إيقاف البرنامج','','باستخدام millis تقدر تتابع الوقت من غير delay.','if(millis()-stamp>=450){stamp=millis();lit=!lit;digitalWrite(13,lit);}'],
 ['لمبة بمفتاح نشط مرتفع','b','اضغط لتشغيل اللمبة. بنستخدم سحب خارجي للأرضي.','digitalWrite(13,digitalRead(2));'],
 ['تثبيت الضغطة ضد الاهتزاز','b','الزر لازم يفضل ثابت ٣٠ مللي ثانية قبل تبديل اللمبة.','int x=digitalRead(2);if(x!=last)stamp=millis();last=x;\nif(millis()-stamp>=30&&x!=stable){stable=x;if(x){lit=!lit;digitalWrite(13,lit);}}'],
 ['اختبار مقاومة السحب الداخلية','u','المدخل بيسجّل صفر وقت الضغط. تابع الرقم ولمبة البيان.','int n=digitalRead(2);Serial.println(n);digitalWrite(13,!n);delay(60);'],
 ['عدّاد ضغطات كل أربع مرات','b','راقب العداد. كل رابع ضغطة بتنور اللمبة حتى الضغطة اللي بعدها.','int x=digitalRead(2); if(x&&!last){count++; Serial.println(count);digitalWrite(13,count%4==0);}last=x;delay(30);'],
 ['تعتيم تناظري ومراقبة PWM','p','المقبض بيتحوّل لقيمة بين ٠ و٢٥٥. راقب الرقم لأن المحاكاة بتاخد عينات من النبضات.','int x=analogRead(A0);int duty=map(x,0,1023,0,255);analogWrite(9,duty);Serial.println(duty);delay(40);'],
 ['سرعة الوميض بمقاومة متغيرة','p','كل ما تزوّد المقاومة باتجاه التغذية يزيد زمن الانتظار.','int ms=map(analogRead(A0),0,1023,40,800);digitalWrite(13,HIGH);delay(ms);digitalWrite(13,LOW);delay(ms);'],
 ['فلترة الضوضاء بمتوسط متحرك','p','راقب القراءة اللحظية والمتوسط لآخر ٨ عينات عند تحريك المقبض.','int x=analogRead(A0);sum-=samples[idx];samples[idx]=x;sum+=x;idx=(idx+1)%8;Serial.print(x);Serial.print(",");Serial.println(sum/8);delay(80);'],
 ['نمط إضاءة باستخدام مصفوفة','m','عدّل ترتيب أرقام المخارج داخل المصفوفة.','int order[]={11,13,12,13};for(int pin:order){digitalWrite(pin,HIGH);delay(210);digitalWrite(pin,LOW);}'],
 ['ماسح ضوئي ذهاب وعودة','m','بتتحرك الإضاءة بين المخارج ١١ و١٣ بحلقة تكرار.','for(int i=11;i<=13;i++){digitalWrite(i,HIGH);delay(170);digitalWrite(i,LOW);}digitalWrite(12,HIGH);delay(170);digitalWrite(12,LOW);'],
 ['مفتاح اختيار بثلاث درجات','pm','كل تلت من مدى المقبض بيختار لون مختلف باستخدام switch.','int n=analogRead(A0)/342;for(int i=11;i<=13;i++)digitalWrite(i,LOW);switch(n){case 0:digitalWrite(11,HIGH);break;case 1:digitalWrite(12,HIGH);break;default:digitalWrite(13,HIGH);}delay(25);'],
 ['إنذار بتجاوز حد الضبط','p','اضبط عتبة التشغيل في شرط المقارنة. القيمة الابتدائية ٧٠٠.','int x=analogRead(A0);digitalWrite(13,x>700); Serial.println(x);delay(90);'],
 ['مؤشر مستوى بثلاث لمبات','pm','بسّطنا عدد الليدات إلى ثلاثة. جرّب عند صفر و٥٠ و١٠٠ بالمية.','int bars=map(analogRead(A0),0,1023,0,3);for(int i=0;i<3;i++)digitalWrite(11+i,i<bars);delay(35);'],
 ['معايرة الحساس أثناء الضغط','pb','أثناء الضغط لف المقبض على كامل مداه ثم اتركه. يعرض المنفذ النسبة من المدى الجديد.','while(digitalRead(2)){int x=analogRead(A0);lo=min(lo,x);hi=max(hi,x);delay(5);}if(hi-lo>5)Serial.println(constrain(map(analogRead(A0),lo,hi,0,100),0,100));else Serial.println("CALIBRATE");delay(100);']
 ];
 items.forEach(([name,kind,tip,body],i)=>field(name,i,kind.includes('p')?'pot':kind==='b'||kind==='u'?'button':null,tip,'blank',({lamp,put,connect,W,sketch})=>{
 const multi=kind.includes('m'),pull=kind.includes('b'),lampPins=multi?[11,12,13]:[0,1,9,15].includes(i)?[]:[i===7?9:13];
 lampPins.forEach((pin,j)=>lamp(['led','orange','green'][j],pin,j));
 if(kind.includes('p')){let a=put('pot',440,375);W('5V',a,'VCC',0);W('GND.2',a,'GND',1);W('A0',a,'SIG',3)}
 if(pull||kind==='u'){let b=put('btn',662,286);W(2,b,'1.l',2);W(pull?'5V':'GND.2',b,'2.l',pull?0:1);if(pull){let r=put('ohm10000',665,450);connect(b,'1.r',r,1,3);W('GND.2',r,2,1)}}
 sketch(lampPins,body,({2:'unsigned long stamp=0;bool lit=false;',4:'unsigned long stamp=0;bool lit=false;int last=0,stable=0;',6:'int last=0;unsigned long count=0;',9:'int samples[8]={},idx=0,sum=0;',15:'int lo=1023,hi=0;'})[i]||'',pull?'pinMode(2,INPUT);':kind==='u'?'pinMode(2,INPUT_PULLUP);':'')
 }));
}
