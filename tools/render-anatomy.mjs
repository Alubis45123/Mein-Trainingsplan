import { writeFile } from 'node:fs/promises';
import { join } from 'node:path';
import { launchBrowser, project, serveProject } from '../tests/browser-tools.mjs';

const server=await serveProject({override:name=>name==='index.html'?'<canvas width="580" height="648"></canvas>':null});
const browser=await launchBrowser();
try {
  const page=await browser.newPage({viewport:{width:580,height:648},deviceScaleFactor:1});
  await page.goto(server.url);
  await page.evaluate(async ()=>{
    const {createAnatomyRenderer,anatomyPose}=await import('./src/graphics/anatomy-scene.js');
    const canvas=document.querySelector('canvas'), gl=canvas.getContext('webgl2',{alpha:true,antialias:true,preserveDrawingBuffer:true});
    const response=await fetch('./assets/anatomy/atlas/mesh.gz');
    const mesh=await new Response(response.body.pipeThrough(new DecompressionStream('gzip'))).arrayBuffer();
    const renderer=createAnatomyRenderer(gl,mesh);
    window.picture=(day,side,wide)=>{
      renderer.draw(canvas.width,canvas.height,anatomyPose(day,side,wide),day);
      return canvas.toDataURL('image/webp',.9).split(',')[1];
    };
  });
  for (const [day,wide] of [[0,false],[1,false],[2,false],[3,false],[4,false],[5,false],[0,true],[1,true],[3,true]]) for(const side of ['front','back']){
    const bytes=Buffer.from(await page.evaluate(([day,side,wide])=>window.picture(day,side,wide),[day,side,wide]),'base64');
    if(bytes.length<4000) throw new Error('Empty image for '+day+'/'+side);
    await writeFile(join(project,'assets','anatomy','atlas',day+'-'+side+(wide?'-wide':'')+'.webp'),bytes);
  }
} finally { await browser.close(); await server.close(); }
