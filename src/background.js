importScripts('/json-background.js');
importScripts('/vendor/markdown-it.min.js', '/vendor/marked.min.js', '/vendor/remark.min.js');
importScripts('/background/compilers/markdown-it.js', '/background/compilers/marked.js', '/background/compilers/remark.js');
importScripts('/background/storage.js', '/background/detect.js', '/background/inject.js', '/background/messages.js', '/background/mathjax.js', '/background/xhr.js', '/background/icon.js');

const flowchartTabs = new Set();
chrome.webRequest.onHeadersReceived.addListener(event => {
  const type = event.responseHeaders?.find(header => header.name.toLowerCase() === 'content-type')?.value?.split(';', 1)[0].trim().toLowerCase();
  delimitedTypes.delete(event.tabId);
  if (['text/csv', 'application/csv', 'text/tab-separated-values'].includes(type)) delimitedTypes.set(event.tabId, { url: event.url, delimiter: type === 'text/tab-separated-values' ? '\t' : ',' });
}, { urls: ['<all_urls>'], types: ['main_frame'] }, ['responseHeaders']);
chrome.tabs.onRemoved.addListener(id => { delimitedTypes.delete(id); flowchartTabs.delete(id); });
// JSONView requires permanent host permissions; Markdown's legacy cleanup must not revoke them.
md.storage.bug = () => {};
const storage = md.storage(md);
const ready = chrome.storage.sync.get().then(() => {
  // Initialize synchronously too: MV3 can deliver navigation events before the callback above.
  if (!storage.state.origins) Object.assign(storage.state, structuredClone(storage.defaults));
});
const inject = md.inject({ storage, flowchartTabs });
const detect = md.detect({ storage, inject });
const compilers = Object.fromEntries(Object.entries(md.compilers).map(([name, compiler]) => [name, compiler({ storage })]));
// Keep webRequest available to JSONView, even when Markdown autoreload is turned off.
const stopRemoteReload = ({ ip, tabId }) => {
  if (ip && !['127.0.0.1', '::1'].includes(ip)) {
    chrome.tabs.sendMessage(tabId, { message: 'autoreload' }).catch(() => {});
  }
};
const webrequest = () => {
  chrome.webRequest.onCompleted.removeListener(stopRemoteReload);
  if (storage.state.content.autoreload) {
    chrome.webRequest.onCompleted.addListener(stopRemoteReload, { urls: ['<all_urls>'], types: ['main_frame'] });
  }
};
const messages = md.messages({ storage, compilers, mathjax: md.mathjax(), xhr: md.xhr(), webrequest, icon: md.icon({ storage }) });
chrome.runtime.onMessage.addListener((request, sender, respond) => {
  if (request?.message === 'delimited-format') {
    const detected = delimitedTypes.get(sender.tab?.id);
    respond(detected?.url === sender.url ? detected.delimiter : null);
    return;
  }
  if (request?.message === 'viewer-options') {
    chrome.tabs.create({ url: chrome.runtime.getURL('/options/index.html#json') });
    respond();
    return;
  }
  if (typeof request !== 'object' || request === null) return;
  ready.then(() => messages(request, sender, respond));
  return true;
});
chrome.tabs.onUpdated.addListener((id, info, tab) => {
  if (info.status !== 'complete') return;
  ready.then(async () => {
    // Path-only Markdown detection must never take over HTML pages or JSON responses.
    try {
      const [result] = await chrome.scripting.executeScript({
        target: { tabId: id },
        func: () => {
          const pre = document.querySelector('pre');
          if (!pre) return null;
          if (/^text\/plain(?:;|$)/i.test(document.contentType) && /\.(?:mmd|mermaid)$/i.test(location.pathname)) return 'flowchart';
          if (/^text\/plain(?:;|$)/i.test(document.contentType) && /\.(?:ndjson|jsonl)$/i.test(location.pathname)) return 'ndjson';
          if (/\.(?:csv|tsv)$/i.test(location.pathname) || document.querySelector('.fv-csv-toolbar') || !/^text\/(?:plain|(?:x-)?markdown)(?:;|$)/i.test(document.contentType)) return null;
          return /(?:^|\n)[ \t]{0,3}```[ \t]*(?:mermaid|mmd)\b/i.test(pre.innerText) ? 'markdown-mermaid' : 'markdown';
        },
      });
      if (result?.result === 'ndjson') {
        await chrome.scripting.executeScript({ target: { tabId: id }, files: ['/ndjson-format.js', '/ndjson.js'] });
      } else if (result?.result === 'flowchart') {
        await chrome.scripting.executeScript({ target: { tabId: id }, files: ['/vendor/mermaid.min.js', '/flowchart.js'] });
      } else if (result?.result === 'markdown' || result?.result === 'markdown-mermaid') { if (result.result === 'markdown-mermaid') flowchartTabs.add(id); else flowchartTabs.delete(id); detect.tab(id, { status: 'loading' }, tab); }
    } catch {
      // Browser-internal pages and origins whose access the user withheld are not injectable.
    }
  });
});
ready.then(() => { webrequest(); md.icon({ storage })(); });
