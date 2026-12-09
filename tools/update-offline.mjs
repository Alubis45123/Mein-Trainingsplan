import { readdir, readFile, writeFile } from 'node:fs/promises';
import { createHash } from 'node:crypto';
import { fileURLToPath } from 'node:url';
import { join } from 'node:path';
const root = fileURLToPath(new URL('../', import.meta.url));
const archived = new Set([
  'assets/anatomy/relief-front.webp','assets/anatomy/relief-back.webp',
  'assets/fonts/um-instrument.ttf','assets/fonts/Michroma.woff2','assets/fonts/SpaceGrotesk.woff2','src/measurements/limb.webp'
]);

async function inventory(dir) {
  const entries = await readdir(join(root,dir),{withFileTypes:true});
  const files = [];
  for (const entry of entries) {
    const path = dir + '/' + entry.name;
    if (path === 'assets/audio') continue; // Private recordings never belong in the public cache.
    if (entry.isDirectory()) files.push(...await inventory(path));
    else if (/\.(?:js|mjs|css|svg|png|jpe?g|webp|avif|woff2?|ttf|json|glsl|vert|frag|gz)$/i.test(path) && !archived.has(path)) files.push(path);
  }
  return files;
}
const worker = await readFile(join(root,'sw.js'),'utf8');
const block = /\/\/ BEGIN PRECACHE[\s\S]*?\/\/ END PRECACHE/;
if (!block.test(worker)) throw new Error('Missing precache markers');
const files = ['index.html','manifest.webmanifest','icon.svg',...await inventory('src'),...await inventory('assets')].sort();
const digest = createHash('sha256').update(worker.replace(block, '').replaceAll('\r\n','\n'));
for (const path of files) {
  let data = await readFile(join(root,path));
  if (/\.(?:html|css|js|mjs|svg|webmanifest|json|glsl|vert|frag)$/i.test(path)) data = data.toString('utf8').replaceAll('\r\n','\n');
  digest.update(path).update('\0').update(data).update('\0');
}
const revision = digest.digest('hex').slice(0,16);
const manifest = '// BEGIN PRECACHE\nconst VERSION = ' + JSON.stringify(revision) + ';\nconst FILES = ' +
  JSON.stringify(files.map(file=>'./' + file),null,2) + ';\n// END PRECACHE';
const expected = worker.replace(block,manifest);
if (process.argv.includes('--check')) {
  if (expected.replaceAll('\r\n','\n') !== worker.replaceAll('\r\n','\n')) throw new Error('Precache out of date');
} else await writeFile(join(root,'sw.js'),expected);
console.log(files.length + ' offline assets · ' + revision);
