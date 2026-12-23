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
function skier(x,y,s,turn,angle=0){
 local(x,y,s,angle);
 for(const d of [-1,1]){
  oval(d*4,-2,1.3,6,'#102546',d*.16);
  oval(d*4.5,1,1,2.7,'#ff3926',d*.16);
  oval(d*3,-6,2.2,5,'#122141',d*.1);
  oval(d*3.4,-4,1,2,'#446497');
  shape('#263958',d*7,-11,d*11,0,d*7.7,-12);
  oval(d*10.5,-1,1.2,.5,'#16274b');
 }
 ctx.translate(turn*2,-10);
 ctx.rotate(turn*.18);
 for(const d of [-1,1]){
  oval(d*5,-3,2.2,4.6,d<0?'#ff4834':'#ca0929',-d*.55);
  oval(d*7,0,1.8,2,'#14244a');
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
function bigfoot(x,y,s,phase){
 shadow(x,y,s);
 local(x,y-Math.abs(Math.sin(phase))*2,s);
 for(const d of [-1,1]){
  const stride=d*Math.sin(phase);
  oval(d*4,-6+stride*3,3.5,6,'#392038');
  oval(d*5,-2+stride*3,4,2.3,'#522e32');
  oval(d*9,-13-stride*4,3.7,8,'#492232',-d*.4);
  oval(d*11,-8-stride*5,3.3,3.4,'#a25a39');
 }
 oval(0,-14,9,10,'#512636');
 oval(0,-13,5,6,'#925032');
 for(let j=-3;j<=3;j++)shape('#73382a',j*2-4,-19,j*2+4,-19,j*2,-13+Math.abs(j));
 oval(0,-22,7,7,'#522536');
 shape('#73382a',-6,-24,-3,-29,-2,-27,1,-31,2,-28,4,-29,6,-24);
 oval(0,-20,5,4,'#da8550');
 oval(0,-21,2,1,'#29172a');
 oval(0,-18,3,1,'#321928');
 for(const d of [-1,1]){
  oval(d*2.5,-23,2.4,1.65,'#251630',-d*.3);
  oval(d*2,-23,1,.6,'#ffda38',-d*.3);
  shape('white',d,-17,d*2,-19,d*2.5,-17);
 }
 ctx.restore();
}
