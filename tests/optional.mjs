import assert from 'node:assert/strict';
import { mkdtemp, writeFile, rm } from 'node:fs/promises';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { chromium } from 'playwright';
const root = fileURLToPath(new URL('..', import.meta.url));
const temp = await mkdtemp(root + '.test-profile-');
let context;
try {
  context = await chromium.launchPersistentContext(temp + '/browser', {
    channel: 'chromium', headless: true, timeout: 15000,
    ignoreDefaultArgs: ['--disable-extensions'],
    args: ['--disable-gpu', `--disable-extensions-except=${root}dist`, `--load-extension=${root}dist`],
  });
  context.setDefaultTimeout(10000);
  const worker = context.serviceWorkers()[0] ?? await context.waitForEvent('serviceworker');
  const id = new URL(worker.url()).host;
  const controls = await context.newPage();
  await controls.goto(`chrome://extensions/?id=${id}`);
  const fileToggle = controls.locator('#allow-on-file-urls cr-toggle');
  await fileToggle.waitFor();
  if (await fileToggle.getAttribute('aria-pressed') !== 'true') await fileToggle.click();
  assert.equal(await fileToggle.getAttribute('aria-pressed'), 'true');
  console.log('PASS enabled file URL permission through Chrome extensions UI');
  const page = await context.newPage();
  await writeFile(temp + '/local.json', '{"large":9007199254740993,"local":true}');
  await page.goto(pathToFileURL(temp + '/local.json').href);
  await page.locator('#json').waitFor();
  assert.match(await page.locator('#json').innerText(), /9007199254740993/);
  for (const [extension, text] of [['csv', 'name,value\nLocal,42'], ['tsv', 'name\tvalue\nLocal\t42']]) {
    await writeFile(temp + '/local.' + extension, text);
    await page.goto(`chrome-extension://${id}/table.html`);
    await page.getByLabel('Open CSV/TSV file').setInputFiles(temp + '/local.' + extension);
    await page.getByRole('table', { name: 'Delimited data' }).waitFor();
    assert.equal(await page.locator('tbody td').last().textContent(), '42');
  }
  console.log('PASS local CSV and TSV render');
  const document = '# Local document\n\n```mermaid\nflowchart LR\n  Alpha --> Beta\n```\n\nInline $x^2$ and display:\n\n$$\\frac{1}{2}$$\n';
  await writeFile(temp + '/local.md', document);
  await page.goto(pathToFileURL(temp + '/local.md').href);
  await page.locator('#_html h1').waitFor();
  assert.equal(await page.locator('#_html h1').innerText(), 'Local document');
  console.log('PASS local JSON and Markdown render');
  await page.locator('code.mermaid svg').waitFor({ timeout: 15000 });
  assert.match(await page.locator('code.mermaid svg').textContent(), /Alpha/);
  console.log('PASS Mermaid fence in local Markdown renders before the Markdown Mermaid setting is enabled');
  await writeFile(temp + '/local.mmd', 'flowchart TD\n  Start --> End\n');
  await page.goto(pathToFileURL(temp + '/local.mmd').href);
  await page.locator('.fv-flowchart-diagram svg').waitFor({ timeout: 15000 });
  assert.match(await page.locator('.fv-flowchart-diagram svg').textContent(), /Start/);
  assert.match(await page.locator('.fv-flowchart-diagram svg').textContent(), /End/);
  console.log('PASS local flowchart file renders as diagram without Markdown Mermaid setting');
  await writeFile(temp + '/local.ndjson', '{"local":true}\n{"n":9007199254740993}\n');
  await page.goto(pathToFileURL(temp + '/local.ndjson').href);
  await page.waitForFunction(() => document.querySelectorAll('.fv-ndjson-record').length === 2, null, { timeout: 15000 });
  assert.match(await page.locator('.fv-ndjson-value').nth(1).innerText(), /9007199254740993/);
  console.log('PASS local NDJSON file renders records with precision preserved');
  await controls.goto(`chrome-extension://${id}/popup/index.html`);
  await controls.getByRole('link', { name: 'content', exact: true }).click();
  for (const name of ['mermaid', 'mathjax', 'autoreload']) {
    await controls.locator(`input[name="${name}"]`).check();
  }
  await controls.close();
  await page.goto('about:blank');
  await page.goto(pathToFileURL(temp + '/local.md').href);
  await page.locator('code.mermaid svg').waitFor();
  assert.match(await page.locator('code.mermaid svg').textContent(), /Alpha/);
  assert.match(await page.locator('code.mermaid svg').textContent(), /Beta/);
  console.log('PASS Mermaid flowchart generates SVG with both nodes');
  await page.locator('mjx-container').first().waitFor();
  assert.equal(await page.locator('mjx-container').count(), 2);
  assert.equal(await page.locator('mjx-merror').count(), 0);
  console.log('PASS MathJax inline and display formulas typeset without math errors');
  await page.screenshot({ path: root + 'dist/optional-smoke.png', fullPage: true });
  // Wait for the first poll to establish a baseline before changing the file.
  await new Promise(resolve => setTimeout(resolve, 1200));
  await writeFile(temp + '/local.md', document.replace('Local document', 'Updated automatically'));
  await page.getByRole('heading', { name: 'Updated automatically', exact: true }).waitFor();
  console.log('PASS local-file autoreload updates heading without navigation');
} finally {
  await context?.close();
  await rm(temp, { recursive: true, force: true });
}
