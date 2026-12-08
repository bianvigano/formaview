import { defaults, normalize } from './json-settings.js';

const popup = document.body.classList.contains('is-popup');
document.title = popup ? 'FormaView' : 'FormaView Settings';

if (popup) {
  const { m, popup: markdown } = window;
  m.mount(document.body, {
    view: () => [
      m('header.fv-popup-header', [m('h1', 'FormaView'), m('p', 'Markdown quick controls')]),
      markdown.render(),
      m('nav.fv-popup-links', { 'aria-label': 'FormaView settings' }, [
        m('a', { href: chrome.runtime.getURL('/options/index.html#json'), target: '_blank', rel: 'noopener' }, 'JSON Settings'),
        m('a', { href: chrome.runtime.getURL('/options/index.html'), target: '_blank', rel: 'noopener' }, 'Settings'),
        m('a', { href: chrome.runtime.getURL('/table.html'), target: '_blank', rel: 'noopener' }, 'Open CSV/TSV'),
      ]),
    ],
  });
} else {
  document.body.classList.add('fv-settings');
  const brand = document.querySelector('.navbar-brand');
  brand.textContent = 'FormaView';
  brand.href = '#general';
  const nav = document.querySelector('.nav');
  nav.setAttribute('aria-label', 'Settings sections');
  nav.innerHTML = ['General', 'JSON', 'Markdown', 'Site Access'].map(name =>
    `<li class="nav-item"><a href="#${name.toLowerCase().replace(' ', '-')}" class="nav-link">${name}</a></li>`
  ).join('');

  const main = document.querySelector('main');
  const general = document.createElement('section');
  general.className = 'fv-panel';
  general.innerHTML = `
    <h1>General</h1>
    <p class="fv-intro">FormaView brings readable JSON, Markdown, and tabular documents to your browser.</p>
    <div class="fv-field fv-theme-field"><label for="general-theme">Theme</label><select id="general-theme"><option value="auto">System</option><option value="light">Light</option><option value="dark">Dark</option></select><p>One appearance for JSON, CSV/TSV, flowcharts, the popup, and this page.</p><p role="status" aria-live="polite"></p></div>
    <div class="fv-cards">
      <a href="#json"><h2>JSON</h2><p>Choose a theme, font size, and how objects open.</p></a>
      <a href="#markdown"><h2>Markdown</h2><p>Adjust themes, compiler options, and content features.</p></a>
      <a href="#site-access"><h2>Site Access</h2><p>Choose the origins where Markdown rendering is enabled.</p></a>
      <a href="/table.html" target="_blank" rel="noopener"><h2>CSV/TSV</h2><p>Open a local table file without uploading it.</p></a>
    </div>
    <div class="fv-note"><h2>Your preferences stay yours</h2><p>JSON and Markdown preferences are saved separately. Changes to JSON settings apply when you reload a JSON document.</p><p>Site Access controls Markdown rendering, not Chrome’s host permissions. Manage browser permissions from the extension’s details page.</p></div>`;
  const panel = document.createElement('section');
  panel.className = 'fv-panel fv-json';
  panel.innerHTML = `
    <h1>JSON Settings</h1>
    <p>Saved separately from Markdown. Reload JSON documents to apply changes.</p>
    <form>
      <div class="fv-field"><label for="json-theme">Theme</label><select id="json-theme" name="theme"><option value="auto">System</option><option value="light">Light</option><option value="dark">Dark</option></select></div>
      <div class="fv-field"><label for="json-font-size">Font size (px)</label><input id="json-font-size" name="fontSize" type="number" min="10" max="32" required></div>
      <label class="fv-check"><input name="collapsed" type="checkbox"> Collapse objects and arrays on open</label>
      <label class="fv-check"><input name="quotes" type="checkbox"> Show quotes around all property names</label>
      <div class="fv-actions"><button type="submit">Save JSON settings</button><button type="button" id="json-reset">Reset JSON settings</button></div>
      <p role="status" aria-live="polite"></p>
    </form>`;
  main.before(general, panel);
  const footer = document.querySelector('footer');
  footer.innerHTML = '<p>FormaView · Powered by <a href="https://github.com/bhollis/jsonview">JSONView</a> and <a href="https://github.com/simov/markdown-viewer">Markdown Viewer</a></p>';

  const { m, Origins, Popup } = window;
  const origins = Origins();
  const markdown = Popup();
  let active;
  m.mount(main, {
    view: () => [
      m('section.fv-markdown', { hidden: active !== 'markdown' }, [
        m('h1', 'Markdown Settings'),
        m('p', 'Changes are saved automatically. Existing Markdown preferences are preserved.'),
        markdown.options(),
      ]),
      m('section.fv-origins', { hidden: active !== 'site-access' }, [
        m('h1', 'Site Access'),
        m('p', 'Enable Markdown rendering for selected origins. These controls do not change Chrome’s host permissions.'),
        origins.render(),
      ]),
    ],
  });
  const selectTab = () => {
    const hash = location.hash.slice(1);
    active = ['json', 'markdown', 'site-access'].includes(hash) ? hash : hash === 'origins' ? 'site-access' : 'general';
    general.hidden = active !== 'general';
    panel.hidden = active !== 'json';
    main.hidden = active === 'general' || active === 'json';
    nav.querySelectorAll('a').forEach(link => {
      const selected = link.hash === `#${active}`;
      link.classList.toggle('active', selected);
      if (selected) link.setAttribute('aria-current', 'page');
      else link.removeAttribute('aria-current');
    });
    m.redraw();
  };
  window.addEventListener('hashchange', selectTab);
  selectTab();

  const form = panel.querySelector('form');
  const status = panel.querySelector('[role="status"]');
  const generalTheme = general.querySelector('#general-theme');
  const generalStatus = general.querySelector('.fv-theme-field [role="status"]');
  const appThemes = ['auto', 'light', 'dark'];
  const show = (settings) => {
    for (const [key, value] of Object.entries(settings)) {
      const control = form.elements.namedItem(key);
      if (control.type === 'checkbox') control.checked = value;
      else control.value = value;
    }
    generalTheme.value = settings.theme;
  };
  const setBodyTheme = (theme) => { document.body.classList.remove('light', 'dark', 'auto'); document.body.classList.add(theme); };
  const syncUiTheme = async (theme) => {
    const settings = await chrome.runtime.sendMessage({ message: 'options.settings' });
    if (settings?.theme !== theme) await chrome.runtime.sendMessage({ message: 'options.theme', settings: { icon: settings?.icon ?? 'default', theme } });
  };
  // ponytail: only paired themes auto-flip; unpaired/custom doc themes stay user's choice
  const docPairs = { dark: { github: 'github-dark', water: 'water-dark' }, light: { 'github-dark': 'github', 'water-dark': 'water' } };
  const syncDocTheme = async (theme) => {
    const resolved = theme === 'auto' ? (matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light') : theme;
    const res = await chrome.runtime.sendMessage({ message: 'popup' });
    const current = typeof res?.theme === 'string' ? res.theme : res?.theme?.name;
    const target = docPairs[resolved]?.[current];
    if (!target) return;
    await chrome.runtime.sendMessage({ message: 'popup.theme', theme: target });
    const docSelect = [...document.querySelectorAll('.fv-markdown select')].find(el => [...el.options].some(option => option.text === 'github-dark'));
    if (docSelect) docSelect.value = target;
  };
  (async () => {
    try {
      const [stored, uiSettings] = await Promise.all([chrome.storage.sync.get('jsonViewer'), chrome.runtime.sendMessage({ message: 'options.settings' })]);
      const settings = normalize(stored.jsonViewer);
      const theme = appThemes.includes(uiSettings?.theme) ? uiSettings.theme : settings.theme;
      if (theme !== settings.theme) await chrome.storage.sync.set({ jsonViewer: { ...settings, theme } });
      setBodyTheme(theme);
      show({ ...settings, theme });
      await syncDocTheme(theme).catch(() => {});
    } catch (error) { status.textContent = error.message; }
  })();
  chrome.storage.onChanged.addListener((changes, area) => {
    if (area !== 'sync') return;
    if (changes.jsonViewer) {
      const theme = normalize(changes.jsonViewer.newValue).theme;
      generalTheme.value = theme;
      form.elements.theme.value = theme;
      syncUiTheme(theme).catch(() => {});
      syncDocTheme(theme).catch(() => {});
    }
    if (changes.settings) {
      const theme = appThemes.includes(changes.settings.newValue?.theme) ? changes.settings.newValue.theme : 'auto';
      setBodyTheme(theme);
      generalTheme.value = theme;
      form.elements.theme.value = theme;
      const uiSelect = [...document.querySelectorAll('.fv-markdown select')].find(el => [...el.options].map(option => option.text).join('|') === 'light|dark|auto');
      if (uiSelect) uiSelect.value = theme;
      syncDocTheme(theme).catch(() => {});
      chrome.storage.sync.get('jsonViewer').then(stored => {
        const settings = normalize(stored.jsonViewer);
        if (settings.theme !== theme) return chrome.storage.sync.set({ jsonViewer: { ...settings, theme } });
      }).catch(() => {});
    }
  });
  generalTheme.addEventListener('change', async () => {
    try {
      const stored = await chrome.storage.sync.get('jsonViewer');
      await chrome.storage.sync.set({ jsonViewer: { ...normalize(stored.jsonViewer), theme: generalTheme.value } });
      generalStatus.textContent = 'Theme applied.';
    } catch (error) { generalStatus.textContent = `Could not save: ${error.message}`; }
  });
  const save = async (settings) => {
    try {
      await chrome.storage.sync.set({ jsonViewer: settings });
      show(settings);
      status.textContent = 'JSON settings saved. Reload JSON documents to apply.';
    } catch (error) {
      status.textContent = `Could not save: ${error.message}`;
    }
  };
  form.addEventListener('submit', event => {
    event.preventDefault();
    if (!form.reportValidity()) return;
    save(normalize({ theme: form.elements.theme.value, fontSize: Number(form.elements.fontSize.value), collapsed: form.elements.collapsed.checked, quotes: form.elements.quotes.checked }));
  });
  panel.querySelector('#json-reset').addEventListener('click', () => save(defaults));
}
