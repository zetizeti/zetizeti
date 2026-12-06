// menu-forms.test.mjs — the two boxes a question can hand over without any of the older forms (5 December 2026, Claude Haiku 5.5:
// 49 of the 1,136 distinct questions it delivered in the abstract test were menus the guard could not see; Gemini 3.1 Flash-Lite
// delivered none in 306). The figures are in docs/ops/model-h2h-haiku55-v1242/README.md. Every sentence here is invented.

import { test } from 'node:test';
import assert from 'node:assert/strict';
import { validateOutput } from '../lib/dialogue.mjs';

const menu = (q) => /choice between two options/.test(validateOutput(q, { noBinary: true }).reasons.join(' '));

test('a menu set after a comma is refused', () => {
  assert.ok(menu('Where does the colour sit, in the lid itself or in the way it opens?'));
  assert.ok(menu('Whose idea is the box, yours or theirs?'));
  assert.ok(menu('Which keeps the lid shut, the catch on the front or the weight of the box?'));
});

test('a menu set off in the middle of the question is refused', () => {
  assert.ok(menu('Which part of the box, the lid or the hinge, do you reach for first?'));
  assert.ok(menu('Which of your two boxes, the red one or the blue one, holds the key?'));
});

test('"which of those two" with its boxes is refused, with or without a dash', () => {
  assert.ok(menu('Which of those two — the lid or the hinge — matters more to you?'));
  assert.ok(menu('Which of the three, the lid, the hinge or the catch, gives way first?'));
});

test('a long menu after a colon is refused, where the old span of 50 characters ended', () => {
  assert.ok(menu('What did you notice: that the lid was cracked down one side and had been glued back together long ago or that the hinge was loose?'));
});

test('a conjunction, a list and a learner\'s own two things are not menus', () => {
  for (const q of [
    'Who or what does the lid belong to?',
    'What happens to a cold or hot cup when the lid is off?',
    'What sound, colour, or position of the box helped you find it?',
    'Which small, concrete part of the box could you test this week?',
    'Which small, concrete experiment with a lid or hinge could you try this week?',
    'Which of those two boundaries will you measure first?',
    'What would have to be true for the lid or the hinge to hold?',
  ]) assert.ok(!menu(q), q);
});
