import assert from 'node:assert/strict';
import test from 'node:test';
import {launchBrowser,serveProject} from './browser-tools.mjs';

test('Messungen im Browser, Sprachwechsel, Diagramm, Neuladen und parallele Tabs', {timeout:90000}, async t => {
  const server = await serveProject();
  t.after(()=>server.close());
  const browser = await launchBrowser();
  t.after(()=>browser.close());
  const ctx = await browser.newContext({
    viewport:{width:390,height:844}, hasTouch:true, timezoneId:'Europe/Berlin', serviceWorkers:'block',
  });
  const page = await ctx.newPage();
  const errors = [];
  page.on('pageerror',error=>errors.push(error.message));
  // At 00:10 in Berlin, the UTC date still belongs to yesterday.
  await page.clock.setFixedTime(new Date('2026-04-04T22:10:00Z'));
  await page.goto(server.url+'#dashboard');
  const stat = name => page.locator('[data-stat="'+name+'"]').textContent();
  const stored = () => page.evaluate(()=>JSON.parse(localStorage.getItem('gym-gewicht-v1')));
  const input = page.locator('#weightInput');
  const save = page.locator('.ms-save');
  const enter = async text => { await input.fill(text); await save.tap(); };
  assert.equal(await stat('count'),'0');
  assert.ok(await page.locator('.ms-chart-empty').isVisible());
  assert.equal(await page.locator('.ms-marks,.ms-path').count(),0);
  await page.locator('.ms-link-action').tap();
  await enter('300,01');
  assert.equal(await input.getAttribute('aria-invalid'),'true');
  assert.equal(await stored(),null);
  await input.fill('76,25');
  await page.locator('[data-language=en]').tap();
  assert.equal(await input.inputValue(),'76,25');
  await save.tap();
  await page.locator('.ms-delete').waitFor();
  assert.deepEqual(await stored(),[{d:'2026-04-05',w:76.3}]);
  assert.equal(await stat('protein'),'137 g');
  assert.equal(await stat('creatine'),'3–5 g');
  assert.equal(await page.locator('.ms-selected-mark').count(),1);
  assert.equal(await page.locator('.ms-path').count(),0);
  await enter('77.4');
  await page.waitForFunction(()=>document.querySelector('[data-stat=current]').textContent==='77.4 kg');
  assert.deepEqual(await stored(),[{d:'2026-04-05',w:77.4}]);
  await page.reload();
  assert.equal(await stat('current'),'77.4 kg');

  page.once('dialog',dialog=>dialog.dismiss());
  await page.locator('.ms-delete').tap();
  assert.equal((await stored()).length,1);
  const other = await ctx.newPage();
  await other.goto(server.url+'#dashboard');
  await other.locator('[data-stat=current]').waitFor();
  await other.evaluate(()=>localStorage.setItem('gym-gewicht-v1',JSON.stringify([
    {d:'2026-03-28',w:77.8},{d:'2026-03-30',w:77.6},{d:'2026-04-05',w:77.4}
  ])));
  await page.locator('.ms-path').waitFor();
  await page.locator('.dock [data-route=dashboard]').tap();
  assert.equal(await stat('count'),'3');
  assert.equal(await stat('delta'),'-0.4 kg');
  assert.match(await stat('last'),/05 Apr 2026/);
  await page.locator('.ms-prev').focus();
  await page.keyboard.press('Enter');
  assert.match(await page.locator('.ms-selection').textContent(),/30 Mar 2026.*77.6 kg/);
  await page.locator('.ms-chart').tap({position:{x:43,y:75}});
  assert.match(await page.locator('.ms-selection').textContent(),/28 Mar 2026.*77.8 kg/);
  await page.locator('.dock [data-route=weight]').tap();
  page.once('dialog',dialog=>dialog.accept());
  await page.locator('.ms-delete').first().tap();
  await other.waitForFunction(()=>document.querySelector('[data-stat=count]').textContent==='2');
  assert.equal(await other.locator('[data-stat=current]').textContent(),'77.6 kg');
  assert.equal((await stored()).length,2);

  // A damaged historical payload must survive a failed save and the user can correct/retry.
  await page.evaluate(()=>localStorage.setItem('gym-gewicht-v1','{'));
  await enter('82.7');
  await page.locator('.ms-feedback.ms-error').waitFor();
  assert.equal(await input.inputValue(),'82.7');
  assert.equal(await page.evaluate(()=>localStorage.getItem('gym-gewicht-v1')),'{');
  await page.evaluate(()=>localStorage.setItem('gym-gewicht-v1','[]'));
  await save.tap();
  await page.waitForFunction(()=>document.querySelector('[data-stat=current]').textContent==='82.7 kg');
  assert.deepEqual(errors,[]);
});
