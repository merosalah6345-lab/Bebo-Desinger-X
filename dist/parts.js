export const parts={},cats=['الكل','الأسلاك','أردوينو','حساسات','محركات','الطاقة','أساسيات','إخراج','قياس','تحكّم'];
const add=(id,cat,name,ar,tag,w,mw,mh,opt={})=>parts[id]={id,cat,name,ar,tag,w,h:w*mh/mw,nw:mw*96/25.4,nh:mh*96/25.4,...opt};
const custom=(id,cat,name,ar,w,h,p,opt={})=>add(id,cat,name,ar,null,w,w,h,{pins:p.map(([name,x,y])=>({name,x,y})),...opt});
const pixels=(id,cat,name,ar,tag,w,nw,nh,opt)=>add(id,cat,name,ar,tag,w,nw*25.4/96,nh*25.4/96,opt);
const field=(label,v,min,max,step=1)=>({label,v,min,max,step});
const pct=field('المستوى %',50,0,100);
add('uno',2,'Arduino Uno R3','أردوينو أونو','arduino-uno',340,72.58,53.34,{avr:true});
add('nano',2,'Arduino Nano','أردوينو نانو','arduino-nano',240,44.9,17.8,{avr:true});
add('mega',2,'Mega 2560','أردوينو ميجا','arduino-mega',494,102.66,50.8);
add('hc',3,'HC-SR04','حساس مسافة','hc-sr04',214,45,25,field('المسافة بالسم',85,2,400));
add('servo',4,'Servo SG90','سيرفو ١٨٠ درجة','servo',222,45,31.63,{props:{angle:35,hornColor:'#eee'}});
pixels('stepper',4,'NEMA 17','محرك خطوة','stepper-motor',180,164,179,{props:{size:17,arrow:'white'}});
pixels('led',7,'LED','ليد أحمر','led',68,40,50,{vf:1.9,color:'red'});
add('res',6,'Resistor','مقاومة','resistor',152,15.645,3,field('المقاومة بالأوم Ω',330,0.1,1e8,.1));
add('pot',6,'Potentiometer','مقاومة متغيرة 10kΩ','potentiometer',104,20,20,pct);
add('btn',9,'Push Button','زر ضغط','pushbutton',105,17.802,12,{toggle:true});
const term=[['+',39,116],['-',91,116]];
custom('tt',4,'TT Motor','محرك عجلة DC',130,116,term,{motor:6});
custom('pack',5,'Battery 7.4V','بطارية ليثيوم 2S',168,105,[['+',58,0],['-',110,0]],{...field('الجهد V',7.4,6,8.4,.1),amps:2,style:'pack'});
custom('bridge',4,'L298N','درايفر محركين',212,202,[['ENA',8,34],['IN1',8,60],['IN2',8,86],['IN3',8,112],['IN4',8,138],['ENB',8,164],['OUT1',200,30],['OUT2',200,62],['OUT3',200,134],['OUT4',200,166],['VS',73,190],['GND',107,190],['5V',141,190]],{jump:true});
add('pir',3,'PIR HC-SR501','حساس حركة','pir-motion-sensor',132,24,24.448,{toggle:true});
add('light',3,'LDR Module','حساس إضاءة','photoresistor-sensor',208,45.95,16.267,{...pct,sensor:true});
add('ntc',3,'NTC 10K','حساس حرارة','ntc-temperature-sensor',170,35.826,19,{...field('الحرارة °C',25,-20,105),sensor:true});
add('dht',3,'DHT22','حرارة ورطوبة','dht22',82,15.1,30.885,{...field('الحرارة °C',25,-40,80),hum:55});
add('gas',3,'MQ-2','حساس غاز','gas-sensor',182,36.232,16.617,{...pct,sensor:true});
add('flame',3,'Flame Sensor','حساس لهب','flame-sensor',215,52.904,16.267,{...pct,sensor:true});
add('sound',3,'KY-038','حساس صوت','big-sound-sensor',180,37.056,13.346,{...pct,sensor:true});
add('tilt',3,'Tilt Switch','حساس ميل','tilt-switch',120,23.4,14.7,{toggle:true});
add('joy',9,'Joystick','عصا تحكّم','analog-joystick',145,27.2,31.8,{...field('المحور الأفقي %',50,0,100),yval:50,toggle:true});
add('switch',9,'Slide Switch','مفتاح منزلق','slide-switch',74,8.5,9.23,{toggle:true});
add('buzz',7,'Buzzer','جرس نشط','buzzer',95,17,20);
pixels('rgb',7,'RGB LED','ليد متعدد الألوان','rgb-led',64,42.129,72.582);
add('seg',7,'7-Segment','شاشة كاثود مشترك','7segment',88,12.7,20.5,{props:{digits:1,pins:'top'}});
for(let [color,name,ar,vf] of [['green','Green','أخضر',2.2],['blue','Blue','أزرق',3.1],['orange','Orange','برتقالي',2.1],['white','White','أبيض',3.2]])pixels(color,7,name+' LED','ليد '+ar,'led',68,40,50,{vf,color,props:{color}});
custom('dc',4,'DC Motor','محرك تيار مستمر',130,116,term,{motor:12});
for(let [id,n,ar,v,a,style] of [['psu','DC Supply','باور سبلاي متغير',5,3,'psu'],['a12','Adapter 12V','أدابتور ٢ أمبير',12,2,'adapter'],['a5','Adapter 5V','أدابتور ٣ أمبير',5,3,'adapter'],['usb','USB 5V','تغذية يو إس بي',5,1,'usb'],['b9','Battery 9V','بطارية ٩ فولت',9,.5,'9v'],['aa','AA Cell','بطارية قلم',1.5,1,'aa'],['li','18650','خلية ليثيوم',3.7,2,'aa'],['bat12','Battery 12V','بطارية رصاص',12,5,'pack'],['b3','CR2032','بطارية زر',3,.02,'coin']])custom(id,5,n,ar,168,105,[['+',58,0],['-',110,0]],{...field('الجهد V',v,.1,36,.1),amps:a,style});
for(let [id,name,ar,opt] of [['diode','1N4007','دايود',{vf:.7}],['sch','1N5819','شوتكي',{vf:.35}],['cap','Capacitor','مكثف إلكتروليتي',field('السعة µF',100,0.1,1000000,.1)],['cer','Ceramic','مكثف سيراميك',field('السعة µF',.1,.001,1000,.001)],['ind','Inductor','ملف',field('الحث mH',100,.01,10000,.01)],['ldr','Photoresistor','مقاومة ضوئية',pct],['fuse','Fuse','فيوز',field('حد التيار A',1,.01,10,.01)]])custom(id,6,name,ar,122,62,[[opt.vf?'A':'+',0,31],[opt.vf?'C':'-',122,31]],opt);
for(let [id,n,ar] of [['volt','Voltmeter','فولتميتر'],['amp','Ammeter','أميتر'],['scope','Oscilloscope','راسم إشارة']])custom(id,8,n,ar,168,114,[['+',49,114],['-',119,114]]);
for(let [id,n,ar] of [['temp','LM35','حرارة تماثلي'],['water','Water Level','مستوى المياه'],['soil','Soil Moisture','رطوبة التربة'],['ir','IR Obstacle','حساس اقتراب'],['hall','Hall Sensor','حساس مغناطيسي'],['rain','Rain Sensor','حساس مطر'],['touch','TTP223','حساس لمس']])custom(id,3,n,ar,105,130,[['VCC',25,126],['OUT',52,126],['GND',79,126]],['ir','hall','touch'].includes(id)?{toggle:true,sensor:true}:{sensor:true,...(id==='temp'?field('الحرارة °C',25,0,150):pct)});
const rows=(l,r,w)=>[...l.map((n,i)=>[n,9,14+i*22]),...r.map((n,i)=>[n,w-9,14+i*22])];
for(let k of ['drv','a4988'])custom(k,4,k==='drv'?'DRV8825':'A4988','درايفر ستيبر',146,182,rows(['EN','M0','M1','M2','RESET','SLEEP','STEP','DIR'],['VMOT','GND','B2','B1','A1','A2',k==='drv'?'FAULT':'VDD','GND2'],146),{driver:true});
custom('relay',9,'Relay 5V','ريلاي نشط مرتفع',165,92,[['VCC',6,15],['IN',6,46],['GND',6,77],['NO',156,15],['COM',156,46],['NC',156,77]]);
for(let [k,n,ar] of [['npn','BC547','ترانزستور NPN'],['mos','IRLZ44N','ترانزستور MOSFET']])custom(k,6,n,ar,110,113,(k==='npn'?['C','B','E']:['G','D','S']).map((x,i)=>[x,25+i*30,112]));
let bp=[];for(let i=0;i<17;i++)for(let j=0;j<10;j++)bp.push(['abcdefghij'[j]+(i+1),18+i*16,17+j*16+(j>=5?22:0)]);
custom('bread',6,'Breadboard','لوحة تجارب ١٧٠ نقطة',292,200,bp);
for(let [id,name,ar,volt,d,a] of [['every','Nano Every','نانو إيفري',5,14,8],['r4','Uno R4 Minima','أونو آر ٤',5,14,6],['wifi','Uno R4 WiFi','أونو واي فاي',5,14,6],['micro','Arduino Micro','أردوينو مايكرو',5,14,6],['leo','Leonardo','ليوناردو',5,14,6],['due','Arduino Due','أردوينو ديو',3.3,54,12],['ble','Nano 33 BLE','نانو بلوتوث',3.3,14,8],['esp','Nano ESP32','نانو إي إس بي',3.3,14,8],['pro','Pro Mini 5V','برو ميني',5,14,8]]){
 let names=['GND',volt===5?'5V':'3.3V',...Array.from({length:d},(_,i)=>''+i),...Array.from({length:a},(_,i)=>'A'+i)],m=Math.ceil(names.length/2),w=m*15+15;
 custom(id,2,name,ar,w,['r4','wifi','leo','due'].includes(id)?156:94,names.map((x,i)=>[x,(i%m+1)*15,i<m?9:(['r4','wifi','leo','due'].includes(id)?147:85)]),{volt});
}
export const colors=['#e24444','#252e42','#16a66f','#2876ee','#f2b51c','#ee7626','#9652d6','#ec4990','#16b8ce','#936849'];
colors.forEach((color,i)=>custom('wire'+i,1,'Jumper Wire','سلك '+['أحمر','أسود','أخضر','أزرق','أصفر','برتقالي','بنفسجي','وردي','سماوي','بني'][i],128,62,[],{color}));
export function setupParts(){
 for(let d of Object.values(parts)){
 if(!d.tag)continue;
 if(d.base&&d.base!=='stepper'){d.pins=parts[d.base].pins;continue}
 if(d.base==='stepper'){let mm={8:20.4,11:28.2,14:35.2,17:42.3,23:57.3}[d.props.size];d.nw=(mm+1)*96/25.4;d.nh=(mm+5)*96/25.4;d.h=d.w*d.nh/d.nw}
 const el=document.createElement('wokwi-'+d.tag);Object.assign(el,d.props||{});
 d.pins=el.pinInfo.map(({name,x,y})=>({name,x:x*d.w/d.nw,y:y*d.w/d.nw}));
 }
}

add('lcd',7,'LCD 1602 I²C','شاشة ١٦ × ٢','lcd1602',332,80,36,{lcd:16,props:{pins:'i2c'}});
add('lcd4',7,'LCD 2004 I²C','شاشة ٢٠ × ٤','lcd2004',370,94.05,47.5,{lcd:20,props:{pins:'i2c'}});
add('pulse',3,'Pulse Sensor','حساس نبض','heart-beat-sensor',130,23.4,20.943,{sensor:true,...field('نبضة في الدقيقة',72,30,210)});
add('slide',6,'Slide Pot','مقاومة منزلقة 10kΩ','slide-potentiometer',195,55,29,pct);
add('dev',2,'ESP32 DevKit V1','لوحة تحكّم ESP32','esp32-devkit-v1',165,28.2,54.053,{volt:3.3});
for(let [k,label] of Object.entries({AND:'و',OR:'أو',XOR:'أو الحصرية',NOT:'عكس',NAND:'عكس و',NOR:'عكس أو',XNOR:'تكافؤ'}))custom(k,9,k+' Gate','بوابة '+label,134,95,[['VCC',67,6],['GND',67,89],['Y',128,47],...(k==='NOT'?[['A',6,47]]:[['A',6,29],['B',6,65]])],{gate:true});
for(let [k,reg] of [['L7805',5],['L7812',12],['AMS1117',3.3]])custom(k,5,k,'منظم جهد '+reg+'V',110,113,(k==='AMS1117'?['GND','OUT','IN']:['IN','GND','OUT']).map((n,i)=>[n,25+30*i,112]),{reg});

custom('analog',3,'Analog Sensor','حساس تماثلي مخصص',105,130,[['VCC',25,126],['OUT',52,126],['GND',79,126]],{sensor:true,...pct});
custom('digital',3,'Digital Sensor','حساس رقمي مخصص',105,130,[['VCC',25,126],['OUT',52,126],['GND',79,126]],{sensor:true,toggle:true});
custom('ground',6,'Ground','أرضي مشترك',64,57,[['GND',32,0]]);
import {expand} from './expansion.js';expand(parts,custom,field);
