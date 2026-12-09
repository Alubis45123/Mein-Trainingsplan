import assert from 'node:assert/strict';
import test from 'node:test';
import { launchBrowser,serveProject } from './browser-tools.mjs';

test('Rapid dock activation leaves only the last route and one synchronized transition per layer',async t=>{
  const server=await serveProject();t.after(()=>server.close());
  const browser=await launchBrowser();t.after(()=>browser.close());
  const page=await browser.newPage({viewport:{width:390,height:844},serviceWorkers:'block'});
  await page.goto(server.url);
  await page.waitForSelector('.world-week');
  const result=await page.evaluate(()=>{
    const route=name=>document.querySelector('.dock [data-route='+name+']');
    for(const name of ['timer','weight','dashboard','training','weight']) {
      route(name).dispatchEvent(new MouseEvent('click',{bubbles:true,cancelable:true,detail:1}));
    }
    const root=document.querySelector('#view');
    const durations=[root,document.querySelector('.star-field'),document.querySelector('.planet-limb'),
      document.querySelector('.warp-light')].map(node=>node.getAnimations().filter(anim=>!(anim instanceof CSSTransition)).map(anim=>anim.effect.getTiming().duration));
    return {scene:root.dataset.view,selection:document.querySelector('.dock [aria-current]').dataset.route,
      duration:durations,orphanContexts:document.querySelectorAll('.anatomy-canvas, .recovery-field canvas').length};
  });
  assert.deepEqual(result,{scene:'weight',selection:'weight',duration:[[196],[196],[196],[196]],orphanContexts:0});
  await page.emulateMedia({reducedMotion:'reduce'});
  await page.waitForFunction(()=>['#view','.star-field','.planet-limb','.warp-light']
    .every(selector=>document.querySelector(selector).getAnimations().length===0));
  await page.locator('.dock [data-route=timer]').click();
  assert.equal(await page.locator('.recovery-field').getAttribute('data-renderer'),'fallback');
});
