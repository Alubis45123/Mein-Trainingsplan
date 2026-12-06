import test from 'node:test';
import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import { plans, regions } from '../src/plan.js';
import { weekday } from '../src/training.js';

test('Both plans match every original day, group, region, translation and ordering',()=>{
  const original = execFileSync('git',['show','85532fee4d3183f628577439adf072f626678290:index.html'],
    {cwd:new URL('../',import.meta.url),encoding:'utf8'});
  const plan = JSON.parse(original.match(/const PLAN=(\[.*?\]);/)[1]
    .replace(/([,{])([dtg]):/g,'$1"$2":').replaceAll("'",'"'));
  const translations = JSON.parse(original.match(/const translations=(\{.*?\});/)[1]);
  const translate = value => value === '' ? '' : translations[value];
  assert.deepEqual(plans.de,plan);
  assert.deepEqual(plans.en,plan.map(({d,t,g})=>({d:translate(d),t:translate(t),g:g.map(pair=>pair.map(translate))})));
  assert.deepEqual(regions.map(r=>r.length>0),[true,true,true,true,true,false,false]);
});
test('Monday-first order includes both recovery days',()=>{
  for(let i=0;i<7;i++) assert.equal(weekday(new Date(2026,10,30+i)),i);
});
