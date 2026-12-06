import { mkdir, readdir } from 'node:fs/promises';
import { execFileSync } from 'node:child_process';
import { join } from 'node:path';
import { project } from '../tests/browser-tools.mjs';

const work=join(project,'.work');
const snapshot=(await readdir(work)).find(name=>name.startsWith('pre-2.1-'));
if(!snapshot) throw new Error('The saved 2.0 checkout is required.');
const movie=join(work,snapshot,'docs','screenshots','motion-390.webm');
const dest=join(work,'v20-frames');
await mkdir(dest,{recursive:true});
for(const time of ['5.76','6.40','6.44','13.32','13.36','13.40','13.44','21.72']) {
  execFileSync(process.env.REFINEMENT_FFMPEG || 'ffmpeg',
    ['-hide_banner','-loglevel','error','-y','-ss',time,'-c:v','libvpx-vp9','-i',movie,
      '-frames:v','1','-c:v','png',join(dest,'v2-'+time+'.png')]);
}
