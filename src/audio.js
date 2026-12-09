import {prefs,changes} from './preferences.js';

const tracks={hole:[['gravity',1],['halo',.38]],galaxy:[['galaxy',1]],space:[['space',1]]};
// Original additive sound beds. Each pair gives a frequency in Hz and its peak gain.
const tones={
  gravity:[[55,.046],[73.375,.032],[110,.022],[110.25,.012],[220,.008]],
  halo:[[146.75,.024],[164.75,.016],[220.125,.018],[293.625,.012]],
  galaxy:[[130.75,.027],[196,.022],[246.875,.014],[293.625,.013],[392.125,.006]],
  space:[[82.375,.025],[123.5,.019],[164.875,.012],[185,.009],[246.875,.006]],
};
const buffers=new Map();
let ctx, master, panner, filter, current, route='', requested='', preview='', previewTimeout, sleep, muted=true;
const voices=new Set();
const report=message=>changes.dispatchEvent(new CustomEvent('audio',{detail:message}));
function gain(to,value){
  const node=ctx.createGain();node.gain.value=value;node.connect(to);return node;
}
function ramp(param,value,seconds=.09){
  const now=ctx.currentTime;
  param.cancelScheduledValues(now);
  param.setTargetAtTime(value,now,seconds);
}
function makeContext(){
  ctx=new (window.AudioContext||window.webkitAudioContext)();
  const limiter=ctx.createDynamicsCompressor();
  limiter.threshold.value=-10;limiter.ratio.value=8;limiter.connect(ctx.destination);
  master=gain(limiter,0);
  panner=ctx.createStereoPanner?.() || ctx.createGain();
  panner.connect(master);
  filter=ctx.createBiquadFilter();filter.frequency.value=2600;filter.connect(panner);
}
function soundBed(name){
  if(buffers.has(name))return buffers.get(name);
  // All partials and their slow swells complete whole cycles in eight seconds.
  // The highest partial is below 400 Hz. A low sample rate keeps the buffers small.
  const seconds=8, rate=16000, buffer=ctx.createBuffer(1,seconds*rate,rate);
  const samples=buffer.getChannelData(0), step=2*Math.PI/samples.length;
  for(const [i,[hz,peak]] of tones[name].entries()){
    const cycles=hz*seconds;
    for(let n=0;n<samples.length;n++){
      const phase=n*step;
      const swell=.72+.28*Math.sin(phase*(1+i%3)+i);
      samples[n]+=peak*swell*Math.sin(phase*cycles+i);
    }
  }
  buffers.set(name,buffer);
  return buffer;
}
function retire(group,fade=.36){
  if(!group)return;
  ramp(group.bus.gain,0,fade/5);
  for(const source of group.sources) source.stop(ctx.currentTime+fade);
  setTimeout(()=>group.bus.disconnect(),fade*1000+80);
}
function atmosphere(name){
  const bus=gain(filter,0),sources=[];
  for(const [bed,level] of tracks[name]){
    const source=ctx.createBufferSource();source.buffer=soundBed(bed);source.loop=true;
    source.connect(gain(bus,level));sources.push(source);
  }
  if(name==='hole'){
    const carrier=ctx.createOscillator(), swell=ctx.createOscillator();
    const resonance=gain(bus,.012);
    carrier.type='triangle';carrier.frequency.value=146.83;carrier.connect(resonance);
    swell.frequency.value=.087;swell.connect(gain(carrier.frequency,1.6));swell.connect(gain(resonance.gain,.004));
    sources.push(carrier,swell);
  }
  for(const source of sources) source.start();
  ramp(bus.gain,1,.13);
  return {bus,sources};
}
export async function mix(){
  if(!ctx || muted || document.hidden)return;
  ramp(master.gain,prefs.volume/100*3.3,.035);
  const category=route==='timer'?'hole':route==='dashboard'?'galaxy':'space';
  const name=preview || (prefs[category]?category:prefs.space?'space':'');
  if(name===requested)return;
  requested=name;
  retire(current);current=null;
  if(!tracks[name])return;
  try{current=atmosphere(name);}
  catch{requested='';report('error');}
}
export async function enable(){
  clearTimeout(sleep);
  try{
    if(!ctx)makeContext();
    muted=false;
    await ctx.resume();
    if(!muted){report('active');await mix();}
  }catch{silence();report('error');}
}
export function stopPreview(){
  clearTimeout(previewTimeout);preview='';report('previewEnd');
  if(!prefs.sound)silence();else mix();
}
export function silence(){
  muted=true;requested='';preview='';clearTimeout(previewTimeout);
  if(!ctx)return;
  ramp(master.gain,0,.014);retire(current,.08);current=null;
  for(const source of voices)source.stop(ctx.currentTime+.07);
  clearTimeout(sleep);
  sleep=setTimeout(()=>{if(muted)ctx.suspend().catch(()=>{});},110);
  report('muted');
}
export function isPlaying(){return !!ctx && !muted && ctx.state==='running';}
export function scene(name){route=name;mix();}
export function spatial(x,y){
  if(!isPlaying())return;
  if(panner.pan)ramp(panner.pan,x*.36,.18);
  if(ctx.currentTime>glideUntil)ramp(filter.frequency,2600+y*900,.22);
}
let glideUntil=0;
function voice(kind,frequency,end,duration,level,delay=0){
  const start=ctx.currentTime+delay, envelope=gain(panner,0);
  let source;
  if(kind==='wind'){
    const buffer=ctx.createBuffer(1,Math.ceil(ctx.sampleRate*duration),ctx.sampleRate);
    const samples=buffer.getChannelData(0);
    for(let i=0;i<samples.length;i++)samples[i]=Math.random()*2-1;
    source=ctx.createBufferSource();source.buffer=buffer;
    const band=ctx.createBiquadFilter();band.type='bandpass';band.Q.value=1.3;
    band.frequency.setValueAtTime(frequency,start);band.frequency.exponentialRampToValueAtTime(end,start+duration);
    source.connect(band);band.connect(envelope);
  }else{
    source=ctx.createOscillator();source.frequency.setValueAtTime(frequency,start);
    source.frequency.exponentialRampToValueAtTime(end,start+duration);source.connect(envelope);
  }
  envelope.gain.setValueAtTime(0,start);envelope.gain.linearRampToValueAtTime(level,start+.045);
  envelope.gain.exponentialRampToValueAtTime(.00001,start+duration);
  voices.add(source);source.onended=()=>{voices.delete(source);source.disconnect();envelope.disconnect();};
  source.start(start);source.stop(start+duration+.01);
}
function effect(kind,value=0,force=false){
  if(!isPlaying() || document.hidden || (!prefs.effects && !force) || voices.size>=12)return;
  if(kind==='touch'){
    glideUntil=ctx.currentTime+.5;ramp(filter.frequency,680+value*950,.06);return;
  }
  if(kind==='navigate')voice('wind',430,1650,.43,.052);
  if(kind==='scan')voice('wind',320,2300,.58,.056);
  if(kind==='planet'){
    const f=[220,246.94,293.66,329.63,392,440,493.88][value];
    voice('tone',f*1.02,f,.82,.039);voice('tone',f*1.5,f*1.5,1,.016,.04);
  }
  if(kind==='save'){voice('tone',392,392,.55,.032);voice('tone',587.33,587.33,.85,.028,.09);}
}
export async function audition(name){
  if(preview===name){stopPreview();return;}
  clearTimeout(previewTimeout);preview=name;
  await enable();
  if(preview!==name || !isPlaying())return;
  if(name==='effects'){effect('planet',2,true);effect('scan',0,true);}
  report('preview:'+name);
  previewTimeout=setTimeout(stopPreview,name==='effects'?1500:6500);
}
changes.addEventListener('effect',e=>effect(e.detail.kind,e.detail.value));
document.addEventListener('visibilitychange',()=>{if(document.hidden)silence();});
window.addEventListener('pagehide',silence);
