import { mkdir, unlink } from 'node:fs/promises';
import { join } from 'node:path';
import { launchBrowser, project, serveProject } from '../tests/browser-tools.mjs';

const directory=join(project,'.work','v2-motion');
const published=join(project,'docs','screenshots');
await mkdir(directory,{recursive:true});
const server=await serveProject();
const browser=await launchBrowser();
const context=await browser.newContext({
  viewport:{width:390,height:844}, hasTouch:true, deviceScaleFactor:1,timezoneId:'Europe/Berlin',
  serviceWorkers:'block',recordVideo:{dir:directory,size:{width:390,height:844}}
});
const page=await context.newPage();
const raw=page.video();
const shot=name=>page.screenshot({path:join(directory,name+'.png')});
try {
  await page.addInitScript(()=>{
    localStorage.setItem('gym-gewicht-v1',JSON.stringify([{d:'2026-11-02',w:76.8},{d:'2026-11-17',w:76.1},{d:'2026-11-29',w:75.7}]));
    localStorage.setItem('gym-timer-v1',JSON.stringify({duration:90,remaining:8,end:0,running:false,pausedMs:8000}));
  });
  await page.goto(server.url);
  await page.locator('.world-day[data-day="3"]').tap();
  await shot('01-muscle-scan');
  await page.waitForTimeout(800);
  await page.locator('.dock [data-route=timer]').tap();
  await page.locator('.recovery-field[data-renderer=webgl2]').waitFor();
  await page.locator('#timerStart').tap();
  await shot('02-ignition');
  await page.locator('.recovery-optics').tap({position:{x:306,y:154}});
  await shot('03-lens-touch');
  await page.locator('#timerDisplay').filter({hasText:'00:00'}).waitFor();
  await shot('04-completion');
  await page.waitForTimeout(640);
  await page.locator('.dock [data-route=dashboard]').tap();
  await page.locator('.ms-chart').tap({position:{x:43,y:75}});
  await shot('05-chart-interaction');
  await page.locator('.dock [data-route=weight]').tap();
  await page.locator('#weightInput').fill('75,5');
  await page.locator('.ms-save').tap();
  await shot('06-saved');
  await page.waitForTimeout(700);
} finally {
  await context.close();
  await raw.saveAs(join(published,'motion-390.webm'));
  await unlink(await raw.path());
  await browser.close();
  await server.close();
}
