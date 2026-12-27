import { spawnSync } from 'node:child_process';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';

const main = fileURLToPath(new URL('./main.ts', import.meta.url));
assert.ok(readFileSync(main).length <= 110, 'main.ts must be <= 110 bytes');

function run(input) {
  const res = spawnSync(process.execPath, [main], { input: Buffer.from(input) });
  assert.equal(res.status, 0, res.stderr?.toString());
  return res.stdout.toString();
}

const cases = [
  ['', ''],
  ['abc', 'cba'], // no trailing newline: none added
  ['abc\n', 'cba\n'], // trailing newline kept, no extra line
  ['abc\nde\n', 'cba\ned\n'],
  ['abc\r\nde\r\n', 'cba\r\ned\r\n'], // CRLF kept in place
  ['\n\n', '\n\n'], // empty lines
  ['a\n\nb', 'a\n\nb'],
  ['a😀b\n', 'b😀a\n'], // surrogate pair moves as one code point
  ['e\u0301x', 'x\u0301e'], // combining mark is its own code point
  ['  ab \n', ' ba  \n'], // spaces are ordinary characters
];

for (const [input, expected] of cases) {
  assert.equal(run(input), expected, JSON.stringify(input));
}
console.log(`byte-golf-reverse: ${cases.length} cases passed, main.ts ${readFileSync(main).length} bytes`);
