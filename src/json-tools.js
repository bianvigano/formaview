// Source ranges keep number precision, escapes, and whitespace intact when copying.
export function scanJSON(source) {
  let position = 0;
  const whitespace = () => { while (/[\t\n\r ]/.test(source[position] ?? '\0')) position++; };
  const fail = () => { throw new SyntaxError('Invalid JSON'); };
  const string = () => {
    const start = position++;
    while (position < source.length) {
      const character = source[position++];
      if (character === '\\') position++;
      else if (character === '"') return JSON.parse(source.slice(start, position));
    }
    return fail();
  };
  const value = () => {
    whitespace();
    const start = position;
    const character = source[position];
    let children;
    if (character === '{' || character === '[') {
      const object = character === '{';
      const close = object ? '}' : ']';
      children = object ? new Map() : [];
      position++;
      whitespace();
      if (source[position] !== close) {
        do {
          whitespace();
          let key;
          if (object) {
            if (source[position] !== '"') fail();
            key = string();
            whitespace();
            if (source[position++] !== ':') fail();
          }
          const child = value();
          if (object) children.set(key, child);
          else children.push(child);
          whitespace();
          if (source[position] !== ',') break;
          position++;
        } while (true);
      }
      if (source[position++] !== close) fail();
    } else if (character === '"') {
      string();
    } else {
      const token = /(?:-?(?:0|[1-9]\d*)(?:\.\d+)?(?:[eE][+-]?\d+)?|true|false|null)/y;
      token.lastIndex = position;
      if (!token.test(source)) fail();
      position = token.lastIndex;
    }
    return { start, end: position, children };
  };
  const root = value();
  whitespace();
  if (position !== source.length) fail();
  return root;
}

export function jsonPath(parts) {
  return '$' + parts.map(part => typeof part === 'number' ? `[${part}]` : `[${JSON.stringify(part)}]`).join('');
}

// Literal, case-insensitive search; no regex or HTML interpretation of the query.
export function findMatches(text, query) {
  if (!query) return [];
  const matches = [];
  const expression = new RegExp(query.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), 'giu');
  for (const match of text.matchAll(expression)) matches.push([match.index, match.index + match[0].length]);
  return matches;
}
