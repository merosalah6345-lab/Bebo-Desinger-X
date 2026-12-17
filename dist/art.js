const R=(x,y,w,h,f,r=3)=>`<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${r}" fill="${f}"/>`,
C=(x,y,r,f)=>`<circle cx="${x}" cy="${y}" r="${r}" fill="${f}"/>`,
T=(x,y,t,s=10,c='white')=>`<text x="${x}" y="${y}" font-family="Arial" font-weight="bold" font-size="${s}" text-anchor="middle" fill="${c}">${t}</text>`,
L=(d,c,w=2)=>`<path d="${d}" stroke="${c}" stroke-width="${w}" fill="none"/>`,
rep=(n,fn)=>Array.from({length:n},(_,i)=>fn(i)).join(''),black='#1f2632',silver='#a8b2bc',blue='#1766b3',sl='#dce3e9',
screw=(x,y)=>R(x-13,y-14,26,28,blue)+C(x,y,10,black)+C(x,y,8,silver)+L(`M${x-5} ${y-5}l10 10`,'#465666',3);
export function graphic(d,p={}){
 const {w,h,name,pins}=d,k=d.base||d.id;
 if(d.tag){
 let props={...d.props};if(k==='res')props.value=p.v??d.v??330;
 return `<wokwi-${d.tag} style="display:block;line-height:0;width:${d.nw}px;height:${d.nh}px;transform-origin:0 0;transform:scale(${w/d.nw})" ${Object.entries(props).map(([k,v])=>k+'="'+v+'"').join(' ')}></wokwi-${d.tag}>`;
 }
 let s='',pcb=c=>R(0,0,w,h,c,6)+[9,w-9].map(x=>[9,h-9].map(y=>C(x,y,5,silver)+C(x,y,3,black)).join('')).join(''),
chip=(x,y,n=36)=>rep(8,i=>R(x-5,y+n*i/8,n+10,2,silver))+R(x,y-2,n,n+4,black)+C(x+5,y+3,2,'#747f8b'),
legs=R(0,29,122,4,silver);
 if(d.robot)s=pcb(k==='voice'?'#254ec8':'#087e72')+pins.map(({name,x,y})=>R(4,y-6,12,12,black)+T(34,y+3,name,9)).join('')+T(100,98,name,12)+(k==='voice'?C(100,46,32,black)+[8,17,29,43,25,15,8].map((t,i)=>R(79+i*6.5,46-t/2,4,t,'#65e6f9')).join(''):R(71,24,64,52,black,6)+L('M76 48L103 29 130 48M83 44V68H121V44M97 68V54H107V68','#77f6bf',4));
 else if(k==='ground')s=L('M32 0V27M4 27H60M14 38H50M24 49H40',black,5);
 else if(d.cat===1)s=L('M12 51 C32 -34 93 94 116 11',d.color,6)+R(3,37,16,22,black)+R(108,2,16,22,black)+R(9,54,4,8,silver)+R(114,0,4,6,silver);
 else if(k==='bread')s=R(0,0,w,h,'#c1c9d3',9)+R(0,0,w,h-5,'#f6f6f4',9)+R(0,94,w,8,'#d6d6d3')+pins.map(({x,y})=>R(x-4,y-4,8,8,'#5d6164',1)).join('');
 else if(k==='bridge')s=pcb('#c92e37')+R(59,10,94,91,'#141719')+rep(10,i=>R(62+i*9,11,5,86,'#41444a',1))+R(3,22,12,157,black)+pins.map(({name:n,x,y},i)=>i<6?T(32,y+4,n,11):screw(x,y)+T(i<10?166:x,i<10?y+4:171,n,10)).join('')+chip(91,117,25)+[63,146].map(x=>C(x,129,17,black)+C(x,129,14,silver)+T(x,134,'+',16,black)).join('')+T(105,110,'L298N',9);
 else if(d.driver)s=pcb(k==='drv'?'#754390':'#267850')+R(2,2,14,h-4,black)+R(w-16,2,14,h-4,black)+pins.map(({x,y,name})=>T(x<40?37:110,y+3,name,9)).join('')+chip(55,70)+C(73,34,14,silver)+T(73,39,'+',19,black)+T(73,121,name,9);
 else if(d.motor)s=R(38,45,54,62,silver,10)+R(38,91,54,18,black)+R(46,104,5,12,'#bd955c')+L('M39 116l8 -10M91 116l-9 -10','#c79844',4)+(k==='tt'?R(32,14,66,56,'#ffba00',7)+R(29,17,72,42,'#ffd326')+R(16,26,98,16,'#ebedec')+R(5,1,24,79,black,6)+rep(10,i=>R(4,i*8+2,26,4,'#414753',1))+C(48,51,4,'#a97500'):R(43,25,44,35,silver)+R(60,3,10,29,silver))+C(65,53,19,'#536076')+C(65,53,14,'#eee')+'<g class="spin">'+R(62,39,6,15,'#333')+'</g>'+T(40,101,'+',13)+T(89,101,'−',13);
 else if(d.gate)s=R(0,0,w,h,black,13)+T(67,23,'VCC',10)+T(67,80,'GND',10)+T(67,53,k,17)+T(112,51,'Y')+T(21,k==='NOT'?51:33,'A')+(k==='NOT'?'':T(21,69,'B'));
 else if(d.reg)s=R(13,0,84,56,silver)+C(55,14,8,black)+R(13,25,84,48,black)+T(55,42,k,14)+pins.map(({x,name})=>R(x-3,73,6,38,silver)+T(x,61,name,9)).join('');
 else if(d.cat===5){
 s=L('M58 0v27','#e74242',5)+L('M110 0v27',black,5);
 if(['adapter','usb'].includes(d.style))s+=R(67,78,7,27,silver)+R(98,78,7,27,silver)+R(32,16,106,69,black,9)+R(38,20,94,56,'#363e4b',6)+T(85,46,(p.v??d.v)+'V DC',16)+T(85,64,d.amps+' A');
 else if(k==='psu')s+=R(2,11,164,93,'#758196',9)+R(5,12,158,86,'#c2ccd5',7)+R(13,22,100,45,black)+T(63,49,(p.v??d.v).toFixed(1)+' V',24,'#63fbb2')+C(137,43,17,black)+R(135,27,4,13,'white')+C(58,82,10,'#dc3544')+C(110,82,10,black)+T(25,86,'DC',11,black);
 else if(k==='b3')s+=C(84,59,45,silver)+C(84,59,40,sl)+T(84,55,'CR2032',14,black)+T(84,80,'+',24,black);
 else if(d.style==='aa')s+=R(0,38,16,23,silver)+R(7,20,153,61,k==='li'?'#55b6b0':black,11)+R(9,20,37,61,'#e09341',6)+R(12,24,144,9,'#ffffff45')+T(27,57,'+',21)+T(97,58,name,18);
 else s+=R(36,12,96,92,black,8)+R(36,13,96,27,k==='pack'?'#2868bd':'#cf8344',5)+T(58,33,'+',19)+T(110,33,'−',19)+T(85,70,(p.v??d.v)+'V',25)+T(85,89,k==='pack'?d.chem||'Li-ion   2S':'DC',12);
 }
 else if(d.cat===8)s=R(0,0,w,h,'#f9ac1e',12)+R(7,7,w-14,h-16,black,8)+R(16,17,136,44,'#b2c9a6')+T(84,45,k==='scope'?'V / t':k==='amp'?'DC A':'DC V',21,black)+C(49,92,12,'#cf3248')+C(119,92,12,'#4b5462')+T(49,96,'+',14)+T(119,96,'−',14);
 else if(d.cat===2)s=pcb(k==='ble'?'#138da1':'#1078a2')+R(0,28,32,36,silver)+chip(w*.6,h/2-16,31)+T(w*.34,h/2+4,name,11)+pins.map(({x,y,name})=>R(x-6,y-6,12,12,black,1)+T(x,y<20?26:h-19,name,8)).join('');
 else if(k==='relay')s=pcb('#237188')+R(46,10,80,72,blue)+T(86,43,'RELAY',16)+T(86,59,'DC 5V')+pins.map(({x,y,name})=>T(x<20?28:134,y+4,name)).join('');
 else if(k==='npn'||k==='mos')s=[25,55,85].map(x=>R(x-3,47,6,66,silver)).join('')+R(14,0,82,63,k==='npn'?black:silver,12)+R(14,19,82,50,black)+T(55,47,name,15);
 else if(d.cat===3)s=pcb(['rain','water'].includes(k)?'#ca383e':'#13689a')+R(19,18,67,62,'#122d44')+(['water','rain','soil'].includes(k)?rep(8,i=>R(24+8*i,23,4,52,'#edb65e')):k==='ir'?C(36,41,13,'#9de9ff')+C(68,41,13,black):k==='touch'?C(52,49,26,'#ccab6b'):chip(35,32))+T(52,97,name,name.length>12?9:11)+T(52,114,'VCC   OUT   GND',9);
 else s=legs+(d.vf?R(28,14,66,34,black)+R(76,14,9,34,sl)+T(54,35,name,10):k==='ind'?rep(7,i=>R(20+12*i,10,11,42,'#bc6533',5)):k==='fuse'?R(12,17,98,28,'#b8ddee')+R(12,17,17,28,silver)+R(93,17,17,28,silver)+T(60,35,d.v+'A',13,black):k==='cap'?R(29,3,64,56,'#243e69',10)+R(78,4,10,54,silver)+T(53,35,(p.v??d.v??100)+'µF',11):C(61,31,30,'#ecae58')+(k==='ldr'?L('M40 16h39l-37 10h38L42 36h38L43 46h38','#a5452b',4):T(61,36,d.base?name:'104',11,black)));
 return `<svg width="${w}" height="${h}" viewBox="0 0 ${w} ${h}" style="overflow:visible">${s}</svg>`;
}
