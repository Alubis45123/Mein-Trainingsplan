import {mkdir,writeFile,readFile} from 'node:fs/promises';
import {join} from 'node:path';
import {launchBrowser,serveProject,project} from '../tests/browser-tools.mjs';
const out=join(project,'docs','living'),temp=join(project,'.work','living');
await Promise.all([mkdir(out,{recursive:true}),mkdir(temp,{recursive:true})]);
const server=await serveProject(),browser=await launchBrowser();
const context=await browser.newContext({viewport:{width:390,height:844},deviceScaleFactor:1,hasTouch:true,isMobile:true,serviceWorkers:'block',recordVideo:{dir:temp,size:{width:390,height:844}}});
const page=await context.newPage(),video=page.video(),errors=[];
page.on('pageerror',e=>{errors.push(e.message);console.error(e.message);});
const tap=selector=>page.locator(selector).tap();
const wait=ms=>page.waitForTimeout(ms);
const route=name=>tap('.dock [data-route='+name+']');
const shot=async name=>{await wait(750);await page.screenshot({path:join(out,name+'.png')});};
const marks={};
async function mark(name){marks[name]=await page.evaluate(()=>performance.now()/1000);}
try{
  await page.addInitScript(()=>{
    localStorage.setItem('gym-gewicht-v1',JSON.stringify([{d:'2026-11-02',w:76.8},{d:'2026-11-07',w:76.3},{d:'2026-11-10',w:76.5},{d:'2026-11-18',w:75.9},{d:'2026-11-20',w:76.1},{d:'2026-11-29',w:75.7}]));
    const now=Date.now;window.advance=0;Date.now=()=>now()+window.advance;
    const connect=AudioNode.prototype.connect;
    AudioNode.prototype.connect=function(destination,...args){
      if(destination===this.context.destination && !window.recorder){
        const output=this.context.createMediaStreamDestination();
        connect.call(this,output);
        const chunks=[];
        window.recorder=new MediaRecorder(output.stream,{mimeType:'audio/webm;codecs=opus'});
        recorder.ondataavailable=e=>chunks.push(e.data);
        window.recorded=new Promise(resolve=>recorder.onstop=async()=>{
          const reader=new FileReader();reader.onload=()=>resolve(reader.result.split(',')[1]);
          reader.readAsDataURL(new Blob(chunks));
        });
        window.audioAt=performance.now()/1000;recorder.start();
      }
      return connect.call(this,destination,...args);
    };
    // Exercise the granted browser permission path with synthetic orientation samples.
    Object.defineProperty(DeviceOrientationEvent,'requestPermission',{value:async()=>'granted',configurable:true});
    window.tilt=(beta,gamma)=>window.dispatchEvent(new DeviceOrientationEvent('deviceorientation',{beta,gamma,alpha:0}));
  });
  await page.goto(server.url);
  await page.locator('.scanner-field[data-atlas=live]').waitFor();
  await tap('#open-settings');
  await tap('[name=sound]');await tap('[name=space]');await tap('[name=gyro]');
  await page.evaluate(()=>tilt(10,0));await page.getByText('Neigung aktiv',{exact:true}).waitFor();await shot('settings');
  await tap('#dismiss');await mark('other');
  await tap('[data-day="3"]');await shot('training');
  await page.evaluate(()=>tilt(19,22));await wait(800);
  await tap('[data-anatomy=back]');await wait(900);
  await tap('[data-day="2"]');await wait(900);
  await route('dashboard');await shot('dashboard');
  await page.evaluate(()=>tilt(-5,-22));await wait(1100);
  await page.locator('#galaxy').tap({position:{x:230,y:110}});await wait(950);
  await page.locator('.ms-chart').tap({position:{x:89,y:78}});await wait(800);
  await route('weight');await shot('weight');
  await page.locator('#weightInput').fill('75,5');await wait(550);await tap('.ms-save');
  await page.getByText('Gewicht gespeichert.',{exact:true}).waitFor();await wait(1000);
  await mark('otherEnd');await route('timer');
  await page.locator('.recovery-field[data-renderer=webgl2]').waitFor();await shot('timer');
  await mark('hole');await wait(1900);
  await page.evaluate(()=>tilt(20,15));await page.locator('.recovery-optics').tap({position:{x:281,y:142}});
  await wait(1300);await tap('[data-sec="60"]');await tap('#timerStart');await wait(1500);
  await tap('#timerPause');await wait(1600);await tap('#timerStart');await wait(700);
  await page.evaluate(()=>{window.advance=JSON.parse(localStorage.getItem('gym-timer-v1')).end-Date.now()-3400;});
  await page.getByText('Pause beendet',{exact:true}).waitFor();await wait(1600);
  await mark('end');
  marks.audioAt=await page.evaluate(()=>audioAt);
  const audio=await page.evaluate(()=>{recorder.stop();return recorded;});
  await writeFile(join(temp,'mix.webm'),Buffer.from(audio,'base64'));
  await writeFile(join(temp,'marks.json'),JSON.stringify(marks));
  console.log(marks,errors);
  if(errors.length)throw Error(errors.join(', '));
  await context.close();await video.saveAs(join(temp,'video.webm'));
  const sheet=await browser.newPage({viewport:{width:1610,height:864}});
  const images=await Promise.all(['training','dashboard','timer','weight'].map(async name=>'<img src="data:image/png;base64,'+(await readFile(join(out,name+'.png'))).toString('base64')+'">'));
  await sheet.setContent('<style>body{background:#070a16;margin:10px;display:flex;gap:10px}</style>'+images.join(''));
  await sheet.evaluate(()=>Promise.all([...document.images].map(i=>i.decode())));
  await sheet.screenshot({path:join(out,'views.png')});
}finally{await context.close();await browser.close();await server.close();}
