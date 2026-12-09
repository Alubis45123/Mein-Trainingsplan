import test from 'node:test';
import assert from 'node:assert/strict';
import { launchBrowser,serveProject } from './browser-tools.mjs';

async function fixture(t, options={}) {
  const server = await serveProject();
  t.after(()=>server.close());
  const browser = await launchBrowser();
  t.after(()=>browser.close());
  const context = await browser.newContext({serviceWorkers:'block',viewport:{width:390,height:844},...options});
  const errors = [];
  context.on('page',page=>page.on('pageerror',error=>errors.push(error.message)));
  t.after(()=>assert.deepEqual(errors,[]));
  return {context,url:server.url+'#timer'};
}

test('Timer stays accurate on reload, background jumps and reduced motion without WebGL', {timeout:60_000},async t=>{
  const {context,url}=await fixture(t,{reducedMotion:'reduce'});
  const page=await context.newPage();
  await page.clock.install({time:new Date('2026-06-15T09:00:00Z')});
  await page.clock.pauseAt(new Date('2026-06-15T09:00:01Z'));
  await page.goto(url);
  const click=id=>page.locator(id).evaluate(e=>e.click());
  const display=()=>page.locator('#timerDisplay').textContent();
  assert.equal(await display(),'01:30');
  assert.equal(await page.locator('#timerDisplay').getAttribute('aria-label'),'1 Minute, 30 Sekunden');
  for(const duration of [60,90,120,180]) {
    await click('[data-sec="'+duration+'"]');
    assert.equal(await page.locator('[data-sec][aria-pressed=true]').getAttribute('data-sec'),String(duration));
  }
  await click('[data-sec="60"]');
  await click('#timerStart');
  await page.clock.fastForward(12_250);
  assert.equal(await display(),'00:48');
  await click('#timerPause');
  await page.clock.fastForward(90_000);
  assert.equal(await display(),'00:48');
  await page.reload();
  assert.equal(await display(),'00:48');
  assert.equal(await page.locator('#timerStart').textContent(),'Weiter');
  await click('#timerStart');
  await page.clock.fastForward(38_000);
  await page.reload();
  assert.equal(await display(),'00:10');
  assert.equal(await page.locator('.recovery-field').getAttribute('data-phase'),'final');
  await click('.dock [data-route="dashboard"]');
  await page.clock.fastForward(20_000);
  await page.evaluate(()=>navigator.locks.request('gym-timer-v1',()=>{}));
  await click('.dock [data-route="timer"]');
  assert.equal(await display(),'00:00');
  assert.equal(await page.locator('#timerStart').textContent(),'Neustart');
  assert.equal(await page.locator('.recovery-field').getAttribute('data-renderer'),'fallback');
  assert.equal(await page.locator('.recovery-wave').evaluate(e=>e.getAnimations().length),0);
  await click('#timerStart');
  assert.equal(await display(),'01:00');
  await click('#timerReset');
  assert.equal(await page.locator('#timerStatus').textContent(),'Zurückgesetzt');
});

test('Renderer compiles, animates, suspends, resizes, recovers context and releases resources', {timeout:75_000},async t=>{
  const {context,url}=await fixture(t);
  const page=await context.newPage();
  await page.addInitScript(()=>{
    const draw=WebGL2RenderingContext.prototype.drawArrays;
    window.draws=[];
    WebGL2RenderingContext.prototype.drawArrays=function(...args) {
      window.draws.push(performance.now());
      return draw.apply(this,args);
    };
  });
  await page.goto(url);
  const stage=page.locator('.recovery-field');
  const rendered=()=>page.waitForSelector('.recovery-field[data-renderer="webgl2"]',{timeout:12000});
  await rendered();
  const initialWidth=await stage.locator('canvas').evaluate(canvas=>canvas.width);
  await page.setViewportSize({width:430,height:932});
  await page.waitForFunction(w=>document.querySelector('.recovery-field canvas').width!==w,initialWidth);
  await page.locator('#timerStart').click();
  await page.waitForFunction(()=>window.draws.length>8);
  await page.locator('#timerPause').click();
  const stopped=async()=>{
    assert.equal(await stage.getAttribute('data-loop'),'stopped');
    const count=await page.evaluate(()=>window.draws.length);
    await page.waitForTimeout(250);
    assert.equal(await page.evaluate(()=>window.draws.length),count);
  };
  const paused=await page.locator('#timerDisplay').textContent();
  const count=await page.evaluate(()=>window.draws.length);
  await page.waitForFunction(n=>window.draws.length>n+2,count);
  assert.equal(await page.locator('#timerDisplay').textContent(),paused);
  await page.locator('#timerStart').click();
  await page.evaluate(()=>{
    Object.defineProperty(document,'hidden',{value:true,configurable:true});
    document.dispatchEvent(new Event('visibilitychange'));
  });
  await stopped();
  await page.evaluate(()=>{
    delete document.hidden;
    document.dispatchEvent(new Event('visibilitychange'));
  });
  await page.waitForSelector('[data-loop="active"]');
  await page.emulateMedia({reducedMotion:'reduce'});
  await page.waitForSelector('[data-renderer="fallback"]');
  await stopped();
  await page.emulateMedia({reducedMotion:'no-preference'});
  await rendered();
  const supported=await stage.locator('canvas').evaluate(canvas=>{
    window.lose=canvas.getContext('webgl2').getExtension('WEBGL_lose_context');
    window.lose?.loseContext();
    return Boolean(window.lose);
  });
  if(supported) {
    await page.waitForSelector('[data-renderer="fallback"]');
    await stopped();
    await page.evaluate(()=>window.lose.restoreContext());
    await rendered();
    console.log('WEBGL_lose_context loss and restoration passed');
  } else console.log('WEBGL_lose_context extension unavailable');
  await page.evaluate(()=>{window.oldStage=document.querySelector('.recovery-field');});
  await page.locator('.dock [data-route="training"]').click();
  assert.equal(await page.evaluate(()=>window.oldStage.dataset.renderer),'disposed');
  assert.equal(await page.evaluate(()=>window.oldStage.dataset.loop),'stopped');
});

test('Absent WebGL uses the optical plate and keeps all controls usable', {timeout:40_000},async t=>{
  const {context,url}=await fixture(t);
  const page=await context.newPage();
  await page.addInitScript(()=>{
    const original=HTMLCanvasElement.prototype.getContext;
    HTMLCanvasElement.prototype.getContext=function(kind,...options) {
      if(kind.startsWith('webgl')) {window.attemptedGL=true;return null;}
      return original.call(this,kind,...options);
    };
  });
  await page.goto(url);
  await page.waitForFunction(()=>window.attemptedGL);
  const field=page.locator('.recovery-field');
  assert.equal(await field.getAttribute('data-renderer'),'fallback');
  const poster=field.locator('.recovery-poster');
  assert.match(await poster.getAttribute('src'),/plate\.webp$/);
  assert.ok(await poster.evaluate(image=>image.decode().then(()=>image.naturalWidth>0)));
  assert.equal(await field.locator('canvas').evaluate(canvas=>getComputedStyle(canvas).opacity),'0');
  await page.locator('#timerStart').click();
  await page.locator('#timerPause').click();
  assert.equal(await field.getAttribute('data-phase'),'paused');
});

test('One completion pulse and zero oscillators after repeated foreground wake events', {timeout:40_000}, async t=>{
  const {context,url}=await fixture(t);
  const page=await context.newPage();
  await page.addInitScript(()=>{
    const now=Date.now;
    Date.now=()=>now()+(window.offset||0);
    const original=AudioContext.prototype.createOscillator;
    window.tones=0;
    AudioContext.prototype.createOscillator=function(...args) {
      window.tones++;
      return original.apply(this,args);
    };
  });
  await page.goto(url);
  await page.locator('#timerStart').click();
  await page.evaluate(async()=>{
    const {initTimer}=await import('./src/timer.js');
    window.completions=0;
    initTimer().subscribe((state,event)=>{if(event==='complete') window.completions++;});
    window.offset=95_000;
    for(let i=0;i<10;i++) document.dispatchEvent(new Event('visibilitychange'));
    await navigator.locks.request('gym-timer-v1',()=>{});
  });
  assert.deepEqual(await page.evaluate(()=>[window.completions,window.tones]),[1,0]);
  assert.equal(await page.locator('#timerDisplay').textContent(),'00:00');
  await page.reload();
  assert.equal(await page.locator('#timerDisplay').textContent(),'00:00');
  assert.equal(await page.evaluate(()=>window.tones),0);
});

test('Two tabs reconcile the same deadline and emit a single completion event', {timeout:40_000}, async t=>{
  const {context,url}=await fixture(t,{reducedMotion:'reduce'});
  await context.addInitScript(()=>{
    const now=Date.now;
    Date.now=()=>now()+(window.offset||0);
  });
  const pages=[await context.newPage(),await context.newPage()];
  for(const page of pages) {
    await page.goto(url);
    await page.evaluate(async()=>{
      const {initTimer}=await import('./src/timer.js');
      window.completions=0;
      initTimer().subscribe((state,event)=>{if(event==='complete') window.completions++;});
    });
  }
  await pages[0].locator('#timerStart').click();
  await pages[1].waitForSelector('.recovery-field[data-phase="running"]');
  await Promise.all(pages.map(page=>page.evaluate(()=> {
    window.offset=95_000;
    document.dispatchEvent(new Event('visibilitychange'));
  })));
  for (const page of pages) await page.waitForSelector('.recovery-field[data-phase="completed"]');
  const counts=await Promise.all(pages.map(page=>page.evaluate(()=>window.completions)));
  assert.equal(counts[0]+counts[1],1);
});
