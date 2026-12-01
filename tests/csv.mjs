import assert from 'node:assert/strict'
import { delimitedFormat, parseDelimited } from '../src/csv-parser.js'

assert.deepEqual(parseDelimited(''), [])
assert.deepEqual(parseDelimited('\ufeff'), [])
assert.deepEqual(parseDelimited('\ufeffname,value\r\none,2\r\n'), [['name', 'value'], ['one', '2']])
assert.deepEqual(parseDelimited('a,b,'), [['a', 'b', '']])
assert.deepEqual(parseDelimited('a,b,\r\n'), [['a', 'b', '']])
assert.deepEqual(parseDelimited('a,b\n\n'), [['a', 'b'], ['']])
assert.deepEqual(parseDelimited(','), [['', '']])
assert.deepEqual(parseDelimited('""'), [['']])
assert.deepEqual(parseDelimited('"a,b","say ""hello"""\r\n"one\r\ntwo",last'), [['a,b', 'say "hello"'], ['one\r\ntwo', 'last']])
assert.deepEqual(parseDelimited('a\tb\t\n"c\td"\te\tf', '\t'), [['a', 'b', ''], ['c\td', 'e', 'f']])
assert.deepEqual(parseDelimited('a;"b;c";', ';'), [['a', 'b;c', '']])
assert.deepEqual(parseDelimited('=SUM(A1:A2),<img src=x onerror=alert(1)>'), [['=SUM(A1:A2)', '<img src=x onerror=alert(1)>']])
assert.deepEqual(parseDelimited('a,b\rc,d'), [['a', 'b'], ['c', 'd']])
assert.deepEqual(parseDelimited(' a , b '), [[' a ', ' b ']])
for (const source of ['"unclosed', 'a"b,c', '"a"x,b', '"a" ,b', '"a""']) {
  assert.throws(() => parseDelimited(source), /quote|closing quote/i, source)
}
assert.throws(() => parseDelimited('a|b', '|'), /Unsupported delimiter/)

for (const type of ['text/csv', 'application/csv', 'Text/CSV; charset=utf-8']) {
  assert.equal(delimitedFormat(type, 'https://example.test/download'), ',')
}
assert.equal(delimitedFormat('text/tab-separated-values', 'https://example.test/download'), '\t')
for (const url of ['file:///tmp/example.csv', 'https://example.test/data.CSV?download=1#source', 'http://localhost:8080/data.csv']) {
  assert.equal(delimitedFormat('text/plain', url), ',')
}
assert.equal(delimitedFormat('text/plain; charset=utf-8', 'file:///tmp/data.tsv'), '\t')
for (const type of ['text/html', 'application/json', 'application/ld+json', 'application/xhtml+xml', 'image/svg+xml', '']) {
  assert.equal(delimitedFormat(type, 'https://example.test/data.csv'), null)
  assert.equal(delimitedFormat(type, 'https://example.test/data.tsv'), null)
}
assert.equal(delimitedFormat('text/plain', 'https://example.test/?file=data.csv'), null)
assert.equal(delimitedFormat('text/plain', 'https://example.test/data.csv.html'), null)
assert.equal(delimitedFormat('text/plain', 'https://example.test/data.txt#data.csv'), null)
assert.equal(delimitedFormat('text/plain', 'not a URL'), null)
assert.equal(delimitedFormat('text/plain', 'data:text/plain,data.csv'), null)
console.log('CSV/TSV parser and document detection assertions passed')
