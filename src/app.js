import {motionPreference,feedback} from './preferences.js';
import {settingsLanguage} from './settings.js';
import {changeSky} from './graphics/universe.js';
import {scene} from './audio.js';
import { createRefraction, morphGlyph } from './graphics/motion.js';
import { renderTraining } from './training.js';
import { initTimer, renderTimer } from './timer.js';
import { renderDashboard, renderWeight } from './measurements.js';

const screens = { training: renderTraining, dashboard: renderDashboard, timer: renderTimer, weight: renderWeight };
const strings = {
  de: { subtitle: 'Trainingssystem', nav: 'Hauptnavigation', language: 'Sprache', skip: 'Zum Inhalt', weight: 'Gewicht' },
  en: { subtitle: 'Human Performance System', nav: 'Main navigation', language: 'Language', skip: 'Skip to content', weight: 'Weight' }
};
const root = document.querySelector('#view');
const nav = document.querySelector('.dock');
const links = [...nav.querySelectorAll('[data-route]')];
const languageKey = 'gym-language-v1';
const readLanguage = () => {
  try { return localStorage.getItem(languageKey) === 'en' ? 'en' : 'de'; } catch { return 'de'; }
};
let language = readLanguage();
let active = '';
let cleanup;
let transition;
let currentDay = '';
const motion = motionPreference;
const warped = createRefraction(document.querySelector('.universe'),motion);
const reticles=links.map(link=>morphGlyph(link.querySelector('.dock-reticle'),
  [2,13,3,13,3,14,2,14,25,13,26,13,26,14,25,14],
  [1,11,5,7,5,8,2,12,23,20,27,15,27,16,24,21],motion));
const focusRail=nav.querySelector('.nav-track');
let railMotion;

function lightLayer(name) {
  const layer = document.createElement('i');
  layer.className = name;
  layer.setAttribute('aria-hidden','true');
  document.body.append(layer);
  return layer;
}
const lens = lightLayer('warp-light');
const touch = lightLayer('touch-light');
const starField = document.querySelector('.star-field');
const horizon = document.querySelector('.planet-limb');
const scenicLayers = [starField,horizon,lens];
document.addEventListener('pointerdown', event => {
  if (motion.matches || !event.isPrimary || !touch.animate || !event.target.closest('button:enabled, .dock a')) return;
  if (!event.target.closest('.dock')) warped.play(event.clientX,event.clientY,.7);
  touch.style.left = event.clientX + 'px';
  touch.style.top = event.clientY + 'px';
  touch.getAnimations().forEach(animation => animation.cancel());
  touch.animate([{opacity:.8,transform:'scale(.3)'},{opacity:0,transform:'scale(1.25)'}], {duration:250,easing:'ease-out'});
}, {passive:true});

function syncDate() {
  const now = new Date();
  const day = [now.getFullYear(), String(now.getMonth()+1).padStart(2,'0'), String(now.getDate()).padStart(2,'0')].join('-');
  const label = document.querySelector('#calendar');
  label.dateTime = day;
  const locale = language === 'de' ? 'de-DE' : 'en-GB';
  const fullDate = new Intl.DateTimeFormat(locale,{weekday:'long',day:'numeric',month:'long',year:'numeric'}).format(now);
  label.textContent = new Intl.DateTimeFormat(locale,{day:'2-digit',month:'short'}).format(now);
  label.setAttribute('aria-label',fullDate);
  label.title = fullDate;
  if (currentDay && day !== currentDay && active === 'training') mount(active, false);
  currentDay = day;
}

function translateShell() {
  settingsLanguage(language);
  const t = strings[language];
  document.documentElement.lang = language;
  document.title = 'ÜBERMENSCH · ' + t.subtitle;
  document.querySelector('#subtitle').textContent = t.subtitle;
  document.querySelector('#skip').textContent = t.skip;
  document.querySelector('#language').setAttribute('aria-label', t.language);
  nav.setAttribute('aria-label', t.nav);
  nav.querySelector('[data-route="weight"] span').textContent = t.weight;
  for (const control of document.querySelectorAll('[data-language]')) {
    control.setAttribute('aria-pressed', String(control.dataset.language === language));
  }
  syncDate();
}

function mount(next, animate = true) {
  const previous = active;
  const railStart = getComputedStyle(focusRail).transform;
  railMotion?.cancel();
  cleanup?.();
  transition?.cancel();
  for (const layer of scenicLayers) layer.getAnimations?.().forEach(animation=>animation.cancel());
  root.replaceChildren();
  active = next;
  root.dataset.view = active;
  document.body.dataset.scene = active;
  cleanup = screens[active](root, language);
  changeSky();
  scene(active);
  if(previous && previous!==active)feedback("navigate");
  const position = links.findIndex(link => link.dataset.route === active);
  nav.firstElementChild.style.setProperty('--active-index', String(position));
  for (const [index,link] of links.entries()) {
    reticles[index].set(link.dataset.route === active,!previous || !animate);
    if (link.dataset.route === active) link.setAttribute('aria-current','page');
    else link.removeAttribute('aria-current');
  }
  if (previous !== next) window.scrollTo(0, 0);
  if (animate && previous !== next && !motion.matches && root.animate) {
    const direction = position > links.findIndex(link => link.dataset.route === previous) ? 1 : -1;
    const timing = {duration:196,easing:'cubic-bezier(.17,.70,.28,1)'};
    const horizonRest = getComputedStyle(horizon).transform;
    const railEnd = getComputedStyle(focusRail).transform;
    railMotion = focusRail.animate([
      {transform:railStart,filter:'brightness(.5)'},
      {transform:railEnd,filter:'brightness(1.65)',offset:.74},
      {transform:railEnd,filter:'none'}
    ],{duration:380,easing:'cubic-bezier(.15,.55,.3,1)'});
    const origin=links[position].getBoundingClientRect();
    warped.play(origin.x+origin.width/2,innerHeight*.42,direction,true);
    lens.animate([
      {opacity:.52,transform:'perspective(500px) rotateY('+direction*28+'deg) scale(.66,.34)'},
      {opacity:.33,transform:'perspective(500px) rotateY('+direction*8+'deg) scale(1.18,.79)',offset:.51},
      {opacity:0,transform:'perspective(500px) rotateY(0deg) scale(1.38,1.23)'}
    ],timing);
    starField.animate([
      {transform:'perspective(600px) translateX('+direction*2.5+'%) rotateY('+direction*5+'deg) scale(1.065)'},
      {transform:'none'}
    ],timing);
    horizon.animate([{transform:'translateX('+direction*17+'px) translateY(3px) '+horizonRest},
      {transform:horizonRest}],timing);
    transition = root.animate([
      {transform:'perspective(630px) translate3d('+direction*27+'px,7px,-45px) rotateY('+direction*8+'deg)'},
      {transform:'perspective(630px) translate3d('+direction*-2+'px,-1px,4px) rotateY('+direction*-.8+'deg)',offset:.74},
      {transform:'none'}
    ],timing);
  }
}
function route() {
  const requested = location.hash.slice(1);
  const next = Object.hasOwn(screens, requested) ? requested : 'training';
  if (next !== active) mount(next, !!active);
}
function setLanguage(next, persist) {
  if (next === language || !(next in strings)) return;
  language = next;
  if (persist) { try { localStorage.setItem(languageKey, next); } catch { /* Session use remains available. */ } }
  translateShell();
  mount(active, false);
}
document.addEventListener('click', event => {
  const languageButton = event.target.closest('[data-language]');
  if (languageButton) { setLanguage(languageButton.dataset.language, true); return; }
  const link = event.target.closest('[data-route]');
  if (!link || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey || event.button > 0) return;
  const next = link.dataset.route;
  if (!Object.hasOwn(screens,next)) return;
  event.preventDefault();
  if (next !== active) {
    history.pushState(null, '', '#' + next);
    const keyboard = event.detail === 0;
    mount(next, !keyboard);
    if (keyboard || !nav.contains(link)) root.focus({ preventScroll:true });
  }
});
document.querySelector('#skip').addEventListener('click', event => { event.preventDefault(); root.focus(); });
window.addEventListener('hashchange', route);
window.addEventListener('popstate', route);
window.addEventListener('storage', event => {
  if (event.key === languageKey || event.key === null) setLanguage(readLanguage(), false);
});
document.addEventListener('visibilitychange', () => { if (!document.hidden) syncDate(); });
window.addEventListener('pageshow', syncDate);
function atLocalMidnight() {
  const now = new Date();
  const next = new Date(now.getFullYear(), now.getMonth(), now.getDate() + 1);
  setTimeout(() => { syncDate(); atLocalMidnight(); }, next - now + 50);
}
atLocalMidnight();
motion.addEventListener('change', () => {
  if (!motion.matches) return;
  transition?.cancel();
  railMotion?.cancel();
  warped.stop();
  reticles.forEach((glyph,index)=>glyph.set(links[index].dataset.route===active,true));
  for (const layer of [touch,...scenicLayers]) layer.getAnimations?.().forEach(animation => animation.cancel());
});
initTimer();
translateShell();
route();
if ('serviceWorker' in navigator) {
  window.addEventListener('load', () => {
    navigator.serviceWorker.register('./sw.js').catch(error => console.warn('Offline cache:', error.message));
  });
}
