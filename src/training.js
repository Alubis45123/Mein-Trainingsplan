import { plans, regions } from './plan.js';
import { atlasImage } from './anatomy.js';

let chosen = null, lastDate = '';
export function weekday(date) { return (date.getDay()+6)%7; }

const labels = {
  de: {week:'Trainingswoche', today:'Heute', rest:'Regeneration', groups:'Muskelgruppen', front:'Vorne', back:'Hinten',
    restText:'Heute steht Erholung auf dem Plan.', dayOff:'Ruhetag · Erholung und Regeneration.', plan:'Wochenübersicht', scanner:'Muskelkarte',
    timer:'Satzpause öffnen', full:'Ganzkörper'},
  en: {week:'Training week', today:'Today', rest:'Recovery', groups:'Muscle groups', front:'Front', back:'Back',
    restText:'Today is a rest day.', dayOff:'Rest day · Recovery and regeneration.', plan:'Week overview', scanner:'Muscle map',
    timer:'Open rest timer', full:'Full body'}
};
const ring=`<svg class="scan-instrument" viewBox="0 0 400 450" fill="none" aria-hidden="true">
  <ellipse cx="198" cy="216" rx="162" ry="78" transform="rotate(-26 198 216)" stroke="#799abd" stroke-opacity=".44"/>
  <ellipse cx="213" cy="251" rx="136" ry="151" transform="rotate(18 213 251)" stroke="#bce0f9" stroke-opacity=".27" stroke-dasharray="1 7"/>
  <path d="M37 307C-5 225 228 82 360 142M38 323C137 340 353 257 366 179" stroke="#f4b574" stroke-opacity=".42"/>
  <path d="M339 86h18v234h-18M75 321H56v-19M66 79H52v24" stroke="#b8d7f0" stroke-opacity=".73"/>
  <path d="M339 106h11m0 12h-4m4 12h-4m0 13h4m-11 13h11m0 13h-4m4 13h-4m0 13h4m-11 13h11m0 13h-4m4 13h-4m0 13h4m-11 13h11m0 13h-4m4 13h-4m0 13h4" stroke="#adcce7" stroke-opacity=".72"/>
  <path d="M45 221h20l17-17M57 273h30l20-12" stroke="#ffe0ab" stroke-opacity=".63"/>
  <circle cx="82" cy="204" r="2" fill="#ffdeb4"/><circle cx="107" cy="261" r="2" fill="#ffdeb4"/>
</svg>`;

export function renderTraining(root,lang) {
  const days=plans[lang], t=labels[lang], now=new Date(), today=weekday(now);
  if(lastDate!==now.toDateString()) { chosen=today;lastDate=now.toDateString(); }
  let side=chosen===1?'back':'front', scene, disposed=false, wide=false;
  const motion=matchMedia('(prefers-reduced-motion: reduce)');
  const names=lang==='de'?['Mo','Di','Mi','Do','Fr','Sa','So']:['Mon','Tue','Wed','Thu','Fri','Sat','Sun'];
  const list=day=>day.g.map(([name,detail])=>'<div><dt>'+name+'</dt><dd>'+detail+'</dd></div>').join('');
  const week=days.map((day,index)=>`<button type="button" class="world-day" data-day="${index}" aria-label="${day.d}, ${day.t}${today===index?', '+t.today:''}" ${today===index?'aria-current="date"':''}>
    <span class="world" aria-hidden="true"><img src="./assets/anatomy/world-${index}.webp" alt="" width="40" height="40"></span><span>${names[index]}</span></button>`).join('');
  root.innerHTML=`<article class="training-view">
    <div class="training-layout">
      <div class="day-heading"><div class="scene-label">Training</div><div aria-live="polite" aria-atomic="true"><p></p><h1></h1></div></div>
      <figure class="scanner" aria-label="${t.scanner}">
        <div class="scanner-field" aria-hidden="true" data-atlas="poster">
          <div class="scan-stars"></div>
          ${ring}
          <img class="anatomy-poster" src="${atlasImage(chosen,side)}" width="580" height="648" alt="" draggable="false">
          <canvas class="anatomy-canvas"></canvas>
          <div class="scan-foreground"></div>
          <i class="scan-light"></i>
        </div>
        <div class="plate-labels" role="group" aria-label="${t.scanner}">
          <button type="button" data-anatomy="front" aria-pressed="true">${t.front}</button>
          <button type="button" data-anatomy="back" aria-pressed="false">${t.back}</button>
          <button type="button" class="full-anatomy" aria-pressed="false" hidden>${t.full}</button>
        </div>
      </figure>
      <div class="world-week" role="group" aria-label="${t.week}"><i class="week-eclipse" aria-hidden="true"></i>${week}</div>
      <a class="training-timer" href="#timer" data-route="timer"><span aria-hidden="true">▷</span> ${t.timer}</a>
      <section class="day-details"><h2></h2><dl></dl><p></p></section>
    </div>
    <details class="whole-week"><summary>${t.plan}</summary>
      ${days.map(day=>'<section><h3>'+day.d+' · '+day.t+'</h3>'+(day.g.length?'<dl>'+list(day)+'</dl>':'<p>'+t.dayOff+'</p>')+'</section>').join('')}
    </details>
  </article>`;
  const view=root.querySelector('.training-view');
  const field=view.querySelector('.scanner-field'), poster=field.querySelector('.anatomy-poster');
  const details=view.querySelector('.day-details'), eclipse=view.querySelector('.week-eclipse');
  const selectorButtons=[...view.querySelectorAll('.world-day')], sides=[...view.querySelectorAll('[data-anatomy]')];
  const framing=view.querySelector('.full-anatomy');
  let scanPass, detailMotion=[], posterRequest=0, selectedWorld, starTrace;
  const listeners=new AbortController();
  const options={signal:listeners.signal};
  function scan(animate) {
    if(!animate || motion.matches) return;
    scanPass?.cancel(); starTrace?.cancel();
    scanPass=field.querySelector('.scan-light').animate([
      {transform:'translateY(-28px) scaleX(.58)',opacity:0},
      {opacity:.96,offset:.21},{opacity:.83,offset:.73},
      {transform:'translateY('+field.clientHeight*.92+'px) scaleX(1.11)',opacity:0}
    ],{duration:472,easing:'cubic-bezier(.27,.44,.51,1)'});
    starTrace=field.querySelector('.scan-instrument').animate([
      {transform:'perspective(520px) rotateY(-7deg) scale(1.07)'},
      {transform:'perspective(520px) rotateY(0deg) scale(1)'}
    ],{duration:520,easing:'cubic-bezier(.19,.62,.27,1)'});
  }
  function showSide(next,animate) {
    side=next;
    field.dataset.side=side;
    field.dataset.regions=regions[chosen].join(' ');
    const url=atlasImage(chosen,side,wide), ordinal=++posterRequest;
    if(poster.getAttribute('src')!==url) {
      const image=new Image();
      image.src=url;
      void image.decode().then(()=>{
        if(!disposed && ordinal===posterRequest) poster.src=url;
      }).catch(()=>{});
    }
    for(const button of sides) button.setAttribute('aria-pressed',String(button.dataset.anatomy===side));
    scene?.change(animate);
    scan(animate);
  }
  function select(index,animate) {
    chosen=index;
    framing.hidden=index>=4 || index===2;
    framing.setAttribute('aria-pressed',String(wide));
    const day=days[index];
    selectorButtons.forEach((button,i)=>button.setAttribute('aria-pressed',String(i===index)));
    eclipse.style.setProperty('--day',String(index));
    view.querySelector('.day-heading p').textContent=(index===today?t.today+'  /  ':'')+day.d;
    view.querySelector('h1').textContent=day.t;
    details.querySelector('h2').textContent=day.g.length?t.groups:t.rest;
    details.querySelector('dl').innerHTML=list(day);
    details.querySelector('p').textContent=day.g.length?'':index===today?t.restText:t.dayOff;
    showSide(index===1?'back':'front',animate);
    selectedWorld?.cancel();
    detailMotion.forEach(animation=>animation.cancel());
    if(!animate||motion.matches) return;
    const planet=selectorButtons[index].querySelector('img');
    selectedWorld=planet.animate([
      {transform:'perspective(120px) rotateY(-49deg) scale(.88)',filter:'brightness(.52)'},
      {transform:'perspective(120px) rotateY(17deg) scale(1.16)',filter:'brightness(1.4)',offset:.54},
      {transform:'perspective(120px) rotateY(0deg) scale(1.02)',filter:'brightness(.88)'}
    ],{duration:498,easing:'cubic-bezier(.19,.61,.27,1)'});
    detailMotion=[...details.querySelectorAll('dl > div')].map((row,i)=>row.animate([
      {transform:'translateX(9px)',clipPath:'inset(0 21% 0 0)'},{transform:'none',clipPath:'inset(0)'}
    ],{duration:265,delay:i*27,easing:'ease-out'}));
  }
  select(chosen,false);
  view.addEventListener('click',event=>{
    if(event.target.closest('.full-anatomy')){
      wide=!wide;
      framing.setAttribute('aria-pressed',String(wide));
      showSide(side,event.detail>0);
      return;
    }
    const angle=event.target.closest('[data-anatomy]');
    if(angle) { if(angle.dataset.anatomy!==side) showSide(angle.dataset.anatomy,event.detail>0); return; }
    const button=event.target.closest('[data-day]');
    if(button&&+button.dataset.day!==chosen) select(+button.dataset.day,event.detail>0);
  },options);
  void import('./graphics/anatomy-scene.js').then(({attachAnatomy})=>{
    if(!disposed) scene=attachAnatomy(field,()=>({day:chosen,side,wide}));
  }).catch(()=>{});
  function stopMotion() {
    scanPass?.cancel(); starTrace?.cancel(); selectedWorld?.cancel();
    detailMotion.forEach(animation=>animation.cancel());
  }
  motion.addEventListener('change',stopMotion,options);
  return ()=>{disposed=true;listeners.abort();stopMotion();scene?.dispose();};
}
