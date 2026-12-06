import firstPlate from './graphics/poster-preview.js';
import { outerOrbits } from './graphics/orbits.js';
import { morphGlyph } from './graphics/motion.js';

export const TIMER_KEY = 'gym-timer-v1';
export const PRESETS = Object.freeze([60, 90, 120, 180]);

// The four legacy fields keep their meanings. pausedMs preserves a fractional
// second across new pauses, including an immediate pause in the first second.
export function createClock(saved, now = Date.now, write = () => {}) {
    let duration = 90, remaining = 90, end = 0, running = false, pausedMs = null;
    function restore(record) {
        if (!record || !PRESETS.includes(record.duration)) return false;
        duration = record.duration;
        remaining = Math.min(duration, Math.max(0, Math.ceil(Number(record.remaining) || 0)));
        running = record.running === true && Number.isFinite(record.end) && record.end > 0;
        end = running ? record.end : 0;
        pausedMs = !running && Number.isFinite(record.pausedMs) && record.pausedMs > 0 &&
            Math.ceil(record.pausedMs/1000) === remaining ? record.pausedMs : null;
        return true;
    }
    restore(saved);
    const snapshot = () => ({
        duration, remaining, end, running,
        phase: running ? 'running' : remaining === 0 ? 'completed' :
            (pausedMs !== null || remaining < duration) ? 'paused' : 'idle'
    });
    function persist() {
        const record = {duration, remaining, end, running};
        if (pausedMs !== null) record.pausedMs = pausedMs;
        write(record);
    }
    function tick() {
        if (!running) return '';
        const value = Math.min(duration,Math.max(0, Math.ceil((end-now())/1000)));
        if (value === 0) {
            remaining = 0;
            running = false;
            end = 0;
            persist();
            return 'complete';
        }
        if (value === remaining) return '';
        remaining = value;
        return 'tick';
    }
    function start() {
        if (running) return '';
        const wasPaused = snapshot().phase === 'paused';
        if (!remaining) remaining = duration;
        end = now() + (pausedMs ?? remaining*1000);
        running = true;
        pausedMs = null;
        persist();
        return wasPaused ? 'resume' : 'start';
    }
    function pause() {
        if (!running) return '';
        if (tick() === 'complete') return 'complete';
        pausedMs = Math.min(duration*1000,Math.max(1,end-now()));
        remaining = Math.ceil(pausedMs/1000);
        running = false;
        end = 0;
        persist();
        return 'pause';
    }
    function reset(seconds = duration) {
        if (!PRESETS.includes(seconds)) return '';
        duration = remaining = seconds;
        running = false;
        end = 0;
        pausedMs = null;
        persist();
        return 'reset';
    }
    return {snapshot, restore, tick, start, pause, reset};
}

let service;
function readRecord() {
    try {return JSON.parse(localStorage.getItem(TIMER_KEY));} catch {return null;}
}
function writeRecord(record) {
    try {
        localStorage.setItem(TIMER_KEY,JSON.stringify(record));
        return true;
    } catch { return false; }
}

export function initTimer() {
    if (service) return service;
    let unsaved = false;
    const clock = createClock(readRecord(),Date.now,record => { unsaved = !writeRecord(record); });
    const listeners = new Set();
    let timeout = 0, audio = null, claiming = false;
    function prepareAudio() {
        try {
            const Audio = window.AudioContext || window.webkitAudioContext;
            if (!Audio) return;
            audio ??= new Audio();
            if (audio.state === 'suspended') void audio.resume().catch(() => {});
        } catch { /* The visual signal stays available. */ }
    }
    function chime() {
        if (!audio || audio.state !== 'running' || document.hidden) return;
        try {
            const tone = audio.createOscillator(), gain = audio.createGain(), t = audio.currentTime;
            tone.frequency.value = 880;
            gain.gain.setValueAtTime(.0001,t);
            gain.gain.exponentialRampToValueAtTime(.08,t+.017);
            gain.gain.exponentialRampToValueAtTime(.0001,t+.30);
            tone.connect(gain); gain.connect(audio.destination);
            tone.start(t); tone.stop(t+.32);
            tone.onended = () => {tone.disconnect(); gain.disconnect();};
        } catch { /* Audio availability depends on the device. */ }
    }
    function publish(event) {
        if (!event) return;
        if (event === 'complete') chime();
        const state = clock.snapshot();
        for (const listener of listeners) listener(state,event);
    }
    function schedule() {
        clearTimeout(timeout);
        const state = clock.snapshot();
        if (!state.running) return;
        const ms = state.end - Date.now();
        const next = ms > 0 ? ((ms-1)%1000)+1 : 0;
        timeout = setTimeout(refresh, next+2);
    }
    function claim() {
        // On competing tabs, only the one seeing the persisted running deadline
        // inside the lock can issue the completion signal.
        const current = clock.snapshot();
        const stored = readRecord();
        if (!unsaved && stored && (!stored.running || stored.end !== current.end)) {
            clock.restore(stored);
            publish('restore');
        } else publish(clock.tick());
    }
    function refresh() {
        const state = clock.snapshot();
        if (state.running && state.end <= Date.now() && navigator.locks) {
            if (claiming) return;
            claiming = true;
            void navigator.locks.request(TIMER_KEY,claim).catch(claim).finally(() => {claiming = false; schedule();});
            return;
        }
        if (state.running && state.end <= Date.now()) claim();
        else publish(clock.tick());
        schedule();
    }
    window.addEventListener('storage', event => {
        if (event.key === TIMER_KEY && clock.restore(readRecord())) {
            unsaved = false;
            publish('restore');
            refresh();
        }
    });
    // A restored running timer can regain audio permission on the next gesture.
    function unlockRestoredAudio() {
        if (clock.snapshot().running) prepareAudio();
    }
    document.addEventListener('pointerdown',unlockRestoredAudio);
    document.addEventListener('keydown',unlockRestoredAudio);
    document.addEventListener('visibilitychange', refresh);
    window.addEventListener('pageshow',refresh);
    service = {
        snapshot:clock.snapshot,
        hasUnsavedChanges:() => unsaved,
        subscribe(fn) {listeners.add(fn); return () => listeners.delete(fn);},
        action(action, seconds) {
            if (action === 'start') {
                if (clock.snapshot().running) return;
                prepareAudio();
                publish(clock.start());
            } else if (action === 'pause') {
                const state = clock.snapshot();
                if (state.running && state.end <= Date.now()) {refresh(); return;}
                publish(clock.pause());
            }
            else if (action === 'reset') publish(clock.reset(seconds));
            schedule();
        }
    };
    refresh();
    return service;
}

const copy = {
    de: {storage:'Der Timer ist nur in diesem Fenster verfügbar. Der Browser konnte den Timer nicht speichern.', title:'Satzpause', interval:'Pausendauer', remaining:'Verbleibende Zeit', start:'Start', pause:'Pause', reset:'Zurücksetzen', restart:'Neustart', resume:'Weiter', idle:'Bereit', running:'Pause läuft', paused:'Pausiert', completed:'Pause beendet', resetState:'Zurückgesetzt', final:'Letzte zehn Sekunden', note:'Die Zeit läuft beim App-Wechsel weiter. Im Hintergrund oder bei gesperrtem Bildschirm kann der Ton ausbleiben.', minute:'Minute', minutes:'Minuten', second:'Sekunde', seconds:'Sekunden'},
    en: {storage:'This timer is available in this window only. The browser could not save it.', title:'Rest timer', interval:'Rest interval', remaining:'Time remaining', start:'Start', pause:'Pause', reset:'Reset', restart:'Restart', resume:'Resume', idle:'Ready', running:'Rest in progress', paused:'Paused', completed:'Rest finished', resetState:'Reset', final:'Final ten seconds', note:'Time continues when you switch apps. The alert may be silent in the background or when the screen is locked.', minute:'minute', minutes:'minutes', second:'second', seconds:'seconds'}
};
const play = '<path class="ignition-glyph" fill="currentColor" stroke="none"/>';
const bars = '<path d="M8 5v14M16 5v14"/>';
const rewind = '<path d="M4 10a8 8 0 1 1 1.4 7M4 4v6h6"/>';
const icon = path => '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">'+path+'</svg>';

function fallbackOptics() {
    // The vector underlay paints with the DOM before any image or shader has decoded.
    return `<svg class="recovery-underlay" viewBox="0 0 400 400" aria-hidden="true">
      <defs>
        <radialGradient id="fallback-core">
          <stop offset=".50" stop-color="#020305"/><stop offset=".655" stop-color="#0d111a"/>
          <stop offset=".725" stop-color="#d4aa7b"/><stop offset=".745" stop-color="#fff3ce"/>
          <stop offset=".771" stop-color="#825139"/><stop offset=".83" stop-color="#270f0a" stop-opacity=".5"/>
          <stop offset="1" stop-color="#090710" stop-opacity="0"/>
        </radialGradient>
        <linearGradient id="fallback-wake">
          <stop stop-color="#6b3e22" stop-opacity="0"/><stop offset=".28" stop-color="#f8a354"/>
          <stop offset=".44" stop-color="#fff4d6"/><stop offset=".72" stop-color="#7c4c34"/>
          <stop offset="1" stop-color="#193354" stop-opacity="0"/>
        </linearGradient>
      </defs>
      <circle cx="200" cy="200" r="189" fill="url(#fallback-core)"/>
      <g fill="none" stroke="url(#fallback-wake)">
        <path d="M25 260Q98 282 150 243M250 166Q320 106 375 123" stroke-width="16" opacity=".27"/>
        <path d="M20 259Q89 278 142 246M253 167Q308 118 380 123" stroke-width="4" opacity=".76"/>
        <path d="M22 257Q93 269 139 244M252 162Q310 118 368 120" stroke-width="1.5"/>
        <path d="M84 135Q157 40 245 81T325 222M90 277Q169 355 263 303" stroke-width="2" opacity=".74"/>
      </g>
    </svg>`;
}

function timeScale() {
    const ticks = Array.from({length: 120}, (_, i) =>
        '<path d="M200 25v'+ (i%10===0 ? 11 : i%5===0 ? 6 : 3) +'" transform="rotate('+ (i*3) +' 200 200)"/>').join('');
    return `<svg class="recovery-ruler" viewBox="0 0 400 400" aria-hidden="true">
        <defs><linearGradient id="recovery-metal" x1="0%" y1="100%" x2="72%" y2="0%">
          <stop stop-color="#657992"/><stop offset=".23" stop-color="#acc8eb"/><stop offset=".52" stop-color="#825b3e"/>
          <stop offset=".74" stop-color="#ffbf70"/><stop offset=".89" stop-color="#fff5df"/><stop offset="1" stop-color="#f8a653"/>
        </linearGradient></defs>
        <g class="chrono-ticks">${ticks}</g>
        <circle class="chrono-rail" cx="200" cy="200" r="160"/>
        <circle class="chrono-sweep-shadow" cx="200" cy="200" r="160" pathLength="1" transform="rotate(-90 200 200)"/>
        <circle class="chrono-sweep" cx="200" cy="200" r="160" pathLength="1" transform="rotate(-90 200 200)"/>
        <circle class="chrono-bezel" cx="200" cy="200" r="154"/>
    </svg>`;
}

export function renderTimer(root,lang) {
    const t = copy[lang] || copy.de;
    const timer = initTimer();
    root.innerHTML = `<section class="recovery" aria-labelledby="timer-title">
        <header class="recovery-heading"><p class="recovery-kicker">Timer</p><h1 id="timer-title">${t.title}</h1></header>
        <div class="recovery-unit">
          <div class="recovery-optics">
            <div class="recovery-field" data-renderer="fallback" data-quality="fallback" data-loop="stopped" aria-hidden="true">
                ${fallbackOptics()}
                <img class="recovery-poster-mini" src="${firstPlate}" alt="" width="244" height="244" draggable="false">
                <img class="recovery-poster" src="./assets/cosmos/plate.webp" alt="" width="900" height="900" draggable="false">
                <canvas aria-hidden="true"></canvas>
            </div>
            ${outerOrbits()}
            ${timeScale()}
            <div class="recovery-wave" aria-hidden="true"></div>
            <div class="contact-ripple" aria-hidden="true"></div>
            <div class="recovery-readhead">
                <span class="recovery-label">${t.remaining}</span>
                <div class="recovery-digits" id="timerDisplay" role="timer" aria-live="off"><span></span><span></span><span></span><span></span><span></span></div>
                <span id="timerStatus" role="status"></span>
            </div>
          </div>
          <div class="recovery-panel">
                <fieldset class="recovery-presets" id="presets"><legend>${t.interval}</legend><div>${PRESETS.map(s=>'<button type="button" data-sec="'+s+'" aria-label="'+s+' '+t.seconds+'">'+s+'<span> s</span></button>').join('')}</div></fieldset>
                <div class="recovery-actions">
                    <button id="timerStart" type="button"><i class="ignition-orbits" aria-hidden="true"></i>${icon(play)}<span></span></button>
                    <button id="timerPause" type="button">${icon(bars)}<span>${t.pause}</span></button>
                </div>
                <button id="timerReset" class="recovery-reset" type="button" aria-label="${t.reset}">${icon(rewind)}<span>${t.reset}</span></button>
          </div>
        </div>
        <p class="recovery-warning" hidden role="alert">${t.storage}</p>
        <p class="recovery-note">${t.note}</p></section>`;
    const el = selector=>root.querySelector(selector);
    const field = el('.recovery-field'), wave = el('.recovery-wave');
    const display = el('#timerDisplay'), status = el('#timerStatus');
    const start = el('#timerStart'), pause = el('#timerPause');
    const buttons = [...root.querySelectorAll('[data-sec]')];
    const reduced = matchMedia('(prefers-reduced-motion: reduce)');
    const digits = [...display.children];
    const ripple = el('.contact-ripple');
    const optics = el('.recovery-optics');
    const dial = el('.recovery-ruler');
    const launchGlyph=morphGlyph(start.querySelector('path'),
        [7,3,14,7.5,14,16.5,7,21,14,7.5,21,12,21,12,14,16.5],
        [7,5,10,5,10,19,7,19,14,5,17,5,17,19,14,19],reduced);
    let activation, lastRunning;
    let renderer, disposed = false, pulse, touchPulse;
    function update(state,event) {
        const min = Math.floor(state.remaining/60), sec = state.remaining%60;
        const value = String(min).padStart(2,'0')+':'+String(sec).padStart(2,'0');
        if (display.textContent !== value) {
            digits.forEach((digit,index) => {
                if (digit.textContent === value[index]) return;
                digit.textContent = value[index];
                if (!['tick','reset','complete'].includes(event) || reduced.matches || !digit.animate) return;
                digit.getAnimations().forEach(animation=>animation.cancel());
                digit.animate([
                    {transform:'perspective(130px) translateY(-8px) rotateX(27deg)',clipPath:'inset(5% 0 15%)',opacity:.8},
                    {transform:'perspective(130px) translateY(2px) rotateX(-4deg)',clipPath:'inset(0)',opacity:1,offset:.71},
                    {transform:'none',clipPath:'inset(0)',opacity:1}
                ],{duration:225,easing:'cubic-bezier(.18,.67,.23,1)'});
            });
            display.setAttribute('aria-label', min+' '+(min===1?t.minute:t.minutes)+', '+sec+' '+(sec===1?t.second:t.seconds));
        }
        el('.recovery-warning').hidden = !timer.hasUnsavedChanges();
        const final = state.running && state.remaining<=10;
        const message = event === 'reset' ? t.resetState : final ? t.final : t[state.phase];
        if (status.textContent !== message) status.textContent = message;
        field.dataset.phase = final ? 'final' : state.phase;
        el('.recovery').dataset.phase = state.phase;
        dial.style.setProperty('--remaining',String(state.remaining/state.duration));
        if(lastRunning!==state.running){
            lastRunning=state.running;
            launchGlyph.set(state.running,event==='mount');
        }
        if(['start','resume','reset'].includes(event) && !reduced.matches && optics.animate){
            activation?.cancel();
            activation=optics.animate([
                {transform:'perspective(490px) translateZ(-18px) rotateX(5deg)'},
                {transform:'perspective(490px) translateZ(7px) rotateX(-2deg)',offset:.4},
                {transform:'perspective(490px) rotateX(0)'}
            ],{duration:480,easing:'cubic-bezier(.16,.59,.22,1)'});
        }
        field.dataset.impulse = event;
 
        start.disabled = state.running;
        pause.disabled = !state.running;
        start.querySelector('span').textContent = state.phase === 'paused' ? t.resume : state.phase === 'completed' ? t.restart : t.start;
        for (const button of buttons) button.setAttribute('aria-pressed',String(+button.dataset.sec === state.duration));
        renderer?.impulse(event);
        renderer?.update(state);
        if (event === 'complete' && !reduced.matches && wave.animate) {
            pulse?.cancel();
            pulse = wave.animate([
                {transform:'translate(-50%, -50%) scale(.76)',opacity:.93},
                {opacity:.85,offset:.36},
                {transform:'translate(-50%, -50%) scale(1.43)',opacity:0}
            ],{duration:760,easing:'cubic-bezier(.22,.6,.34,1)'});
        } else if (event === 'reset' || event === 'pause') pulse?.cancel();
    }
    const controller = new AbortController();
    const options = {signal:controller.signal};
    optics.addEventListener('pointerdown',event=>{
        if (!event.isPrimary || reduced.matches || !ripple.animate) return;
        const bounds = optics.getBoundingClientRect();
        ripple.style.left = event.clientX-bounds.left+'px';
        ripple.style.top = event.clientY-bounds.top+'px';
        touchPulse?.cancel();
        touchPulse = ripple.animate([
            {transform:'translate(-50%,-50%) scale(.22)',opacity:1},
            {transform:'translate(-50%,-50%) scale(1.1)',opacity:.7,offset:.33},
            {transform:'translate(-50%,-50%) scale(2.3)',opacity:0}
        ],{duration:460,easing:'cubic-bezier(.12,.48,.26,1)'});
    },{...options,passive:true});
    reduced.addEventListener('change',()=>{
        if (!reduced.matches) return;
        pulse?.cancel();
        touchPulse?.cancel();
        activation?.cancel();
        launchGlyph.set(lastRunning,true);
        display.getAnimations({subtree:true}).forEach(animation=>animation.cancel());
    },options);
    start.addEventListener('click',()=>timer.action('start'),options);
    pause.addEventListener('click',()=>timer.action('pause'),options);
    el('#timerReset').addEventListener('click',()=>timer.action('reset'),options);
    for (const button of buttons) button.addEventListener('click',()=>timer.action('reset',+button.dataset.sec),options);
    const unsubscribe = timer.subscribe(update);
    update(timer.snapshot(),'mount');
    void import('./graphics/engine.js').then(({mountCosmos})=>{
        if (!disposed) renderer=mountCosmos(field,timer.snapshot);
    }).catch(()=>{ /* The pre-rendered optical plate is already visible. */ });
    return () => {
        disposed = true;
        pulse?.cancel();
        touchPulse?.cancel();
        activation?.cancel();
        controller.abort();
        launchGlyph.dispose();
        unsubscribe();
        renderer?.dispose();
    };
}
