import {motionPreference} from '../preferences.js';
import { chartGeometry } from './data.js';

const ns = 'http://www.w3.org/2000/svg';
function svg(tag, attributes = {}, text) {
  const element = document.createElementNS(ns, tag);
  for (const [name, value] of Object.entries(attributes)) element.setAttribute(name, value);
  if (text !== undefined) element.textContent = text;
  return element;
}

export const weightText = (w, lang) => w.toLocaleString(lang === 'en' ? 'en-GB' : 'de-DE',
  { minimumFractionDigits: 1, maximumFractionDigits: 1 });
export const dayText = (d, lang, short = false) => new Date(d + 'T12:00:00Z').toLocaleDateString(
  lang === 'en' ? 'en-GB' : 'de-DE',
  { day: '2-digit', month: 'short', ...(!short && { year: 'numeric' }), timeZone: 'UTC' });

export function landscapeMarkup(t) {
  return `<figure class="ms-land">
    <figcaption class="ms-land-head"><h2>${t.trend}</h2><span class="ms-legend">${t.legend}</span></figcaption>
    <div class="ms-field"><svg class="ms-chart" aria-hidden="true" focusable="false"></svg>
      <div class="ms-chart-empty" hidden><span class="ms-ocular" aria-hidden="true"></span><strong>${t.first}</strong><span>${t.firstHint}</span></div>
    </div>
    <div class="ms-inspect" hidden>
      <div class="ms-selection" aria-live="polite" aria-atomic="true"></div>
      <div class="ms-step">
        <button type="button" class="ms-prev" aria-label="${t.prev}">‹</button>
        <button type="button" class="ms-next" aria-label="${t.next}">›</button>
      </div>
    </div>
  </figure>`;
}

const coordinate = ({x,y}) => `${x.toFixed(2)} ${y.toFixed(2)}`;
const combine = points => points.length ? 'M'+points.map(coordinate).join('L') : '';
function paintAxes(group, entries, box, ticks, lang) {
  const {left,right,top,bottom}=box;
  const frame = `M${left} ${top}V${bottom}H${right}M${right} ${top}v8M${right-8} ${top}h8`;
  const content = [svg('path',{class:'ms-axis-frame',d:frame})];
  if (!entries.length) { group.replaceChildren(); return; }
  for(const {y,value} of ticks) {
    content.push(svg('path',{class:'ms-axis-tick',d:`M${left} ${y}H${right}`}),
      svg('text',{class:'ms-axis-weight',x:left-8,y:y+4,'text-anchor':'end'},value.toLocaleString(lang)));
  }
  const first=entries[0],last=entries.at(-1),dateY=bottom+19;
  if (first.d===last.d) {
    content.push(svg('text',{class:'ms-axis-date',x:(left+right)/2,y:dateY,'text-anchor':'middle'},dayText(first.d,lang,true)));
  } else {
    const short=first.d.slice(0,4)===last.d.slice(0,4);
    content.push(svg('text',{class:'ms-axis-date',x:left,y:dateY},dayText(first.d,lang,short)),
      svg('text',{class:'ms-axis-date',x:right,y:dateY,'text-anchor':'end'},dayText(last.d,lang,short)));
  }
  group.replaceChildren(...content);
}

export function mountLandscape(figure, lang) {
  const drawing = figure.querySelector('.ms-chart');
  const empty = figure.querySelector('.ms-chart-empty');
  const details = figure.querySelector('.ms-inspect');
  const readout = figure.querySelector('.ms-selection');
  const prev = figure.querySelector('.ms-prev'), next = figure.querySelector('.ms-next');
  const listeners = new AbortController();
  const options = {signal:listeners.signal};
  const motion=motionPreference;
  const gradient=svg('linearGradient',{id:'weight-fill',x2:0,y2:1});
  gradient.append(svg('stop',{offset:0,'stop-color':'#91caff','stop-opacity':.32}),
    svg('stop',{offset:1,'stop-color':'#9b96ff','stop-opacity':.015}));
  const defs=svg('defs');defs.append(gradient);
  const axes = svg('g',{class:'ms-axes'});
  const series = svg('g',{class:'ms-series'});
  const line = svg('path',{class:'ms-path'});
  const area=svg('path',{fill:'url(#weight-fill)'});
  const sweep = svg('path',{class:'ms-data-sweep',pathLength:1});
  const marks = svg('path',{class:'ms-marks'});
  const updateGlow = svg('path',{class:'ms-update-path'});
  const cursor = svg('path',{class:'ms-guide'});
  const indicator = svg('g',{class:'ms-selected-mark'});
  const halo = svg('circle',{r:9,class:'ms-marker-halo'});
  indicator.append(halo,svg('circle',{r:3.2,class:'ms-marker-core'}),
    svg('path',{class:'ms-target-cross',d:'M-16 0h5m22 0h5M0-16v5m0 22v5'}));
  drawing.append(defs,axes,series);
  let entries=[], points=[], selection=-1, box;
  let width=0, height=0, pulse, emphasis, awakening;

  function select(index, animate = false) {
    if (!points.length) return;
    selection = Math.max(0,Math.min(entries.length-1,index));
    const {d,w}=entries[selection], point=points[selection];
    readout.textContent = dayText(d,lang)+'  ·  '+weightText(w,lang)+' kg';
    prev.disabled = selection===0;
    next.disabled = selection===entries.length-1;
    indicator.setAttribute('transform',`translate(${point.x} ${point.y})`);
    cursor.setAttribute('d',`M${point.x} ${point.y}V${box.bottom}M${box.left} ${point.y}H${point.x}`);
    pulse?.cancel();
    if (animate && !motion.matches) {
      pulse = halo.animate([{transform:'scale(.64)',opacity:1},{transform:'scale(1.7)',opacity:.42},
        {transform:'scale(1)',opacity:.8}],{duration:420,easing:'ease-out'});
    }
  }

  function draw() {
    const nextWidth = Math.max(100,Math.round(drawing.clientWidth));
    const nextHeight = Math.max(100,Math.round(drawing.clientHeight));
    width=nextWidth; height=nextHeight;
    box={left:38,right:width-18,top:19,bottom:height-27};
    drawing.setAttribute('viewBox',`0 0 ${width} ${height}`);
    const geometry=chartGeometry(entries,box);
    points=geometry?.points ?? [];
    paintAxes(axes,entries,box,geometry?.ticks ?? [],lang);
    if (!geometry) { series.replaceChildren(); return; }
    if (!marks.parentNode) series.append(updateGlow,marks,cursor,indicator);
    if (entries.length>1) {
      const path=combine(points);
      line.setAttribute('d',path);
      area.setAttribute('d',path+`L${points.at(-1).x} ${box.bottom}H${points[0].x}Z`);
      sweep.setAttribute('d',path);
      if (!line.parentNode) series.prepend(area,line,sweep);
    } else {
      line.remove();
      area.remove();
      sweep.remove();
    }
    const dots=points.map(({x,y})=>`M${(x-2.5).toFixed(2)} ${y.toFixed(2)}a2.5 2.5 0 1 0 5 0a2.5 2.5 0 1 0 -5 0`).join('');
    marks.setAttribute('d',dots);
    select(selection);
  }

  function update(data) {
    const unchanged = data.length===entries.length &&
      data.every(({d,w},index)=>entries[index].d===d && entries[index].w===w);
    if (unchanged && width) return;
    const previous = new Map(entries.map(({d,w})=>[d,w]));
    const edited = data.map(({d,w},index)=>previous.get(d)===w ? -1 : index).filter(index=>index!==-1);
    const showChange = entries.length>0 && edited.length===1 && !motion.matches;
    const firstCapture=width && entries.length===0 && data.length>1;
    entries=data;
    selection=entries.length-1;
    empty.hidden=Boolean(entries.length);
    details.hidden=!entries.length;
    figure.classList.toggle('has-data',Boolean(entries.length));
    emphasis?.cancel();
    draw();
    if (firstCapture && !motion.matches) {
      awakening=sweep.animate([{strokeDashoffset:1,opacity:.8},{strokeDashoffset:-.23,opacity:0}],{duration:860,easing:'cubic-bezier(.26,.64,.26,1)'});
    }
    if (!showChange) return;
    const at=edited[0];
    const neighbors=points.slice(Math.max(0,at-1),at+2);
    updateGlow.setAttribute('d',combine(neighbors));
    emphasis=updateGlow.animate([{opacity:.95},{opacity:0}],{duration:610,easing:'ease-out'});
    select(at,true);
  }

  function inspect(event) {
    if (!points.length) return;
    const x=event.clientX-drawing.getBoundingClientRect().left;
    let lo=0,hi=points.length-1;
    while(lo<hi) {
      const middle=Math.floor((lo+hi)/2);
      if(points[middle].x<x) lo=middle+1; else hi=middle;
    }
    if(lo>0 && Math.abs(points[lo-1].x-x)<Math.abs(points[lo].x-x)) lo--;
    if(lo!==selection)select(lo,true);
  }
  drawing.addEventListener('click',inspect,options);
  drawing.addEventListener('pointerdown',event=>{
    if(!event.isPrimary || !entries.length) return;
    drawing.setPointerCapture(event.pointerId);
    inspect(event);
  },options);
  drawing.addEventListener('pointermove',event=>{
    if(drawing.hasPointerCapture(event.pointerId)) inspect(event);
  },options);
  prev.addEventListener('click',()=>select(selection-1,true),options);
  next.addEventListener('click',()=>select(selection+1,true),options);
  motion.addEventListener('change',()=>{
    if (motion.matches) { pulse?.cancel(); emphasis?.cancel(); awakening?.cancel(); }
  },options);
  const resize=new ResizeObserver(()=>{
    if (drawing.clientWidth!==width || drawing.clientHeight!==height) draw();
  });
  resize.observe(drawing);
  return {update,destroy(){ resize.disconnect(); listeners.abort(); pulse?.cancel(); emphasis?.cancel(); awakening?.cancel(); }};
}
