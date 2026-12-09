import { WEIGHT_KEY, localDay, parseWeight, readEntries, writeEntry, summary } from './measurements/data.js';
import { motionPreference,feedback as signal } from './preferences.js';
import { dayText, weightText, landscapeMarkup, mountLandscape } from './measurements/landscape.js';

const copy = {
  de: {
    observatory: 'Dein Gewicht', dashboard: 'Dashboard', mass: 'Körpergewicht erfassen',
    massSystem: 'Gewicht', current: 'Aktuelles Gewicht', delta: 'Seit dem ersten Eintrag',
    count: 'Messungen', last: 'Letzte Messung', newEntry: 'Gewicht eintragen', trend: 'Gewichtsverlauf',
    legend: 'Gewicht in kg', grid: 'Optisches Referenzraster', first: 'Noch keine Messungen', firstHint: 'Nach dem Speichern erscheint hier dein erster Messpunkt.',
    prev: 'Vorherige Messung auswählen', next: 'Nächste Messung auswählen', input: 'Dein heutiges Gewicht',
    range: 'Bisheriger Messbereich', limits: 'Eingabebereich 30 bis 300 Kilogramm', save: 'Gewicht speichern', saved: 'Gewicht gespeichert.',
    updated: 'Heutiger Eintrag aktualisiert.', removed: 'Eintrag gelöscht.', erase: 'Eintrag löschen',
    confirm: 'Diesen Gewichtseintrag löschen?', history: 'Messprotokoll', emptyHistory: 'Noch keine Einträge.',
    guidelines: 'Ernährungsrichtwerte', protein: 'Protein', creatine: 'Kreatin',
    proteinRule: 'Täglich 1,8 g je kg Körpergewicht', creatineRule: 'Allgemeiner Tagesrichtwert',
    changed: 'Dieser Eintrag hat sich inzwischen geändert. Bitte prüfe die aktuelle Messung.',
    local: 'Ein Eintrag pro Tag, lokal auf diesem Gerät.', bad: 'Bitte ein Gewicht zwischen 30 und 300 kg eingeben.',
    failure: 'Der lokale Speicher lässt sich nicht lesen oder schreiben. Bitte prüfe die Website-Daten und den freien Speicher.',
  },
  en: {
    observatory: 'Your weight', dashboard: 'Dashboard', mass: 'Log your weight',
    massSystem: 'Body measurement', current: 'Current weight', delta: 'Since first entry',
    count: 'Measurements', last: 'Last measured', newEntry: 'Log weight', trend: 'Weight trajectory',
    legend: 'Weight in kg', grid: 'Optical reference grid', first: 'No measurements yet', firstHint: 'Your first saved weight will appear here.',
    prev: 'Select previous measurement', next: 'Select next measurement', input: 'Today’s body weight',
    range: 'Recorded weight range', limits: 'Input range 30 to 300 kilograms', save: 'Save weight', saved: 'Weight saved.',
    updated: 'Today’s entry updated.', removed: 'Entry deleted.', erase: 'Delete entry',
    confirm: 'Delete this weight entry?', history: 'Measurement log', emptyHistory: 'No entries yet.',
    guidelines: 'Nutrition guidelines', protein: 'Protein', creatine: 'Creatine',
    proteinRule: 'Daily target of 1.8 g per kg of body weight', creatineRule: 'General daily guideline',
    changed: 'This entry has changed. Check the latest measurement.',
    local: 'One entry per day, stored on this device.', bad: 'Enter a weight between 30 and 300 kg.',
    failure: 'Local storage could not be read or written. Check site data permissions and free space.',
  },
};

const arrow = '<svg aria-hidden="true" viewBox="0 0 24 24"><path d="M4 12h15m-6-6 6 6-6 6"/></svg>';
const trash = '<svg aria-hidden="true" viewBox="0 0 24 24"><path d="M5 7h14m-10 0V4h6v3m2 0-.8 13H7.8L7 7m3.3 3.2v6.2m3.4-6.2v6.2"/></svg>';
const title = (kicker, headline) => `<header class="ms-title"><p class="ms-kicker">${kicker}</p><h1>${headline}</h1></header>`;
const instrument = (label, name) => `<div class="ms-stat"><dt>${label}</dt><dd data-stat="${name}">—</dd></div>`;
const feedback = '<p class="ms-feedback" role="status" aria-atomic="true"></p>';
let draft = '';

function observe(root, lang, view) {
  const t = copy[lang], controller = new AbortController();
  const landscape = mountLandscape(root.querySelector('.ms-land'), lang, t);
  const notice = root.querySelector('.ms-feedback');
  const input = root.querySelector('#weightInput');
  let entries = [];
  let live = true;
  function show(message, failed = false) {
    notice.textContent = message;
    notice.classList.toggle('ms-error', failed);
  }
  function displayValue(id, value, unit) {
    const target = root.querySelector('[data-stat="' + id + '"]');
    if (!target) return;
    const changed = target.firstChild?.textContent !== (value == null ? '—' : String(value));
    if (!changed) return;
    target.replaceChildren(document.createTextNode(value ?? '—'));
    if (value != null && unit) {
      const suffix = document.createElement('span');
      suffix.className = 'ms-unit';
      suffix.textContent = ' ' + unit;
      target.append(suffix);
    }
    if (changed && !motionPreference.matches && target.animate) {
      target.getAnimations().forEach(animation => animation.cancel());
      target.animate([
        {transform:'perspective(220px) translateY(8px) rotateX(-15deg)',clipPath:'inset(5% 0 12%)',opacity:.8},
        {transform:'perspective(220px) translateY(-2px) rotateX(3deg)',clipPath:'inset(0)',opacity:1,offset:.7},
        {transform:'none',clipPath:'inset(0)',opacity:1}
      ],{duration:340,easing:'cubic-bezier(.14,.6,.25,1)'});
    }
  }
  function refresh() {
    try { entries = readEntries(window.localStorage); }
    catch { show(t.failure, true); return; }
    const { last, count, delta, protein, creatine } = summary(entries);
    displayValue('current', last && weightText(last.w, lang), 'kg');
    displayValue('delta', delta === null ? null : (delta > 0 ? '+' : '') + weightText(delta, lang), 'kg');
    displayValue('count', String(count));
    displayValue('last', last && dayText(last.d, lang));
    landscape.update(entries);
    if (view === 'dashboard') return;
    displayValue('protein', protein, 'g');
    displayValue('creatine', creatine, 'g');
    const history = root.querySelector('.ms-history');
    const list = document.createDocumentFragment();
    for (let i = entries.length - 1; i >= 0; i--) {
      const { d, w } = entries[i];
      const row = document.createElement('li');
      const time = document.createElement('time');
      time.innerHTML = '<svg aria-hidden="true" viewBox="0 0 24 24"><rect x="4" y="6" width="16" height="14" rx="2"/><path d="M4 10h16M8 3v6m8-6v6"/></svg>';
      time.dateTime = d; time.append(dayText(d, lang));
      const value = document.createElement('strong');
      value.textContent = weightText(w, lang) + ' kg';
      const del = document.createElement('button');
      del.type = 'button'; del.className = 'ms-delete'; del.dataset.day = d; del.innerHTML = trash;
      del.setAttribute('aria-label', t.erase + ' · ' + time.textContent + ' · ' + value.textContent);
      row.append(time, value, del); list.append(row);
    }
    history.replaceChildren(list);
    root.querySelector('.ms-empty-log').hidden = count > 0;
  }
  async function mutate(day, value, expected) {
    // Re-read inside the per-origin lock, preserving changes made in other tabs.
    const action = () => writeEntry(window.localStorage, day, value, expected);
    try {
      const saved = navigator.locks ? await navigator.locks.request(WEIGHT_KEY, action) : action();
      if (!saved) {
        if (live) { refresh(); show(t.changed, true); }
        return false;
      }
      return true;
    } catch { if (live) show(t.failure, true); return false; }
  }
  if (view === 'weight') {
    input.value = draft;
    input.addEventListener('input', () => {
      draft = input.value;
      input.removeAttribute('aria-invalid');
      show('');
    }, { signal: controller.signal });
    root.querySelector('form').addEventListener('submit', async e => {
      e.preventDefault();
      const submitted = input.value;
      const value = parseWeight(submitted);
      if (value === null) {
        input.setAttribute('aria-invalid', 'true');
        show(t.bad, true); input.focus(); return;
      }
      const day = localDay();
      const replacing = entries.some(entry => entry.d === day);
      if (!await mutate(day, value) || !live) return;
      if (input.value === submitted) input.value = draft = '';
      refresh(); show(replacing ? t.updated : t.saved);
      signal('save');
      const pulse = root.querySelector('.ms-save-wave');
      if (!motionPreference.matches && pulse.animate) {
        pulse.getAnimations().forEach(a => a.cancel());
        pulse.animate([{ transform: 'scale(.32,.43)', opacity: .8 }, { transform: 'scale(1.34,1.8)', opacity: 0 }],
          { duration: 540, easing: 'cubic-bezier(.15,.7,.25,1)' });
      }
    }, { signal: controller.signal });
    root.querySelector('.ms-history').addEventListener('click', async e => {
      const del = e.target.closest('button[data-day]');
      if (!del) return;
      const rowIndex = [...del.closest('ul').children].indexOf(del.closest('li'));
      const expected = entries[entries.length - 1 - rowIndex].w;
      if (!window.confirm(t.confirm + '\n' + dayText(del.dataset.day, lang) + ' · ' + weightText(expected,lang) + ' kg')) return;
      if (!await mutate(del.dataset.day, null, expected) || !live) return;
      refresh(); show(t.removed);
      const remaining = root.querySelectorAll('.ms-delete');
      (remaining[Math.min(rowIndex, remaining.length - 1)] || input).focus({ preventScroll: true });
    }, { signal: controller.signal });
  }
  window.addEventListener('storage', e => {
    if (e.key === WEIGHT_KEY || e.key === null) refresh();
  }, { signal: controller.signal });
  landscape.update([]);
  refresh();
  return () => { live = false; controller.abort(); landscape.destroy(); };
}

export function renderDashboard(root, lang) {
  const t = copy[lang];
  root.innerHTML = `<article class="ms-view ms-dashboard">
    <div class="ms-heading-row">${title(t.dashboard, t.observatory)}
      <button type="button" class="ms-link-action" data-route="weight" aria-label="${t.newEntry}"><span>${t.newEntry}</span><svg aria-hidden="true" viewBox="0 0 24 24"><path d="M5 12h14M12 5v14"/></svg></button></div>
    <div class="ms-panel">
      <canvas id="galaxy" aria-hidden="true"></canvas>
      <dl class="ms-main-stat"><dt>${t.current}</dt><dd data-stat="current">—</dd></dl>
      <dl class="ms-meta">${instrument(t.delta,'delta')}${instrument(t.last,'last')}${instrument(t.count,'count')}</dl>
    </div>${landscapeMarkup(t)}${feedback}</article>`;
  return observe(root, lang, 'dashboard');
}

export function renderWeight(root, lang) {
  const t = copy[lang];
  root.innerHTML = `<article class="ms-view ms-weight">
    ${title(t.massSystem, t.mass)}
    <div class="ms-console"><form class="ms-form" novalidate>
      <label for="weightInput">${t.input}</label>
      <div class="ms-input"><input id="weightInput" name="weight" type="text" inputmode="decimal" autocomplete="off"
        placeholder="${lang==='de'?'z. B. 75,5':'e.g. 75.5'}" aria-describedby="ms-limits ms-feedback" required><span>kg</span></div>
      <button type="submit" class="ms-save">${t.save}${arrow}<i class="ms-save-wave" aria-hidden="true"></i></button>
      <span class="ms-sr" id="ms-limits">${t.limits}</span>
      <p class="ms-local">${t.local}</p><p id="ms-feedback" class="ms-feedback" role="status" aria-atomic="true"></p>
    </form><dl class="ms-weight-meta">${instrument(t.current, 'current')}${instrument(t.delta, 'delta')}</dl></div>
    ${landscapeMarkup(t)}
    <div class="ms-bottom"><section class="ms-guidelines"><h2>${t.guidelines}</h2><dl>
      <div><dt>${t.protein}</dt><dd data-stat="protein">—</dd><small>${t.proteinRule}</small></div>
      <div><dt>${t.creatine}</dt><dd data-stat="creatine">—</dd><small>${t.creatineRule}</small></div>
    </dl></section><section class="ms-log"><h2>${t.history}</h2><ul class="ms-history"></ul><p class="ms-empty-log">${t.emptyHistory}</p></section></div></article>`;
  return observe(root, lang, 'weight');
}
