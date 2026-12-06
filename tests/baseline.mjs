// Run against the exact original HTML, independent of the working tree.
import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import { mkdir } from 'node:fs/promises';
import { join } from 'node:path';
import { launchBrowser, project, serveProject } from './browser-tools.mjs';

const commit = '85532fee4d3183f628577439adf072f626678290';
const server = await serveProject({override: name => ['index.html','icon.svg','sw.js','manifest.webmanifest'].includes(name)
  ? execFileSync('git', ['show', commit + ':' + name], {cwd:project}) : null});
const browser = await launchBrowser();
try {
  const page = await browser.newPage({viewport:{width:390,height:844},serviceWorkers:'block',timezoneId:'Europe/Berlin'});
  await page.goto(server.url);
  await page.locator('#days').waitFor();
  await mkdir(join(project,'.work'),{recursive:true});
  await page.screenshot({path:join(project,'.work','original.png')});
  assert.equal(await page.locator('#timerDisplay').textContent(),'01:30');
  await page.locator('[data-tab="weight"]').click();
  await page.locator('#weightInput').fill('76,25');
  await page.locator('#form button').click();
  const weights = await page.evaluate(() => JSON.parse(localStorage.getItem('gym-gewicht-v1')));
  assert.equal(weights.length,1);
  assert.equal(weights[0].w,76.3);
  assert.match(weights[0].d,/^\d{4}-\d{2}-\d{2}$/);
  await page.locator('[data-tab="timer"]').click();
  await page.locator('[data-sec="60"]').click();
  await page.locator('#timerStart').click();
  const timer = await page.evaluate(() => JSON.parse(localStorage.getItem('gym-timer-v1')));
  assert.equal(timer.running,true); assert.equal(timer.duration,60); assert.ok(timer.end>0);
  await page.locator('#appLanguage').selectOption('en');
  await page.waitForFunction(()=>document.documentElement.lang==='en');
  console.log('Original checkout verified: weight schema, rounding, 90 s default, deadline, language and screenshot.');
} finally { await browser.close(); await server.close(); }
