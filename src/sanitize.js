import DOMPurify from 'dompurify';

// Upstream passes compiler output to Mithril's HTML sink. Sanitize every such sink,
// including ToC and raw views, without modifying the compiler or renderer.
const trust = globalThis.m.trust;
globalThis.m.trust = (html) => trust(DOMPurify.sanitize(html, {
  FORBID_TAGS: ['style', 'iframe', 'form', 'input', 'button'],
  FORBID_ATTR: ['style'],
}));
