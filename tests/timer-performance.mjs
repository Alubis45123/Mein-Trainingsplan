// Measure WebGL submissions, including real adaptation. This does not measure
// display presentation or physical GPU completion.
import { launchBrowser, project, serveProject } from './browser-tools.mjs';
import { mkdir, writeFile } from 'node:fs/promises';
import { join } from 'node:path';
const server=await serveProject();
const browser=await launchBrowser();
try {
  const page=await browser.newPage({viewport:{width:390,height:844},deviceScaleFactor:1,serviceWorkers:'block'});
  await page.addInitScript(()=>{
    window.frames=[];
    const draw=WebGL2RenderingContext.prototype.drawArrays;
    WebGL2RenderingContext.prototype.drawArrays=function(...args) {
      window.frames.push([performance.now(),this.canvas.parentElement.dataset.quality]);
      return draw.apply(this,args);
    };
  });
  await page.goto(server.url+'#timer');
  await page.waitForSelector('[data-renderer=webgl2]');
  const gpu=await page.locator('.recovery-field canvas').evaluate(canvas=>{
    const gl=canvas.getContext('webgl2');
    const debug=gl.getExtension('WEBGL_debug_renderer_info');
    return gl.getParameter(debug?debug.UNMASKED_RENDERER_WEBGL:gl.RENDERER);
  });
  await mkdir(join(project,'.work'),{recursive:true});
  await page.screenshot({path:join(project,'.work','timer-inspection.png')});
  await page.locator('#timerStart').click();
  await page.waitForTimeout(4500);
  const start=await page.evaluate(()=>performance.now());
  await page.waitForTimeout(8000);
  const samples=await page.evaluate(start=>({duration:performance.now()-start,frames:window.frames.filter(([t])=>t>=start)}),start);
  const gaps=samples.frames.slice(1).map(([t],i)=>t-samples.frames[i][0]).sort((a,b)=>a-b);
  const summary={browser:browser.version(),gpu,viewport:'390 × 844, DPR 1',warmupMs:4500,durationMs:Math.round(samples.duration),
    drawCalls:samples.frames.length,quality:[...new Set(samples.frames.map(([,q])=>q))],
    drawsPerSecond:+(samples.frames.length*1000/samples.duration).toFixed(2),
    medianGapMs:+gaps[Math.floor(gaps.length*.5)].toFixed(2),p95GapMs:+gaps[Math.floor(gaps.length*.95)].toFixed(2)};
  await writeFile(join(project,'.work','timer-performance.json'),JSON.stringify(summary,null,2));
  console.log(summary);
} finally {await browser.close();await server.close();}
