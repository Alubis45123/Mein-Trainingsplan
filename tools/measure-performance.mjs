import { gzipSync } from 'node:zlib';
import { readFile,writeFile,mkdir } from 'node:fs/promises';
import { join } from 'node:path';
import { launchBrowser, project, serveProject } from '../tests/browser-tools.mjs';
const server = await serveProject();
const browser = await launchBrowser();
try {
  const page = await browser.newPage({viewport:{width:390,height:844},serviceWorkers:'block', deviceScaleFactor:1});
  await page.addInitScript(()=>{
    window.qaShift = 0;
    new PerformanceObserver(list=>{
      for (const entry of list.getEntries()) if(!entry.hadRecentInput) window.qaShift+=entry.value;
    }).observe({type:'layout-shift',buffered:true});
  });
  await page.goto(server.url);
  await page.waitForSelector('#view[data-view="training"] > *');
  await page.evaluate(()=>document.fonts.ready);
  await page.waitForTimeout(900);
  const resources = await page.evaluate(()=>performance.getEntriesByType('resource').map(e=>e.name));
  const scripts = [...new Set(resources.filter(url=>url.startsWith(server.url)&&url.endsWith('.js')).map(url=>url.slice(server.url.length)))];
  let jsBytes=0, jsGzipBytes=0;
  for (const file of scripts) {
    const data = await readFile(join(project,file)); jsBytes+=data.length; jsGzipBytes+=gzipSync(data,{level:9}).length;
  }
  const startup = await page.evaluate(()=>({navigationMs:performance.getEntriesByType('navigation')[0].loadEventEnd,
    firstContentfulPaintMs:performance.getEntriesByName('first-contentful-paint')[0]?.startTime??null,
    observedLayoutShift:window.qaShift}));
  await page.locator('.dock [data-route="timer"]').click();
  await page.waitForSelector('#view[data-view="timer"] > *');
  await page.waitForTimeout(800);
  const canvas = page.locator('#view canvas');
  const gpu = await canvas.count() ? await canvas.first().evaluate(canvas=>{
    const gl=canvas.getContext('webgl2') || canvas.getContext('webgl');
    if(!gl) return null;
    const debug=gl.getExtension('WEBGL_debug_renderer_info');
    return debug?gl.getParameter(debug.UNMASKED_RENDERER_WEBGL):gl.getParameter(gl.RENDERER);
  }):null;
  const transfer = await Promise.all([...new Set(resources.filter(url=>url.startsWith(server.url)).map(url=>url.slice(server.url.length)))].map(file=>readFile(join(project,file))));
  const initialResourceBytes = transfer.reduce((size, item)=>size+item.length,0);
  const report={initialResourceBytes,browser:browser.version(),viewport:'390 × 844, DPR 1',initialScripts:scripts,jsBytes,jsGzipBytes,
    ...startup,gpu,method:'Ein lokaler Chromium-Kaltstart, Loopback, Headless, Service Worker blockiert; gzip je JS-Ressource, Stufe 9.'};
  await mkdir(join(project,'.work'),{recursive:true});
  await writeFile(join(project,'.work','performance.json'),JSON.stringify(report,null,2));
  console.log(JSON.stringify(report,null,2));
} finally {await browser.close();await server.close();}
