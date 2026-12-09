import assert from 'node:assert/strict';
import test from 'node:test';
import { launchBrowser,serveProject } from './browser-tools.mjs';

test('Saving or replacing a measurement keeps the established series and animates a local fragment',async t=>{
  const server=await serveProject();t.after(()=>server.close());
  const browser=await launchBrowser();t.after(()=>browser.close());
  const page=await browser.newPage({viewport:{width:390,height:844},serviceWorkers:'block'});
  await page.addInitScript(()=>localStorage.setItem('gym-gewicht-v1',
    JSON.stringify([{d:'2026-03-26',w:75},{d:'2026-03-30',w:76},{d:'2026-04-04',w:75.5}])));
  await page.goto(server.url+'#weight');
  const line=page.locator('.ms-path');
  await line.waitFor();
  await line.evaluate(path=>{
    window.baseLine=path;
    window.emptyPath=false;
    new MutationObserver(list=>{
      for (const change of list) {
        if([...change.removedNodes].includes(path) || !path.getAttribute('d')) window.emptyPath=true;
      }
    }).observe(path.parentNode,{childList:true,subtree:true,attributes:true,attributeFilter:['d']});
  });
  const old=await line.getAttribute('d');
  assert.equal(await page.locator('.ms-terrain,.ms-range').count(),0);
  assert.ok(await page.locator('.ms-axis-weight').count()>=2);
  const input=page.locator('#weightInput');
  for(const [text,rounded] of [['75,7','75,7'],['76,4','76,4']]){
    await input.fill(text);
    await page.locator('.ms-save').click();
    await page.waitForFunction(value=>document.querySelector('[data-stat=current]').textContent.startsWith(value),rounded);
    assert.ok(await line.evaluate(path=>path===window.baseLine && !window.emptyPath && getComputedStyle(path).opacity==='1'));
    assert.notEqual(await line.getAttribute('d'),old);
    assert.ok(await page.locator('.ms-update-path').getAttribute('d'));
    await page.waitForFunction(()=>document.querySelector('.ms-update-path').getAnimations().length===0);
  }
  assert.equal(await page.locator('.ms-terrain,.ms-range').count(),0);
  assert.ok(await page.locator('.ms-axis-weight').count()>=2);
  await page.emulateMedia({reducedMotion:'reduce'});
  await page.locator('[data-language=en]').click();
  assert.match(await page.locator('.ms-axis-date').first().textContent(),/26 Mar/);
  await input.fill('80.0');
  await page.locator('.ms-save').click();
  await page.waitForFunction(()=>document.querySelector('[data-stat=current]').textContent.startsWith('80.0'));
  assert.equal(await page.locator('.ms-update-path').evaluate(e=>e.getAnimations().length),0);
});
