import { jsonToHTML } from '../vendor/jsonview/src/jsonformatter.ts';
import { safeStringEncodeNums } from '../vendor/jsonview/src/safe-encode-numbers.ts';
import { installCollapseEventListeners } from '../vendor/jsonview/src/collapse.ts';

// ponytail: reuse the pinned upstream formatter per NDJSON record instead of a second JSON renderer;
// DOMParser extraction avoids document.write of jsonToHTML's whole-document output. Upgrade path: upstream exports a fragment API.
installCollapseEventListeners()
globalThis.__fvFormatJSON = (text) => new DOMParser()
  .parseFromString(jsonToHTML(JSON.parse(safeStringEncodeNums(text)), ''), 'text/html')
  .querySelector('#json')
