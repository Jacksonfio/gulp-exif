'use strict';

/* Reproduction tests for the EpiCenter pipeline.
 *
 * Bug: the transform dereferences `file.contents` for every incoming file.
 * When the stream is fed an undefined file — or a file with no contents — the
 * transform emits an error event (TypeError: Cannot read properties of
 * undefined (reading 'contents')), which crashes the hosting gulp pipeline.
 *
 * These tests FAIL on the current code (proving the incident reproduces) and
 * PASS once the transform guards the access (file && file.contents) and lets
 * empty files pass through untouched.
 */

const { test } = require('node:test');
const assert = require('node:assert');

const gulpExif = require('../gulp-exif.js');

/** Push one file through the transform; resolve with { errored, out }. */
function run(file) {
  return new Promise((resolve) => {
    const stream = gulpExif();
    const out = [];
    let errored = null;
    const timer = setTimeout(() => resolve({ errored, out, timedOut: true }), 3000);
    stream.on('error', (e) => {
      errored = e;
    });
    stream.on('data', (d) => out.push(d));
    stream.on('end', () => {
      clearTimeout(timer);
      resolve({ errored, out, timedOut: false });
    });
    stream.write(file);
    stream.end();
  });
}

test('an empty file (no contents) passes through without an error', async () => {
  const { errored, out, timedOut } = await run({ isNull: () => false });
  assert.equal(timedOut, false, 'transform did not complete');
  assert.equal(
    errored,
    null,
    'empty file must not emit an error — got: ' + (errored && errored.message),
  );
  assert.ok(out.length >= 1, 'the empty file should pass through untouched');
});

test('an undefined file does not crash with a TypeError', async () => {
  const { errored, timedOut } = await run(undefined);
  assert.equal(timedOut, false, 'transform did not complete');
  assert.equal(
    errored,
    null,
    'undefined file must not emit a TypeError — got: ' + (errored && errored.message),
  );
});
