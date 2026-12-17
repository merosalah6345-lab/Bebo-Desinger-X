import {parts,colors} from './parts.js';
import {codes} from './demos.js';
export const titles={blank:'مشروع بدون عنوان',car:'عربية بموتورين',auto:'عربية تتفادى العوائق',sonar:'حساس مسافة وسيرفو',blink:'وميض LED',button:'التحكم بزر ضغط',ldr:'إضاءة تلقائية',step:'منصة بمحرك خطوة',lcd:'عرض رسالة على LCD',dc:'دائرة قياس التيار'};
export function piece(k,x,y,id){let d=parts[k];return {id,k,x,y,r:0,v:d.v,on:false,io:{},amp:d.amps,jump:d.jump,hum:d.hum,yval:d.yval}}
export function project(type='blank'){
 let pieces=[],wires=[],i=0;
 const add=(k,x,y)=>{let p=piece(k,x,y,++i);pieces.push(p);return p};
 const wire=(a,n,b,m,c=1,via=[])=>wires.push({a:a.id+':'+n,b:b.id+':'+m,color:colors[c],via});
 let uno=type==='blank'||type==='dc'?null:add(type==='step'?'nano':'uno',0,130);
 if(type==='car'||type==='auto'){
 let l=add('bridge',460,130),a=add('tt',776,5),b=add('tt',776,259),bat=add('pack',460,456);
 [7,6,5,4].forEach((pin,j)=>wire(uno,pin,l,'IN'+(j+1),[2,3,5,6][j],[[234.5+11.8*j,54+j*15],[433-j*16,54+j*15],[433-j*16,190+j*26]]));
 wire(uno,'GND.2',l,'GND',1,[[210,422],[567,422]]);
 wire(bat,'+',l,'VS',0);wire(bat,'-',l,'GND');
 wire(l,'OUT1',a,'+',0,[[712,160],[712,121]]);wire(l,'OUT2',a,'-',1,[[727,192],[906,192],[906,130],[867,130]]);
 wire(l,'OUT3',b,'+',3,[[720,264],[720,375]]);wire(l,'OUT4',b,'-',5,[[697,296],[697,456],[914,456],[914,385],[867,385]]);
 if(type==='auto'){let h=add('hc',345,-167);wire(uno,'5V',h,'VCC',0,[[198,402],[-27,402],[-27,-18],[435,-18]]);wire(uno,'GND.1',h,'GND',1,[[143,4],[473,4]]);wire(uno,'9',h,'TRIG',2);wire(uno,'8',h,'ECHO',6)}
 }else if(type==='step'){
 let dr=add('drv',350,50),mot=add('stepper',617,18),bat=add('a12',420,353),cap=add('cap',682,350);
 wire(uno,2,dr,'DIR',3,[[164,83],[288,83],[288,218]]);wire(uno,3,dr,'STEP',5,[[150,68],[307,68],[307,196]]);wire(uno,'GND.1',dr,'GND2',1,[[204,268],[487,268]]);wire(uno,'5V',dr,'RESET',0,[[177,252],[323,252],[323,152]]);wire(dr,'RESET',dr,'SLEEP',0);
 wire(dr,'VMOT',bat,'+',0,[[546,64],[546,280],[478,280]]);wire(dr,'GND',bat,'-',1,[[531,86],[531,300]]);wire(bat,'+',cap,'+',0);wire(bat,'-',cap,'-',1,[[530,316],[804,316]]);
 ['A2','A1','B1','B2'].forEach((n,j)=>wire(dr,n,mot,['A-','A+','B+','B-'][j],[2,3,5,6][j],[[580+j*18,174-j*22],[580+j*18,279-j*15],[690+j*10,279-j*15]]));
 }else if(type==='sonar'){
 let h=add('hc',534,0),s=add('servo',526,268),b=add('a5',256,497);
 wire(uno,'5V',h,'VCC',0,[[198,417],[405,417],[405,168],[624,168]]);
 wire(uno,'GND.2',h,'GND',1,[[210,434],[668,434]]);
 wire(uno,7,h,'TRIG',2);wire(uno,8,h,'ECHO',3);wire(uno,9,s,'PWM',5,[[202,45],[450,45],[450,358]]);
 wire(s,'GND',b,'-');wire(s,'V+',b,'+',0);wire(b,'-',uno,'GND.3');
 }else if(type==='lcd'){
 let l=add('lcd',510,194);wire(uno,'5V',l,'VCC',0,[[198,450],[424,450],[424,240]]);wire(uno,'GND.2',l,'GND',1,[[210,439],[414,439],[414,229]]);wire(uno,'A4',l,'SDA',2);wire(uno,'A5',l,'SCL',3);
 }else if(type==='dc'){
 let b=add('psu',0,200),r=add('res',251,57),a=add('amp',495,46),v=add('volt',249,220);
 wire(b,'+',r,1,0);wire(r,2,a,'+',3);wire(a,'-',b,'-',1,[[614,393],[110,393]]);wire(v,'+',r,1,0);wire(v,'-',r,2);
 }else if(uno){
 let r=add('res',398,45),led=add('led',640,13);
 wire(uno,13,r,1,2,[[155,59]]);wire(r,2,led,'A',0);wire(led,'C',uno,'GND.2',1,[[665,425],[210,425]]);
 if(type==='button'){let b=add('btn',430,198);wire(uno,2,b,'1.l',5);wire(uno,'GND.3',b,'2.l')}
 if(type==='ldr'){let l=add('light',418,193);wire(uno,'5V',l,'VCC',0);wire(uno,'GND.3',l,'GND');wire(uno,'A0',l,'AO',3)}
 }
 return {title:titles[type],pieces,wires,code:codes[type]||codes.blank};
}
import {buildGallery} from './workshop.js';export const gallery=buildGallery(project,piece);
