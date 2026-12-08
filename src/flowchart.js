import { normalize } from './json-settings.js';

export async function showFlowchartDocument(fileSource) {
  if (document.querySelector('.fv-flowchart-toolbar') || !document.body) return
  const rawSource = fileSource ?? document.querySelector('pre')?.innerText ?? ''
  const source = rawSource.charCodeAt(0) === 0xfeff ? rawSource.slice(1) : rawSource
  const themePreference = normalize((await chrome.storage.sync.get('jsonViewer')).jsonViewer).theme
  if (themePreference !== 'auto') document.documentElement.style.colorScheme = themePreference
  const element = (tag, text) => {
    const node = document.createElement(tag)
    if (text !== undefined) node.textContent = text
    return node
  }
  const style = element('style', `
    :root { color-scheme: light dark; }
    body { margin: 0; background: light-dark(#fff, #0d1117); color: light-dark(#20242c, #e6edf3); font: 14px/1.5 system-ui, sans-serif; }
    .fv-flowchart-toolbar { display: flex; flex-wrap: wrap; gap: 12px; align-items: center; padding: 12px 18px; border-bottom: 1px solid light-dark(#d8dce5, #30363d); }
    .fv-flowchart-toolbar button { font: inherit; padding: 4px 10px; }
    .fv-flowchart-toolbar strong { margin-right: auto; }
    .fv-flowchart-status, .fv-flowchart-error { margin: 12px 18px; }
    .fv-flowchart-error { color: light-dark(#a51c26, #ff7b72); }
    .fv-flowchart-content { overflow: auto; margin: 18px; }
    .fv-flowchart-diagram svg { display: block; max-width: 100%; height: auto; margin-inline: auto; }
    .fv-flowchart-content pre { margin: 0; white-space: pre-wrap; overflow-wrap: anywhere; font: 13px/1.5 ui-monospace, monospace; }
  `)
  const toolbar = element('nav')
  toolbar.className = 'fv-flowchart-toolbar'
  toolbar.setAttribute('aria-label', 'Flowchart viewer controls')
  toolbar.append(element('strong', 'FormaView · Flowchart'))
  const toggle = element('button', 'Raw')
  toggle.type = 'button'
  toggle.setAttribute('aria-pressed', 'false')
  toolbar.append(toggle)
  const status = element('p')
  status.className = 'fv-flowchart-status'
  status.setAttribute('role', 'status')
  const error = element('p')
  error.className = 'fv-flowchart-error'
  error.setAttribute('role', 'alert')
  const content = element('main')
  content.className = 'fv-flowchart-content'
  const diagram = element('div')
  diagram.className = 'fv-flowchart-diagram'
  diagram.setAttribute('aria-label', 'Rendered diagram')
  const raw = element('pre', source)
  raw.setAttribute('aria-label', 'Original source')
  let rawMode = false
  let renderError = ''
  function render() {
    status.textContent = renderError ? 'Unable to render this diagram. Original source is shown below.' : 'Rendered locally with Mermaid.'
    error.textContent = renderError
    error.hidden = !renderError
    toggle.textContent = rawMode ? 'Formatted' : 'Raw'
    toggle.setAttribute('aria-pressed', String(rawMode))
    content.replaceChildren(rawMode || renderError ? raw : diagram)
  }
  toggle.addEventListener('click', () => {
    rawMode = !rawMode
    render()
  })
  document.head.append(style)
  document.body.replaceChildren(toolbar, status, error, content)
  if (!fileSource) {
    const name = decodeURIComponent(location.pathname.split('/').pop() || '')
    if (name) document.title = `FormaView · ${name}`
  }
  try {
    if (!source.trim()) throw new Error('Empty diagram source')
    const theme = themePreference === 'dark' || (themePreference === 'auto' && globalThis.matchMedia('(prefers-color-scheme: dark)').matches) ? 'dark' : 'default'
    globalThis.mermaid.initialize({ startOnLoad: false, securityLevel: 'strict', suppressErrorRendering: true, theme, ...(theme === 'dark' ? { themeVariables: { background: '#0d1117', primaryColor: '#161b22', primaryBorderColor: '#30363d', primaryTextColor: '#e6edf3', secondaryColor: '#161b22', tertiaryColor: '#161b22', lineColor: '#58a6ff', textColor: '#e6edf3' } } : {}) })
    const { svg, bindFunctions } = await globalThis.mermaid.render('fv-flowchart-diagram', source)
    diagram.innerHTML = svg
    bindFunctions?.(diagram)
  } catch (failure) {
    renderError = `Mermaid error: ${String(failure?.message ?? failure).replace(/\s+/g, ' ').slice(0, 300)}`
  }
  render()
}

// ponytail: only injected by background for .mmd/.mermaid text documents; no content sniffing for .txt (collides with Markdown). Upgrade if users need extensionless diagrams.
if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', () => showFlowchartDocument(), { once: true })
} else {
  showFlowchartDocument()
}
