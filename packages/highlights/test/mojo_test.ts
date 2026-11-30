import assert from 'node:assert/strict';
import t from 'node:test';

import { tokenKinds } from './_util';

void t.test(
  'Mojo classifies declarations and ownership independently of Python',
  () => {
    const code =
      'struct Point:\n    fn draw(mut point: Point):\n        var n = 1\n';
    const words = Object.fromEntries(tokenKinds('mojo', code));
    for (const [word, kind] of Object.entries({
      struct: 'keyword.declaration',
      fn: 'keyword.declaration',
      draw: 'function.definition',
      mut: 'keyword',
      point: 'variable.parameter',
      var: 'keyword.declaration',
    }))
      assert.equal(words[word], kind, word);
    assert.equal(tokenKinds('python', 'struct = 1')[0]?.[1], 'variable');
  }
);
