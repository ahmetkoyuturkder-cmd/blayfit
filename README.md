# blayfit

Keep a build failure visible after cleanup pushes it off screen. Fit a **completed** log into a fixed number of terminal columns and rows. Node 22+, ESM, TypeScript declarations included.

```sh
npx blayfit 80 6 < build.log
```

Install globally for the `blayfit` command:

```sh
npm install -g blayfit
blayfit 80 6 < build.log
```

From a source checkout:

```sh
npm ci --ignore-scripts
npm test
npm run demo
node cli.js 40 6 < build.log
```

```js
import fit from 'blayfit';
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

Each dimension must be a positive safe integer. The CLI defaults to terminal width (80 when piped) and 10 rows. For one row the last line wins; two keep the first and last. Longer summaries reserve a gap marker. With at least five rows, a buried diagnostic (Error, Exception, fatal, FAIL, TS codes) can replace the tail with diagnostic context. Simple GitHub Actions `::error` lines become plain text; escaped metadata is not decoded. Matching is heuristic. Keep full logs.

### Changes in 0.1.4

Fixed `EAGAIN` when reading large or slow pipes on macOS. The CLI still buffers input until EOF.

### Changes in 0.1.2

The summarizer prefers a diagnostic over common npm footer lines such as `npm error code 1`. For shortened Python tracebacks it can show the nearest `File` location within three lines before an exception, for example `lib/pay.py:32 ValueError: bad input`.

ANSI formatting is stripped. Tabs become two spaces. Only the last carriage-return update on each line survives. [cli-truncate](https://github.com/sindresorhus/cli-truncate) (MIT, Sindre Sorhus) handles middle truncation per line. Actual glyph widths vary by terminal.

The CLI buffers stdin to EOF. Use bounded input. It does not redact secrets or neutralize arbitrary CI commands. Never echo untrusted output into a workflow command channel. When piping a build, preserve its exit status (`set -o pipefail` in Bash).

## Local integration

Run `npm install blayfit` in a consuming project. To keep a command's exit status, run the summarizer separately on a saved log:

```bash
status=0
npm run build > build.log 2>&1 || status=$?
npx blayfit 80 12 < build.log
exit "$status"
```
