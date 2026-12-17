// Electrical presets use stable IDs. Each preset keeps the parameters of its underlying model.
export function expand(D,custom,field){
 const add=(base,id,name,ar,group,params={})=>{
 if(D[id])throw Error(id);
 D[id]={...D[base],id,base,name,ar,group,...params};
 };
 const e24=[10,11,12,13,15,16,18,20,22,24,27,30,33,36,39,43,47,51,56,62,68,75,82,91];
 const e12=e24.filter((_,i)=>!(i%2)),series=(arr,n,f=1)=>Array.from({length:n},(_,j)=>arr.map(x=>+(x*f*10**j).toPrecision(6))).flat();
 const fmt=(v,u)=>v>=1e6?+(v/1e6).toPrecision(6)+' M'+u:v>=1e3?+(v/1e3).toPrecision(6)+' k'+u:v+' '+u;
 const fixed=(k,id,n,ar,g,v,opt={})=>add(k,id,n,ar,g,{v,label:null,...opt});
 for(const v of series(e24,7,.01))fixed('res','ohm'+v,fmt(v,'Ω'),'مقاومة ¼ وات','مقاومات E24',v,{search:v+' ohm مقاومه resistor'});
 for(const v of series(e12,4,.1))for(let watts of [1,5])fixed('res','powerR'+watts+'_'+v,fmt(v,'Ω')+' · '+watts+'W','مقاومة قدرة','مقاومات قدرة',v,{watts,search:v+' ohm resistor'});
 for(const v of series(e12,6,.0000001))fixed('cer','ceramic'+v,v<.001?+(v*1e6).toPrecision(5)+' pF':+(v*1000).toPrecision(5)+' nF','مكثف سيراميك','سيراميك',v,{search:'capacitor'});
 for(const v of series(e12,4,.1))for(let rating of [16,25,50])fixed('cap','ely'+v+'_'+rating,v+'µF · '+rating+'V','مكثف قطبي','مكثفات قطبية',v,{rating,search:'capacitor '+v+' uf'});
 for(const v of series(e24,4,.0001))fixed('ind','coil'+v,v<1?+(v*1000).toPrecision(5)+' µH':v+' mH','ملف حث','ملفات',v,{search:'inductor'});
 for(const v of [100,200,500,1e3,2e3,4700,5e3,1e4,2e4,5e4,1e5,2e5,5e5,1e6])for(let k of ['pot','slide'])add(k,k+v,fmt(v,'Ω'),k==='pot'?'مقاومة دوّارة':'مقاومة منزلقة','مقاومات متغيرة',{ohms:v,search:'potentiometer '+v});
 for(const v of [.05,.08,.1,.125,.16,.2,.25,.315,.4,.5,.63,.8,1,1.25,1.6,2,2.5,3,3.15,4,5,6.3,7.5,8,10,12,15,16,20])fixed('fuse','fuse'+v,v+' A','مصهر تيار','مصاهر',v);
 for(const v of [3,3.3,4.5,5,6,7.5,9,12,15,18,19,24])for(let amps of [.25,.5,1,1.5,2,3,5])fixed('a5','adp'+v+'_'+amps,v+'V · '+amps+'A','محوّل تيار مستمر','أدابتورات',v,{amps,search:'adapter dc ادابتور'});
 for(const [chem,unit,amps,r] of [['NiMH',1.2,2,.045],['Alkaline',1.5,.3,.28],['Li-ion',3.7,3,.06],['LiFePO4',3.2,4,.04]])for(let n=1;n<=(unit>3?6:10);n++)fixed('pack','cells'+chem+n,chem+' '+n+'S','بطارية '+ +(unit*n).toFixed(1)+' فولت','حزم بطاريات',+(unit*n).toFixed(1),{amps,internal:n*r,chem:chem+' '+n+'S',search:'battery'});
 for(const v of [3,6,9,12,24])for(let rpm of [15,30,50,60,100,150,200,300,500,1000,2000,3000])add(rpm<400?'tt':'dc','gear'+v+'_'+rpm,v+'V · '+rpm+' rpm',rpm<400?'محرك تروس DC':'محرك DC','محركات DC',{motor:v,rpm,search:'موتور gear'});
 for(const size of [8,11,14,17,23])for(const angle of [.9,1.8,3.6])if(size!==17||angle!==1.8)add('stepper','nema'+size+'_'+angle,'NEMA '+size+' · '+angle+'°','محرك خطوة','Stepper',{angle,props:{size,arrow:'white'},search:'stepper ستيبر'});
 for(const range of [90,120,180,270])for(const rate of [200,300,400,500,600,750])add('servo','servo'+range+'_'+rate,'Servo '+range+'°','سيرفو '+rate+'°/ث','سيرفو',{range,rate});
 for(const [name,ar,vf,color] of [['Red','أحمر',1.9,'#ef2737'],['Amber','كهرماني',2.1,'#fa9617'],['Green','أخضر',2.3,'#0bdb68'],['White','أبيض',3.2,'#f6faff'],['Blue','أزرق',3.1,'#285aff'],['Violet','بنفسجي',3.3,'#a452ea'],['Cyan','سماوي',3,'#01d7f0'],['Yellow','أصفر',2,'#ffee15']])for(const ma of [2,5,10,20])add('led','led'+name+ma,name+' · '+ma+' mA','ليد '+ar,'LED حسب التيار',{vf,ma,props:{color},color,search:'led'});
 for(const [name,ar,drop,limit] of [['1N4148','إشارة',.68,.15],['1N914','إشارة',.69,.15],['1N4001','تقويم',.75,1],['1N5408','تقويم',.85,3],['SS14','شوتكي',.4,1],['SS34','شوتكي',.45,3],['BAT54','شوتكي',.32,.2],['1N5822','شوتكي',.38,3],['UF4007','تقويم',.82,1],['FR107','تقويم',.8,1]])add('diode','d'+name,name,'دايود '+ar,'دايودات',{vf:drop,limit,search:'diode'});
 for(let v of [2.4,2.7,3,3.3,3.6,3.9,4.3,4.7,5.1,5.6,6.2,6.8,7.5,8.2,9.1,10,11,12,13,15,16,18,20,22,24,27,30,33])add('diode','z'+v,'Zener '+v+'V','دايود زينر','زينر',{zener:v,vf:.72});
 for(let v of [1.2,1.5,1.8,2.5,2.8,3,3.3,5,6,8,9,10,12,15,18,24])add('L7805','linear'+v,'Linear '+v+'V','منظّم خطي','منظمات',{reg:v,search:'regulator'});
 for(let freq of [262,330,392,440,880,1000,1500,2000,3000])add('buzz','tone'+freq,freq+' Hz','طنّان نشط','طنانات',{freq,search:'buzzer جرس'});
 const sensors=[
 ['TMP36','حرارة الغرفة','°C',-40,125,22,.5,.01],['TMP37','حرارة السطح','°C',5,100,35,0,.02],['MCP9700','حرارة الجو','°C',-40,125,25,.5,.01],['LM34','حرارة فهرنهايت','°F',0,212,76,0,.01],['ACS712 5A','تيار','A',-5,5,0,2.5,.185],['ACS712 20A','تيار','A',-20,20,0,2.5,.1],['ACS712 30A','تيار','A',-30,30,0,2.5,.066],
 ['Pressure','ضغط هواء','kPa',0,100,40],['Load cell','وزن','kg',0,50,8],['Humidity','رطوبة الجو','%',0,100,45],['Wind','سرعة الرياح','m/s',0,50,12],['Solar','شدة الإشعاع','W/m²',0,1200,800],['Flow','تدفق ماء','L/min',0,60,10],['Turbidity','عكارة','NTU',0,500,20],['pH probe','حموضة','pH',0,14,7],['UV sensor','أشعة UV','UV',0,12,3],['Vibration','اهتزاز','%',0,100,16],['Flex sensor','انحناء','°',0,180,30],['Force pad','قوة ضغط','N',0,100,15],['CO2 module','ثاني أكسيد الكربون','ppm',0,2000,480],['Dust','جسيمات عالقة','µg/m³',0,500,20],['Oxygen','أكسجين','%',0,25,21],['Salt meter','ملوحة','ppt',0,50,5],['Tank level','منسوب خزان','cm',0,200,60],['Distance IR','مسافة تماثلية','cm',0,100,30],['Speed','سرعة دوران','rpm',0,5000,2000],['Voltage 25V','قياس جهد','V',0,25,12],['Water temp','حرارة مياه','°C',0,100,20],['Torque','عزم','Nm',0,100,10],['Lux meter','إضاءة','lx',0,1000,100],['Linear travel','إزاحة','mm',0,200,30],['Incline','ميل','°',-90,90,0],['Microphone','شدة صوت','dB',30,120,60],['Leak level','تسرّب','%',0,100,0],['Battery SOC','شحن','%',0,100,80],['Soil EC','توصيل التربة','mS/cm',0,5,1]];
 sensors.forEach(([name,ar,unit,min,max,v,bias=0,gain=5/(max-min)],i)=>add('analog','sense'+i,name,ar,'حساسات قياس',{...field(ar+' · '+unit,v,min,max,max-min<75?.1:1),gain,bias,unit,offset:i<7?0:min,search:'analog '+unit}));
 ['Reed|باب مغناطيسي','Limit X|نهاية مشوار','Float|عوّامة خزان','Break beam|قطع شعاع','Knock|طرق','Leak|تسرّب مياه','Shock|صدمة','Line tracker|تتبع الخط','IR gate|بوابة ضوئية','Rain alarm|هطول مطر','Smoke output|إشارة دخان','Seat sensor|إشغال مقعد','Proximity|قرب معدني','Light barrier|حاجز ضوئي','Foot pedal|دواسة قدم','Window|فتح شباك','Push mat|بساط ضغط','Clap|تصفيق','Tilt ball|ميل كروي','Finger detect|وجود إصبع'].forEach((t,i)=>{let [name,ar]=t.split('|');add('digital','detect'+i,name,ar,'حساسات رقمية',{search:'digital'})});
 for(let [k,name,ar,pins] of [['voice','Voice Link','واجهة صوت وذكاء محاكية',['VCC','GND','TX','RX']],['home','Home Hub','وحدة المنزل الافتراضي',['VCC','GND','LIGHT','FAN','DESK']]]){
 custom(k,9,name,ar,170,110,pins.map((a,i)=>[a,10,13+i*20]),{group:'روبوت المنزل',robot:true});
 }
}
