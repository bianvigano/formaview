import assert from 'node:assert/strict';
import { createServer } from 'node:http';
import { mkdtemp, rm } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
import { chromium } from 'playwright';

const root = fileURLToPath(new URL('..', import.meta.url));
const json = '{"name":"Combined viewer","nested":{"ok":true},"large":9007199254740993}';
const markdown = '# Combined viewer\n\n**Markdown works**\n\n| A | B |\n| - | - |\n| 1 | 2 |\n\n```js\nconst ok = true;\n```\n\n<img src="invalid" onerror="document.body.dataset.pwned=1">\n<script>document.body.dataset.pwned=1</script>\n<a href="javascript:alert(1)">unsafe</a>';
const fixtures = {
  '/data.json': ['application/json', json],
  '/broken.json': ['application/json', '{"broken":}'],
  '/vendor.json': ['application/hal+json', json],
  '/json.md': ['application/json', json],
  '/readme.md': ['text/plain', markdown],
  '/mime.markdown': ['text/markdown', markdown],
  '/notes.txt': ['text/plain', '# Not a Markdown document'],
  '/page.md': ['text/html', '<h1>Original HTML</h1><pre>Do not replace</pre>'],
  '/table.csv': ['text/csv', 'name,note,empty\r\nAlpha,"line 1\nline 2",\r\nBeta,"<script>alert(1)</script>",tail'],
  '/table.tsv': ['text/tab-separated-values', 'name\tvalue\nAlpha\t42'],
  '/semicolon.csv': ['text/plain', 'name;value\nAlpha;42'],
  '/bad.csv': ['text/csv', 'name,value\n"unterminated,42'],
  '/html.csv': ['text/html', '<h1>Original CSV-named HTML</h1>'],
  '/json.csv': ['application/json', json],
  '/flow.mmd': ['text/plain', 'flowchart LR\n  Alpha --> Beta\n  Beta --> Gamma'],
  '/diagram.mermaid': ['text/plain', 'sequenceDiagram\n  Alice->>Bob: Halo'],
  '/broken.mmd': ['text/plain', 'flowchart LR\n  Alpha -->\n'],
  '/diagram.md': ['text/plain', '# Diagram\n\n```mermaid\nflowchart LR\n  Alpha --> Beta\n```\n'],
  '/data.ndjson': ['application/x-ndjson', '{"name":"Alpha","large":9007199254740993}\n{"nested":{"ok":true}}\n[1,2,3]\n"scalar"\n'],
  '/broken.ndjson': ['text/plain', '{"ok":1}\n{broken\n\n{"ok":2}\n'],
  '/lines.jsonl': ['text/plain', '1\n2\n'],
};
const server = createServer((request, response) => {
  const pathname = new URL(request.url, 'http://localhost').pathname;
  if (pathname === '/download.mmd') {
    response.writeHead(200, { 'Content-Type': 'application/octet-stream; charset=utf-8', 'Content-Disposition': 'attachment; filename="flow.mmd"' });
    return response.end(fixtures['/flow.mmd'][1]);
  }
  if (pathname === '/download.ndjson') {
    response.writeHead(200, { 'Content-Type': 'application/octet-stream; charset=utf-8', 'Content-Disposition': 'attachment; filename="data.ndjson"' });
    return response.end(fixtures['/data.ndjson'][1]);
  }
  const fixture = fixtures[pathname];
  response.writeHead(fixture ? 200 : 404, { 'Content-Type': (fixture?.[0] ?? 'text/plain') + '; charset=utf-8' });
  response.end(fixture?.[1] ?? 'Not found');
});
await new Promise(resolve => server.listen(0, '127.0.0.1', resolve));
const origin = `http://127.0.0.1:${server.address().port}`;
const profile = await mkdtemp(root + '.test-profile-');
let context;
try {
  const extension = root + 'dist';
  context = await chromium.launchPersistentContext(profile, {
    channel: 'chromium', headless: true, timeout: 15000,
    ignoreDefaultArgs: ['--disable-extensions'],
    args: ['--disable-gpu', `--disable-extensions-except=${extension}`, `--load-extension=${extension}`],
  });
  context.setDefaultTimeout(8000);
  context.setDefaultNavigationTimeout(10000);
  console.log('Browser launched with unpacked extension');
  const worker = context.serviceWorkers()[0] ?? await context.waitForEvent('serviceworker', { timeout: 10000 });
  const id = new URL(worker.url()).host;
  const errors = [];
  worker.on('console', message => { if (message.type() === 'error') errors.push(message.text()); });
  const page = await context.newPage();
  const visit = path => page.goto(origin + path);
  await context.grantPermissions(['clipboard-read', 'clipboard-write'], { origin });
  await visit('/data.json');
  await page.locator('#json .collapser').first().waitFor();
  assert.match(await page.locator('#json').innerText(), /9007199254740993/);
  await page.getByRole('button', { name: 'Collapse all', exact: true }).click();
  assert.ok(await page.locator('.collapsible.collapsed').count());
  await page.getByRole('button', { name: 'Expand all', exact: true }).click();
  assert.equal(await page.locator('.collapsible.collapsed').count(), 0);
  await page.getByRole('button', { name: 'Raw', exact: true }).click();
  assert.equal(await page.locator('body > pre').innerText(), json);
  await page.getByRole('button', { name: 'Formatted', exact: true }).click();
  await page.getByRole('button', { name: 'Copy JSON', exact: true }).click();
  await page.getByRole('status').filter({ hasText: 'JSON copied.' }).waitFor();
  assert.equal(await page.evaluate(() => navigator.clipboard.readText()), json);
  await page.locator('#json .prop').filter({ hasText: 'large' }).click();
  await page.getByRole('button', { name: 'Copy value', exact: true }).click();
  await page.getByRole('status').filter({ hasText: 'Value copied.' }).waitFor();
  assert.equal(await page.evaluate(() => navigator.clipboard.readText()), '9007199254740993');
  await page.getByRole('button', { name: 'Copy path', exact: true }).click();
  await page.getByRole('status').filter({ hasText: 'Path copied.' }).waitFor();
  assert.equal(await page.evaluate(() => navigator.clipboard.readText()), '$["large"]');
  await page.getByRole('button', { name: 'Collapse all', exact: true }).click();
  const collapsedBeforeSearch = await page.locator('.collapsible.collapsed').count();
  await page.getByRole('searchbox', { name: 'Search JSON' }).fill('true');
  await page.locator('#json mark[data-current]').waitFor();
  assert.equal(await page.locator('#json mark[data-current]').textContent(), 'true');
  assert.equal(await page.locator('#json mark[data-current]').evaluate(node => !!node.closest('.collapsible.collapsed')), false);
  await page.getByRole('searchbox', { name: 'Search JSON' }).press('Escape');
  assert.equal(await page.locator('#json mark').count(), 0);
  assert.equal(await page.locator('.collapsible.collapsed').count(), collapsedBeforeSearch);
  await page.getByRole('searchbox', { name: 'Search JSON' }).fill('n');
  await page.locator('#json mark[data-current]').waitFor();
  await page.getByRole('button', { name: 'Next match' }).click();
  await page.getByRole('button', { name: 'Previous match' }).click();
  await page.getByRole('searchbox', { name: 'Search JSON' }).fill('<missing>');
  await page.getByRole('status').filter({ hasText: 'No matches' }).waitFor();
  await page.getByRole('searchbox', { name: 'Search JSON' }).press('Escape');
  console.log('PASS JSON original/value/path clipboard precision, search highlights, next/previous, no matches and collapsed-state restoration');
  assert.equal(await page.locator('#json').isVisible(), true);
  console.log('PASS JSON rendering, precision, collapse/expand and raw toggle');
  await visit('/broken.json');
  await page.locator('#error').waitFor();
  assert.match(await page.locator('#json').innerText(), /broken/);
  console.log('PASS invalid JSON preserves source and displays error');
  await visit('/vendor.json');
  await page.locator('#json').waitFor();
  console.log('PASS application/hal+json');
  await visit('/readme.md');
  assert.equal(await page.locator('#_html').count(), 0);
  console.log('PASS Markdown remote origin disabled by default');

  const options = await context.newPage();
  await options.goto(`chrome-extension://${id}/options/index.html`);
  await options.getByRole('heading', { name: 'General', exact: true }).waitFor();
  assert.equal(await options.evaluate(() => chrome.runtime.getManifest().name), 'FormaView');
  assert.equal(await options.title(), 'FormaView Settings');
  await options.getByRole('link', { name: 'Site Access', exact: true }).click();
  const input = options.getByPlaceholder('Copy/paste URL address here');
  await input.fill(origin);
  await options.getByRole('button', { name: 'Add', exact: true }).click();
  await options.getByText(origin, { exact: true }).waitFor();
  console.log('PASS add Markdown origin through actual settings UI');
  await options.close();
  for (const path of ['/readme.md', '/mime.markdown']) {
    await visit(path);
    await page.locator('#_html h1').waitFor({ timeout: 10000 });
    assert.equal(await page.locator('#_html h1').innerText(), 'Combined viewer');
    assert.equal(await page.locator('#_html table tbody tr').count(), 1);
    assert.equal(await page.locator('#_html code.language-js').count(), 1);
    assert.equal(await page.locator('#_html [onerror], #_html script, #_html a[href^="javascript:"]').count(), 0);
    assert.equal(await page.locator('body').getAttribute('data-pwned'), null);
  }
  console.log('PASS Markdown, tables, fenced code and HTML sanitization');
  await page.screenshot({ path: root + 'dist/markdown-smoke.png', fullPage: true });
  await visit('/readme.md');
  assert.equal(await page.locator('code.mermaid svg').count(), 0);
  await visit('/diagram.md');
  await page.locator('code.mermaid svg').waitFor({ timeout: 15000 });
  assert.match(await page.locator('code.mermaid svg').textContent(), /Alpha/);
  assert.match(await page.locator('code.mermaid svg').textContent(), /Beta/);
  console.log('PASS Mermaid fence in Markdown renders without the Markdown Mermaid setting');

  // Use the real popup controls; a new tab is active, so reload the document to observe persisted settings.
  const popup = await context.newPage();
  await popup.goto(`chrome-extension://${id}/popup/index.html`);
  const theme = popup.locator('select').first();
  await theme.selectOption({ label: 'github-dark' });
  await popup.getByRole('button', { name: 'Markdown', exact: true }).click();
  await popup.getByRole('button', { name: 'Html', exact: true }).waitFor();
  await popup.close();
  await visit('/readme.md');
  await page.locator('#_markdown').waitFor();
  assert.match(await page.locator('body').getAttribute('class'), /_theme-github-dark/);
  assert.match(await page.locator('#_markdown').innerText(), /# Combined viewer/);
  console.log('PASS popup theme and raw Markdown settings persisted');

  for (const path of ['/notes.txt', '/page.md']) {
    await visit(path);
    assert.equal(await page.locator('#_html, #_markdown, #json').count(), 0);
    assert.equal(await page.locator('.fv-flowchart-toolbar').count(), 0);
  }
  await visit('/json.md');
  await page.locator('#json').waitFor();
  assert.equal(await page.locator('#_html, #_markdown').count(), 0);
  console.log('PASS ordinary text/HTML untouched; JSON wins over .md path');
  const settingsOpened = context.waitForEvent('page', { timeout: 5000 });
  await page.getByRole('button', { name: 'Settings', exact: true }).click();
  const settings = await settingsOpened;
  await settings.waitForLoadState();
  assert.match(settings.url(), /options\/index.html/);
  await settings.getByRole('heading', { name: 'JSON Settings', exact: true }).waitFor();
  await settings.locator('#json-theme').selectOption('dark');
  await settings.getByLabel('Font size (px)').fill('20');
  await settings.getByLabel('Collapse objects and arrays on open').check();
  await settings.getByLabel('Show quotes around all property names').check();
  await settings.getByRole('button', { name: 'Save JSON settings', exact: true }).click();
  await settings.getByRole('status').getByText('JSON settings saved. Reload JSON documents to apply.', { exact: true }).waitFor();
  await settings.reload();
  await settings.getByRole('heading', { name: 'JSON Settings', exact: true }).waitFor();
  await settings.waitForFunction(() => document.querySelector('[name="fontSize"]').value === '20');
  assert.equal(await settings.locator('#json-theme').inputValue(), 'dark');
  await settings.waitForFunction(() => document.querySelector('#general-theme')?.value === 'dark');
  await settings.waitForFunction(() => getComputedStyle(document.body).filter === 'none');
  assert.equal(await settings.locator('.fv-panel h1').first().evaluate(node => getComputedStyle(node).color), 'rgb(230, 237, 243)');
  await settings.waitForFunction(() => [...document.querySelectorAll('.fv-markdown select')].find(el => [...el.options].some(option => option.text === 'github-dark'))?.value === 'github-dark');
  assert.equal(await settings.getByLabel('Collapse objects and arrays on open').isChecked(), true);
  assert.equal(await settings.getByLabel('Show quotes around all property names').isChecked(), true);
  await settings.screenshot({ path: root + 'dist/json-settings-smoke.png', fullPage: true });
  await visit('/data.json');
  await page.waitForFunction(() => getComputedStyle(document.body).backgroundColor === 'rgb(13, 17, 23)');
  assert.equal(await page.locator('#json').evaluate(node => getComputedStyle(node).fontSize), '20px');
  assert.ok(await page.locator('.collapsible.collapsed').count());
  assert.equal(await page.locator('.prop .q').first().evaluate(node => getComputedStyle(node).color), 'rgb(230, 237, 243)');
  await page.screenshot({ path: root + 'dist/json-dark-smoke.png', fullPage: true });
  await settings.locator('#json-theme').selectOption('light');
  await settings.getByRole('button', { name: 'Save JSON settings', exact: true }).click();
  await settings.getByRole('status').getByText('JSON settings saved. Reload JSON documents to apply.', { exact: true }).waitFor();
  await settings.waitForFunction(() => [...document.querySelectorAll('.fv-markdown select')].find(el => [...el.options].some(option => option.text === 'github-dark'))?.value === 'github');
  await page.emulateMedia({ colorScheme: 'dark' });
  await visit('/data.json');
  await page.waitForFunction(() => document.querySelector('link[rel="stylesheet"]')?.href.endsWith('json-light.css'));
  await page.waitForFunction(() => document.querySelector('.num') && getComputedStyle(document.querySelector('.num')).color === 'rgb(0, 0, 255)');
  assert.equal(await page.locator('.num').first().evaluate(node => getComputedStyle(node).color), 'rgb(0, 0, 255)');
  await settings.getByRole('button', { name: 'Reset JSON settings', exact: true }).click();
  await settings.waitForFunction(() => document.querySelector('[name="fontSize"]').value === '14');
  await visit('/data.json');
  await page.waitForFunction(() => document.querySelector('#json')?.style.fontSize === '14px');
  assert.equal(await page.locator('.collapsible.collapsed').count(), 0);
  assert.equal(await page.locator('.prop .q').first().evaluate(node => getComputedStyle(node).color), 'rgba(0, 0, 0, 0)');
  assert.equal(await page.locator('.num').first().evaluate(node => getComputedStyle(node).color), 'rgb(121, 192, 255)');
  await settings.getByRole('link', { name: 'Markdown', exact: true }).click();
  await settings.getByRole('heading', { name: 'Theme', exact: true }).waitFor();
  await settings.getByRole('link', { name: 'JSON', exact: true }).click();
  await settings.getByRole('heading', { name: 'JSON Settings', exact: true }).waitFor();
  assert.equal(await settings.evaluate(async () => (await chrome.storage.sync.get('theme')).theme), 'github');
  const jsonPopup = await context.newPage();
  await jsonPopup.goto(`chrome-extension://${id}/popup/index.html`);
  const jsonOptionsOpened = context.waitForEvent('page');
  await jsonPopup.getByRole('link', { name: 'JSON Settings', exact: true }).click();
  await (await jsonOptionsOpened).getByRole('heading', { name: 'JSON Settings', exact: true }).waitFor();
  console.log('PASS JSON settings persistence, dark/light/system themes, font, collapse, quotes, reset and popup entry; Markdown preferences retained');
  await visit('/table.csv');
  const csvTable = page.getByRole('table', { name: 'Delimited data' });
  await csvTable.waitFor();
  assert.equal(await csvTable.locator('tbody tr').count(), 2);
  assert.equal(await csvTable.locator('tbody tr').first().locator('td').nth(1).textContent(), 'line 1\nline 2');
  assert.equal(await csvTable.locator('tbody tr').first().locator('td').nth(2).textContent(), '');
  assert.equal(await csvTable.locator('script').count(), 0);
  await page.getByLabel('Header row', { exact: true }).uncheck();
  assert.equal(await csvTable.locator('tbody tr').count(), 3);
  await page.getByRole('button', { name: 'Raw', exact: true }).click();
  assert.equal(await page.getByLabel('Original source', { exact: true }).textContent(), fixtures['/table.csv'][1].replaceAll('\r\n', '\n'));
  await page.getByRole('button', { name: 'Formatted', exact: true }).click();
  await page.screenshot({ path: root + 'dist/csv-smoke.png', fullPage: true });
  await visit('/table.tsv');
  await csvTable.waitFor();
  assert.equal(await csvTable.locator('tbody td').last().textContent(), '42');
  await visit('/semicolon.csv');
  await page.getByLabel('Delimiter', { exact: true }).selectOption(';');
  assert.equal(await csvTable.locator('tbody td').last().textContent(), '42');
  await visit('/bad.csv');
  await page.getByRole('alert').filter({ hasText: 'CSV/TSV error:' }).waitFor();
  assert.equal(await page.getByLabel('Original source', { exact: true }).textContent(), fixtures['/bad.csv'][1]);
  await visit('/html.csv');
  assert.equal(await page.getByRole('heading', { name: 'Original CSV-named HTML' }).count(), 1);
  assert.equal(await page.getByRole('table').count(), 0);
  await visit('/json.csv');
  await page.locator('#json').waitFor();
  assert.equal(await page.getByRole('table').count(), 0);
  console.log('PASS CSV/TSV tables, quoted newlines, empty cells, header/delimiter/raw controls, malformed source and MIME isolation');
  console.log('PASS JSON Settings opens integrated options');
  await visit('/flow.mmd');
  await page.locator('.fv-flowchart-diagram svg').waitFor({ timeout: 15000 });
  assert.match(await page.locator('.fv-flowchart-diagram svg').textContent(), /Alpha/);
  assert.match(await page.locator('.fv-flowchart-diagram svg').textContent(), /Gamma/);
  assert.equal(await page.locator('#_html, #_markdown, #json').count(), 0);
  await page.getByRole('button', { name: 'Raw', exact: true }).click();
  assert.equal(await page.getByLabel('Original source', { exact: true }).textContent(), fixtures['/flow.mmd'][1]);
  await page.getByRole('button', { name: 'Formatted', exact: true }).click();
  await page.screenshot({ path: root + 'dist/flowchart-smoke.png', fullPage: true });
  await visit('/diagram.mermaid');
  await page.locator('.fv-flowchart-diagram svg').waitFor({ timeout: 15000 });
  assert.match(await page.locator('.fv-flowchart-diagram svg').textContent(), /Alice/);
  await visit('/download.mmd');
  await page.locator('.fv-flowchart-diagram svg').waitFor({ timeout: 15000 });
  assert.match(await page.locator('.fv-flowchart-diagram svg').textContent(), /Alpha/);
  console.log('PASS flowchart .mmd/.mermaid rendering, raw toggle, sequence diagram and download-header normalization');
  await visit('/broken.mmd');
  await page.getByRole('alert').filter({ hasText: 'Mermaid error:' }).waitFor();
  assert.equal(await page.locator('.fv-flowchart-diagram svg').count(), 0);
  assert.match(await page.getByLabel('Original source', { exact: true }).textContent(), /Alpha/);
  console.log('PASS invalid flowchart shows error and preserves source');
  await visit('/data.ndjson');
  await page.waitForFunction(() => document.querySelectorAll('.fv-ndjson-record').length === 4, null, { timeout: 15000 });
  assert.equal(await page.locator('.fv-ndjson-status').innerText(), '4 records · 0 errors');
  assert.equal(await page.locator('#json').count(), 4);
  assert.match(await page.locator('.fv-ndjson-value').first().innerText(), /9007199254740993/);
  assert.equal(await page.locator('#_html, #_markdown').count(), 0);
  await page.locator('.fv-ndjson-value .collapser').first().click({ force: true });
  assert.equal(await page.locator('.fv-ndjson-value .collapsible.collapsed').count(), 1);
  await page.getByRole('button', { name: 'Raw', exact: true }).click();
  assert.equal(await page.getByLabel('Original source', { exact: true }).textContent(), fixtures['/data.ndjson'][1].replace(/\n$/, '\n'));
  await page.getByRole('button', { name: 'Formatted', exact: true }).click();
  await page.screenshot({ path: root + 'dist/ndjson-smoke.png', fullPage: true });
  console.log('PASS NDJSON records render, precision and collapse preserved, raw toggle');
  await visit('/broken.ndjson');
  await page.locator('.fv-ndjson-error').waitFor({ timeout: 15000 });
  assert.equal(await page.locator('.fv-ndjson-status').innerText(), '2 records · 1 error');
  assert.match(await page.locator('.fv-ndjson-error').innerText(), /Line 2 — invalid JSON/);
  assert.match(await page.locator('.fv-ndjson-error pre').innerText(), /^\{broken$/);
  assert.equal(await page.locator('.fv-ndjson-record').count(), 3);
  console.log('PASS NDJSON invalid line marked per-line without failing other records');
  await visit('/lines.jsonl');
  await page.waitForFunction(() => document.querySelectorAll('.fv-ndjson-record').length === 2, null, { timeout: 15000 });
  await visit('/download.ndjson');
  await page.waitForFunction(() => document.querySelectorAll('.fv-ndjson-record').length === 4, null, { timeout: 15000 });
  console.log('PASS NDJSON .jsonl and download-header normalization');
  await visit('/notes.txt');
  assert.equal(await page.locator('.fv-ndjson-toolbar').count(), 0);
  await settings.setViewportSize({ width: 390, height: 844 });
  await settings.getByRole('link', { name: 'General', exact: true }).click();
  await settings.getByRole('heading', { name: 'General', exact: true }).waitFor();
  assert.equal(await settings.evaluate(() => document.documentElement.scrollWidth <= innerWidth), true);
  await settings.screenshot({ path: root + 'dist/general-mobile-smoke.png', fullPage: true });
  await settings.getByRole('link', { name: 'JSON', exact: true }).click();
  await settings.getByRole('heading', { name: 'JSON Settings', exact: true }).waitFor();
  await settings.screenshot({ path: root + 'dist/json-settings-mobile-smoke.png', fullPage: true });
  await jsonPopup.setViewportSize({ width: 100, height: 700 });
  assert.equal(await jsonPopup.evaluate(() => document.body.getBoundingClientRect().width), 390);
  assert.equal(await jsonPopup.locator('#popup').evaluate(node => node.getBoundingClientRect().width), 390);
  await jsonPopup.setViewportSize({ width: 390, height: 700 });
  await jsonPopup.screenshot({ path: root + 'dist/popup-smoke.png', fullPage: true });
  assert.deepEqual(errors, []);
  console.log('PASS no service-worker console errors');
} finally {
  await context?.close();
  await new Promise(resolve => server.close(resolve));
  await rm(profile, { recursive: true, force: true });
}
