// carried-wording.test.mjs — a question does not tell them how to answer (5 December 2026, his "figure it out - fix it, make
// it perform", on Claude Haiku 5.5, which copied "in plain words" from the route's own instructions into 8 of 103 questions).
// Every sentence here is invented.

import { test } from 'node:test';
import assert from 'node:assert/strict';
import { validateOutput, buildTurnContext } from '../lib/dialogue.mjs';

test('a question that tells them how to answer is refused on the enquiry route', () => {
  for (const q of ['What do you mean by "lid", in plain words?', 'What does the box hold for you, in your own words?', 'Where is the lid, in plain terms?']) {
    assert.match(validateOutput(q, { noStockFrame: true }).reasons.join(' '), /how to answer/, q);
  }
});

test('ordinary questions with "words" or "plain" pass', () => {
  for (const q of ['Which words on the lid does the child read first?', 'Where is the plain box kept?', 'Who wrote the words on it?']) {
    assert.ok(!/how to answer/.test(validateOutput(q, { noStockFrame: true }).reasons.join(' ')), q);
  }
});

test('the new-words line asks what a word points to, and hands the model nothing to copy', () => {
  const ctx = buildTurnContext({ newMaterial: ['lid', 'box'] });
  const line = (typeof ctx === 'string' ? ctx : JSON.stringify(ctx)).match(/TAKE THIS UP[^\]]*/)?.[0] || '';
  assert.match(line, /points to for them/);
  assert.ok(!/plain words|own words/i.test(line), line);
});
