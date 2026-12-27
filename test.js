import test from 'node:test';
import assert from 'node:assert/strict';
import width from 'string-width';
import {spawnSync} from 'node:child_process';
import fit from './index.js';

test('TypeScript library names do not displace the compiler diagnostic', () => {
  const log = 'tsc\npay.ts(1,7): error TS2322: bad type\nlib.esnext.error.d.ts\na\nb\nc\nd\nexit 2';
  assert.match(fit(log, 80, 5), /pay\.ts\(1,7\): error TS2322/);
});

test('turn Actions annotations into plain text with a location', () => {
  const log = 'test\nrun\n::error file=src/a.ts,line=17,col=4::bad value\ncleanup\nupload\nretry\nexit 1';
  assert.equal(fit(log, 40, 5).split('\n')[2], 'src/a.ts:17:4 error: bad value');
});

test('pin the last diagnostic even when cleanup buries it', () => {
  const log = 'build\nsetup\nError: first\n\x1b[31mTypeError: bad ID\x1b[0m\n  at pay.js:7\ncleanup\nupload\nexit 1';
  assert.equal(fit(log, 40, 6), 'build\n… 2 lines omitted …\nTypeError: bad ID\n  at pay.js:7\n… 2 lines omitted …\nexit 1');
});

test('each line has its own column budget', () => {
  assert.equal(fit('abXYZcd\r\n12345\nok\n', 5, 3), 'ab…cd\n12345\nok');
});

test('show the command, omitted count and tail', () => {
  assert.equal(fit('build\n1\n2\n3\nerror\nexit 1', 32, 4), 'build\n… 3 lines omitted …\nerror\nexit 1');
});

test('the last line wins in a tiny viewport', () => {
  assert.equal(fit('a\nb\nc', 4, 1), 'c');
  assert.equal(fit('a\nb\nc', 4, 2), 'a\nc');
});

test('strip ANSI and normalize tabs and progress rewrites', () => {
  assert.equal(fit('old\rready\t\x1b[31mred\x1b[0m', 24, 1), 'ready  red');
});

test('respect narrow widths and grapheme boundaries', () => {
  for (let n = 1; n <= 18; n++) {
    const output = fit('🇹🇷🚀你好👩‍💻abcdé\nfoo\nbar\nbaz', n, 3);
    for (const line of output.split('\n')) {
      assert.ok(width(line) <= n, JSON.stringify({line,n}));
      assert.ok(line.replaceAll('👩‍💻','').replaceAll('🇹🇷','').match(/^[^👩💻🇹🇷‍]*$/u));
    }
  }
});

test('reject invalid dimensions', () => {
  for (const n of [0,-1,NaN,Infinity,1.5]) {
    assert.throws(() => fit('x', n, 2), RangeError);
    assert.throws(() => fit('x', 2, n), RangeError);
  }
});

test('CLI handles piped input', () => {
  const r = spawnSync(process.execPath,['cli.js','5','2'],{input:'abcdef\n2\nend\n',encoding:'utf8'});
  assert.equal(r.status, 0, r.stderr);
  assert.equal(r.stdout,'ab…ef\nend\n');
});
