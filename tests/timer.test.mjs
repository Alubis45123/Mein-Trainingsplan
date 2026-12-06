import test from 'node:test';
import assert from 'node:assert/strict';
import { createClock, PRESETS, TIMER_KEY } from '../src/timer.js';

function setup(saved) {
  let time = 40_000;
  const records = [];
  const clock = createClock(saved, () => time, record => records.push(record));
  return {clock,records,advance:ms=>{time+=ms;}};
}

test('Default and all original presets, including resets during a run',()=>{
  assert.equal(TIMER_KEY,'gym-timer-v1');
  assert.deepEqual(PRESETS,[60,90,120,180]);
  const {clock}=setup();
  assert.deepEqual(clock.snapshot(),{duration:90,remaining:90,end:0,running:false,phase:'idle'});
  for(const duration of PRESETS) {
    clock.start();
    clock.reset(duration);
    assert.deepEqual(clock.snapshot(),{duration,remaining:duration,end:0,running:false,phase:'idle'});
  }
  assert.equal(clock.reset(29),'');
  assert.equal(clock.snapshot().duration,180);
});

test('Fractional pause survives reload and does not gain time after repeated pause/resume',()=>{
  const {clock,records,advance}=setup();
  clock.start();
  advance(250);
  clock.pause();
  assert.equal(clock.snapshot().phase,'paused');
  assert.equal(records.at(-1).pausedMs,89_750);
  const restored=setup(records.at(-1));
  assert.equal(restored.clock.start(),'resume');
  restored.advance(89_749);
  assert.equal(restored.clock.tick(),'tick');
  assert.equal(restored.clock.snapshot().remaining,1);
  restored.advance(1);
  assert.equal(restored.clock.tick(),'complete');
  for(let n=0;n<15;n++) {clock.start();advance(50);clock.pause();}
  assert.equal(clock.snapshot().remaining,89);
  assert.equal(records.at(-1).pausedMs,89_000);
});

test('Legacy running, paused, completed and malformed states',()=>{
  const {clock,advance}=setup({duration:120,remaining:120,end:54_100,running:true});
  assert.equal(clock.tick(),'tick');
  assert.equal(clock.snapshot().remaining,15);
  advance(4_100); clock.tick();
  assert.equal(clock.snapshot().remaining,10);
  assert.ok(clock.restore({duration:90,remaining:36,end:0,running:false}));
  assert.equal(clock.snapshot().phase,'paused');
  assert.equal(clock.start(),'resume');
  assert.equal(clock.snapshot().end,80_100);
  assert.ok(clock.restore({duration:90,remaining:0,end:0,running:false}));
  assert.equal(clock.snapshot().phase,'completed');
  assert.equal(clock.tick(),'');
  assert.equal(clock.restore({duration:0}),false);
  assert.equal(setup(null).clock.snapshot().duration,90);
});

test('A throttled background wake completes once and restart uses the selected duration',()=>{
  const {clock,records,advance}=setup();
  clock.reset(60);
  assert.equal(clock.start(),'start');
  for(let n=0;n<20;n++) assert.equal(clock.start(),'');
  assert.equal(records.length,2);
  advance(6*60_000);
  assert.equal(clock.tick(),'complete');
  for(let n=0;n<20;n++) {
    assert.equal(clock.tick(),''); assert.equal(clock.pause(),'');
  }
  assert.deepEqual(records.at(-1),{duration:60,remaining:0,end:0,running:false});
  assert.equal(clock.start(),'start');
  assert.equal(clock.snapshot().remaining,60);
  assert.equal(clock.snapshot().end,460_000);
  advance(60_000);
  assert.equal(clock.pause(),'complete');
});
