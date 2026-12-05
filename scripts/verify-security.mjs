import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { execute, markdown, reportDigest, reportPath } from './security-run.mjs';

const recorded = JSON.parse(readFileSync(reportPath, 'utf8'));
assert.equal(recorded.digest, reportDigest(recorded), 'Evidence digest differs');
assert.equal(readFileSync('ATTACKS.md', 'utf8'), markdown(recorded), 'Markdown and JSON evidence differ');
const replay = execute();
assert.deepEqual(replay.fingerprints, recorded.fingerprints, 'Source or configuration changed');
assert.equal(replay.build, recorded.build);
assert.deepEqual(replay.results, recorded.results, 'Recorded evidence differs from the execution replay');
const nonmatching = replay.results.filter(({ result }) => result !== 'matched');
assert.deepEqual(nonmatching.map(({ id, result }) => ({ id, result })), [], 'Unexpected or unverified cases require investigation');
console.log(`Verified ${replay.results.length} cases, source digests, Markdown and JSON. No public transactions claimed.`);
