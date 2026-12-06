import assert from 'node:assert/strict';
import test from 'node:test';
import { launchBrowser,serveProject } from './browser-tools.mjs';

test('Anatomy draws and retains a visible body, changes sides, and falls back under reduced motion',async t=>{
  const server=await serveProject();t.after(()=>server.close());
  const browser=await launchBrowser();t.after(()=>browser.close());
  const page=await browser.newPage({viewport:{width:390,height:844},serviceWorkers:'block',hasTouch:true});
  await page.goto(server.url);
  await page.locator('[data-day="3"]').tap();
  const field=page.locator('.scanner-field[data-atlas=live]');
  await field.waitFor();
  const canvas=field.locator('canvas');
  const body=()=>canvas.evaluate(canvas=>{
    const gl=canvas.getContext('webgl2');
    const pixels=new Uint8Array(canvas.width*canvas.height*4);
    gl.readPixels(0,0,canvas.width,canvas.height,gl.RGBA,gl.UNSIGNED_BYTE,pixels);
    let colored=0, warm=0, signature=0;
    for(let i=0;i<pixels.length;i+=4){
      if(pixels[i+3]<120) continue;
      colored++;
      if(pixels[i]>pixels[i+2]+24) warm++;
      signature=(signature+pixels[i]+pixels[i+2]*((i%193)+1))%2147483647;
    }
    return {colored,warm,signature};
  });
  await page.waitForTimeout(720);
  const front=await body();
  assert.ok(front.colored>5100 && front.warm>500,JSON.stringify(front));
  await page.locator('[data-anatomy=back]').tap();
  await page.waitForTimeout(720);
  const back=await body();
  assert.ok(back.colored>5100 && back.warm>350,JSON.stringify(back));
  assert.notEqual(back.signature,front.signature);
  await page.locator('.full-anatomy').tap();
  await page.waitForTimeout(720);
  const full=await body();
  assert.ok(full.colored>5100 && full.signature!==back.signature,JSON.stringify(full));
  await page.emulateMedia({reducedMotion:'reduce'});
  const poster=page.locator('.scanner-field[data-atlas=poster] .anatomy-poster');
  await poster.waitFor();
  await page.waitForFunction(()=>{
    const image=document.querySelector('.anatomy-poster');
    return image.currentSrc.endsWith('/3-back-wide.webp') && image.complete && image.naturalWidth>0;
  });
  await page.locator('.dock [data-route=timer]').tap();
  await page.locator('.recovery-optics').waitFor();
  assert.equal(await page.locator('.anatomy-canvas').count(),0);
});
