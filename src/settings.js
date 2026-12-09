import {prefs,setPreference,changes,motionPreference} from './preferences.js';
import * as audio from './audio.js';
import {calibrate,requestTilt,stopTilt} from './graphics/universe.js';

const words={
 de:{title:'Ton & Bewegung',close:'Schließen',sound:'Ton',volume:'Lautstärke',hole:'Schwarzes Loch',galaxy:'Galaxie',space:'Weltraumatmosphäre',effects:'Interaktionen',play:'Anhören',stop:'Stopp',motion:'Bewegung',gyro:'Auf Neigung reagieren',ambient:'Umgebung animieren',intensity:'Intensität',reduce:'Bewegung reduzieren',haptic:'Haptik, falls verfügbar',zero:'Neutralposition setzen',ready:'Neigung aktiv',waiting:'Warte auf Sensordaten',fallback:'Neigung nicht verfügbar. Ziehe mit dem Finger.',error:'Ton konnte nicht geladen werden.',resume:'Ton fortsetzen',system:'Reduzierte Bewegung ist aktiv.',silent:'Der Countdown bleibt immer stumm.'},
 en:{title:'Sound & motion',close:'Close',sound:'Sound',volume:'Volume',hole:'Black hole',galaxy:'Galaxy',space:'Space ambience',effects:'Interactions',play:'Preview',stop:'Stop',motion:'Motion',gyro:'Respond to tilt',ambient:'Animate surroundings',intensity:'Intensity',reduce:'Reduce motion',haptic:'Haptics if available',zero:'Set neutral position',ready:'Tilt active',waiting:'Waiting for sensor data',fallback:'Tilt unavailable. Drag with your finger.',error:'Audio could not be loaded.',resume:'Resume sound',system:'Reduced motion is active.',silent:'The countdown is always silent.'}
};
let lang='de',sensor='',error=false,preview='';
const sheet=document.querySelector('#settings'),open=document.querySelector('#open-settings');
function update(){
  const t=words[lang];
  for(const input of sheet.querySelectorAll('input')){
    if(input.type==='checkbox')input.checked=prefs[input.name];
    else{input.value=prefs[input.name];input.nextElementSibling.textContent=input.value+' %';}
  }
  for(const button of sheet.querySelectorAll('[data-preview]')){
    const label=preview===button.dataset.preview?t.stop:t.play;
    button.textContent=label;button.setAttribute('aria-label',label+' · '+t[button.dataset.preview]);
  }
  sheet.querySelector('#resume-sound').hidden=!prefs.sound || audio.isPlaying();
  sheet.querySelector('#audio-status').textContent=error?t.error:t.silent;
  sheet.querySelector('#tilt-status').textContent=motionPreference.matches?t.system:prefs.gyro?t[sensor]||t.waiting:'';
  sheet.querySelector('#calibrate').disabled=!prefs.gyro || motionPreference.matches;
}
export function settingsLanguage(next){
  lang=next;const t=words[lang];
  open.setAttribute('aria-label',t.title);
  const toggle=name=>`<label class="switch-row"><span>${t[name]}</span><input type="checkbox" role="switch" name="${name}"></label>`;
  const slider=name=>`<label class="level">${t[name]}<input name="${name}" type="range" min="0" max="100"><output></output></label>`;
  sheet.innerHTML=`<header><h2 id="settings-title">${t.title}</h2><button id="dismiss" aria-label="${t.close}">×</button></header>
    ${toggle('sound')}<button id="resume-sound">${t.resume}</button>${slider('volume')}
    ${['hole','galaxy','space','effects'].map(name=>`<div class="channel">${toggle(name)}<button data-preview="${name}"></button></div>`).join('')}
    <p role="status" id="audio-status"></p><h3>${t.motion}</h3>${toggle('gyro')}
    <button id="calibrate">${t.zero}</button><p id="tilt-status" role="status"></p>
    ${toggle('ambient')}${slider('intensity')}${toggle('reduce')}${toggle('haptic')}`;
  update();
}
open.onclick=()=>{update();sheet.showModal();};
sheet.addEventListener('click',event=>{
  const button=event.target.closest('button');
  if(!button)return;
  if(button.id==='dismiss')sheet.close();
  if(button.id==='resume-sound')audio.enable();
  if(button.id==='calibrate'){calibrate();requestTilt();}
  if(button.dataset.preview)audio.audition(button.dataset.preview);
});
sheet.addEventListener('close',()=>{audio.stopPreview();if(!prefs.sound)audio.silence();});
sheet.addEventListener('input',event=>{
  const input=event.target,name=input.name;
  setPreference(name,input.type==='checkbox'?input.checked:Number(input.value));
  if(name==='sound')prefs.sound?audio.enable():audio.silence();
  if(name==='gyro')prefs.gyro?requestTilt():stopTilt();
  if(['hole','galaxy','space','effects'].includes(name))audio.stopPreview();
  audio.mix();update();
});
changes.addEventListener('sensor',event=>{sensor=event.detail;if(sheet.children.length)update();});
changes.addEventListener('audio',event=>{
  if(event.detail==='error')error=true;
  if(event.detail==='active')error=false;
  if(event.detail.startsWith('preview:'))preview=event.detail.slice(8);
  if(['muted','previewEnd'].includes(event.detail))preview='';
  update();
});
changes.addEventListener('change',update);
