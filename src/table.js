import { showDelimitedDocument } from './csv.js';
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
