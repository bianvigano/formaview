import { normalize } from './json-settings.js';
import { scanJSON, jsonPath, findMatches } from './json-tools.js';

(() => {
if (!/^application\/([\w!#$&.\-^+]+\+)?json(?:;|$)/.test(document.contentType) &&
    !(location.protocol === 'file:' && location.pathname.endsWith('.json'))) return;
// JSONView replaces the document asynchronously; preserve the original bytes first.
const source = document.querySelector('pre')?.textContent ?? document.body.textContent;
const observer = new MutationObserver(async () => {
  if (!document.querySelector('#json')) return;
  observer.disconnect();
  const toolbar = document.createElement('nav');
  toolbar.setAttribute('aria-label', 'JSON viewer');
  toolbar.style.cssText = 'display:flex;flex-wrap:wrap;align-items:center;gap:8px;padding:8px;border-bottom:1px solid GrayText;margin-bottom:12px';
  const button = (label, action) => {
    const control = document.createElement('button');
    control.type = 'button';
    control.textContent = label;
    control.addEventListener('click', action);
    toolbar.append(control);
    return control;
  };
  const raw = document.createElement('pre');
  raw.textContent = source;
  raw.hidden = true;
  const json = document.querySelector('#json');
  const toggle = button('Raw', () => {
    raw.hidden = !raw.hidden;
    json.hidden = !raw.hidden;
    toggle.textContent = raw.hidden ? 'Raw' : 'Formatted';
  });
  for (const [label, collapsed] of [['Collapse all', true], ['Expand all', false]]) {
    button(label, () => document.querySelectorAll('.collapser, .collapsible').forEach((element) => element.classList.toggle('collapsed', collapsed)));
  }
  button('Settings', () => chrome.runtime.sendMessage({ message: 'viewer-options' }));
  const status = document.createElement('output');
  status.setAttribute('role', 'status');
  status.setAttribute('aria-live', 'polite');
  const copy = async (text, label) => {
    try {
      await navigator.clipboard.writeText(text);
      status.textContent = `${label} copied.`;
    } catch {
      status.textContent = `Could not copy ${label.toLowerCase()}. Check clipboard access.`;
    }
  };
  button('Copy JSON', () => copy(source, 'JSON'));
  let selected;
  const copyValue = button('Copy value', () => copy(source.slice(selected.node.start, selected.node.end), 'Value'));
  const copyPath = button('Copy path', () => copy(jsonPath(selected.parts), 'Path'));
  copyValue.disabled = copyPath.disabled = true;
  const selection = document.createElement('output');
  selection.setAttribute('aria-label', 'Selected JSON path');
  const entries = new WeakMap();
  const select = (element, entry) => {
    json.removeAttribute('data-json-selected');
    json.querySelector('[data-json-selected]')?.removeAttribute('data-json-selected');
    element.setAttribute('data-json-selected', '');
    selected = entry;
    copyValue.disabled = copyPath.disabled = false;
    selection.textContent = jsonPath(entry.parts);
  };
  const bind = (element, node, parts) => {
    entries.set(element, { node, parts });
    const list = element.querySelector(':scope > ul');
    if (!list || !node.children) return;
    Array.from(list.children).forEach((row, index) => {
      const property = row.querySelector(':scope > .prop');
      const key = node.children instanceof Map ? JSON.parse(property.textContent) : index;
      const child = node.children instanceof Map ? node.children.get(key) : node.children[index];
      bind(row, child, [...parts, key]);
      const control = property ?? row;
      control.tabIndex = 0;
      control.setAttribute('aria-label', `Select ${jsonPath([...parts, key])}`);
      control.addEventListener('keydown', event => {
        if (event.target === control && (event.key === 'Enter' || event.key === ' ')) {
          event.preventDefault();
          event.stopPropagation();
          select(row, entries.get(row));
        }
      });
    });
  };
  try {
    const root = scanJSON(source);
    bind(json, root, []);
    select(json, entries.get(json));
    json.addEventListener('click', event => {
      const row = event.target.closest('li') ?? json;
      if (entries.has(row)) select(row, entries.get(row));
    });
  } catch {
    // Invalid JSON still supports copying its original source, not guessed values.
  }
  const search = document.createElement('input');
  search.type = 'search';
  search.placeholder = 'Search JSON';
  search.setAttribute('aria-label', 'Search JSON');
  toolbar.append(selection, search);
  let marks = [];
  let current = -1;
  let collapseState;
  const result = document.createElement('output');
  result.setAttribute('role', 'status');
  result.setAttribute('aria-live', 'polite');
  const navigate = direction => {
    if (!marks.length) return;
    marks[current]?.removeAttribute('data-current');
    current = (current + direction + marks.length) % marks.length;
    const match = marks[current];
    match.setAttribute('data-current', '');
    for (let ancestor = match.parentElement; ancestor && ancestor !== json; ancestor = ancestor.parentElement) {
      if (ancestor.matches('.collapsible')) {
        ancestor.classList.remove('collapsed');
        Array.from(ancestor.parentElement.children).find(element => element.matches('.collapser'))?.classList.remove('collapsed');
      }
    }
    raw.hidden = true;
    json.hidden = false;
    toggle.textContent = 'Raw';
    match.scrollIntoView({ block: 'center' });
    result.textContent = `${current + 1} of ${marks.length}`;
  };
  const previous = button('Previous match', () => navigate(-1));
  const next = button('Next match', () => navigate(1));
  previous.disabled = next.disabled = true;
  search.addEventListener('input', () => {
    for (const mark of marks) mark.replaceWith(document.createTextNode(mark.textContent));
    json.normalize();
    marks = [];
    current = -1;
    if (collapseState) for (const [element, collapsed] of collapseState) element.classList.toggle('collapsed', collapsed);
    if (!search.value) {
      collapseState = undefined;
      result.textContent = '';
      previous.disabled = next.disabled = true;
      return;
    }
    collapseState ??= Array.from(json.querySelectorAll('.collapser, .collapsible'), element => [element, element.classList.contains('collapsed')]);
    const walker = document.createTreeWalker(json, NodeFilter.SHOW_TEXT, {
      acceptNode: node => node.parentElement.closest('.prop, .string, .num, .bool, .null, a') && !node.parentElement.closest('.q') ? NodeFilter.FILTER_ACCEPT : NodeFilter.FILTER_REJECT,
    });
    const nodes = [];
    while (walker.nextNode()) nodes.push(walker.currentNode);
    for (const node of nodes) {
      const matches = findMatches(node.data, search.value);
      if (!matches.length) continue;
      const fragment = document.createDocumentFragment();
      let end = 0;
      for (const [start, stop] of matches) {
        fragment.append(document.createTextNode(node.data.slice(end, start)));
        const mark = document.createElement('mark');
        mark.textContent = node.data.slice(start, stop);
        fragment.append(mark);
        marks.push(mark);
        end = stop;
      }
      fragment.append(document.createTextNode(node.data.slice(end)));
      node.replaceWith(fragment);
    }
    previous.disabled = next.disabled = !marks.length;
    result.textContent = 'No matches';
    if (marks.length) navigate(1);
  });
  search.addEventListener('keydown', event => {
    if (event.key === 'Enter') {
      event.preventDefault();
      navigate(event.shiftKey ? -1 : 1);
    } else if (event.key === 'Escape') {
      search.value = '';
      search.dispatchEvent(new Event('input'));
    }
  });
  const toolStyle = document.createElement('style');
  toolStyle.textContent = '#json [data-json-selected] > .prop { outline: 1px solid currentColor } #json mark { background: #ffdf70; color: #171717 } #json mark[data-current] { background: #ff9f43; outline: 2px solid currentColor }';
  document.head.append(toolStyle);
  toolbar.append(result, status);
  document.body.prepend(toolbar, raw);
  const stored = await chrome.storage.sync.get('jsonViewer');
  const settings = normalize(stored.jsonViewer);
  json.style.fontSize = raw.style.fontSize = `${settings.fontSize}px`;
  if (settings.collapsed) document.querySelectorAll('.collapser, .collapsible').forEach(element => element.classList.add('collapsed'));
  if (settings.quotes) {
    const style = document.createElement('style');
    style.textContent = '#json .prop .q { display:inline; width:auto; color:inherit; font-weight:normal }';
    document.head.append(style);
  }
  if (settings.theme !== 'auto') {
    document.querySelector('link[rel="stylesheet"]').href = chrome.runtime.getURL(`json-${settings.theme}.css`);
    document.documentElement.style.colorScheme = settings.theme;
  }
  const darkResolved = settings.theme === 'dark' || (settings.theme === 'auto' && matchMedia('(prefers-color-scheme: dark)').matches);
  if (darkResolved) {
    const style = document.createElement('style');
    style.textContent = 'body{background-color:#0d1117;color:#e6edf3}a{color:#58a6ff}a:visited{color:#bc8cff}.bool,.num{color:#79c0ff}.null,.callback{color:#ff7b72}.string{color:#a5d6ff}.collapser{color:#8b949e}#error{border-bottom-color:#30363d;background-color:#161b22}.errormessage{color:#ff7b72}.errorline{background-color:#2a1215}';
    document.head.append(style);
  }
});
observer.observe(document.documentElement, { childList: true, subtree: true });
})();
