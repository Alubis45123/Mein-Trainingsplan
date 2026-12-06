import assert from 'node:assert/strict';
import { mkdir, readFile } from 'node:fs/promises';
import { join } from 'node:path';
import { launchBrowser, project, serveProject } from '../tests/browser-tools.mjs';

// Synthetic local history is injected only into this disposable test context.
const history = [
  { d:'2026-11-02', w:76.8 }, { d:'2026-11-07', w:76.3 }, { d:'2026-11-10', w:76.5 },
  { d:'2026-11-18', w:75.9 }, { d:'2026-11-20', w:76.1 }, { d:'2026-11-29', w:75.7 }
];
const out = join(project,'docs','screenshots');
await mkdir(out,{recursive:true});
const server = await serveProject();
const browser = await launchBrowser();
try {
  for (const [label,viewport] of [['compact',{width:360,height:800}],['mobile',{width:390,height:844}],['large',{width:430,height:932}],['desktop',{width:1440,height:1120}]]) {
    const context = await browser.newContext({viewport,timezoneId:'Europe/Berlin',serviceWorkers:'block',
      deviceScaleFactor:1,hasTouch:label==='mobile'});
    const page = await context.newPage();
    await page.addInitScript(values=>{
      localStorage.setItem('gym-gewicht-v1',JSON.stringify(values));
    },history);
    await page.goto(server.url);
    for (const view of ['training','timer','dashboard','weight']) {
      await page.locator('.dock [data-route="'+view+'"]').click();
      await page.waitForSelector('#view[data-view="'+view+'"] > *');
      if (view==='training') {
        await page.locator('.world-day[data-day="3"]').click();
        await page.waitForSelector('.scanner-field[data-atlas="live"]');
      }
      if (view==='timer') await page.waitForSelector('.recovery-field[data-renderer="webgl2"]');
      if (view==='weight') {
        const input=page.locator('#weightInput');
        await input.fill('75,5');
        await input.blur();
      }
      await page.evaluate(()=>document.fonts.ready);
      // Let the scanner settle and allow the graphics module to compile its first frame.
      await page.waitForTimeout(view==='timer'?1600:850);
      assert.equal(await page.locator('.dock [aria-current]').getAttribute('data-route'),view);
      await page.screenshot({path:join(out,view+'-'+label+'.png'),animations:'allow'});
    }
    await context.close();
  }
  // Preserve the original README preview path with a contact sheet of actual viewports.
  const sheet = await browser.newPage({viewport:{width:1660,height:890}, deviceScaleFactor:1});
  const panels = [];
  for (const view of ['training','timer','dashboard','weight']) {
    const bytes = await readFile(join(out,view+'-mobile.png'));
    panels.push('<img alt="" src="data:image/png;base64,' + bytes.toString('base64') + '">');
  }
  await sheet.setContent('<style>*{box-sizing:border-box}body{background:#1b222c;margin:0;padding:23px;display:flex;justify-content:space-between}img{width:390px;height:844px;box-shadow:0 2px 9px #080a0e}</style>' + panels.join(''));
  await sheet.locator('img').last().evaluate(i=>i.decode());
  await sheet.screenshot({path:join(project,'app-vorschau.png')});
} finally { await browser.close(); await server.close(); }
