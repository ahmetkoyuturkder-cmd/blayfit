# Blay TermFit

Keep a build failure visible after cleanup pushes it off screen. Fit a **completed** log into a fixed number of terminal columns and rows. Node 22+, ESM, TypeScript declarations included.

```sh
npm ci --ignore-scripts
npm test
npm run demo
node cli.js 40 6 < build.log
```

```js
import fit from 'blay-termfit';
const summary = fit(log, 40, 6);
```

Example from `npm run demo`:

```text
$ npm run build
… 4 lines omitted …
src/pay.ts:72:8 error: TS2322
Expected number, received string
… 3 lines omitted …
Build failed (exit 1)
```

Each dimension must be a positive safe integer. The CLI defaults to terminal width (80 when piped) and 10 rows. For one row the last line wins; two keep the first and last. Longer summaries reserve a gap marker. With at least five rows, a buried last diagnostic (Error, Exception, fatal, FAIL, TS codes) can replace the tail with diagnostic context. Simple GitHub Actions `::error` lines become plain text; escaped metadata is not decoded. The match is heuristic: a later summary can look like an error. Keep full logs.

ANSI formatting is stripped. Tabs become two spaces. Only the last carriage-return update on each line survives. [cli-truncate](https://github.com/sindresorhus/cli-truncate) (MIT, Sindre Sorhus) handles middle truncation per line. Actual glyph widths vary by terminal.

The CLI buffers stdin to EOF. Use bounded input. It does not redact secrets or neutralize arbitrary CI commands. Never echo untrusted output into a workflow command channel. When piping a build, preserve its exit status (`set -o pipefail` in Bash).

## Local integration

Run `npm pack` here, then `npm install /absolute/path/to/blay-termfit-0.1.1.tgz` in a consuming project. No public package is required. To keep a command's exit status, run the summarizer separately on a saved log:

```bash
status=0
npm run build > build.log 2>&1 || status=$?
node cli.js 80 12 < build.log
exit "$status"
```
