import { build } from 'esbuild';
import { createHash } from 'node:crypto';
import { cp, mkdir, readFile, rm, writeFile } from 'node:fs/promises';
import { execFileSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import { icons } from './icons.mjs';

process.chdir(fileURLToPath(new URL('..', import.meta.url)));
const archive = 'vendor/markdown-viewer-v5.3.zip';
const expected = 'dd44263640b7dd83314dd1bbc50b3e150a53424bacc3f29b1df7cbda43ecc593';
if (createHash('sha256').update(await readFile(archive)).digest('hex') !== expected) {
  throw new Error('Markdown Viewer archive checksum mismatch');
}
await rm('dist', { recursive: true, force: true });
await mkdir('dist');
// Reuse the official, checksum-pinned dependency bundles instead of rebuilding 30+ packages.
execFileSync('unzip', ['-q', archive, '-d', 'dist/.upstream']);
const markdown = 'vendor/markdown-viewer';
for (const folder of ['vendor', 'themes']) {
  await cp(`dist/.upstream/markdown-viewer/${folder}`, `dist/${folder}`, { recursive: true });
}
await rm('dist/.upstream', { recursive: true });
for (const folder of ['background', 'content', 'options', 'popup', 'icons']) {
  await cp(`${markdown}/${folder}`, `dist/${folder}`, { recursive: true });
}
await icons();
for (const variant of ['default', 'dark', 'light']) {
  for (const size of [16, 19, 38, 48, 128]) await cp(`dist/icons/formaview/${size}.png`, `dist/icons/${variant}/${size}x${size}.png`);
}
const json = 'vendor/jsonview/src';
await cp(`${json}/_locales`, 'dist/_locales', { recursive: true });
await cp(`${json}/viewer.css`, 'dist/viewer.css');
for (const theme of ['light', 'dark']) {
  const css = await readFile(`${json}/viewer.css`, 'utf8');
  await writeFile(`dist/json-${theme}.css`, css.replace('@media (prefers-color-scheme: dark)', `@media ${theme === 'dark' ? 'all' : 'not all'}`));
}
await cp('src/background.js', 'dist/background.js');
await cp('src/inject.js', 'dist/background/inject.js');
await build({
  entryPoints: { 'json-content': `${json}/content.ts`, 'json-background': `${json}/background-chrome.ts`, 'json-toolbar': 'src/json-toolbar.js', 'options-json': 'src/options-json.js', csv: 'src/csv.js', flowchart: 'src/flowchart.js', ndjson: 'src/ndjson.js', 'ndjson-format': 'src/ndjson-format.js', table: 'src/table.js', sanitize: 'src/sanitize.js' },
  outdir: 'dist', bundle: true, format: 'iife', target: 'chrome120',
});
for (const page of ['options', 'popup']) {
  const path = `dist/${page}/index.html`;
  const html = await readFile(path, 'utf8');
  const pageHtml = page === 'options' ? html.replace('<script src="/options/index.js" type="text/javascript" charset="utf-8"></script>', '') : html;
  await writeFile(path, pageHtml.replaceAll('<title>Markdown Viewer</title>', '<title>FormaView</title>').replace('</html>', '<link rel="stylesheet" href="/settings.css">\n<script src="/options-json.js"></script>\n</html>'));
}
await cp('src/settings.css', 'dist/settings.css');
await cp('src/csv-rules.json', 'dist/csv-rules.json');
await cp('src/table.html', 'dist/table.html');
const manifest = JSON.parse(await readFile(`${markdown}/manifest.chrome.json`, 'utf8'));
Object.assign(manifest, {
  name: 'FormaView', version: '0.5.0',
  description: 'Read JSON, JSON Lines, Markdown, CSV, TSV and Mermaid flowcharts in your browser. Structured views, search, copy and local rendering.',
  background: { service_worker: 'background.js' },
  default_locale: 'en',
  content_scripts: [{ matches: ['<all_urls>'], js: ['json-content.js', 'json-toolbar.js', 'csv.js'], run_at: 'document_end' }],
  permissions: ['storage', 'scripting', 'webRequest', 'declarativeNetRequestWithHostAccess'],
  host_permissions: ['<all_urls>'],
  minimum_chrome_version: '128',
  declarative_net_request: { rule_resources: [{ id: 'csv', enabled: true, path: 'csv-rules.json' }] },
});
delete manifest.homepage_url;
delete manifest.optional_permissions;
delete manifest.optional_host_permissions;
manifest.action.default_title = 'FormaView · Settings';
manifest.web_accessible_resources[0].resources.push('viewer.css', 'json-light.css', 'json-dark.css');
await writeFile('dist/manifest.json', JSON.stringify(manifest, null, 2) + '\n');
await mkdir('dist/licenses');
await cp('vendor/jsonview/license.txt', 'dist/licenses/JSONView-MIT.txt');
await cp(`${markdown}/LICENSE`, 'dist/licenses/Markdown-Viewer-MIT.txt');
await cp('node_modules/dompurify/LICENSE', 'dist/licenses/DOMPurify-LICENSE');
await cp('THIRD_PARTY.md', 'dist/licenses/THIRD_PARTY.md');
console.log('Built dist/ — load this directory as one unpacked extension.');
