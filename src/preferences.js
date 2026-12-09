const key='gym-universe-v1';
const defaults={sound:false,volume:25,hole:true,galaxy:true,space:false,effects:true,gyro:false,ambient:true,intensity:70,reduce:false,haptic:false};
export const prefs={...defaults};
try {
  const saved=globalThis.document ? JSON.parse(localStorage.getItem(key)) : null;
  for(const [name,value] of Object.entries(defaults)){
    if(typeof saved?.[name]===typeof value) prefs[name]=typeof value==='number'?Math.max(0,Math.min(100,saved[name])):saved[name];
  }
} catch {}
const system=globalThis.matchMedia?.('(prefers-reduced-motion: reduce)');
export const motionPreference=new EventTarget();
export const changes=new EventTarget();
export const drift=()=>prefs.ambient && !motionPreference.matches && prefs.intensity>0;
export const pose={x:0,y:0};
function refresh(){
  const reduced=!!system?.matches || prefs.reduce;
  if(globalThis.document){
    document.documentElement.dataset.reduce=String(reduced);
    document.documentElement.dataset.ambient=String(!reduced && prefs.ambient && prefs.intensity>0);
  }
  if(motionPreference.matches!==reduced){
    motionPreference.matches=reduced;
    motionPreference.dispatchEvent(new Event('change'));
  }
  changes.dispatchEvent(new Event('change'));
}
export function setPreference(name,value){
  prefs[name]=value;
  try{localStorage.setItem(key,JSON.stringify(prefs));}catch{}
  refresh();
}
system?.addEventListener('change',refresh);
refresh();
export function feedback(kind,detail=0){
  if(prefs.haptic && ['planet','save'].includes(kind)) navigator.vibrate?.(12);
  changes.dispatchEvent(new CustomEvent('effect',{detail:{kind,value:detail}}));
}
