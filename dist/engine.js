import * as A from './avr/index.js';
import {parts as D} from './parts.js';
const clip=(x,a,b)=>Math.min(b,Math.max(a,x)),fmt=x=>Math.abs(x)<.00001?'0':+x.toFixed(3),V=x=>fmt(x)+' V',I=x=>fmt(x*1000)+' mA';
export const key=(p,n)=>p.id+':'+n;
const gpio=i=>i<14?String(i):'A'+(i-14);
function makeCPU(hex,serial){
 const rom=new Uint16Array(16384),u=new Uint8Array(rom.buffer);
 for(const line of hex.split(/\r?\n/)){
 if(line[0]!==':'||line.slice(7,9)!=='00')continue;
 let addr=parseInt(line.slice(3,7),16);
 for(let j=0;j<parseInt(line.slice(1,3),16);j++)u[addr++]=parseInt(line.substr(9+2*j,2),16);
 }
 const cpu=new A.CPU(rom);
 [A.timer0Config,A.timer1Config,A.timer2Config].forEach(c=>new A.AVRTimer(cpu,c));
 const ports=[A.portDConfig,A.portBConfig,A.portCConfig].map(c=>new A.AVRIOPort(cpu,c));
 const uart=new A.AVRUSART(cpu,A.usart0Config,16000000);uart.onByteTransmit=v=>serial(String.fromCharCode(v));
 const adc=new A.AVRADC(cpu,A.adcConfig),port=i=>ports[i<8?0:i<14?1:2],bit=i=>i<8?i:i<14?i-8:i-14;
 return {cpu,uart,ports,adc,state:i=>port(i).pinState(bit(i)),set:(i,v)=>port(i).setPin(bit(i),!!v)};
}
export class Lab{
 constructor(project,hex,serial=()=>{}){
 const {pieces:P,wires}=project;this.P=P;this.time=0;this.state={};this.read={};this.issues=[];this.last={};
 for(const p of P)this.state[p.id]={angle:0,speed:0,on:false,vals:[],samples:[],steps:0};
 this.board=P.find(p=>D[p.k].avr);
 this.m=this.board&&hex?makeCPU(hex,serial):null;
 const parent={},root=k=>parent[k]&&parent[k]!==k?parent[k]=root(parent[k]):k;
 const link=(a,b)=>parent[root(a)]=root(b);
 for(let w of wires)link(w.a,w.b);
 for(let p of P){
 let d=D[p.k],join=(a,b)=>link(key(p,a),key(p,b));
 if(d.cat===2)for(let {name:n} of d.pins){if(n.startsWith('GND'))join(n,'GND');else if(/^(5V|A[45]|\d+|RESET)\.\d+$/.test(n))join(n,n.split('.')[0])}
 if(p.k==='ground')link(key(p,'GND'),'reference');
 if(p.k==='btn'){join('1.l','1.r');join('2.l','2.r')}
 if(p.k==='seg')join('COM.1','COM.2');
 if(d.driver)join('GND','GND2');
 if(p.k==='bread')for(let {name:n} of d.pins)join(n,(n[0]<'f'?'a':'f')+n.slice(1));
 }
 this.net=(p,n)=>root(key(p,n));this.linked=(p,n)=>wires.some(w=>root(w.a)===this.net(p,n));
 this.G=p=>this.net(p,'GND');this.wires=wires;
 const B=this.board,m=this.m;
 this.gpins=new Map;
 if(m){
 for(let i=0;i<20;i++)this.gpins.set(this.net(B,gpio(i)),i);
 const twi=new A.AVRTWI(m.cpu,A.twiConfig,16000000);
 let lcd=null;
 twi.eventHandler={
 start:()=>twi.completeStart(), stop:()=>twi.completeStop(), readByte:()=>twi.completeRead(255),
 connectToSlave:(addr,write)=>{
 lcd=P.find(p=>D[p.k].lcd&&addr===0x27&&write&&this.state[p.id].power&&this.G(p)===this.G(B)&&this.net(p,'SDA')===this.net(B,'A4')&&this.net(p,'SCL')===this.net(B,'A5'));
 twi.completeConnect(!!lcd)
 },
 writeByte:v=>{
 if(!lcd)return twi.completeWrite(false);
 const s=this.state[lcd.id];s.back=!!(v&8);
 if(s.en&&!(v&4)&&!(v&2)){
 if(s.nib==null)s.nib=v&240;
 else{
 const val=s.nib+(v>>4);s.nib=null;
 if(v&1){s.ram[s.pos++]=val}
 else if(val===1||val===2){s.pos=0;if(val===1)s.ram.fill(32)}
 else if(val&128)s.pos=val&127;
 }
 }
 s.en=v&4;twi.completeWrite(true)
 }
 };
 const offsets=[0,8,14];
 m.ports.forEach((port,j)=>port.addListener((next,prev)=>{
 for(let i=0;i<(j?6:8);i++)if((next^prev)&1<<i)this.edge(offsets[j]+i,!!(next&1<<i));
 }));
 }
 for(let p of P)if(D[p.k].lcd)Object.assign(this.state[p.id],{ram:new Uint8Array(128).fill(32),pos:0});
 this.solve(.0001);
 }
 edge(pin,high){
 const m=this.m,b=this.board,t=m.cpu.cycles,n=this.net(b,gpio(pin)),at=(fn,us)=>m.cpu.addClockEvent(fn,Math.round(us*16));
 let dt=(t-(this.last[pin]??t))/16;
 if(high)this.last[pin]=t;
 for(let p of this.P){
 let s=this.state[p.id],matches=k=>this.net(p,k)===n,input=k=>this.gpins.get(this.net(p,k));
 if(!s.power||this.G(b)!==this.G(p))continue;
 if(p.k==='hc'&&matches('TRIG')&&!high&&dt>=9){
 let e=input('ECHO');if(e==null)continue;
 at(()=>m.set(e,true),250);at(()=>m.set(e,false),250+58*(s.range??p.v));s.echo=true;
 }
 if(D[p.k].tag==='servo'&&matches('PWM')&&!high&&dt>=450&&dt<=2550){s.target=clip((dt-1000)/1000,0,1)*(D[p.k].range||180);s.last=this.time;}
 if(D[p.k].driver&&matches('STEP')&&high&&s.ready){
 let dir=input('DIR');s.steps+=(dir!=null?m.state(dir)===1:s.dir)?1:-1;
 }
 if(p.k==='dht'&&matches('SDA')&&high&&dt>800){
 let hum=Math.round(p.hum*10),temp=Math.round(Math.abs(p.v)*10)|(p.v<0?32768:0),data=[hum>>8,hum&255,temp>>8,temp&255];data.push(data.reduce((a,b)=>a+b,0)&255);
 let us=25;const level=(h,t)=>{at(()=>m.set(pin,h),us);us+=t};level(false,80);level(true,80);
 for(let v of data)for(let i=7;i>=0;i--){level(false,50);level(true,v>>i&1?70:26)}
 level(false,50);level(true,1);
 }
 }
 }
 tick(dt){
 let m=this.m;
 if(m){let end=m.cpu.cycles+Math.round(16e6*dt);while(m.cpu.cycles<end){A.avrInstruction(m.cpu);m.cpu.tick()}}
 this.time+=dt;this.solve(dt);
 }
 solve(dt){
 const {P,state:S,net:N,linked,m,board:B}=this,issues=new Set,read=this.read={},warn=(p,msg)=>issues.add(D[p.k].name+' · '+msg),branches=[],sources=[],diodes=[];
 const diff=(p,a,b)=>this.volt(p,a,b),together=(a,b)=>N(a,'GND')===N(b,'GND');
 const push=(p,a,b,r,v=0,limit=0)=>{
 let ob={p,a:N(p,a),b:N(p,b),r,v,limit,pin:a};branches.push(ob);if(limit)sources.push(ob);return ob};
 const diode=(p,a,b,v)=>{let ob=push(p,a,b,1e10);ob.drop=v;diodes.push(ob);return ob};
 for(let p of P){
 let {id,v}=p,d=D[p.k],k=d.base||p.k,s=S[id],res=(a,b,r,value,limit)=>push(p,a,b,r,value,limit),pair=(r,value,limit)=>res('+','-',r,value,limit);
 if(!d.pins.some(t=>linked(p,t.name))&&d.cat!==2)warn(p,'المكوّن غير موصل');
 if(d.amps)s.out=pair(d.internal||.09,v,p.amp);
 if(d.robot){res('VCC','GND',250);if(k==='home')for(let n of ['LIGHT','FAN','DESK'])res(n,'GND',1e5)}
 if(d.cat===2){
 if(k==='dev')res('3V3','GND',.25,3.3,.1);
 if(d.volt!==3.3)res('5V','GND',.12,5,.5);
 if(d.pins.some(t=>t.name==='3.3V'))res('3.3V','GND',.25,3.3,.05);
 if(d.avr&&p!==B)warn(p,'التشغيل البرمجي للوحة الأولى فقط');
 if(d.avr&&m&&p===B){
 for(let i=0;i<20;i++){
 let mode=m.state(i);if(mode!==2)res(gpio(i),'GND',mode===3?30000:25,mode===0?0:5,.02);
 }
 s.on=m.state(13)===1;
 }else for(let [pin,value] of Object.entries(p.io||{}))res(pin,'GND',25,value?(d.volt||5):0,.02);
 }
 if(k==='res')s.out=res('1','2',v);
 if(k==='pot'||k==='slide'){res('VCC','SIG',Math.max(1,(100-v)*(d.ohms||10000)/100));res('SIG','GND',Math.max(1,v*(d.ohms||10000)/100))}
 if(k==='ldr')s.out=pair(1e6/(1+v*50));
 if(k==='btn'&&p.on)res('1.l','2.l',.02);
 if(k==='switch')res('2',p.on?'3':'1',.02);
 if(k==='amp')s.out=pair(.025);
 if(k==='fuse'&&!s.blown)s.out=pair(.03);
 if(k==='cap'||k==='cer')s.out=pair(dt/(v*1e-6),s.prev||0);
 if(k==='ind'){let r=v*.001/dt;s.out=pair(r+.1,-r*(s.current||0))}
 if(d.zener)s.rev=diode(p,'C','A',d.zener);
 if(d.vf)s.dio=[diode(p,'A','C',d.vf)];
 if(k==='npn')s.base=diode(p,'B','E',.68);
 if(k==='rgb'||k==='seg')s.dio=(k==='rgb'?['R','G','B']:['A','B','C','D','E','F','G','DP']).map((a,i)=>diode(p,a,k==='rgb'?'COM':'COM.1',k==='rgb'&&i?2.8:1.9));
 if(d.motor)s.out=pair(d.motor*4);
 if(k==='buzz')s.out=res('2','1',250);
 if(k==='servo')res('V+','GND',55);
 if(d.gate||d.lcd||d.cat===3||k==='joy'||k==='relay')res('VCC','GND',k==='gas'?35:k==='hc'?330:1500);
 if(k==='bridge'){res('VS','GND',500);for(let a of ['IN1','IN2','IN3','IN4','ENA','ENB'])res(a,'GND',1e5)}
 if(d.driver){res('VMOT','GND',2500);for(let a of ['STEP','DIR','M0','M1','M2','EN','RESET','SLEEP'])res(a,'GND',1e5)}
 }
 const fixed=branches.length;
 let volt=this.values||new Map;
 const get=n=>volt.get(n)||0;
 this.volt=(p,a,b)=>get(N(p,a))-get(N(p,b));
 const calc=()=>{
 let nodes=new Map;
 for(let {a,b} of branches)for(let n of [a,b])if(!nodes.has(n))nodes.set(n,nodes.size);
 let size=nodes.size;
 if(size>430)throw Error('الدائرة أكبر من سعة المحاكاة الحالية');
 const mat=Array.from(nodes,(_,i)=>{let row=new Float64Array(size+1);row[i]=1e-10;return row});
 for(let {a,b,r,v} of branches){
 let i=nodes.get(a),j=nodes.get(b),g=1/r;
 if(i===j)continue;
 mat[i][i]+=g;mat[j][j]+=g;mat[i][j]-=g;mat[j][i]-=g;mat[i][size]+=v*g;mat[j][size]-=v*g;
 }
 for(let i=0;i<size;i++){
 let row=mat[i];
 for(let j=i+1;j<size;j++){let r=mat[j];if(!r[i])continue;let f=r[i]/row[i];for(let k=i+1;k<=size;k++)r[k]-=row[k]*f}
 }
 let ans=new Float64Array(size);
 for(let i=size-1;i>=0;i--){let row=mat[i],v=row[size];for(let j=i+1;j<size;j++)v-=row[j]*ans[j];ans[i]=v/row[i]}
 volt=new Map;for(let [n,i] of nodes)volt.set(n,ans[i]);this.values=volt;
 for(let ob of branches)ob.i=(get(ob.a)-get(ob.b)-ob.v)/ob.r;
 };
 calc();
 for(let iter=0;iter<9;iter++){
 branches.length=fixed;
 let changed=false;
 for(let ob of diodes){let dv=get(ob.a)-get(ob.b);let on=dv>ob.drop+1e-8||ob.v&&dv>=ob.drop-1e-8;if(!!on!==!!ob.v)changed=true;ob.v=on?ob.drop:0;ob.r=on?7:1e10}
 for(let p of P){
 let {id,v}=p,s=S[id],d=D[p.k],k=d.base||p.k,u=(a,b='GND')=>diff(p,a,b),supply=u(k==='servo'?'V+':'VCC'),write=(pin,value,r=85)=>push(p,pin,'GND',r,value);
 if(d.lcd)s.power=supply>4.4&&supply<5.6;
 if(d.gate&&supply>2.8&&supply<5.6){
 let a=u('A')>supply*.5&&linked(p,'A'),b=u('B')>supply*.5&&linked(p,'B');
 let value={AND:a&&b,OR:a||b,NOT:!a,XOR:a!==b,NOR:!a&&!b,NAND:!(a&&b),XNOR:a===b}[k];write('Y',value?supply:0,30);
 }
 if(d.reg&&u('IN')>0){
 let vo=Math.max(0,Math.min(d.reg,u('IN')-(d.reg===3.3?1.1:2)));
 if(iter&&s.regout)push(p,'IN','GND',u('IN')/(.005+Math.abs(s.regout.i)));
 s.regout=write('OUT',vo,.1);
 }
 if(k==='mos'||k==='npn'){let bjt=k==='npn';if(bjt?s.base.i>.000001:u('G','S')>=3)push(p,bjt?'C':'D',bjt?'E':'S',bjt?Math.max(1,1/(s.base.i*100)):0.09)}
 if(d.cat===3||k==='servo'||k==='joy'||k==='relay'){
 s.power=supply>=(['servo','hc','pir','relay','temp'].includes(k)?4.45:2.95)&&supply<=(k==='servo'?6.1:5.55);
 if(k==='relay')push(p,'COM',s.power&&u('IN')>=2.5?'NO':'NC',.08);
 if(!s.power)continue;
 if(d.sensor||['tilt','pir'].includes(k)){
 let frac=k==='pulse'?+(this.time*v/60%1<.18):d.toggle?(p.on?1:0):k==='ntc'?1/(1+Math.exp(3950*(1/(v+273.15)-1/298.15))):v/100;
 let pin=d.pins.find(t=>['AOUT','AO','OUT'].includes(t.name)).name;
 write(pin,d.gain?clip(d.bias+(v-d.offset)*d.gain,0,supply):k==='temp'?v/100:frac*(k==='pir'?3.3:supply));
 if(pin!=='OUT')write(pin==='AO'?'DO':'DOUT',frac>.5?0:supply);
 }
 if(k==='joy'){write('VERT',p.yval*supply/100);write('HORZ',v*supply/100);write('SEL',p.on?0:supply)}
 if(k==='dht')push(p,'SDA','VCC',10000);
 }
 if(k==='bridge'){
 s.power=u('VS')>=6.9&&u('VS')<=12.2;
 if(!s.power||B&&!together(B,p)&&['IN1','IN2','IN3','IN4'].some(n=>this.gpins.has(N(p,n))))continue;
 write('5V',5,.3);let draw=0;
 for(let j=0;j<2;j++){
 let enable=p.jump||u(j?'ENB':'ENA')>2.3;
 if(!enable)continue;
 for(let i of [1+2*j,2+2*j]){let voltage=u('IN'+i)>2.3?Math.max(0,u('VS')-1.7):0;if(iter>0&&voltage)draw+=Math.max(0,-(s['out'+i]?.i||0));s['out'+i]=write('OUT'+i,voltage,.65);}
 }
 if(draw>.00001)push(p,'VS','GND',u('VS')/draw);
 }
 }
 calc();if(!changed&&iter>=2)break;
 }
 for(let ob of sources)if(Math.abs(ob.i)>ob.limit+.0001)warn(ob.p,ob.a===ob.b&&ob.v?'قصر مباشر على '+ob.pin:'تجاوز التيار عند '+ob.pin+' · '+I(Math.abs(ob.i)));
 if(m){
 for(let i=0;i<22;i++){
 let a=gpio(i),v=linked(B,a)?diff(B,a,'GND'):i<20&&m.state(i)===3?5:0;
 if(i>=14)m.adc.channelValues[i-14]=clip(v,0,5);
 if(i<20&&m.state(i)>=2&&!P.some(p=>p.k==='hc'&&N(p,'ECHO')===N(B,a)||p.k==='dht'&&N(p,'SDA')===N(B,a)))m.set(i,v>=2.5);
 if(v>5.5||v<-.5)warn(B,'جهد خارج المجال عند '+a);
 }
 }
 for(let p of P){
 let {id,v}=p,d=D[p.k],k=d.base||p.k,s=S[id],u=(a,b='GND')=>diff(p,a,b),dv=u('+','-'),val=x=>read[id]=x,err=x=>warn(p,x),is=n=>linked(p,n),current=s.out?.i||0;
 if(d.robot){
 s.power=u('VCC')>4.45&&u('VCC')<5.55&&B&&together(B,p);
 if(k==='voice'){s.link=!!s.power&&N(p,'TX')===N(B,'0')&&N(p,'RX')===N(B,'1')&&N(B,'0')!==N(B,'1');val(s.link?'UART · 9600':'OFF');if(!s.link)err('راجع TX إلى D0 و RX إلى D1 و 5V و GND')}
 if(k==='home'){s.devices=['LIGHT','FAN','DESK'].map(n=>!!s.power&&is(n)&&u(n)>2.4);val(s.devices.filter(Boolean).length+' / 3');if(!s.power||['LIGHT','FAN','DESK'].some(n=>!is(n)))err('راجع تغذية المنزل وخطوط التحكم')}
 }
 if(d.cat===2)val(d.avr&&p===B?'ATmega328P · 16 MHz':'GPIO');
 if(d.reg){val(V(u('OUT')));if(u('IN')<d.reg+(d.reg===3.3?1.1:2))err('جهد الدخل غير كافٍ')}
 if(d.gate){val(u('Y')>2?'HIGH':'LOW');if(!is('VCC')||!is('GND'))err('راجع التغذية والأرضي')}
 if(d.lcd){
 let cols=d.lcd;
 s.text=[0,64,20,84].slice(0,cols===16?2:4).map(a=>String.fromCharCode(...s.ram.slice(a,a+cols))).join('');
 val(s.power?'I²C · 0x27':'OFF');
 if(!s.power||!B||!together(B,p)||N(B,'A4')!==N(p,'SDA')||N(B,'A5')!==N(p,'SCL'))err('راجع تغذية الشاشة وتوصيل SDA و SCL');
 }
 if(d.amps)val(V(dv)+' · '+I(-current));
 if(s.dio){
 s.vals=s.dio.map(o=>clip(o.i/(d.ma?d.ma/1000:.015),0,1));s.on=s.vals.some(x=>x>.001);val(I(s.dio.reduce((a,b)=>a+b.i,0)));
 if(d.zener&&s.rev.i>.00001){val(I(-s.rev.i));if(s.rev.i*d.zener>.5)err('قدرة زينر أعلى من نصف وات')}
 if(s.dio.some(o=>o.i>(d.cat===6?d.limit||1:d.ma?d.ma/1000:.0201)))err('تيار زائد، راجع مقاومة التوالي');
 if(d.cat===7&&s.dio.some(o=>get(o.a)<get(o.b)-.2))err('القطبية معكوسة');
 }
 if((k==='res'||d.vf)&&(!is(d.vf?'A':'1')||!is(d.vf?'C':'2')))err('طرف غير موصل');
 if(k==='res'){val(V(u('1','2'))+' · '+I(current));if(current**2*v>(d.watts||.25))err('تجاوز قدرة المقاومة '+(d.watts||.25)+' W')}
 if(k==='volt'||k==='scope'||k==='ind'||k==='ldr'||k==='amp'||k==='cap'||k==='cer'){
 val(!is('+')||!is('-')?'—':k==='amp'?I(current):V(dv));s.prev=dv;s.current=current;
 if(d.rating&&dv>d.rating)err('تجاوز جهد المكثف');if(k==='cap'&&dv<-.1)err('قطبية المكثف معكوسة');
 if(k==='scope'){s.samples.push(dv);if(s.samples.length>180)s.samples.shift()}
 }
 if(k==='fuse'){if(Math.abs(current)>v)s.blown=true;val(s.blown?'مفصول':I(current));if(s.blown)err('انصهر الفيوز')}
 if(k==='pot'||k==='slide')val(V(u('SIG')));
 if(d.motor){
 s.speed=clip(dv/d.motor,-1.4,1.4);if(Math.abs(s.speed)<.13)s.speed=0;
 s.angle=(s.angle+s.speed*6*(d.rpm||180)*dt)%360;val(V(dv)+' · '+Math.round(s.speed*(d.rpm||180))+' rpm');
 if(!is('+')||!is('-'))err('دائرة المحرك مفتوحة');
 if(Math.abs(dv)>d.motor*1.15)err('جهد الموتور مرتفع');
 }
 if(k==='buzz'){s.on=u('2','1')>2.2;val(V(u('2','1')))}
 if(d.cat===3||k==='servo'||k==='relay'||k==='joy'){
 if(!s.power){err('راجع جهد التغذية والأرضي');val('OFF');continue}
 val(k==='hc'?(s.range??v)+' cm':k==='dht'?v+' °C · '+p.hum+'%':k==='relay'?u('IN')>=2.5?'NO':'NC':k==='joy'?V(u('HORZ')):V(u(d.pins.find(t=>['AOUT','AO','OUT'].includes(t.name))?.name||'VCC')));
 if(k==='hc'&&(!is('TRIG')||!is('ECHO')||!B||!together(B,p)))err('راجع TRIG و ECHO والأرضي المشترك');
 if(k==='servo'){
 const valid=this.time-(s.last??-1)<.15;
 if(valid)s.angle+=clip(s.target-s.angle,-dt*(d.rate||540),dt*(d.rate||540));else if(this.time>.16)err('لا توجد نبضات تحكم صالحة');
 val(valid?Math.round(s.angle)+'°':'—');
 }
 }
 if(k==='bridge'){
 for(let j=1;j<=4;j++)if(Math.abs(s['out'+j]?.i||0)>2)err('تيار زائد في مخارج المحرك');
 val(V(u('VS')));if(!s.power)err('تغذية نموذج الدرايفر من 7 إلى 12 فولت');
 if(B&&!together(B,p))err('الأرضي غير مشترك مع الأردوينو');
 if(['IN1','IN2','IN3','IN4'].some(n=>!is(n)))err('أحد مداخل الاتجاه مفصول');
 }
 if(d.driver){
 s.power=u('VMOT')>=(k==='drv'?8.19:7.95)&&u('VMOT')<=(k==='drv'?45:35)&&(k==='drv'||u('VDD')>2.9);
 s.ready=s.power&&u('EN')<1.5&&u('SLEEP')>2&&u('RESET')>2&&is('STEP');s.dir=u('DIR')>2;
 val(s.ready?s.steps+' steps':'OFF');if(!s.ready)err('راجع VMOT و RESET و SLEEP و STEP والتغذية');
 }
 }
 for(let p of P.filter(p=>D[p.k].tag==='stepper-motor')){
 let s=S[p.id],found=false;
 for(let dr of P.filter(a=>D[a.k].driver)){
 let st=S[dr.id],match=(n,m)=>N(p,n)===N(dr,m);
 const phase=(a,b)=>match(a+'+',b+'1')&&match(a+'-',b+'2')?1:match(a+'+',b+'2')&&match(a+'-',b+'1')?-1:0;
 let sign=phase('A','A')*phase('B','B')-phase('A','B')*phase('B','A');
 if(!sign||!st.ready)continue;
 let idx=[0,1,2].reduce((a,i)=>a+(diff(dr,'M'+i,'GND')>2?1<<i:0),0);
 let micro=(dr.k==='drv'?[1,2,4,8,16,32,32,32]:[1,2,4,8,16,16,16,16])[idx];
 s.angle=sign*st.steps*(D[p.k].angle||1.8)/micro;found=true;
 }
 if(!found)warn(p,'راجع توصيل الملفين والدرايفر');read[p.id]=fmt(s.angle)+'°';
 }
 this.issues=[...issues];
 }
}
