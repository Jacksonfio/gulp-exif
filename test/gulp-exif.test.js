'use strict';

/* Reproduction test for the EpiCenter pipeline.
 *
 * Bug: the transform dereferences `file.contents` for every incoming file.
 * When the stream is fed an undefined file, the access throws
 * TypeError: Cannot read properties of undefined (reading 'contents'), which
 * emits an error event that crashes the hosting gulp pipeline.
 *
 * This test FAILS on the current code (proving the incident reproduces) and
 * PASSES once the transform guards the access (file && file.contents) so an
 * undefined file can no longer throw — whether the fix passes the file through
 * or reports a clean error, the TypeError crash is gone.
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

test('an undefined file does not crash with a TypeError', async () => {
  const { errored, timedOut } = await run(undefined);
  assert.equal(timedOut, false, 'transform did not complete');
  assert.ok(
    !errored || errored.name !== 'TypeError',
    'undefined file must not emit a TypeError — got: ' + (errored && errored.name + ': ' + errored.message),
  );
});
