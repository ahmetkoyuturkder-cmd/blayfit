import {stripVTControlCharacters} from 'node:util';
import truncate from 'cli-truncate';

function clean(line) {
  const plain = stripVTControlCharacters(line.slice(line.lastIndexOf('\r') + 1))
    .replaceAll('\t', '  ').replace(/[\x00-\x1f\x7f-\x9f]/g, '');
  const match = /^::error(?: (.*?))?::(.*)$/i.exec(plain);
  if (!match) return plain;
  const fields = Object.fromEntries((match[1] ?? '').split(',').map(pair => {
    const i = pair.indexOf('=');
    return [pair.slice(0, i), pair.slice(i + 1)];
  }));
  const location = [fields.file, fields.line, fields.col].filter(Boolean).join(':');
  return `${location ? location + ' ' : ''}error: ${match[2]}`;
}

function gap(count, columns) {
  const label = `… ${count} ${count === 1 ? 'line' : 'lines'} omitted …`;
  return columns >= label.length ? label : '…';
}

const diagnostic = /(?:\b(?:\w*(?:error|exception)|fatal)(?=[:\s\]]|$)|\bTS\d{4,5}:|^FAIL\b)/i;

export default function fit(text, columns, rows) {
  if (typeof text !== 'string') throw new TypeError('Expected a string');
  if (![columns, rows].every(n => Number.isSafeInteger(n) && n > 0)) {
    throw new RangeError('Columns and rows must be positive integers');
  }
  const lines = text.replace(/\r?\n$/, '').split(/\r?\n/);
  let visible = lines;
  if (lines.length > rows) {
    if (rows === 1) visible = lines.slice(-1);
    else if (rows === 2) visible = [lines[0], lines.at(-1)];
    else {
      const tail = lines.length - rows + 2;
      const anchor = rows >= 5 ? lines.findLastIndex(line => diagnostic.test(clean(line))) : -1;
      if (anchor > 0 && anchor < tail) {
        visible = [lines[0]];
        if (anchor > 1) visible.push(gap(anchor - 1, columns));
        const end = anchor + rows - visible.length - 2;
        visible.push(...lines.slice(anchor, end), gap(lines.length - end - 1, columns), lines.at(-1));
      } else {
        visible = [lines[0], gap(tail - 1, columns), ...lines.slice(tail)];
      }
    }
  }
  return visible.map(line => truncate(clean(line), columns, {position: 'middle'})).join('\n');
}
