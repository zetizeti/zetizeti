// form-line.test.mjs — the enquiry prompt tells the model the form rules its guard enforces (5 December 2026, Claude Haiku
// 5.5 and Gemini 3.1 Flash-Lite, whose first drafts the guard refused 46% and 33% of the time for forms the prompt never named).
// Every sentence here is invented.

import { test } from 'node:test';
import assert from 'node:assert/strict';
import { buildSystemPrompt, validateOutput } from '../lib/dialogue.mjs';

const asked = (q, opts) => validateOutput(q, { noBinary: true, noClosed: true, noCompound: true, ...opts }).reasons.join(' | ');

test('the enquiry and brainstorm system prompts state the form rules', () => {
  for (const brainstorm of [false, true]) {
    const p = buildSystemPrompt('METHOD', '', brainstorm);
    assert.match(p, /begin with what, how, where, when, who or which/);
    assert.match(p, /Never offer a choice between two options/);
    assert.match(p, /never join a second on with "and"/);
  }
});

test('the guard refuses each form the line names', () => {
  assert.match(asked('Which box is heavy, or is it the lid?'), /choice between two options/);       // "is it X, or Y?"
  assert.match(asked('What would you want the lid shut rather than open for?'), /choice between two options/);   // "X rather than Y"
  assert.match(asked('Which one do you mean: the lid or the box?'), /choice between two options/);   // two things after a colon
  assert.match(asked('Which box do you keep, and where do you keep it?'), /second question/);   // joined on with "and"
  for (const opener of ['Is', 'Are', 'Do', 'Does', 'Can', 'Would']) assert.match(asked(`${opener} the lid stay shut for you?`), /yes or no/, opener);
});

test('the words it lets a question begin with pass the closed-question check', () => {
  for (const opener of ['What', 'How', 'Where', 'When', 'Who', 'Which']) assert.ok(!/yes or no|no question word/.test(asked(`${opener} keeps the lid shut for you`)), opener);
});
