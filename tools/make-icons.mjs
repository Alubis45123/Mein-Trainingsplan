import { launchBrowser, project } from '../tests/browser-tools.mjs';
import { readFile } from 'node:fs/promises';
import { join } from 'node:path';
const svg = await readFile(join(project,'icon.svg'),'utf8');
const browser = await launchBrowser();
try {
  for (const [size,name] of [[180,'apple-touch'],[192,'icon-192'],[512,'icon-512']]) {
    const page = await browser.newPage({viewport:{width:size,height:size},deviceScaleFactor:1});
    await page.setContent('<style>*{margin:0}svg{display:block;width:100vw;height:100vh}</style>' + svg);
    await page.screenshot({path:join(project,'assets/branding',name+'.png')});
    await page.close();
  }
} finally { await browser.close(); }
