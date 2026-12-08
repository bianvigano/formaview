md.inject = ({ storage: { state }, flowchartTabs }) => async (id) => {
  // ponytail: tabs flagged by background (Markdown containing a ```mermaid fence) render diagrams even when the upstream Markdown Mermaid setting is off (its default). Stored preferences stay untouched; unflagged pages do not pay the Mermaid bundle cost.
  const mermaid = state.content.mermaid || flowchartTabs?.has(id)
  await chrome.scripting.executeScript({
    target: { tabId: id },
    args: [{ theme: state.theme, raw: state.raw, themes: state.themes, content: { ...state.content, mermaid }, compiler: state.compiler, custom: state.custom, icon: state.settings.icon }],
    func: (options) => { globalThis.args = options; },
  });
  await chrome.scripting.insertCSS({ target: { tabId: id }, files: ['/content/index.css', '/content/themes.css'] });
  await chrome.scripting.executeScript({
    target: { tabId: id },
    files: [
      '/vendor/mithril.min.js', '/sanitize.js',
      state.content.syntax && ['/vendor/prism.min.js', '/vendor/prism-autoloader.min.js', '/content/prism.js'],
      state.content.emoji && '/content/emoji.js',
      mermaid && ['/vendor/mermaid.min.js', '/vendor/panzoom.min.js', '/content/mermaid.js'],
      state.content.mathjax && ['/content/mathjax.js', '/vendor/mathjax/tex-mml-chtml.js'],
      '/content/index.js', '/content/scroll.js',
      state.content.autoreload && '/content/autoreload.js',
    ].filter(Boolean).flat(),
  });
};
