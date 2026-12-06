import { writeFile, mkdir } from 'node:fs/promises';
import { join } from 'node:path';
import { launchBrowser, project } from '../tests/browser-tools.mjs';
import { outline, shared, front, back } from './legacy-relief-contours.mjs';

const browser = await launchBrowser();
const out = join(project,'.work','atlas');
await mkdir(out,{recursive:true});
try {
  const page = await browser.newPage();
  for (const [view,muscles] of Object.entries({front,back})) {
    const images = await page.evaluate(({outline,muscles})=>{
      const canvas = document.createElement('canvas');
      const scale = 4;
      canvas.width = 166*scale;
      canvas.height = 408*scale;
      const ctx = canvas.getContext('2d');
      function draw(shapes) {
        ctx.resetTransform(); ctx.clearRect(0,0,canvas.width,canvas.height);
        ctx.scale(scale,scale);ctx.translate(83,3);
        shapes.forEach(({path,fill})=>{
          ctx.fillStyle = fill;
          ctx.fill(new Path2D(path));
          ctx.save();ctx.scale(-1,1);ctx.fill(new Path2D(path));ctx.restore();
        });
        return canvas.toDataURL('image/png').split(',')[1];
      }
      return [
        draw([{path:outline,fill:'white'}]),
        draw(muscles.map(([,path,angle],i)=>({path,fill:'rgb('+ (i+1)*5 +','+(angle+100)+',0)'})))
      ];
    },{outline,muscles:[...shared,...muscles]});
    for (const [i,image] of images.entries()) await writeFile(join(out,view+i+'.png'),Buffer.from(image,'base64'));
  }
} finally { await browser.close(); }
