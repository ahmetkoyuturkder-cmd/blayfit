import fit from './index.js';
const log = [
  '$ npm run build',
  'Preparing workspace',
  'Loading modules',
  'Compiling 182 files',
  'Running type checks',
  '::error file=src/pay.ts,line=72,col=8::TS2322',
  'Expected number, received string',
  'Uploading artifacts',
  'Removing cache',
  'Cleaning workspace',
  'Build failed (exit 1)',
].join('\n');
console.log(`${log}\n\n↓ 40 columns × 6 rows\n\n${fit(log,40,6)}`);
