import assert from 'node:assert/strict';
import test from 'node:test';
import { launchBrowser, serveProject } from './browser-tools.mjs';

const sizes = [[320,700],[360,800],[375,812],[390,844],[393,852],[430,932],[1280,800]];
test('Mobile Navigation, Layout und Sprachwechsel in sieben Viewports', {timeout:150000},async t => {
  const server = await serveProject(); t.after(()=>server.close());
  const browser = await launchBrowser(); t.after(()=>browser.close());
  const faults = [];
  for (const [width,height] of sizes) {
    const context = await browser.newContext({viewport:{width,height},hasTouch:true,deviceScaleFactor:1,
      serviceWorkers:'block',reducedMotion:'reduce'});
    const page = await context.newPage();
    page.on('pageerror',e=>faults.push(e.message));
    page.on('console',m=>{ if(m.type()==='error') faults.push(m.text()); });
    page.on('response',r=>{if(r.status()>=400) faults.push(r.status()+' '+r.url());});
    await page.goto(server.url);
    for (const lang of ['de','en']) {
      await page.locator('[data-language="'+lang+'"]').tap();
      for (const view of ['training','dashboard','timer','weight']) {
        await page.locator('.dock [data-route="'+view+'"]').tap();
        await page.waitForSelector('#view[data-view="'+view+'"] > *');
        await page.evaluate(()=>document.fonts.ready);
        const metrics = await page.evaluate(()=>{
          const html = document.documentElement;
          const nav = document.querySelector('.dock');
          const links = [...nav.querySelectorAll('a')].map(e=>e.getBoundingClientRect());
          const narrow = links.some(b=>b.height<44||b.width<44);
          const controls = [...document.querySelectorAll('#view button,#view input,#view select, #view summary')].filter(e=>e.getClientRects().length);
          const escaped = controls.filter(e=>{ const r=e.getBoundingClientRect();return r.right>html.clientWidth+1 || r.left < -1; })
            .map(e=>e.outerHTML.slice(0,100));
          const bottom = nav.getBoundingClientRect();
          return {width:html.clientWidth,scroll:html.scrollWidth,lang:html.lang,narrow,escaped,bottom:bottom.bottom,h:innerHeight};
        });
        assert.ok(metrics.scroll<=width+1,JSON.stringify({view,width,metrics}));
        assert.deepEqual(metrics.escaped,[],JSON.stringify({view,width,metrics}));
        assert.ok(!metrics.narrow);
        assert.equal(metrics.lang,lang);
        assert.ok(Math.abs(metrics.bottom+12-metrics.h)<=1);
        assert.equal(await page.locator('.dock [aria-current="page"]').getAttribute('data-route'),view);
      }
    }
    await page.reload();
    await page.waitForFunction(()=>document.querySelector('#view')?.dataset.view==='weight');
    assert.equal(await page.locator('html').getAttribute('lang'),'en');
    await page.keyboard.press('Tab');
    assert.ok(await page.evaluate(()=>!!document.querySelector(':focus-visible')));
    await context.close();
  }
  assert.deepEqual(faults,[]);
  console.log('56 combinations of viewport, language and screen checked.');
});
