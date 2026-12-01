import assert from 'node:assert/strict';
import { scanJSON, jsonPath, findMatches } from '../src/json-tools.js';
assert.equal(jsonPath([]), '$');
for (const scalar of ['null', 'false', '900719925474099312345', '"escaped\\nvalue"', '[]']) {
  const node = scanJSON(` ${scalar}\n`);
  assert.equal(` ${scalar}\n`.slice(node.start, node.end), scalar);
}

const source = ' \n{"a.b":[900719925474099312345,-0,1.2300e+99,"\\u003cscript\\u003e", {"\\\"\\\\":true}],"__proto__":null,"empty":{}}\t';
const root = scanJSON(source);
const items = root.children.get('a.b').children;
const copied = node => source.slice(node.start, node.end);
assert.equal(copied(items[0]), '900719925474099312345');
assert.equal(copied(items[1]), '-0');
assert.equal(copied(items[2]), '1.2300e+99');
assert.equal(copied(items[3]), '"\\u003cscript\\u003e"');
assert.equal(copied(items[4].children.get('"\\')), 'true');
assert.equal(copied(root.children.get('__proto__')), 'null');
assert.equal(copied(root.children.get('empty')), '{}');
assert.equal(copied(root), source.trim());
assert.equal(jsonPath(['a.b', 0, '"\\', '']), '$["a.b"][0]["\\\"\\\\"][""]');
// The renderer, like JSON.parse, presents the last occurrence of duplicate keys.
const duplicate = '{"x":1,"x":9007199254740993}';
const duplicateNode = scanJSON(duplicate).children.get('x');
assert.equal(duplicate.slice(duplicateNode.start, duplicateNode.end), '9007199254740993');
for (const invalid of ['', '[1,]', '{"a":}', '01', 'true false', '"\\x00"', '{"a" 1}', '[NaN]', '"unterminated']) {
  assert.throws(() => scanJSON(invalid), SyntaxError, invalid);
}
assert.equal(copied(items[4]), '{"\\\"\\\\":true}');
assert.deepEqual(findMatches('A.* a.* <img>', 'a.*'), [[0, 3], [4, 7]]);
assert.deepEqual(findMatches('<img><IMG>', '<img>'), [[0, 5], [5, 10]]);
assert.deepEqual(findMatches('İabc ABC', 'abc'), [[1, 4], [5, 8]]);
assert.deepEqual(findMatches('aaa', 'aa'), [[0, 2]]);
assert.deepEqual(findMatches('text', ''), []);
console.log('JSON tools: precision, escaped paths, invalid input, and literal search assertions passed');
