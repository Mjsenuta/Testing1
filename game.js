const result=document.querySelector('strong');
const menu=document.querySelector('main'), start=document.querySelector('#start');
const controls=document.querySelector('footer'), sound=document.querySelector('#sound');
const meters=document.querySelector('#meters'), best=document.querySelector('#best');
let record=0;
try { record=Number(localStorage.powderBest)||0; } catch {}
best.textContent=record+' m';
logo('POWDER','RUN');
landscape();
addEventListener('resize',landscape);

let audio, enabled=true;
function beep(frequency){
 if(!enabled || !window.AudioContext)return;
 audio ??= new AudioContext();
 const note=audio.createOscillator(), volume=audio.createGain();
 note.frequency.value=frequency;
 note.type='square';
 volume.gain.setValueAtTime(.045,audio.currentTime);
 volume.gain.exponentialRampToValueAtTime(.001,audio.currentTime+.25);
 note.connect(volume).connect(audio.destination);
 note.start();
 note.stop(audio.currentTime+.26);
}
sound.onclick=()=>{
 enabled=!enabled;
 sound.setAttribute('aria-pressed',enabled);
 beep(660);
 sound.blur();
};

let playing=false, distance=0, position=0, turn=0, obstacles=[], nextRow;
let air=0, chase=0, impact=null;
function jump(){
 if(playing && !air){
  air=.88;
  beep(790);
 }
}
function height(){
 const t=air/.88;
 return 4*t*(1-t);
}
const keys=new Set();
function reset(){
 playing=true;
 impact=null;
 air=chase=0;
 result.hidden=true;
 menu.hidden=true;
 controls.hidden=false;
 distance=position=turn=0;
 obstacles=[{x:0,at:32,draw:rock},{x:0,at:56,draw:pine}];
 nextRow=80;
 beep(520);
}
start.onclick=reset;
addEventListener('keydown',e=>{
 if(e.key==='ArrowLeft'||e.key==='ArrowRight'){
  e.preventDefault();
  keys.add(e.key);
 }
 if(playing && e.code==='Space'){
  e.preventDefault();
  if(!e.repeat)jump();
 }
 if(!impact && !playing && !e.repeat && ['Enter',' '].includes(e.key) && e.target!==sound){
  e.preventDefault();
  reset();
 }
});
addEventListener('keyup',e=>keys.delete(e.key));
addEventListener('blur',()=>keys.clear());
[...controls.children].forEach((button,i)=>{
 if(button.id==='jump'){
  button.onpointerdown=jump;
  return;
 }
 const key=i?'ArrowRight':'ArrowLeft';
 button.onpointerdown=e=>{
  button.setPointerCapture(e.pointerId);
  keys.add(key);
 };
 button.onlostpointercapture=()=>keys.delete(key);
});
function crash(o){
 impact={object:o,time:0};
 playing=false;
 controls.hidden=true;
 keys.clear();
 beep(o.draw===pine?85:165);
 try { localStorage.powderBest=record; } catch {}
}
function finish(){
 impact=null;
 menu.hidden=false;
 logo('CRASH','');
 result.textContent=Math.floor(distance)+' m';
 result.hidden=false;
 turn=0;
 start.textContent='Restart';

}
function update(dt){
 const speed=Math.min(32,11+distance*.022);
 distance+=speed*dt;
 air=Math.max(0,air-dt);
 chase+=(position-chase)*dt*2.2;
 meters.textContent=Math.floor(distance)+' m';
 record=Math.max(record,Math.floor(distance));
 best.textContent=record+' m';
 turn=Number(keys.has('ArrowRight'))-Number(keys.has('ArrowLeft'));
 position=Math.max(-1,Math.min(1,position+turn*dt*1.45));

 // Leave three of five lanes free in every row.
 while(nextRow<distance+70){
  const lane=Math.floor(Math.random()*5);
  for(const index of [lane,(lane+2)%5]){
   obstacles.push({x:(index-2)*.46,at:nextRow,draw:Math.random()<.65?pine:rock});
  }
  nextRow+=18+Math.random()*9;
 }
 obstacles=obstacles.filter(o=>o.at>distance-22);
 for(const o of obstacles){
  if(Math.abs(o.at-distance)<1 && Math.abs(position-o.x)<(o.draw===pine?.14:.21)){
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
 for(let side of [-1,1]){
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
 if(playing || impact){
  bigfoot(center+chase*width*.62+Math.min(39,w*.23)*(.9+.15*Math.sin(time*.002)),185+Math.min(distance/85,8)+t*12,1.32*Math.sqrt(size),time*.012);
  for(let i=0;i<32;i++){
   const p=((i+distance/9)%32)/32;
   box(center+Math.sin(i*34)*width*p,144+156*p*p,2,1+p*4,'#bedefa');
  }
  for(const o of [...obstacles].reverse()){
   const depth=70/(70+(o.at-distance)*1.6);
   const shake=o===impact?.object && o.draw===pine?Math.sin(t*35)*5*Math.exp(-t*3):0;
   o.draw(center+o.x*width*depth+shake,143+90*depth*depth,1.45*depth*size);
  }
 }
 if(impact){
  const tree=impact.object.draw===pine;
  const progress=Math.min(1,t/(tree?.55:.85));
  const direction=position>0?-1:1;
  const slide=tree?0:direction*progress*38*size;
  const lift=tree?0:Math.sin(progress*Math.PI)*44*size;
  shadow(x+slide,233+progress*13,size);
  skier(x+slide,233+progress*13-lift,1.6*size,0,
        tree?progress*1.57:direction*progress*7.85);
  // Snow drops from branches or sprays out from the rock.
  for(let i=0;i<70;i++){
   const u=t-i*.004;
   if(u<0)continue;
   const y=tree?233-size*(20+i%40)+106*u*u:233-u*(40+i)+145*u*u;
   if(y<250)oval(x+Math.sin(i*64)*(tree?14+u*18:u*64),y,1+i%3,1+i%3,'#ffffffda');
  }
 }else if(playing){
  shadow(x,233,size*1.6);
  if(!air)for(let i=0;i<40;i++){
   const u=(time*.002+i/40)%1;
   oval(x+size*((i%2?1:-1)*(6+u*13)-turn*u*16),233-u*10*Math.sin(i)+u*9,1.6*u,1.2*u,'#fff');
  }
  skier(x,233-height()*42*size,1.6*size,turn,turn*height()*.23);
 }else{
  shadow(center,207,2);
  skier(center,207,2,0);
 }
 for(let i=0;i<80;i++)box((i*97+Math.sin(time/900+i)*5+w)%w,(i*57+time*(.009+i%3*.006))%300,1+i%2,1+i%2,'#ffffffbb');
}
let last=0;
function frame(now){
 // Use elapsed seconds so motion stays consistent across refresh rates.
 const dt=Math.min(.05,(now-last)/1000);
 if(playing)update(dt);
 else if(impact){
  impact.time+=dt;
  if(impact.time>1.35)finish();
 }
 last=now;
 render(now);
 requestAnimationFrame(frame);
}
requestAnimationFrame(frame);
