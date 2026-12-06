// The on-disk contract predates ÜBERMENSCH: an array of { d: local YYYY-MM-DD, w: kg }.
export const WEIGHT_KEY = 'gym-gewicht-v1';

export function localDay(date = new Date()) {
  return [date.getFullYear(), String(date.getMonth() + 1).padStart(2, '0'),
    String(date.getDate()).padStart(2, '0')].join('-');
}

export function parseWeight(input) {
  const value = input.trim().replace(',', '.');
  if (!/^\d+(?:\.\d*)?$/.test(value)) return null;
  const number = Number(value);
  return number >= 30 && number <= 300 ? Math.round(number * 10) / 10 : null;
}

function readRaw(storage) {
  const raw = storage.getItem(WEIGHT_KEY);
  if (raw === null) return [];
  const records = JSON.parse(raw);
  if (!Array.isArray(records)) throw new TypeError('Invalid weight history');
  return records;
}

function calendarTime(day) {
  if (typeof day !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(day)) return NaN;
  const value = Date.parse(day + 'T00:00:00.000Z');
  return Number.isFinite(value) && new Date(value).toISOString().slice(0, 10) === day ? value : NaN;
}

export function readEntries(storage) {
  return readRaw(storage).filter(item => item && Number.isFinite(item.w) && item.w >= 30 && item.w <= 300 &&
    Number.isFinite(calendarTime(item.d))).sort((a, b) => a.d.localeCompare(b.d));
}

export function writeEntry(storage, day, value, expected) {
  const records = readRaw(storage);
  if (value === null && expected !== undefined && !records.some(record => record?.d === day && record.w === expected)) return false;
  const stored = records.filter(record => record?.d !== day);
  if (value !== null) stored.push({ d: day, w: value });
  storage.setItem(WEIGHT_KEY, JSON.stringify(stored));
  return true;
}

export function summary(entries) {
  const last = entries.at(-1);
  return {
    count: entries.length, last, delta: entries.length > 1 ?
      Math.round((last.w - entries[0].w) * 10) / 10 : null,
    protein: last ? Math.round(last.w * 1.8) : null, creatine: last ? '3–5' : null,
  };
}

// The drawing plane is linear in both axes; depth marks live below its baseline.
export function chartGeometry(entries, box) {
  if (!entries.length) return null;
  let min = Infinity, max = -Infinity;
  for (const { w } of entries) { min = Math.min(min, w); max = Math.max(max, w); }
  const span = Math.max(1, max - min);
  const targetStep = span / 3;
  const magnitude = 10 ** Math.floor(Math.log10(targetStep));
  const step = [1, 2, 5, 10].find(s => s * magnitude >= targetStep) * magnitude;
  const low = Math.max(0, Math.floor((min - span * .12) / step) * step);
  const high = Math.ceil((max + span * .12) / step) * step;
  const first = calendarTime(entries[0].d), last = calendarTime(entries.at(-1).d);
  const y = weight => box.bottom - (weight - low) / (high - low) * (box.bottom - box.top);
  const points = entries.map(({ d, w }) => ({
    x: first === last ? (box.left + box.right) / 2 :
      box.left + (calendarTime(d) - first) / (last - first) * (box.right - box.left), y: y(w),
  }));
  const ticks = [];
  for (let n = 0; n <= Math.round((high - low) / step); n++) {
    const value = Math.round((low + n * step) * 10) / 10;
    ticks.push({ value, y: y(value) });
  }
  return { points, ticks };
}
