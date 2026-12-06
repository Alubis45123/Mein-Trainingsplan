import assert from 'node:assert/strict';
import { mkdir, unlink } from 'node:fs/promises';
import { join } from 'node:path';
import { launchBrowser, project, serveProject } from '../tests/browser-tools.mjs';

const directory=join(project,'.work','final-motion');
await mkdir(directory,{recursive:true});
const server=await serveProject();
const browser=await launchBrowser();
const context=await browser.newContext({
  viewport:{width:390,height:844},hasTouch:true,deviceScaleFactor:1,timezoneId:'Europe/Berlin',
  serviceWorkers:'block',recordVideo:{dir:directory,size:{width:390,height:844}}
});
const page=await context.newPage();
const raw=page.video();
const tap=(selector,options)=>page.locator(selector).tap(options);
const route=name=>tap('.dock [data-route='+name+']');
const watch=ms=>page.waitForTimeout(ms);
const errors=[];
page.on('pageerror',error=>errors.push(error.message));
try {
  await page.addInitScript(()=>{
    localStorage.setItem('gym-gewicht-v1',JSON.stringify([
      {d:'2026-11-02',w:76.8},{d:'2026-11-07',w:76.3},{d:'2026-11-10',w:76.5},
      {d:'2026-11-18',w:75.9},{d:'2026-11-20',w:76.1},{d:'2026-11-29',w:75.7}
    ]));
    // The test changes the browser wall clock once to show the real completion in a short take.
    const realNow=Date.now.bind(Date);
    window.qaElapsed=0;
    Date.now=()=>realNow()+window.qaElapsed;
    document.addEventListener('pointerdown',event=>{
      if(!event.isPrimary) return;
      const marker=document.createElement('i');
      marker.style.cssText='position:fixed;pointer-events:none;z-index:20;border:1px solid #fff3d4;border-radius:50%;width:23px;height:23px;left:'+event.clientX+'px;top:'+event.clientY+'px;transform:translate(-50%,-50%)';
      document.body.append(marker);
      marker.animate([
        {transform:'translate(-50%,-50%) scale(.6)',opacity:.95},
        {transform:'translate(-50%,-50%) scale(1.45)',opacity:0}
      ],{duration:280,easing:'ease-out'}).finished.then(()=>marker.remove());
    },{passive:true});
  });
  await page.goto(server.url);
  await page.locator('.scanner-field[data-atlas="live"]').waitFor();
  await tap('[data-day="3"]');
  await watch(1050);
  await tap('[data-anatomy=back]');
  await watch(830);
  await tap('[data-day="2"]');
  await watch(950);
  await route('timer');
  await page.locator('.recovery-field[data-renderer="webgl2"]').waitFor();
  await watch(700);
  await tap('[data-sec="60"]');
  await tap('#timerStart');
  await page.waitForFunction(()=>document.querySelector('.recovery-field').dataset.phase==='running');
  await watch(1000);
  const position=await page.locator('.recovery-optics').boundingBox();
  const client=await context.newCDPSession(page);
  const contact=(type,x,y)=>client.send('Input.dispatchTouchEvent',{
    type,touchPoints:type==='touchEnd'?[]:[{x:position.x+x,y:position.y+y,id:0}]
  });
  await contact('touchStart',280,151);
  await watch(65);
  await contact('touchMove',307,155);
  await watch(85);
  await contact('touchMove',325,162);
  await contact('touchEnd',0,0);
  await watch(530);
  await tap('#timerPause');
  await watch(800);
  await tap('#timerStart');
  await watch(670);
  await page.evaluate(()=>{window.qaElapsed=53000;});
  await page.getByText('Letzte zehn Sekunden',{exact:true}).waitFor();
  await page.getByText('Pause beendet',{exact:true}).waitFor();
  assert.equal(await page.locator('#timerDisplay').textContent(),'00:00');
  await watch(1080);
  await route('dashboard');
  await watch(1040);
  await tap('.ms-chart',{position:{x:109,y:67}});
  await watch(680);
  await route('weight');
  await watch(710);
  await page.locator('#weightInput').fill('75,5');
  await watch(620);
  await tap('.ms-save');
  await page.getByText('Gewicht gespeichert.',{exact:true}).waitFor();
  await watch(1180);
  await route('training');
  await tap('[data-day="3"]');
  await watch(980);
  assert.deepEqual(errors,[]);
  await context.close();
  await raw.saveAs(join(project,'docs','screenshots','motion-final-390.webm'));
  await unlink(await raw.path());
} finally {
  await context.close();
  await browser.close();
  await server.close();
}
