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
const npmFooter = /^\s*npm\s+(?:error|err!)\s+(?:code\s+\d+\s*$|command\b|path\b|cwd\b|errno\b|signal\b|lifecycle script\b|a complete log\b)/i;

function findDiagnostic(lines) {
  let fallback = -1;
  for (let i = lines.length - 1; i >= 0; i--) {
    const line = clean(lines[i]);
    if (!diagnostic.test(line)) continue;
    if (!npmFooter.test(line)) return i;
    if (fallback === -1) fallback = i;
  }
  return fallback;
}

function pythonLocation(lines, anchor) {
  if (!/^[\w.]+(?:Error|Exception):/.test(clean(lines[anchor]))) return '';
  // A Python frame can have a source line and a caret line before the exception.
  for (let i = anchor - 1; i >= Math.max(0, anchor - 3); i--) {
    const line = clean(lines[i]);
    const frame = /^\s*File "(.+)", line (\d+)\b/.exec(line);
    if (frame) return `${frame[1]}:${frame[2]} `;
    if (!/^\s/.test(line)) break;
  }
  return '';
}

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
      const anchor = rows >= 5 ? findDiagnostic(lines) : -1;
      if (anchor > 1) {
        const location = pythonLocation(lines, anchor);
        if (location) lines[anchor] = location + clean(lines[anchor]);
      }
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
