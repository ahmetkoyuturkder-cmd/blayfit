#!/usr/bin/env node
import {readFileSync} from 'node:fs';
import {isatty} from 'node:tty';
import fit from './index.js';

const [columns = process.stdout.columns ?? 80, rows = 10] = process.argv.slice(2);
// Accessing process.stdin can switch a pipe to nonblocking mode before readFileSync.
if (columns === '--help' || isatty(0)) {
  console.log('Usage: command 2>&1 | blayfit [columns] [rows]');
} else {
  try {
    console.log(fit(readFileSync(0, 'utf8'), Number(columns), Number(rows)));
  } catch (error) {
    console.error(error.message);
    process.exitCode = 1;
  }
}
