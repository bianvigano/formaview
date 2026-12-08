import { delimitedFormat, parseDelimited } from './csv-parser.js'
import { normalize } from './json-settings.js';

export async function showDelimitedDocument(fileSource, fileDelimiter) {
  const detected = fileDelimiter ?? await chrome.runtime.sendMessage({ message: 'delimited-format' });
  const initialDelimiter = detected ?? delimitedFormat(document.contentType, location.href)
  if (initialDelimiter === null || !document.body) return
  const themePreference = normalize((await chrome.storage.sync.get('jsonViewer')).jsonViewer).theme
  if (themePreference !== 'auto') document.documentElement.style.colorScheme = themePreference
  const source = fileSource ?? document.body.textContent
  const element = (tag, text) => {
    const node = document.createElement(tag)
    if (text !== undefined) node.textContent = text
    return node
  }
  const style = element('style', `
    :root { color-scheme: light dark; }
    body { margin: 0; background: light-dark(#fff, #0d1117); color: light-dark(#20242c, #e6edf3); font: 14px/1.5 system-ui, sans-serif; }
    .fv-csv-toolbar { display: flex; flex-wrap: wrap; gap: 12px; align-items: center; padding: 12px 18px; border-bottom: 1px solid light-dark(#d8dce5, #30363d); }
    .fv-csv-toolbar label { display: inline-flex; align-items: center; gap: 6px; }
    .fv-csv-toolbar select, .fv-csv-toolbar button { font: inherit; padding: 4px 10px; }
    .fv-csv-toolbar strong { margin-right: auto; }
    .fv-csv-status, .fv-csv-error { margin: 12px 18px; }
    .fv-csv-error { color: light-dark(#a51c26, #ff7b72); }
    .fv-csv-content { overflow: auto; margin: 18px; }
    .fv-csv-content table { border-collapse: collapse; font: inherit; }
    .fv-csv-content td, .fv-csv-content th { border: 1px solid light-dark(#d8dce5, #30363d); padding: 6px 12px; text-align: left; vertical-align: top; white-space: pre-wrap; overflow-wrap: anywhere; max-width: 60ch; }
    .fv-csv-content th { background: light-dark(#eef1f6, #161b22); }
    .fv-csv-content pre { margin: 0; white-space: pre-wrap; overflow-wrap: anywhere; font: 13px/1.5 ui-monospace, monospace; }
  `)
  const toolbar = element('nav')
  toolbar.className = 'fv-csv-toolbar'
  toolbar.setAttribute('aria-label', 'CSV viewer controls')
  toolbar.append(element('strong', 'FormaView · CSV/TSV'))
  const headerLabel = element('label', 'Header row')
  const header = element('input')
  header.type = 'checkbox'
  header.checked = true
  headerLabel.prepend(header)
  const delimiterLabel = element('label', 'Delimiter')
  const delimiter = element('select')
  delimiter.setAttribute('aria-label', 'Delimiter')
  for (const [value, text] of [[',', 'Comma'], ['\t', 'Tab'], [';', 'Semicolon']]) {
    const option = element('option', text)
    option.value = value
    delimiter.append(option)
  }
  delimiter.value = initialDelimiter
  delimiterLabel.append(delimiter)
  const toggle = element('button', 'Raw')
  toggle.type = 'button'
  toggle.setAttribute('aria-pressed', 'false')
  toolbar.append(headerLabel, delimiterLabel, toggle)
  const status = element('p')
  status.className = 'fv-csv-status'
  status.setAttribute('role', 'status')
  const error = element('p')
  error.className = 'fv-csv-error'
  error.setAttribute('role', 'alert')
  const content = element('main')
  content.className = 'fv-csv-content'
  const raw = element('pre', source)
  raw.setAttribute('aria-label', 'Original source')
  let rows = []
  let columns = 0
  let parseError = ''
  let rawMode = false
  let table = null

  function render() {
    const hasHeader = header.checked && rows.length > 0
    status.textContent = parseError ? 'Unable to format this document. Original source is shown below.' : `${rows.length - Number(hasHeader)} data rows · ${columns} columns`
    error.textContent = parseError
    error.hidden = !parseError
    toggle.textContent = rawMode ? 'Formatted' : 'Raw'
    toggle.setAttribute('aria-pressed', String(rawMode))
    if (rawMode || parseError) {
      content.replaceChildren(raw)
      return
    }
    if (!table) {
      table = element('table')
      table.setAttribute('aria-label', 'Delimited data')
      const tbody = element('tbody')
      for (let index = 0; index < rows.length; index++) {
        const isHeader = hasHeader && index === 0
        const tr = element('tr')
        for (let column = 0; column < columns; column++) {
          const cell = element(isHeader ? 'th' : 'td', rows[index][column] ?? '')
          if (isHeader) cell.scope = 'col'
          tr.append(cell)
        }
        if (isHeader) {
          const thead = element('thead')
          thead.append(tr)
          table.append(thead)
        } else {
          tbody.append(tr)
        }
      }
      table.append(tbody)
    }
    content.replaceChildren(table)
  }

  function parse() {
    table = null
    columns = 0
    parseError = ''
    try {
      rows = parseDelimited(source, delimiter.value)
      for (const row of rows) columns = Math.max(columns, row.length)
    } catch (failure) {
      rows = []
      parseError = `CSV/TSV error: ${failure.message}`
    }
    render()
  }
  delimiter.addEventListener('change', parse)
  header.addEventListener('change', () => {
    table = null
    render()
  })
  toggle.addEventListener('click', () => {
    rawMode = !rawMode
    render()
  })
  document.head.append(style)
  document.body.replaceChildren(toolbar, status, error, content)
  parse()
}

if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', () => showDelimitedDocument(), { once: true })
} else {
  showDelimitedDocument()
}
