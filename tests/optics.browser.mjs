import assert from 'node:assert/strict';
import test from 'node:test';
import { launchBrowser,serveProject } from './browser-tools.mjs';

async function measureRing(page) {
  const box=await page.locator('.recovery-optics').boundingBox();
  const screenshot=await page.screenshot();
  return page.evaluate(async ({data, box})=>{
    const bitmap=await createImageBitmap(await (await fetch('data:image/png;base64,'+data)).blob());
    const canvas=document.createElement('canvas');
    const size=Math.round(box.width);
    canvas.width=size;canvas.height=size;
    const context=canvas.getContext('2d');
    context.drawImage(bitmap,-box.x,-box.y);
    const pixels=context.getImageData(0,0,size,size).data;
    let count=0,light=0;
    for(let y=0;y<size;y++) for(let x=0;x<size;x++) {
      const radius=Math.hypot(x-size*.5,y-size*.5)/size;
      if(radius<.284||radius>.369) continue;
      const i=(y*size+x)*4;
      const signal=Math.max(pixels[i],pixels[i+1],pixels[i+2]);
      count++; if(signal>=105) light++;
    }
    return light/count;
  },{data:screenshot.toString('base64'),box});
}

test('Cold optical underlay paints while poster and GPU are delayed, then reveals a finished retained buffer', {timeout:45_000}, async t=>{
  const server=await serveProject();t.after(()=>server.close());
  const browser=await launchBrowser();t.after(()=>browser.close());
  const page=await browser.newPage({viewport:{width:390,height:844},serviceWorkers:'block', deviceScaleFactor:1});
  let release;
  const barrier = new Promise(resolve=>release=resolve);
  await page.route(/plate\.webp|accretion\.frag/,async route=>{await barrier;await route.continue();});
  try {
    await page.goto(server.url+'#timer',{waitUntil:'domcontentloaded'});
    await page.waitForSelector('#timerDisplay');
    assert.equal(await page.locator('#timerDisplay').textContent(),'01:30');
    assert.equal(await page.locator('.recovery-field').getAttribute('data-renderer'),'fallback');
    const first=await measureRing(page);
    assert.ok(first>.012,'cold frame contains luminous optics: '+first);
  } finally {release();}
  const stage=page.locator('.recovery-field');
  await page.waitForSelector('.recovery-field[data-renderer="webgl2"]');
  await page.waitForFunction(()=>getComputedStyle(document.querySelector('.recovery-field canvas')).opacity==='1');
  const settled=await measureRing(page);
  assert.ok(settled>.016,'finished rendered optics: '+settled);
  const buffer=await stage.locator('canvas').evaluate(canvas=>{
    const gl=canvas.getContext('webgl2');
    const data=new Uint8Array(4);
    gl.readPixels(Math.floor(canvas.width*.195),Math.floor(canvas.height*.5),1,1,gl.RGBA,gl.UNSIGNED_BYTE,data);
    window.qaCanvas=canvas;
    return {resident:gl.getContextAttributes().preserveDrawingBuffer,pixels:[...data]};
  });
  assert.equal(buffer.resident,true);
  assert.ok(Math.max(...buffer.pixels.slice(0,3))>24,JSON.stringify(buffer));
  await page.locator('#timerStart').click();
  await page.locator('#timerPause').click();
  await page.locator('#timerStart').click();
  for(let i=0;i<4;i++){
    const current=await measureRing(page);
    assert.ok(current>settled*.55,'no dark resume frame: '+current);
  }
  assert.ok(await stage.locator('canvas').evaluate(canvas=>canvas===window.qaCanvas));
  await page.evaluate(()=>document.addEventListener('pointerdown',()=>{
    window.rippleStarted=document.querySelector('.contact-ripple').getAnimations().length>0;
  },{once:true}));
  await page.mouse.click(305,280);
  assert.equal(await page.evaluate(()=>window.rippleStarted),true);
  await page.emulateMedia({reducedMotion:'reduce'});
  await page.waitForSelector('.recovery-field[data-renderer="fallback"]');
  assert.equal(await page.locator('.contact-ripple').evaluate(e=>e.getAnimations().length),0);
  assert.ok(await measureRing(page)>.012);
});

test('A completion wave begins in the same frame as zero and finished status', {timeout:35_000},async t=>{
  const server=await serveProject();t.after(()=>server.close());
  const browser=await launchBrowser();t.after(()=>browser.close());
  const page=await browser.newPage({viewport:{width:390,height:844},serviceWorkers:'block'});
  await page.addInitScript(()=>localStorage.setItem('gym-timer-v1',JSON.stringify({duration:90,remaining:2,end:0,running:false,pausedMs:2000})));
  await page.goto(server.url+'#timer');
  const wave=page.locator('.recovery-wave');
  await page.locator('#timerStart').click();
  const result=await wave.evaluate(element=>new Promise(resolve=>{
    const sample=()=>{
      if (document.querySelector('#timerDisplay').textContent==='00:00') {
        resolve({animations:element.getAnimations().length,status:document.querySelector('#timerStatus').textContent,
          outsideMask:!element.closest('.recovery-field')});
        return;
      }
      requestAnimationFrame(sample);
    };
    requestAnimationFrame(sample);
  }));
  assert.deepEqual(result,{animations:1,status:'Pause beendet',outsideMask:true});
  await page.waitForFunction(()=>document.querySelector('.recovery-wave').getAnimations().length===0);
  assert.equal(await wave.evaluate(element=>getComputedStyle(element).opacity),'0');
});
