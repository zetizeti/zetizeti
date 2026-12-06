# dialogue.md — how a question gets made

*The questioning engine of the Socratic voice, as it stands at **v0.11.1** (29 July 2026). Read after
[`position.md`](position.md) (why the tool refuses to answer) and beside
[`architecture.md`](architecture.md) (the corpus and retrieval) and
[`progress-signals.md`](progress-signals.md) (the signal layer this steers with). Where those two
describe the design as conceived, this describes the loop as built — including the parts that were
built, measured, and removed.*

---

## The one principle

**Code owns the direction of the question. The model owns its language. The guard owns delivery.**

Every mechanism below is deterministic: it reads the transcript, decides something about *what kind of
question this turn should be*, and passes that to the model as a bracketed instruction. The model never
receives a signal vector, a score, or a characterisation of the learner — it receives a mode of asking
(invariant #7). Nothing about the learner is stored: the service is ephemeral, so every mechanism is
**replayed from the transcript the client sends each turn**. Same transcript, same decision, always;
there is no hidden state that can drift.

### The lesson that shaped everything here

> **A steering block the model may ignore is not steering** — the same shape as *a guard that only
> reports is not a guard*.

This was learned three times before it was believed.

- The **aim block** (v0.10.1) rotated ten lines of questioning on a counter. Replayed over a real
  student's 41 replies it traversed every aim correctly — and ten of forty questions still demanded the
  one particular sound. An aim arrives as a *direction* and a shape as a *grammar*, and neither
  displaces the move the model just made. Removed in v0.11.0.
- **Association joins** fired on 13 of 17 turns of a real session and were visible in **none**. The
  model read the block and wrote its usual question.
- **Opener rotation** was requested in prose for two releases. A real session opened *"When …"* on **22
  of 24 questions**.

So the mechanisms that matter are now **enforced at the guard**, which is the only place in the system
where an unacceptable question can actually be withheld and regenerated. Everything else is advisory,
and is documented as such.

---

## The turn, in order

The learner's message arrives with the whole transcript. `server.mjs` assembles one prompt:

```text
[DOMAIN MATERIAL]      3 retrieved tensions (exact-word FTS5; rolling window, 3-turn exclusion)
[CONNECT]              association join — two things they said, far apart, never joined
[STAY ON "x"]          dwell — the anchor, and this turn's approach to it
[TAKE THIS UP]         succession — words they have just introduced for the first time
[THEY SAID I DON'T KNOW]  decline footing        ─┐ each of these SUPPRESSES the blocks above,
[THEY CORRECTED YOU]      corrected footing      ─┤ because building on a refusal or defending
[EVERYTHING IS COVERED]   the invite             ─┘ a rejected reading is the failure itself
[POSTURE]              felt-shift event, or a cadence nudge (warmth, widen, hedging, …)
[PRECISION]            conditional — pointed asks, only when the learner can give particulars
[SHAPE]                the sentence's form for this turn (plainness constraints)
[DO NOT OPEN WITH …]   the opener ban, and the three-word head ban beside it
<the learner's message>
[Reply with ONE short Socratic question only.]
```

Then `lib/guard.mjs`: **buffer → validate → repair once with the guard's own reasons → deliver.** The
question is not streamed token by token, deliberately — a question cannot be withheld after it has been
read. That cost was paid consciously in v0.9.1.

**It has a second cost, and it went unpaid until v0.19.1 (26 August 2026).** Buffering opens an interval in which the response is live and nothing travels down it: after `curtain` and `signals`, before the single `token`. Proxies cut a stream that has gone quiet, and the browser then throws from its own read — the learner sees *connection lost* with no partial text, because no token had arrived. A student met that mid-conversation. `lib/heartbeat.mjs` now writes an SSE comment frame every fifteen seconds for as long as any stream is open, and starting one is part of opening a stream rather than something a route remembers to do. What it costs in turn: a genuinely stuck turn keeps a learner waiting instead of failing in front of her.

---

## The mechanisms

### Succession — the question comes from what they just said

The next question is built from a word the learner introduced for the first time in the reply it
answers. Advisory (a prompt block), and it works: questions taking up the learner's newest material
went **41% → 90%** on the transcript that prompted it.

*Why it exists:* the student laid a trail of new material on nearly every turn — vacuum → no air →
background sounds → anxiety — and the aim-driven engine followed none of it, because the aim was chosen
by a counter rather than by his reply.

**And it now reads its own zero (v0.17.0, 17 August 2026).** For a year the signal was computed every turn
and only ever *used* when it was non-empty: a block was added when new material existed and silently
omitted when it did not. So the tool could see that a reply had brought nothing new and did nothing with
it. There are two grades now, with one consumer each, because they are different facts about a learner:

- **stalled** — not one content word is new. Read twice across 87 replies of real transcripts. Its only
  consumer is the precision gate below.
- **repeated** — the reply *is* the previous reply, normalised for case and punctuation, or its exact token
  set reordered. Read **zero** times across those same 87 replies. Its only consumer is dwell.

A repeat is deliberately not a similarity measure. Few new words and *the same words* are different
objects, and conflating them would rotate away from the terse learner on every second turn — which is the
error dwell exists to prevent.

### Dwell — persistence is heat, not exhaustion

`lib/arc.mjs → readDwell`. The learner's most-returned-to concrete word becomes the **anchor**; it does
not move. What moves is the **approach** to it.

The inversion matters. The engine's `spent` reading treats a reply with few new content words as a line
that has stopped yielding — so a learner circling one thing is read as exhausted and rotated away from.
Persistence and exhaustion produce an identical measurement, and this resolves the ambiguity the other
way, deliberately: *the cost of pressing a live thread one turn too long is far smaller than the cost of
walking away from the thing the learner came for.*

Bounded, because dwell without a bound is the loop wearing the opposite argument:

- **`ANCHOR_MAX = 3`** — one anchor holds at most three consecutive turns.
- **The theme ledger** — an anchor that has served its full budget is *spent for the session*, not
  merely rotated away from, unless the learner's latest reply takes it up again. (Requested in exactly
  those terms by Siddhi Bhavya, testing the build: *"keeping an invisible list of themes already asked
  about, and don't re-enter one unless there's a genuinely new perspective."*)
- **`NONMATERIAL`** — hedges, light verbs, comparatives and interrogatives can never become an anchor.
  Real sessions anchored on *"don't"*, *"more"*, *"gets"* and *"where"* before this list existed, and
  that is what produced drift into the learner's personal life rather than their project.
  🔴 **It was leaking on two seams until v0.17.0, and only a conversation could show it.** The list is
  hand-written, so `make` was on it and `makes` was not; and it carried `dont`/`arent`/`isnt` — the
  apostrophe-less spellings — while the tokeniser keeps apostrophes, so every contraction a student
  actually types walked past it. Three ten-round probe runs anchored on `like`, `probably`, `makes` and
  `aren't`. No unit test could have found this: they assert an anchor is well-formed, never what it *is*
  over a conversation. ⚠️ `see`, `look`, `feel`, `need` and `use` were measured and left out on purpose —
  in a design tutorial they can be the material itself, and a list that eats those is worse than the gaps.
- **A verbatim repeat retires the anchor at once (v0.17.0)** — and does not wait out `ANCHOR_MAX`. The
  reasoning above still holds for a learner who keeps *working* on one thing; it does not hold for one who
  has stopped producing sentences. Repeating yourself is the strongest evidence available that a line has
  been exhausted, and it is the one form of it that cannot be confused with persistence.

**What a repeat reaches for instead, and why it is not the next-hottest word.** The goal tether — a
concrete thing named in the learner's own goal that no question has touched yet — existed since v0.11.0
and was **unreachable while anything at all was live**, because it sat behind *nothing left to anchor on*.
In the session that prompted this, something was always live, so it never ran once in nineteen questions
while four things the learner had named in her own opening went unasked. On a repeat the tether is now
*preferred*, not merely available.

⚠️ **Anchor rotation is per word, and a word is not a subject.** In that session four different words held
the anchor in succession — every rotation satisfying the theme ledger — and all four named parts of the
same small mechanism, so seven consecutive questions sat inside one detail. Rotating the anchor kept the
subject. This is the criticism surface's 16 August finding in mirror, where rotating the station kept the
menu. **A frequency rule over the tool's own past questions is the wrong fix**: the most-repeated word
across those seven questions was the central noun of the whole project, and banning it would have been
worse than the rut. A frequency rule cannot tell the subject of an idea from a groove worn into it. The
goal can, because the learner wrote it.

### The return — saying what the answer left out (v1.11.0)

`lib/arc.mjs → readReturn`. Dwell holds a subject for up to three questions, and from the learner's side a second question on the same subject reads as the first one asked again, with no reason given. So when the coming question returns to the last one's subject, it has to say why.

Code decides three things before the question is written:

- **that it is a return:** the dwell anchor is a word of the last question. On the critique surface, the reading plan holds the station it held last turn;
- **what kind of detail the last question asked for:** when, who, why, how many, which, where, how, what would have to be true, what happens next, or yes/no. This is read off the main clause, so *"When X, where does Y go?"* asks *where*;
- **what the reply did not reach:** the last question's own words, minus connective words, minus anything the learner had already said. A question says the learner's words back, and a reply that does not repeat them has left nothing out.

Where a lexical check is honest, the kind is checked directly. A *when* question answered *"after the second lamp post"* has been answered, and nothing fires. A *what* or *which* question counts as answered when the reply names something new.

The question then opens with one short sentence, at most `RETURN_LEAD_MAX` (22) words, saying what the answer has not yet said, and asks for that part. `sharedFormChecks` refuses the forms that fail this, on both surfaces:

- no lead-in;
- a lead-in naming nothing from the last question;
- a lead-in that grades the answer;
- a lead-in that states something instead of saying what is absent;
- a question that asks about something else.

**Why the grading refusal matters.** *Incomplete*, *vague* and *not yet clear* are verdicts on somebody's material, and the 9 September reversal holds that those are the learner's to make. *You have not yet said when* is a fact about two texts.

**Why the absence refusal matters.** The first lead-in that worked read *"The roof protects the tools from the rain."* It named the right words and stated, as settled, the answer the learner had not given. That is the never-answer rule broken one sentence early.

🔴 **Four standing instructions contradicted the lead-in, and until they gave way the model wrote none in four attempts out of four:**

- every `FLOW_SHAPE` says *no preamble*;
- the closing line of the turn asks for *one short question only — a single sentence*;
- the guard's second repair asks for *one clause*;
- the critique prompt says *open on the question itself*.

On a return turn the shape and the posture line are dropped, the closing line asks for the lead-in, and `repairInstruction(…, { lead: true })` asks for it too. The guard's hand-back attempt never carries the lead-in, because it changes the subject. **The more specific instruction wins, and the more specific one was not the new one.**

A return turn carries no association join, since the two would give one question two directions.

### Traversal — walk the parts of the idea, don't orbit one

Among the learner's live concrete things, the anchor prefers the **least-asked-about**, with coverage
counted from the stone's own past questions and replayed per prefix.

The request was Siddhi Bhavya's: *"take a feature and probe on it further, then after 2 questions ask
for another feature that may help the users, so there is less chance of circling back."* **"Feature" here
means a concrete thing in the learner's own account** — the storefront, the flyers, the chat — never a
product-taxonomy object. That reading is what makes this simple: the learner's concrete things are their
material words once hedges are filtered, so no feature model is required. What was
missing was never a taxonomy; it was coverage.

Two edges:

- **The goal tether** — early on, with nothing recurring yet, anchor an untouched concrete word from the
  learner's stated goal. This is also the anti-drift fix from the other side.
- **The invite** — when every named part has had its questions, the stone does not re-enter one. It asks
  the learner to *name another part that would help the people it is for*. Only the learner adds to the
  idea's parts (topic authority, invariant #5).

### Association joins — widening by associative value

`lib/assoc.mjs`. One question holding **two things the learner said far apart which no question has yet
held together**. This is the only mechanism here that *widens*; the others hold or narrow.

- **Selection** is generous (recurrence-valued) behind protective gates: corrections are never quoted
  back, a refusal is quotable only when it *names* the blockage, and hedge words never count as
  material.
- **Enforced**: the delivered question must reuse at least one of the learner's content words from
  **each** side (`mustHold`). Before this, joins fired 13 times and were visible in none.
- **The manner** — set the two side by side and let the question mark do the joining; no *"which is
  like"*, no explaining the connection; if one side is touchable and the other abstract, ask through the
  touchable one; nothing is animated that the learner did not animate.

*Measured and rejected: the charge selector.* Jung's word-association indicators (a refusal drawn, a
named articulation failure, a contraction against the session's own baseline, a defended correction,
perseveration) were built as a *targeting* system — join the charged pair. Across three runs it produced
the highest meaning-arc measured **and bounced ~30% of its joins**. Charged material is resistant
material: a question aimed straight at it rebounds, and in a twenty-turn session a rebound reads as not
listening. The indicators ship as **tact** — what not to press — not as aim. `readCharges` remains
selectable for measurement.

### Refusal, correction and asking back — three footings

None is a signal about the person; each describes what the last message *was*.

**Decline** (`isDecline`) — the learner said they do not know. The question must not be built on those
words, must not quote them, must not ask the same thing in different clothes. It changes footing to
something they described earlier, and must be **easier** than the question just refused: under twelve
words, no demand for "the first/one/specific/exact" anything, no either/or.

*Why the explicit bans:* told merely to "ask something easier", the model reads that as *ask for a
particular*, and the browbeat returns through the back door — measured at 41%.

**Correction** (`isCorrection`) — *"that's not what I meant"*, *"you asked that twice"*. The learner's
correction is authoritative. The steering that would press on is suppressed; the next question takes up
what they re-stated, plainly, under fifteen words. Nothing clever.

**Asking back** (`isAskingBack`, v1.4.0) — the learner could not follow the question and said so: *what*, *what do you mean by X?*, *pls explain*, the tool's own words handed back as a question. Read structurally rather than from a phrase list: the reply is interrogative — a question mark, an interrogative in its first three words, or a request to explain — and adds not one content word of its own beyond the tool's last three questions and the few words a person uses to ask what was meant. It is read **before** the decline, because *idk what is diff in X and Y* declines and asks, and the ask is the half that can be acted on. Its instruction is the decline's opposite: do not change the subject. Ask the **same** thing again, under fifteen words, out of words they have used; define nothing, explain nothing. From v1.22.0 the first time a learner does not follow, the question comes back as it was with an acknowledgement, and the plainer re-ask is for the second time or a request for other words (below). Nine of 438 real replies fire it; *positive or negative?* deliberately does not, because it adds a word.

### Warmth — the only element that moves both axes together

A turn that opens by naming what is *working* in the learner's line of thought draws a reply **15% above
that conversation's own baseline** (plain turns: −5%) and is refused **10%** of the time against **23%**.
It survives matching — on turns where the learner was already warm it still gives +19% / 7% — so it is a
lever, not a selection effect. Measured across 1,938 question→reply pairs.

It sits **above the refractory**, because it had been sixth in the policy and any other nudge silenced it
for three turns.

**Two routes in**, because the first gate was blind:

- *insight route* — the learner's own realisation markers (`movement`).
- *development route* — sustained new ground carried by a substantively rich reply.

The insight lexicon (*"realise"*, *"actually"*, *"oh"*) is a lexicon of **self-narrated** insight, and an
analytical student never narrates: across a real 24-turn session `movement` read **0.00 throughout** and
warmth fired **zero times**. The development route reaches the student who is developing without saying
so. The wording must name the *specific* thing just added — generic praise is the hollow flattery a
discerning student distrusts.

The line it must never cross is **inquiry, not inquirer**: a grade of the person is not allowed, and since
v1.4.0 neither is a verdict on the thread — see *No verdicts* immediately below, which narrows this line
rather than sitting beside it.

**No verdicts (v1.4.0).** The clause before the question may say their words back and may not value them. Twenty real dialogues held eight preambles that did — *is doing real work*, *is opening something*, *is becoming clearer* — every one the system prompt's or the warmth posture's own example sentence said back. Both instructions are gone and seven appraisal constructions are refused at the guard, never acquitted by the learner having used the word. This retires the *light encouragement* setting of 24 July; what the +15 arc measured was the clause being present, and an acknowledgement made of their words is still one.

### Precision — conditional, never global

Pointed asks — *"which one?"*, *"what exactly?"*, *"what is the exact moment?"* — fire only when the
session's own evidence shows the learner has particulars ready: median ≥ 10 content words across the last
three replies, and no refusal in the last two.

This exists because two real students needed **opposite things**. One could not put his felt sense into
words, and ten demands for a particular pushed him out of the conversation. The other — Siddhi Bhavya — is articulate, has the
material ready, and finds soft *"what makes"* framings evasive; she asked for the pointed forms by name:
*"prefer 'what specifically' / 'which one' / 'what's the exact moment' over 'what makes'."* Removing the demand globally (v0.11.0) was overfitting to the first student; restoring it globally
would overfit to the second.

**The register follows the evidence of the current turn, so nobody is modelled.** The same person meets
pointed asks in a rich stretch and the gentle footing at a wordless moment.

🔴 **Volume was never the thing (v0.17.0).** The gate read word count alone, so a reply repeated verbatim —
thirty words, no refusal — held it fully open. In the 17 August session it licensed demands for particulars
at exactly the moment the learner had none left: her exhaustion presented to the gate as capacity, because
a repeated reply has the same volume as a fresh one. Word count was a proxy for *having particulars ready
to give*, and the stalled reading measures that directly, so the gate now requires both.

### Form and opener — sameness prevented structurally

**`FLOW_SHAPES`** rotates the sentence's form each turn. Every shape constrains only toward *plainness* —
length, directness, ordinary word order. A shape that dictates a **construction** manufactures a tic: an
earlier shape fronting one of the learner's nouns produced *"Silence—"*, *"Released—"*, *"Ambience—"* on
a fixed cycle, which is what made the register read as randomly poetic.

There is a **length floor, not a ceiling**: questions of ≤12 words are refused **26%** of the time against
**16%** at 20–24 words, and the gap survives excluding the decline path and excluding warmth. A very short
question is usually an under-specified one.

**The opener ban** is enforced: the question may not open with the word any of the **three** previous
questions opened with, named in the prompt and rejected at the guard. Measured on real replies: **When-
openers 94% → 6–17%, consecutive opener repeats 88% → 0%.**

*Why enforcement was necessary:* both sameness metrics read those sessions as clean. `dupOpen` compares
four-word prefixes (*"When the students are"* ≠ *"When you move from"*); `consec` compares content words
and "when" is a stopword. **A one-word frame was invisible to both.**

**The head ban** sits beside it and is wider: the question may not begin with the same **three words** as
any of the last **six** questions. It exists because the opener ban alone could not stop a loop, and the
reason is arithmetic rather than a bug. A ban two questions wide forbids every opener cycle of length one
or two and *permits* one of length three, so it does not bound repetition — it puts a **floor** under the
period. A real enquiry of 30 August 2026 sat exactly on that floor: eighteen questions whose openers ran
`what how where` six times without a break, with no guard firing, over three templates repeated as frames.
Replayed against the shipped guard as it then stood, **0 of those 18 were refused; under the two bans
together, 15 of 18 are.**

*The general shape, which is the part worth carrying:* **a guard whose satisfying set has a cheapest
member will be met by that member.** Widening the window alone would only raise the floor from three to
four, which is why the head ban is the substantive half — it refuses the *construction*, so changing the
noun after it is not a way out.

*What it cannot do:* it reads three words. A learner who is asked for something they have already given,
in a different construction, is not helped by it at all — see Known limits.

**The rotation's phase (v1.3.1, 9 September 2026).** The approach that shapes a question — one of five in `APPROACHES` — rotates every turn, and until this release the rotation began at the same place in every conversation: index `studentTurns.length - 1`, which is 0 on any first turn. Twenty real dialogues from one room all opened *What would have to be true for …*, and neither ban could see it because both compare against previous questions and a first question has none. The starting point is now a hash of the learner's own goal — stateless and deterministic, so nothing is stored and a fixture replays exactly — and the twenty real edges land four to a move across all five instead of twenty on one.

**The rut** (`readRut`, v1.4.0; rewritten v1.12.0). The head ban refuses a repeated construction and the metronome moved down a level: twenty questions recombining four of one learner's nouns with a different interrogative each time. This reads one content word across the tool's own questions, and when it has carried enough of them it fires the move `stalled` fires: hand the subject back, ask them to name another part, their word, no candidates. It is **not a frequency ban** (banning the project's central noun is worse than the rut — the 17 August argument under dwell stands) and **not the semantic re-ask gate** refused on 6 September. It does not fire on every turn once it has fired: the first cut re-fired each turn, and a learner whose project *is* the noun got seven invitations in a row, because the invitation kept the noun and the run never broke.

🔴 **What counts as *enough* changed in v1.12.0, and the old rule was unreachable for a real rut.** Until then it required six **consecutive** questions on one word. A tester sent two dialogues on 20 September 2026 saying the stone had got stuck, and in the one that had, the rut alternates between two words for a single subject — `common` appears in six of the last eight questions and never in six in a row, with `pointers` covering the gaps. Longest consecutive run in the whole dialogue: four. So the detector was working exactly as written and could not see the thing it was written for. It now reads **presence in a window**: `RUT_TURNS = 6` of the last `RUT_WINDOW = 8` questions. A second blind spot went with it — the old periodicity was `run % RUT_TURNS === 0`, which skips a run of seven through eleven entirely.

**The refractory is derived, not stored.** The service keeps nothing between turns, so *do not fire again for six questions* cannot be a variable. `readRut` replays its own history from the first eligible turn each time it is called and reports only what would have fired at the last one — the same shape the rotation's phase uses, and the reason a fixture replays exactly.

⚠️ **`RUT_WINDOW = 8` is mine, not his, and it reverts in one line.** Measured across the 488 questions of the 21 cohort fixtures: the old reader fires 19 times (3.9 per 100 questions), window 7 fires 31 (6.4), **window 8 fires 39 (8.0)**, window 9 fires 51 (10.5). Eight is the smallest window that reaches the dialogue that reported the fault. The control is fixture `l` — seven turns, no rut — which fires zero under every window.

**The guard's last attempt** (v1.4.0). Every correction says *keep the subject; change the form*, and in a rut the subject is what has run out of forms, so the fourth generation ships flagged. `generateGuarded` now takes a `fallback` — the rut invite's exhausted form, no anchor, no join, no aim — used on the last attempt only, after every ordinary attempt breached, ranked with the rest. The retry budget is unchanged; its last unit buys a change of footing instead of a fourth form.

### The repeat gate

A question sharing any five-word run with an earlier question — quoted learner text stripped first — is
withheld and repaired. Rotation prevents *scheduled* repeats; this catches *composed* ones.

### The shapes a question may not take

🔴 **They apply to BOTH surfaces as of v0.17.0, and until then they did not.** `validateCriticismOutput`
took three options and none of them were these, so the opener ban, the frame-repeat gate, the
closed-question refusal and the length cap existed on the enquiry surface only. A ten-round critique opened
*"When you say…"* on nine of ten questions. The six checks now have one implementation that both validators
call, and `verification/guard-parity.test.mjs` fails when a check reaches one surface and not the other —
including when a route accepts an option and never sends it, which is how the gap shipped twice.
**`BINARY_DEMAND` also learned the comparison form**: *"what is the difference between A and B"* hands over
the same two boxes and had been passing.

🔴 **And INVENTION is refused rather than requested (v0.17.0).** The rule that a particular must belong to
something the learner actually said had lived in the system prompt since v0.11.2 — an instruction to the
model that is doing the inventing. It let through *"the specific moment when the repair has shifted … to an
artisanal one"*, asked of a student who had described no shift. A fluent invented question passes every rule
aimed at clumsiness, and its precision makes the invention sound established. Two narrow constructions are
refused: the pinpoint of a change the learner never named, and a `this`/`that` naming a thing nobody named.
⚠️ `the` is not a trigger — English needs it constantly, and the draft that included it refused a warmth
clause made entirely of the learner's own words.

Three forms are refused outright, whatever they are asking about. All three came from reading one real
ten-turn session; none of them is steered by any aim, approach or form — **the model falls into them on
its own**, which is precisely why prose asking it not to would not have held.

**The menu.** *"Is it X, or is it Y?"* hands the learner two boxes instead of asking what is so. The
first version of this rule wanted a comma or an auxiliary on the second limb, and so missed the form
that ended a real session: *"…bluffing **before or after** the transaction is recorded?"* Both limbs
naming opposite ends of **one axis** is what makes a menu — *"readers or creators"* is two different
things and still passes.

That widening treated a symptom. The **cause** was one line up: the approach itself read *"ask what
happens JUST BEFORE it, or just after"*, offering the model an alternation, which it passed straight on
to the learner. It now says to pick one side. *A steering line that can be misread will be, so the
guard holds the far end regardless.*

🔴 **The menu rule reached the CRITICISM surface only on 16 August 2026, and the lesson directly above is why it had to.** `validateOutput` takes `noBinary`; `validateCriticismOutput` never did, and `server.mjs` passes it nothing — so the rule was written, widened, measured and tested, and unreachable from the other surface for that surface's entire life. A real student's session ran six two-box questions out of seven, every one delivered. The cause was again one line up and again in the steering: three of the seven `CRITICISM_POINTERS` aims were written as binaries — `blur` ("describing something or deciding it"), `need-want` ("NEED this, or WANT it"), `hero-hindrance` ("serve the core function, or quietly distract") — as were the system prompt's exemplar form and the located-spot instruction. **Rotating the station therefore rotated the SUBJECT and preserved the MENU**, so a session that traversed three stations on schedule read to the student as one question asked seven times, and the defect presented as fixation on a word rather than as a form. All of them ask open now, and the prompt states the prohibition, so the guard and the composer agree.

**Two things generalise from that, and both are cheap to check.** The first: *a rule proven on one surface is not thereby in force on the other* — grep the CONSUMER for the option, not the file for the pattern, which is the same discipline invariant #7 already states for the signal vector. The second: *when a guard catches a shape often, look one line up in the steering before widening the guard*, because a rule that fights its own prompt is a repair loop wearing a guard's name. This section had already written that down on 30 July and it was filed under the surface where it was found.

**The closed question.** A question opening with an auxiliary or modal — *"Does…", "Can…", "Is…"* — can
be answered "yes". Three of that session's ten opened this way, and **both of its thin replies followed
one** (*"yes, by identifying behavioural cues"*). Its longest, sharpest answers followed the open moves
the 1,938-pair measurement already favoured.

**The preamble that interprets.** The warmth clause may **acknowledge**, never **interpret**. One
question was prefaced with *"that focus on behavioural cues is shifting the log from a record of the
past to a tool for the next interaction"* — a reading the learner never made, delivered as settled fact
before she was asked anything. Warmth is not banned; it is the largest lever measured. What is refused
is a clause whose content words are mostly **not hers**. The test is where the words came from.

*This is the same failure as the invent-no-premise rule, one clause earlier: the tool supplying material
and then treating it as given.*

---

## What the method evidence says

Measured across 1,938 question→reply pairs, the approaches available to dwell separate sharply:

| approach | refused | reply lift | insight |
|---|---|---|---|
| *what KIND of it this is* | **43%** | −20% | 22% |
| *what it makes POSSIBLE* | 34% | −10% | 40% |
| *anything ELSE about it* | 27% | −9% | **14%** |
| *what happens BEFORE/after* | 23% | −3% | 28% |
| *what they would WANT* | 16% | +5% | **48%** |
| *what would have to be TRUE* | **15%** | **+12%** | 44% |

The three that fail are the classic **Clean Language felt-sense moves**; the two that win treat the
learner's material as a **design proposition** — something that could be true, something they intend.
The repertoire in `corpus/method/clean-questioning.md` was developed for therapeutic material, where
*"what kind of X is that X?"* opens a felt sense. Asked of a technical object it produces *'what kind of
"avoid" is that?'* — refused half the time.

`APPROACHES` now carries only the measured-good moves, plus two added at Siddhi Bhavya's request:
**provenance** (*"how do you know it — what you noticed, what you gathered from others, what you read —
and which does this part rest on?"*) and the one-sentence **gather**. Provenance encodes a distinction she
drew herself: *"'I have noticed' is way different than 'gathered insight' — one gets from asking around,
because we put people in the same waters and have preconceived opinions and biases."* The lexicons follow —
*"i think / i feel like"* are hedges and draw a question asking for the measurable thing; *"i noticed / i
have noticed"* is first-person evidence and routes to acknowledgement.

---

## Built, measured, removed

Kept in the repository, documented rather than deleted, because the negative results are the expensive
part:

| what | why it went |
|---|---|
| **The aim block** (10 aims × locate/press/land) | traversed correctly while the questions stayed identical in kind; `readArc` stays exported and tested but steers nothing |
| **Corpus vantages** (a retrieved tension as the dimension) | removed particular-demands entirely, but dropped uptake below the control and produced non-sequiturs — told *"i don't know how to put it into words"* it asked whether the time spent felt *"like a cost to be measured"* |
| **Brevity enforced in the guard** | at ≤20 words the guard passed 54% of turns; also unnecessary, since the shipped shapes give 16–18-word questions for free |
| **The Jung charge selector as targeting** | highest meaning-arc measured, ~30% of joins rebounded |
| **External association** (model proposes neighbours, code picks) | confusion 25% with it on, against 8–20% for internal joins alone |
| **Join spacing** (a join may not follow a join) | buys +7 engagement for −8 arc — a worse rate than warmth's +9/−7; implemented, runnable, not shipped |
| **The semantic novelty channel** | read a fluent restater as fresher than a genuine developer — inverted on the case it was built for; shadow-only |
| **Actor-level traversal** (rotate the *party* a question is about) | proposed from two sessions where the tool asked the wrong party. Measured over 178 probe conversations and **null — where it moves at all it inverts**: sessions holding one party for four straight questions give *longer* replies and *fewer* refusals. But the deciding objection is that **the measure cannot answer this**: a play-acted student does not close the tab. Not built, and the question is recorded as open rather than as settled |

---

## The rule this engine is maintained under

> **One student's feedback proposes; two students' transcripts dispose.**

No change to the questioning register signs off without replaying **both** real-student fixtures — one
terse and often wordless, one dense and analytical. They want opposite things, and a change that helps
one while harming the other is not a fix. The fixtures themselves are private (a student's tutorial
transcript is theirs); the harness that runs them is public, in `scripts/flow-probe.mjs`.

## Rhythm, pace and the turns that do not ask (v1.15.0, 29 September 2026)

Built from a student's report that the dialogue was "constant hammering" and from Prayas's line that dialogue "has ebb and flow". The study is `dialogue-flow.md`; the record of every step is `docs/ops/flow-probe-log.md` (28–29 September).

**Pace** (`lib/pace.mjs`, `beatMs`). One timing, built from the measurements of the six retired director scales: most turns add no pause, since generation (about 3.4 s) is already the gap; a reply of twelve words or more earns some air (0.6–4 s); a felt SEM event, new material entering the learner's words, earns a held beat (1.8–6 s), sent to the page as `hold` so the "drawing the edge" indicator goes quiet. The question then unfolds word by word (110 ms a word).

**The intensity contour and the quiet turn (v1.15.2, 30 September 2026).** Prayas: questions should not all have the same intensity, and the dialogue should have a graph anyhow. The graph is hidden (`lib/contour.mjs`); the learner sees no curve. Each question has a value from a two-sine wave phased by the edge plus the last reply's weight against the person's own median. Below `LIGHT_BELOW` (0.35) the turn is quiet: at most `LIGHT_MAX` (14) words, every content word one the learner has said (or a stem), refused by the guard otherwise (`quietWords` in `validateOutput`). Never the opening question, never twice running, never on a return, decline, correction, asking-back, play, invite or prep turn; no association join, no pointed ask. The hand-back fallback drops it. Found by measurement: a length cap alone let a premise through (*does the design provide the closure?*), and licensing only the latest reply failed four quiet questions of four. In a replay the quiet turns ran 8–11 words with no breach. All numbers are mine.

**The approach rotation counts questions asked (v1.15.1).** `approachFor` in `lib/arc.mjs` indexes the five approaches by replies minus `notAsked`, the stone's turns that carried no question (a said-back, a blank). Before this, each such turn was answered, added a reply and moved the rotation on without an approach having been used; a real nine-turn dialogue was asked *just before* on questions 3 and 7. With no non-asking turns the index is unchanged. Not fixed: a four-word frame such as *the moment just before* is below the head ban (three words) and above nothing the frame gate (five) can see.

**The blank.** An empty turn marked `<blank>`, for dramatic effect only: after a felt LEX event (the learner naming what matters), from the third reply, never twice running. No model call. What counts as a marker of naming was narrowed in v1.22.0 (below).

**Turns that do not ask.** Code decides when, from need, never from counting: a felt SEM event, the learner tiring (from reply 10, the last two replies under half their own early median), the same answer again, or a charged short reply (six words or fewer, every material word new to the dialogue, at least two questions since the last such turn). Never on the first reply, never twice running. The model picks one phrase from the latest reply, an unbroken run of the learner's words, spelling corrected; code quotes it and attributes it, in one of the forms listed in `SAY_BACK` (`lib/dialogue.mjs`), taken in order through a dialogue so none repeats until all are used: *"Swinging starts from loose ideas," you say.*, then *You say, "…"*, then *"…" is how you put it.*, and so on down the list. One form every time read as mechanical `validateStatement` refuses a question mark, FORBIDDEN, more than ten words, any content word not in the latest reply, and any phrase that is not a run of it. Two attempts, then the turn asks a question as before. Under each turn that does not ask, a chip, *explain this turn*, describes on request how the conversation has been moving, what holding still does for the idea, and where it can go from here. It says nothing about what the code read: it is given the account this section starts from, that a dialogue has ebb and flow, and gives no cause for the turn. It uses the explain route, is held the same way (never in a history, no turn counted, not in a download), and passes the explanation's own guard or is withheld. Never answering is untouched; always asking was the other half of invariant #3 and is separable.

**Play and tone.** A reply marked as play (*absurd, laughing, joke, haha*…) sets a play footing on that turn and the next: dwell, succession, posture and precision are suppressed, a play block closes the turn's instructions, and the guard's `noLiteral` refuses questions testing the joke's literal truth. The system prompt asks the model to answer sarcasm and jokes for what they mean. A pun-ish voice was tried and dropped: none of four models made an obvious pun.

**Words.** The learner's words are reused spelt correctly (`isTheirWord` lets the guards accept a corrected spelling). Time and quantity words (*few, days, ago, sometimes*…), the *create* and *put* families and *there* never anchor a question. The first turn never takes the provenance ("how do you know") or one-sentence forms, since an edge is an aim.

**Routing.** Every model call asks OpenRouter for providers that keep nothing (`data_collection: 'deny'`). The model stays `google/gemini-3.1-flash-lite`: MiMo-V2.6 Flash read better blind on 30 turns and worse in Prayas's live use.

## The choice turn (v1.17.0, 1 October 2026)

Prayas: *"put the multiple choice thing in enquiry"*, and, when told that options would hand the learner pre-set material, *"but multiple choice is not answering"*. The options are questions, so nothing is answered; what changes is who chooses the direction, and here it is the learner.

**When.** Code decides (`lib/pace.mjs`, `choiceTurn`): the learner has just declined (`isDecline`: *idk*, *not sure*, *no idea*) or their reply added no new word (`stalledInvite`). Both already mean *hand the subject back*; three ways on, offered from what they said, is that hand-back made concrete. Only after a turn that asked, and from the first reply. Which needs trigger it, and from which reply, are mine and his to move.

**What.** Each try asks for five candidate questions, and `keepChoices` (`lib/dialogue.mjs`) checks every candidate on its own: it passes `validateOutput` under the turn's own options, names a thing the learner said in their word for it, and is not about the same thing as, or opened with the same three words as, one already kept. Passing candidates are kept across tries until there are three. Up to three tries, each in a different wording (`CHOICE_BRIEFS`; v1.17.1, Prayas: *"make it three turns minimum - try different prompt variations to get at least 3"*); short of three after all of them, the turn asks one question as before, so a short set costs the learner nothing but time. v1.17.0 asked for exactly three and refused the whole set for one bad question, with two tries: a third of due turns fell back.

**The page.** Each of the three is a frosted, translucent white panel (v1.17.2, at Prayas's request); the one under the pointer brightens and moves forward, the one chosen turns red, and the others fall back. (v1.17.0 followed the earlier sample, `docs/ops/choice-turn-sample-20261001.html`: one vermilion light gliding between plain lines.) The stone's turn enters `history` empty and becomes the chosen question when one is picked; if the learner replies without picking, it stays empty, which the route already reads as a turn that asked nothing, and the transcript saves it as `[blank]`. Options not chosen are never asked and never saved. Page check: `docs/ops/choice-walk.mjs`.

**Two first cuts, measured and dropped.**
- *Only their words.* Holding every content word of an option to the learner's words (the quiet turn's licence) produced word salad on the live probe: *"When are the old Gujarati novels?"*, *"Which newspaper is the quiet time?"*. The design sample's own questions fail that licence too. The licence is now the subject: their word for the thing asked about.
- *The opener ban on each option.* Three options that must open unlike each other and unlike the last three questions had almost no openings left; on the page walk two of three sets were refused for it. Only the chosen option is ever asked, so the ban is lifted for options; the head ban and the repeat gate stay.

⚠️ Measured on 1 October 2026: v1.17.0 gave a choice on 6 of 9 posted decline and stall turns and 1 of 3 on the page walk; v1.17.1 on 15 of 15 across five dialogues, 14 on the first try. The five candidates, the three wordings and the three tries are mine and his to move.

**v1.18.0 (4 October 2026), from Prayas's live tests.** A decline is read whatever its apostrophes and anywhere in a reply of six words or fewer (*"I dont' know"*, *"Yrd, I don't know"*; none of 588 fixture replies changes), and it is never said back, so it reaches the choice. A choice may follow a said-back turn, never a blank or an unchosen choice (`lastStoneSpoke`). While the person has named fewer than three things the options may share one; after *"What is surprise about?"* and *"I don't know"* the choice came once in four tries before and four in four after.

## The opening, the tether and the words a question is built on (v1.18.0, 4 October 2026)

**The opening question takes no frame.** Prayas on *"And what happens just before you like dolls?"*: *"formulaic. strange opening"*, then *"Make fresh, unique openings"*. `approachFor` returns `OPENING_FRESH` on the first turn (the model's own question about exactly what was written) and the guard refuses `OPENING_HEADS` on it. Before, *just before* took 24 of 50 opening lines and every other opening began *What would have to be true…* or *What would you want…*.

**The goal tether.** On *"They themselves"* the route told the model to *STAY ON "manage" — they keep coming back to it* (said once, in the opening) and to build the question out of *themselves*; MiMo wrote *"And what would you want managing people to make possible for themselves?"*. Now a goal word counts as asked about when a question used another form of it (same first five letters), a tether is marked and sent as *COME BACK TO*, and the *TAKE THIS UP* list leaves out NONMATERIAL words, to which sixteen degree adverbs were added (*mostly*, *mainly*, *quite*, *very*…). Over 488 cohort reply points the anchor changes in none. Replayed: 3.1 five of five on his sense (*"Where do they themselves place the line for what is reasonably happy in their work?"*).

**The model blacklist** (`lib/llm.mjs`, `BANNED_MODELS`): MiMo, after three failed live tests, and OpenAI, his standing rule. A banned model stops the server at start; a call naming one is refused.

## Asking again, and less looping (v1.19.0, 4 October 2026)

From two testers' call and five of their dialogues. **A return says it is one and why:** code puts a mark before it, taken in turn (*Asking again*, *Back to this once more*, *Asking this a second time*, *One more time on this*), followed by *because* and the model's sentence naming what the answer left out; when the model writes none, code gives the reason from `readReturn`'s `need` (`returnMark`, `lib/dialogue.mjs`). **No third question in a row on the same content words** (two or more shared with each of the two before, hedges and auxiliaries not counted) unless it is an announced return; the dwell holds a word for two questions (`ANCHOR_MAX = 2`). **A turn that does not ask needs four questions since the last** (`SAY_BACK_GAP`, `lib/pace.mjs`). **The new-words line asks what a word points to for them**, not to build a question out of it (from 6 December 2026 its *in plain words* reads *asked plainly*, because the guard now refuses *in plain words* and *in your own words* in a question, which one model copied from the line; `CARRIED_WORDING`), and **the join requires no word from each statement**. **The approaches carry intent only**, and the stock wordings are refused on every turn (`STOCK_FRAMES`); a question with no question word is refused as closed. Measured on replays only: one sample each of both student fixtures and the cohort fixture; the testers' next dialogues are the real test.

**v1.19.1.** The prompt names the last four question shapes and the question has five attempts, after v1.19.0's wider guards sent more questions out flagged (6.7 a replay of the cohort fixture against 5.0; now 3.3). A question may not press for *the specific* or *the exact* within three questions of the last that did (`lastThree`).

**v1.19.3.** Every return the model wrote is marked, including one that failed every attempt, and its lead sentence is spoken to the person as *you*: each instruction for it says so (it had described them as *their*, and the model wrote that back), with the word change after the fact kept as a backstop (`docs/ops/return-address-check/`).

**v1.19.2.** The return reads only the words of what the last question asked (`askedSentence`), never its opening condition, after a reply that answered was told it had not; and a stone turn is joined into one paragraph before it is sent, after a return's two sentences read as two turns with no reply between.


## Brainstorm: the enquiry for creative work (v1.20.0, 18 October 2026)

Prayas: *"add a copy of the enquiry mode for brainstorm partnering for all creative works including writing film scripts. add special brainstorming corpora with exa and consensus"*. It is not a second route. `/api/chat` takes `mode: 'brainstorm'` (whitelisted, ignored while the surface is off) and changes two things: retrieval reads its own FTS index over `corpus/creative/` (`pool` in the route, never `corpus`), and one sentence of the system prompt (`BRAINSTORM_MATERIAL`) frames the material as creative work and says again that every idea is the person's. Every guard, the rhythm, the return and the choice turn are the enquiry's. The creative corpus is 30 entries in six files, all pending, with gates 1–3 of `docs/corpus-build/verification-workflow.md` run on 18 October 2026.

**Two differences since v1.20.4, both chosen.** On his live dialogue (*"nonsense, dumb"*, then *"I said flying is the dramatic event. then it is asking again"*) the tool answered *its the drama of the event* with *Where is the drama of the event?*, and did so on every local replay of the same replies. Two instructions met there. TAKE THIS UP asked what one of the newly used words points to, which in a concept is a fair question and in a story asks somebody to define the thing they have just decided; in a brainstorm it now says the answer is a decision about the work, to be taken as given, and asks what it opens in the work (what happens, to whom, at what moment, what the reader or viewer meets). And a quiet turn could use only the words of the last reply plus *where*, which after a short reply can only hand that reply back; in a brainstorm the quiet turn lists only the words used before that reply, may also use *happens* and *next*, and the guard (`quietLast`) refuses a quiet question made only of words new in that reply. Turning the quiet turn off in a brainstorm was tried on the same replies and gave longer, more abstract questions, so it stays.

**v1.20.5, the same afternoon (his *"fix it. It is not so difficult"*).** v1.20.4 still recombined his words (*Where is the freedom in the drama of the event?*) and told the model on every turn to come back to *write*. Now a brainstorm quiet turn asks for something in the work not said yet (who is in it, what happens first or next, what the reader meets), begins with an opener the opener ban still allows (the first cut offered *what* while the ban refused it, and three of four replays shipped flagged), carries no TAKE THIS UP (which handed it two words to stitch), and the guard (`quietOpening`) refuses one using more than one of their words from after the opening line. `quietLast` was removed: it refused *Which character meets the event first?* because *event* came from the last reply. The verbs of making (*write*, *compose*, *tell*) are never an anchor or a tether in a brainstorm (`MAKING_VERBS`, `readDwell({ making })`); in an enquiry they still can be, since *a writing app* is material. Five replays of his replies: round 4 read *Who is in the story?*, *Who sees the event first?*, *Which character is the first to see this drama?*, *Who meets the freedom first?*, and once a flagged *Where does the drama of the event first happen?* after five refused attempts.

**Pooled calls (same release).** Gemini 3.1 Flash-Lite caches nothing below its minimum prompt size: measured, none at 3,608 tokens shared across users, all of 4,292 above 4,096 with one cache marker. So the said-back turn now uses the question's system prompt with its own instruction in the message, and the choice turn asks for the cache too, and both reuse the prefix the question call writes. On a 20-round replay 49.5% of prompt tokens were read from cache, and cached calls cost about half; the first call of each turn stays uncached, because its prefix carries the newest exchange. Said-back guard pass rate on a real dialogue was 5/5 with either prompt.


## A refused question is never sent (v1.20.6, 18 October 2026)

His word: *"flagged responses should never go public"*, then *"who is checking flags?"*. Nobody was. From 24 July the guard delivered the least-bad of its failed attempts, flagged, on the reasoning that an empty turn reads as a broken tool and a breach should never pass as clean; the flag went behind the curtain and into the operator's count, and no person or code acted on it, so the reasoning protected the record and not the person reading. Now `generateGuarded` still returns the least-bad attempt with its failed check, and every caller withholds it. Enquiry and brainstorm say back a phrase of the person's last reply where the rhythm allows a turn that does not ask (not on the first reply, not after a turn that did not ask, not on a decline, not if a said-back was already tried this turn) and the said-back passes `validateStatement`; otherwise the route sends `WITHHELD` and the page takes the reply out of the history and back into the box. Measured on the 38-round replay: no refused question delivered, no `WITHHELD`, nine said-backs against four, so the cost is rhythm, more turns that do not ask.

## No machine cadence (v1.21.0, 23 October 2026)

His word: *"add rules from de-ai-coldread sub-agen to zetizeti"*. `lib/cadence.mjs` holds the tells from the `de-ai-cold-read` agent that one question or one explanation can show: signature words (*delve*, *navigate*, *crucial*, *truly*), stock phrases (*moreover*, *it is worth*, *not merely*) and more than two dashes, the agent's own cap. `sharedFormChecks` runs it with no flag, so every question surface and the choice turn hold it; `validateExplanation` runs it too; `CADENCE_PROMPT_LINE` sits beside the jargon line in every prompt. A word the person used is theirs. A stock phrase never is, outside quotation marks, so only phrases that cannot open an ordinary question are listed.

Negative results, kept so they are not retried: *to be sure* hit only a literal purpose clause (of the kind *"where would you stand to be sure of it?"*), *of course* hit only the person's own phrase, and a one-dash cap refused *This word — "seamless" — what is it doing in that sentence?*. *Exactly* and *precisely* stay off the list, because asking for precision is `PRECISION_WORDS`' job. Over the questions on record the rule refuses 4 of 1,196 and no explanation, so for the questions it is a backstop (`docs/ops/cadence-census/README.md`); the 38-round replay for this release met it 0 times.

## Fifty AI Club dialogues, read for faults (v1.22.0, 27 October 2026)

The fifty dialogues handed in between 9 September and 21 October were read for faults, and each fault was set off again in sessions with no student in them, on the version live on its date and on v1.21.2 (`docs/ops/aiclub-cohort-faults/README.md`).

**The question asked again, said to be one** (`askAgainTurn`, `lib/pace.mjs`; his words: *"acknowledge and repeat previous question if not understood"*). When the reply is asking back and not a request for other words, the turn is *"Sorry, that was not clear. Here it is again:"* and the last question as it was, composed in code after every wallet gate and before the model call, so it costs nothing. If the last stone turn was a said-back or a blank, the question before it comes back. A request for other words (`readRemark` kind `redo`), or not following a second time (the last stone turn is already a repeat), goes to the plainer re-ask. ⚠️ The second-time rule and the lead are Claude's and revert in one line each. Live, two runs: *what?* and *I'm not getting what you want to say* came back acknowledged with the question unchanged; the plainer re-ask after a second *im not getting ur question?* was plainer once and a different question once.

**A message about the conversation** (`readRemark`, `lib/arc.mjs`). A request to say it another way (`redo`) or to say what the tool is getting at (`lost`) is asking back, and its own verb is kept out of the next question (`noWords`); *forget what I said earlier* is `withdraw` and takes the corrected footing. On an asking-back turn the repeat gate, the head ban and the third-in-a-row rule stand aside, because a plainer restatement shares a frame with the question it restates: they had withheld *what?* in 3 of 3 replays.

**The opening brought back when the questions circle or drift** (`readDrift` and `openingWordBack`, `lib/arc.mjs`; his words: *"Bring the opening's untouched words back when the tool circles"*). At a rut, or after `DRIFT_TURNS` (6) questions in a row with no word of the opening, a word of the opening becomes the tether, sent as *COME BACK TO*: one no question has touched, or else the one touched longest ago. The rut's hand-back invite runs only when the opening has no word to give; the quiet turn and the association join stand aside on a tether turn. Four 50-round sessions each in a polished register: opening words in 23, 13, 8, 11 of 50 questions on v1.21.2, 17, 16, 21, 19 with the tether; longest stretch without one 5, 7, 9, 13 against 7, 5, 10, 6. 🔴 It moves drift and does not end it: in one run it fired five times and the questions still went ten without the opening once.

**The blank's markers** (`countPhrases` and `INSIGHT`, `lib/signals.mjs`). The felt LEX that blanks a turn needs an insight marker, and the markers matched substrings and plain emphasis: *actually* anywhere, *the real* in *the real world*, *now i* inside *know it*, *i see* as eyesight; *realising* was missed. Now whole words (a single word keeps its endings), *actually* only where it corrects (head of a clause, after *no/oh/wait/well*, or *but/while … actually*), *the real* not before *world* or *life*, *i see* not before an object. The same helper feeds `arc.mjs`, `assoc.mjs`, `signals.mjs` and `feltshift.mjs`, so the correction reaches every reader of the lists. Blanks fell from 1.6% to 1.3% of real replies on record and from 11.5% to 6.4% of a fluent simulated writer's, every remaining one on a naming (`docs/ops/blank-rate/`). ⚠️ Nothing spaces blanks beyond *never twice running*; whether they need a minimum gap is his.

**Left as it was, and why.** A person's question restated as the tool's premise (*So the light stays off for weeks, and …*): a guard refusing it was built and taken out, because withheld turns went from 2 to 25 in five replays; 4 of 24 on v1.21.2 in the reproductions. The tool's own question pasted back as the reply is taken as an answer, on every version.

## The enquiry prompt and its guard (v1.24.3, 6 December 2026)

Three repairs were found while measuring Claude Haiku 5.5 as a successor to Gemini 3.1 Flash-Lite, which Google withdraws on 7 May 2027 (his words: *"figure it out - fix it, make it perform"*). None of the three changes what the stone is asked to do. The runs, the scripts and the full tables are in `docs/ops/model-h2h-haiku55-v1242/README.md`.

The enquiry route is the server endpoint the page calls for each question. On it the model drafts a question, and the guard, which is code, checks the draft before the person sees it; a draft it refuses goes back to the model with the reason, for up to five attempts. Below, first drafts are given as a share of the questions delivered. A turn is *withheld* when no draft passes: nothing is sent, and the page puts the person's reply back in the box. A *shape line* is one of four instructions about the form of a question, which the route takes in turn as a dialogue goes on. A *nudge* is a line the route adds to one turn about the way to ask (for instance, to ask for one concrete instance); after a nudge it adds none for a few turns, which is the nudge's rest period. The *new-words instruction* is the line the route adds when a reply brings in words the person had not used before.

**The prompt now states the guard's rules about form** (`FORM_PROMPT_LINE`, `lib/dialogue.mjs`; `verification/form-line.test.mjs`). The guard refuses a question that can be answered yes or no, a question that offers a choice between two options, and two questions joined into one. The criticism and spec prompts told the model so. The enquiry prompt did not, so the model met these rules only when the guard refused a draft. The effect was measured on twelve whole dialogues, replayed with a person's real replies and fresh questions, in the same way on both versions. On v1.24.2 Gemini 3.1 Flash-Lite had 113 of 153 first drafts refused, 83 of them as yes-or-no questions (*"Can you describe…"*, *"Does…"*, *"Is…"*); first drafts were 35% of what it delivered (± 9); and in three dialogues the same turn was withheld three times in a row (a replay sends the person's reply again after each), at which point a replay stops. On v1.24.3 it had 65 of 147 first drafts refused, 26 of them as yes-or-no questions; first drafts were 59% of what it delivered (± 8); and no dialogue stopped. The model's time for a question turn was 9.8 s on v1.24.2 and 6.9 s on v1.24.3. Each ± is a 95% range that treats questions as independent.

**Questions offering two options that the guard missed.** Across the single-turn runs of 5 December, made before the corrections described below, Haiku delivered 49 questions, of 1,136 distinct ones, that offered two options in a form the guard did not read (*"…, yours or theirs?"*, *"…, in the thing itself or in the way it is shown?"*, *"Which part of the dolls, the look or the way they're posed, is …?"*). `BINARY_DEMAND` now reads four more forms, and reads the form with a dash or colon up to 90 characters a side (`verification/menu-forms.test.mjs`). The new forms refuse all 49. They refuse none of the 306 distinct questions Gemini 3.1 Flash-Lite delivered in the same runs. Of the 1,184 questions in the saved real dialogues, 1,169 of them distinct, they refuse 7, each of which names two or three things and asks which. A bare *or* between two nouns (*who or what*, *cold or hot*) is still allowed, as the comment above `BINARY_DEMAND` asks. One form still passes and is not repaired here: a yes-or-no question behind an opening clause (*"When you think about their happiness, is that a goal you can reasonably manage?"*), because the check reads how a question opens.

**Phrases from the route's own instructions.** In its first single-turn run on v1.24.2, Haiku ended 8 of its 103 questions with *"in plain words"* or *"in your own words"*, which it had copied from the new-words instruction and from the reasons sent back with a refused draft. `CARRIED_WORDING` refuses both phrases in a question (`verification/carried-wording.test.mjs`); none of the 1,184 questions in the saved real dialogues carries either. The instruction and the reasons now say *plainly*. Once in twelve dialogues Haiku recited the instruction itself (*"Happiness is a word you've brought in just now…"*), and nothing catches that.

**Two corrections to the measuring.** Until 6 December 2026 the single-turn test (`docs/ops/abstract-test/`) did not send the route the turn count that the page sends, so every turn it asked was given the first of the four shape lines (`FLOW_SHAPES`, `lib/nudge.mjs`). The conversation probe sent the count one short and never restarted the rest period after a nudge. Both now send what the page sends, and every figure in this section was taken after that correction. The second correction is to how two models are compared. A single turn asked alone carries the earlier questions of a saved dialogue, and the route bans the openings those questions used, so the ban falls on the habits of whichever model wrote the saved dialogue. Asked that way Haiku opened with *"When you say"* in 59% of its questions; in whole dialogues, where its own questions accumulate, in 15 to 18%. Models are now compared in whole dialogues.

Asked one turn at a time with the corrected test, over 40 points (a point is one turn of a saved dialogue, asked again; three samples a point with Gemini 3.1 Flash-Lite and five with Haiku), the first draft passed the guard on 66% (± 9) of Gemini 3.1 Flash-Lite's 105 first drafts on v1.24.2 and 77% (± 8) on v1.24.3, two ranges that overlap, and on 38% (± 7) and 52% (± 7) of Haiku's 175 and 176.

**What was tried and withdrawn.** Four other changes were tried on 5 and 6 December: shorter shape lines (*about ten words, twelve at most*), six worked examples in the prompt, an instruction never to ask what a word means, and a closing line against quotation marks. They were withdrawn because they reversed three decisions recorded earlier in this document: the length floor of 29 July, an acknowledgement before a question, and asking what a new word points to. Measured over six dialogues each, first drafts were 47% of what Haiku delivered with them and 54% with the repairs alone, a difference six dialogues cannot establish. Two later attempts, a clarification of the new-words instruction and one more sentence in the line that closes each turn's prompt, were measured over twelve dialogues and not kept (43% and 42% against 51%). Letting Haiku reason before it answers, at low or medium effort, made it bring in more words that were not the person's, and at medium took 3.2 s a call against 0.8 s (measured on the first shape line only); the route keeps reasoning off for every model.

**Haiku 5.5 on v1.24.3.** Over the twelve dialogues, first drafts are 51% of what Haiku delivers (± 8) against 59% (± 8) for Gemini 3.1 Flash-Lite, a gap twelve dialogues cannot establish. A question turn takes 2.0 s of model time against 6.9 s, and 1,000 question turns cost $0.88 against $2.29. Haiku also asks differently: it quotes one of the person's words in 36% of its questions (Gemini 3.1 Flash-Lite: 5%), opens with *"When you say"* in 18% (3%) and asks what a word means in 18% (4%). From v1.24.3 zetizeti.com runs on Haiku 5.5 (his words, 6 December 2026: *"use haiku in live version"*), set on the server by `ZETIZETI_MODEL`, with Gemini 3.1 Flash-Lite as `ZETIZETI_MODEL_FALLBACK`; the default in code is unchanged. These figures do not show how that way of asking reads to the person answering. Twice before, a model preferred in a blind read of single questions failed his live test.

## Known limits

- ⚠️ **The return's reading of "left out" is lexical, and so is the check that the question then asks for it.** A reply can answer *where* in words the list does not contain. The kind check covers when, who, why, how many and yes/no, and a *what* or *which* answered by naming something. *Where*, *how* and *what would have to be true* rely on the word list alone.
  - Where every way of naming the gap is blocked by another rule, the guard hands the subject back and the turn ships flagged. Measured case: the invention rule does not hear *turns into* as a described change, so *"you have not said when that shift happens"* is refused as an invented premise.
  - On invented turns 11 of 12 shipped a lead-in. On one real replay both returns did. That is measurement, not proof, and a return's lead-in is a sentence of the tool's own, which the dialogue reading counts as deposited.

- 🔴 **Being asked for something you have already said, in different words, is not detected and there is
  now a measurement saying it cannot be — not this way.** A student reported it on 6 September 2026 in
  those terms, and the head ban does not reach it: that refuses a repeated *construction*, and this is a
  repeated *request*. The obvious answer was a semantic gate, and it was measured before being built,
  using the deterministic feature-hashed embedding already in `lib/embed.mjs`, over **5,080** probe
  questions. Against earlier questions the corpus's median similarity is **0.660** and its 90th percentile
  **0.766**; the known re-asks in the session that prompted this score **0.69–0.74**, *below* that 90th
  percentile. Against earlier replies the corpus median is **0.603** and one known re-ask scores **0.55**,
  below the median. **No threshold separates a re-ask from an ordinary on-topic follow-up** — a cut at 0.70
  refuses 32% of all questions and a cut at 0.75 catches none of the re-asks. This is not a tuning problem:
  every question in a focused conversation is about the same material, so topical similarity is high by
  construction and carries no information about whether the answer was already given. **It reproduces
  v0.10.2's finding from the other side** — five measures tried there, none separating a restater from a
  developer — and is recorded here so the measurement is not paid for a third time. What ships instead is
  structural and partial: the head ban, and the stalled invite below.
- **The stalled invite is unmeasured on the route.** When a reply contains not one content word the learner
  had not already used, the next question stops mining that material and invites them to name another part
  themselves — the only move that cannot re-ask what they have already answered, since they choose what is
  next. `stalled` fires on **2 of 87** replies across all four real fixtures (2.3%), so it is rare on a
  learner who is doing well, which is the two-student rule's question. A twelve-round probe against the
  real endpoint on 6 September came back clean — twelve distinct heads, no opener or head repeat, no guard
  breach delivered — but the stalled invite did not fire in it, so what is claimed is the trigger's rarity
  and nothing about the questions it produces.
- **A hand-written word list cannot be finished, and `NONMATERIAL` is one.** Three separate gaps surfaced in
  a single day of conversation probes — inflections (`make` listed, `makes` not), apostrophe forms (`dont`
  listed, `don't` not) and the modals — and a fourth (`there`) is known and unpatched. Each was invisible
  because nothing asserts what an anchor *is* across a conversation, and each was measured against the real
  fixtures before being added. The probe now reports weak anchors every run, which is the durable answer:
  extending the list one word per run is the failure mode, and a visible gap beats a silent one.
  A fifth gap closed on 6 September 2026: the **possessives and demonstratives**. `STOP` in `signals.mjs`
  carries `their`, `them`, `they`, `this` and `that` and does *not* carry `its`, which is three characters
  and so survives `content()`'s length filter — in a real session it held the anchor for three consecutive
  turns, the full `ANCHOR_MAX`. `helps`, `floor` and `below` also held anchors there and were deliberately
  NOT added: `floor` was the thing the learner was actually talking about, and a list that eats a learner's
  noun is worse than the gaps. Zero of 87 fixture turns change.
- Association joins still misfire on roughly 15–20% of firings — a pairing the learner rejects as
  unrelated. Distance and salience are not sufficient to make a pair worth joining, and the missing term
  is not yet known.
- The model can still compose a *"what kind of X"* question even though that approach is gone from the
  rotation.
- **The invite has never been observed live** — it needs a session that exhausts its named parts. It is
  unit-tested only.
- `conviction` and `movement` remain lexicon-driven, and lexicons are brittle across registers of
  English. This is the same class of weakness that hid warmth's zero firing for a full release.
- **The tool has no notion of the *parties* in a proposal** — who bears a burden, who holds the power,
  who takes the benefit. It asks about whichever actor the learner's last sentence made its subject. In
  one session that meant pressing the creator's responsibility twice while the platform the learner had
  also defined took a share. Traversal by party was measured and found null (above), so *that* mechanism
  is not the answer — but the measure was a play-acted student, which cannot leave, so the question is
  **open rather than closed**. The gap is real and its fix is not yet known.
- **The probe still cannot see a learner STOP — production now can.** Both probe axes read a completed
  transcript, and a play-acted student never closes the tab, so a change that loses a real person one turn
  earlier scores identically offline. That was the sharpest limit on this list until v0.11.4 added the
  **survival curve** (`turn_depth`): production records how deep each conversation got, as counts keyed by
  build version, with no user, no session id and no text. The drop between depth *N* and *N+1* is the
  number of conversations that ended on the *N*th question. See `evaluation.md`.
  **What remains open** is that the curve says *where*, never *why* — a drop at depth three is a question
  to go and read — and it needs weeks of real use before it means anything. Until then, the clearest
  signals this tool has received are still the students who happened to mention it.
- 🔴 **EVERY DETECTOR OF "THIS IS GOING WRONG" REQUIRED THE LEARNER TO SAY SO — and one did not** (17 August
  2026). Refusal, correction and redirect all read a *declaration*: "i don't know", "that's not what i
  meant", "you asked that twice", "let's move back". Each was built from a transcript in which a student
  said one of those things, so the whole family shares an assumption nobody stated — that a learner in
  trouble complains. A student who is fluent and agreeable does not. She answered nineteen questions,
  repeated two of her replies word for word rather than object, then stopped answering, and every
  instrument read the session as healthy.
  **The repeat reading closes the one case where silence leaves a deterministic trace.** It does not close
  the class. A learner who keeps producing fresh, polite, thinning sentences while getting nothing out of
  the conversation is still invisible here, and no mechanism on this page can see it.
- ⚠️ **A guard against interpretation was a vocabulary test, and vocabulary is not provenance of a claim.**
  The preamble rule compares how many of the clause's words are the learner's; an interpretation *assembled
  out of their own nouns* therefore passes while asserting something they never said. Two such clauses were
  delivered to a real student and both passed correctly by that test. Refusing the interpretive verbs
  directly (v0.17.0) catches the constructions listed in `PREAMBLE_TELLS` and nothing else — a lexicon
  refuses only what it recognises, which is the same bound invariant #3 states about the never-answer guard.
  This is the third time a vocabulary rule has failed to draw a judgement line here; the making/concept
  register is the same lesson, and the answer there was to put the judgement in the corpus instead.


---

**A replay cannot answer an invitation, and the after-side of v1.4.0 is two fixtures, not four.** `--replay` feeds a real learner's replies to the real route; the replies were written to other questions, so they cannot react to a hand-back, and a rut read on a replay is a ceiling. The after-runs for two of the four fixtures were lost twice and not re-run. Nothing measured says the questions are better.

**The rut invite reaches a learner whose project is one noun and cannot move them off it**, by design (from v1.22.0 a rut first brings back a word of the opening, and the invite runs only when there is none): it invites, never bans, and if they name the same thing again the tool goes on with it. One invitation, then six more questions before another.

🔴 **A word is not a subject, and the window counts words.** The 20 September dialogue was caught because one of its two words — `common` — happened to clear six of eight on its own. A rut spread evenly across three synonyms for one thing clears nothing and stays invisible, however wide the window. This is the same bound `ANCHOR_MAX` states and the same bound a lexicon states about `PREAMBLE_TELLS`: a rule that recognises strings cannot draw a line around a meaning. Widening the window does not reach it, and widening it far enough to catch synonyms by accident would fire on ordinary focused conversation — at window 9 the rate is already 10.5 per 100 questions against 8.0 at window 8.

**The criticism surface has no fallback on its last attempt.** A listed difference, not parity drift — its steering is built differently and no rut reading exists there yet.

**The setting switch was removed in v1.8.0 (16 September 2026)**, by instruction, before any difference between the two settings had been defined. It had reached the route and the transcript and never the steering, so nothing about how questions are made changed with it. Old transcripts carrying `setting: in-class` still resume; the line is ignored.

**Identical openings still produce identical first questions.** The rotation's phase is taken from the learner's own words and nothing else, because nothing else is available to a service that stores nothing. Two people who paste the same brief therefore start on the same move, and a class handed one brief will cluster on it. A within-room no-repeat rule would need the service to know about other conversations, which it does not and must not.

## The concept-only focus (v0.14.0, 12 August 2026)

The learner can ask the stone to question the **idea** and not how the thing gets made. It is a switch in
each composer, on both the enquiry and the criticism surface, and it is off by default.

**The line is narrow.** Making means fabrication, tooling, material afterlife, repair, durability and
cost-to-produce. Form, medium, styling and truth-to-materials stay askable, because those are questions
about what the thing *is* rather than about how it is produced.

**Two halves, because either alone is a control that does not control.**

1. **Retrieval** drops entries marked `**register:** making` (22 of 274) from the pool, so the material
   is not there to compose a question from. The mark is a judgement written in the corpus rather than a
   rule inferred at query time — a vocabulary heuristic cannot separate `truth-to-materials-or-the-
   surface`, which is dense with material words and asks about honesty, from `the-material-and-its-
   afterlife`, which asks about disposal.
2. **The guard** refuses a question that lands on production anyway and regenerates it once, the same
   mechanism as the never-answer guard. A line in the prompt states the constraint too, but the prompt is
   the cheap half: this project removed the aim block in v0.11.0 after measuring that a direction in the
   prompt does not displace the move the model was going to make.

### What the ten-round conversations showed, and the three faults they found

Measured against the real endpoints on an auth-less local build, two student types, ten rounds each,
focus off and on. For a student preoccupied with production: seven of ten questions would have been
production questions without the switch, **zero** reached the student with it on, and making tensions in
the curtain went from 7–10 turns out of ten to **0 of 10**. For a terse student on a project with no
fabrication in it, the switch is invisible — 3.0 tensions retrieved per turn either way, no empty pools,
no spurious refusals.

Three faults surfaced that the unit tests could not, and each is worth keeping:

- **The criticism surface was wholly broken.** `focus` was read in the request handlers but used inside
  `askCriticismQuestion`, a different scope, so every criticism turn died with `focus is not defined`
  while all fifteen unit tests passed. A source-level guard now asserts the flag reaches every call site.
- **Widening the making vocabulary made the refusal rate WORSE.** The breaches were in the **warmth
  preamble**, which says the learner's own words back to them — and invariant #1 requires that, because
  Clean Language reuses their literal words. A student building a plywood stool says *plywood* and
  *joinery* every turn. The check now reads the question, not the preamble.
- **The abstract vocabulary of production is not what the stone uses.** Over ten rounds it asked about
  tenon sizes, plywood dimensioned to standard sheet sizes, and whether the hex key stays available —
  production every time, and caught by none of the first list's words.

### Known limits

- **The guard reads a finite list of marks.** A production question phrased without any of them passes.
  The claim is "the breaches it can see", never "no making question was asked" — the same bound
  invariant #3 states for the never-answer guard.
- **The criticism surface emits no `curtain` event**, so what it retrieved is not observable from a
  client. Its delivered questions can be checked; its retrieval cannot.
- **The 22 marks are a judgement.** They were applied from the stated line and several sit close to it —
  grassroots innovation, slow fashion and the livelihood, transparency-or-the-audit and
  standardise-or-fit-the-place were read as politics rather than production and left askable.
- **The two-student fixture replay has not been run.** The off path is proved structurally — retrieval is
  byte-identical with the focus unset, and no prompt block appears — but not by replaying the two real
  transcripts.
