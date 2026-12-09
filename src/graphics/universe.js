import {mountWorlds,drawWorlds} from './planets.js';
import {prefs,changes,pose,motionPreference,drift,feedback} from '../preferences.js';
import {spatial} from '../audio.js';

let neutral,permission=0,waiting,tilting=false,tx=0,ty=0,vx=0,vy=0;
let frame=0,last=0,time=0,gravity=0,touchX=0,touchY=0,lastPan=0,lastCloud=0;
const clamp=x=>Math.max(-1,Math.min(1,x));
const status=value=>changes.dispatchEvent(new CustomEvent('sensor',{detail:value}));
export function calibrate(){neutral=null;tx=ty=0;wake();}
function tilt(e){
  if(!prefs.gyro || document.hidden || !Number.isFinite(e.beta) || !Number.isFinite(e.gamma))return;
  if(!neutral){neutral=[e.beta,e.gamma];tilting=true;clearTimeout(waiting);status('ready');}
  const angle=(screen.orientation?.angle??window.orientation??0)*Math.PI/180;
  const delta=(v,base)=>((v-base+540)%360-180)/25;
  const a=delta(e.gamma,neutral[1]),b=delta(e.beta,neutral[0]);
  tx=clamp(a*Math.cos(angle)+b*Math.sin(angle));ty=clamp(b*Math.cos(angle)-a*Math.sin(angle));wake();
}
export function stopTilt(){
  permission++;clearTimeout(waiting);window.removeEventListener('deviceorientation',tilt);
  tilting=false;calibrate();
}
export async function requestTilt(gesture=true){
  stopTilt();const id=permission;
  try{
    const api=window.DeviceOrientationEvent;
    if(!isSecureContext || !api)throw Error();
    if(api.requestPermission && gesture && await api.requestPermission()!=='granted')throw Error();
    if(id!==permission || !prefs.gyro)return;
    status('waiting');window.addEventListener('deviceorientation',tilt,{passive:true});
    waiting=setTimeout(()=>{if(!tilting)status('fallback');},2400);
  }catch{if(id===permission)status('fallback');}
}
screen.orientation?.addEventListener('change',calibrate);
window.addEventListener('orientationchange',calibrate);

const stars=document.querySelector('#dust'),sky=stars.getContext('2d');
let seed=2749;
function random(){seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296;}
const dust=Array.from({length:290},()=>[random(),random(),random(),random()*6.28]);
const arms=Array.from({length:12500},(_,i)=>{
  const r=Math.pow(random(),1.38),scatter=(random()+random()+random()-1.5);
  return {r,a:(i%3)*Math.PI*2/3+4.8*Math.log(.18+r)+scatter*(i%6===0?2.1:.34),
    h:(random()+random()-1)*(.023+.12*(1-r)**4),size:.24+random()**5*1.2,light:random()};
});
let galaxy,galaxyContext,quality=1,slow=0,visible=true;
const root=document.documentElement;
function resize(canvas){
  const ratio=Math.min(devicePixelRatio||1,1.5);
  const width=canvas.clientWidth,height=canvas.clientHeight;
  canvas.width=Math.round(width*ratio);canvas.height=Math.round(height*ratio);
  canvas.getContext('2d').setTransform(ratio,0,0,ratio,0,0);
}
const sizing=new ResizeObserver(entries=>{for(const {target} of entries)resize(target);wake();});
sizing.observe(stars);
const observer=new IntersectionObserver(entries=>{for(const item of entries)if(item.target===galaxy)visible=item.isIntersecting;wake();});
export function changeSky(){
  mountWorlds();
  if(galaxy){sizing.unobserve(galaxy);observer.unobserve(galaxy);}
  galaxy=document.querySelector('#galaxy');visible=true;
  if(galaxy){galaxyContext=galaxy.getContext('2d');resize(galaxy);sizing.observe(galaxy);observer.observe(galaxy);}
  wake();
}
function glow(c,x,y,r,colors){
  const g=c.createRadialGradient(x,y,0,x,y,r);
  colors.forEach((color,i)=>g.addColorStop(i/(colors.length-1),color));
  c.fillStyle=g;c.fillRect(x-r,y-r,r*2,r*2);
}
function drawGalaxy(){
  const c=galaxyContext,w=galaxy.clientWidth,h=galaxy.clientHeight;
  c.clearRect(0,0,w,h);c.save();c.translate(w*.5+pose.x*14,h*.51+pose.y*9);
  c.rotate(-.23+pose.x*.09);
  const radius=Math.min(w*.49,h*.89),inclination=.43+pose.y*.16;
  c.globalCompositeOperation='lighter';
  c.save();c.scale(1,inclination);
  glow(c,0,0,radius,['#fff3ce','#ed977671','#8374fa37','#3877ff20','#24346300']);
  c.restore();
  const colors=['#ffe4c3','#bacaff','#96c7ff','#c3a6ff','#f7fbff'];
  for(let i=0;i<arms.length*quality;i++){
    const star=arms[i],angle=star.a+time*(.088+.018/(.2+star.r));
    const depth=Math.sin(angle)*star.r,scale=radius/(1+.19*depth);
    let x=Math.cos(angle)*star.r*scale,y=(inclination*depth+star.h)*scale;
    if(gravity>.002){
      const dx=touchX-x,dy=touchY-y,force=gravity*Math.exp(-(dx*dx+dy*dy)/4300);
      x+=force*(dx-.48*dy);y+=force*(dy+.48*dx);
    }
    const size=star.size*(1.12-depth*.32);
    c.globalAlpha=(.38+.48*star.light+.12*Math.sin(time*1.8+i))*(1-star.r**5);
    c.fillStyle=colors[star.r<.21?0:i%5];c.fillRect(x,y,size,size);
    if(i%19===0){c.globalAlpha*=.095;c.fillRect(x-2,y-1,6,4);}
  }
  c.globalAlpha=1;
  glow(c,0,0,23+Math.sin(time)*2,['#fffbe9','#ffcb8bb5','#ff934800']);
  glow(c,0,0,6,['#ffffff','#fffcd6','#fff4cd00']);c.restore();
}
function paint(now){
  frame=0;if(document.hidden)return;
  const elapsed=last?now-last:33;
  if(elapsed<31){wake();return;}
  last=now;
  const dt=Math.min(.05,elapsed/1000),amount=motionPreference.matches?0:prefs.intensity/100;
  if(drift())time+=dt*(.32+amount);
  if(elapsed>48)slow++;else slow=Math.max(0,slow-1);
  if(slow>28){quality=Math.max(.34,quality-.18);slow=0;}
  vx+=((tx*amount-pose.x)*55-vx*13)*dt;vy+=((ty*amount-pose.y)*55-vy*13)*dt;
  pose.x+=vx*dt;pose.y+=vy*dt;
  if(!amount){pose.x=pose.y=vx=vy=gravity=0;}
  gravity*=Math.exp(-dt*3);
  root.style.setProperty('--px',pose.x.toFixed(4));root.style.setProperty('--py',pose.y.toFixed(4));
  if(drift() && now-lastCloud>100){
  lastCloud=now;
  root.style.setProperty('--cloud-x',(Math.sin(time*.09)*19).toFixed(2)+'px');
  root.style.setProperty('--cloud-y',(Math.cos(time*.12)*15).toFixed(2)+'px');
  }
  if(now-lastPan>115){spatial(pose.x,pose.y);lastPan=now;}
  const w=stars.clientWidth,h=stars.clientHeight;
  sky.clearRect(0,0,w,h);
  for(const [u,v,z,phase] of dust){
    const x=((u*w+time*(1+z*4)+pose.x*39*z)%w+w)%w;
    const y=((v*h-time*z*2+pose.y*30*z)%h+h)%h;
    const size=.55+z*z*1.55;
    sky.globalAlpha=.45+.32*Math.sin(time*(.5+z)+phase);
    sky.fillStyle=z>.91?'#ffe1b6':'#d6eaff';sky.fillRect(x,y,size,size);
    if(z>.95)glow(sky,x,y,6,['#9ec9ff8c','#759bff00']);
  }
  drawWorlds(time,pose);
  if(galaxy && visible)drawGalaxy();
  if(drift() || gravity>.002 || Math.abs(vx)+Math.abs(vy)+Math.abs(tx*amount-pose.x)+Math.abs(ty*amount-pose.y)>.002)wake();
}
function wake(){if(!frame && !document.hidden)frame=requestAnimationFrame(paint);}
function point(event){
  if(!event.isPrimary || motionPreference.matches || event.target.closest('dialog'))return;
  if(!tilting){tx=clamp(event.clientX/innerWidth*2-1);ty=clamp(event.clientY/innerHeight*2-1);}
  if(event.target===galaxy){
    const box=galaxy.getBoundingClientRect();
    touchX=event.clientX-box.left-box.width/2;touchY=event.clientY-box.top-box.height/2;gravity=.95;
  }
  if(event.type==='pointerdown' && event.target.closest('#galaxy,.scanner-field,.recovery-optics'))feedback('touch',event.clientX/innerWidth);
  wake();
}
document.addEventListener('pointerdown',point,{passive:true});
document.addEventListener('pointermove',e=>{if(e.buttons || e.pointerType==='mouse')point(e);},{passive:true});
for(const type of ['pointerup','pointercancel','pointerleave'])document.addEventListener(type,()=>{if(!tilting){tx=ty=0;wake();}});
document.addEventListener('visibilitychange',()=>{last=0;if(!document.hidden){calibrate();wake();}else{cancelAnimationFrame(frame);frame=0;}});
document.addEventListener('worldsready',wake);
changes.addEventListener('change',wake);
if(prefs.gyro)requestTilt(false);
wake();
