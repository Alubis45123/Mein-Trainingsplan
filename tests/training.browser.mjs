import test from 'node:test';
import assert from 'node:assert/strict';
import { launchBrowser, serveProject } from './browser-tools.mjs';
import { plans, regions } from '../src/plan.js';

test('Today, all seven day selections, anatomy, bilingual week, recovery, motion and keyboard',async t=>{
  const server=await serveProject(); t.after(()=>server.close());
  const browser=await launchBrowser(); t.after(()=>browser.close());
  const page=await browser.newPage({viewport:{width:390,height:844},hasTouch:true,timezoneId:'Europe/Berlin',serviceWorkers:'block'});
  await page.clock.setFixedTime(new Date('2026-12-03T10:05:00Z'));
  await page.goto(server.url);
  assert.equal(await page.locator('.world-day[aria-current=date]').getAttribute('data-day'),'3');
  assert.equal(await page.locator('.world-day[aria-pressed=true]').getAttribute('data-day'),'3');
  for(const lang of ['de','en']) {
    await page.locator('[data-language="'+lang+'"]').tap();
    assert.equal(await page.locator('.world-day').count(),7);
    for(const [i,day] of plans[lang].entries()) {
      await page.locator('[data-day="'+i+'"]').tap();
      assert.equal(await page.locator('h1').textContent(),day.t);
      assert.deepEqual(await page.locator('.day-details dl > div').evaluateAll(rows=>rows.map(r=>[...r.children].map(e=>e.textContent))),day.g);
      const lit=(await page.locator('.scanner-field').getAttribute('data-regions')).split(' ').filter(Boolean).sort();
      assert.deepEqual(lit,[...regions[i]].sort());
      if(!day.g.length) assert.ok(await page.locator('.day-details p').innerText());
    }
    await page.locator('.whole-week summary').click();
    assert.equal(await page.locator('.whole-week section:visible').count(),7);
  }
  await page.locator('[data-anatomy=back]').tap();
  assert.equal(await page.locator('.scanner-field').getAttribute('data-side'),'back');
  await page.locator('[data-anatomy=front]').tap();
  assert.equal(await page.locator('.scanner-field').getAttribute('data-side'),'front');
  await page.emulateMedia({reducedMotion:'reduce'});
  await page.locator('[data-day="1"]').focus();
  await page.keyboard.press('Enter');
  assert.equal(await page.locator('h1').textContent(),plans.en[1].t);
  assert.equal(await page.locator('.scanner').evaluate(node=>node.getAnimations({subtree:true}).length),0);
  await page.locator('.dock [data-route=timer]').tap();
  await page.goBack();
  assert.equal(await page.locator('h1').textContent(),plans.en[1].t);
  await page.reload();
  assert.equal(await page.locator('h1').textContent(),plans.en[3].t);
});
