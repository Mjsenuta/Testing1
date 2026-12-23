const result=document.querySelector('strong');
const menu=document.querySelector('main'), start=document.querySelector('#start');
const meters=document.querySelector('#meters'), best=document.querySelector('#best');
let record=0;
try { record=Number(localStorage.powderPoints)||0; } catch {}
best.textContent=record+' pts';
logo('POWDER','RUN');
landscape();
addEventListener('resize',landscape);

let audio, enabled=true;
function beep(frequency){
 if(!enabled || !window.AudioContext)return;
 audio ??= new AudioContext();
 if(audio.state!=="running")audio.resume();
 const note=audio.createOscillator(), volume=audio.createGain();
 note.frequency.value=frequency;
 note.type='square';
 volume.gain.setValueAtTime(.045,audio.currentTime);
 volume.gain.exponentialRampToValueAtTime(.001,audio.currentTime+.25);
 note.connect(volume).connect(audio.destination);
 note.start();
 note.stop(audio.currentTime+.26);
}
function toggleSound(){
 enabled=!enabled;
 beep(660);
 if(playing){
  message=enabled?'Sound on':'Sound off';
  flash=1;
 }else start.textContent=enabled?'Sound on · Tap to play':'Muted · Tap to play';
}

// Schedule short chiptune phrases against the audio clock.
const melody=[0,4,7,12,7,4,2,7, 9,12,16,12,9,7,4,2,
              5,9,12,17,16,12,9,5, 7,11,14,19,14,11,7,2];
let beat=0, nextNote=0;
function tone(pitch,type,level,length){
 const osc=audio.createOscillator(), envelope=audio.createGain();
 osc.type=type;
 osc.frequency.value=261.63*2**(pitch/12);
 envelope.gain.setValueAtTime(level,nextNote);
 envelope.gain.exponentialRampToValueAtTime(.0001,nextNote+length);
 osc.connect(envelope).connect(audio.destination);
 osc.start(nextNote);
 osc.stop(nextNote+length);
}
function music(){
 if(!playing || !enabled || !audio)return;
 nextNote=Math.max(nextNote,audio.currentTime);
 while(nextNote<audio.currentTime+.08){
  tone(melody[beat%32]+(beat>=32?5:0),'square',.024,.19);
  if(beat%2===0)tone([-12,-15,-19,-17][Math.floor(beat/8)%4]+(beat>=32?5:0),'triangle',.09,.31);
  if(beat%4===0)tone(-26,'sine',.12,.11);
  beat=(beat+1)%64;
  nextNote+=.135;
 }
}
setInterval(music,40);

const stats=document.querySelector('aside');
let route=2;
const tracks=[];
const jumps=[
 {name:'Spread eagle',value:250,color:'#1096df',duration:.8},
 {name:'Cork 360',value:500,color:'#ff721c',duration:.95},
 {name:'Double flip',value:800,color:'#aa39ef',duration:1.05}
];
let blast=0;
const debris=[];
let snack, multiplier, message, flash, zone;
function collect(kind){
 if(kind==='bolt'){
  blast=5;
  message='Powder blast!';
 }else if(kind==='steak'){
  snack=3;
  message='Bigfoot stopped for steak!';
 }else if(kind==='helmet'){
  multiplier=8;
  message='Helmet • Double points';
 }else{
  const reward=multiplier?300:150;
  bonus+=reward;
  message='Goggles +'+reward;
 }
 flash=1.3;
 beep(1320);
}
let gap, speed, bonus, boost, trick, row, points;
let playing=false, distance=0, position=0, turn=0, obstacles=[], nextRow;
let air=0, chase=0, impact=null;
function jump(){
 if(playing && !air){
  air=.88;
  beep(790);
 }
}
function height(){
 const t=air/(trick?trick.duration:.88);
 return 4*t*(1-t);
}
const keys=new Set();
function reset(){
 playing=true;
 impact=null;
 air=chase=dragLean=bonus=boost=points=beat=row=0;
 snack=multiplier=flash=zone=0;
 blast=debris.length=0;
 gap=16;
 route=2;
 tracks.length=0;
 trick=false;
 stats.hidden=false;
 result.hidden=true;
 menu.hidden=true;

 distance=position=turn=0;
 obstacles=[{x:0,at:23,draw:ramp,type:0},{x:-.46,at:23,draw:pickup,type:"goggles"},{x:.46,at:23,draw:pickup,type:"steak"},{x:.46,at:62,draw:pickup,type:"helmet"},{x:0,at:43,draw:pickup,type:"bolt"},{x:0,at:62,draw:rock},{x:-.8,at:62,draw:pine},{x:0,at:86,draw:pine},{x:.85,at:86,draw:rock}];
 nextRow=110;
 beep(520);
}

addEventListener('keydown',e=>{
 if(e.code==='KeyM' && !e.repeat)toggleSound();
 if(e.key==='ArrowLeft'||e.key==='ArrowRight'){
  e.preventDefault();
  keys.add(e.key);
 }
 if(playing && e.code==='Space'){
  e.preventDefault();
  if(!e.repeat)jump();
 }
 if(!impact && !playing && !e.repeat && ['Enter',' '].includes(e.key)){
  e.preventDefault();
  reset();
 }
});
addEventListener('keyup',e=>keys.delete(e.key));
// Track each finger independently so a second tap can jump during a turn.
const fingers=new Map();
let dragLean=0;
addEventListener('blur',()=>{keys.clear();fingers.clear()});
canvas.onpointerdown=e=>{
 if(impact || e.button!==0)return;
 canvas.setPointerCapture(e.pointerId);
 fingers.set(e.pointerId,{x:e.clientX,y:e.clientY,last:e.clientX,time:e.timeStamp,moved:false});
};
function drag(e){
 const f=fingers.get(e.pointerId);
 if(!f)return;
 if(Math.hypot(e.clientX-f.x,e.clientY-f.y)>8)f.moved=true;
 if(!playing || !f.moved)return;
 const delta=(e.clientX-f.last)/Math.min(innerWidth*.36,innerHeight*.55);
 position=Math.max(-1,Math.min(1,position+delta));
 if(delta)dragLean=Math.sign(delta);
 f.last=e.clientX;
}
canvas.onpointermove=drag;
canvas.onpointercancel=e=>fingers.delete(e.pointerId);
canvas.onpointerup=e=>{
 drag(e);
 const f=fingers.get(e.pointerId);
 fingers.delete(e.pointerId);
 if(!f || f.moved || impact)return;
 if(e.timeStamp-f.time>550)toggleSound();
 else if(playing)jump();
 else reset();
};
function crash(o){
 if(o.draw===bigfoot)stats.hidden=true;
 impact={object:o,time:0};
 playing=false;
 fingers.clear();
 keys.clear();
 beep(o.draw===pine?85:165);
 try { localStorage.powderPoints=record; } catch {}
}
function finish(){
 const caught=impact.object.draw===bigfoot;
 stats.hidden=true;
 impact=null;
 menu.hidden=false;
 logo('CRASH','');
 result.textContent=(caught?'Eaten! ':'')+points+' pts';
 result.hidden=false;
 turn=0;
 start.textContent='Tap anywhere to retry';

}
function update(dt){
 const base=Math.min(32,19+distance*.025);
 boost=Math.max(0,boost-dt);
 blast=Math.max(0,blast-dt);
 if(blast<1e-9)blast=0;
 for(const chunk of debris)chunk.age+=dt;
 while(debris.length && debris[0].age>.65)debris.shift();
 speed=base+(boost?6:0);
 distance+=speed*dt;
 air=Math.max(0,air-dt);
 zone=Math.floor(distance/300)%3;
 snack=Math.max(0,snack-dt);
 flash=Math.max(0,flash-dt);
 multiplier=Math.max(0,multiplier-dt);
 if(trick && !air){
  const reward=trick.value*(multiplier?2:1);
  bonus+=reward;
  message=trick.name+' +'+reward+' • Landed!';
  flash=1.2;
  trick=false;

  beep(1040);
 }
 // Bigfoot runs slightly faster than a coasting skier.
 if(snack || blast)gap=Math.min(20,gap+speed*dt);
 else gap=Math.max(0,Math.min(20,gap+(speed-base-1.65-Math.min(1.4,distance/650))*dt));
 if(!snack)chase+=(position-chase)*Math.min(1,dt*(3+12/(gap+1)));
 points=Math.floor(distance)+bonus;
 meters.textContent=points+' pts';
 record=Math.max(record,points);
 best.textContent=record+' pts';
 stats.textContent=Math.floor(distance)+' m  •  '+Math.round(speed*3.6)+' km/h  •  Gap '+Math.ceil(gap)+' m'+
  (multiplier?'  ×2 '+Math.ceil(multiplier)+'s':'')+
  '\n'+(blast?'⚡ INVINCIBLE '+blast.toFixed(1)+' s':trick?trick.name:gap<5 && !snack?'FIND A RAMP!':flash?message:snack?'Steak break • '+Math.ceil(snack)+'s':['Alpine Ridge','Sunset Pass','Aurora Valley'][zone]);
 if(!blast && !gap && Math.abs(chase-position)<.14){
  chase=position;
  crash({draw:bigfoot});
  return;
 }
 const steering=Number(keys.has('ArrowRight'))-Number(keys.has('ArrowLeft'));
 position=Math.max(-1,Math.min(1,position+steering*dt*1.95));

 turn=steering || dragLean;
 dragLean*=Math.exp(-dt*10);
 if(!tracks.length || distance-tracks.at(-1).at>.32){
  tracks.push({at:distance,x:position,air});
 }
 while(tracks.length && distance-tracks[0].at>48)tracks.shift();

 // Keep a reachable opening, but move it by one lane between rows.
 while(nextRow<distance+70){
  const difficulty=Math.min(1,nextRow/500);
  route+=route===0?1:route===4?-1:Math.random()<.5?-1:1;
  const jumpRow=++row%4===0;
  const lanes=[0,1,2,3,4].filter(n=>n!==route);
  if(Math.random()>difficulty)lanes.splice(Math.floor(Math.random()*4),1);
  for(const lane of lanes){
   obstacles.push({x:(lane-2)*.46+(Math.random()-.5)*.14,
    at:nextRow,draw:Math.random()<.65?pine:rock});
  }
  const opening={x:(route-2)*.46,at:nextRow};
  if(jumpRow){
   obstacles.push({...opening,draw:ramp,type:(row/4)%3});
  }else if(row%2){
   const items=['goggles','steak','helmet','goggles','bolt','helmet','steak','goggles'];
   obstacles.push({...opening,draw:pickup,type:items[Math.floor(row/2)%items.length]});
  }
  nextRow+=jumpRow?46:24-6*difficulty+Math.random()*3;
 }
 obstacles=obstacles.filter(o=>o.at>distance-60);
 for(const o of obstacles){
  if(o.broken)continue;
  if(o.draw===pickup){
   if(!o.used && Math.abs(o.at-distance)<1 && Math.abs(o.x-position)<.18){
    o.used=true;
    collect(o.type);
   }
   continue;
  }
  if(o.draw===ramp){
   if(!o.used && o.at<=distance && distance-o.at<2 && Math.abs(position-o.x)<.21){
    o.used=true;
    boost=1.6;
    gap=Math.min(20,gap+6);
    trick=jumps[o.type];
    air=trick.duration;
    beep(880);
   }
   continue;
  }
  if(Math.abs(o.at-distance)<1 && Math.abs(position-o.x)<(o.draw===pine?.14:.21)){
   if(blast){
    o.broken=true;
    debris.push({x:o.x,age:0,tree:o.draw===pine});
    beep(o.draw===pine?190:120);
    continue;
   }
   if(o.draw===rock && height()>.34)continue;
   crash(o);
   break;
  }
 }
}
function render(time){
 ctx.drawImage(backdrop,0,0,w,300);
 const center=w/2, width=Math.min(w*.39,175);
 const size=Math.min(1,w/245);
 if(!playing && !impact) for(let side of [-1,1]){
  for(let i=0;i<12;i++){
   const p=((i+distance/12)%12)/12;
   const x=center+side*(25+p*(width*1.45)+i%2*18);
   pine(x,147+170*p*p,.25+p*p*2.6);
  }
  if(!playing && !impact){
   pine(center+side*w*.39,228,1.95*size);
   pine(center+side*w*.48,280,3.3*size);
   rock(center+side*w*.315,254,1.45*size);
   for(let j=0;j<95;j++)box(center+side*(8+j*.24),206+j,3,1,'#b8dcfa');
  }
 }
 const x=center+position*width;
 const t=impact?.time || 0;
 const y=135;
 const caught=impact?.object.draw===bigfoot;
 if(playing || impact){
  slope(center,width,size);
  courseDetails(center,width,size);
  skiTracks(center,width,size,y);
  lighting(center,width,time);
  for(const o of obstacles){
   if(o.broken || (o.used && o.draw===pickup))continue;
   const shake=o===impact?.object && o.draw===pine?Math.sin(t*35)*5*Math.exp(-t*3):0;
   o.draw(center+o.x*width+shake,y+(o.at-distance)*3,1.45*size,o.type,time);
  }
  for(const chunk of debris){
   const t=chunk.age;
   for(let i=0;i<24;i++){
    const colors=chunk.tree?['#145859','#955731','#fff']:['#475a77','#889fb9','#fff'];
    const dx=Math.cos(i*2.4)*(10+t*92);
    local(center+chunk.x*width+dx*size,y+size*(215*t*t-t*(105+i*4)),size*(1-t/.66),i+t*12);
    shape(colors[i%3],-4,-2,4,0,0,5);
    ctx.restore();
   }
  }
  const scale=1.55*Math.sqrt(size);
  const monsterY=y-27-gap*2.05;
  if(caught){
   pounce(x,y,size,scale,t);
   return;
  }
  const bx=center+chase*width;
  bigfoot(bx,monsterY,scale,snack?0:time*.014,snack?Math.abs(Math.sin(time*.012)):0);
  if(snack)steak(bx,monsterY-scale*(14+Math.sin(time*.012)*2),scale*.72);
 }
 if(impact){
  const tree=impact.object.draw===pine;
  const progress=Math.min(1,t/(tree?.55:.85));
  const direction=position>0?-1:1;
  const slide=tree?0:direction*progress*38*size;
  const lift=tree?0:Math.sin(progress*Math.PI)*44*size;
  shadow(x+slide,y+progress*13,size);
  skier(x+slide,y+progress*13-lift,1.6*size,0,
        tree?progress*1.57:direction*progress*7.85);
  // Snow drops from branches or sprays out from the rock.
  for(let i=0;i<70;i++){
   const u=t-i*.004;
   if(u<0)continue;
   const flake=tree?y-size*(20+i%40)+106*u*u:y-u*(40+i)+145*u*u;
   if(flake<155)oval(x+Math.sin(i*64)*(tree?14+u*18:u*64),flake,1+i%3,1+i%3,'#ffffffda');
  }
 }else if(playing){
  shadow(x,y,size*1.6);
  if(!air)for(let i=0;i<40;i++){
   const u=(time*.002+i/40)%1;
   oval(x+size*((i%2?1:-1)*(6+u*13)-turn*u*16),y-u*10*Math.sin(i)-u*12,1.6*u,1.2*u,'#fff');
  }
  const spin=trick?1-air/trick.duration:0;
  const lift=height()*32*size;
  if(blast)nitro(x,y-lift,size,time);
  else if(boost || trick)streamers(x,y,size,time,trick?trick.color:'#ff9927');
  racer(x,y-13*size-lift,1.72*size,turn,spin,jumps.indexOf(trick));
 }else{
  shadow(center,207,2);
  racer(center,190,2,Math.sin(time*.001)*.45);
 }
 for(let i=0;i<80;i++)box((i*97+Math.sin(time/900+i)*5+w)%w,(i*57+time*(.009+i%3*.006))%300,1+i%2,1+i%2,'#ffffffbb');
}
let last=0;
function frame(now){
 // Use elapsed seconds so motion stays consistent across refresh rates.
 const dt=Math.min(.05,(now-last)/1000);
 // Substeps keep collisions reliable even at full speed on slower devices.
 if(playing){
  const steps=Math.ceil(dt*90);
  for(let i=0;i<steps && playing;i++)update(dt/steps);
 }
 else if(impact){
  if(impact.object.draw===bigfoot && impact.time<.6 && impact.time+dt>=.6)beep(62);
  if(impact.object.draw===bigfoot){
   for(const bite of [1.28,1.58,1.88])if(impact.time<bite && impact.time+dt>=bite)beep(85);
  }
  impact.time+=dt;
  if(impact.time>(impact.object.draw===bigfoot?2.65:1.35))finish();
 }
 last=now;
 render(now);
 requestAnimationFrame(frame);
}
requestAnimationFrame(frame);
