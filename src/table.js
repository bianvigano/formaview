import { showDelimitedDocument } from './csv.js';
import { normalize } from './json-settings.js';
void (async () => {
  const theme = normalize((await chrome.storage.sync.get('jsonViewer')).jsonViewer).theme;
  if (theme !== 'auto') document.documentElement.style.colorScheme = theme;
})();
document.querySelector('input').addEventListener('change', async event => {
  const file = event.target.files[0];
  if (!file) return;
  try {
    const source = await file.text();
    const delimiter = /\.tsv$/i.test(file.name) ? '\t' : ',';
    await showDelimitedDocument(source, delimiter);
  } catch (error) {
    document.querySelector('[role="alert"]').textContent = `Could not open file: ${error.message}`;
  }
});
