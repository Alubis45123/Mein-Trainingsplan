import assert from 'node:assert/strict';
import test from 'node:test';
import {launchBrowser,serveProject} from './browser-tools.mjs';

async function fixture(t,route){
  const server=await serveProject();t.after(()=>server.close());
  const browser=await launchBrowser();t.after(()=>browser.close());
  const page=await browser.newPage({viewport:{width:390,height:844},hasTouch:true,serviceWorkers:'block'});
  const errors=[];page.on('pageerror',error=>errors.push(error.message));t.after(()=>assert.deepEqual(errors,[]));
  await page.addInitScript(()=>{
    window.permission='granted';window.requests=0;
    Object.defineProperty(DeviceOrientationEvent,'requestPermission',{configurable:true,value:async()=>{window.requests++;return window.permission;}});
    window.tilt=(beta,gamma)=>dispatchEvent(new DeviceOrientationEvent('deviceorientation',{beta,gamma,alpha:0}));
    window.loops=0;window.starts=0;window.contexts=[];
    const start=AudioBufferSourceNode.prototype.start;
    AudioBufferSourceNode.prototype.start=function(...args){
      if(this.loop){window.loops++;window.starts++;this.addEventListener('ended',()=>window.loops--);}
      return start.apply(this,args);
    };
    const Original=AudioContext;
    window.AudioContext=class extends Original{constructor(...args){super(...args);window.contexts.push(this);}};
  });
  await page.goto(server.url+'#'+route);await page.locator('#open-settings').tap();
  return page;
}
test('Relative tilt, calibration, reduced motion and permission fallback',async t=>{
  const page=await fixture(t,'dashboard');
  const gyro=page.locator('[name=gyro]');
  await gyro.check();
  await page.evaluate(()=>{tilt(10,2);tilt(20,22);});
  console.log(await page.locator('#tilt-status').textContent(),await page.evaluate(()=>[requests,isSecureContext]));
  await page.waitForFunction(()=>Number(document.documentElement.style.getPropertyValue('--px'))>.38,null,{timeout:6000});
  const pose=()=>page.evaluate(()=>['--px','--py'].map(k=>Number(document.documentElement.style.getPropertyValue(k))));
  const [x,y]=await pose();assert.ok(x>.38 && x<=1 && y>0);
  console.log('Simulated tilt',x,y);
  await page.locator('#calibrate').click();await page.evaluate(()=>tilt(20,22));
  // The spring settles over rendered frames. Software rendering can take longer under load.
  await page.waitForFunction(()=>['--px','--py'].every(k=>Math.abs(parseFloat(document.documentElement.style.getPropertyValue(k)))<.04),null,{timeout:6000});
  await page.locator('[name=reduce]').check();await page.evaluate(()=>tilt(0,-45));
  await page.waitForFunction(()=>['--px','--py'].every(k=>parseFloat(document.documentElement.style.getPropertyValue(k))===0),null,{timeout:3000});
  assert.deepEqual(await pose(),[0,0]);
  await gyro.uncheck();await page.locator('[name=reduce]').uncheck();
  await page.evaluate(()=>window.permission='denied');await gyro.check();
  assert.match(await page.locator('#tilt-status').textContent(),/nicht verfügbar/);
  await page.locator('#dismiss').click();
  await page.mouse.move(370,240);await page.waitForFunction(()=>parseFloat(document.documentElement.style.getPropertyValue('--px'))>.1,null,{timeout:4000});
  assert.ok((await pose())[0]>.1);
});
test('Audio defaults, category changes, previews, mute and hidden lifecycle share one context',async t=>{
  const page=await fixture(t,'timer');
  assert.equal(await page.locator('[name=volume]').inputValue(),'25');
  assert.equal(await page.locator('[name=space]').isChecked(),false);
  assert.equal(await page.evaluate(()=>contexts.length),0);
  const loops=n=>page.waitForFunction(n=>window.loops===n,n,{timeout:10000});
  await page.locator('[name=sound]').check();await loops(2);
  await page.locator('[name=volume]').fill('41');
  await page.locator('[name=hole]').uncheck();await loops(0);
  await page.locator('[data-preview=galaxy]').click();await loops(1);
  await page.locator('[data-preview=galaxy]').click();await loops(0);
  await page.locator('[name=hole]').check();await loops(2);
  await page.locator('#dismiss').click();
  const starts=await page.evaluate(()=>window.starts);
  for(const id of ['timerStart','timerPause','timerStart','timerReset'])await page.locator('#'+id).click();
  assert.deepEqual(await page.evaluate(()=>[starts,loops,contexts.length]),[starts,2,1]);
  await page.locator('.dock [data-route=dashboard]').click();await loops(1);
  await page.locator('#open-settings').click();await page.locator('[name=sound]').uncheck();await loops(0);
  await page.locator('[name=sound]').check();await loops(1);
  await page.evaluate(()=>{Object.defineProperty(document,'hidden',{value:true});document.dispatchEvent(new Event('visibilitychange'));});
  await page.waitForFunction(()=>contexts[0].state==='suspended');
  await page.reload();await page.locator('#open-settings').click();
  assert.equal(await page.locator('[name=volume]').inputValue(),'41');
  assert.equal(await page.evaluate(()=>contexts.length),0);
});
