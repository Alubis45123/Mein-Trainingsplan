import assert from 'node:assert/strict';
import test from 'node:test';
import {
  WEIGHT_KEY, localDay, parseWeight, readEntries, writeEntry, summary, chartGeometry,
} from '../src/measurements/data.js';
import { dayText, weightText } from '../src/measurements/landscape.js';

function storage(initial) {
  let raw = initial;
  return {
    getItem(key) { assert.equal(key, 'gym-gewicht-v1'); return raw; },
    setItem(key, next) { assert.equal(key, 'gym-gewicht-v1'); raw = next; },
  };
}
const a = {d:'2026-03-28', w:77.8};
const b = {d:'2026-03-30', w:77.6};
const c = {d:'2026-04-05', w:77.4};

test('Gewichtsgrenzen vor der Rundung, Komma, Punkt und ungültige Texte', () => {
  for (const [input, expected] of [['30',30], ['300',300], [' 76,25 ',76.3], ['76.24',76.2], ['30,0',30]]) {
    assert.equal(parseWeight(input),expected);
  }
  for (const rejected of ['', ' ', '29.99','300.01', '75kg', '75,1,2', '80.1,1', 'NaN','Infinity','-80','1e2']) {
    assert.equal(parseWeight(rejected),null,rejected);
  }
  assert.equal(localDay(new Date(2026,0,2,0,1)), '2026-01-02');
  assert.equal(weightText(76,'de'),'76,0');
  assert.equal(weightText(76,'en'),'76.0');
  assert.match(dayText('2026-02-28','en'), /28 Feb 2026/);
});

test('Bestehendes Speicherformat, lokale Tagesersetzung, Löschen und Schutz vor veralteter Bestätigung', () => {
  const unknown = {d:'2026-02-31', w:90};
  const store = storage(JSON.stringify([c,unknown,a]));
  assert.deepEqual(readEntries(store),[a,c]);
  assert.equal(writeEntry(store,b.d,b.w),true);
  assert.deepEqual(readEntries(store),[a,b,c]);
  writeEntry(store,b.d,80);
  assert.deepEqual(readEntries(store),[a,{d:b.d,w:80},c]);
  assert.equal(writeEntry(store,b.d,null,b.w),false);
  assert.equal(writeEntry(store,b.d,null,80),true);
  assert.deepEqual(readEntries(store),[a,c]);
  assert.ok(JSON.parse(store.getItem(WEIGHT_KEY)).some(item=>item.d===unknown.d));
});

test('Ungültiger Speicher wird bei Schreibversuch bewahrt', () => {
  for (const original of ['{','{}','null']) {
    const store = storage(original);
    assert.throws(()=>writeEntry(store,a.d,80));
    assert.equal(store.getItem(WEIGHT_KEY),original);
  }
});

test('Kennzahlen und ursprüngliche Protein- und Kreatinrichtwerte', () => {
  assert.deepEqual(summary([]),{count:0,last:undefined,delta:null,protein:null,creatine:null});
  assert.deepEqual(summary([a]),{count:1,last:a,delta:null,protein:140,creatine:'3–5'});
  assert.deepEqual(summary([a,b,c]),{count:3,last:c,delta:-.4,protein:139,creatine:'3–5'});
  assert.equal(summary([a,{...b,w:78.1}]).delta,.3);
});

test('Zeitachse über Sommerzeit, linearer Gewichtsmaßstab, Einzelpunkt und konstante Messreihe', () => {
  const box = {left:20,right:420,top:0,bottom:200};
  assert.equal(chartGeometry([],box),null);
  assert.equal(chartGeometry([b],box).points[0].x,220);
  const {points,ticks} = chartGeometry([a,b,c],box);
  assert.deepEqual(points.map(p=>p.x),[20,120,420]);
  assert.ok(points[0].y<points[1].y && points[1].y<points[2].y);
  assert.ok(Math.abs((points[0].y+points[2].y)/2-points[1].y)<1e-9);
  assert.ok(ticks.every(tick=>tick.y>=box.top && tick.y<=box.bottom));
  const constant = chartGeometry([a,{...c,w:a.w}],box).points;
  assert.equal(constant[0].y,constant[1].y);
});
