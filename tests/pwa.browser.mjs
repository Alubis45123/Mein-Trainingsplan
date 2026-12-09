import assert from 'node:assert/strict';
import test from 'node:test';
import { execFileSync } from 'node:child_process';
import { launchBrowser, launchInstallContext, project, serveProject } from './browser-tools.mjs';

test('Fresh root install exposes a valid manifest and a controlling worker', async t => {
  const server = await serveProject({prefix:'/'}); t.after(()=>server.close());
  const profile = await launchInstallContext(); t.after(()=>profile.close());
  const page = await profile.newPage();
  await page.goto(server.url);
  await page.waitForFunction(()=>!!navigator.serviceWorker.controller);
  const cdp = await page.context().newCDPSession(page);
  const manifest = await cdp.send('Page.getAppManifest');
  assert.deepEqual(manifest.errors.filter(error=>error.critical), []);
  const result = await cdp.send('Page.getInstallabilityErrors');
  assert.deepEqual(result.installabilityErrors, []);
});

test('Update der installierten Original-PWA, anschließend Kaltstart und Navigation offline', {timeout: 95000}, async t => {
  const oldNames = new Set(['index.html','icon.svg','sw.js','manifest.webmanifest']);
  let original = true;
  const server = await serveProject({override: name => original && oldNames.has(name)
    ? execFileSync('git',['show','85532fee4d3183f628577439adf072f626678290:' + name],{cwd:project}) : null});
  t.after(() => server.close());
  const browser = await launchBrowser();
  t.after(() => browser.close());
  const context = await browser.newContext({timezoneId:'Europe/Berlin'});
  const monitor = await context.newPage();
  await monitor.goto(new URL('/qa-observer',server.url).href);
  const oldPage = await context.newPage();
  await oldPage.goto(server.url);
  await oldPage.waitForFunction(()=>navigator.serviceWorker.controller);
  const oldTimer = {duration:120,remaining:41,end:0,running:false};
  const oldWeights = [{d:'2026-03-03',w:81.3},{d:'2026-03-12',w:80.6}];
  await oldPage.evaluate(async ({oldTimer,oldWeights})=>{
    localStorage.setItem('gym-language-v1','en');
    localStorage.setItem('gym-gewicht-v1',JSON.stringify(oldWeights));
    localStorage.setItem('gym-timer-v1',JSON.stringify(oldTimer));
    await (await caches.open('unrelated-application')).put('/sentinel',new Response('keep'));
  }, {oldTimer,oldWeights});
  original = false;
  await oldPage.evaluate(async()=>{ await (await navigator.serviceWorker.ready).update(); });
  // Keep a reference to this exact worker outside its scope. A registration
  // can still report the *previous* active worker while the update installs.
  await monitor.evaluate(async url => {
    const registration = await navigator.serviceWorker.getRegistration(url);
    const worker = registration.installing || registration.waiting;
    if (!worker) throw new Error('Expected an installing or waiting update');
    window.awaitUpgrade = state => new Promise((resolve, reject) => {
      const check = () => {
        if (worker.state !== state && worker.state !== 'redundant') return;
        worker.removeEventListener('statechange',check);
        if (worker.state === state) resolve();
        else reject(new Error('Update became redundant'));
      };
      worker.addEventListener('statechange',check);
      check();
    });
    await window.awaitUpgrade('installed');
  },server.url);
  // A controlled tab keeps its matching HTML/CSS/JS generation until it closes.
  assert.equal(await oldPage.locator('#appLanguage').count(),1);
  await oldPage.close();
  await monitor.evaluate(()=>window.awaitUpgrade('activated'));
  const installed = await monitor.evaluate(()=>caches.keys());
  assert.ok(installed.some(k=>k.startsWith('uebermensch:')));
  assert.ok(!installed.includes('mein-training-v3'));
  assert.equal(await monitor.evaluate(async()=>await (await (await caches.open('unrelated-application')).match('/sentinel')).text()),'keep');
  const app = await context.newPage();
  const faults = [];
  app.on('pageerror', e => faults.push(e.message));
  app.setDefaultTimeout(15000);
  app.on('console', message => { if (message.type()==='error') console.log(message.text()); });
  app.on('requestfailed', request => console.log(request.url(), request.failure()));
  await context.setOffline(true);
  const navigation = await app.goto(server.url);
  assert.ok(navigation.fromServiceWorker());
  const state = await app.evaluate(async()=>({
    caches:await Promise.all((await caches.keys()).map(async name=>{
      const cache=await caches.open(name);
      return [name,(await (await cache.match('./index.html'))?.text())?.slice(0,170)];
    })),
    title:document.title, route:document.querySelector('#view')?.dataset.view,
    controller:navigator.serviceWorker.controller?.scriptURL, text:document.body.innerText.slice(0,160)
  }));
  assert.equal(state.route,'training',JSON.stringify({state,faults}));
  assert.equal(await app.locator('html').getAttribute('lang'),'en');
  for (const screen of ['timer','dashboard','weight','training']) {
    await app.locator('.dock [data-route="'+screen+'"]').click();
    await app.waitForSelector('#view[data-view="'+screen+'"] > *');
    if (screen === 'timer') assert.equal(await app.locator('#timerDisplay').innerText(),'00:41');
    if (screen === 'training') await app.locator('.scanner-field[data-atlas=live]').waitFor();
  }
  await app.goto(server.url + 'index.html#dashboard');
  await app.waitForSelector('#view[data-view="dashboard"] > *');
  assert.deepEqual(await app.evaluate(()=>JSON.parse(localStorage.getItem('gym-gewicht-v1'))), oldWeights);
  assert.deepEqual(await app.evaluate(()=>JSON.parse(localStorage.getItem('gym-timer-v1'))), oldTimer);
  const inventory = await app.evaluate(async()=>{
    const manifest = await (await fetch('./manifest.webmanifest')).json();
    const cache = await caches.open((await caches.keys()).find(k=>k.startsWith('uebermensch:')));
    const keys = await cache.keys();
    const valid = await Promise.all(keys.map(async req => (await fetch(req)).ok));
    const icons = await Promise.all(manifest.icons.filter(i=>i.type==='image/png').map(async icon=>{
      const image = await createImageBitmap(await (await fetch(icon.src)).blob());
      return [icon.sizes,image.width,image.height];
    }));
    return {manifest,valid,urls:keys.map(k=>k.url),icons};
  });
  assert.equal(inventory.manifest.scope,'./');
  assert.equal(inventory.manifest.display,'standalone');
  assert.match(inventory.manifest.name,/ÜBERMENSCH/);
  assert.deepEqual(inventory.icons,[['192x192',192,192],['512x512',512,512]]);
  assert.ok(inventory.valid.every(Boolean));
  assert.ok(inventory.urls.every(url=>url.startsWith(server.url)));
  assert.ok(inventory.urls.some(url=>url.endsWith('manrope-latin.woff2')));
  assert.ok(inventory.urls.some(url=>url.endsWith('/atlas/mesh.gz')));
  assert.ok(inventory.urls.some(url=>url.endsWith('/atlas/3-back-wide.webp')));
  assert.ok(inventory.urls.some(url=>url.endsWith('/src/audio.js')));
  assert.ok(!inventory.urls.some(url=>url.endsWith('.mp3')));
  assert.ok(inventory.urls.some(url=>url.endsWith('veil.webp')));
  assert.deepEqual(faults,[]);
  console.log(inventory.urls.length + ' offline resources verified below ' + new URL(server.url).pathname);
});


test('Published portfolio upgrade retains all three records and synthesizes audio offline',{timeout:120000},async t=>{
  let old=true;
  // Read the published runtime in one binary-safe batch, including the old worker's assets.
  const names=execFileSync('git',['ls-tree','-r','--name-only','c60169d','--','src','assets','index.html','sw.js','manifest.webmanifest','icon.svg'],{cwd:project,encoding:'utf8'}).trim().split(/\r?\n/);
  const objects=execFileSync('git',['cat-file','--batch'],{cwd:project,maxBuffer:32*1024*1024,
    input:names.map(name=>'c60169d:'+name+'\n').join('')});
  let offset=0;
  const published=new Map();
  for(const name of names){
    const end=objects.indexOf(10,offset);
    const size=Number(objects.toString('utf8',offset,end).split(' ').at(-1));
    assert.ok(Number.isSafeInteger(size));
    published.set(name,objects.subarray(end+1,end+1+size));
    offset=end+size+2;
  }
  const server=await serveProject({override:name=>old?published.get(name):null});
  t.after(()=>server.close());
  const browser=await launchBrowser();t.after(()=>browser.close());
  const context=await browser.newContext();
  const monitor=await context.newPage();await monitor.goto(new URL('/qa-observer',server.url).href);
  const page=await context.newPage();await page.goto(server.url);
  await page.waitForFunction(()=>navigator.serviceWorker.controller!==null,null,{timeout:60000});
  const records={'gym-language-v1':'en','gym-gewicht-v1':'[{"d":"2026-04-10","w":78.2}]',
    'gym-timer-v1':'{"duration":90,"remaining":27,"end":0,"running":false}'};
  await page.evaluate(values=>Object.entries(values).forEach(([k,v])=>localStorage.setItem(k,v)),records);
  old=false;
  await page.evaluate(async()=>{await (await navigator.serviceWorker.ready).update();});
  await page.evaluate(async()=>{
    const registration=await navigator.serviceWorker.ready;
    const worker=registration.installing || registration.waiting;
    if(!worker)throw Error('Update missing');
    await new Promise((resolve,reject)=>{
      const check=()=>{
        if(worker.state==='installed')resolve();
        if(worker.state==='redundant')reject(Error('Update installation failed'));
      };
      worker.addEventListener('statechange',check);
      check();
    });
  });
  await monitor.evaluate(async url=>{
    const registration=await navigator.serviceWorker.getRegistration(url);
    window.incoming=registration.waiting||registration.installing;
    if(!window.incoming)throw Error('Expected the new portfolio worker to be waiting');
  },server.url);
  await page.close();
  await monitor.waitForFunction(()=>window.incoming.state==='activated');
  await context.setOffline(true);
  const upgraded=await context.newPage();
  await upgraded.addInitScript(()=>{
    // Tap the real output after mixing to catch disconnected or muted graphs.
    const connect=AudioNode.prototype.connect;
    AudioNode.prototype.connect=function(target,...args){
      if(target===this.context.destination){
        window.meter=this.context.createAnalyser();
        connect.call(this,window.meter);
      }
      return connect.call(this,target,...args);
    };
    const start=AudioBufferSourceNode.prototype.start;window.played=[];
    AudioBufferSourceNode.prototype.start=function(...args){
      if(this.loop){
        const samples=this.buffer.getChannelData(0);
        let peak=0,maxStep=0;
        for(let i=0;i<samples.length;i++){
          peak=Math.max(peak,Math.abs(samples[i]));
          if(i)maxStep=Math.max(maxStep,Math.abs(samples[i]-samples[i-1]));
        }
        window.played.push({peak,maxStep,seam:Math.abs(samples[0]-samples.at(-1))});
      }
      return start.apply(this,args);
    };
  });
  const response=await upgraded.goto(server.url+'#timer');
  assert.ok(response.fromServiceWorker());
  assert.ok((await response.text()).includes('id="open-settings"'),JSON.stringify(await upgraded.evaluate(()=>caches.keys())));
  assert.deepEqual(await upgraded.evaluate(keys=>Object.fromEntries(keys.map(k=>[k,localStorage.getItem(k)])),Object.keys(records)),records);
  assert.equal(await upgraded.locator('#timerDisplay').textContent(),'00:27');
  await upgraded.locator('#open-settings').click();
  await upgraded.locator('[name=sound]').check();
  await upgraded.waitForFunction(()=>window.played.length===2);
  await upgraded.waitForFunction(()=>{
    if(!window.meter)return false;
    const samples=new Float32Array(meter.fftSize);
    meter.getFloatTimeDomainData(samples);
    const peak=Math.max(...samples.map(Math.abs));
    return peak>.001 && peak<1;
  });
  await upgraded.locator('[data-preview=galaxy]').click();
  await upgraded.waitForFunction(()=>window.played.length===3);
  await upgraded.locator('[data-preview=space]').click();
  await upgraded.waitForFunction(()=>window.played.length===4);
  for(const {peak,maxStep,seam} of await upgraded.evaluate(()=>window.played)){
    assert.ok(peak>.01 && peak<.15,'Expected a non-silent loop with headroom');
    assert.ok(seam<=maxStep+1e-6,'Loop boundary exceeds the largest internal sample step');
  }
});
