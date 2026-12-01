export function delimitedFormat(contentType, url) {
  const type = contentType.toLowerCase().split(';', 1)[0].trim()
  if (type === 'text/tab-separated-values') return '\t'
  if (type === 'text/csv' || type === 'application/csv') return ','
  if (type !== 'text/plain') return null
  let pathname
  try {
    const location = new URL(url)
    if (!['file:', 'http:', 'https:'].includes(location.protocol)) return null
    pathname = location.pathname
  } catch {
    return null
  }
  if (/\.tsv$/i.test(pathname)) return '\t'
  return /\.csv$/i.test(pathname) ? ',' : null
}

export function parseDelimited(source, delimiter = ',') {
  if (![',', '\t', ';'].includes(delimiter)) throw new Error('Unsupported delimiter')
  const start = source.charCodeAt(0) === 0xfeff ? 1 : 0
  if (start === source.length) return []
  const rows = []
  let row = []
  let field = ''
  let quoted = false
  let closed = false
  let fieldStart = true
  let endedRow = false
  for (let i = start; i < source.length; i++) {
    const character = source[i]
    endedRow = false
    if (quoted) {
      if (character === '"') {
        if (source[i + 1] === '"') {
          field += '"'
          i++
        } else {
          quoted = false
          closed = true
        }
      } else {
        field += character
      }
      continue
    }
    if (character === delimiter || character === '\r' || character === '\n') {
      row.push(field)
      field = ''
      fieldStart = true
      closed = false
      if (character !== delimiter) {
        rows.push(row)
        row = []
        endedRow = true
        if (character === '\r' && source[i + 1] === '\n') i++
      }
    } else if (closed) {
      throw new Error(`Unexpected character after closing quote at character ${i + 1}`)
    } else if (character === '"') {
      if (!fieldStart) throw new Error(`Unexpected quote at character ${i + 1}`)
      quoted = true
      fieldStart = false
    } else {
      field += character
      fieldStart = false
    }
  }
  if (quoted) throw new Error('Unclosed quoted field at end of document')
  if (!endedRow) {
    row.push(field)
    rows.push(row)
  }
  return rows
}
