import { normalize } from './json-settings.js';

const LIMIT = 5000

export async function showNdjsonDocument() {
  if (document.querySelector('.fv-ndjson-toolbar') || !document.body) return
  const rawSource = document.querySelector('pre')?.innerText ?? ''
  const source = rawSource.charCodeAt(0) === 0xfeff ? rawSource.slice(1) : rawSource
  const themePreference = normalize((await chrome.storage.sync.get('jsonViewer')).jsonViewer).theme
  if (themePreference !== 'auto') document.documentElement.style.colorScheme = themePreference
  const darkResolved = themePreference === 'dark' || (themePreference === 'auto' && matchMedia('(prefers-color-scheme: dark)').matches)
  const element = (tag, text) => {
    const node = document.createElement(tag)
    if (text !== undefined) node.textContent = text
    return node
  }
  const themeLink = element('link')
  themeLink.rel = 'stylesheet'
  themeLink.href = chrome.runtime.getURL(darkResolved ? 'json-dark.css' : 'json-light.css')
  const style = element('style', `
    :root { color-scheme: light dark; }
    body { margin: 0; background: light-dark(#fff, #0d1117); color: light-dark(#20242c, #e6edf3); font: 14px/1.5 system-ui, sans-serif; }
    .fv-ndjson-toolbar { display: flex; flex-wrap: wrap; gap: 12px; align-items: center; padding: 12px 18px; border-bottom: 1px solid light-dark(#d8dce5, #30363d); }
    .fv-ndjson-toolbar button { font: inherit; padding: 4px 10px; }
    .fv-ndjson-toolbar strong { margin-right: auto; }
    .fv-ndjson-status { margin: 12px 18px; }
    .fv-ndjson-record { display: flex; gap: 12px; padding: 6px 18px; border-bottom: 1px solid light-dark(#e3e8f2, #21262d); }
    .fv-ndjson-line { min-width: 4ch; text-align: right; color: light-dark(#526078, #8b949e); font: 12px/1.8 ui-monospace, monospace; user-select: none; }
    .fv-ndjson-value { flex: 1; min-width: 0; }
    .fv-ndjson-value > #json { padding-top: 0; padding-bottom: 0; }
    .fv-ndjson-error { min-width: 0; }
    .fv-ndjson-error p { margin: 0 0 4px; color: light-dark(#a51c26, #ff7b72); }
    .fv-ndjson-error pre { margin: 0; white-space: pre-wrap; overflow-wrap: anywhere; font: 13px/1.5 ui-monospace, monospace; }
    .fv-ndjson-content > pre { margin: 18px; white-space: pre-wrap; overflow-wrap: anywhere; font: 13px/1.5 ui-monospace, monospace; }
  `)
  const toolbar = element('nav')
  toolbar.className = 'fv-ndjson-toolbar'
  toolbar.setAttribute('aria-label', 'NDJSON viewer controls')
  toolbar.append(element('strong', 'FormaView · NDJSON'))
  const toggle = element('button', 'Raw')
  toggle.type = 'button'
  toggle.setAttribute('aria-pressed', 'false')
  toolbar.append(toggle)
  const status = element('p')
  status.className = 'fv-ndjson-status'
  status.setAttribute('role', 'status')
  const content = element('main')
  content.className = 'fv-ndjson-content'
  const records = element('div')
  const raw = element('pre', source)
  raw.setAttribute('aria-label', 'Original source')
  let rawMode = false
  function render() {
    toggle.textContent = rawMode ? 'Formatted' : 'Raw'
    toggle.setAttribute('aria-pressed', String(rawMode))
    content.replaceChildren(rawMode ? raw : records)
  }
  toggle.addEventListener('click', () => {
    rawMode = !rawMode
    render()
  })
  document.head.append(themeLink, style)
  if (darkResolved) document.head.append(element('style',
    'body{background-color:#0d1117;color:#e6edf3}a{color:#58a6ff}a:visited{color:#bc8cff}.bool,.num{color:#79c0ff}.null,.callback{color:#ff7b72}.string{color:#a5d6ff}.collapser{color:#8b949e}#error{border-bottom-color:#30363d;background-color:#161b22}.errormessage{color:#ff7b72}.errorline{background-color:#2a1215}'))
  document.body.replaceChildren(toolbar, status, content)
  const name = decodeURIComponent(location.pathname.split('/').pop() || '')
  if (name) document.title = `FormaView · ${name}`
  let ok = 0
  let bad = 0
  let total = 0
  source.split(/\r\n|\r|\n/).forEach((line, index) => {
    if (!line.trim()) return
    total++
    const row = element('div')
    row.className = 'fv-ndjson-record'
    row.append(element('span', String(index + 1)))
    row.firstChild.className = 'fv-ndjson-line'
    try {
      const value = element('div')
      value.className = 'fv-ndjson-value'
      value.append(globalThis.__fvFormatJSON(line))
      row.append(value)
      ok++
    } catch (failure) {
      bad++
      const error = element('div')
      error.className = 'fv-ndjson-error'
      error.append(element('p', `Line ${index + 1} — invalid JSON: ${String(failure?.message ?? failure).replace(/\s+/g, ' ').slice(0, 300)}`))
      error.append(element('pre', line))
      row.append(error)
    }
    if (total <= LIMIT) records.append(row)
  })
  status.textContent = `${ok} record${ok === 1 ? '' : 's'} · ${bad} error${bad === 1 ? '' : 's'}`
    + (total > LIMIT ? ` · showing first ${LIMIT} of ${total} lines` : '')
  render()
}

// ponytail: only injected by background for .ndjson/.jsonl text documents (DNR normalizes downloads to text/plain);
// no MIME sniffing for extensionless JSON Lines (collides with JSON documents). Upgrade if users need extensionless NDJSON.
if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', () => showNdjsonDocument(), { once: true })
} else {
  showNdjsonDocument()
}
