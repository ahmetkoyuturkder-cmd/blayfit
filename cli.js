#!/usr/bin/env node
import {readFileSync} from 'node:fs';
import fit from './index.js';

const [columns = process.stdout.columns ?? 80, rows = 10] = process.argv.slice(2);
if (columns === '--help' || process.stdin.isTTY) {
  console.log('Usage: command 2>&1 | blay-termfit [columns] [rows]');
} else {
  try {
    console.log(fit(readFileSync(0, 'utf8'), Number(columns), Number(rows)));
  } catch (error) {
    console.error(error.message);
    process.exitCode = 1;
  }
}
