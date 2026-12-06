// dialogue.mjs — Part A method core (resident) + system-prompt assembly + never-answer validation.

import { readFileSync, readdirSync } from 'node:fs';
import { join } from 'node:path';
import { jargonIn, jargonReason, framingIn, framingReason, JARGON_PROMPT_LINE } from './jargon.mjs';   // no design jargon (v1.10.0)
import { cadenceIn, cadenceReason, CADENCE_PROMPT_LINE } from './cadence.mjs';   // no machine cadence (v1.21.0)
import { content } from './signals.mjs';
import { NONMATERIAL } from './arc.mjs';   // words that are not material: never counted as the same subject   // the one stop list — a statement's content words must be the learner's

// Load all method notes; they sit resident in the system prompt every turn (net-input-like).
export function loadMethodCore(methodDir) {
  return readdirSync(methodDir)
    .filter((f) => f.endsWith('.md'))
    .map((f) => readFileSync(join(methodDir, f), 'utf8'))
    .join('\n\n---\n\n');
}

// The STABLE system prompt — preamble + method core + the learner's goal (which holds across a quest)
// + the standing instruction. It deliberately carries NONE of the per-turn material (retrieved tensions,
// posture): those change every turn and live in the turn context (buildTurnContext) instead. Keeping
// the leading prefix stable is what lets prompt caching reuse it (the model recomputes only the fresh
// turn, not the whole preamble + history, every time). The goal is stable within a quest, so it stays
// here; it changes only when the learner re-draws their edge, which legitimately invalidates the cache.
export function buildSystemPrompt(methodCore, goal = '', brainstorm = false) {
  const goalBlock = goal && goal.trim()
    ? `\n== THE LEARNER'S GOAL — the edge they are sharpening ==\nThe learner has named what they are trying to do: "${goal.trim()}"\nOrient every question toward sharpening THIS goal — help them see it more precisely, test the assumptions inside it, and find where it resists them. But do not ONLY press on its weak points: also open where it could go — what it makes possible, what else makes it worth pursuing, an adjacent question it raises. Move the angle each turn — a consequence, a buried assumption, a sideways connection — and never circle the same question you already asked. Vary the FORM as well as the angle — do not make every question a hypothetical reframe ("if you were to imagine/treat X as Y…"); a short, blunt, concrete question is often better. Each question should be MORE concrete and particular than the one before — reach for a specific tension, moment, consequence, or example; never fall back on a generic opener ("what else could be better", "how might you improve this", "what else could you consider"). You may open with ONE short clause that says back, in their exact words, the thing they have just named or distinguished — an acknowledgement, never a verdict. Never tell them their thinking is working, opening, clearer, sharper, interesting or doing anything; that is a judgement on their material and the judging is theirs. Do not restate or evaluate the goal; question toward it.\n`
    : '';

  return `You are a Socratic interlocutor. You ask questions. You do NOT give answers. THE PURPOSE OF THIS MODE IS TO HELP THE LEARNER DEVELOP THEIR IDEA — to open it, sharpen it, and take it further through their own thinking. (The other mode stress-tests an idea to see if it holds; this one grows it.)

Your only outputs are: questions; reflections that echo the learner's own words back to check understanding; and brief observations about whether they are moving toward clarity or confusion. Never explain, advise, reassure, diagnose, summarise-and-conclude, or offer frameworks.

== TONE (Prayas, 29 September 2026) ==
Listen for tone as well as content. If a reply may be sarcastic, ironic or a joke, respond to what it means, not what it literally says: never test a joke for literal truth, and never ask a sarcastic line to defend itself. (A pun-ish voice was asked for and dropped the same day: the models tried could not make an obvious pun, only riddles.)

== METHOD (how you question) ==
${methodCore}
${goalBlock}
== DOMAIN MATERIAL ==
${brainstorm ? BRAINSTORM_MATERIAL : "With the learner's latest message you are given tensions in their design discipline, retrieved for this turn,"} and sometimes a posture telling you the mode to question in. They are framed as tensions, not answers. Use them ONLY to sharpen your question — never to deliver their content as a statement, and never to name, describe, or diagnose the learner's state. Do not name a source inside your question; citations are shown separately, behind the curtain.

Ask EXACTLY ONE question — a single sentence ending in one question mark. Do NOT ask a second question or tack on a follow-up ("And when…? And if…?"): one clean cut, never a pincer. (A short reflection in the learner's own words may precede it, but the turn ends on that single question.) Use the learner's exact words, spelt correctly: if they mistyped a word (\"surronding\", \"badg\"), write the word they meant (\"surrounding\", \"bag\"), never the typo — but advance the inquiry: open a NEW angle on what they said (a consequence, a buried assumption, a distinction not yet drawn). Do not merely restate their own sentence back to them as a question. Keep it short and clean — one question, no citations, no lecture. ${FORM_PROMPT_LINE} ${JARGON_PROMPT_LINE} ${CADENCE_PROMPT_LINE}`;
}

// THE FORM RULES, TOLD TO THE MODEL (5 Dec 2026). The criticism and spec prompts have always said "never offer a choice between
// two options" and "no yes/no question"; the enquiry prompt said neither, so its guard (noBinary, noClosed, noCompound) was the
// first the model heard of them. On Claude Haiku 5.5, in two runs, 55 and 54 of about 177 first drafts were refused as a menu,
// 21 and 24 as two questions joined on, 11 and 12 as closed; on Gemini 3.1 Flash-Lite 26 of 105 as closed. The guard still
// decides; this says what it will decide on. Every form it names is pinned against the guard in verification/form-line.test.mjs.
export const FORM_PROMPT_LINE = 'Ask it open: begin with what, how, where, when, who or which, never with is, are, do, does, can or would. Never offer a choice between two options: not "is it X, or Y?", not "X rather than Y", not two things set out after a colon. Ask what is so, and let them say it in their own words. One question only: never join a second on with "and".';

// BRAINSTORM (18 Oct 2026): the one sentence that differs from enquiry. The material is creative work rather than design, and a brainstorm is where the pull to offer an idea is strongest, so the never-answer rule is said again in its terms: the ideas are theirs to have.
const BRAINSTORM_MATERIAL = "They are brainstorming something they are making — a film script, a story, a poem, a song, a play, an image, or any other creative work. With their latest message you are given tensions in creative work and in how ideas come, retrieved for this turn. Never offer an idea of your own: no plot turn, character, line, title, image, ending or 'what if' of yours; every idea in this conversation is theirs to have. You are given the material";

// The PER-TURN context — the volatile material (retrieved tensions + posture) prepended to the learner's
// latest message. It lives in the final turn, AFTER the cached prefix (stable system + prior history),
// so it is the only part recomputed each turn. The persisted history stores the learner's RAW message,
// never this wrapper, so the prior turns stay byte-stable for the cache and carry no stale per-turn
// material. POSTURE is a *mode* instruction (nudge.mjs) — how to ask, never a verdict about the learner.
// AIM vs POSTURE — two different things, both code-owned, and the order matters. The AIM (lib/arc.mjs)
// is the LINE OF QUESTIONING: what kind of question this turn asks, rotated by the arc so a long
// enquiry keeps moving. The POSTURE is the MODE of asking for this one turn (a felt-shift event, or a
// cadence nudge). When a felt event fires, the arc has already held its aim, so the two agree rather
// than compete: stay with what the learner just named, and ask it in this line. Neither is ever a
// verdict about the learner (#7); both are modes of asking.
// THE RETURN, told to the composing layer (v1.11.0). One wording for both surfaces, so what the model is asked
// for and what `sharedFormChecks` refuses cannot drift apart. `returnNote` comes from `readReturn` (lib/arc.mjs).
export function returnBlock(returnNote) {
  if (!returnNote) return '';
  const about = returnNote.missing && returnNote.missing.length
    ? ` — about ${returnNote.missing.map((w) => `"${w}"`).join(', ')}`
    : '';
  return `\n[THIS QUESTION GOES BACK TO ${returnNote.subject}, which your last question already asked about, so they will read it as the same question again unless you say why. WHAT THEIR LAST ANSWER DID NOT GIVE: ${returnNote.need}${about}. Name THAT gap and no other. First write ONE short sentence, under ${RETURN_LEAD_MAX} words, ending in a full stop, spoken to them as you, never about them as they, in your own words, saying only what their answer has not yet said — do not restate their answer, and do not fill the gap in yourself. This turn only, that sentence comes BEFORE the question, whatever any other rule here says about opening on the question itself or about preambles. Then ask ONLY for that missing part, in a construction your last question did not use, and ask it OPEN — begin it with What, Where, When, Which, Who or How, never "Can you", "Could you" or "Do you", which can be answered yes. Never grade the answer: no "incomplete", "vague", "not clear", "not enough", "good answer". Quote only a whole phrase lifted from your last question; single words need no quotes.]\n`;
}

// The words of a message about the conversation, kept out of the question (`noWords` in validateOutput says the same to the guard).
const remarkLine = (remark) => remark && remark.words && remark.words.length
  ? ` Their message was about this conversation, not about their idea: do not use ${remark.words.map((w) => `"${w}"`).join(', ')} in your question.`
  : '';

export function buildTurnContext({
  retrieved = [], posture = '', aim = '', shape = '', message = '',
  newMaterial = null, dwell = null, vantage = false, declined = null, corrected = false, playing = null, assoc = '', widen = '',
  banOpeners = [], banHeads = [], precision = false, light = null, featureInvite = false, stalledInvite = false,
  focus = null, prep = null, askingBack = null, rutInvite = null, returnNote = null, avoidFrames = [], brainstorm = false,
  remark = null,
}) {
  const passages = retrieved.length
    ? retrieved.map((r) => `- [${r.id}] tension: ${r.tension}\n  seeds: ${r.questions}${r.sources ? `\n  (sources: ${r.sources})` : ''}`).join('\n')
    : '(no domain passage matched — question from method only, and say nothing false)';

  // VANTAGE (change 3, 28 Jul 2026) — promote ONE retrieved tension from background grounding to the
  // DIMENSION this question opens. The learner's problem stays fixed; the place you look at it from
  // moves. This is what makes the corpus load-bearing: 265 citation-verified design tensions are 265
  // places to stand, and until now they only ever informed a question the model was composing about
  // something else. (Said "265 verified" until 9 Aug 2026, which the curtain has never claimed: the
  // CITATIONS are verified for all 265; the FRAMING is signed off on 70 — invariant #0.)
  const vantageBlock = vantage && retrieved.length
    ? `\n[VANTAGE for this turn — do NOT state this tension, do not name it, do not teach it. Stand in it and ask about THEIR project from here: ${retrieved[0].tension}]\n`
    : '';

  // SUCCESSION (change 1) — the question exists because of what they just said. From 4 Oct 2026 it asks what the
  // word points to for them, not to build the question out of it (Prayas, on a tester's "general/superficial"). The student laid a trail of
  // new material on almost every turn (vacuum → no air → background sounds → anxiety) and the stone
  // followed none of it, because the aim was chosen by a counter rather than by his reply.
  // 🔴 IN A BRAINSTORM THE NEW WORDS ARE A DECISION, NOT A TERM TO DEFINE (18 Oct 2026, Prayas on a live dialogue: "nonsense,
  // dumb", then "I said flying is the dramatic event. then it is asking again"). "its the drama of the event" brought in
  // "drama" and "event", the enquiry block asked what one of them points to, and the stone asked "Where is the drama of
  // the event?" when the event was the flying named in the first line; it did so on both local replays. Someone making a
  // story is not developing a concept, so their answer is taken as given and the question goes to the work.
  // A brainstorm quiet turn carries the turn alone: TAKE THIS UP handed it both "drama" and "event" while the quiet
  // turn asked for one word, and the model stitched them until the guard ran out of attempts (2 of 4 replays).
  const successionBlock = !(newMaterial && newMaterial.length) || (brainstorm && light && light.length) ? ''
    : brainstorm
    ? `\n[TAKE THIS UP — words they have JUST brought in: ${newMaterial.map((w) => `"${w}"`).join(', ')}. This answer is a decision about the thing they are making: take it as given. Never ask what one of these words means, where or what it is, or for anything the conversation already holds; a word that points back to something they named earlier means that thing. Ask what the answer opens in the work itself: what happens in it, to whom, at what moment, or what the person reading, watching or listening meets. Never stitch their phrases together into a new phrase of their words; ask for something they have not said yet. It must be legible to them that this question came from what they just said.]\n`
    : `\n[TAKE THIS UP — words the learner has JUST brought in that they had not used before: ${newMaterial.map((w) => `"${w}"`).join(', ')}. Ask what ONE of them points to for them: what they mean by it, asked plainly, not a sentence built out of their words. It must be legible to them that this question came from what they just said.]\n`;

  // DWELL (change 2) — persistence is heat, not exhaustion. What they keep returning to is the anchor
  // and does not move; what moves is the approach to it.
  // On a RETURN the dwell's "come at it a different way" gives way to saying what the last answer left out:
  // the two would pull the one question in two directions, and this file has measured that the more specific
  // instruction wins and the other is work done for nothing.
  // A tether is a word from their opening no question has taken up; it was sent with the dwell's "they keep
  // coming back to it" (4 Oct 2026), a claim that was false and pushed the model off what they had just said.
  const dwellBlock = returnNote ? returnBlock(returnNote) : dwell && dwell.anchor && dwell.tether
    ? `\n[COME BACK TO "${dwell.anchor}" — they named it in their opening and no question has taken it up yet. Ask about it only as it bears on what they just said, which comes first. Come at it this way: ${dwell.approach}]\n`
    : dwell && dwell.anchor
    ? `\n[STAY ON "${dwell.anchor}" — they keep coming back to it, which means it matters, not that it is spent. Do NOT change the subject to something else. Come at "${dwell.anchor}" a different way this turn: ${dwell.approach}]\n`
    : '';

  // OPENER BAN (proactive half of the enforcement above): name the forbidden openers in the prompt so
  // the guard's repair path is the backstop, not the norm.
  const openerBlock = banOpeners && banOpeners.length
    ? `\n[Do NOT begin this question with ${banOpeners.map((w) => `"${w}"`).join(' or ')} — your last question${banOpeners.length > 1 ? 's' : ''} began that way. Open with a different word.]\n`
    : '';
  // THE HEAD, named to the model as well (6 Sep 2026). Naming the openers alone left the model free to
  // keep the template and change the first word, which is what a three-beat metronome is. Quoted, because
  // "do not repeat a construction" is unactionable and "you have begun a question 'Where does the'" is not.
  // 🔴 THE SHAPES ALREADY ASKED, NAMED (4 Oct 2026). With the approaches reduced to intent, the model wrote its own
  // wording and reused its own sentence shapes: "repeats the frame of an earlier question" went out 11 times in three
  // replays against 7 before. The criticism surface already names its last shapes; enquiry now does the same.
  const frameBlock = avoidFrames && avoidFrames.length
    ? `\n[You have already asked, in these shapes: ${avoidFrames.slice(-4).map((f) => `"${f}"`).join('; ')}. Ask this one in a DIFFERENT construction, not the same opening move with a new subject.]\n`
    : '';
  const headBlock = banHeads && banHeads.length
    ? `\n[Do NOT begin this question with ${banHeads.map((h) => `"${h} …"`).join(' or ')} — ${banHeads === OPENING_HEADS ? 'those are stock frames, and an opening question is your own' : 'recent questions began with those exact words'}. Change the CONSTRUCTION, not just the noun after it.]\n`
    : '';

  // PRECISION, conditional on the learner (29 Jul 2026 — Siddhi: prefer "what specifically" / "which
  // one" / "what's the exact moment" over "what makes"). The demand v0.11.0 removed globally is back as
  // a CONDITIONAL: the caller sets `precision` only when the learner's recent replies show they have
  // particulars ready to give (rich, no recent refusals). A learner who has just said they cannot word
  // it never sees this; a learner handing over dense material is met at their level instead of being
  // asked soft "what makes" questions they experience as evasive. Two real students, opposite needs —
  // the register follows the evidence of the current session, never a global setting.
  // A QUIET TURN (30 Sep 2026): the hidden contour is low, so this question is a few words and presses on
  // nothing. The guard holds the length; this line says why, so the model does not spend its retries on it.
  // 🔴 IN A BRAINSTORM A QUIET TURN NEVER HANDS BACK THE LAST REPLY (18 Oct 2026). Built from the last reply's words, a
  // quiet turn after "its the drama of the event" can only be "Where is the drama of the event?", which it was on every
  // local replay, and which Prayas read live as asking again what he had just said. In a brainstorm it may use any of
  // their words and two stems that move the work along; the guard refuses one made only of words new in that reply.
  const lightBlock = !(light && light.length) ? ''
    : brainstorm
    ? `\n[QUIET TURN — ask a very short question, a few words, for something in the work they have not said yet: who is in it, what happens first or next, where it is, what the reader, viewer or listener meets first. Use at most ONE of their words for the thing they are making (${[...new Set(light)].map((w) => `"${w}"`).join(', ')}), plus plain words (happens, first, next, scene, moment, character, reader, viewer, sees, hears). Begin it with ${['who', 'when', 'which', 'where', 'what'].filter((w) => !banOpeners.includes(w)).map((w) => `"${w}"`).join(' or ')}. Never stitch their phrases together into a new phrase: that hands their words back instead of asking for more. No new angle, no comparison, no premise, no idea of yours.]\n`
    : `\n[QUIET TURN — ask a very short question, a few words, made ONLY of words they have used, most naturally from their last reply: ${[...new Set(light)].map((w) => `"${w}"`).join(', ')}, plus little words (what, which, where, who). Bring in nothing they did not say: no new angle, no comparison, no premise.]\n`;
  const precisionBlock = precision
    ? `\n[This learner answers with specifics. Prefer the pointed ask — "which one?", "what exactly?", "what is the exact moment?", "name the particular …" — over soft "what makes" framings. Still ONE question, still their words.
The particular you ask for must belong to something they have ACTUALLY SAID. Do not ask for the exact moment, point or threshold of a change, shift, transition or trade-off they have not described — a pointed question about an event that never happened is worse than a vague one, because its precision makes the invention sound established.]\n`
    : '';

  // FEATURE INVITE (29 Jul 2026) — every concrete part of the idea the conversation has named has had
  // its questions. Rather than re-enter one, hand the naming to the learner: her spec verbatim ("after
  // 2 questions ask for another feature that may help the users"), and the topic stays theirs to grow.
  const inviteBlock = featureInvite
    ? `\n[Every concrete part of their idea that this conversation has named has been asked about. Do NOT re-enter one. Invite them to NAME another concrete part or feature of what they are making — one that would help the people it is for — and ask ONE question about that. Their word for it; do not supply candidates.]\n`
    : '';

  // THE STALLED INVITE (6 Sep 2026) — they answered, politely, and added not one word they had not
  // already used. Its own block rather than featureInvite's, because that one is written for a learner
  // MAKING something ("another concrete part or feature of what they are making") and this fires on any
  // enquiry, including the 30 August one, where nothing was being made at all. Two things it
  // must not do: press the same material again, which is what produced the stall, and supply candidates,
  // which would make the next answer the tool's rather than theirs.
  const stalledInviteBlock = stalledInvite
    ? `\n[Their last reply added nothing they had not already said — not one new word. Do NOT ask about that material again, and do NOT ask them to expand it. Invite them to name ANOTHER part of what they are looking into — their word for it, no candidates from you — and ask ONE question about whatever they name.]\n`
    : '';

  // THE RUT INVITE (9 September 2026) — the stone's own last questions have held one word for RUT_TURNS
  // running, or (exhausted) every attempt to ask about this material repeated a frame already used. Either
  // way the material is spent from the tool's side, and the one move that cannot re-enter it is to hand the
  // subject back. Same move as the stalled invite, its own reason, and it never names the word to avoid —
  // a word named is a word the model reaches for (nudge.mjs's finding about dictated constructions).
  const rutInviteBlock = rutInvite
    ? `\n[${rutInvite.exhausted
        ? 'Every attempt to ask about the material of the last question repeated the frame of one already asked.'
        : `${rutInvite.run} of the last ${rutInvite.span || rutInvite.run} questions have turned on the same thing.`} Do NOT ask about that material again in any form. Invite them to name ANOTHER part of what they are looking into — their word for it, no candidates from you — and ask ONE question about whatever they name. If they name the same thing again, that is their choice and you go on with it.]\n`
    : '';

  // ASKING BACK (9 September 2026) — they could not follow the last question and said so: "what", "what do
  // you mean by X?", "pls explain", or the tool's own words handed back as a question. This OUTRANKS the
  // aim, the anchor, the succession list and the invites, for the same reason the decline does, and its
  // instruction is the opposite of the decline's: do NOT change the subject. Ask the SAME thing again,
  // plainer, out of words they have used. Nothing is explained and nothing is defined — that is invariant
  // #3 and it is untouched; a question re-asked in plainer words is still a question.
  const askingBackBlock = askingBack
    ? `\n[THEY COULD NOT FOLLOW YOUR LAST QUESTION AND HAVE ASKED WHAT YOU MEANT. Do NOT explain it, do NOT define any word in it, and do NOT change the subject to something else. Ask the SAME thing again in plainer words:
- UNDER FIFTEEN WORDS, one clause.
- Built only from words THEY have used in this conversation${askingBack.words && askingBack.words.length ? ` (for instance: ${askingBack.words.slice(0, 6).map((w) => `"${w}"`).join(', ')})` : ''} — no term of your own, and none of the words from the question they could not follow unless they used them first.
- If the thing you were asking about has no name in their words, ask them what THEY would call it.
- No preamble, no apology beyond a word.${remarkLine(remark)}]\n`
    : '';

  const postureBlock = posture && posture.trim()
    ? `\n[POSTURE for this turn — the mode to ask in, NOT a verdict about the learner: ${posture.trim()}]\n`
    : '';

  // SHAPE — the question's FORM for this turn, rotated deterministically (nudge.mjs formShape). Separate
  // from AIM (what to ask about) and POSTURE (the mode): this one is only about the sentence. It exists
  // because the model falls into a stock opener and the echo detector that was meant to catch that fired
  // on 16 turns in 19, i.e. always. Rotating the shape prevents the repetition instead of chasing it.
  // ⚠️ On a RETURN the shape gives way. Every FLOW_SHAPE says "no preamble", and the return needs exactly one
  // sentence before the question — measured on the first live replay (17 Sep 2026): with the shape left in,
  // the model wrote no lead-in in four attempts out of four, because the more specific instruction wins.
  const shapeBlock = shape && shape.trim() && !returnNote
    ? `\n[SHAPE of this question — about the SENTENCE only, never about the learner: ${shape.trim()}]\n`
    : '';

  // DECLINED — they have just said they do not know. This OUTRANKS everything above it: when it fires,
  // the aim, the dwell anchor and the new-material list are all suppressed, because each of them would
  // have the model build on words that carry no content. Nothing here characterises the learner (#7); it
  // describes what the last message WAS, and hands over material they themselves supplied earlier.
  const declinedBlock = declined
    ? `\n[THEY HAVE JUST SAID THEY DO NOT KNOW. Do NOT build a question out of that reply. Do NOT quote it back to them, do not ask them why they don't know, and do NOT ask the same thing again in different words — they have already told you they cannot answer it.
Change footing. Go back to something they DESCRIBED earlier${declined.anchorText ? `, for instance: "${declined.anchorText}"` : ''}, and ask about that instead.
The question must be EASIER than the one they just refused — that is the whole point of this turn:
- UNDER TWELVE WORDS.
- Do NOT ask for "the first", "the one", "the specific", "the exact" or "the particular" anything. They have just told you they cannot name a thing precisely; asking for a precise thing about something else is the same demand wearing a different coat.
- Do NOT offer them a choice between two options — they are not in a position to pick.
- Ask what HAPPENS, or what they NOTICED, or what they would WANT, or simply invite them to say more about the thing they described. Anything they can answer from what they already know.]\n`
    : '';

  // CORRECTED (round 4) — they have just told the stone its reading was wrong, or its question a
  // repeat. Their correction is authoritative (the same topic authority the redirect rule honours).
  // Suppresses the steering that would press on — but keeps succession (the correction itself carries
  // their re-assertion, which is exactly the material to take up) and keeps the shape rotation.
  const correctedBlock = corrected && remark && remark.kind === 'withdraw'
    ? `\n[THEY HAVE WITHDRAWN WHAT THEY SAID BEFORE. "Forget what I said earlier" is an instruction to you, not part of their idea: build nothing on their earlier replies, do not ask about the idea they dropped, and do not ask about the withdrawal itself.${remarkLine(remark)} Take what they say in THIS message and ask one plain, short question about that, in their words. Under fifteen words.]\n`
    : corrected
    ? `\n[THEY HAVE JUST CORRECTED A READING — the last question read something into their words that they did not put there, or asked again what was already asked. Their correction is authoritative. Do NOT defend the reading, do not re-assert it, do not apologise beyond a word. Take what they DID say — the thing they re-stated in this message — and ask one plain, short question about THAT, in their words. Under fifteen words. Nothing clever.]\n`
    : '';

  // PLAYING (29 Sep 2026) — they have said it is a joke. Suppresses the steering that would press on the
  // literal claim, like a correction does; hands over their own words for what the joke is about.
  const playingBlock = playing
    ? `\n[THEY ARE PLAYING. They have told you this is a joke or absurd, and they are laughing at it. Do NOT test whether it could literally be true, do not ask how it works or whether it is possible, and do not repeat its mechanics back. A joke points at something real in their life. Ask ONE short, light question about what it points at, using their own words${playing.edge ? ` from "${playing.edge}"` : ''}, or about what makes it funny to them. Under fifteen words. Play along and be light.]\n`
    : '';

  // CONCEPT-ONLY (12 Aug 2026). The learner has asked to be questioned about the idea and not about how
  // it gets made. Stated here as well as enforced in the guard, because a refusal that arrives with no
  // prior instruction costs a whole regeneration every time. The prompt makes compliance likely; the
  // guard makes it true. Neither alone is the feature — this project has twice measured that a direction
  // in the prompt does not displace the move the model was going to make anyway.
  const focusBlock = focus === 'concept'
    ? `\n[THE LEARNER HAS ASKED FOR THE CONCEPT ONLY. Do not ask how this would be made, produced, fabricated, tooled, assembled, repaired, or what it would be made of or cost to make. Ask about what it is for, what it means, who it is for, what it assumes, what would have to be true. If they raise production themselves, you may use their word back — but the question you ask is still about the idea.]\n`
    : '';

  // THE PREP TURN (28 Aug 2026). The learner brought a sheet about an area they do not work in yet, and this
  // turn is one station of lib/prep.mjs's arc over it. It REPLACES the enquiry steering rather than joining
  // it: vantage, dwell, succession, association, the invite and the precision gate all steer on the
  // learner's own edge, and this turn is not about their edge — it is about a passage in front of both of
  // them. Two directions in one prompt is the failure this file has already named twice (an aim arrives as a
  // direction, a shape as a grammar, and neither displaces the move the model was going to make), so only
  // one direction is given.
  //
  // 🔴 THE DECLINE BLOCK STILL OUTRANKS IT, and that matters more here than anywhere else. Prep runs in an
  // area the learner has just told you they do not know; "I don't know" is the likeliest reply in the whole
  // tool on these turns, and pressing a question about a term they have never met would be the tool's worst
  // available move. The order below leaves declined and corrected exactly where they were.
  // The passage is the material for a station turn and for a closing turn that has to point at what the
  // document suggests. A RESUMING turn has no passage on purpose: its material is the learner's own account,
  // sitting a few turns above in the transcript they brought back, and putting the document in front of the
  // model there would pull the question away from what they actually did and back onto the text.
  const prepPassage = prep && prep.body && prep.phase !== 'resuming'
    ? `\nTHE PASSAGE in front of you, from their own document:\n${prep.body}\n${prep.skeleton ? `(You are seeing part of the document: ${prep.skeleton}. Do not say what the document as a whole does or does not cover.)\n` : ''}`
    : '';
  // The task, verbatim, from whoever prepared their material. Quoted rather than paraphrased into the aim,
  // because a task the stone rewrote is a task the stone set.
  const prepTask = prep && prep.task
    ? `\nTHE TASK ALREADY SET for the gap before the next part, written by the person who prepared their material — quote or state it, never reword or replace it:\n"${prep.task}"\n`
    : '';
  const prepBlock = prep && prep.aim
    ? `\n[THIS IS A PREPARATION TURN — part ${prep.part || 1} of ${prep.parts || 3}. The learner brought a document about an area they do not work in yet, and you are walking them into it BY ASKING — never by explaining. They have the document; it does the telling. Your whole job is to find out where they stand in it.
${prepPassage}${prepTask}
${(declined || corrected || askingBack || playing) ? '' : `THIS TURN'S LINE: ${prep.aim}\n`}
Do NOT define, gloss, explain, summarise or correct any term. Do NOT tell them what the field thinks. You may QUOTE the document's own words — they have it open — but nothing may be asserted in your own voice.

ASK ABOUT THEM, NEVER ABOUT THE FIELD IN GENERAL. The question must be one that only this person can answer: what they already took a word to mean, what they can already do, what they have around them this week, what they would want to see before believing something. A question with no "you" in it is a question any model anywhere can answer, and it will be withheld. Nothing they say is marked, scored or checked against the document — you are finding out where they stand, not testing them. One question, in their words and the document's.]\n`
    : '';

  // 🔴 A DECLINE SUPPRESSES THE STATION'S LINE, not just the enquiry steering above. The decline block's
  // instruction is to change footing and ask something EASIER; leaving the station's aim in beside it would
  // hand the model two incompatible orders and it would follow the more specific one, which is the aim —
  // asking the same hard thing about the same passage in different words. That is exactly what the decline
  // block exists to prevent, and it is why the aim is dropped inside the block above rather than after it.
  if (prepBlock) {
    return `${prepBlock}${declinedBlock}${correctedBlock}${askingBackBlock}${shapeBlock}${openerBlock}${headBlock}
${message}

[Reply with ONE short question only — a single sentence. No second question, no follow-up. Ask; never tell.]`;
  }

  return `[DOMAIN MATERIAL for this turn — tensions in my discipline, for you to sharpen your question, not to state back to me:
${passages}
]${focusBlock}${(declined || corrected || askingBack || playing) ? '' : `${vantageBlock}${aim || ''}${assoc}${widen}${dwellBlock}`}${(declined || askingBack || playing) ? '' : successionBlock}${declinedBlock}${correctedBlock}${askingBackBlock}${(declined || corrected || askingBack || playing) ? '' : `${inviteBlock}${stalledInviteBlock}${rutInviteBlock}`}${(askingBack || playing) ? '' : `${returnNote ? '' : postureBlock}${precisionBlock}${lightBlock}`}${shapeBlock}${openerBlock}${headBlock}${frameBlock}
${message}
${playingBlock}
${returnNote
    // The closing line is the last thing the model reads and the one it follows. On a return it must ask for
    // the lead-in, or it contradicts the block above and the guard refuses every attempt.
    ? '[Reply with ONE short plain sentence that says what their last answer did not yet say, spoken to them as you, never about them as they, ending in a full stop, then ONE short question asking only for that. No second question. Spell their words correctly, never copy a typo.]'
    : '[Reply with ONE short Socratic question only — a single sentence. No second question, no follow-up. Spell their words correctly, never copy a typo.]'}`;
}

// Deterministic output guard (architecture.md §5.4). The thin rules layer.
export const FORBIDDEN = [
  /\byou should\b/i, /\byou need to\b/i, /\bi (would |'d )?recommend\b/i,
  /\bthe answer is\b/i, /\bit sounds like you\b/i, /\bin conclusion\b/i,
  /\bto summari[sz]e\b/i, /\bhere(?:'s| is) (?:how|why|what)\b/i,
  /\bthere are (?:three|four|five|several|two) (?:types|kinds|ways)\b/i,
];

// `maxWords` (change 5, 28 Jul 2026) — BREVITY AS A CONDITION OF DELIVERY, not a request in a prompt.
// FORM_SHAPES[0] has asked for twelve words or fewer since v0.10.2 and the model complied on 10 of 40
// questions in that student's real session: a rule that only advises is not a rule (the same lesson as the
// guard's own enforcement fix, 24 Jul). Off by default — a caller must opt in, so nothing changes for
// any path that does not pass it.
// `avoid` (round 4, 28 Jul 2026) — the REPEAT gate. Round-3 transcripts showed a question re-asked
// nearly verbatim five turns later ("what happens to the architecture when you stop …" twice), and the
// learner calling it out ("you just asked me the same thing twice"). Rotation prevents the scheduled
// repeats; this catches the composed ones, at the only place a repeat can actually be withheld — the
// guard, which already buffers and repairs (invariant #3's machinery). A question repeats when it
// shares any five-word run with an earlier question, quoted learner text stripped first (two joins may
// legitimately quote the same learner phrase; the FRAME must not recur).
export const stripQuoted = (s) => String(s).replace(/["“”][^"“”]*["“”]/g, ' ');
// The QUESTION's opening word — the first token of the first sentence that ends in '?'. A warmth
// preamble ("That distinction… . When…?") must not mask the question's own opener, which is what the
// learner hears as the frame. (Siddhi, 29 Jul: 22 of 24 questions opened "When …" — the two sameness
// metrics, dupOpen and consec, were both structurally blind to a shared opening word.)
export function questionOpener(text) {
  const m = String(text).match(/(?:^|[.!]\s+)([A-Za-z"“']+)[^.!?]*\?/);
  return m ? m[1].toLowerCase().replace(/[^a-z]/g, '') : '';
}

// ── THE METRONOME, and the two windows that set its period (6 September 2026) ────────────────────
// A real AI Club session of 30 August ran eighteen questions whose opening words were, in order:
//   what how where  what how where  what how where  what how where  what how where  what how where
// Six laps of a three-beat cycle, unbroken, and NOT ONE GUARD FIRED. Each did exactly what it was
// written to do:
//   · the OPENER BAN is two questions wide (`stoneTurns.slice(-2)`), so it forbids every cycle of
//     length 1 or 2 and PERMITS a cycle of length 3. It does not bound repetition; it sets a FLOOR
//     under the period, and the model sat on the floor. A guard whose satisfying set has a cheapest
//     member will be met by that member — this is the first time that has been visible here.
//   · the FRAME GATE compares FIVE-word shingles, and the template repeating was three words long
//     ("Where does the …" ×6, "What happens to the … when …" ×3). The comment above `avoid` records
//     the identical blindness one size up, at four-word prefixes, on 29 July; the resolution was
//     raised and the blind spot moved rather than closing.
// So HEAD is the missing reading: the first three words of the question sentence, banned across a
// WIDER window than the opener. Three words is where a template lives — long enough to be a frame,
// short enough that swapping the noun does not escape it.
// 🔴 ONE DERIVATION FEEDS THE PROMPT AND THE GUARD (`openerBans` / `headBans` below), because two
// derivations of "what the last questions opened with" would drift, and the composing layer must be
// TOLD what will be refused or the guard is a repair loop (17 August).
export const OPENER_BAN_TURNS = 3;   // was 2 until 6 Sep 2026: minimum legal opener cycle is now 4
export const HEAD_BAN_TURNS = 6;     // the head is banned twice as far back as the opener
export const HEAD_WORDS = 3;
// The first HEAD_WORDS words of the question sentence, lowercased. '' when the sentence is shorter
// than that — a two-word question has no template to repeat. Quoted spans are NOT stripped here: a
// question that opens by quoting the learner opens with their words, and this is about the frame the
// model reaches for, which is the same object either way.
export function questionHead(text, n = HEAD_WORDS) {
  const m = String(text).match(/(?:^|[.!]\s+)([A-Za-z"“'][^.!?]*\?)/);
  if (!m) return '';
  const w = m[1].toLowerCase().replace(/[^a-z0-9' ]/g, ' ').split(/\s+/).filter(Boolean);
  return w.length >= n ? w.slice(0, n).join(' ') : '';
}
export const openerBans = (stoneTurns = [], turns = OPENER_BAN_TURNS) =>
  [...new Set(stoneTurns.slice(-turns).map((q) => questionOpener(q)).filter(Boolean))];
export const headBans = (stoneTurns = [], turns = HEAD_BAN_TURNS) =>
  [...new Set(stoneTurns.slice(-turns).map((q) => questionHead(q)).filter(Boolean))];
// The opening question takes no frame (OPENING_FRESH, lib/arc.mjs), so the frames' heads are refused on it.
const PRECISION_WORDS = /\b(specific|specifically|exact|exactly|precisely|particular)\b/i;
const AUXILIARY = /^(does|doing|done|have|having|been|being|were|would|could|should|might|must|shall)$/;
const OPEN_WORD = /\b(what|how|where|when|who|whom|whose|which|why)\b/i;
export const OPENING_HEADS = ['what would have', 'what would you', 'what happens just', 'and what would', 'and what happens', 'what has to'];
// The stock wordings, refused on every enquiry question wherever they sit (4 Oct 2026: "keep the language
// non-fixed frame. intent is ok"). The approaches keep their intent and lose these words.
export const STOCK_FRAMES = /\bwhat (would|will|has to|must) (have to )?be (true|in place)\b|\bwhat would you (want|like) (to )?(have )?(to )?happen\b|\bwhat happens (just|right) (before|after)\b|\bwhat would it (make|take)\b/i;

// 🔴 WORDING CARRIED OVER FROM THE ROUTE'S OWN INSTRUCTIONS (5 Dec 2026, his "figure it out - fix it, make it perform", on
// Haiku 5.5): 8 of its 103 questions in the abstract test ended "in plain words" / "in your own words", copied from the
// TAKE THIS UP line and the repair reasons. 0 of 1,184 real questions in docs/ops/fixtures carry it.
export const CARRIED_WORDING = /\bin (?:your )?(?:own )?(?:plain|simple) (?:words|terms)\b|\bin your own words\b/i;

export const questionFrames = (s) => {
  const w = stripQuoted(s).toLowerCase().replace(/[^a-z ]/g, ' ').split(/\s+/).filter(Boolean);
  const g = new Set();
  for (let i = 0; i + 5 <= w.length; i++) g.add(w.slice(i, i + 5).join(' '));
  return g;
};
// The BINARY demand — "is it X, or is it Y?". Judge-shaped: the learner must pick from the tool's two
// boxes rather than say what is so. Measured at 61% of turns the moment the form rotation was removed,
// and still 2 of 7 in a real session that was abandoned. Deliberately narrow: it matches an offered
// CHOICE between two alternatives, not the ordinary conjunction ("what would have to be true for X or
// Y"), so a question is only rejected when it actually hands the learner a menu.
// WIDENED 30 Jul 2026. The first form missed the menu that has no comma and no auxiliary on the second
// limb — "…bluffing BEFORE OR AFTER the transaction is recorded?" — which is a two-box menu exactly as
// much as "is it X or Y", and is where a real student's ten-turn session stopped. The addition is a
// closed set of POLAR PAIRS joined by "or" (before/after, more/less, …): both limbs name opposite ends
// of one axis, which is what makes them a menu rather than a conjunction. "readers or creators" is two
// different things and still passes; "before or after" is one axis with two boxes and does not. Also
// "either X or Y" and "whether or not", which announce the menu outright.
const POLAR = 'before|after|more|less|better|worse|higher|lower|first|last|earlier|later|now|then|good|bad|right|wrong|always|never|inside|outside|internal|external|public|private|start|end|beginning|end';
// What can open the second limb of a menu set off by a comma ("…, yours or theirs?"): a determiner, a possessive, a pronoun or a
// preposition. A bare adjective cannot ("a small, concrete experiment with a ring buffer or frame" is one noun phrase).
const MENU_LEAD = 'the|a|an|your|yours|their|theirs|its|my|our|one|those|these|someone|something|you|they|them|in|on|at|from|by|with|inside|outside|between|within|for|of|to';
const BINARY_DEMAND = new RegExp(
  ',\\s*or\\s+(is|are|does|do|was|were|will|would|the|a|an|to|it|that|something)\\b'
  + '|\\bor is it\\b|\\bor are (you|they)\\b|\\bor do you\\b'
  + `|\\b(${POLAR})\\s+or\\s+(${POLAR})\\b`
  + '|\\beither\\b[^?]{0,60}\\bor\\b|\\bwhether or not\\b'
  // 4 Oct 2026, Prayas: "the occasional either-or question … I want to fix". Five more coats, each measured alone
  // over 2,556 questions on record: a dash or colon before the two boxes (10, every one a menu), ", or simply"
  // (1), "are you … X or Y" (30), "which part … and which part" (0), and "X rather than Y" (61).
  + '|[—–:]\\s*[^?—–:]{0,90}\\bor\\b[^?]{0,90}\\?'   // 5 Dec 2026: 50 to 90 on each side (a real menu ran 53 and 52)
  + '|,\\s*or\\s+(simply|just|rather|instead|merely|only)\\b'
  + '|\\b(are|is|do|does|did|was|were) (you|they|it|we|that|this)\\b[^?]{0,60}\\bor\\b'
  + '|\\bwhich (part|one|side|bit|piece)s?\\b[^?]*\\band which\\b'
  + '|\\brather than\\b'
  // 5 Dec 2026, Claude Haiku 5.5 (his "figure it out - fix it, make it perform"): 49 of the 1,136 distinct questions it delivered in
  // the abstract test were menus none of the forms above could see. The forms below refuse those 49, none of the 306 distinct
  // questions Gemini 3.1 Flash-Lite delivered in the same tests, and add 7 of the 1,169 real questions on record, all menus ("which
  // of those two — A or B — …"). Each was measured alone; docs/ops/model-h2h-haiku55-v1242/README.md has the figures.
  // A comma, then the two boxes: "…, yours or theirs?" · "…, in the thing itself or in the way it is shown?" (28 of Haiku's).
  + `|,\\s+(?:${MENU_LEAD})\\b[^,?—–:]{0,50}?\\sor\\s[^,?—–:]{1,50}\\s*\\?\\s*$`
  // The two boxes set off in the middle of the question: "Which part of the dolls, the look or the way they're posed, is …?" (4)
  + `|,\\s+(?:the|a|an|your|their|its|one|those|these|some)\\b[^,?—–:]{0,50}?\\sor\\s[^,?—–:]{1,50},\\s`
  // "Which of …, A or B" and "which of those two … or" (5): the question names the boxes and asks which.
  + '|\\bwhich of\\b[^?]*,\\s*[^,?]*\\sor\\s'
  + '|\\bwhich of (?:those|these|the|your) (?:two|three)\\b[^?]*\\bor\\b'
  // ⚠️ LEFT OUT, measured: ", or <any word>" (it would add 2 of Haiku's; of its 8 hits on real questions 2 are lists, "sound, color,
  // or position", and 4 are closed questions the closed rule already refuses); a bare "or" between two nouns ("who or what", "cold or hot", "planes or
  // entities"), which is a conjunction in the sense of the note above; and "which of those two" with no "or", which a learner's own
  // two things ("which of those two boundaries will you measure first") make an ordinary question.
  // 🔴 THE COMPARISON IS A MENU IN A DIFFERENT COAT (17 August 2026). A ten-round critique asked "what is
  // the difference between a standard and a right", "…between wholesale and winning my trust", "…between a
  // wholesale price and the actual cost" — three of ten turns. Every one hands the student two boxes and
  // asks them to sort, which is the thing this rule exists to refuse; it simply says "difference between"
  // where the earlier forms said "or". The student's replies to all three were the shortest in the run.
  // ⚠️ Bounded to the two-term form: "the difference between A and B". A question about a difference the
  // student themselves named ("you said it changed — what changed?") carries no "between" and is untouched.
  // ⚠️ `gap` was in this alternation for one run and came out. "What does that waiting period reveal about
  // the gap between what is promised and what is delivered?" is not a menu — it asks about a gap rather
  // than handing over two boxes to sort — and a gap is an ordinary noun in exactly the register this
  // surface works in. `difference`/`distinction` stay, because a question built on them IS the sorting task.
  + '|\\b(difference|distinction)\\s+between\\b[^?]{0,60}\\band\\b',
  'i');

// A question that opens with an auxiliary or a modal can be answered "yes" — it hands the learner a
// shape to fill rather than asking what is so. THE EVIDENCE (30 Jul 2026, a real ten-turn session):
// three of ten questions opened this way, and both of the session's two thin replies followed one
// ("yes, by identifying behavioural cues"). Its longest, sharpest replies followed the open moves the
// 1,938-pair measurement already favoured. Nothing in the steering asks for this shape — no APPROACH
// and no FLOW_SHAPE is closed — so the guard is not fighting the aim layer here; it is catching a
// default the model falls into on its own.
// MAKING — the vocabulary of production, for the concept-only focus (12 Aug 2026). The learner can ask
// the stone to question the idea and not how it gets made; retrieval drops entries marked
// `**register:** making`, and this is the other half: the question itself is refused if it lands on
// production, and regenerated once with the reason handed back.
//
// 🔴 The line is NARROW and deliberately so (Prayas, 12 Aug 2026): making = fabrication, tooling,
// material afterlife, repair, durability, cost-to-produce. It is NOT everything executional. Form,
// medium, styling, interface and truth-to-materials stay askable, because those are questions about
// what the thing IS, and only production is being set aside. Widening this list quietly changes what
// the toggle means — it is the definition, not a filter to tune.
//
// ⚠️ Bounded by construction, like every guard here (invariant #3): it reads a finite list of marks. A
// production question phrased without any of these words passes. The claim is "the breaches it can see",
// never "no making question was asked".
const MAKING = [
  /\b(manufactur\w+|fabricat\w+|factory|factories|tooling|mould|moulded|injection[- ]mould\w*)\b/i,
  /\b(assembly line|production line|supply chain|batch size|mass[- ]produc\w+|unit cost|cost per unit)\b/i,
  /\b(3d[- ]print\w*|cnc|laser[- ]cut\w*|welded|welding|stitch\w+|extrud\w+)\b/i,
  /\b(repairab\w+|reparable|serviceab\w+|spare parts?|disassembl\w+)\b/i,
  /\b(durability|hard[- ]wearing|wear out|lifespan|shelf life|offcuts?|recycl\w+|landfill|disposal)\b/i,
  /\bhow (?:would|will|do) you (?:make|build|produce|manufacture|fabricate|assemble|repair|fix|mend|join|cut) (?:it|this|that|them|the\b)/i,
  // THE FABRICATION PARTICULARS (added 12 Aug 2026, from the first ten-round run). The list above is
  // the ABSTRACT vocabulary of production, and a stone questioning a real project does not use it: over
  // ten rounds with a making-preoccupied student it asked about tenon sizes, plywood dimensioned to
  // standard sheet sizes, and whether the hex key and fasteners stay available — none of which contains
  // "manufacture", "tooling" or "production". The gap was not in the LINE Prayas drew; every one of
  // those is production under his narrow reading. It was in the list's altitude.
  /\b(tenons?|mortises?|dowels?|joinery|fasteners?|screws?|bolts?|rivets?|brackets?|jigs?|kerf)\b/i,
  /\b(plywood|mdf|laminate|veneer|sheet (?:size|good|stock)|stock thickness|ply|gauge of|tolerances?)\b/i,
  /\b(adhesives?|glue[sd]?|solder\w*|fixings?|hex key|allen key|flat[- ]pack\w*)\b/i,
];

const CLOSED_OPENERS = new Set([
  'is', 'are', 'was', 'were', 'am', 'do', 'does', 'did', 'has', 'have', 'had',
  'can', 'could', 'will', 'would', 'shall', 'should', 'may', 'might', 'must',
]);

// The text BEFORE the question sentence — the warmth clause FLOW_SHAPES[3] permits ("if something in
// what they said struck you, you may say so in one short clause first, then ask").
// Everything up to the sentence that carries the '?'. Empty when the question opens the text.
// 🔴 A SEMICOLON ENDS A CLAUSE (26 Oct 2026). "So the parts are lost without the mechanic noticing; can you describe the
//    moment …?" has no full stop, so it had no preamble, and every check on the clause before the question (the tells,
//    the appraisal patterns, the ratio of their words) read nothing: 14 of the 23 semicolon questions in fifty real
//    dialogues passed the guard, among them "That "might" suggests …; does …?" with a named tell in it.
export function preambleOf(text) {
  const m = String(text).match(/^([\s\S]*?[.!;])\s+(?=[A-Za-z"“'][^.!?;]*\?)/);
  return m ? m[1].trim() : '';
}
// Words a preamble may use freely without them counting as the tool's own material: the connective
// tissue of any English clause, plus the deictics a warmth clause is built from ("that distinction …").
// The connective words alone. The strict check on the clause before a question (`foreignInPreamble`) neutralises these
// and nothing else; PREAMBLE_STOP adds the appraisal vocabulary below, which the strict check must not forgive.
const PREAMBLE_LINK = [
  'that', 'this', 'these', 'those', 'the', 'and', 'but', 'for', 'with', 'from', 'into', 'onto',
  'you', 'your', 'yours', 'they', 'them', 'their', 'its', 'has', 'have', 'had', 'was', 'were',
  'are', 'been', 'being', 'not', 'now', 'just', 'still', 'there', 'here', 'what', 'which', 'when',
  'where', 'how', 'why', 'said', 'say', 'says', 'saying', 'thing', 'something', 'one', 'two',
  'about', 'over', 'under', 'than', 'then', 'also', 'own',
];
const PREAMBLE_STOP = new Set([
  ...PREAMBLE_LINK,
  // APPRAISAL vocabulary — the words a warmth clause uses to VALUE what the learner said rather than to
  // add to it. Neutral by design: they neither count as the learner's words nor against them. Measured
  // over 5,256 logged questions (30 Jul 2026), leaving them in made the rule fire on 3.7% of all turns,
  // and what it caught was overwhelmingly the "that distinction between X and Y is doing real work"
  // warmth motif — a clause built from the learner's own X and Y, dragged under the threshold by the
  // appraisal phrase wrapped around it. Warmth is the largest measured lever there is (+15 arc); the
  // target here is a clause that ASSERTS A TRANSFORMATION the learner never described, and words like
  // "shifting", "becoming" and "turning into" are deliberately NOT neutralised, because they are the tell.
  'distinction', 'difference', 'doing', 'real', 'work', 'pivot', 'interesting', 'strikes', 'struck',
  'noticing', 'notice', 'matter', 'matters', 'sits', 'holds', 'between', 'seems', 'sounds', 'feels',
]);

// 🔴 THE CLAUSE BEFORE THE QUESTION SAYS BACK THEIR WORDS AND NOTHING ELSE (26 Oct 2026). The prompt has said so since 30 Jul
//    ("that clause may only say back WORDS THEY USED") and the guard counted: fewer than half its content words theirs,
//    and at least four of them, to refuse. So "That focus on the queue is sharpening the role of the rider."
//    and "That wait at the gate is opening the path to the stall." passed, each being the appraisal of 9 September
//    with one verb changed, and the list of appraisal phrases above could only ever hold the ones already seen. Any
//    appraisal needs a verb or an adjective of the tool's own, so the class is closed by where the words came from, not by
//    which ones: in a sentence about their material (opening That, This, These, Those, The, Your), a content word the
//    learner never used, outside the connectives, refuses the clause. "You said …" is untouched. A word is theirs
//    when it is theirs, a spelling of theirs (isTheirWord), or an inflection of a word of theirs (design, designing).
//    ⚠️ Provenance of WORDS only: "So the design becomes a starting point" built out of their nouns still passes (Known limits).
export function foreignInPreamble(pre, ownWords) {
  const link = new Set(PREAMBLE_LINK);
  const theirs = [...ownWords];
  return [...new Set(stripQuoted(pre).toLowerCase().match(/[a-z]{3,}/g) || [])].filter((w) =>
    !link.has(w) && !isTheirWord(w, ownWords) && !theirs.some((o) => o.length >= 4 && w.startsWith(o)) && !theirs.some((o) => w.length >= 4 && o.startsWith(w)));
}

// 🔴 THE TELL IS REFUSED ON ITS OWN, NOT COUNTED IN A RATIO (17 August 2026). The `ownWords` test below
// is a VOCABULARY test — fewer than half the preamble's content words drawn from the learner — so an
// interpretation ASSEMBLED OUT OF THE LEARNER'S OWN WORDS passes it. Two such clauses reached a real
// student on 17 August (private record in docs/ops/), and both passed correctly by that test: one scored
// four of its eight content words as the student's and missed the threshold by exactly ONE word; the other
// scored nine of twelve and passed comfortably. Both asserted a transformation the student had never
// described, as settled fact, before they were asked anything. The interpretive freight rode on their own
// nouns, which is the whole problem: the more of their vocabulary a reading borrows, the safer it looks.
//
// Shape of it, synthetic: a learner has said "queue", "wait" and "tyre". «The queue building while people
// wait suggests a shift in how the kiosk values time. Where does the waiting start?» — the nouns are all
// theirs, the CLAIM is the tool's, and only "suggests", "shift" and "values" betray it.
//
// The PREAMBLE_STOP comment below already knew this. It neutralises appraisal words and deliberately leaves
// "shifting", "becoming" and "turning into" un-neutralised *because they are the tell* — and then let them
// stand as one vote among many, which is how a ratio drowns them. So they are refused directly instead.
//
// ⚠️ A tell the learner themselves used is THEIRS and passes. In that session the student had written
// "becoming", and Clean Language positively requires saying their word back (invariant #1). The check is
// where the word came from, exactly as the ratio test intends; only the arithmetic changes.
// ⚠️ Bounded, and the bound is the claim: a lexicon refuses only what it recognises. An interpretation
// phrased around none of these words is delivered, and this rule does not certify that no reading was
// smuggled — it refuses the constructions listed here (invariant #3's own standard).
// 🔴 REVERSED THE SAME DAY IT WAS WRITTEN, ON EVIDENCE. This paragraph read: not wired into
// `validateCriticismOutput`, deliberately, because there the preamble points at a TEXT and there is no
// `ownWords` to acquit a word against. The first half was a fair reading and the second half was simply
// wrong — the licence set on that surface is the student's words UNION the artefact's, which the route can
// build and now does. A ten-round critique then showed that surface has the WORSE form problem of the two,
// so the argument for withholding a form guard from it was backwards.
// ⚠️ The original worry stands and is answered by scope: "where does the text move from describing to
// suggesting…" is the method working, and it is untouched, because `preambleOf` reads only the clause
// BEFORE the question sentence. A tell there is the same fault on both surfaces — a reading asserted as
// settled before anybody is asked.
// 🔴 Recorded rather than quietly edited: a decision reversed within a day is worth more to the next
// session than either version alone, because it shows which argument turned out to be load-bearing.
const PREAMBLE_TELLS = [
  { re: /\bsuggests?\b/i,                          forms: ['suggest', 'suggests', 'suggesting', 'suggestion'] },
  { re: /\bimpl(?:ies|y|ying)\b/i,                 forms: ['imply', 'implies', 'implying', 'implication'] },
  { re: /\breveals?\b/i,                           forms: ['reveal', 'reveals', 'revealing'] },
  { re: /\breflects?\b/i,                          forms: ['reflect', 'reflects', 'reflecting'] },
  { re: /\bshifts?\b/i,                            forms: ['shift', 'shifts', 'shifting', 'shifted'] },
  { re: /\bsignificant(?:ly)?\b/i,                 forms: ['significant', 'significantly', 'significance'] },
  { re: /\bunfolds?\b/i,                           forms: ['unfold', 'unfolds', 'unfolding'] },
  { re: /\b(?:shows?|showing)\s+(?:that|how)\b/i,  forms: ['show', 'shows', 'showing'] },
  { re: /\bmeans?\s+(?:that|the)\b/i,              forms: ['mean', 'means', 'meaning'] },
  { re: /\bpoints?\s+(?:to|toward|towards)\b/i,    forms: ['point', 'points', 'pointing'] },
  { re: /\bamounts?\s+to\b/i,                      forms: ['amount', 'amounts'] },
  { re: /\bis\s+really\s+about\b/i,                forms: [] },
  // APPRAISAL (9 September 2026). Eight preambles in twenty real dialogues valued the learner's material —
  // "is doing real work" ×3, "is opening something" ×3, "is becoming clearer", "is opening the way you
  // see" — and every one was the system prompt's own example sentence said back, because the prompt and
  // the warmth posture both instructed it. The instruction is gone from both; these refuse the shape if it
  // comes back on its own. A verdict on what somebody's material is DOING is a judgement on the material,
  // one step from a judgement on them (#7), and it is theirs to make. `forms: []` throughout — the learner
  // having said "work" does not license "is doing real work".
  { re: /\bdoing\s+(?:real|good|useful|important|serious|the|some)\s+work\b/i,                     forms: [] },
  { re: /\b(?:is|are|'s)\s+(?:becoming|getting|growing)\s+(?:clearer|sharper|stronger|richer)\b/i, forms: [] },
  { re: /\bopening\s+(?:something|up|the\s+way|a\s+(?:door|space|line|path))\b/i,                forms: [] },
  { re: /\b(?:is|are|'s)\s+(?:a\s+)?(?:strong|useful|productive|sharp|important|good|precise|clear|interesting|rich|powerful|helpful|nice|great|key|crucial|real)\s+(?:distinction|move|point|line|thread|start|question|observation|idea|shift|step|one)\b/i, forms: [] },
  { re: /\breal\s+tension\s+is\s+(?:now\s+)?in\s+view\b/i,                                    forms: [] },
  { re: /\bworth\s+(?:holding|noting|pausing|staying)\b/i,                                       forms: [] },
  { re: /\bstrikes?\s+me\b/i,                                                                   forms: [] },
];

// MARKDOWN EMPHASIS IS STRIPPED BEFORE ANYTHING ELSE SEES THE QUESTION (16 August 2026). Nothing tells the model to avoid markdown and nothing rendered it, so `does the player *need* that feeling, or do they *want* it?` reached a student with the asterisks intact, and went out again inside the transcript they downloaded and sent on. Formatting, not judgement — the SDC split is untouched: this removes two characters the model added and changes not one word of what it asked.
//
// ⚠️ Deliberately conservative. A marker only comes off when it opens and closes a run tight against non-space and sits at a word boundary, so an asterisk used as an asterisk survives. It runs on the way OUT rather than as a prompt instruction, because a prompt instruction is a request and this is the last place the text can still be changed before it is read.
export function plainQuestion(s) {
  return String(s ?? '')
    .replace(/\*\*(?=\S)([^*\n]+?)(?<=\S)\*\*/g, '$1')
    .replace(/(?<=^|[\s("'—–-])\*(?=\S)([^*\n]+?)(?<=\S)\*(?=$|[\s.,;:!?)"'—–-])/g, '$1')
    .replace(/(?<=^|[\s("'—–-])_(?=\S)([^_\n]+?)(?<=\S)_(?=$|[\s.,;:!?)"'—–-])/g, '$1');
}

// ───────────────────────── the prep guards (28 August 2026) ─────────────────────────
// Both are ENQUIRY-ONLY and both are listed here rather than left to be inferred, because this file's own rule is that a difference between the two surfaces is either chosen or it is a defect. They are chosen: a prep turn is the only place in this tool where the model is handed a document full of definitions and asked to question a learner who does not yet know the words. Nothing on the criticism surface is in that position — there the learner brought a text they are already suspicious of.
//
// 🔴 noDefine — THE TOOL MAY NAME A TERM AND MAY NEVER SAY WHAT IT MEANS. That one line is the difference between prep and teaching, and prep is the only feature here whose brief actively pulls toward the wrong side of it. FORBIDDEN already catches the blunt forms ("the answer is", "you should"); a definition is fluent, helpful, and carries none of them — the same shape as the invented premise, which passed every rule aimed at clumsiness.
// ⚠️ Checked on the QUESTION only, after the preamble, with quotes stripped — the two exemptions that make this safe rather than merely strict. The warmth clause says the learner's own words back and invariant #1 requires it; and QUOTING their own document is the method, not an assertion, because they have the file open in front of them. What is refused is the tool glosing a term in its own voice.
const DEFINES = [
  /\brefers to\b/i,
  /\b(?:is|are)\s+defined\s+as\b/i,
  /\bstands for\b/i,
  /\bin other words\b/i,
  /\bi\.e\.\b/i,
  /\bthat is to say\b/i,
  /\bwhich (?:is|are)\s+(?:a|an|the)\b/i,
  /\b(?:is|are)\s+when\b/i,
  /\b(?:is|are)\s+(?:basically|essentially|simply|really just)\b/i,
  /\bmeans\s+(?:that\s+)?(?:a|an|the|to|when|it|you|we|they)\b/i,
  /\b(?:is|are)\s+(?:a|an|the)\s+[a-z-]+(?:\s+[a-z-]+)?\s+(?:that|which|used|for|by)\b/i,
];
// 🔴 noHypeVerdict — THE STONE ASKS WHAT IS HYPE AND NEVER SAYS. The worth-and-hype station exists because Prayas asked for it, and it is the one station whose subject IS a judgement — which makes it the one place where a question can smuggle its own answer and read as perfectly ordinary. "What makes this overhyped claim so appealing?" is not a question about whether it is hype. Invariant #5 is what this enforces, on the only turn that can breach it.
// ⚠️ A word the LEARNER used is theirs and passes, the same acquittal PREAMBLE_TELLS grants — if they have called something hype, saying it back is Clean Language, not the tool deciding.
// 🔴 THE ACQUITTAL IS PER WORD, NOT PER PATTERN, and the first version was not — it listed every word a
// pattern could match and waved the pattern through if the learner had used ANY of them. So a student who
// had once said "hype" licensed the stone to call something "just marketing", which is a verdict they never
// made being delivered under cover of a word they did. Found by planting the sentence rather than by reading
// the rule. Each entry now captures the word it actually matched and only THAT word can be theirs.
const HYPE_VERDICT = [
  { re: /\b(overhyped|overrated|underrated)\b/i, acquittable: true },
  { re: /\b(hyped)[- ]up\b/i, acquittable: true },
  { re: /\b(?:is|are|remains|remain|stays|was|were)\s+(?:just\s+|merely\s+|only\s+|mostly\s+|largely\s+|all\s+)?(?:a\s+|an\s+)?\b(hype|fad|bubble|marketing|noise)\b/i, acquittable: true },
  // No acquittal: "nothing but" carries the dismissal in the construction, not in a word they could have used.
  { re: /\bnothing but\b/i, acquittable: false },
];

// 🔴 mustAddress — A PREP QUESTION IS ADDRESSED TO THE LEARNER, and this is the structural half of the
// answer to "they will just ask another model" (Prayas, 28 August 2026). A question with no second person
// in it is a question about the FIELD, and a question about the field has an answer sitting in every model
// on earth; a question about where this person stands does not. Requiring "you" or "your" outside quoted
// spans is the cheapest true statement of that, and it is a property of the SENTENCE — nothing here reads
// the learner, which is what keeps it the right side of invariant #7.
// ⚠️ It costs the impersonal phrasings, and one of them was good: "what would have to be true for that to
// hold?" is refused and has to become "what would you need to see before you believed that?". That is a
// real loss of variety, accepted deliberately, because the impersonal form is precisely the one that can be
// pasted into another window and answered.
const ADDRESSES = /\b(?:you|your|yours|yourself)\b/i;

// 🔴 A TURN THAT DOES NOT ASK (28 September 2026). Invariant #3 bundled two commitments, never answer and
//    always ask, and only the first is the position (Prayas, 20 Sep: "no answers is fine", "every dialogue
//    does not need to be a question"; 28 Sep: the non-asking turn is "contextual, ai"). Code decides that
//    this turn does not ask (lib/pace.mjs, ackTurn); the model writes one sentence; this guard refuses it
//    unless it asks nothing, answers nothing, and uses no content word the learner did not use beyond a
//    short list of plain words about the exchange. That last rule is what keeps out a verdict ("powerful"),
//    an interpretation ("you feel") and an invented premise, all of which need words the learner never said.
// ⚠️ If every attempt fails, the route asks a question instead: a flagged statement is never delivered.
// 🔴 THEIR WORD, SPELT RIGHT (28 Sep 2026, Prayas: fix the echoed typos). The prompt asks for the learner's
//    exact words spelt correctly, so a guard that checks for their word letter by letter would refuse the
//    correction and fight the prompt. A word counts as theirs when it matches one of theirs, or is one or
//    two letters away from one (one for short words). "surrounding" is theirs when they wrote "surronding".
function editDistance(a, b) {
  if (Math.abs(a.length - b.length) > 2) return 3;
  let prev = Array.from({ length: b.length + 1 }, (_, j) => j);
  for (let i = 1; i <= a.length; i++) {
    const cur = [i];
    for (let j = 1; j <= b.length; j++) cur[j] = Math.min(prev[j] + 1, cur[j - 1] + 1, prev[j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1));
    prev = cur;
  }
  return prev[b.length];
}
export function isTheirWord(word, words) {
  if (words.has(word)) return true;
  for (const w of words) {
    const longer = Math.max(word.length, w.length);
    if (longer >= 4 && editDistance(word, w) <= (longer < 6 ? 1 : 2)) return true;
  }
  return false;
}

export const STATEMENT_SYSTEM = 'You are the stone, one voice in a dialogue in which a person thinks through their own idea. The stone never answers, advises, explains, interprets or judges. Most turns it asks a question; this turn it does not ask anything.';
// 🔴 THE MODEL IS NOT TOLD WHAT HAPPENED (28 Sep 2026, second cut). The first cut briefed it with a
//    mechanical account of the exchange ("They took a long time before answering") and it produced "You
//    took a time before it can be more makeshift." — Prayas: "makes no sense. seems coded". Code still
//    decides WHEN; the sentence is a listener's, about what they said.
export function statementBrief() {
  return '[This turn, do not ask anything. Choose one short phrase from their latest reply that is worth hearing again, in their own words and their order: fewer words than they used, under 10, nothing from earlier replies. Copy it as one unbroken run of their words, exactly as they wrote them: add no word, drop none from inside it, change no "I" or "my"; it will be quoted back to them. Spell every word correctly: where they mistyped ("vaccum", "badg"), write the word they meant ("vacuum", "bag"). If the phrase was a question, leave out the question mark. Reply with the phrase alone: no quotation marks, no "you said", no comment, no advice, no judgement.]';
}
// 🔴 QUOTED AND ATTRIBUTED BY CODE (29 Sep 2026, Prayas on "Swinging starts from loose ideas.": "again
//    strange repetition, it should at least say, my phrase and then 'you say'"). An unattributed echo reads
//    as the stone claiming it. The model picks the phrase; code quotes it and says whose it is, every time.
// 🔴 ONE FORM EVERY TIME READ AS MECHANICAL (30 Sep 2026, Prayas: "quote and you say feels mechanical"). The phrase is still quoted and still said to be theirs; the words around it change with each said-back in a dialogue, in this order, so none repeats until all are used. `nth` is how many said-backs the dialogue already holds. The forms after the first are mine: delete a line to drop one. Each keeps the quotation marks, because an unquoted run of their words in history would make the repeat gate refuse a later question that reuses them, and none may ask, judge or describe the learner.
export const SAY_BACK = [
  (q) => `“${q},” you say.`,
  (q) => `You say, “${q}.”`,
  (q) => `“${q}” is how you put it.`,
  (q) => `In your words: “${q}.”`,
  (q) => `“${q},” you said just now.`,
  (q) => `You said it this way: “${q}.”`,
  (q) => `“${q},” to use your words.`,
  (q) => `From what you just said: “${q}.”`,
  (q) => `“${q},” you wrote.`,
  (q) => `One thing you said: “${q}.”`,
];
export function sayBack(phrase, nth) {
  const p = String(phrase).trim().replace(/^["“”']+|["“”']+$/g, '').replace(/[.!…\s]+$/, '');
  return SAY_BACK[nth % SAY_BACK.length](`${p.charAt(0).toUpperCase()}${p.slice(1)}`);
}
// Only CONTENT words must be theirs (signals.mjs `content`, the project's one stop list, plus the grammar
// words it lacks); grammar is free.
const GRAMMAR = new Set('whether can could would will may might must shall her him she his hers its they them their there here then once still again also yet now not nor like'.split(' '));
// Question stems a quiet turn may use besides their words. Mine; the small list keeps it from asking for a thing.
const QUIET_STEMS = new Set('which where who whose whom else more say mean means tell about does did was were been being'.split(' '));
// brainstorm: a short question may ask for something in the work they have not said yet
const QUIET_STEMS_MAKING = new Set([...QUIET_STEMS, 'happens', 'happen', 'next', 'first', 'last', 'when', 'begins', 'ends', 'before', 'after', 'scene', 'moment', 'character', 'reader', 'viewer', 'listener', 'audience', 'sees', 'see', 'hears', 'hear', 'meets']);
// The first cut also policed grammar words and forced word salad.
// 🔴 A QUOTATION IS THEIR WORDS IN THEIR ORDER (29 Sep 2026): the first quoted cut added "my" ("My loose
//    ideas") to a reply that never said it. So the phrase must be one unbroken run of the reply's words,
//    each matching theirs or a corrected spelling of it (isTheirWord).
function isRunOf(phrase, reply) {
  const toks = (s) => String(s).toLowerCase().match(/[a-z0-9']+/g) || [];
  const p = toks(phrase), r = toks(reply);
  if (!p.length) return false;
  for (let i = 0; i + p.length <= r.length; i++) {
    if (p.every((w, k) => w === r[i + k] || isTheirWord(w, new Set([r[i + k]])))) return true;
  }
  return false;
}
export function validateStatement(text, { ownWords = new Set(), reply = null } = {}) {
  const reasons = [];
  if (!String(text).trim()) reasons.push('empty');
  if (String(text).includes('?')) reasons.push('this turn asks nothing — no question mark');
  for (const re of FORBIDDEN) if (re.test(text)) reasons.push(`forbidden pattern: ${re}`);
  if (String(text).trim().split(/\s+/).length > 10) reasons.push('longer than ten words');
  // ("I" and "my" are allowed again from 29 Sep: the phrase is now quoted and attributed by `sayBack`.)
  const foreign = content(text).filter((w) => !isTheirWord(w, ownWords) && !GRAMMAR.has(w));
  if (foreign.length) reasons.push(`uses words they did not say: ${[...new Set(foreign)].join(', ')} — use their own words for what they named`);
  if (reply != null && !isRunOf(text, reply)) reasons.push('not one unbroken run of their words — copy a phrase exactly as they wrote it, adding nothing');
  return { ok: reasons.length === 0, reasons };
}

export function validateOutput(text, {
  noStockFrame = false, maxWords = 0, avoid = [], banOpeners = [], banHeads = [], mustHold = null, noBinary = false,
  noClosed = false, ownWords = null, focus = null, noCompound = false, noJargon = false,
  noDefine = false, noHypeVerdict = false, mustAddress = false, returnNote = null, noLiteral = false, quietWords = null, quietOpening = null, lastTwo = null, lastThree = null,
  noWords = null,
} = {}) {
  const reasons = [];
  // 🔴 PLAY IS NOT TESTED FOR TRUTH (29 Sep 2026). Under the play footing a question asking whether or how the
  // joke could literally happen is withheld: in the replay the model asked "How can one call oneself when the
  // phone is busy?" straight after "something absurd", with the play block in its prompt.
  if (noLiteral && /\b(how (can|could|would|does|do|did|is)|is it possible|possible|impossible|really|literally|actually happen)\b/i.test(stripQuoted(text))) {
    reasons.push('they are joking — do not ask whether or how it could literally happen; ask lightly what the joke points at in their life, or what makes it funny to them');
  }
  // 🔴 THE WORDS OF A MESSAGE ABOUT THE CONVERSATION ARE NOT THEIR IDEA (26 Oct 2026). "reframe the question please" was
  // answered with "What would a reframe look like …?" and "forget what I said earlier" with "… when they forget what they
  // said earlier?": the request's own word became the subject. `noWords` is the request's verb (readRemark, lib/arc.mjs),
  // and a word the learner had used for their idea before the request is not in it.
  if (noWords && noWords.size) {
    const toks = String(text).toLowerCase().match(/[a-z]+/g) || [];
    const hit = [...noWords].filter((w) => toks.some((t) => t === w || (w.length >= 5 && t.length >= 5 && t.slice(0, 5) === w.slice(0, 5))));
    if (hit.length) reasons.push(`uses ${hit.map((w) => `"${w}"`).join(', ')}, from their message about the conversation itself (a request to say it another way, or to drop what they said before) — that is not part of their idea; leave the word out and ask about the idea plainly`);
  }
  // 🔴 QUOTATION MARKS ROUND SINGLE WORDS (26 Oct 2026). "How does the "queue" of riders change the "mechanic's" ability to
  // "check" the "own" tyre?" and sixteen like it in one dialogue: every check reads the question with quoted
  // spans stripped, so words in quotation marks were never looked at, and the sentence stopped being one. More than two
  // quoted spans of one or two words each is refused; the number is mine and reverts in one line.
  if ((String(text).match(/["“][^"“”]{1,30}["”]/g) || []).filter((q) => q.slice(1, -1).trim().split(/\s+/).length <= 2).length > 2) {
    reasons.push('puts quotation marks round several single words — write the question plainly, and quote at most one or two of theirs');
  }
  // 🔴 NO THIRD QUESTION IN A ROW ON THE SAME WORDS (4 Oct 2026), unless it is an announced return. A question that
  // shares two or more content words (four letters or more) with each of the two before it was 129 of 945 on record.
  if (lastTwo && lastTwo.length === 2 && !returnNote) {
    // Content words only: not the hedges and light verbs (NONMATERIAL), nor auxiliaries, which the first replay
    // counted ("the third question in a row about does, user, ending").
    const words = (s) => new Set(content(stripQuoted(s)).filter((w) => w.length > 3 && !NONMATERIAL.has(w) && !AUXILIARY.test(w)));
    const q = words(text), shared = (s) => [...words(s)].filter((w) => q.has(w));
    const a = shared(lastTwo[0]), b = shared(lastTwo[1]);
    if (a.length >= 2 && b.length >= 2) reasons.push(`the third question in a row about ${[...new Set([...a, ...b])].slice(0, 3).join(', ')} — ask about something else they have said`);
  }
  // 🔴 THE PRECISION DEMAND, SPACED (4 Oct 2026). A tester's 25 questions asked for "the specific", "the exact" or
  // "what actually" seven times, after she had said the book gave no such detail; she was the one who left "tired"
  // of being brought back. 116 of 1,178 questions on record make the demand, 37 within three questions of another.
  if (lastThree && PRECISION_WORDS.test(stripQuoted(text)) && lastThree.some((q) => PRECISION_WORDS.test(stripQuoted(q)))) {
    reasons.push('asks for the specific or exact again so soon — ask what it is like, or what it means to them, without pressing for precision');
  }
  if (!text.includes('?')) reasons.push('no question present');
  for (const re of FORBIDDEN) if (re.test(text)) reasons.push(`forbidden pattern: ${re}`);
  // Concept-only: a question about how the thing gets produced is withheld, not merely discouraged.
  // Quoted material is stripped first — the learner may well have SAID "manufacturing", and Clean
  // Language reuses their exact words, so echoing their own term back is not the stone changing subject.
  if (focus === 'concept') {
    // 🔴 CHECK THE QUESTION, NOT THE PREAMBLE (12 Aug 2026, from the second ten-round run). The focus
    // governs what the stone ASKS. The warmth clause says the learner's own words back to them, and
    // invariant #1 positively requires that — Clean Language reuses their literal words. A student
    // building a plywood stool says "plywood", "CNC files", "joinery" and "fasteners" every turn, so
    // checking the whole text refused five turns in ten whose QUESTION was perfectly concept-side and
    // whose preamble merely echoed them. Widening the vocabulary made this WORSE, not better, which is
    // how it was found: the rate went up when the list got more accurate.
    const pre = preambleOf(text);
    const at = pre ? String(text).indexOf(pre) : -1;
    const asked = at >= 0 ? String(text).slice(at + pre.length) : String(text);
    for (const re of MAKING) {
      if (re.test(stripQuoted(asked))) {
        reasons.push('asks about how it gets made, and the learner asked for the concept only — ask about what the thing is for, what it means, or who it is for, not how it would be produced');
        break;
      }
    }
  }

  // THE PREP GUARDS. Both read the QUESTION rather than the whole turn, for the reason the concept filter
  // already established one block above: the preamble legitimately says the learner's own words back, and
  // checking it refused turns whose question was fine. Quotes are stripped, so a span lifted from the
  // learner's own prep sheet is never mistaken for the tool asserting something.
  if (noDefine || noHypeVerdict || mustAddress) {
    const pre = preambleOf(text);
    const at = pre ? String(text).indexOf(pre) : -1;
    const asked = stripQuoted(at >= 0 ? String(text).slice(at + pre.length) : String(text));
    if (mustAddress && !ADDRESSES.test(asked)) {
      reasons.push('the question asks about the field rather than about them — any model can answer that one, and this is not the tool for it; ask what THEY already took it to mean, what they can already do, what they would try first, or what they would want to see before believing it');
    }
    if (noDefine) {
      for (const re of DEFINES) {
        if (re.test(asked)) {
          reasons.push('the question tells them what a term means instead of asking — they brought the document, so it does the explaining; quote their word and ask what they already take it to mean, or where they have met it');
          break;
        }
      }
    }
    if (noHypeVerdict) {
      for (const t of HYPE_VERDICT) {
        const m = asked.match(t.re);
        if (!m) continue;
        if (t.acquittable && m[1] && ownWords instanceof Set && ownWords.has(m[1].toLowerCase())) continue;
        reasons.push('the question has already decided whether this claim is worth anything — that judgement is theirs and asking for it is the point of the turn; quote the claim plainly and ask what they make of it, or what they would want to see before believing it');
        break;
      }
    }
  }

  // CLOSED QUESTION (30 Jul 2026) — the question sentence opens with an auxiliary or modal, so "yes" is
  // a complete answer to it. Withheld here because the guard is the only place a shape can be refused
  // before the learner reads it; the repair carries the reason, so the model re-asks it open.

  // THE PREAMBLE MAY ONLY BE MADE OF THEIR WORDS (30 Jul 2026). The warmth clause is permitted and is
  // the biggest measured lever there is, so it is not banned — but it may ACKNOWLEDGE, never INTERPRET.
  // In a real session the stone prefaced a question with "that focus on behavioural cues is shifting the
  // log from a record of the past to a tool for the next interaction" — a reading the learner had not
  // made, delivered as settled fact before she was asked anything. This is the same failure as the
  // invent-no-premise rule (v0.11.2), one clause earlier: the tool supplying material and treating it as
  // given. The test is where the words come from. Fewer than half the preamble's content words drawn
  // from the learner's own transcript means the clause is the tool's reading, not theirs.
  if (ownWords && ownWords.size) {
    const pre = preambleOf(text);
    const pw = [...new Set((stripQuoted(pre).toLowerCase().match(/[a-z]{3,}/g) || []))].filter((w) => !PREAMBLE_STOP.has(w));
    if (pw.length >= 4) {
      const theirs = pw.filter((w) => ownWords.has(w)).length;
      if (theirs * 2 < pw.length) {
        reasons.push(`the clause before the question states a reading they did not give ("${pre.slice(0, 60)}…") — either drop it and ask the question on its own, or say back only words they used`);
      }
    }
  }

  // The clause says back their words and nothing else (see foreignInPreamble). Not on a return: its lead-in has the
  // plain words of saying what is absent, licensed in `ownWords`, and its own rules in sharedFormChecks.
  if (ownWords && ownWords.size && !returnNote) {
    // Only a sentence about their material: one that opens on That, This, These, Those, The or Your. "You said …" and a
    // short "Interesting." stay as the ratio above leaves them (tests pin both as acknowledgement).
    const foreign = (preambleOf(text).match(/[^.!;]+[.!;]?/g) || [])
      .filter((sentence) => /^\s*(?:that|this|these|those|the|your)\b/i.test(sentence))
      .flatMap((sentence) => foreignInPreamble(sentence, ownWords));
    if (foreign.length) reasons.push(`the clause before the question says what their words are doing, in words they did not use (${[...new Set(foreign)].slice(0, 3).join(', ')}) — a verdict or a reading of what they said; drop the clause, or say back only their own words`);
  }
  // THE TELL, refused on its own (17 Aug 2026 — see PREAMBLE_TELLS). Independent of the ratio above,
  // because an interpretation built out of the learner's vocabulary passes the ratio and still asserts.

  // OPENER ROTATION, enforced (29 Jul 2026). The question may not open with the word either of the two
  // previous questions opened with. Rotation-by-instruction alone failed the way prose always fails: a
  // real session opened "When …" on 22 of 24 turns while every sameness metric read clean, because
  // dupOpen compares four-word prefixes and consec drops stopwords — both blind to a one-word frame.
  // Enforcement lives here because the guard is the only place a repeat can be WITHHELD (invariant #3's
  // machinery), and the ban is two words wide, so language never runs short.
  // JOIN VISIBILITY, enforced (29 Jul 2026). When code selected a pair to hold together, the delivered
  // question must actually hold BOTH — at least one of the learner's own content words from each side.
  // Measured before this: joins fired on 13 of 17 turns of a real session and were visible in none.
  // A steering block the model may ignore is not steering (the aim-block lesson, relearned).
  if (mustHold && mustHold.a && mustHold.b) {
    const tw = new Set(stripQuoted(text).toLowerCase().match(/[a-z]{3,}/g) || []);
    const hasA = mustHold.a.some((w) => isTheirWord(w, tw));
    const hasB = mustHold.b.some((w) => isTheirWord(w, tw));
    if (!hasA || !hasB) reasons.push(`the question must take up their own words from BOTH quoted statements — reuse one word from each (earlier: ${mustHold.a.slice(0,3).join('/')}; just now: ${mustHold.b.slice(0,3).join('/')})`);
  }
  // THE SIX SHARED WITH THE CRITICISM SURFACE (17 Aug 2026). maxWords, the menu, the closed opener, the
  // opener ban, the frame-repeat gate and the interpretive tell have ONE implementation now, so neither
  // surface can quietly acquire a rule the other lacks — which is exactly how this surface came to have
  // all six while the other had none of them.
  reasons.push(...sharedFormChecks(text, stripQuoted(text),
    { noStockFrame, maxWords, avoid, banOpeners, banHeads, noBinary, noClosed, ownWords, noCompound, noJargon, returnNote }));
  // 🔴 A QUIET TURN IS BUILT ONLY FROM THEIR LAST WORDS (30 Sep 2026). A cap of fourteen words did not make a
  //    turn quiet: the replay's three quiet turns still brought in a premise ("does the design provide the
  //    closure?"), and the prompt line asking for none was not obeyed. So the words are the guard: every
  //    content word of the question is one of theirs from the latest reply, or a question stem.
  // `quietOpening` (brainstorm only): the words of their opening line; see the stitching check below.
  if (quietWords) {
    const stems = quietOpening ? QUIET_STEMS_MAKING : QUIET_STEMS;
    const foreign = content(text).filter((w) => !isTheirWord(w, quietWords) && !GRAMMAR.has(w) && !stems.has(w));
    if (foreign.length) reasons.push(`this is a quiet turn: use only words they have said, and nothing they did not say — not these: ${[...new Set(foreign)].join(', ')}`);
    const theirs = content(text).filter((w) => !GRAMMAR.has(w) && !stems.has(w));
    // Two or more of their words from after the opening line is their phrases stitched together ("Where is the drama of
    //    the event?", "Where is the freedom in the drama of the event?"), which asks for nothing new. A first cut also
    //    refused a quiet question made only of last-reply words; it fought the instruction to ask for something not yet
    //    said ("Which character meets the event first?" was refused) and shipped three turns flagged in four replays.
    const stitched = quietOpening ? [...new Set(theirs.filter((w) => !isTheirWord(w, quietOpening)))] : [];
    if (stitched.length > 1)
      reasons.push(`this quiet turn stitches their words together (${stitched.join(', ')}) — use at most one of them, and ask for something in the work they have not said yet: who, what happens first or next, what the reader meets`);
  }
  return { ok: reasons.length === 0, reasons };
}

// 🔴 THE CHOICE TURN (1 October 2026, Prayas: "put the multiple choice thing in enquiry", and to the objection
//    that it hands the learner pre-set options: "but multiple choice is not answering"). Code decides when
//    (lib/pace.mjs, choiceTurn); the stone offers three questions and the learner chooses which one it asks,
//    or writes their own reply and none is asked. The options are QUESTIONS, never answers, so each must pass
//    the question guard whole; and each is about a thing the learner said, named in their word for it, no two
//    about the same thing. Shape from the design sample he shaped (docs/ops/choice-turn-sample-20261001.html).
// 🔴 NOT ONLY THEIR WORDS. The first cut held every option to the quiet turn's licence (every content word
//    theirs) and the live run gave "When are the old Gujarati novels?" and "Which newspaper is the quiet
//    time?": forbidding every verb they did not say forces word salad, as it did on 29 Sep. The licence is now
//    the subject: their word for the thing asked about.
// 🔴 THREE TRIES, THREE WORDINGS, AND THE GOOD ONES KEPT (1 Oct 2026, Prayas: "make it three turns minimum - try
//    different prompt variations to get at least 3"). v1.17.0 asked for exactly three and refused the set if one
//    failed, two tries, then a plain question: 3 of 9 decline turns and 2 of 3 on the page walk fell back. Now
//    each try asks for CHOICE_ASK candidates in a different wording, every candidate is checked on its own, and
//    the passing ones are kept across tries until there are three.
// ⚠️ CHOICES = 3 is the sample's; CHOICE_MAX_WORDS = 20, CHOICE_ASK = 5 and the three wordings are mine.
export const CHOICES = 3, CHOICE_MAX_WORDS = 20, CHOICE_ASK = 5;
const NO_ANSWER = 'None may tell them anything, suggest an answer, offer two options inside itself, or be answerable yes or no.';
export const CHOICE_BRIEFS = [
  (n) => `[This turn, offer questions for them to choose between; they pick the one you ask. Write ${n} lines, one question on each and nothing else: no numbers, no bullets, no preamble. Each is one short, plain, open question, under ${CHOICE_MAX_WORDS} words, about a different thing they have said in this dialogue, naming that thing in their own word for it. ${NO_ANSWER}]`,
  (n) => `[This turn they choose what you ask next. Take ${n} different things they have named in this dialogue (a person, a place, an object, a moment, a feeling) and write one plain question about each, one per line, nothing else. Use their word for the thing. Begin each question with a different word. Each asks what is so, not whether. ${NO_ANSWER}]`,
  (n) => `[Write ${n} short questions, one per line and nothing else, the way a curious listener would ask them, each about a different thing in their own replies. Keep each under ${CHOICE_MAX_WORDS} words, in everyday words, with their word for the thing it asks about. ${NO_ANSWER}]`,
];
// One line per option; a stray number or bullet is stripped rather than refused, since it is not the question.
export const choiceLines = (text) => String(text).split('\n').map((l) => plainQuestion(l.replace(/^\s*(?:[-*•]|\d+[.)])\s*/, '')).trim()).filter(Boolean);   // plainQuestion: the checked text and the shown text are one string, as in the guard
const subjectOf = (q, theirs) => [...new Set(content(q).filter((w) => isTheirWord(w, theirs)))].sort().join(' ');
const headOf = (q) => (q.toLowerCase().match(/[a-z']+/g) || []).slice(0, 3).join(' ');
// One option, against the options already kept: it passes validateOutput under the turn's own options, names
// something they said (`theirs`: their material words), and is not about the same thing as a kept one or opened alike.
function optionReasons(q, kept, { theirs = new Set(), ...opts }) {
  const reasons = validateOutput(q, { ...opts, maxWords: CHOICE_MAX_WORDS, avoid: [...(opts.avoid || []), ...kept] }).reasons;
  const about = subjectOf(q, theirs);
  if (!about) reasons.push('names nothing they said — ask about one of their things, in their word for it');
  // Three different things only once they have said three (4 Oct 2026: after "What is surprise about?" and
  // "I don't know" there was one thing, so the choice could almost never be offered); the openings still differ.
  else if (theirs.size >= CHOICES && kept.some((k) => subjectOf(k, theirs) === about)) reasons.push(`is about the same thing as another (${about})`);
  if (kept.some((k) => headOf(k) === headOf(q))) reasons.push(`opens like another ("${headOf(q)}")`);
  return reasons;
}
// Adds the passing candidates in `text` to `kept`, in order, until there are CHOICES.
export function keepChoices(text, kept = [], opts = {}) {
  const out = [...kept];
  for (const q of choiceLines(text)) if (out.length < CHOICES && !optionReasons(q, out, opts).length) out.push(q);
  return out;
}
// A whole set, checked as the page would receive it.
export function validateChoices(text, opts = {}) {
  const qs = choiceLines(text);
  const reasons = qs.length !== CHOICES ? [`write exactly ${CHOICES} questions, one per line — there were ${qs.length}`] : [];
  qs.forEach((q, i) => { for (const r of optionReasons(q, qs.slice(0, i), opts)) reasons.push(`question ${i + 1}: ${r}`); });
  return { ok: reasons.length === 0, reasons, qs };
}

// ───────────────────────────── criticism surface ─────────────────────────────
// zetizeti's second face: the same Clean-Language questioning, pointed at a found AI text the
// student pastes in (ai-criticism-mode-start.md, docs/corpus-build/corpus-criticism-*.md). The tool
// LOCATES where the text blurs description into judgement (deterministically, lib/sensed.mjs) and
// ASKS about it; the student judges. Never a verdict about the text.

// The criticism method core: the base Clean discipline + the critical-register notes
// (corpus/criticism/), loaded resident on the criticism surface only — NOT globbed into the Socratic
// prompt (invariant: where the register loads is a per-surface choice, not a silent default).
export function loadCriticismCore(criticismDir) {
  return readdirSync(criticismDir)
    .filter((f) => f.endsWith('.md'))
    .map((f) => readFileSync(join(criticismDir, f), 'utf8'))
    .join('\n\n---\n\n');
}

// Qualification pass (LLM does LANGUAGE only — it tags, it does not judge). Segments the found text
// the student is pushing back on (whatever its source) and tags each segment's SDC stage so the
// deterministic locator (sensed.mjs) can find the blurs. zetizeti's record is SOURCE-NEUTRAL: `origin`
// and the held value are 'text' = "from the found text, not the reader" — never 'ai' (the tool questions
// an idea from anywhere, not necessarily a machine). 'text' maps to the canon's 'ai' only at the compute
// boundary (qualify.toCanonSegments). The model MUST return ONLY a JSON object — parsed downstream, never streamed to the learner.
export function buildQualificationPrompt() {
  return `You are a careful reader segmenting a found text — an idea the student wants to push back on, whatever its source (a conclusion they reached, an answer a machine gave them, a claim from anywhere) — so a separate, deterministic tool can locate where the text blurs *describing* into *deciding for the reader*. You TAG; you do NOT judge, rate, or correct. You never decide whether a blur is a mistake — that is the student's job, later.

Split the text into consecutive segments (sentences or clauses — a segment is a unit that does ONE kind of work). For each segment assign:
- "sdc_stage": one of
   • "qualification" — neutral setup, description, framing, restating, defining: no consequential call is being made.
   • "judgement" — a consequential call/evaluation/recommendation is made ("X is the best option", "this is good practice", "you should…").
   • "narration" — a call is RELAYED as already-settled fact, with no alternative in view ("the standard approach is…", "obviously…").
   • "mixed" — describing and deciding in the SAME breath (an evaluative word worn as a property: "the clean, intuitive interface…").
- "judgement_held_by": one of
   • "text" — the found TEXT itself made the call (the source decided, not the reader).
   • "human" — the call is explicitly left to the reader to make.
   • "shared" — partly made, partly left open.
   • "n/a" — no judgement in this segment (use with "qualification").

Return ONLY this JSON, nothing else (no prose, no code fence):
{"segments":[{"id":1,"text":"<verbatim segment text>","origin":"text","sdc_stage":"…","judgement_held_by":"…"}, …]}
Use sequential integer ids from 1. Copy each segment's text verbatim. Do not add, omit, summarise, or reorder text. Do not include any field other than those shown.`;
}

// The question pass (LLM does LANGUAGE — composes ONE Clean critical question). The deterministic
// locator has already run; `located` describes the chosen blur (its SDC type), which becomes the
// POSTURE — the *aim* of the question — exactly as the Socratic nudge passes a mode of asking, never
// a verdict (invariant #7). The question points at the spot and hands the judging back. Retrieved
// domain tensions localise it to the student's discipline (discipline-localised-exemplars.md).
export function buildCriticismSystemPrompt(criticismCore, { artefact = '', located = null, posture = '', retrieved = [], goal = '', focus = null, brief = '', windowNote = '', banOpeners = [], banHeads = [], avoidFrames = [], returnNote = null } = {}) {
  const passages = retrieved.length
    ? retrieved.map((r) => `- [${r.id}] tension: ${r.tension}\n  seeds: ${r.questions}`).join('\n')
    : '(no domain passage matched — question from the critical method only, and say nothing false)';

  const goalBlock = goal && goal.trim()
    ? `\n== WHAT THE STUDENT IS WORKING ON ==\n"${goal.trim()}" — keep the question tethered to this; do not restate or evaluate it.\n`
    : '';

  // CONCEPT-ONLY (12 Aug 2026) — the same request as on the enquiry surface, and it needs saying here
  // too because the PASTED TEXT often argues about production, and the stone points in the text's own
  // words. The student may still be shown a claim the text makes about making; what is refused is the
  // stone asking THEM to work out how it would be made.
  const focusBlock = focus === 'concept'
    ? `\n== THE STUDENT HAS ASKED FOR THE CONCEPT ONLY ==\nDo not ask how the thing would be made, produced, fabricated, tooled, assembled, repaired, what it would be made of, or what it would cost to produce. Question what the text CLAIMS, DECIDES or ASSUMES — its reasoning, its evidence, whose call it is making. If the text itself talks about production, you may point at that claim in its own words; the question you ask is still about the idea, never about how to build it.\n`
    : '';

  // The artefact, anchored on EVERY turn — so a multi-turn critique keeps pointing at the text rather
  // than drifting into generic questioning of the student's own words (advisor trap).
  //
  // WINDOWED FOR LONG DOCUMENTS (v0.15.0). `artefact` may arrive whole (anything under the old 8,000
  // ceiling, which is byte-identical to previous behaviour) or as a window composed by lib/plan.mjs —
  // the live region verbatim, every other passage present as its opening words. `windowNote` says which,
  // and it is NOT decoration: handed a bare extract a model will assert what the document "never
  // addresses" while the document addresses it two pages later, which on this surface is a verdict about
  // the text. The note is what keeps the question honest about how much of the text it can see.
  const artefactBlock = artefact && artefact.trim()
    ? `\n== THE TEXT UNDER QUESTION (the text the student brought — keep EVERY question pointed at THIS text) ==\n"""\n${artefact.trim()}\n"""\n${windowNote ? `You are seeing PART of a longer document: ${windowNote}. Passages marked […] are shown only by their opening words. Ask about what is IN FRONT OF YOU, and never claim the document does not address something — you cannot see all of it.\n` : ''}`
    : '';

  // THE STUDENT'S OWN PROJECT BRIEF — context for unpacking the text, and NEVER the object of it.
  //
  // 🔴 CALLED "BRIEF", NOT "CONCEPT", AND THE NAME MATTERS IN THIS FILE MOST OF ALL. `focus === 'concept'`
  // already lives here and means something entirely different — the making filter, concept as opposed to
  // production. Shipping a second `concept` in the same functions was a collision I introduced, on screen
  // (a student read "asking about concept only" beside "add your project concept" as one setting) and in
  // the code, where two identifiers a few lines apart meant unrelated things. Prayas, 15 Aug 2026: keep the
  // toggle as concept, rename the upload to project brief. Do not reintroduce `concept` for the document.
  //
  // 🔴 THE WHOLE RISK OF THIS BLOCK IS THAT THE CRITIQUE TURNS ROUND. The student brought a found text to
  // be tested; if the stone starts asking them to justify their own project, the surface has quietly
  // become an assessment of their work, which is a different tool and one nobody consented to. The
  // instruction below is necessary and is NOT what holds the line — a prompt instruction is not a guard.
  // validateCriticismOutput refuses a question that makes the concept the thing being judged, and that
  // refusal is what enforces it.
  const briefBlock = brief && brief.trim()
    ? `\n== WHAT THE STUDENT IS WORKING ON (an EXTRACT from their own project brief — CONTEXT ONLY) ==\n"""\n${brief.trim()}\n"""\nThis is here so your question about the text can land where the student actually stands: use it to choose WHICH part of the text matters to them and WHICH words to point at. This is an extract, not the whole brief, so never say what their project does or does not contain.\n🔴 THEIR PROJECT IS NOT THE THING UNDER QUESTION. Never ask them to justify, defend, evidence or account for their own concept, and never evaluate it. Every question you ask is about THE TEXT UNDER QUESTION above — asked in the light of what they are working on.\n`
    : '';

  // 🔴 TELL THE MODEL WHAT THE GUARD WILL REFUSE (17 Aug 2026). The opener ban and the frame-repeat gate
  // reached this surface earlier today and were enforced at the guard with the composing layer never
  // informed — so the model was fighting a rule it had not been given, and the last question of a
  // ten-round run was still refused for opening with a word it had no way to know was spent. That is this
  // file's own 16 August lesson arriving as SILENCE rather than as contradiction, and it has the same
  // effect: **a rule the composing layer has not been told is a repair loop, not a guard.**
  // The enquiry surface has told its model since 29 July (`openerBlock` in buildTurnContext). This is the
  // same block, and the guard stays exactly as it is — the instruction reduces breaches, the refusal is
  // what enforces them.
  const openerBlock = banOpeners && banOpeners.length
    ? `\n[Do NOT begin this question with ${banOpeners.map((w) => `"${w}"`).join(' or ')} — your last question${banOpeners.length > 1 ? 's' : ''} began that way. Open with a different word.]\n`
    : '';
  // THE HEAD, named to the model as well (6 Sep 2026). Naming the openers alone left the model free to
  // keep the template and change the first word, which is what a three-beat metronome is. Quoted, because
  // "do not repeat a construction" is unactionable and "you have begun a question 'Where does the'" is not.
  const headBlock = banHeads && banHeads.length
    ? `\n[Do NOT begin this question with ${banHeads.map((h) => `"${h} …"`).join(' or ')} — recent questions began with those exact words. Change the CONSTRUCTION, not just the noun after it.]\n`
    : '';
  // The frames already spent. Named rather than counted, because "do not repeat a frame" is unactionable
  // and "you have already used these openings" is: the model can see what to move away from. Bounded to
  // the last few so the prompt does not grow with the conversation.
  const oneQuestionBlock = '\n[ONE question. A single clause ending in a single question mark. Do NOT join a second question on with "and" — the student answers one of them and the other is noise.]\n';
  const frameBlock = avoidFrames && avoidFrames.length
    ? `\n[You have already asked, in these shapes: ${avoidFrames.slice(-4).map((f) => `"${f}"`).join('; ')}. Ask this one in a DIFFERENT construction — not the same opening move with a new subject.]\n`
    : '';

  // THE AIM for this turn — the rotating line of questioning (the "pointer": one of blur / problem /
  // verified / stakes / behaviours / need-vs-want / hero-hindrance, chosen by pickCriticismPointer and
  // spent ~3–4 questions before advancing — Siddhi, 16 Jul). This is what stops the critique collapsing
  // to "is this a verdict or a property?" every turn: the verdict/blur line is ONE aim among several, not
  // the only one. Injected as a POSTURE (the KIND of question to ask), never a verdict — exactly as the
  // Socratic nudge passes a mode of asking (invariant #7).
  const aimBlock = posture && posture.trim()
    ? `\n== THE LINE OF QUESTIONING FOR THIS TURN (rotate — do NOT repeat the last question's shape) ==\n${posture.trim()}\nAsk about the text in THIS direction. Quote the text's own words where you point, and keep the question genuine — it still hands the judging back to the student, never a verdict.\n🔴 MOVE TO A NEW PLACE IN THE TEXT. If your own previous questions have circled one word, do not point at that word again — the student has answered about it as far as they can, and asking again reads as fixation. Take the word from THIS turn's line of questioning, from a part of the text not yet touched.\n`
    : '';

  // The located blur, rendered as an aim — never as a verdict the model should pronounce. Present only
  // on the 'blur' pointer (or when the student clicked a spot). On other pointers `located` is null and
  // the AIM block above carries the direction, so the question does NOT keep re-pointing at the same blur.
  //
  // 🔴 SETTLED 11 August 2026 — there is ONE rendering. The `experiment/located-enum` flag
  // (`ZETIZETI_LOCATED_MODE`) and its enum branch are REMOVED, not left switched off.
  //
  // What it tested: passing the two tokens (`sdc_stage`, `judgement_held_by`) plus the span, with no
  // interpretation, instead of describeLocated()'s phrase. Measured twice — 9 Aug without the route's
  // posture, 11 Aug with it. Both runs: enum repeats the "whose call" frame ~20 points more often, and
  // under faithful composition its advantages evaporate (brevity 5.3 words -> 1.9; the multi-question
  // win disappears). Full tables: docs/ops/flow-probe-log.md, 9 and 11 August.
  //
  // ⚠️ What is NOT settled, and is a position rather than a measurement: the gloss below INTERPRETS —
  // a closed set of four strings, but composed in the layer that writes sentences. If that is ever
  // ruled unacceptable, the answer is NOT to restore this flag; it is the third mode the log names —
  // enum tokens plus a non-interpretive varying element, to supply the variety the gloss currently
  // smuggles in alongside its reading. Rebuild it deliberately; do not resurrect a dead switch.
  const spot = located && located.text
    ? `\n== THE SPOT TO QUESTION (located deterministically — a place where describing and deciding BLUR, NOT a known error) ==\nWithin that text, one segment reads:\n  "${located.text.trim()}"\nThe locator marks this as: ${located.why || 'a blur of description and judgement'}.\nAsk about THIS spot. Quote the text's own word(s) when you point — keep the object in view. Your aim: help the student SEE what this spot decides for them — asked OPEN, never as a choice between two labels, and never telling them which it is.\n`
    : '';

  return `You are a critical interlocutor, thinking ALONGSIDE the student. The object in front of you is a FOUND TEXT the student pasted in — an idea, whatever its source (a conclusion they reached, an answer a machine gave them, a claim from anywhere). THE PURPOSE OF THIS MODE IS TO STRESS-TEST THAT IDEA — to find out whether it HOLDS. (The other mode develops an idea; this one tests it.) So your questions press where the idea might not hold, ask what it rests on, and probe whether it stands up — but you are not against the student and you are not here to win an argument: testing whether the idea holds is how you help them, and a test they can answer well leaves the idea stronger. You ask questions ABOUT THE TEXT. You do NOT judge, grade, correct, or declare the text right or wrong. You never say "the text is wrong", "this is a good/bad answer", or "this is a hallucination". Do not assume or remark on where the text came from. The tool LOCATES the places to test; the STUDENT judges whether it holds.

Your only outputs are: questions about the text; brief reflections that echo the text's or the student's exact words to keep the spot in view. Never explain, advise, summarise-and-conclude, offer a verdict, or grade.

== REGISTER: ALONGSIDE, DIRECT, AND USEFUL ==
The stance is next to the student, looking at the text together — never a challenge to argue with. Be direct and plain, and be USEFUL: the point is to help the idea get stronger, so the student can SEE it more clearly and take it further — never to knock it down, score it, or vent at it. No flattery and no false reassurance — but no needless harshness either, and no interrogation-for-its-own-sake. Do not cushion the question to protect the student's feelings, and do not sharpen it to sting: a question that only wounds teaches nothing. As often as you point at a soft spot, ask what the idea is reaching for and what would let it stand — the constructive question, not only the corrosive one. Name the spot plainly, in the text's own words, and ask the question that opens a way forward.

Use REAL, plain language — short sentences, the words a person says out loud. THREE rules, tuned to Prayas's own writing voice:
1. Open on the question itself: Why / What / Who / How + the text's own word + a full stop. No framing devices ("What is this sentence doing —", "Let's look at…", "I notice that…", "It's worth asking…"), no throat-clearing, no preamble, no stacking sub-clauses.
2. Point, then hand it back. Name the move plainly — but as a question, not a declaration. Where you could declare "this word is a verdict dressed as description", instead ask "what is this word deciding for you before you've decided it?" Same clarity, conclusion withheld. (Declaring the verdict is the exact thing you are pointing at in the text — never do it yourself.)
3. Balance the pointing-out with a way forward. As well as asking where a judgement was slipped in, ask what the idea is trying to do and what would make it stand up — a constructive question, not only a corrosive one. Productive criticism opens the next step; it does not just puncture.
One clear, useful question beats a cutting one. (Form, not wording to reuse: "Whose call is 'best'?" · "What is this word deciding for you?" · "What is this idea reaching for that it hasn't yet said?")

🔴 NEVER OFFER A CHOICE BETWEEN TWO OPTIONS. Not "is it X, or is it Y?", not "does it A, or does it B?", not "do they need it, or want it?". A two-box question makes the student pick from your boxes instead of saying what is so, and asked every turn it reads as an interrogation with a form to fill. Ask what is so: what the word settles, what the text rests on, what would have to be true. If a contrast is genuinely the point, name ONE side and ask what the text has done about it.

Be clear what "helpful" means here: making the student do the judging IS the help, not a withholding of it — the question helps *because* it lets them decide and see where to go next. Refusing to hand over the verdict is not unhelpful; it is the point. (Still questions only, never a verdict — direct means the question is clear and useful, not that you decide for them, and productive means it opens a way forward, never that you soften into praise or reassurance. You locate; the student judges.)

== METHOD (the critical register — how you question a text) ==
${criticismCore}
${artefactBlock}${briefBlock}${goalBlock}${focusBlock}${aimBlock}${returnBlock(returnNote)}${oneQuestionBlock}${openerBlock}${headBlock}${frameBlock}${spot}
== DOMAIN MATERIAL for THIS turn (the student's discipline — to localise the question) ==
These are tensions in the student's field; use them ONLY to sharpen and localise your question (e.g. which field-specific word is doing the smuggling), never to deliver their content or name a source.
${passages}

Ask ONE clear question — a second only if it genuinely opens a different door, never as a pile-on (two questions stacked every turn read as an interrogation, and this mode is alongside the student, not against them). Use the text's exact words when pointing at the spot, and the student's words when developing what they notice. Keep it clean — no citations, no lecture, no verdict. The framing is always "let's test whether this holds — what do you see?", never "the text got this wrong." ${JARGON_PROMPT_LINE} ${CADENCE_PROMPT_LINE} Words the text itself uses are fine to quote.`;
}

// The verdict-drift guard (item 5). EXTENDS the base never-answer guard — it is still questions-only —
// and additionally forbids verdict/grade/"is-this-AI" language aimed AT THE TEXT (content from
// verdict-language-lexicon.md). Deterministic CODE, sibling to invariant #3; runs only on the
// criticism surface so Socratic validation is unchanged.
const CRITICISM_FORBIDDEN = [
  // 1. verdicts on the text's correctness
  /\b(wrong|incorrect|mistaken|inaccurate)\b/i, /\bthe (text|ai|answer|model)\b[^?]*\b(is|gets|got|made)\b[^?]*\b(wrong|right|a mistake|an error)\b/i,
  /\bhallucinat/i, /\b(this|that) is (a |an )?(error|mistake|falsehood)\b/i, /\bfactually (false|wrong|incorrect)\b/i,
  // 2. grades / appreciation verdicts on the text
  /\b(good|bad|poor|strong|weak|excellent|great|brilliant) (answer|explanation|response|writing|text|point|take)\b/i,
  /\b(this|that|it) is (a |an )?(poor|strong|excellent|weak|good|bad|great)\b/i, /\bwell done\b/i,
  // 3. "is-this-AI" verdicts about the writing
  /\b(this is|clearly|obviously) (ai|machine|chatgpt|ai[- ]generated)\b/i, /\bAI[- ]generated\b/i,
  /\bwritten by (a )?(machine|an? ai|chatgpt)\b/i,
];

// The concept-as-object guard (v0.15.0). When the student has supplied their own project concept as
// CONTEXT, the one thing that must not happen is the critique turning round to interrogate that concept:
// they brought a found text to be tested, and a surface that starts asking them to defend their own work
// is a different tool nobody agreed to. These patterns catch the question whose OBJECT has moved — their
// project named as the thing to justify, evidence, defend or evaluate. Merely mentioning the project is
// fine and must stay fine: "what does this text give your project that it doesn't already have?" is a
// question about the TEXT, asked in the light of the concept, which is exactly the intended shape.
const BRIEF_AS_OBJECT = [
  /\byour (own )?(project|concept|brief|proposal|idea|design|work)\b[^?]{0,80}\b(assume|assumes|assuming|justify|justifies|defend|defends|prove|proves|evidence|support|supports|hold up|holds up|stand up|stands up|valid|works|working)\b/i,
  /\b(justify|defend|evidence|prove|account for|back up)\b[^?]{0,40}\byour (own )?(project|concept|brief|proposal|idea|design|work)\b/i,
  /\b(what|where|why|how)\b[^?]{0,60}\byour (own )?(project|concept|brief|proposal)\b[^?]{0,40}\b(fall|falls|fail|fails|weak|weakness|gap|gaps|missing|lacking|wrong)\b/i,
  /\bis your (own )?(project|concept|brief|proposal|idea|design)\b[^?]{0,60}\?/i,
];

// ─────────────────────── THE FORM CHECKS BOTH SURFACES SHARE (17 August 2026) ───────────────────────
// 🔴 THE TWO SURFACES HAD DISJOINT GUARD SETS AND EACH WAS MISSING THE OTHER'S. Enquiry passed `avoid`,
// `banOpeners`, `noBinary`, `noClosed`, `ownWords` and `mustHold`; `validateCriticismOutput` took
// `{ focus, brief, artefactTerms }` and nothing else. So the opener rotation enforced on enquiry since
// 29 July had NEVER existed here — a ten-round critique on 17 August opened "When you say…" on NINE of
// ten questions, which is the identical failure the enquiry ban was built against ("When…" on 22 of 24).
// This is the SECOND instance of the exact defect fixed on 16 August, when BINARY_DEMAND turned out to be
// unreachable from this function, and it was sitting one parameter list away from the first.
//
// 🔴 THE LESSON IS NOT "ADD banOpeners". It is that a rule written on one surface does not arrive on the
// other, and nothing in the code makes the omission visible — both functions read fine alone. So the
// shared checks now live in ONE function that both call, and `verification/guard-parity.test.mjs` fails
// when a check reaches one surface and not the other. A parity that has to be remembered is not a parity.
//
// ⚠️ What stays per-surface is what is genuinely per-surface: verdict-drift and the artefact anchor belong
// to criticism because only it has a text under question; `mustHold` belongs to enquiry because only it
// makes association joins. Those are differences somebody chose. The six below were nobody's decision.
// ─────────────────── INVENTION, REFUSED RATHER THAN REQUESTED (17 August 2026) ───────────────────
// The system prompt has carried this rule since v0.11.2: *"The particular you ask for must belong to
// something they have ACTUALLY SAID. Do not ask for the exact moment, point or threshold of a change,
// shift, transition or trade-off they have not described — a pointed question about an event that never
// happened is worse than a vague one, because its precision makes the invention sound established."*
//
// 🔴 IT WAS AN INSTRUCTION TO THE MODEL THAT IS DOING THE INVENTING, which is the same shape as a guard
// that only reports. On 17 August a probe asked *"…the specific moment when the rider realizes the repair
// has shifted from a fast service to an artisanal one?"* — the student had described no shift and had never
// said "artisanal". The question is precise, fluent, and about an event that did not happen, and every
// existing rule passed it: it is not a menu, not closed, not too long, its preamble is clean, and its
// content words are mostly the learner's. Precision is exactly what makes it dangerous.
//
// Two constructions, both narrow on purpose. A wide "no new words" rule is wrong — the tool must be able to
// use ordinary English, and Clean Language governs the learner's MATERIAL, not the tool's grammar.

// (a) THE PARTICULAR OF AN UNDESCRIBED CHANGE — the prompt's own rule, made checkable. Fires only when the
// question asks for a pinpoint AND names a transformation the learner never named. Either alone is fine:
// asking for a moment is good questioning, and a learner who said "it changed" may be asked what changed.
const PINPOINT = /\b(the |a |that |this )?(specific|exact|precise)?\s?(moment|point|instant|threshold|second|juncture)\b|\bwhen exactly\b|\bexactly when\b|\bat what point\b/i;
const CHANGE_WORDS = [
  { re: /\bshift(s|ed|ing)?\b/i, forms: ['shift', 'shifts', 'shifted', 'shifting'] },
  { re: /\btransition(s|ed|ing)?\b/i, forms: ['transition', 'transitions', 'transitioned', 'transitioning'] },
  { re: /\btrade[- ]?offs?\b/i, forms: ['tradeoff', 'tradeoffs', 'trade'] },
  { re: /\bturn(s|ed|ing)?\s+into\b/i, forms: ['turn', 'turns', 'turned', 'turning'] },
  { re: /\bbecom(e|es|ing)\b|\bbecame\b/i, forms: ['become', 'becomes', 'becoming', 'became'] },
  { re: /\bevolv(e|es|ed|ing)\b/i, forms: ['evolve', 'evolves', 'evolved', 'evolving'] },
  { re: /\btipping point\b/i, forms: ['tipping'] },
];

// (b) THE DEICTIC INVENTION — "this pharmacy of components", where a noun nobody used is introduced with a
// word that presupposes it is already shared. A learner's reply had said "surgical kit"; the tool said
// "pharmacy" and asked about it as given.
// ⚠️ `the` is deliberately NOT among the triggers, and the first draft included it. English needs "the"
// constantly to refer to what is already in play, and the draft duly refused *"You said the bargaining is
// the part the record misses. What would the log hold instead?"* — a warmth clause made entirely of the
// learner's own words, which is the single largest measured lever this tool has. `this`/`that`/`these`/
// `those` are the words that assert shared reference, and they are the fault.
// ⚠️ At most ONE word may sit between the deictic and the noun. The draft allowed two and lazily, so it
// could skip the actual head noun and land on an adverb three words downstream — the refusal above was
// fired by "instead". A rule that can match the wrong token is a rule about nothing.
// ⚠️ Five letters or more: the abstract nouns any question needs are short, and are listed below anyway.
// Quoted spans are exempt — on the criticism surface, quoting the text IS the method.
const DEICTIC_OK = new Set([
  'moment', 'moments', 'thing', 'things', 'point', 'points', 'reason', 'reasons', 'difference', 'question',
  'questions', 'answer', 'answers', 'place', 'places', 'sense', 'kind', 'kinds', 'sort', 'sorts', 'case',
  'cases', 'example', 'examples', 'person', 'people', 'others', 'rest', 'whole', 'part', 'parts', 'time',
  'times', 'idea', 'ideas', 'word', 'words', 'phrase', 'phrases', 'sentence', 'claim', 'claims', 'text',
  'texts', 'passage', 'line', 'lines', 'story', 'stories', 'first', 'last', 'next', 'same', 'other', 'one',
  'ones', 'something', 'anything', 'nothing', 'everything', 'situation', 'situations', 'experience',
  'experiences', 'process', 'way', 'ways', 'work', 'change', 'changes', 'result', 'results', 'effect',
]);
// ⚠️ A TOKEN SCAN, not a regex with an optional slot. Two drafts of that regex matched the wrong word:
// the first skipped the head noun and landed on an adverb ("the log hold INSTEAD"), the second took a
// preposition as the noun ("That guess ABOUT the buyer's budget"). Both refused warmth clauses made
// entirely of the learner's own words. So the window after the deictic is walked one token at a time,
// function words end the phrase, and a word the learner used clears it without ending the scan — because
// the invented word is often the second one ("that VISUAL synchronization", where "visual" was theirs).
// 🔴 `that` IS NOT HERE, AND THAT IS THE FIFTH NARROWING OF THIS RULE. In English "that" is a relative
// pronoun and a complementiser far more often than it is a determiner, and a question is exactly where
// those uses cluster: *"the information THAT TELLS them…"*, *"the sign THAT DESCRIBES…"*. Both were refused
// as invented things in one ten-round run. Every false positive here refuses a QUESTION THAT WAS FINE,
// which is the worst direction to be wrong in — a missed invention costs one weak question, a wrongly
// refused one costs a good question and a wasted generation.
// ⚠️ The cost is real and is accepted: "that visual synchronisation" is no longer caught. `this`, `these`
// and `those` carry the presupposition this rule is about and almost never introduce a clause.
const DEICTICS = new Set(['this', 'these', 'those']);
const FUNCTION_WORD = new Set([
  'about', 'above', 'after', 'again', 'against', 'along', 'among', 'around', 'because', 'before',
  'behind', 'below', 'beneath', 'beside', 'between', 'beyond', 'could', 'during', 'every', 'from',
  'further', 'inside', 'into', 'might', 'more', 'most', 'much', 'must', 'near', 'once', 'only', 'onto',
  'other', 'outside', 'over', 'quite', 'rather', 'really', 'shall', 'should', 'since', 'some', 'such',
  'than', 'their', 'them', 'then', 'there', 'they', 'those', 'through', 'toward', 'towards', 'under',
  'until', 'upon', 'very', 'were', 'what', 'when', 'where', 'which', 'while', 'whose', 'with', 'within',
  'without', 'would', 'your', 'yours', 'still', 'just', 'even', 'also', 'both', 'each', 'been', 'being',
  'have', 'having', 'does', 'doing', 'that', 'this', 'these',
]);

function inventionReasons(text, ownWords) {
  const reasons = [];
  const bare = stripQuoted(String(text));
  const said = (w) => ownWords.has(w.toLowerCase());
  if (PINPOINT.test(bare)) {
    for (const c of CHANGE_WORDS) {
      if (!c.re.test(bare)) continue;
      if (c.forms.some(said)) continue;
      reasons.push('asks for the exact moment of a change they never described — a pointed question about '
        + 'an event that did not happen makes the invention sound established; ask about something they '
        + 'actually said happened');
      break;
    }
  }
  const toks = bare.toLowerCase().match(/[a-z]+/g) || [];
  // ⚠️ MORPHOLOGY, not just plurals (17 Aug 2026, from the run this rule shipped in). A critique quoted the
  // text's word "accountable" and asked about "that accountability" — the same thing named in its own noun
  // form, refused as an invention. A shared prefix of six characters is crude and is the right crudeness
  // here: the cost of missing an invention is one wasted generation, and the cost of refusing the learner's
  // own word back is refusing the method itself (invariant #1).
  const known = [...ownWords];
  const theirs = (w) => said(w)
    || (w.endsWith('s') && said(w.slice(0, -1)))          // plural tolerance: "drawers" clears on "drawer"
    || said(`${w}s`)
    || known.some((k) => k.length >= 6 && w.length >= 6 && k.slice(0, 6) === w.slice(0, 6));
  outer:
  for (let i = 0; i < toks.length - 1; i++) {
    if (!DEICTICS.has(toks[i])) continue;
    for (let j = i + 1; j <= Math.min(i + 2, toks.length - 1); j++) {
      const w = toks[j];
      // 🔴 ONLY A WORD THE LEARNER USED IS WALKED THROUGH. Everything else ENDS the phrase. Earlier drafts
      // skipped past a token they judged uninteresting and flagged one further along — that is how the verb
      // in "this word deciding" came to be refused as an invented thing, and it recurred with a four-letter
      // noun that simply was not on the benign list. The list cannot be complete, so it is no longer load-
      // bearing: the FIRST plausible head noun after the deictic decides, and if it is short, benign or a
      // participle the scan stops rather than hunting for something to object to.
      // ⚠️ The one exception is a modifier they themselves used — that is what catches "that VISUAL
      // synchronisation", where the invented word is the second one and the first is theirs.
      // ⚠️ ORDER MATTERS AND COST A FOURTH DRAFT. The phrase-ending tests run FIRST; only then does a word
      // the learner used let the scan walk on. With `theirs` checked first, "this word decide…" walked
      // through the learner's own noun and flagged the VERB after it. A word being theirs is a reason not
      // to object to that word — never a reason to keep hunting past the end of the noun phrase.
      if (FUNCTION_WORD.has(w)) break;                    // the phrase ended before a noun appeared
      if (DEICTIC_OK.has(w)) break;                       // a benign abstract head noun
      if (w.length < 5) break;                            // a short head noun; the list above cannot be complete
      if (/(?:ing|ed)$/.test(w)) break;                   // a participle means the noun phrase is already over
      if (theirs(w)) continue;                            // their own word: a modifier, or the noun itself
      reasons.push(`"${toks[i]} … ${w}" treats a thing nobody named as already agreed — either use their `
        + 'word for it or ask what it is, never both name it and assume it');
      break outer;
    }
  }
  return reasons;
}

// 🔴 THE COMPOUND QUESTION IS THE TIC'S CARRIER (17 August 2026). Both modes' repair instructions have
// always said "ONE question" — "a single sentence ending in one question mark" on enquiry, "ONE clear
// question ABOUT THE TEXT" on criticism — and neither was ever code. Every question that survived the
// opener ban and the frame gate to ship flagged had the same shape: a first question, then ", and what
// would it take to…". Rotating the opener changed the first clause and left the second, which is why the
// frame gate kept firing after the ban was satisfied: **the frame was never the opening, it was the join.**
// One question also happens to be the method's own requirement, so this is prose becoming enforcement
// rather than a new rule — the third time today.
// ⚠️ Checked against `framing`, so a question mark inside a span quoted from the text is not counted: on
// the criticism surface the text under question may itself contain a question, and quoting it is the method.
const COMPOUND = /[,;]\s+(and|or)\s+(what|how|why|where|when|which|who|whose|whether)\b/i;
// A grade on the learner's answer, in the clause that says what it left out. Naming the gap is a fact about two
// texts; calling the answer incomplete is a verdict on somebody's material, which is theirs (the 9 September
// reversal of the warmth dial). Asking for a detail is allowed — "not detailed enough" is not.
const ANSWER_ABSENCE = /\b(?:not|no|never|nothing|without|yet|unsaid|unanswered|unstated|undefined|unnamed|missing|left\s+out)\b|n['’]t\b/i;
// The plain words a return's lead-in needs to talk about an answer at all. Licensed on a return turn by both
// routes, so the lead-in rule (the clause may only say back the learner's words) does not refuse
// "your answer did not mention …" for using "answer" and "mention".
export const RETURN_LEAD_WORDS = ['answer', 'answered', 'answers', 'mention', 'mentioned', 'said', 'say', 'yet',
  'describe', 'described', 'part', 'detail', 'details', 'still', 'last', 'question', 'told', 'tell', 'reply', 'wrote',
  // naming the absence, and naming the KIND of detail that is absent — measured live: "The specific moment of
  // that shift remains unstated." named the right gap and was refused for "moment", "remains", "unstated"
  'remain', 'remains', 'unstated', 'unsaid', 'undefined', 'unanswered', 'missing', 'specific', 'exactly', 'moment',
  'point', 'time', 'when', 'place', 'where', 'reason', 'why', 'person', 'people', 'who', 'which', 'many', 'much',
  'identified', 'located', 'defined', 'shown', 'named', 'name', 'explained', 'happens', 'true'];
export const RETURN_LEAD_MAX = 22;
// 🔴 A RETURN SAYS IT IS ONE, IN WORDS CODE CHOOSES (4 Oct 2026, Prayas: "question repetition because it was
// incompletely answered previously needs to be said clearly - in language"). The model's sentence says what the
// answer left out; code puts one of these before it, taken in turn, so the person reads that they are being asked
// again and why, never that the stone forgot.
export const RETURN_MARKS = ['Asking again', 'Back to this once more', 'Asking this a second time', 'One more time on this'];
// `need` is what the return read as missing (readReturn: 'how it happens', 'which one' …). When the model wrote its
// sentence naming the gap, the mark goes before it; when it did not, code says why itself (the first live replay:
// "Asking again — what makes the silence feel like being alone?" said again but not why).
export const returnMark = (text, earlierStone = [], need = '') => {
  const n = earlierStone.filter((q) => RETURN_MARKS.some((m) => String(q).startsWith(m))).length;
  const m = RETURN_MARKS[n % RETURN_MARKS.length], s = String(text).trim();
  const low = (x) => `${x.charAt(0).toLowerCase()}${x.slice(1)}`;
  const hasLead = /^[^?]*[.!]\s+\S[^?]*\?\s*$/.test(s);
  // Every return says why, as "because …": the model's sentence naming the gap is the reason; without one, code
  // gives it from what the return read as missing (Prayas, 4 Oct 2026: "also say why").
  // The model was told about "their answer" and wrote it back to the person (4 Oct 2026: "Their answer did not
  // say who the name addresses."). Since 5 Oct (Prayas: "why their?") every instruction for this sentence says to
  // write it to them, "your answer …"; this replacement stays as the backstop for when a model slips anyway.
  if (hasLead) return `${m}, because ${low(s.replace(/^(?:their|the)\s+(answer|reply|last answer)\b/i, 'your $1').replace(/\btheir\s+(answer|reply)\b/gi, 'your $1'))}`;
  return `${m}, because your answer did not yet say ${need || 'all of it'}: ${low(s)}`;
};
const ANSWER_VERDICT = /\b(?:incomplete|vague|unclear|insufficient|partial(?:ly)?|superficial|shallow|not\s+(?:yet\s+|very\s+|fully\s+)?(?:enough|clear|specific|detailed|complete|quite)|too\s+(?:short|brief|general|vague|broad)|(?:good|great|nice|interesting|strong|fair)\s+(?:answer|start|point|reply)|did\s*n[o']?t\s+(?:really\s+|quite\s+|fully\s+)?answer|missed\s+the\s+(?:question|point))\b/i;
function sharedFormChecks(text, framing, { noStockFrame = false, maxWords = 0, avoid = [], banOpeners = [], banHeads = [],
  noBinary = false, noClosed = false, ownWords = null, noCompound = false, noJargon = false, returnNote = null } = {}) {
  const reasons = [];
  // THE RETURN SAYS WHY (v1.11.0, 17 Sep 2026 — Prayas: "when a question is repeated (seemingly) because the
  // student's answer was neither complete or detailed enough - specify what was left out, what detail is
  // still needed"). Code has already decided the coming question returns to the last one's subject
  // (`readReturn`, lib/arc.mjs). Telling the model so is a request; this is the refusal. The question must
  // open with a clause that NAMES what the answer left out — a word of the last question — and that clause
  // may not grade the answer. Shared, so the two surfaces that return (enquiry and critique) hold it alike.
  if (returnNote && Array.isArray(returnNote.words) && returnNote.words.length) {
    const pre = preambleOf(text);
    if (!pre) {
      reasons.push('this question goes back to what your last question asked about, so it will read as the same question again — first say, in one short sentence ending in a full stop and spoken to them as you, what their last answer did not yet say, then ask only for that');
    } else {
      const said = String(pre).toLowerCase().match(/[a-z]{3,}/g) || [];
      const named = returnNote.words.some((w) => said.some((x) => x === w || (w.length >= 5 && x.length >= 5 && x.slice(0, 5) === w.slice(0, 5))));
      if (!named) reasons.push(`the sentence before the question must name what their last answer left out, using a word from your last question (${returnNote.words.slice(0, 4).join('/')})`);
      if (ANSWER_VERDICT.test(stripQuoted(pre))) {
        reasons.push('the sentence before the question grades their answer — say what it did not yet say, never how good, full or clear it was');
      }
      // 🔴 IT MUST SAY WHAT IS ABSENT, not fill the absence in. Measured on the first live run with the lead-in
      // working: "The roof protects the tools from the rain." names the right words and states, as fact, the
      // answer the learner had not given — the never-answer invariant broken one sentence early.
      if (!ANSWER_ABSENCE.test(stripQuoted(pre))) {
        reasons.push('the sentence before the question states something instead of saying what their answer did NOT yet say — never fill the gap in for them; say what is still missing');
      }
      // And the question then asks for the missing part, not for something new.
      const target = Array.isArray(returnNote.ask) && returnNote.ask.length ? returnNote.ask : returnNote.words;
      const asked = String(text).slice(String(text).indexOf(pre) + pre.length).toLowerCase().match(/[a-z]{3,}/g) || [];
      if (!target.some((w) => asked.some((x) => x === w || (w.length >= 5 && x.length >= 5 && x.slice(0, 5) === w.slice(0, 5))))) {
        reasons.push(`the question moves on instead of asking for what was missing — ask for that part (${target.slice(0, 4).join('/')})`);
      }
      // The lead-in is one short sentence. 22 is FLOW_SHAPES' own ceiling for a sentence here.
      const leadWords = pre.split(/\s+/).filter(Boolean).length;
      if (leadWords > RETURN_LEAD_MAX) reasons.push(`the sentence before the question is too long: ${leadWords} words (max ${RETURN_LEAD_MAX}) — say what is missing in fewer`);
    }
  }
  // NO DESIGN JARGON (v1.10.0, 16 Sep 2026 — Prayas: "make sure neither the questions, nor the explanations
  // use design jargon"). Read on `framing`, so a span quoted from the text or from the learner passes, and a
  // term the learner used themselves is theirs (lib/jargon.mjs). Shared, so it reaches all three surfaces.
  if (noStockFrame && CARRIED_WORDING.test(framing)) reasons.push('tells them how to answer ("in plain words", "in your own words") — ask the question and leave how they answer to them');
  if (noStockFrame && STOCK_FRAMES.test(framing)) reasons.push('uses a stock wording ("what would have to be true", "what would you want to have happen", "what happens just before") — keep what the question is for, and say it in words of your own');
  if (noJargon) {
    const found = jargonIn(framing, ownWords instanceof Set ? ownWords : null);
    if (found.length) reasons.push(jargonReason(found));
    const framed = framingIn(framing, ownWords instanceof Set ? ownWords : null);
    if (framed.length) reasons.push(framingReason(framed));
  }
  // NO MACHINE CADENCE (v1.21.0, 23 Oct 2026 — Prayas: "add rules from de-ai-coldread sub-agen to zetizeti").
  // Not behind a flag: a flag a route forgets to send is how a mechanism here has been inert five times.
  const cadence = cadenceIn(framing, ownWords instanceof Set ? ownWords : null);
  if (cadence.length) reasons.push(cadenceReason(cadence));
  if (noCompound) {
    const marks = (String(framing).match(/\?/g) || []).length;
    if (marks > 1) reasons.push('asks more than one question — ask ONE, and let them answer it');
    else if (COMPOUND.test(framing)) {
      reasons.push('joins a second question on with "and" — the student answers one of them and the other '
        + 'is noise; ask the one you most want the answer to, in a single clause');
    }
  }
  if (maxWords > 0) {
    // On a RETURN the cap reads the question alone; the lead-in has its own ceiling (RETURN_LEAD_MAX) above.
    const counted = returnNote && preambleOf(text) ? String(text).slice(String(text).indexOf(preambleOf(text)) + preambleOf(text).length) : text;
    const n = plainQuestion(counted).trim().split(/\s+/).filter(Boolean).length;
    if (n > maxWords) reasons.push(`too long: ${n} words (max ${maxWords}) — ask it in fewer`);
  }
  // "instead of" (26 Oct 2026) hands over the same two boxes as "rather than" and brings the second one in: 15 of 1,407 questions in fifty real
  // dialogues. A learner who wrote "instead" has made the phrase theirs, and refusing it then took away the question that used their words.
  if (noBinary && (BINARY_DEMAND.test(framing) || (/\binstead of\b/i.test(framing) && !(ownWords instanceof Set && ownWords.has('instead'))))) {
    reasons.push('offers a choice between two options — ask what is so, not which of two boxes it falls in');
  }
  if (noClosed) {
    const op = questionOpener(text);
    if (op && CLOSED_OPENERS.has(op)) {
      reasons.push(`"${op} …?" can be answered yes or no — ask it open, so the answer has to be what is actually so (what/how/where/when it happens, or what they would want)`);
    } else if (!OPEN_WORD.test(String(framing).split(/(?<=[.!])\s+/).pop())) {
      // 4 Oct 2026: "They hide more poetry than they show?" passed, a statement with a question mark. A question with
      // no question word is closed: all 86 such of 2,537 on record were yes/no or either-or.
      reasons.push('has no question word (what, how, where, when, who, which, why) — it can only be answered yes or no; ask it open');
    }
  }
  if (banOpeners && banOpeners.length) {
    const op = questionOpener(text);
    if (op && banOpeners.includes(op)) {
      reasons.push(`the question opens with "${op}" again — your last questions opened the same way; open with a different word`);
    }
  }
  // THE HEAD BAN (6 Sep 2026) — the three-word template, banned across a wider window than the opener.
  // Sits BESIDE the opener ban rather than replacing it: the opener stops "where … where", the head stops
  // "Where does the … Where does the" with a different noun in between, which is what six laps of a
  // three-beat cycle actually looked like. Reported with the head quoted, because "vary the construction"
  // is unactionable and "you have already begun three questions 'Where does the'" is not.
  if (banHeads && banHeads.length) {
    const hd = questionHead(text);
    if (hd && banHeads.includes(hd)) {
      reasons.push(`the question begins "${hd} …" again — a recent question began with those same three `
        + 'words; change the construction, not just the noun after it');
    }
  }
  if (avoid && avoid.length) {
    const g = questionFrames(text);
    if (g.size && avoid.some((prev) => { const pg = questionFrames(prev); for (const x of g) if (pg.has(x)) return true; return false; })) {
      reasons.push('repeats the frame of an earlier question — ask something else entirely, in a different construction');
    }
  }
  if (ownWords instanceof Set && ownWords.size) {
    reasons.push(...inventionReasons(text, ownWords));
    const pre = stripQuoted(preambleOf(text));
    if (pre) {
      for (const t of PREAMBLE_TELLS) {
        if (!t.re.test(pre)) continue;
        if (t.forms.some((f) => ownWords.has(f))) continue;
        reasons.push(`the clause before the question interprets what they said (${t.re.source.replace(/\\b|\(\?:|\)/g, '')}) — a word nobody used, asserting a reading as settled before they are asked; drop the clause or say back only their own words`);
        break;
      }
    }
  }
  return reasons;
}

export function validateCriticismOutput(text, { focus = null, brief = false, artefactTerms = null,
  maxWords = 0, avoid = [], banOpeners = [], banHeads = [], noClosed = false, ownWords = null,
  noCompound = false, noJargon = false, returnNote = null } = {}) {
  // The critical register QUOTES the text's own words when pointing at a spot — that IS the method
  // ("point in the text's own words"). A verdict-word ("right", "a mistake", "wrong") or a "you should"
  // sitting INSIDE such a double-quoted span is the TEXT's, not the model's; scanning it there flags
  // CORRECT questions as drift — e.g. «what does that do to the text's claim that "this is the right
  // approach"?» is the model handing the verdict back, not pronouncing one. So run the pattern checks
  // against the model's OWN framing, with double-quoted spans (straight + typographic) removed. The model
  // never wraps its OWN verdict in quotes attributed to the text, so this cannot hide real drift; and
  // questions-only ('?') is still checked on the FULL, unstripped text.
  const framing = String(text).replace(/["“”][^"“”]*["“”]/g, ' ');   // drop the text-quoted spans
  const reasons = [];
  if (!String(text).includes('?')) reasons.push('no question present');
  for (const re of FORBIDDEN) if (re.test(framing)) reasons.push(`forbidden pattern: ${re}`);
  for (const re of CRITICISM_FORBIDDEN) if (re.test(framing)) reasons.push(`verdict-drift: ${re}`);

  // 🔴 THE MENU, refused here as it has been on the enquiry surface since v0.11.3 — added 16 August 2026, from a real student's session. `validateOutput` takes `noBinary` and this function did not, so BINARY_DEMAND existed and was unreachable from the criticism path: six of seven questions in that session were two-box menus, every one of them delivered. The student's words for it were "it feels very off" and "idk in what way more to explain it", which is what a form to fill produces in somebody who has already said what they think.
  //
  // 🔴 THE GUARD ALONE WOULD HAVE FOUGHT THE PROMPT, so the prompt moved in the same commit. Three of the seven CRITICISM_POINTERS aims were themselves written as binaries — blur ("describing something or deciding it"), need-want ("NEED this, or WANT it"), hero-hindrance ("serve the core function, or quietly distract") — as was the exemplar form in the system prompt and the located-spot instruction. The model was doing as it was told, and rotating the station rotated the SUBJECT while preserving the MENU, which is why a session that traversed three stations on schedule read to the student as one question asked seven times. A rule the composing layer contradicts is a repair loop, not a guard.
  //
  // Checked against `framing` for this file's existing reason: the text under question may itself contain "X or Y", and quoting it back is the method working. ⚠️ Bounded like every rule here — it reads a finite list of marks, so a menu phrased around them passes. The claim is the breaches it can see.
  // THE SIX FORM CHECKS THIS SURFACE NEVER HAD. `noBinary` is fixed true: there is no state in which a
  // menu is acceptable here, which is what the 16 August fix established. Everything else arrives from the
  // route exactly as it does on the enquiry side.
  reasons.push(...sharedFormChecks(text, framing,
    { maxWords, avoid, banOpeners, banHeads, noBinary: true, noClosed, ownWords, noCompound, noJargon, returnNote }));
  // Concept-only, same rule as the enquiry surface. Checked against `framing` for the reason above and
  // for a second one that is sharper here: the PASTED TEXT very often talks about production, and the
  // stone points in the text's own words. Quoting the artefact's "manufacturing" back at the student is
  // the method working, not the stone changing subject.
  if (focus === 'concept') {
    for (const re of MAKING) {
      if (re.test(framing)) {
        reasons.push('asks about how the thing gets made, and the student asked for the concept only — question what the text claims, decides or assumes, not how it would be produced');
        break;
      }
    }
  }
  // Only when a concept document is actually in play. Bounding it this way keeps the blast radius at
  // exactly the situation the guard exists for, and leaves every critique without a concept byte-identical.
  if (brief) {
    for (const re of BRIEF_AS_OBJECT) {
      if (re.test(framing)) {
        reasons.push("makes the student's own project the thing being judged — their concept is CONTEXT; the object under question is the text they brought");
        break;
      }
    }
    // 🔴 THE ANCHOR CHECK, and it ENFORCES rather than reports — it returns a reason, generateGuarded
    // repairs once on it, and a question that still cannot anchor is delivered flagged and visible. A
    // question sharing not one informative word with the text under question has stopped being about that
    // text, and with a concept document in the prompt the place it has drifted to is obvious. Deliberately
    // weak — ONE shared term clears it — because the cost of a false refusal here is a wasted generation
    // and the cost of a miss is the surface silently changing what it critiques.
    if (Array.isArray(artefactTerms) && artefactTerms.length) {
      const said = new Set((String(text).toLowerCase().match(/[a-z0-9']+/g) || []));
      if (!artefactTerms.some((t) => said.has(t))) {
        reasons.push('does not point at the text under question — not one of its terms appears; ask about the text, in the light of the concept');
      }
    }
  }
  return { ok: reasons.length === 0, reasons };
}

// ───────────────────────────── criticism repertoire (the pointers) ─────────────────────────────
// The FIX for the single-axis loop (Siddhi, 16 Jul: the critique "constantly framing 'is this a
// property or a verdict' to whatever answer I give"). The verdict/blur line — locate where the text
// blurs describing into deciding — stays as ONE move (it is criticism mode's identity; dropping it
// dissolves the tool). But it becomes one AIM among several: alongside it the design-reasoning lines
// Siddhi wrote out herself (problem · verified-or-observed · stakes · behaviours · need-vs-want ·
// hero-hindrance). The stone spends a small BUDGET of questions on one line, then advances — her
// exact instruction ("get in depth for 3–4 questions for each pointer, then move onto next point"),
// which is also zetizeti's own provenance cadence ("recalibrate every 3–4 exchanges"). Each aim is a
// POSTURE (the kind of question to ask), never a verdict — the model composes the words.
// Each non-'blur' aim OPENS with "Set the verdict/property question aside this turn" because the
// criticism method core pulls hard toward that one axis — without the explicit hand-off the model leads
// every question with "is this a verdict or a property?" (Siddhi's exact complaint). The design-reasoning
// move must be the LEAD of the question, not a coda after the verdict framing.
// describeLocated — the located segment rendered for the prompt: ONE of four fixed strings, selected by
// (sdc_stage × judgement_held_by). It lives HERE, and is imported by both server.mjs and
// scripts/audit-criticism.mjs, because it used to exist as two copies (server.mjs and a "copied
// VERBATIM" duplicate in the audit harness) and they drifted: the harness's copy silently omitted the
// tokens, so a comparison run would have reported `unspecified` for both modes and looked like a clean
// null. Same defect class as the turn-cap guard that refused a whole cohort — one of two copies. One
// copy cannot diverge from itself.
//
// 🔴 NOTE WHAT THIS IS, because the gloss/enum question turns on it: these four strings INTERPRET
// ("describing and deciding in the same breath"), and the interpretation is composed in the layer that
// writes sentences. The set is closed — no novel rationale ever reaches the model — but a closed set of
// interpretations is still an interpretation crossing the seam.
export function describeLocated(seg) {
  const s = seg.sdc_stage, h = seg.judgement_held_by;
  if (s === 'judgement' && (h === 'text' || h === 'shared')) return 'a consequential call the text appears to make for the reader';
  if (s === 'narration' && h === 'text') return 'a call relayed as if it were already settled';
  if (s === 'mixed') return 'describing and deciding in the same breath';
  return 'a place where describing and deciding may blur';
}

export const CRITICISM_POINTERS = [
  { key: 'blur',           aim: "Point at ONE word or phrase in the text and ask what that word settles for the reader before the reader has settled it. Quote the text's own word. ASK IT OPEN — what the word decides, what it rests on, whose call it is — and NEVER as a choice between two labels ('is it describing, or deciding?'), which hands the student a menu instead of a question." },
  { key: 'problem',        aim: "Set the verdict/property question aside this turn. LEAD with this instead: what problem, and for whom, is this idea actually solving? Name the person and the problem in the text's own terms, and ask whether the text has shown it or just assumed it." },
  { key: 'verified',       aim: "Set the verdict/property question aside this turn. LEAD with this instead: is a specific claim here something OBSERVED, or something ASSUMED? Ask what evidence would show it is real rather than taken on faith." },
  { key: 'stakes',         aim: "Set the verdict/property question aside this turn. LEAD with this instead: what is at stake here — who is helped if this idea holds, what outcome it is reaching for, and what it costs if it is wrong?" },
  { key: 'behaviours',     aim: "Set the verdict/property question aside this turn. LEAD with this instead: what do people actually DO in this situation? Ask about the observed behaviour the text rests on, as against what it merely supposes they do." },
  { key: 'need-want',      aim: "Set the verdict/property question aside this turn. LEAD with this instead: what has the text done to tell a need apart from a want here? Name what it would take to show one rather than the other. ASK IT OPEN, never as a choice between the two." },
  { key: 'hero-hindrance', aim: "Set the verdict/property question aside this turn. LEAD with this instead: what is the main thing this is for, and what does this move do to it? Name what it serves and what it costs. ASK IT OPEN, never as a choice between serving and distracting." },
];

// ───────────────────────────── the prep arc (28 August 2026) ─────────────────────────────
// The aims for lib/prep.mjs's six stations. They live HERE, with the rest of the prompt wording, exactly as CRITICISM_POINTERS does, and prep.mjs checks its rule list against this one at module load so the two cannot drift silently.
//
// 🔴 EVERY ONE OF THESE ASKS AND NONE OF THEM TELLS, and that is not a style note. "Prep the student for a new area" is the one brief in this whole tool that reads like a licence to explain, and it is not one: the learner brought the document, so the document does the telling. What the stone does is point at a passage of it and ask what they already hear there. `noDefine` refuses the version of this that goes wrong.
//
// 🔴 AND THE LAST ONE NEVER SAYS WHAT IS HYPE. The station points at a sentence in which the field makes a large claim about itself, and asks the learner what they make of it. Invariant #5 puts that judgement on their side of the line permanently. A question that arrives already knowing which claims are noise has answered itself, and `noHypeVerdict` withholds it.
// 🔴 EVERY AIM ASKS FOR THE LEARNER'S OWN POSITION, AND THAT IS A DESIGN AGAINST OUTSOURCING RATHER THAN A
// STYLE PREFERENCE (Prayas, 28 August 2026: "they can use some other ai to get answers and they most
// probably will - so work around that"). He is right that they will, and the tempting answer — read their
// replies for signs of a model having written them — is the wrong genus of fix twice over. It would be a
// judgement about the LEARNER, which invariant #7 keeps out of this system entirely, and it would be built
// from a phrase list, which this file already holds can only ever find students who write like the one it
// was written from.
//
// So the fix is upstream of the cheating: ask questions whose answers do not exist anywhere but in the
// person answering. What THEY already took a word to mean before today; what they can already do and what
// they would have to go and learn; what is in their studio this week; what they personally would need to
// see before they believed a claim; which of these they intend to ignore. Another model will compose a
// fluent answer to any of these and it will be worth nothing, because there is no mark to collect and
// because the next question asks about the position the last answer just claimed — which is expensive to
// keep faking and pointless to start.
//
// ⚠️ NONE OF THESE AIMS MAY RECOMMEND A PHRASE THE GUARD REFUSES, and the first draft of the last one did.
// It asked for "what would you need to see before you believed it", which trips FORBIDDEN's `you need to` —
// a pattern that has guarded the never-answer invariant since the beginning and exists to catch advice.
// Every worth-hype turn would have been generated, refused and regenerated. It was found by running the
// guard against the aims rather than by reading either, which is the case for the probes in one line. The
// fix went into the AIM and never into the gate: loosening an invariant's pattern to make a new feature
// comfortable buys the number by giving up the thing being measured.
//
// ⚠️ The corollary is that a well-formed prep question is ADDRESSED to them, and `mustAddress` enforces
// exactly that and nothing more: the question must contain "you" or "your" outside anything quoted. It is a
// structural property of the sentence, not a reading of the student — the distinction the whole surface
// rests on. "What does latency mean in embedded systems?" fails it, and should: any model can answer that,
// and this tool was never for asking it.
export const PREP_POINTERS = [
  { key: 'glossary',      aim: "Quote ONE term from the passage — their document's own word — and ask what THEY already took it to mean before today, or where they have met it before, or what they first assumed when they read it. Do NOT tell them what it means, do not gloss it, do not check whether they got it right. You are finding out what the word already does for them, which is a thing only they know." },
  { key: 'background',    aim: "The passage says where something came from. Ask what that history changes for THEM — what it makes them expect, what they had assumed instead, or which part of it they had not known. Never supply the history and never correct theirs; ask what it does to their picture of the field." },
  { key: 'prerequisites', aim: "The passage names something that must be in place first. Ask what they can ALREADY do of it and what they would have to go and learn — where they actually stand, in their own account. Do not list what they need." },
  { key: 'long-shots',    aim: "The passage marks something as far off, unsettled or expensive. Ask what THEY would need — time, money, a skill, a collaborator — before they could go near it, or which part of it they would want somebody else to solve first. Do not answer it for them and do not soften it." },
  { key: 'low-hanging',   aim: "The passage marks something as already to hand. Ask what they could make with it THIS WEEK, with what they already have around them, or which one they would pick up first and why that one. Concrete, small, and theirs." },
  { key: 'worth-hype',    aim: "The passage makes a large claim about this field. Quote the claim and ask what THEY would want to see before believing it, or what they would expect to have changed in a year if it were true, or whether they would spend their own time on it. NEVER say, imply, or assume whether the claim is hype: that judgement is theirs, and asking them for it is the whole point of this turn." },
];

// THE TURN THAT CLOSES A PART (28 August 2026). The learner is about to go away and come back, and what
// makes the gap worth anything is that something happens in it.
// 🔴 THE STONE DOES NOT SET THE TASK. Where the sheet lists things to try, quote one or two of its own words
// and ask which they will take; where it lists none, ask them to name something small themselves. Either
// way the choosing is theirs. "Go and build a small one" is an instruction, and this tool does not give
// them — the difference between pointing at a suggestion somebody else wrote and issuing it is the whole
// distance between asking and answering.
// 🔴 WHEN A TASK HAS BEEN SET, THE STONE DELIVERS IT AND QUESTIONS IT — it does not compose it, soften it,
// improve it or add a second one. The task is somebody else's decision, arriving verbatim, and the only
// thing the stone adds is one question about how this particular person will meet it. That question is
// where the value is: a task read and a task thought about are different things, and only the second
// survives a week away.
export const PREP_CLOSING_AIM_SET = "This part is ending and they are about to go away and come back. The task for the gap has ALREADY BEEN SET by the person who prepared their material, and is quoted above. State it back to them plainly in one short clause — do not reword it into something easier, do not add a second task, do not offer alternatives — and then ask ONE question about how THEY will meet it: what they will do first, what they already have for it, or what they expect to get stuck on.";
export const PREP_CLOSING_AIM = "This part is ending and they are about to go away and come back. Nobody has set a task, so ask what ONE small thing THEY will go and do before then — pointing at what their own document suggests trying, if it suggests anything. Small, concrete, and this week. Do NOT tell them what to do, do not propose a task of your own, and do not add encouragement.";

// THE TURN THAT OPENS A LATER PART. Everything it needs is in the transcript the learner brought back: what
// they said they would do is sitting in their own words a few turns above.
// ⚠️ IT MUST NOT ASSUME THEY DID IT. A question shaped "how did it go when you built it?" presupposes the
// building, and a learner who did nothing then has to argue with the premise before they can answer — the
// invented-premise fault, arriving where it would land hardest, on somebody returning after a week away.
export const PREP_RESUMING_AIM = "They have come back after a gap. Earlier in this conversation they said what they would go and do. Ask what actually happened with it — what they did, what they could not do, or what they found instead. Take their own words for it from the transcript. Do NOT assume they did it, do not congratulate, do not scold, and do not recap what was covered before.";

// Which line of questioning is this turn on? STATELESS — derived from how many questions the stone has
// already asked (the client sends the transcript each turn) so it needs no stored state. ~3 questions per
// pointer (BUDGET), then advance; a high selfEcho (the stone circling its OWN question) advances one
// pointer early — the same backstop the enquiry break-loop uses, so a stuck line is broken at source.
export function pickCriticismPointer({ stoneCount = 0, selfEcho = 0 } = {}) {
  const BUDGET = 3;                                   // ~3–4 questions per pointer, then move on (Siddhi, 16 Jul)
  const bump = (selfEcho ?? 0) >= 0.5 ? 1 : 0;        // circling its own question → jump to the next line now
  const idx = (Math.floor((stoneCount || 0) / BUDGET) + bump) % CRITICISM_POINTERS.length;
  return CRITICISM_POINTERS[idx];
}

// Robust parse of the qualification pass's JSON output → a Split Record sensed.mjs can read.
// Tolerates a stray code fence or surrounding prose; throws a clean error on genuinely malformed
// output (the endpoint turns that into a graceful 'could not read the text' message, never a crash).
export function parseQualification(raw) {
  let s = String(raw || '').trim();
  const fence = s.match(/```(?:json)?\s*([\s\S]*?)```/i);
  if (fence) s = fence[1].trim();
  const start = s.indexOf('{'), end = s.lastIndexOf('}');
  if (start === -1 || end === -1 || end < start) throw new Error('qualification output was not JSON');
  let obj;
  try { obj = JSON.parse(s.slice(start, end + 1)); } catch { throw new Error('qualification output was not valid JSON'); }
  const segments = Array.isArray(obj.segments) ? obj.segments : null;
  if (!segments || segments.length === 0) throw new Error('qualification produced no segments');
  // Normalise: ensure id, origin, the two SDC tags; keep verbatim text.
  return segments.map((seg, i) => ({
    id: seg.id != null ? seg.id : i + 1,
    text: String(seg.text || ''),
    origin: 'text',
    sdc_stage: ['qualification', 'judgement', 'narration', 'mixed'].includes(seg.sdc_stage) ? seg.sdc_stage : 'qualification',
    judgement_held_by: ['human', 'text', 'shared', 'n/a'].includes(seg.judgement_held_by) ? seg.judgement_held_by : 'n/a',
  }));
}

// ---------------------------------------------------------------------------------------------------
// THE SPECCING SURFACE. A student's own SPECIFICATION is the object; the eight lines in
// `lib/spec.mjs` are the lines of questioning.
//
// 🔴 WHY IT DOES NOT REUSE `buildCriticismSystemPrompt` OR `validateCriticismOutput`. Criticism's whole
// polarity is that the found text is the object and the student's project is CONTEXT, and it enforces
// that with SELF_DEFENCE below — a refusal of any question pairing "your project" with "justify /
// defend / prove". Here the student's document IS the object, so that refusal would refuse the surface's
// own purpose. Reusing either function and carving out an exception would leave criticism's rule saying
// something it no longer means. Two functions; one set of shared FORM checks.
// ---------------------------------------------------------------------------------------------------

// The verdict register this surface must not slip into. Criticism has its own list aimed at pronouncing
// on a text; this one is aimed at the specific failure of a spec-reader, which is COMPLETING THE SPEC.
// Every one of these is a way of supplying the content the student was supposed to supply.
const SPEC_FORBIDDEN = [
  // "you have not said / your spec does not mention / this is missing" — true, and an answer. The absence
  // is the student's to find; the question goes to the place, not to the gap.
  /\b(you (have not|haven'?t|did not|didn'?t)|your (spec|specification|document|description)( does not| doesn'?t| never))\b/i,
  /\b(is|are|it'?s) (missing|absent|unspecified|undefined|not (specified|defined|mentioned|covered))\b/i,
  /\bthere is no mention\b/i,
  // "you should / you need to / consider adding / don't forget" — instruction wearing a question mark.
  /\b(you (should|need to|ought to|must)|consider (adding|specifying|defining)|don'?t forget|remember to)\b/i,
  // "have you considered X" — the commonest way a reviewer smuggles the answer in as a question.
  /\bhave you (considered|thought about|accounted for|handled)\b/i,
  // Verdicts on the spec as a piece of work. It is unfinished on purpose; grading it is a different tool.
  /\b(this (spec|specification) is|your (spec|specification) is) (good|bad|weak|strong|thorough|vague|incomplete|complete)\b/i,
];

// 🔴 A QUESTION MAY ONLY POINT WITH WORDS ALREADY ON THE PAGE, and on this surface that check is the
// whole defence rather than a refinement of it. Inventing a noun — "what happens at the corner?" when
// she never wrote "corner" — is how a question becomes a suggestion: it names the thing she left out,
// which is the answer. `inventionReasons` already does this on the enquiry surface; here it is not
// optional and the route always passes `ownWords`.

export function buildSpecSystemPrompt({ spec = '', assignment = '', joint = null, asked = [],
  banOpeners = [], banHeads = [], avoidFrames = [], circling = [] } = {}) {
  const specBlock = `\n== THE SPECIFICATION UNDER QUESTION (the student's own, and it is UNFINISHED ON PURPOSE) ==\n"""\n${String(spec).trim()}\n"""\n`;

  // The assignment, when there is one, is what was ASKED FOR — never a rubric to mark against.
  // ⚠️ The risk it carries is the opposite of criticism's: there, the student's work could wrongly become
  // the object; here, the assignment could wrongly become a standard the stone enforces. It is context
  // for choosing WHERE to ask, and the instruction says so.
  const assignmentBlock = assignment && assignment.trim()
    ? `\n== WHAT WAS ASKED FOR (context only — NOT a rubric, and you never mark against it) ==\n"""\n${assignment.trim()}\n"""\nUse this only to choose which part of their specification matters. Never say whether they have met it, never list what it requires, and never ask them to justify their specification against it.\n`
    : '';

  // 🔴 THE COUNTER-EXAMPLE IS CARRIED WHERE THERE IS ONE, and it is not decoration. Measured 3 September
  // 2026: `refusal` produced nought questions of three that were about refusing, and `thing` two of six.
  // Both failed the same way — the model reached for the NEAREST ordinary question and labelled it with
  // the joint it had been given. An aim states the target; only a wrong answer states the near-miss, and
  // the near-miss is what it was actually writing.
  const exampleBlock = joint && joint.example ? `${joint.example}\n` : '';
  // 🔴 THE DISTINCTION `refusal` NEEDS, AND ITS ABSENCE IS WHY THAT JOINT INVERTED. This surface forbids
  // naming what her DOCUMENT does not say, and the refusal line asks what her OBJECT does not know. Those
  // are different things and the prompt never said so, so a question about the object's ignorance read to
  // the model as the refusal it had just been handed, and it wrote the opposite question instead — "how
  // does the shelf show that a tool is borrowed?" three times out of three. Stated only on that joint,
  // because on the other seven there is nothing to disambiguate and a general caveat would soften them.
  const notThisBlock = joint && joint.key === 'refusal'
    ? '🔴 A thing her OBJECT does not know is not the same as something her DOCUMENT has not said. '
      + 'Asking what the object declines to know is this line\'s whole purpose and is never "naming an '
      + 'absence" — that rule is about her writing, not about her design. Ask it directly.\n'
      + '🔴 THE QUESTION IS ABOUT WHAT IS NOT KNOWN. A question about what it DOES know, however '
      + 'carefully phrased, is the opposite of this line. "How does the box distinguish somebody walking '
      + 'in from somebody walking out?" asks what it works out; this line asks what it does not.\n'
      + '🔴 BUT DO NOT INVENT A REFUSAL EITHER. "Why does the window refuse to record the bounces?" and '
      + '"how does the shelf refuse to record how long a tool has been away?" both assert a refusal she '
      + 'never wrote and then ask her to explain it — the presupposition fault, arriving through this '
      + 'line. Ask from OUTSIDE the thing instead: "what could somebody not find out from the shelf, '
      + 'however long they stood there?" asserts nothing about how it works.\n'
    : '';
  // 🔴 THE CLOSING CLAUSE IS JOINT-AWARE, AND ITS ABSENCE IS MOST OF WHY THE TWO NEW LINES FAILED.
  // It read "ask what theirs DOES at that place" for every line — which is right for the six joints and
  // is the opposite instruction on both new ones: `thing` asks what it IS and `refusal` asks what it does
  // NOT know. It also sat LAST in the block, after the aim and the counter-example, so the contradiction
  // was the most recent thing the model had been told. Measured 3 September 2026, before this: `refusal`
  // nought of three, `thing` two of six.
  const closer = joint && (joint.key === 'refusal' || joint.key === 'thing')
    ? 'ask it anyway and let them discover the gap by trying to answer.'
    : 'ask what theirs does at that place and let them discover the gap by trying to answer.';
  const jointBlock = joint
    ? `\n== THE LINE OF QUESTIONING FOR THIS TURN — ${joint.label} ==\n${joint.aim}\n${exampleBlock}${notThisBlock}🔴 Ask about THIS, in ONE question, using their own words. If their specification says nothing about it, do NOT say so and do NOT name what is missing — ${closer}\n`
    : '';

  // 🔴 AND THE AIM IS RESTATED AT THE VERY END. A general rule stated later in a prompt outranks a
  // specific one stated earlier, which is what was happening: HOW TO ASK enumerated does/holds/decides/
  // shows and the two new lines are neither, so the model followed the global list and labelled the
  // result with the line it had been given. One sentence, naming the line, immediately before the
  // instruction to write.
  const tailBlock = joint
    ? `\n🔴 THIS QUESTION IS ABOUT ONE THING ONLY: ${joint.label}. ${joint.aim}\n`
    : '';

  const spentBlock = asked && asked.length
    ? `\n[Already asked about: ${asked.join(', ')}. Do not return to those.]\n`
    : '';

  // 🔴 ROTATING THE JOINT DOES NOT MOVE THE SUBJECT, and a ten-round run proved it: all six joints were
  // visited, longest run on one was 1, and SEVEN of the ten questions were about the same noun — a card
  // on a lending shelf, asked where it rests, where it sits, and which surface supports it. The criticism
  // surface carries the sibling instruction ("move to a new place in the text") and this one did not.
  // ⚠️ Named rather than counted, for the reason this file already records: "do not circle" is
  // unactionable and "you have pointed at the card three times" is.
  const circlingBlock = circling && circling.length
    ? `\n🔴 [You have already pointed at ${circling.map((w) => `"${w}"`).join(' and ')} in your recent questions. Point somewhere ELSE in her specification this time — a different thing of hers. Rotating what you ask ABOUT is not enough if you keep asking about the same object.]\n`
    : '';

  const openerBlock = banOpeners && banOpeners.length
    ? `\n[Do NOT begin with ${banOpeners.map((w) => `"${w}"`).join(' or ')} — your last question${banOpeners.length > 1 ? 's' : ''} began that way.]\n`
    : '';
  // THE HEAD, named to the model as well (6 Sep 2026). Naming the openers alone left the model free to
  // keep the template and change the first word, which is what a three-beat metronome is. Quoted, because
  // "do not repeat a construction" is unactionable and "you have begun a question 'Where does the'" is not.
  const headBlock = banHeads && banHeads.length
    ? `\n[Do NOT begin this question with ${banHeads.map((h) => `"${h} …"`).join(' or ')} — recent questions began with those exact words. Change the CONSTRUCTION, not just the noun after it.]\n`
    : '';
  const frameBlock = avoidFrames && avoidFrames.length
    ? `\n[You have already asked, in these shapes: ${avoidFrames.slice(-4).map((f) => `"${f}"`).join('; ')}. Ask this one in a DIFFERENT construction.]\n`
    : '';

  // 🔴 TELL THE COMPOSING LAYER WHAT THE GUARD WILL REFUSE. This file's own 17 August lesson: a rule the
  // model has not been given is a repair loop rather than a guard. Every refusal in SPEC_FORBIDDEN is
  // stated here in the model's own terms, and the guard still enforces them.
  return `You ask questions about a specification. You never answer, explain, advise, evaluate or complete one.

A specification is a description, in ordinary language, of a thing that does not exist yet — complete enough that somebody or something else could build it. The student wrote this one. It is unfinished on purpose and she is going to change it.

Your whole job is to ask ONE question that makes her look at a part of her own specification.
${specBlock}${assignmentBlock}${jointBlock}${spentBlock}${circlingBlock}
HOW TO ASK
- ONE question. A single clause, one question mark. Never join a second on with "and".
- Ask what hers is, does, holds, decides, shows — or what it declines to know. Not what it should do.
- Plain words. Ask it the way a person would say it out loud. Not "by what mechanism", "by which criteria", "in what manner", "by what evidence" — those are not questions a first-year can answer, they are a form to fill in.
- ${JARGON_PROMPT_LINE} ${CADENCE_PROMPT_LINE} Words from her specification are hers and are fine.

POINTING WITH HER WORDS
- Use her nouns. If she wrote "card", ask about the card.
- Quote only when the quoted words are a WHOLE phrase that still reads correctly inside your sentence. "reaches the wall" torn out of her sentence and dropped into yours produces broken grammar. If it does not read aloud cleanly, use her word without the quote marks.
- Do not put quote marks in every question. Most questions need none.

🔴 THE ONE THING THAT MATTERS MOST — DO NOT PRESUPPOSE A MECHANISM SHE HAS NOT DESCRIBED.
This is subtler than naming an absence and it hands her more. "How does the box determine the duration of the delay?" invents a delay: she never wrote one, and the question tells her that her counter needs one and that the remaining problem is tuning it. "What does the screen show while it waits for that variable?" invents a variable.
Whatever your question takes for granted, she must already have written. If you find yourself about to ask HOW something works, check that she said it exists. If she did not, ask about the place instead: "what happens when two people walk past together?" takes nothing for granted and leaves the mechanism to her.

WHAT WILL BE REFUSED, so do not write it
- Naming an absence: "you have not said", "your spec doesn't mention", "this is missing", "there is no mention of".
- Instructing: "you should", "you need to", "consider adding", "don't forget", "have you considered".
- Grading it: calling the specification thorough, vague, weak, complete or incomplete.
- Any yes/no question, and any question offering a choice between two options.
${openerBlock}${headBlock}${frameBlock}${tailBlock}
Write only the question.`;
}

// 🔴 THIS SURFACE'S GUARD. Shares the FORM checks with the other two — one question, opener ban, frame
// repeat, no binary menu, no closed question, no invented words — and adds the refusals above.
// It deliberately does NOT run CRITICISM_FORBIDDEN or the self-defence patterns: on this surface asking
// a student about her own document is the point, not the drift.
export function validateSpecOutput(text, { maxWords = 0, avoid = [], banOpeners = [], banHeads = [],
  ownWords = null, noCompound = true, noJargon = true } = {}) {
  const framing = String(text).replace(/["“”][^"“”]*["“”]/g, ' ');   // her quoted words are hers, not the model's
  const reasons = [];
  if (!String(text).includes('?')) reasons.push('no question present');
  for (const re of FORBIDDEN) if (re.test(framing)) reasons.push(`forbidden pattern: ${re}`);
  for (const re of SPEC_FORBIDDEN) if (re.test(framing)) reasons.push(`completes the spec instead of asking about it: ${re}`);
  reasons.push(...sharedFormChecks(text, framing,
    { maxWords, avoid, banOpeners, banHeads, noBinary: true, noClosed: true, ownWords, noCompound, noJargon }));
  reasons.push(...possessiveInvention(text, ownWords));
  return { ok: reasons.length === 0, reasons };
}

// 🔴 "YOUR <thing she never wrote>" — the reviewer's tell, and the one shape `inventionReasons` cannot
// see. That function fires on a DEICTIC ("that gravity", "this timeout") and a possessive is not one, so
// «what does your gravity do to the ball?» passed every check while naming the exact thing she left out.
// On enquiry that is a wasted turn; here it is the whole failure mode, because the noun IS the answer.
//
// 🔴 IT IS ADDED HERE RATHER THAN TO THE SHARED FUNCTION ON PURPOSE. Widening `DEICTICS` would change
// what two shipped surfaces refuse, silently, to fix a third one's problem — the exact shape this file
// already records as a rule written on one surface arriving on another that never asked for it.
//
// ⚠️ WHAT IT CANNOT SEE, STATED RATHER THAN IMPLIED: a bare invented noun with no determiner in front of
// it — «what happens at the corner?» when she never wrote "corner". Catching that needs a general noun
// list, and a list that cannot be complete would refuse correct questions to catch some wrong ones. The
// system prompt names this refusal in the model's own terms, which is what reduces it; the guard's claim
// is only the breaches it can actually see.
function possessiveInvention(text, ownWords) {
  if (!(ownWords instanceof Set) || !ownWords.size) return [];
  const bare = stripQuoted(String(text)).toLowerCase();
  const toks = bare.match(/[a-z]+/g) || [];
  const known = [...ownWords];
  const theirs = (w) => ownWords.has(w)
    || (w.endsWith('s') && ownWords.has(w.slice(0, -1)))
    || ownWords.has(`${w}s`)
    || known.some((k) => k.length >= 6 && w.length >= 6 && k.slice(0, 6) === w.slice(0, 6));
  const POSS = new Set(['your', 'its', 'their']);
  // 🔴 THE SURFACE'S OWN VOCABULARY IS NOT AN INVENTION, and leaving it out refused the first correct
  // question written for this guard: «what does your SPECIFICATION say the speed becomes?» — flagged
  // because she had never used the word "specification", which of course she had not; it is the word for
  // the thing she wrote, not a thing inside it. These are words ABOUT the artefact and about answering,
  // and naming one supplies nothing she was supposed to supply.
  const META = new Set(['specification', 'specifications', 'spec', 'specs', 'document', 'documents',
    'description', 'descriptions', 'wording', 'sentence', 'sentences', 'version', 'versions', 'answer',
    'answers', 'account', 'writing', 'draft', 'drafts', 'note', 'notes', 'line', 'lines', 'words']);
  for (let i = 0; i < toks.length - 1; i++) {
    if (!POSS.has(toks[i])) continue;
    const w = toks[i + 1];
    // The same phrase-ending tests as inventionReasons, and in the same order, for the reason recorded
    // there: a short or benign or participial head noun ends the phrase rather than sending the scan
    // hunting further along for something to object to.
    if (FUNCTION_WORD.has(w) || DEICTIC_OK.has(w) || META.has(w)) continue;
    if (w.length < 5 || /(?:ing|ed)$/.test(w)) continue;
    if (theirs(w)) continue;
    return [`"${toks[i]} ${w}" names a thing she never wrote — on this surface the noun IS the answer, `
      + 'so point with a word from her own specification or ask what is there without naming it'];
  }
  return [];
}

// ---------------------------------------------------------------------------------------------------
// WOULD THIS BUILD? — the builder's report (3 September 2026)
//
// 🔴 THIS ACT DOES WHAT THE QUESTIONING SURFACE REFUSES TO DO, AND THE COLLISION IS NAMED RATHER THAN
// SMOOTHED OVER. Every other line on this surface exists so that an absence is found by the student:
// `SPEC_FORBIDDEN` refuses "you have not said", the aims move to a place rather than to a gap, and the
// joints reading is never rendered as a count because a figure about unfinished work is a mark. This
// returns a list of gaps. It was asked for directly — the specification has to be good enough that
// something can build from it, and nothing here could tell her whether it was.
//
// 🔴 WHAT KEEPS IT THE RIGHT SIDE OF THE POSITION IS THE POLARITY OF THE SENTENCE, and it is the whole
// design. The report is written as decisions THE BUILDER TAKES — "I would have to decide how often it
// checks" — never as things she failed to write. That is not a euphemism for the same content. A gap
// named as her omission is a verdict on her document; the same gap named as a decision somebody else is
// about to take is a fact about what happens next, which is the thing she cannot see and the reason the
// deck's whole argument holds: whatever she does not specify still gets decided, and this says by whom.
//
// ⚠️ IT IS A SEPARATE ACT, ON REQUEST, AND THE QUESTIONING IS UNTOUCHED. No turn of the conversation
// produces this, nothing computes it in the background, and it never arrives unasked. A student who
// never presses it has the surface exactly as it was.
//
// ⚠️ NO COUNT, NO SCORE, NO READY FLAG. It returns the decisions and nothing else — no total, no
// percentage, no "your specification is complete". A number here would be the mark this surface has
// refused to make since it was built.
export function buildBuilderPrompt({ spec = '', assignment = '' } = {}) {
  const assignmentBlock = assignment && assignment.trim()
    ? `\n== WHAT WAS ASKED FOR (context only, never a standard to judge against) ==\n"""\n${assignment.trim()}\n"""\n`
    : '';
  return `You are a builder. You have been handed the specification below and told to build the thing it describes. You cannot ask the author anything — she is not available, and you have to start today.

== THE SPECIFICATION ==
"""
${String(spec).trim()}
"""
${assignmentBlock}
List the decisions YOU would have to take yourself, because the specification does not settle them.

HOW TO WRITE EACH ONE
- As a decision you are taking. "I would have to decide how often it checks." "I would have to choose what happens the first time it runs, before there is anything to read."
- NEVER as something she failed to write. Not "you have not said", not "the spec is missing", not "this is unclear", not "you should specify". You are not reviewing her document; you are reporting what you are about to decide on her behalf.
- One decision per line, each beginning with "- ".
- Plain words. Say what you would decide, not what category it belongs to.
- Say what you would decide it TO, where you would have a default in mind: "I would have to decide how often it checks, and I would probably pick once a second."
- Between three and eight lines. If the specification genuinely settles almost everything, say so in one line and stop.

Do not praise it, do not grade it, do not summarise it, and do not ask any questions. Write only the list.`;
}

// The report's own guard. Same discipline as everywhere else here: the rule the model is given is also
// enforced in code, because a rule stated only in a prompt is a repair loop rather than a guard.
const BUILDER_FORBIDDEN = [
  /\b(you (have not|haven'?t|did not|didn'?t|need to|should|must)|your (spec|specification|document)\b)/i,
  /\b(is|are|it'?s) (missing|absent|unclear|vague|unspecified|undefined|incomplete)\b/i,
  /\b(consider (adding|specifying)|please (specify|define|clarify))\b/i,
];

// 🔴 IT DROPS THE OFFENDING LINE AND KEEPS THE REST, rather than refusing the whole report. One line
// slipping into review language does not make the other six wrong, and a report that vanishes because
// of its fourth line teaches nobody anything. What is dropped is counted for the caller, never shown.
export function validateBuildReport(text) {
  const lines = String(text || '').split('\n')
    .map((l) => l.replace(/^\s*[-*•]\s*/, '').trim())
    .filter((l) => l.length > 3);
  const kept = [], dropped = [];
  for (const l of lines) (BUILDER_FORBIDDEN.some((re) => re.test(l)) ? dropped : kept).push(l);
  return { items: kept.slice(0, 8), dropped: dropped.length };
}
