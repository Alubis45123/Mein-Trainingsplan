import { mkdir, unlink, writeFile } from 'node:fs/promises';
import { join } from 'node:path';
import { launchBrowser, project, serveProject } from '../tests/browser-tools.mjs';

const directory=join(project,'.work','v21-motion');
const published=join(project,'docs','screenshots');
await mkdir(directory,{recursive:true});
const server=await serveProject();
const browser=await launchBrowser();
const context=await browser.newContext({
  viewport:{width:390,height:844},hasTouch:true,deviceScaleFactor:1,timezoneId:'Europe/Berlin',
  serviceWorkers:'block',recordVideo:{dir:directory,size:{width:390,height:844}}
});
const page=await context.newPage();
const raw=page.video();
const shot=name=>page.screenshot({path:join(directory,name+'.png')});
try {
  await page.addInitScript(()=>{
    localStorage.setItem('gym-gewicht-v1',JSON.stringify([
      {d:'2026-11-02',w:76.8},{d:'2026-11-07',w:76.3},{d:'2026-11-10',w:76.5},
      {d:'2026-11-18',w:75.9},{d:'2026-11-20',w:76.1},{d:'2026-11-29',w:75.7}
    ]));
    window.qaTrace=[];
    window.qaMark=(event, detail={})=>{
      const time=Math.round(performance.now());
      window.qaTrace.push({time,event,...detail});
      let tag=document.getElementById('qa-timestamp');
      if(!tag) {
        tag=document.createElement('span');
        tag.id='qa-timestamp';
        tag.style.cssText='position:fixed;bottom:67px;left:8px;z-index:99;color:#fff4d8;background:#080b14ef;padding:3px 6px;font:11px monospace;pointer-events:none';
        document.body.append(tag);
      }
      tag.textContent=(time/1000).toFixed(3)+'s / '+event;
    };
    document.addEventListener('pointerdown',e=>{
      if(!e.isPrimary) return;
      const element=e.target.closest('button,a,.recovery-optics,.ms-chart');
      const selector=element?.id || element?.dataset.route || element?.dataset.day || element?.dataset.anatomy ||
        (element instanceof SVGElement?'Diagramm':element?.className) || 'Kontakt';
      window.qaMark(String(selector),{x:e.clientX,y:e.clientY});
      const point=document.createElement('i');
      point.style.cssText='position:fixed;left:'+e.clientX+'px;top:'+e.clientY+'px;width:28px;aspect-ratio:1;border:2px solid #fff9d6;border-radius:50%;z-index:99;transform:translate(-50%,-50%);pointer-events:none;box-shadow:0 0 9px #ffa957';
      document.body.append(point);
      setTimeout(()=>point.remove(),300);
    },true);
    new MutationObserver(()=>{
      const view=document.querySelector('#view');
      const timer=document.querySelector('.recovery-field');
      if(view?.dataset.view==='timer' && timer) {
        const label=document.querySelector('#timerStatus')?.textContent;
        const state=[timer.dataset.renderer,label].join('|');
        if(state!==window.qaLastState) {
          window.qaLastState=state;
          window.qaMark(state);
        }
      }
    }).observe(document,{subtree:true,childList:true,attributes:true,attributeFilter:['data-renderer']});
  });
  let release;
  const barrier=new Promise(resolve=>release=resolve);
  await page.route(/plate\.webp|accretion\.frag/,async route=>{await barrier;await route.continue();});
  try {
    await page.goto(server.url+'#timer',{waitUntil:'domcontentloaded'});
    await page.waitForSelector('#timerDisplay');
    await shot('01-kaltstart-vektor');
    await page.waitForTimeout(700);
  } finally {release();}
  await page.waitForSelector('.recovery-field[data-renderer="webgl2"]');
  await page.waitForTimeout(175);
  await shot('02-erstes-webgl-bild');
  await page.locator('[data-sec="60"]').tap();
  await page.locator('#timerStart').tap();
  await page.waitForTimeout(850);
  await page.locator('#timerPause').tap();
  await shot('03-pause');
  await page.waitForTimeout(460);
  await page.locator('#timerStart').tap();
  await shot('04-fortsetzen');
  await page.waitForTimeout(560);
  await page.locator('.recovery-optics').tap({position:{x:304,y:148}});
  await shot('05-touch');
  // Wait for the real 60-second run. The media shows the entire uninterrupted countdown.
  await page.getByText('Letzte zehn Sekunden',{exact:true}).waitFor({timeout:60_000});
  await shot('06-letzte-10');
  await page.locator('#timerDisplay').filter({hasText:'00:00'}).waitFor();
  await shot('07-abschluss');
  await page.waitForTimeout(730);
  for (const route of ['dashboard','training','weight','timer','training']) {
    await page.locator('.dock [data-route='+route+']').tap();
  }
  for(const [day,name] of [[3,'08-oberkoerper'],[2,'09-beine'],[6,'10-regeneration']]) {
    await page.locator('.world-day[data-day="'+day+'"]').tap();
    await page.waitForTimeout(405);
    await shot(name);
  }
  await page.locator('.world-day[data-day="3"]').tap();
  await page.locator('[data-anatomy=back]').tap();
  await page.waitForTimeout(450);
  await shot('11-ruecken');
  await page.locator('[data-anatomy=front]').tap();
  await page.locator('.dock [data-route=dashboard]').tap();
  await page.locator('.ms-chart').tap({position:{x:43,y:69}});
  await shot('12-messpunktauswahl');
  await page.locator('.dock [data-route=weight]').tap();
  const before=await page.locator('.ms-path').evaluate(element=>{window.qaLine=element;return element.getAttribute('d');});
  await page.locator('#weightInput').fill('75,5');
  await page.locator('.ms-save').tap();
  await page.waitForFunction(()=>document.querySelector('[data-stat=current]').textContent.startsWith('75,5'));
  const series=await page.locator('.ms-path').evaluate((element,old)=>({retained:element===window.qaLine,changed:element.getAttribute('d')!==old}),before);
  await page.evaluate(series=>window.qaMark('Messreihe aktualisiert',series),series);
  await shot('13-gewicht-gespeichert');
  await page.waitForTimeout(750);
  await writeFile(join(published,'motion-2.1-timeline.json'),JSON.stringify(await page.evaluate(()=>window.qaTrace),null,2));
} finally {
  await context.close();
  await raw.saveAs(join(published,'motion-2.1-390.webm'));
  await unlink(await raw.path());
  await browser.close();
  await server.close();
}
