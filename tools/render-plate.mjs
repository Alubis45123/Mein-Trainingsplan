// Rebuild the WebGL-free image from the app's own fragment program in Chromium.
import { writeFile } from 'node:fs/promises';
import { join } from 'node:path';
import { launchBrowser, project, serveProject } from '../tests/browser-tools.mjs';
const server = await serveProject({override:name=>name==='index.html' ?
  '<style>body{margin:0}#stage{width:900px;height:900px}canvas{width:100%;height:100%}</style><div id="stage"><canvas></canvas></div>' : null});
const browser = await launchBrowser();
try {
  const page = await browser.newPage({viewport:{width:900,height:900},deviceScaleFactor:1,reducedMotion:'no-preference'});
  await page.goto(server.url);
  await page.evaluate(async()=>{
    const {mountCosmos}=await import('./src/graphics/engine.js');
    window.scene=mountCosmos(document.querySelector('#stage'),()=>({duration:90,remaining:90,running:false}));
  });
  await page.waitForSelector('[data-renderer=webgl2]',{timeout:10000});
  const {url,thumbnail} = await page.evaluate(()=>{
    // Trigger a single synchronous draw before reading the default framebuffer.
    window.scene.update({duration:120,remaining:120,running:false});
    const source=document.querySelector('canvas');
    const small=document.createElement('canvas');
    small.width=small.height=244;
    small.getContext('2d').drawImage(source,0,0,244,244);
    return {url:source.toDataURL('image/webp',.97),thumbnail:small.toDataURL('image/webp',.84)};
  });
  if(!url.startsWith('data:image/webp;')) throw new Error('WebP encoding unavailable');
  const data = Buffer.from(url.split(',')[1],'base64');
  if(data.length<3000) throw new Error('Unexpected empty image');
  await writeFile(join(project,'assets/cosmos/plate.webp'),data);
  await writeFile(join(project,'src/graphics/poster-preview.js'),
    '// Generated alongside the full optical plate.\nexport default '+JSON.stringify(thumbnail)+';\n');
  console.log('Generated optical plate:',data.length,'bytes');
} finally {await browser.close(); await server.close();}
