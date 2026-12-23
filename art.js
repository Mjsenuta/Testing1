// Five columns per letter. A one bit paints a block.
const letters = {
 P:[30,31,27,31,30,24,24], O:[14,31,27,27,27,31,14],
 W:[17,17,17,21,21,31,10], D:[30,31,27,27,27,31,30],
 E:[31,31,24,30,24,31,31], R:[30,31,27,31,30,27,27],
 U:[27,27,27,27,27,31,14], N:[17,25,29,31,23,19,17],
 C:[15,31,24,24,24,31,15], A:[14,31,27,31,31,27,27],
 S:[15,31,24,14,3,31,30], H:[27,27,27,31,27,27,27]
};
function logo(top,bottom){
 document.querySelector('h1').setAttribute('aria-label',top+' '+bottom);
 function word(str,y,color){
  let path='';
  [...str].forEach((letter,i)=>letters[letter].forEach((row,j)=>{
   for(let k=0;k<5;k++) if(row & (16>>k))
    path+='M'+(6*i+k)+' '+j+'h1v1h-1Z';
  }));
  const width=str.length*6-1;
  if(y && str) for(let side of [-1,1]) for(let j=0;j<3;j++){
   const len=6-j*1.4;
   path+='M'+(side<0?-1.5-len:width+1.5)+' '+(1+j*2)+'h'+len+'v1h-'+len+'Z';
  }
  return '<g transform="translate('+(-width/2)+' '+y+')">'+
   [1,0].map(d=>'<path transform="translate(0 '+d+')" stroke="#102952" stroke-width="1.45" d="'+path+'"/>').join('')+
   '<path fill="'+color+'" stroke="'+color+'" stroke-width=".035" d="'+path+'"/></g>';
 }
 document.querySelector('h1').innerHTML='<svg viewBox="-20 0 40 17"><defs><linearGradient id="ice" x2="0" y2="1"><stop offset=".7" stop-color="white"/><stop offset=".71" stop-color="#bceaff"/></linearGradient></defs><g transform="translate(1.5 0) skewX(-11)">'+word(top,0,'url(#ice)')+word(bottom,8.6,'#ffcf22')+'</g></svg>';
}
const canvas=document.querySelector('canvas'), ctx=canvas.getContext('2d');
let w, horizon, seed;
function random(){
 seed=seed*16807%2147483647;
 return seed/2147483647;
}
// Draw in a 300-unit scene, with extra pixels for crisp curves.
function gradient(y,end,...colors){
 const g=ctx.createLinearGradient(0,y,0,end);
 colors.forEach((c,i)=>g.addColorStop(i/(colors.length-1),c));
 return g;
}
function box(x,y,a,b,color){
 ctx.fillStyle=color;
 ctx.fillRect(x,y,a,b);
}
function oval(x,y,a,b,color,angle=0){
 ctx.beginPath();
 ctx.ellipse(x,y,a,b,angle,0,Math.PI*2);
 ctx.fillStyle=color;
 ctx.fill();
}
function shape(color,...points){
 ctx.beginPath();
 for(let i=0;i<points.length;i+=2)ctx.lineTo(points[i],points[i+1]);
 ctx.fillStyle=color;
 ctx.fill();
}
function local(x,y,s,angle=0){
 ctx.save();
 ctx.translate(x,y);
 ctx.rotate(angle);
 ctx.scale(s,s);
}
function shadow(x,y,s){
 oval(x+5*s,y,14*s,2.2*s,'#538acd55',-.11);
 oval(x,y,7*s,1.4*s,'#28549955');
}
function pine(x,y,s){
 shadow(x,y,s);
 local(x,y,s);
 shape('#76a8df66',-3,0,24,-6,17,-3,32,-4,4,1);
 shape('#315b9c44',-4,0,19,-9,17,-6,36,-11,24,-4,28,-4,5,1);
 box(-1.8,-10,3.6,10,'#523845');
 box(-1.8,-10,1,10,'#ae7357');
 for(let i=0;i<5;i++){
  const r=12-i*1.9, h=-5-i*6;
  for(const side of [-1,1]){
   local(0,h,1);
   ctx.scale(side,1);
   shape(side<0?'#087876':'#093454',-.2,-13,r*.7,-4,r,-1,r*.73,-1,r*1.06,1,r*.53,0,r*.57,2,0,0);
   shape(side<0?'#13a091':'#095573',0,-11,r*.58,-4,r*.9,-2,r*.42,-3,r*.65,-1,0,-3);
   shape(side<0?'#d9f5ff':'#8fc4f6',-.2,-13,r*.74,-5,r,-3,r*.69,-3,r*.78,-2,r*.3,-4,r*.29,-2,0,-3);
   shape(side<0?'#68b9ed':'#446fa7',r*.24,-6,r*.52,-4,r*.4,-2,r*.32,-4);
   shape(side<0?'white':'#d4edff',-.1,-14,r*.63,-6,r,-3,r*.48,-5,r*.58,-4,0,-6);
   ctx.restore();
  }
 }
 ctx.restore();
}
function rock(x,y,s){
 shadow(x,y,s);
 local(x,y,s);
 shape('#253553',-11,-2,-6,-10,3,-12,9,-8,12,-1,6,1,-6,1);
 shape('#617694',-10,-2,-6,-10,1,-8,-3,-1);
 shape('#425878',-2,-1,2,-10,8,-7,6,-3);
 shape('#a4cdf3',-10,-4,-7,-10,2,-13,8,-10,10,-6,5,-7,2,-5,-3,-6);
 shape('white',-10,-5,-7,-11,2,-14,8,-11,9,-8,4,-9,1,-7,-4,-8);
 ctx.restore();
}
const backdrop=document.createElement('canvas');
function landscape(){
 const scale=Math.max(3,Math.ceil(innerHeight/300));
 canvas.height=300*scale;
 w=300*innerWidth/innerHeight;
 canvas.width=Math.round(w*scale);
 ctx.scale(scale,scale);
 seed=38;
 box(0,0,w,150,gradient(0,145,'#1663c7','#38b5f6','#fff5de'));
 const sun=ctx.createRadialGradient(w*.79,61,0,w*.79,61,58);
 sun.addColorStop(0,'#fffde4');sun.addColorStop(1,'#fffcc800');
 box(0,0,w,145,sun);
 oval(w*.79,61,11,11,'#fffdeb');
 for(let i=0;i<w/27;i++){
  const x=random()*w,y=22+random()*75;
  for(let j=0;j<8;j++)oval(x+j*5,y-random()*3,6+random()*13,random()*4,'#ffffff55');
 }
 for(let layer=0;layer<3;layer++){
  for(let x=-80;x<w+75;x+=70+random()*48){
   const y=56+layer*21+random()*26;
   const base=161;
   const ridge=[x,y];
   for(let j=1;j<=10;j++)ridge.push(x+j*2+random()*10,y+(base-y)*j/10);
   for(let side of [-1,1]){
    const edge=[];
    for(let j=10;j>0;j--)edge.push(x+side*(j*10+random()*7),y+(base-y)*j/10);
    shape(gradient(y,base,side<0?'#fffef9':'#81b5ef','#5388c9'),...ridge,...edge);
    for(let j=0;j<15;j++){
     const a=random()*.8, b=side*random()*a*74;
     const xx=x+a*21+b,yy=y+a*(base-y);
     shape(side<0?'#618ccc77':'#2657aa77',xx,yy,xx+side*5,yy+14,xx+side*3,yy+12,xx+side*19,yy+36);
    }
   }
  }
 }
 for(let i=0;i<4;i++)for(let x=0;x<w;x+=1.3){
  const y=120+i*6+6*Math.sin(x*.04+i)+random()*7;
  shape(['#6796cd','#407cb5','#205b91','#154268'][i],x,y,x-4,155,x+4,155);
 }
 box(0,143,w,158,gradient(143,300,'#a6d3fa','#ffffff','#d1e9ff'));
 shape('#ffffff70',w*.45,143,w*.55,143,w*.94,300,w*.06,300);
 for(let i=0;i<650;i++)oval(random()*w,144+random()*157,random()*6,.33,random()<.5?'#fff':'#81b5eb44');
 backdrop.width=canvas.width;
 backdrop.height=canvas.height;
 backdrop.getContext('2d').drawImage(canvas,0,0);
}
function skier(x,y,s,turn,angle=0,spread=0){
 local(x,y,s,angle);
 for(const d of [-1,1]){
  local(0,-9,1,-d*spread*1.05);
  ctx.translate(0,9);
  oval(d*4,-2,1.3,6,'#102546',d*.16);
  oval(d*4.5,1,1,2.7,'#ff3926',d*.16);
  oval(d*3,-6,2.2,5,'#122141',d*.1);
  oval(d*3.4,-4,1,2,'#446497');
  ctx.restore();
  shape('#263958',d*7,-11,d*11,0,d*7.7,-12);
  oval(d*10.5,-1,1.2,.5,'#16274b');
 }
 ctx.translate(turn*2,-10);
 ctx.rotate(turn*.18);
 for(const d of [-1,1]){
  oval(d*5,-3,2.2,4.6,d<0?'#ff4834':'#ca0929',-d*(.55+spread));
  oval(d*(7+2*spread),-spread*3,1.8,2,'#14244a');
 }
 oval(0,-4,5,5.6,gradient(-9,1,'#ff6c3e','#ff1621','#ab0629'));
 box(-.4,-7,.8,8,'#880b25');
 box(-3,-4,1.9,.9,'white');
 oval(0,-9,4,2,'#142040');
 oval(0,-13,5.6,5.6,'#bd0d2a');
 oval(-.6,-14,5,4.9,'#ff372f');
 oval(-2,-17,2,.5,'#ffa78c',-.28);
 oval(0,-12,6,3.6,'#0a1c39');
 oval(0,-12,5.2,2.6,gradient(-15,-9,'#fff','#44efff','#006ed5','#4522aa'));
 shape('#ffffffac',-4,-11,-2,-14,0,-14,-2,-10);
 ctx.restore();
}
function bigfoot(x,y,s,phase,bite=0,leap=0,holding=false){
 if(!leap)shadow(x,y,s);
 local(x,y-Math.abs(Math.sin(phase))*2,s);
 for(const d of [-1,1]){
  const stride=d*Math.sin(phase);
  oval(d*4,-6+stride*3,3.5,6,'#392038');
  oval(d*5,-2+stride*3,4,2.3,'#522e32');
  if(holding)continue;
  oval(d*9,-13-stride*4-leap*8,3.7,8,'#492232',-d*.4);
  oval(d*11,-8-stride*5-leap*17,3.3,3.4,'#a25a39');
 }
 oval(0,-14,9,10,gradient(-24,-4,"#ab5830","#6c342c","#351f35"));
 for(let j=-4;j<=4;j++)shape("#492335",j*2-2,-15,j*2+2,-15,j*2,-8+Math.abs(j));
 for(const side of [-1,1]){
  const dark=side<0?'#884128':'#442035';
  shape(dark,side*8,-21,side*10,-15,side*7,-9,side*4,-19);
  shape(side<0?'#ba6240':'#663130',side*6,-22,side*9,-18,side*4,-15);
 }
 oval(0,-13,5,6,'#925032');
 for(let j=-3;j<=3;j++)shape('#73382a',j*2-4,-19,j*2+4,-19,j*2,-13+Math.abs(j));
 oval(0,-22,7,7,'#522536');
 shape('#73382a',-6,-24,-3,-29,-2,-27,1,-31,2,-28,4,-29,6,-24);
 shape('#723426',-6,-24,-2,-26,0,-23,-3,-20,-6,-21);
 shape('#3f1a30',6,-24,2,-26,0,-23,3,-20,6,-21);
 oval(0,-20,5,4,'#da8550');
 oval(0,-21,2,1,'#29172a');
 oval(0,-18,3+bite*2,1+bite*4,'#321928');
 for(const d of [-1,1]){
  oval(d*2.5,-23,2.4,1.65,'#251630',-d*.3);
  oval(d*2,-23,1,.6,'#ffda38',-d*.3);
  shape('white',d,-17,d*2,-19,d*2.5,-17);
 }
 ctx.restore();
}

function ramp(x,y,s,type){
 const jump=jumps[type];
 local(x,y,s);
 shadow(0,7,1.3);
 shape('#162751',-12,-16,12,-16,16,5,16,10,-16,10,-16,5);
 shape(gradient(-15,6,'#fff',jump.color,jump.color),-11,-15,11,-15,15,5,-15,5);
 box(-15,6,30,2,jump.color);
 for(let i=0;i<=type;i++){
  const h=-14+i*3;
  shape('#fff',-8,h,0,h+2,8,h,8,h+1.6,0,h+3.6,-8,h+1.6);
 }
 ctx.font='900 9px monospace';
 ctx.textAlign='center';
 ctx.fillStyle='#152a52';
 ctx.fillText(jump.value,0,4);
 ctx.restore();
}

// The camera follows the skier. Fixed objects move uphill as distance increases.
function slope(center,width,size){
 box(0,0,w,300,gradient(0,300,'#93c2ec','#f9fcff','#bfdcf9'));
 for(let i=0;i<10;i++){
  const y=(i*48+480-distance*3%480)%480-70;
  const a=center+width*Math.sin(i*4)*.68;
  shape('#ffffff40',center-width,y,a,y+48,center+width,y+22);
  shape('#6eabe419',center-width,y,a,y+48,center-width,y+68);
 }
 for(const d of [-1,1]){
  const edge=center+d*width;
  box(edge,0,d*w,300,'#b6d7f5');
  for(let j=0;j<3;j++){
   for(let i=0;i<10;i++){
    const y=(i*38+j*17+380-distance*3%380)%380-5;
    pine(edge+d*(15+35*j+7*Math.sin(i*42+j)),y,(1.1+j*.28+i%3*.19)*Math.sqrt(size));
   }
  }
 }
 for(let i=0;i<160;i++){
  const y=(i*97+310-distance*3%310)%310;
  oval(center+width*Math.sin(i*67),y,.65,1+i%5,'#8cbbe73d');
 }
}

function skiTracks(center,width,size,y){
 for(const side of [-1,1]){
  ctx.beginPath();
  let drawing=false;
  for(const point of tracks){
   if(point.air){drawing=false;continue;}
   const xx=center+point.x*width+side*6*size;
   const yy=y+(point.at-distance)*3;
   if(drawing)ctx.lineTo(xx,yy);
   else ctx.moveTo(xx,yy);
   drawing=true;
  }
  ctx.strokeStyle='#80ade577';
  ctx.lineWidth=2*size;
  ctx.stroke();
  ctx.strokeStyle='white';
  ctx.lineWidth=.7*size;
  ctx.stroke();
 }
}

function pounce(x,y,size,scale,t){
 const jump=Math.min(1,t/.6);
 const lift=4*jump*(1-jump);
 const land=Math.max(0,t-.6);
 const zoom=Math.min(1,t/.85);
 const grab=Math.min(1,land/.6);
 const gulp=Math.min(1,Math.max(0,(land-.6)/.78));
 const bite=Math.sin(gulp*Math.PI*3)**2;
 const shake=land?Math.sin(land*65)*Math.exp(-land*9)*6:0;
 box(0,0,w,300,'rgba(9,17,54,'+zoom*.56+')');
 local(x+(w/2-x)*zoom+shake,y+zoom*36,1+zoom*1.15);
 const feet=-28+37*jump;
 shadow(0,feet,scale);
 if(!land)racer(0,-13*size,1.72*size,0);
 const floor=feet-39*lift;
 bigfoot(0,floor,scale,0,grab*(1-gulp)*.85+bite*.55,lift,land>0 && gulp<1);
 if(land){
  const mouth=feet-15*scale;
  const open=grab*(1-gulp)*7+bite*4;
  oval(0,mouth,7,1+open,'#3a0920');
  if(gulp<1){
   const py=6+(mouth-6)*grab;
   local(0,py,size*(1-gulp),1.57+gulp*2);
   racer(0,0,1.35,0);
   ctx.restore();
   for(const d of [-1,1]){
    shape("#512636",d*7,-11,d*14,-5,d*(14-6*grab),py+3,d*(8-6*grab),py-2);
    oval(d*(11-6*grab),py,3.5,4,"#a75b35");
   }
  }
  for(let i=-5;i<=5;i+=2){
   const h=open*Math.sqrt(1-i*i/49);
   for(const d of [-1,1])shape('#fff8cd',i-1,mouth+d*h,i+1,mouth+d*h,i,mouth+d*h*.45);
  }
  // Knock the skis loose on impact and scatter snow around the landing.
  for(const d of [-1,1]){
   local(d*Math.min(42,land*58),10+Math.min(0,140*land*land-110*land),1,d*Math.min(7.6,land*10));
   box(-1,-12,2,24,'#192955');
   box(-1,-12,2,5,'#f53428');
   ctx.restore();
  }
  for(let i=0;i<48 && land<.58;i++){
   const r=land*(50+i);
   oval(Math.cos(i*2.4)*r,8+Math.sin(i*2.4)*r*.45-65*land+140*land**2,2,2,'#ffffffce');
  }
  if(gulp===1){
   ctx.fillStyle='#ffdb42';
   ctx.font='900 10px monospace';
   ctx.textAlign='center';
   ctx.fillText('CHOMP!',0,28);
  }
 }
 ctx.restore();
}

function courseDetails(center,width,size){
 for(const side of [-1,1]){
  const edge=center+side*width;
  for(let i=0;i<6;i++){
   const y=(i*72+432-distance*3%432)%432-50;
   shape('#538bcc20',edge,y,edge-side*width*.38,y-18,edge-side*width*.22,y-8,
    edge-side*width*.47,y-12,edge,y+14);
   local(edge+side*3,y,Math.sqrt(size));
   oval(5,0,8,1.2,'#4479ad66',-.15);
   box(-.8,-21,1.6,21,'#20385c');
   ctx.scale(side,1);
   shape(i%2?'#fa2741':'#0862dd',0,-21,13,-17,0,-12);
   shape('#fff',2,-19,8,-17,2,-15);
   ctx.restore();
  }
  const intensity=boost?1:.25;
  for(let i=0;i<23;i++){
   const y=(i*91+360-distance*7%360)%360;
   oval(center+side*width*(.54+.44*Math.sin(i*45)**2),y,.55,intensity*12,'#ffffffbd');
  }
 }
 for(let i=0;i<45;i++){
  const y=(i*73+310-distance*3%310)%310;
  const x=center+Math.sin(i*19)*width;
  const r=1.6*Math.sin(y*.1+i)**6;
  shape('#fff',x-r,y,x-.3,y-.3,x,y-r*2,x+.3,y-.3,x+r,y,x+.3,y+.3,x,y+r*2,x-.3,y+.3);
 }
}

function glow(x,y,r,color){
 const g=ctx.createRadialGradient(x,y,0,x,y,r);
 g.addColorStop(0,color);
 g.addColorStop(1,color.slice(0,7)+'00');
 oval(x,y,r,r,g);
}
function steak(x,y,s){
 local(x,y,s,-.55);
 oval(0,1,8,5.6,'#742431');
 oval(0,0,8,5.4,'#ffd99e');
 oval(-.4,0,7,4.4,'#ee4041');
 for(let i=-3;i<=1;i+=2)box(i,-3,.8,6,'#90242b');
 oval(4,0,2,2,'white');
 oval(4,0,.9,.9,'#d99d74');
 ctx.restore();
}
function pickup(x,y,s,type,time){
 shadow(x,y,s*.75);
 local(x,y-6+Math.sin(time*.005+x)*2,s);
 glow(0,0,19,'#ffef55');
 oval(0,0,11,11,'#ba6608');
 oval(0,-1,11,11,gradient(-12,10,'#fffccd','#ffc211','#ff9f00'));
 oval(0,-1,9,9,'#122b55');
 if(type==='bolt'){
  glow(0,0,22,'#00faff');
  shape('#fff',-1,-10,8,-10,2,-3,7,-3,-6,10,-3,1,-8,1);
  shape('#ffcf00',0,-9,6,-9,0,-2,5,-2,-4,6,-1,0,-6,0);
 }
 if(type==='steak')steak(0,-1,1);
 if(type==='goggles'){
  box(-8,-3,16,4,'#ff5349');
  for(const d of [-1,1]){
   oval(d*3,-1,4.1,4,'white');
   oval(d*3,-1,3.4,3.3,gradient(-4,2,'#74fcff','#118fff','#3630ad'));
   oval(d*3-1,-2,1,.65,'white');
  }
 }
 if(type==='helmet'){
  oval(0,-2,6.5,6,'#e23938');
  oval(-1,-3,5,4,'#ff7654');
  box(-1,-8,2,7,'white');
  box(-7,-2,14,3,'#56eaff');
  box(-6,1,12,4,'#122b55');
  box(-6,1,3,4,'#ee272c');
 }
 shape('white',4,-9,7,-10,8,-13,9,-10,12,-9,9,-8,8,-5,7,-8);
 ctx.restore();
}

function streamers(x,y,size,time,color){
 for(const side of [-1,1]){
  for(let i=1;i<18;i++){
   const xx=x+side*size*(6+i*.6+Math.sin(i*.4+time*.01)*2);
   oval(xx,y-i*2,size*(18-i)/9,2.5,color);
   oval(xx,y-i*2,.45,1.6,'#fff');
  }
 }
}

// Colored snow, log cabins and trail lights change with the section.
function lighting(center,width,time){
 if(zone===1)box(0,0,w,300,gradient(0,300,'#73318688','#ff987052','#ffce8877'));
 if(zone===2){
  box(0,0,w,300,gradient(0,300,'#141650bc','#075a9aaa','#41247aba'));
  for(let i=0;i<6;i++)glow(w*i/5,100+80*Math.sin(i+time*.001),85,'#48ffcd44');
 }
 for(const d of [-1,1]){
  const x=center+d*(width+42);
  const y=(distance*-3+480+d*115)%480;
  local(x,(y+480)%480-45,1);
  oval(8,0,36,6,'#1a46854a');
  box(-22,-28,44,28,'#68353a');
  for(let i=-24;i<0;i+=4)box(-22,i,44,1,'#b56643');
  shape('#432741',-30,-23,0,-49,30,-23);
  shape('#acd8ff',-31,-23,0,-51,31,-23,25,-20,0,-40,-25,-20);
  shape('white',-31,-23,0,-51,31,-23,26,-24,0,-44,-26,-22);
  box(-5,-16,10,16,'#38233b');
  for(const side of [-1,1]){
   glow(side*14,-13,14,'#ffac34bb');
   box(side*14-4,-18,8,10,'#ffef93');
   box(side*14,-18,1,10,'#9c5233');
   box(side*14-4,-14,8,1,'#9c5233');
  }
  ctx.restore();
  for(let i=0;i<6;i++){
   const yy=(i*65+390-distance*3%390)%390-5;
   const xx=center+d*width;
   if(zone)glow(xx,yy,22,zone===1?'#ffc850cc':'#00ffffcc');
   oval(xx,yy,2,2,'white');
  }
 }
}

// Low-poly skier. Coordinates are right, up, and forward from the hips.
// Transform each vertex before projecting it through the camera.
function racer(x,y,size,lean,progress=0,move=-1){
 const faces=[];
 const cycle=progress*Math.PI*2;
 const pose=Math.sin(progress*Math.PI);
 const split=move===0?pose:0;
 const tuck=move===2?pose:0;
 const yaw=lean*.42+(move===1?cycle:split*.75);
 const pitch=move===2?cycle*2:move===1?pose*1.05:0;
 const roll=-lean*.24+(move===1?pose*.9:0);
 function rotate(a,b,r){
  return [a*Math.cos(r)-b*Math.sin(r),a*Math.sin(r)+b*Math.cos(r)];
 }
 function project([a,b,c]){
  [b,c]=rotate(b,c,pitch);
  [a,c]=rotate(a,c,-yaw);
  [a,b]=rotate(a,b,roll);
  [b,c]=rotate(b,c,.49);
  const k=size*65/(65-c);
  return [x+a*k,y-b*k,c];
 }
 function face(vertices,color,light){
  const pts=vertices.map(project);
  const rgb=[16,8,0].map(shift=>Math.min(255,Math.round(((color>>shift)&255)*light)));
  faces.push({pts,depth:pts.reduce((sum,p)=>sum+p[2],0)/pts.length,paint:'rgb('+rgb.join(',')+')'});
 }
 // Join polygon rings to create tapered sleeves, skis, helmets and boots.
 function mesh(color,rings,n=8){
  const layers=rings.map(([a,b,c,rx,rz])=>Array.from({length:n},(_,i)=>{
   const angle=(i+.5)*2*Math.PI/n;
   return [a+rx*Math.sin(angle),b,c+rz*Math.cos(angle)];
  }));
  face(layers[0],color,.48);
  face(layers.at(-1),color,1.24);
  for(let k=1;k<layers.length;k++)for(let i=0;i<n;i++){
   const j=(i+1)%n, lo=layers[k-1],hi=layers[k];
   const light=.86+.32*Math.cos((i+1)*2*Math.PI/n+.95);
   face([lo[i],lo[j],hi[j],hi[i]],color,light);
  }
 }
 const navy=0x192855,red=0xff2534,white=0xe5faff;
 for(const d of [-1,1]){
  const foot=d*(2.7+split*6), level=-8+split*3+tuck*4;
  const knee=d*(2.5+split*3);
  const hand=d*(6+split*4-tuck*2);
  const glove=1+split*5+tuck;
  // Segment each ski so the boots occlude its middle during a flip.
  for(let z=-10;z<10;z+=4){
   const ski=(offset,edge,top)=>[foot+edge,level-1+top+(offset===10?1.4:0),offset];
   const block=(a,b)=>[ski(z,-1,a),ski(z,1,a),ski(z+4,1,b),ski(z+4,-1,b)];
   const top=block(0,0),bottom=block(-.6,-.6);
   face(top,z===6?red:z===2?0x1b98ff:navy,1);
   face(bottom,navy,.78);
   for(let i=0;i<4;i++){
    const j=(i+1)%4;
    face([top[i],bottom[i],bottom[j],top[j]],0x10264c,1);
   }
  }
  mesh(0x23366a,[[foot,level,0,1.3,1.6],[knee,-4+tuck*4,2+3*tuck,1.55,1.7],[d*1.5,0,0,1.8,2]],6);
  mesh(0x11203e,[[foot,level-1,.6,1.6,2.6],[foot,level+1,.3,1.45,2]],6);
  mesh(0xffbc1a,[[foot,level+.6,.4,1.5,2.2],[foot,level+1.1,.4,1.5,2.2]],6);
  mesh(red,[[hand,glove,2,1,1],[d*(5+split*2),3+split*2,-.4,1.5,1.45],[d*3,5,.5,1.7,1.6]],6);
  mesh(white,[[hand,glove,2,1.26,1.24],[hand,glove+.65,2,1.26,1.24]],6);
  mesh(navy,[[hand,glove-1.7,2,1,1],[hand,glove,2,1.4,1.5]],6);
  mesh(0x303d68,[[hand*1.32,level,-6,.21,.21],[hand,glove,2,.21,.21]],4);
 }
 mesh(red,[[0,-1,0,3.4,2.6],[0,4,.3,4.1,2.9],[0,6,.7,3.1,2.2]]);
 mesh(0xffc52c,[[0,1,.1,3.85,2.84],[0,1.65,.1,3.9,2.84]]);
 mesh(navy,[[0,5,1,3,2.7],[0,8,1,3.6,3.2]]);
 mesh(red,[[0,7,1,4,3.7],[0,10,1,4.2,4],[0,12,1,3,3],[0,12.6,1,1.7,1.7]],10);
 mesh(navy,[[0,7,2.3,4.3,3.55],[0,10,2.3,4.4,3.7]]);
 mesh(0x3388ff,[[0,7.5,3.4,3.9,2.9],[0,9.6,3.4,4,2.9]]);
 mesh(0x19ecff,[[0,8.5,3.5,3.98,2.92],[0,9.6,3.5,4,2.94]]);
 mesh(white,[[-1.4,9,6.1,1,.15],[-1,9.5,6.1,1,.15]],4);
 faces.sort((a,b)=>a.depth-b.depth);
 ctx.lineWidth=.28;
 for(const f of faces){
  ctx.beginPath();
  for(const p of f.pts)ctx.lineTo(p[0],p[1]);
  ctx.closePath();
  ctx.fillStyle=ctx.strokeStyle=f.paint;
  ctx.fill();
  ctx.stroke();
 }
}

function nitro(x,y,size,time){
 local(x,y-12*size,size);
 glow(0,0,38,'#00edff');
 for(const d of [-1,1]){
  const tail=45+8*Math.sin(time*.04+d);
  shape('#008cff',d*3,6,d*7,-tail,d*12,6);
  shape('#6ffaff',d*4,6,d*7,6-tail,d*10,6);
  shape('white',d*5,6,d*7,16-tail,d*8,6);
 }
 ctx.strokeStyle='#14eeee';
 ctx.lineWidth=1.4;
 ctx.beginPath();
 ctx.ellipse(0,0,18,24,0,0,Math.PI*2);
 ctx.stroke();
 ctx.restore();
}
