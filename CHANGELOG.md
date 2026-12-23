# Changelog

Versioning follows [Semantic Versioning](https://semver.org), **aligned to git**: annotated tags
`vMAJOR.MINOR.PATCH` are the source of truth, and `git describe` yields the traceable build string —
`0.9.0` on a clean tag, `0.9.0+3.g<sha>` three commits later, `.dirty` for an uncommitted tree. The
running build reports its version at `GET /api/version`, in `GET /api/config`, in the boot log, and in
the page footer. (See `app/lib/version.mjs`.)

**What the numbers mean here — changed 7 September 2026.** A **major version is an ARTIFACT ITERATION**: it
names a different kind of thing being made, and it carries no claim about quality or maturity. Minor bumps
carry new behaviour; patch bumps carry fixes. 🔴 **The majors used to mark maturity states** — 1.0 STABLE,
2.0 UNIQUE, 3.0 PROVEN, where 1.0 meant *the questioning works satisfactorily for an ordinary student* —
and that scheme is retired whole. It made a version number into a quality gate, which is why *not good
enough yet* and a 1.0 read as contradictory under it. They are not. A first iteration of an artifact can be
a poor artifact, and the admission stays on every public surface at any version. The retired ladder is kept
in `docs/ops/roadmap.md` so it is not reinvented:

- **`1.0` — stable.** It works satisfactorily for an *ordinary* student, not only a tolerant one.
  Stable does not mean "the churn stopped"; it means the questioning is sharp enough that a normal,
  impatient learner has a worthwhile session. The pilot does not yet clear this bar — it works for
  tolerant students and loses the rest.
- **`2.0` — unique.** It does something no other tool does.
- **`3.0` — proven.** Its worth is demonstrated — the bar that earns campus-wide deployment.

Today's `0.9.x` works for tolerant students; reaching `1.0` means it works for the rest. So the
sharpening work — the loopiness fix, warmth, the `2.0` "unique" measurement maths — is the road *to*
stable, not a departure from it.

## v1.24.4 — 23 December 2026

**Sign-in says who it is open to, and where to ask** (his word of 23 December 2026: say that sign-in is limited for now, and let anybody else ask to try it; by his choice the university is not named). The note under the sign-in buttons now reads *Sign-in is open only to students of one university for now. To try zetizeti, send a request*, with *send a request* linking to a short form on his forms site, `forms.prayasabhinav.net/f/zetizeti`, which asks for a name, the Google address the person would sign in with, and a line on what they would think through. The message a signed-in person sees when they are not on a list (`NO_ACCESS_MSG`) says the same and gives the form's address. Before this, the note said the site's owner decides who can use it, and the refusal spoke of a course cohort.

## v1.24.3 — 6 December 2026

Three repairs to the enquiry route, the server endpoint the page calls for each question. They were found while measuring a successor to Gemini 3.1 Flash-Lite, which Google withdraws on 7 May 2027 (his words: *"figure it out - fix it, make it perform"*), and none of them changes what the stone, zetizeti's questioner, is asked to do. How each was measured is in `docs/concept/dialogue.md`, *The enquiry prompt and its guard*.

- **The enquiry prompt states the guard's rules about form** (`FORM_PROMPT_LINE`, `lib/dialogue.mjs`): open questions only, no choice between two options, one question at a time. The guard is the code that checks a drafted question before the person sees it. It already refused these forms; the prompt did not mention them. The effect was measured over twelve whole replayed dialogues, in the same way on both versions. On v1.24.2 Gemini 3.1 Flash-Lite had 83 of 153 first drafts refused as yes-or-no questions. First drafts were 35% of what it delivered (± 9). In three dialogues the same turn was withheld three times in a row, which is where a replay stops: a turn is withheld when no draft passes the guard, and a replay then sends the person's reply again. On v1.24.3 first drafts are 59% of what it delivers (± 8), and none of the twelve dialogues stops.
- **The guard reads four more forms of a question that offers two options** (`BINARY_DEMAND`): two things after a comma at the end of the question, two things set off by commas in its middle, *which of …, A or B*, and *which of those two … or*. The form with a dash or colon is read up to 90 characters a side, where it was 50.
- **Two phrases from the route's own instructions are refused in a question** (`CARRIED_WORDING`): *in plain words* and *in your own words*, which Haiku copied into what it asked. The instructions now say *plainly*.
- **The conversation probe asks the route what the page asks it** (`scripts/enquiry-conversation-probe.mjs`). With each turn it now sends everything the page sends, including the turn count. A nudge is a line the route adds to one turn about the way to ask, and after one it adds none for a few turns; the probe now restarts that rest period as the page does. Before this release it sent the count one short and never restarted the rest period, so its earlier runs were of a route asked differently from the page.

**The model on zetizeti.com** is Claude Haiku 5.5 from this release (`anthropic/claude-haiku-5.5` through OpenRouter; his words: *"use haiku in live version"*). It is set on the server by `ZETIZETI_MODEL`, with Gemini 3.1 Flash-Lite as `ZETIZETI_MODEL_FALLBACK`; the default in code is unchanged. Over the same twelve dialogues on this release, first drafts are 51% of what Haiku delivers (± 8) against 59% (± 8) for Gemini 3.1 Flash-Lite, a gap twelve dialogues cannot establish, and a question turn takes 2.0 s of model time against 6.9 s. Haiku also asks differently: it quotes one of the person's words in 36% of its questions (Gemini 3.1 Flash-Lite: 5%) and opens with *"When you say"* in 18% (Gemini 3.1 Flash-Lite: 3%).

## v1.24.2 — 13 November 2026

A note's share image draws itself (his words: *"set it to happen automatically"*). A note page points at `/og/notes/<slug>.png`; the first request asks the notes source for the card with the note's title (`noteCard`, `lib/notes.mjs`) and keeps it in `note-cards/` beside the database on the data volume, under the note's address and a hash of its title, so a retitled note gets a new card. Nothing to run or redeploy when a note is published; `og-build.py` now draws only the fixed pages. The app-shell route's comment moved above it, so `spec-face.test.mjs` finds the route's `sendFile` again (it had failed since v1.24.1). Tests: 729 passing.

## v1.24.1 — 13 November 2026

Every page carries its own share image (`og/<slug>.png`: notes, about, brainstorm, each note), drawn by `og-build.py` from the editor's texts API; the home page keeps its designed card. Every page links the site's favicon set, `icon-192.png` added. No words, titles or design changed.

## v1.24.0 — 13 November 2026

- A notes page at /notes, each note at /notes/<its address>, in zetizeti's own look. Notes are written and published elsewhere and read here; where from, and the key, are settings (`ZETIZETI_NOTES_URL`, `ZETIZETI_NOTES_KEY`, `ZETIZETI_NOTES_MEDIA`), never code, and with none set the page says there are no notes. Nothing is kept but a one-minute copy in memory. `lib/notes.mjs`; `verification/notes.test.mjs`.

## [1.23.0] — 2026-11-12 — no review page, and no record of who used it

Prayas, 12 November 2026: *"remove review page and all user traces"*.

- **The review page is gone**: the *review* link, its view and `GET /api/admin/usage` are removed, with the admin gate that only it used. There is no per-person view of use.
- **The spending ledger keeps no person.** `pool_spend` now holds one row per UTC day for the shared pool (`~pool`) and one for the personal key (`~personal`), which is all the ceilings read. Every row written per person before this release is folded into those day totals and deleted on boot.
- **What one student spent today lives in memory only**, for the adaptive daily share that keeps one person from spending the pool's day: never written, forgotten at the turn of the UTC day and on a restart (the share starts afresh then). A lifetime per-student cap can no longer exist, since it would need a lasting record; `ZETIZETI_USER_BUDGET_INR` was unset in production.
- **A person's record lasts only while they are signed in**: signing out, or a session expiring, removes the user row itself; expired sessions and signed-out users are also cleared at boot and every hour.
- Tests: `test/no-user-traces.test.mjs`; `test/pool-caps.test.mjs` now pins that no person is on disk and that a day's spend is forgotten; the review link's style test is removed.

## [1.22.0] — 27 October 2026

**What fifty AI Club dialogues showed, and what changed for it.** Prayas's words: *"fix in zetizeti"*. The fifty dialogues handed in between 9 September and 21 October, read for faults, and each fault set off again in sessions with no student in them, on the version that was live on its date and on v1.21.2. The record is `docs/ops/aiclub-cohort-faults/README.md`.

**Not understood, now acknowledged.** His words: *"acknowledge and repeat previous question if not understood"*. When someone writes *"what?"* or *"I'm not getting what you want to say"*, the reply is *"Sorry, that was not clear. Here it is again:"* with the last question as it was. Code composes it and no model is called. A request for other words (*"reframe the question please"*), or not following a second time, gets the question again in plainer words.

**A message about the conversation is read as one.** A request to put the question another way, or to say what the tool is getting at, is read as asking back, and the request's own word is kept out of the next question: before, *"reframe the question please"* was answered with a question about a reframe. *"Forget what I said earlier"* is read as withdrawing what was said, not as part of the idea. Asking back is no longer refused by the repeat gate and the head ban, which had withheld *"what?"* on every attempt in some replays.

**The opening comes back when the questions circle or drift.** His words: *"Bring the opening's untouched words back when the tool circles"*. At a rut, or after six questions in a row with no word of the opening, a word from the opening returns as what the next question takes up: one no question has touched, or else the one touched longest ago. The hand-back invite runs only when the opening has nothing left. In four 50-round sessions each, questions using a word of the opening went from 23, 13, 8 and 11 to 17, 16, 21 and 19, and the longest stretch without one from 5, 7, 9 and 13 to 7, 5, 10 and 6. It moves drift; it does not end it.

**A blank only on a turn that names something.** The insight markers behind a blank now match whole words, and *actually*, *the real* and *i see* count only where they mark a turn (*"actually, …"*, *"the real issue"*, *"i see now"*), not emphasis or eyesight. Blanks fell from 1.6% to 1.3% of real replies on record, and from 11.5% to 6.4% of a fluent simulated writer's.

**Guard gaps closed.** A sentence that opens on *That*, *This*, *The* or *Your* and holds a word the person never used is refused, closing the approving-sentence class (*"is doing real work"*). A semicolon now ends the clause before a question, so the existing checks see it. *Instead of* is refused like *rather than* unless they wrote *instead*. More than two quoted single words in one question is refused.

**Saved dialogues.** A reply with blank lines in it is saved as one paragraph, so a resumed dialogue no longer counts it as several replies. The conversation probe reads said-back lines in a saved dialogue as the tool's.

**Left as it was.** A person's question restated as the tool's premise: a guard against it was built and taken out, because it multiplied withheld turns. The tool's own question pasted back as a reply is still taken as an answer.

## [1.21.2] — 25 October 2026

**A second tester credited.** The credit line on the about page and in the README now reads *Tested by Shrobana Chattopadhyay, and earlier by Siddhi Bhavya*: the two who did most of the testing, Siddhi in the tool's earlier months (Prayas's words). Siddhi has been credited by name in this changelog since v0.9.0; her names were already listed in `app/publish-credited-names.txt`. No change to the questioning.

## [1.21.1] — 25 October 2026

**A tester credited by name.** The about page and the README now say *Tested by Shrobana Chattopadhyay*, at her request and on Prayas's word. Her first name is listed in `app/publish-credited-names.txt`, so the publish's identity scan lets the credit through; her transcripts stay where they were. No change to the questioning.

## [1.21.0] — 23 October 2026

**No machine cadence in what the stone says.** His word: *"add rules from de-ai-coldread sub-agen to zetizeti"*. `lib/cadence.mjs` is one list of the tells a single question or explanation can show: words such as *delve*, *navigate*, *crucial* and *truly*, stock phrases such as *moreover*, *it is worth* and *not merely*, and more than two dashes. It is checked in `sharedFormChecks`, with no flag, so every question surface and the choice turn hold it, and in the explanation guard; every prompt says what it refuses. A word the person used is theirs; a stock phrase is refused outside quotation marks. Phrases that can begin an ordinary question (*as a result*, *speaks to*, *to be sure*) are left off. Measured alone over the questions on record, it refuses 4 of 1,196 and none of 215 explanations (`docs/ops/cadence-census/README.md`). Pinned by `verification/cadence.test.mjs`.

**The conversation probe parses again.** A comment placed mid-line in v1.20.6 swallowed the rest of `rows.push`, so `scripts/enquiry-conversation-probe.mjs` had not run since.

## [1.20.9] — 18 October 2026

***Where it stands* is removed from the about page.** His word, *"remove"*. The section (the patience it asks, the method core being one note, the second voice's two-box questions) stays in the README, where `admission-figures.test.mjs` still requires it; the test now also pins that the page no longer carries it.

## [1.20.8] — 18 October 2026

**The critique sections and *Nobody is qualified to have a conversation* are removed from the about page.** His word, *"remove"*, on each. v1.20.7 had only hidden the two critique sections while the surface was off; they are now out of the page, and so is the switch that showed them, so the page has one wording: *How it works*, and the landing link *How does it work?* The critique surface itself stays in the code, off by default.

## [1.20.7] — 18 October 2026

**The about page no longer describes the critique, which is offline.** His word: *"the criticism section is not online anymore"*. Since v1.16.0 the about page had kept both of the second voice's sections, marked *offline for now*, and opened by promising two voices. Those two sections, the *two voices* heading and opening sentence, the *first voice* labels and the paragraph comparing the voices are now shown only while the critique surface is on; while it is off the page is headed *How it works*, says the tool helps you develop an idea, and the landing link reads *How does it work?* Nothing was deleted: `ZETIZETI_SURFACES` with `criticism` brings every word back (`verification/surfaces-offline.test.mjs`). *Where it stands* keeps its sentence about the second voice's two-box questions unchanged.

## [1.20.6] — 18 October 2026

**A question the guard refused is never sent.** His word: *"flagged responses should never go public"*. When every attempt at a question broke one of the guard's rules, the least-bad attempt used to go out, with a flag shown only behind the curtain and counted for the operator; nothing acted on either, so the person read exactly the question the guard had refused. Now, in enquiry and brainstorm, the turn says back a phrase of the person's last reply instead, where a turn that does not ask is allowed and the said-back passes its own guard; otherwise nothing is sent, the page says no question passed, and the reply goes back into the box to send again. The critique and spec surfaces (offline) withhold the same way. On the 38-round replay: no refused question delivered (4 and 8 in today's earlier reads), no *send it again*, and nine said-backs where there had been four. The conversation probe resends a withheld turn and no longer counts a said-back, a choice or a blank as a breach.

## [1.20.5] — 18 October 2026

**A brainstorm's short questions ask for something new instead of shuffling your words.** v1.20.4 stopped the re-ask but still built short questions by recombining the person's own phrases (*Where is the freedom in the drama of the event?*); his word: *"fix it. It is not so difficult"*. A brainstorm quiet turn now asks for something in the work that has not been said yet (who is in it, what happens first or next, what the reader, viewer or listener meets), uses at most one of their words from after the opening line, and begins with an opener the opener ban still allows. On that turn the take-this-up instruction is left out, because it handed over two words to stitch. The v1.20.4 check that refused a quiet question made only of last-reply words was removed: it refused *Which character meets the event first?*. Five replays of his replies: round 4 was *Who is in the story?*, *Who sees the event first?*, *Which character is the first to see this drama?* and *Who meets the freedom first?*, and once a question the guard could not get right in five attempts, delivered flagged.

**Write, compose and tell are never something to come back to in a brainstorm.** Every turn of *I want to write a story about flying* told the model to come back to *write*, the first word of the opening no question had touched. In a brainstorm the verbs of making are never an anchor or a tether; in an enquiry they still can be, since *a writing app* is the material itself.

## [1.20.4] — 18 October 2026

**A brainstorm no longer asks back what you have just said.** From a live dialogue (his: *"nonsense, dumb"*, then *"I said flying is the dramatic event. then it is asking again"*): after *its the drama of the event* the tool asked *Where is the drama of the event?*, though the event was the flying named in the first line, and it did so on every local replay of his replies. Two instructions built it. The turn context told the model to ask what one of the newly used words means; in a brainstorm it now says the answer is a decision about the work, to be taken as given, and asks what it opens in the work itself. A quiet turn could use only the words of the last reply plus *where*; in a brainstorm it now lists only the words used before that reply, may also use *happens* and *next*, and the guard refuses a quiet question made only of words new in that reply. Enquiry is unchanged. Replayed four times on his exact replies: the re-ask did not come back and the guard needed no hand-back, though later questions can still recombine his own words.

**A choice left unchosen is saved as one.** A choice turn sits in the history as an empty turn until a way is picked, and a transcript saved while three ways were offered wrote it as *[blank]*. It is now written *[choice not taken]*, in the PDF too, and reads back as a choice not taken when the transcript is carried on; the unpicked ways are still never saved.

The conversation probe takes `--mode=brainstorm`.

## [1.20.3] — 18 October 2026

**new brainstorm, and the lit link names the mode you are in.** The nav link reads *new brainstorm*, matching *new enquiry* (his: *"it should be new brainstorm right"*), and both links now stay lit through their own conversations, so the two behave alike.

**sign out is reachable on a phone again.** The top bar was wider than a phone, and the root clip added in v1.20.0 to stop the about page overflowing cut off its right end, *sign out* included. Under 640px the *signed in as* name is hidden and the links wrap; under 380px they tighten so the fixed bar still clears the start screen's title. Measured at 360, 390, 414 and 1920: *sign out* on screen and the bar above the title at every size.

## [1.20.2] — 18 October 2026

**The nav says where you are.** *brainstorm* stays lit through a brainstorm conversation, not only on its start screen (*new enquiry* is an action and stays unlit, as before). The admin's *review* link kept its gold but is dimmed unless it is the page you are on or under the pointer: full gold is also how the nav marks the current page, so it read as lit everywhere; it now lights on its own page, which it never did.

## [1.20.1] — 18 October 2026

**Enquiry or brainstorm, chosen where you begin.** The signed-in start screen offered only an enquiry, with brainstorm reachable from the nav alone (his word: *"enquiry or brainstorm should be selectable"*). A mode switch under the start screen's title, the critique's mode toggle reused in the same gold register, flips between the two and moves the address between `/` and `/brainstorm`, so a reload keeps the choice. Shown only while brainstorm is on; a `[hidden]` guard on `.crit-controls` keeps it hidden, since its `display:flex` outranked the attribute (caught by `hidden-guard.test.mjs`).

## [1.20.0] — 18 October 2026

**Brainstorm: the enquiry for creative work.** A second mode of the first voice, for a film script, a story, a poem, a song, a play or a painting. Same route, guards and rhythm; its own corpus (`corpus/creative/`, 30 entries in six files, sourced through Exa and Consensus and settled in Crossref, all pending, gates 1–3 run) and one changed sentence in the system prompt, which forbids the tool any idea of its own. `/brainstorm`, a nav link, its own start screen and opening question; a saved brainstorm resumes as one. On by default; `ZETIZETI_SURFACES` without `brainstorm` turns it off, and the site then says nothing about it.

**Pooled calls.** The said-back and choice calls now share the question call's cached prompt (Gemini caches nothing under its minimum prompt size, and their own prompts were far below it). Measured on a 20-round replay: 49.5% of prompt tokens read from cache.

**Site.** The landing and about page say what brainstorm is for; the landing's critique line shows only while critique is on. Rendering: the about page no longer overflows a 390px phone (root `overflow-x:clip`), and the landing clears its footer at 390×844 (96px logo under 600px wide). Phones shorter than 740px still overlap, as before.

## [1.19.3] — 5 October 2026

**Every return is marked, and it speaks to the person.** A return whose every attempt failed the guard reached the person with no *"Asking again, because …"* (13 of 37 in a 110-dialogue run on v1.19.2); now every return the model wrote is marked. The model's sentence naming the gap sometimes said *"Their answer did not say …"* to the person it was talking to (Prayas: *"why their?"*). The cause was zetizeti's own instruction, which described the person in the third person (*"WHAT THEIR LAST ANSWER DID NOT GIVE"*); every instruction for that sentence now says it is *spoken to them as you, never about them as they*, and the word change after the fact stays as a backstop. Checked on 80 dialogues with the backstop off: third-person lead sentences 9 of 20 before, 0 of 27 after; questions sent out flagged after every try 14.3% before, 11.0% after (`docs/ops/return-address-check/`). A first version that quoted an example sentence was copied word for word by the model and was dropped.

## [1.19.2] — 4 October 2026

**An answer is no longer told it left out what the question never asked.** Marking a dialogue, Prayas found *"It stops. The silence is no longer waiting."* met with *"You have not said what happens next when the hum stops."* The return counted every word of the last question, including the condition before the ask (*"If the 'only' in the placement … are the same, what happens to the hum?"*). Only the words of the ask itself count now: over 995 reply points on record, returns 74 → 70, none new, all four that stopped false.

**One turn, one paragraph.** A return's lead-in and question arrived split by a blank line and read as two turns with the reply missing between them (*"how is no reply ok?"*); a turn is now joined into one paragraph before it is sent.

## [1.19.1] — 4 October 2026

**Fewer questions sent out flagged.** v1.19.0's wider guards sent more questions out after failing every attempt: 6.7 a replay of the cohort fixture against 5.0 before, nearly all for repeating the shape of an earlier question, since the model now writes its own wording. The prompt now names the last four question shapes, as the criticism surface already did, and the question has five attempts instead of four: 3.3 a replay (three replays each).

**No pressing for precision again so soon.** A tester's 25 questions asked for "the specific", "the exact" or "what actually" seven times, after she had said the book gave no such detail. A question may not press for precision within three questions of the last that did (116 of 1,178 questions on record make the demand; the rule fires on about 3%).

## [1.19.0] — 4 October 2026

**A question asked again says so, and says why.** From two testers' call and five of their dialogues (9 of 39 questions went back to the previous question's subject; one said so; one tester left a dialogue tired of being brought *"back to the same thing"*). Prayas: *"question repetition because it was incompletely answered previously needs to be said clearly - in language"*, *"also say why"*. When code returns to a question because the answer left part of it out, the turn reads *[Asking again / Back to this once more / Asking this a second time / One more time on this], because [reason]*: the model's sentence naming the gap is the reason, and when it writes none, code gives it from what it read as missing.

**Less looping, fewer statements.** No third question in a row on the same content words unless it is an announced return, and the dwell holds a word for two questions, not three (129 of 945 questions on record shared two or more words with both of the two before). A turn that does not ask needs at least four questions since the last (Prayas: *"it is too much. not feeling natural"*): 28% of the testers' stone turns were said-back.

**Asking what they meant, not stitching their words.** The new-words line asks what a word points to for the person, not to build a question out of it, and the join no longer requires a word from each statement (19 of 39 testers' questions joined phrases of different replies, heard as *"general/superficial"*).

**Guards.** The approaches keep their intent and lose their fixed wording, and the stock wordings (*what would have to be true*, *what would you want to have happen*, *what happens just before*) are refused on every turn; either-or questions are refused in five more forms (a dash before the boxes, *or simply*, *are you … or …*, *which part … and which part*, *rather than*); *design*, *user*, *player*, *product*, *client* and *customer* are refused until the person has used the word; a question with no question word is refused as closed (86 of 2,537 on record, every one yes/no or either-or).

**Toward a local model, off by default.** `ZETIZETI_LLM_BASE` points zetizeti at a model on the person's own machine (Ollama), and `ZETIZETI_CHANNELS=3` sends it a compact prompt that only grows, so each turn reads only its new part. The live site is unchanged by either and stays on Gemini 3.1 Flash-Lite.

## [1.18.0] — 4 October 2026

**The opening question takes no frame.** Prayas, on *"And what happens just before you like dolls?"*: *"formulaic. strange opening"*, then *"Make fresh, unique openings"*. The first question is now the model's own, about exactly what was written (`OPENING_FRESH`), and the guard refuses the stock frames' openings on it (`OPENING_HEADS`: *what would have…*, *what would you…*, *what happens just…*). The frames start with the first reply.

**The choice of three reaches the replies it was built for.** A decline typed with a stray apostrophe (*"I dont' know"*) or with a word before it (*"Yrd, I don't know"*) is now read as a decline, and a decline is never said back, so it reaches the choice turn. A choice may follow a said-back turn, never a blank or an unchosen choice. While the person has named fewer than three things, the three questions may share one, so an early *"I don't know"* gets a choice four times in four, against once before.

**Steering no longer pushes the model onto words that are not material.** The goal tether counts a goal word as asked about when a question used another form of it (*managing* for *manage*), and it is sent as *come back to*, never with the dwell's false *they keep coming back to it*. The words the model is told to build on leave out pronouns and hedges (*themselves*), and sixteen degree adverbs join the non-material list (*mostly*, *mainly*, *quite*, *very*…). Across 488 reply points in the 21 cohort dialogues the anchor changes in none.

**A model blacklist, in code.** `lib/llm.mjs` refuses MiMo (failed Prayas's live test three times) and every OpenAI model: a banned `ZETIZETI_MODEL` stops the server at start, and a call naming one is refused. The live model stays `google/gemini-3.1-flash-lite`.

## [1.17.2] — 1 October 2026

**The choices sit on translucent white panels.** Prayas asked for slick options on a translucent white ground. Each of the three questions is now its own frosted panel over the page; the one under the pointer brightens and moves forward, the one picked turns red, and the other two fall back.

## [1.17.1] — 1 October 2026

**The choice turn comes when it is due.** Prayas: *"make it three turns minimum - try different prompt variations to get at least 3"*. v1.17.0 asked for exactly three questions and threw the whole set away if one failed, then gave up after two tries; on its first measurements a third of the turns that should have offered a choice asked one question instead. Now each try asks for five candidates, every candidate is checked on its own, and the ones that pass are kept across tries until there are three. There are three tries, each worded differently, before the turn falls back to one question. On five test dialogues, fifteen turns out of fifteen offered a choice, fourteen of them on the first try.

## [1.17.0] — 1 October 2026

**A choice turn in enquiry.** Prayas: *"put the multiple choice thing in enquiry"*, and, to the objection that options break the questions-only rule, *"but multiple choice is not answering"*. When the learner says they do not know, or their reply adds nothing new, the stone can offer three questions instead of one, and the learner picks the one it asks. They can also write their own reply, and then none of the three is asked. Each option passes the same guard as any question and names a different thing the learner said, in their own word for it. If no set passes in two attempts, the turn asks one question as before. On the page the three sit in the stone's own type, with one light that moves to the question under the pointer and settles on the one chosen. Two first cuts were measured and dropped: holding every word of an option to the learner's own words produced word salad (*"When are the old Gujarati novels?"*), and the rule against repeating a recent opening word left three options almost no way to begin. An option not chosen is never asked and never saved; a choice not taken is saved as a turn that asked nothing.

**Prep is offline.** Prayas: *"take prep offline"*. The prep walk stays in the code, switched off by default, the way the critique and spec pages went in v1.16.0. Prep has no route of its own, because it rides inside the enquiry route as an attached sheet, so it is switched off in three places: the readiness check answers 404, the enquiry route ignores an attached sheet (a turn that carries one is the same as a plain enquiry turn), and the *bring a prep sheet* button is gone from the start screen. `ZETIZETI_SURFACES=enquiry,prep` turns it on in a self-hosted copy. Nothing live depended on it any more.

## [1.16.3] — 30 September 2026

**A failed part is repaired alone before anything is cut.** Prayas, on the list of what v1.16.2 left imperfect: *"fix"*. Three things were on it: a cut explanation said less, a kept sentence could point at a cut one, and no cut explanation had been seen on a page.

- The four attempts are now spent as two whole drafts and then part by part. The three parts are written to stand alone, so a part is taken from whichever whole draft it passed in, and a part that passed in neither is written again alone, twice at most, shown its own refused text. Only a part that never passes is cut. On 45 samples drawn from real dialogues: every part passed in 40, a part was cut in 5, and none was withheld; 43 kept more than 170 words and two came to about 100. Under v1.16.0 the same samples gave 37 delivered and 8 withheld.
- A kept sentence that directly follows a cut one and leans on it (*also*, *those*, *them*, *instead*) is cut with it.
- The reading grade still refuses a whole draft and no longer withholds at the last step: an explanation whose parts each passed is delivered. 42 of the 45 read at or under grade 6; the other three at 6.2, 6.9 and 7.5.
- Seen on a page: on a local copy with four common words taken out of the allowed list, to force failures, all four explanations were delivered and read whole.

⚠️ Two measured dead ends, recorded so they are not tried again. Repairing parts from the first draft on cost up to ten model calls for one explanation and delivered fewer whole ones, because a first draft nearly always reads too hard and only a whole rewrite answers that. And a repair that is not shown the text it is repairing does not converge.

## [1.16.2] — 30 September 2026

**When sentences are cut from an explanation, alternatives stand or fall together.** Prayas, on v1.16.1: *"does it still make sense"*. Read in full, eight of the thirteen explanations that cutting had rescued read well. Four had lost one of a pair: *If you say X… If you say Y…* with the second cut leaves the first standing alone, and a lone alternative is a nudge towards it. Now, where a sentence offering an alternative is cut, the run from the part's first such sentence to its last goes with it, and the framing on either side stays. Replayed over the same 77 cases: 63 pass whole, 12 are delivered cut, 2 are withheld.

⚠️ A cut explanation makes sense and says less. Its third part can come down to one sentence (*"Your reply changes the next part of your plan."*), and three of the twelve keep a word that pointed at a cut sentence (*those words*, *that extra work*, *also*).

## [1.16.1] — 30 September 2026

**An explanation that fails the guard loses its failing sentences, not the whole of it.** Under v1.16.0 about one explanation in five was withheld, and the chip said to try again. Prayas: *"isn't this a problem in experience?"* Every rule of the guard except the reading grade can be read off a single sentence. So when no draft passes whole, the sentences that breach are cut from a draft and the rest is delivered, provided each of the three parts keeps a sentence and what remains passes the whole guard. Replayed over the 77 stored cases from the two guarded samples, 1 was still withheld; on the later sample it had been 8 of 45. What was cut ran from 8 words to 154.

⚠️ A cut explanation can be short, and a sentence can lose the one it leaned on. The wait is unchanged: the four attempts are spent first, since a draft that passes whole reads better than a cut one.

## [1.16.0] — 30 September 2026

**Enquiry only.** The critique and spec pages are offline. Prayas: *"only enquiry mode needed"*. Both surfaces stay in the code, switched off by default: their routes answer 404, the two links are gone from the header, and an address for either lands on the start screen. `ZETIZETI_SURFACES=enquiry,criticism,spec` turns them on in a self-hosted copy.

**A chip under every turn that does not ask: *explain this turn*.** It describes how the conversation has been moving, what holding still does for the idea, and where it can go from here. It is told nothing about what the code read in the exchange and gives no cause for the turn. A first build repeated the trigger that had fired, and was rejected: *"I do not want technical, code-based reasons. I want narrative/dialogue flow."* The account it works from is his: a dialogue is not hammering, and has ebb and flow.

**Explanations have a guard of their own.** Until now the rules for an explanation lived in its prompt. Over 48 first drafts drawn from real dialogues, 4 of 24 question explanations offered candidate answers as questions, 42 of the 48 used a word that values what was said, and all 24 question explanations read above the ten-year-old level. `validateExplanation` now runs on every draft through the loop the questions use: four attempts, each repaired with the guard's reasons. It refuses a question mark, advice, a word about what the person is like, *we* or a narrator, a value word, design jargon, a reading grade above 6, and any content word that is neither in the conversation nor in a short list of plain words for talking about one. A draft that never passes is withheld, and the chip says to try again. Guarded, on 45 further samples, 18 of 23 question explanations and 19 of 22 turn explanations were delivered, most on the second attempt.

⚠️ The guard bounds what it can read: an answer assembled from the person's own words passes. The word lists were read off about 140 drafts and will meet plain words they lack, which shows as a withheld explanation. Where the person has said little, the third part of a question explanation goes general. A blank turn carries the chip too. A blank resumed from a saved file is now marked `<blank>`, as a live one is.

## [1.15.3] — 30 September 2026

**A said-back phrase no longer has the same words around it every time.** Prayas: *"quote and you say feels mechanical."* Since v1.15.0 every turn that does not ask had one form, *"…," you say.* There are now ten (`SAY_BACK` in `lib/dialogue.mjs`), taken in order through a dialogue by counting the said-backs it already holds, so a form comes round again only at the eleventh: *"…," you say.* · *You say, "…"* · *"…" is how you put it.* · *In your words: "…"* · *"…," you said just now.* · *You said it this way: "…"* · *"…," to use your words.* · *From what you just said: "…"* · *"…," you wrote.* · *One thing you said: "…"*. The model still writes only the phrase, and the guard on the phrase is unchanged; code adds the words around it. Every form keeps the quotation marks and says the words are the learner's. An unquoted run of their words in the history would make the repeat gate refuse a later question that reuses them.

Measured: in a 30-round replay of a class dialogue the same four turns were said back as on 29 September, each in a different form. Each form is one line in the list, and deleting the line drops it.

⚠️ A reply that declines (*"I didn't understand the question"*) is still said back, as it was before this release.

## [1.15.2] — 30 September 2026

**A hidden intensity contour: some questions are quiet.** Prayas: *"even if there are a lot of questions, they should not have the same intensity. there should be a graph in the conversation anyhow."* He chose a contour the dialogue follows over a graph on the page, which would have been a score (invariants 5 and 6). `lib/contour.mjs` gives every question a value between 0 and 1: a slow wave of two unrelated periods, phased by a hash of the learner's edge so it is stateless and two dialogues do not breathe together, plus the last reply's weight against that person's own median. Where the value is low the turn is **quiet**: a question of at most 14 words built only from words the learner has said, plus a few question stems, enforced by the guard (`quietWords`), not requested in a prompt. A cap on length alone was tried first and did not work: the quiet turns still brought in a premise. Quiet turns never come on the opening question or twice running, need at least two content words in the reply, and stay off returns, declines, corrections, asking-back, play, invites and prep. They carry no association join, and the pointed-ask (`precision`) is off on them. The hand-back fallback drops the quiet demand. Nothing about the contour is shown, stored or sent to the client.

Measured: across the 21 class dialogues 19% of turns come out quiet. In a 30-round replay the quiet turns were 8 to 11 words with no breach and no hand-back. A first cut licensed only the latest reply's words and failed on all four quiet questions in four attempts, so the licence is the whole dialogue's learner words.

⚠️ Every number is mine and reverts in one line: the two periods, the 0.15 weight, 0.35 (`LIGHT_BELOW`), 14 (`LIGHT_MAX`), the stem list. The graph has two states that differ in what is asked; the value under it is continuous. A quiet turn is still generated by the model, so what makes it quiet is only what the guard refuses.

## [1.15.1] — 29 September 2026

**The approach rotation counts questions asked, not replies.** A turn that does not ask (a said-back phrase, a blank) is still answered, and the extra reply moved the rotation on by one without an approach having been used. In a real nine-turn dialogue the frame *just before* came up twice, on questions 3 and 7. `approachFor` now subtracts the stone's turns that carried no question (`notAsked`, counted in `server.mjs` from the raw history, since blanks are dropped from the filtered one). With no such turns the index is the same as before, so existing dialogues and fixtures are unchanged.

⚠️ This does not stop a frame repeating by itself: the head ban reads three words and the frame gate five, so a four-word frame like *the moment just before* is still invisible to both.

## [1.15.0] — 29 September 2026

**Ebb and flow.** Built from a student's report that the dialogue was "constant hammering".

- **Pace.** Most turns add no pause; a worked reply earns some air; new material earns a held beat, during which the page is still; the question unfolds word by word. Built from the findings of the retired director-named timing scales (`lib/pace.mjs`).
- **Turns that do not ask.** When the dialogue needs it — new material, a learner tiring, the same answer twice, or a short reply whose words are all new — the stone quotes one phrase of the latest reply back: *"…," you say.* Code chooses when and adds the attribution; a guard holds the phrase to the learner's own words in their order. A rare **blank** follows a naming.
- **Play.** Jokes and sarcasm are answered for what they mean; the guard withholds questions testing a joke's literal truth.
- **Words.** Typos are never echoed; time and quantity words never become the thing asked about; the first question never asks "how do you know" of an aim.
- **Privacy.** Every model call is routed only to providers that keep nothing.
- **Corpus.** The method note's examples follow the measured question forms; 19 entries signed off (183 still pending).

## [1.14.1] — 20 September 2026

**Eight entries signed off — the `diy-hacking` lens is now read.** Prayas worked the Gate-4 bench between 17:35 and 17:41 and flipped `the-mod-and-the-unpaid-hour`, `broken-world-or-the-new-thing`, `the-maker-and-the-carer`, `the-tool-you-can-open`, `half-a-good-thing`, `open-and-who-maintains-it`, `the-user-who-already-solved-it` and `the-hands-on-imperative` from pending to verified. The corpus stands at **283 entries, 202 pending, 81 verified**.

**This is student-visible and that is the whole point of shipping it.** The curtain states, per entry, whether a framing has been read by a person. Eight entries that said *awaiting sign-off* now say otherwise to anyone who opens them, and the README's public admission moves from 210 of 283 to 202 of 283.

🔴 **Nothing but provenance lines changed.** The diff is eight `**provenance:** pending` → `**provenance:** verified` and nothing else — no wording, no sources, no vocabulary. Verified here means the framing has been read and stood behind; the citations were already verified before any entry shipped, which is invariant #0 and an absolute gate rather than a state that moves.

⚠️ **`many-eyes-or-few-hands` in the same file is still pending**, so the lens is eight of nine rather than complete. Recorded because a file that is nearly all verified reads as done at a glance, and a later session should not infer that the ninth was covered.

**Every flip is logged** to `docs/corpus-build/signoff-log.md` with a second-precision timestamp and the route that made it. The bench binds 127.0.0.1 and never enters the deploy tarball.

## [1.14.0] — 20 September 2026

**An own-purpose lens — four entries on having a reason of your own, and on when your own sense counts as evidence.** Prayas: *"add a corpus of the importance of individual sense of purpose in design and not go by textbooks."* `corpus/domain/own-purpose.md`. The corpus is now 283 entries, 210 of them pending a person's read.

🔴 **The corpus already held eight method critiques, so this is deliberately not a ninth.** `the-method-or-the-judgement` and `design-thinking-and-its-critics` already argue whether process can substitute for judgement; `after-the-rules` (Poynor) and `the-rule-and-the-recantation` (Tschichold) hold the breaking of a discipline's rules; `the-designerly-leap-or-the-evidence` (Cross), `reflection-in-action-and-wicked-problems` (Schön, Rittel), `knowing-by-making` (Frayling) and `the-canonical-defended` hold the rest. **Writing a ninth would have been filler, which the tracker's no-filler bar forbids for a requested corpus as much as a spontaneous one.** What none of them asks is the two questions this lens asks: when is your own sense admissible as evidence, and what is your reason for making this particular thing.

**The four.** `the-rule-you-are-meant-to-outgrow` — Dreyfus's five-stage model, where the rule is the beginner's necessary scaffold and *"if one seeks the safety of rules, one will not get beyond competence"*, against the half that gets dropped: the rule stage cannot be skipped, and a student who discards method before having the experience to replace it is a novice without a scaffold. `is-your-certainty-evidence` — Kahneman and Klein's conditions for trusting intuition, and their uncomfortable conclusion that **subjective experience is not a reliable indicator of judgement accuracy**; Dane, Rockmann and Pratt found intuition beats analysis only at high domain expertise. `the-part-you-cannot-write-down` — Polanyi's tacit knowing, against the serious counter that what cannot be said also cannot be examined, taught or disagreed with, which is exactly where inherited prejudice sits undisturbed. `why-this-and-why-you` — the reason that would not survive being handed to another person with the brief, against the sharper edge that **a purpose which cannot be questioned is not a purpose but a position**.

⚠️ **"Trust yourself, not the textbook" is the flattering half and the one a student already holds**, which is why `is-your-certainty-evidence` exists to make it answerable to something. Much design work is the hard case for intuition: outcomes arrive late or never, they are confounded, and nobody says which choice did the work.

🔴 **`verification/lens-registration.test.mjs` was GENERALISED rather than given a second instance.** Its first cut, written this morning, pinned `withholding` by name — an instance, not the class, which this project's own guard-parity rule says does not fix anything. A lens file now declares itself with the phrase *cross-cutting lens* in its header, and the test reads that as the marker of intent: add a lens file from the template, forget the registration, and it fails by file name. Proved by unregistering `own-purpose` and watching it name `own-purpose.md`, with the source restored byte-identical. ⚠️ Its header states what it still cannot catch — three registered lenses live in files without the header phrase, so the check covers every lens written to the template and not those three.

**Retrieval proved including the negative case.** Each entry ranks first on its own conventional phrasing, and a student describing a festival poster gets none of the four. `the-method-or-the-judgement` surfaces *alongside* the new rule entry rather than instead of it, which is the distinction in the file's header holding up in practice rather than merely being asserted.

⚠️ **The corpus figures were counted, not incremented** — 283 / 210 / 73 — and `admission-figures.test.mjs` refused the suite until the README's public admission was corrected from 206 of 279.

## [1.13.0] — 20 September 2026

**A withholding lens — five entries on declining to supply.** Prayas: *"add a corpus of doing less, design being about withholding with exa and consensus."* `corpus/domain/withholding.md`. The corpus is now 279 entries, 206 of them pending a person's read.

🔴 **Withholding is not subtraction, and the file exists on that distinction.** `subtract-or-add` already asks whether removing something already there would serve better, and rests on the additive-bias literature. This lens asks whether to supply in the first place — the answer, the instruction, the recommendation, the feature, the artefact. Nothing has to be taken away for a withholding decision to have been made, and nobody ever sees what was withheld, which is what makes it hard to examine and worth a lens of its own.

**Overlap was checked against all 274 existing entries before a word was written, and it cut more than it kept.** Not written, because already held: Hara and *ma*, Gaver's ambiguity, the Zeigarnik effect, Suits on unnecessary obstacles, Aravena's half a good house, Fogg and Thaler on nudging, Iyengar on choice overload, and three separate entries on minimalism as a position.

**The five.** `the-answer-withheld` — an unsuccessful attempt to retrieve an answer, before the answer is given, produces better later memory than being shown both together (Kornell, Hays & Bjork, 2009), against the strongest counter in the file: minimal guidance does not work for a novice with nothing to attach the struggle to (Kirschner, Sweller & Clark, 2006). `struggle-before-telling` — productive failure, written as contested. `the-implication-is-not-to-design` — research into a problem can honestly conclude that nothing should be built (Baumer & Silberman, 2011). `limitation-as-the-feature` — a limit can be what somebody comes for rather than a shortfall (Pierce & Paulos, 2014). `who-pays-for-what-you-left-out` — every withholding moves work onto somebody who is usually not in the conversation.

🔴 **The fifth entry runs against the other four on purpose.** This tool withholds answers by construction, so a lens arguing for withholding would be the tool teaching its own constitution back to the student. Each entry carries its counter at full strength and one carries nothing else.

⚠️ **`struggle-before-telling` is deliberately the weakest claim here, because the evidence is.** Three of four studies retrieved report a null or a failed replication: merely delaying instruction did not increase conceptual understanding and instruction-first was better for procedural fluency (Loibl, Tillema, Rummel & van Gog, 2020); no support in fifth-graders (Mazziotti et al., 2019); no replication, with prior-knowledge activation mattering more than failure itself (Braas et al., 2025). The entry is written so it cannot be read as licence.

🔴 **`withholding` was added to `LENS_DISCIPLINES` in `lib/retrieval.mjs`, and without that line the file would have done nothing.** The five entries would index, retrieve and rank as ordinary field material and never once behave as a lens — no error, no failing test, nothing visible on any surface. That is precisely the fault the comment sitting above `LENS_DISCIPLINES` has described since 7 September, arriving a fifth time in the file that documents it.

**Retrieval proved, including the negative case.** Each entry ranks first on its own conventional phrasing, and the control — a student describing a comfortable chair — returns none of the five. A lens that fires on everything is a theme being imposed, which was the second of the two faults the 7 September lens repair existed to fix.

**`verification/admission-figures.test.mjs` caught the documentation half, as designed.** Adding five entries made the README's public admission false, and the suite refused until the copy was corrected: 201 of 274 is now 206 of 279. ⚠️ The figures standing in `CLAUDE.md` were 274 / 204 / 70 and did not add up — the 204 was stale, and incrementing it would have produced another wrong number. They are now counted from `corpus/domain/` rather than carried forward, and the file says to count rather than increment.

⚠️ **Two provenance caveats, on the page rather than in a working note.** Kapur & Bielaczyc (2012) and Kirschner, Sweller & Clark (2006) were taken from the reference list of the settled Loibl record rather than queried directly, so their page ranges are unconfirmed. And one title was wrong in my query and right in the result: Pierce's paper is *"Undesigning technology: considering the negation of design by design"*.

## [1.12.0] — 20 September 2026

**The loop-breaker could not see a real rut, and a tester found it by being stuck in one.** She sent two dialogues and said the stone had got stuck. It had: twelve questions circling one subject, and `readRut` — the reading that fires the hand-back when the questioning has turned on the same thing too long — never fired once. It was working exactly as written.

🔴 **The rut alternated, and the detector required a run.** `readRut` counted **consecutive** questions carrying one content word, and needed six. In her dialogue `common` appears in six of the last eight questions and never in six in a row; `pointers` covers the gaps. Two words, one subject. The longest consecutive run anywhere in the twelve is four. So the requirement was not strict — it was *unreachable* for the shape a rut actually takes, and the shape it could see is the one a rut does not take, because the tool is varying its own wording the whole time and that is what a rut looks like from inside.

**A second blind spot went with it, and nothing had ever reported it.** The periodicity test was `run % RUT_TURNS === 0`, so a run of seven, eight, nine, ten or eleven fired nothing at all — only exact multiples of six. Two independent ways to miss, in eleven lines.

**It now reads presence in a window: `RUT_TURNS = 6` of the last `RUT_WINDOW = 8` questions.** Same move on firing, same invitation, same refusal to ban a word.

🔴 **The refractory is derived by replay, because the service stores nothing.** *Do not fire again for six questions* cannot be a variable on a stateless route. `readRut` replays its own history from the first eligible turn on every call and reports only what would have fired at the last one — the same shape the rotation's phase has used since v1.3.1, and the reason a fixture still replays byte-identically.

⚠️ **`RUT_WINDOW = 8` is mine, not his, and it reverts in one line.** Measured over the 488 questions of the twenty-one class fixtures: before, 19 fires (3.9 per 100 questions); window 7, 31 (6.4); **window 8, 39 (8.0)**; window 9, 51 (10.5). Eight is the smallest window that reaches the dialogue that reported the fault. Fixture `l` — seven turns, no rut — fires zero under every window and is the control. The cost is uptake: roughly one turn in twelve now spends itself handing the subject back rather than asking, against one in twenty-six before.

**Proved against the pre-fix code, not merely asserted.** `verification/asking-back-and-rut.test.mjs` carries her twelve questions as a case, and the pre-fix `readRut` — extracted with `git show HEAD:app/lib/arc.mjs` — returns `null` on them. A test that would have passed before the change proves nothing; this one fails there. `RUT_WINDOW === 8` is pinned by its own test so the number cannot drift without somebody meaning to. Suite: 565 pass, 0 fail.

**Both dialogues are saved as fixtures, and the pair is the point.** `docs/ops/fixtures/testing-20260920/`, letters not her name, the directory publish-excluded as the cohort set is. `a` ruts and `b` does not, same person, same day — a fixture that fires proves a detector can fire, and only a matched one that does not proves it has not been loosened until everything fires. README: `docs/ops/fixtures/README-20260920-testing.md`.

⚠️ **What is NOT fixed, and it is visible in the dialogue that found this.** `common` and `pointers` are one subject wearing two words. The window counts words, so it caught this rut because one word happened to clear six on its own; a rut spread evenly over three synonyms clears nothing and stays invisible at any window width. That is the `ANCHOR_MAX` bound — a word is not a subject — and it is recorded under Known limits in `docs/concept/dialogue.md` rather than worked around.

**Also in this release.** `server.mjs` carried a comment reading *"Default 40 (≈ $0.20 of Haiku…)"* against a setting whose default is 0, meaning disabled, and whose model is not Haiku — wrong on both counts, and stale for long enough that nobody had read it against the code. Corrected, along with the same two claims in `CLAUDE.md`.

## [1.11.0] — 17 September 2026

**A question that goes back to the last one now says what the answer left out.** Prayas: *"when a question is repeated (seemingly) because the student's answer was neither complete or detailed enough - specify what was left out, what detail is still needed."* The tool stays on one subject for up to three questions when an answer comes back to it, and on the critique surface the reading plan stays on one part of the text for up to three. From the student's side both look like being asked the same thing again, with no reason given.

`readReturn` (`lib/arc.mjs`) now reads, before the question is written, whether the coming question returns to the last one's subject. It also reads what kind of detail the last question asked for (when, who, why, how many, which, where, how) and which of the last question's own words the reply did not reach. The student's own earlier words never count as missing, since a question only says them back. Where the reply supplied the kind of detail asked for, nothing fires: *"after the second lamp post"* has answered *at what point*, whatever words it used. Over the twenty-one real class dialogues the reading fires on 38 of 488 turns.

On such a turn the question must open with one short sentence, of at most 22 words, saying what the answer has not yet said, and then ask for that part. The guard refuses, on both surfaces:

- a returning question with no lead-in;
- a lead-in that names nothing the last question asked;
- a lead-in that grades the answer (*incomplete*, *vague*, *not yet clear*, *good answer*);
- a lead-in that fills the gap in instead of saying it is missing;
- a question that then asks about something else.

The 34-word cap reads the question alone on these turns.

🔴 **Four instructions had to give way for the lead-in to appear at all.** Every question shape said *no preamble*, the closing line of the turn said *one short question only — a single sentence*, the guard's second repair said *one clause*, and the critique prompt said *open on the question itself*. On the first live run the model wrote no lead-in in four attempts out of four. On a return turn each of those now gives way, and the repair asks for the lead-in instead.

⚠️ **Measured on the real route, not proved.**

- On invented turns where a return was certain, 11 of 12 shipped a lead-in naming the right gap.
- On a replay of a real class dialogue, both returns shipped one. The same fixture on the v1.10.0 build gave the same number of flagged questions.
- The lead-in is a sentence of the tool's own set down before the student answers, and the reading of the dialogue counts it that way.
- Where a rule elsewhere blocks every way of naming the gap, the guard hands the subject back as before and the turn is shown flagged. The invention rule, for one, does not hear *turns into* as a described change.

**The explanation behind *explain question* is kept out of every transcript, and a test now says why.** Prayas asked for this to be ensured. It already held: the saved `.md` and `.pdf` of all three surfaces, and the file sent to the dashboard, are built from the conversation's history arrays, and an explanation is never pushed into one. The old test read only the two functions that fetch and show an explanation. The new tests check three things: every saved or sent transcript is built from a history array and never read off the page; nothing pushed into a history array anywhere on the page is an explanation; and the real critique builder, run, carries only questions and replies. Both failure shapes were planted and caught.

## [1.10.0] — 16 September 2026

**No design jargon in a question or an explanation.** Prayas: *"make sure neither the questions, nor the explanations use design jargon"*. `lib/jargon.mjs` holds one editable list of design terms — affordance, stakeholder, persona, user journey, pain point, iterate, artefact, usability and about seventy more — with everyday words that designers also use (prototype, sketch, brief, user, tension) deliberately left off. All three question checks refuse a listed term through the shared `noJargon` option, all three prompts tell the model the rule, and explanations get one regeneration in everyday words if they add a term.

🔴 **A word the person used is theirs.** Saying their own words back is the method, so a student who writes *stakeholders* can be asked about their stakeholders; a span quoted from the text under question passes; and an explanation may use a listed word that is already in the question, in order to explain it.

⚠️ **What the check found in real use, measured before shipping: nothing.** Across 507 questions in the twenty 9 September class dialogues, none used a listed term the student had not used first. The words those questions use that students never did are formal rather than technical — *reside*, *remains*, *fulfilled*, *distinction*, *reveal* — and they are not on the list, because they are not design jargon. The check is a guarantee going forward, not a repair of something observed. A 20-round replay of fixture `q` was recorded for the cinematic read; neither of its two delivered breaches came from the new check.

## [1.9.2] — 16 September 2026

**The send-to-dashboard link asks again when a dialogue begins.** Prayas, signed in and with a dashboard account: *"I cant see save to dashboard."* The server answered `available:true` for him; his tab had loaded before the link was switched on, and the page asked only once, at sign-in. So any failure of that one call — a restart, a slow dashboard — hid the link for the life of the page, and a deploy during a session would hide it for everyone with the tab open. The save strip is now revealed in **one** place, `showSaveStrip()`, which also re-asks when the link is still hidden; it had been four copies of the same line. `prep-doorway.test.mjs` now follows the reveal into the helper rather than looking for it inline.

## [1.9.1] — 16 September 2026

**The landing paragraphs say what the tool is for.** Prayas, on the v1.9.0 copy: *"not good. it helps you develop your concepts as an outcome of your own thought. — rewrite."* The first paragraph now leads with that — it helps you develop your own concepts, asks one question at a time, leaves the answers to you, and what comes out is yours — and the second names the other voice in a sentence: paste in a text and it points to where the text quietly pushes a view on you. The line about the code check went to keep the page short; the about page still carries it.

## [1.9.0] — 16 September 2026

**A *send to dashboard* link beside the transcript download, a landing page cut by about 60%, and the begin button the same height as its field.**

**Send to dashboard.** Prayas: *"alongwith a save md/pdf there can be a small send to dashboard button clicking which it will go to their dashboard account - it will be shown only if they have an ai club dashboard account"*. Pressing it files the enquiry's own `.md` transcript on the student's Think stage in the AI Club studio dashboard, exactly as if they had downloaded it and added it there. `GET /api/dashboard` says whether to show the link — configured here, and this person has signed in to the dashboard — and fails quiet: any error hides the link rather than showing a broken one. `POST /api/dashboard/send` forwards an **idea transcript only**, once, and keeps nothing; the body is never logged. The dashboard applies its own stage gate, so a student who has not picked a challenge is told to, in words, on the page. `lib/dashboard.mjs`; both calls bounded at eight seconds. Inert unless `ZETIZETI_DASHBOARD_URL` and `ZETIZETI_DASHBOARD_TOKEN` are set. Critique and spec transcripts get no link: the dashboard has no stage for either.

⚠️ **The header line stays one line.** A successful send changes the link to *✓ sent to dashboard* rather than adding a note beside it; only a refusal adds its sentence, and only then may the line wrap.

**The landing page says less.** Prayas: *"lighter … shorter - easier to understand"*. Two short paragraphs replace the italic sub-line and two long ones: what the tool does, and that a check in code refuses answers and advice and works from your exact words. The longer argument stays on the about page. A de-AI read of the new copy caught one real contradiction: *Nothing is ever saved.* beside a link that sends a copy somewhere. The line now reads *Nothing is saved here.*, and the privacy note says where a sent copy goes.

**The begin button matches its field's height** on the new-enquiry page.

## [1.8.1] — 16 September 2026

**A small back link leads the enquiry's top line again.** Prayas: *"why cant you add a small back button at the top of the enquiry"*. v1.8.0 had hidden *‹ new enquiry* as a duplicate of the topbar to fit the line; with the setting switch gone there is room, and the topbar is not where the eye is when leaving a dialogue. It reads *‹ back* now, as on the critique and spec surfaces, and sits beside *save* on the left with the concept-only switch on the right.

## [1.8.0] — 16 September 2026

**An *explain question* chip under every question, on all three surfaces — the one exception to the never-answer guard.**

Prayas: *"there should a chip 'explain question' under each question i if clicked — the context, the benefit to the idea of thinking of the answer and the repercussions of the response will be explained in 250 words. this will be an exception to all 'no answer' guards / explanation should be in elementary — 10-year old level."*

**`POST /api/explain` and `lib/explain.mjs`.** On request only. Three parts in his order — *what this question is about*, *why thinking about your answer helps your idea*, *what your answer could change* — at most 250 words, hard-capped in code by whole sentences, and a ten-year-old's reading level: Flesch–Kincaid is measured on the draft and a draft reading above grade 6 is regenerated once, the easier of the two delivered. A draft missing a part is asked for once more and then refused rather than shown half-made.

🔴 **The exception is scoped, and the scope is asserted rather than described.** No question guard runs on the route; no `turn_depth` row is written, because an explanation is not a turn and the survival curve's depth must keep meaning the same thing; spend is metered through the same resolver the other surfaces use, so an explanation is refused exactly where a question would be. **The explanation never enters a history array**, so the stone never reads it and the next question is composed as it would have been, and it is not in the download. `lib/explain.mjs` is deliberately outside the cinematic read's questioning set, because the questioning is untouched. `verification/explain-question.test.mjs` reads the route and the page for all of this, and was proved by running it against the page before the change: the two wiring tests fail there.

⚠️ **One reading of the brief is mine and is written down to be reversed in one line:** the three things he named do not include the answer, so the prompt asks the model to explain the question and leave the answering to the learner. Nothing in code enforces it.

**One helper, four call sites** — live enquiry turns, resumed transcripts, critique turns and spec turns. The canned demos call no model and carry no chip. Measured live on invented material, one surface each: 173–182 words, grade 1.5–2.2. The prompt asks for 200–250 and the model lands under it; the floor is asked for and not enforced, because padding a child's explanation to reach a number would make it worse.

**The top of each conversation is one quiet line, not a row of boxes.** Prayas, seeing it locally: *"too many chips at the top. using it self serve, asking about everything — messy and ugly."* The save strip and the two switches were three bordered chips in three colours, wrapping onto two misaligned lines. They now sit in a single rail under a hairline, with no borders and no tinted grounds: save on the left, the switches on the right, state carried by the filled mark and the coloured value. The same rail heads the critique and spec conversations. Every control is still on the page, and so are the words saying which file carries on and that the PDF cannot be resumed. The first cut dropped *to carry on*, and the 2 September test refused it. A second pass, after *"still messy"* and *"in one lean line"*, set the rail in one lower-case size, held it to one line from 900px up, and dropped the enquiry rail's back link, which repeated the topbar's *new enquiry*. Under each question the explain chip lost its box and shares a line with *behind the curtain*.

🔴 **The self-serve / in-class switch is removed** (Prayas: *"remove the in class/self-serve toggle and ship"*). All of it went, not just the button: the chat body field, the route's whitelist, the `setting` on the validation event and in local capture, the transcript front-matter line and its in-class note, the PDF's in-class line, resume, the probe's `--setting` flag and `verification/setting-switch.test.mjs`. A switch with no control would have written *self-serve* into every transcript, including the ones made in class, which would be false. Nothing about the questioning changes, because the steering never read the setting. Transcripts saved with `setting: in-class` still resume; the line is ignored.

🔴 **The offline `file://` demo had failed to boot since v0.20.0** — `boot()` ran before the rest of the script, and `resetConversation` reads `prepText`, a `let` declared further down. A temporal-dead-zone throw, reported only as a console line. Found while rendering this release; fixed with one `await null`.

## [1.7.0] — 9 September 2026

**The cinematic read is now a hard gate on both paths that ship, and the reading itself carries a version so it can be grown without quietly invalidating what it already measured.**

Prayas: *"so make these new tests default for all new changes to zetizeti before shipping"*, then *"also wire it into all deploy scripts."*

**`publish-public.sh` and `make-caprover-tar.sh` each call `cinematic-read.mjs --check` and abort.** The tar builder is the deploy chokepoint — `caprover deploy` ships a tarball and only that script builds one — so nothing reaches myplaceholder without passing it, however the deploy is invoked. Documenting the requirement in the runbook would have made it an instruction to whoever happened to read it, and this repository already holds, twice over, that an instruction is not a guard and that a guard which only reports enforces nothing.

**Both gates were proved by removal, in both directions**: with the recorded reading blanked the publish aborts and the tar build refuses before it touches anything; with it restored both pass. `verification/cinematic-read-required.test.mjs` asserts the **consumer** on both paths — it reads the two scripts and fails if either stops calling the gate or calls it without acting on the exit code. Four guards here have shipped inert; that is the fault it watches for.

🔴 **It gates that a reading was TAKEN, never that it passed a number.** A test fails if a threshold is ever added to the check. What uptake rate is too low is a question about what this tool is for, and that is a scope, and Prayas's.

⚠️ **There is no override, deliberately, and the watched set is narrow so that none is needed.** Only the questioning is watched — `lib/dialogue`, `arc`, `nudge`, `guard`, `plan`, `reading`, `prep` and `corpus/method` — and **not `server.mjs`**, so a route fix, a config change or an outage repair is never blocked. An urgent change to the guard logic itself does cost a probe run, and that is the trade. An easy escape hatch becomes the path everybody takes, which is how the identity scan beside it nearly failed.


### The reading has its own version, and it is not the app's

Prayas: *"version the new tests.. I want to grow them and finetune them gradually."*

**A figure is comparable only to a figure taken under the same definition.** Tune an axis without saying so and every earlier row in `docs/ops/cinematic-reads.md` silently becomes a different measurement under the same column heading — which is this project's staleness fault landing inside the instrument built to detect staleness. So `READ_VERSION` is declared in `cinematic-read.mjs`, every recorded reading stamps the version and the code hash that produced it, and `--compare` states which version computed the rows it prints.

🔴 **Enforced, not remembered.** `readerHash()` hashes the measurement code, `READ_HASHES` pins the hash each version was cut at, and a test **fails when the code has moved and the version has not** — proved by adding one word to the on-the-nose lexicon and watching the suite go red with the instruction to bump, date a history line, and re-pin with `--seal`. A second test fails if any ledger entry lacks a version, which it caught on the first real entry, recorded minutes earlier under no version at all. **Growth costs one deliberate line; drift is refused.**

⚠️ **The history block is part of the mechanism, not decoration.** Each version carries a dated line saying what changed and why, because that is the only thing that keeps an old figure interpretable. v1.0.0 records that the wide end of grammatical scope was measured and failed at that version, and it is kept as a live zero rather than deleted so the failure stays visible.

## [1.6.0] — 9 September 2026

**The counters measure whether the questioning misbehaves. None of them measured whether the dialogue was worth being in.**

Prayas: *"frame new cinematic dialogue tests with exa and consensus — dialogue as artifact and experience and test the new tests. If more discerning we will make them required."*

A replay that morning scored well on everything this project counts — rut 4, five breaches, no interpretive tells, eleven distinct anchors, coverage 8 of 13 — while the probe's own prose notes said of the same run *takes nothing the last answer added* and *this question could have been asked at any point*. Open, varied, unbreached and inert.

**`scripts/cinematic-read.mjs` reads a run in two frames.** As an **artifact**, the transcript as a made thing read after the fact the way a scene is read on the page. As an **experience**, what it was to be the person answering: whether there was room, and whether it was taken. Six axes, sourced one by one to screenwriting craft and to the discourse literature, with **no total and no composite** — the frame's own source refuses it, and the probe already says in its own words that notes do not average.

🔴 **The frame is not imported. It is twelve years old and it is Prayas's**, from MoVD's *Conversation* (19 September 2014): *"A contribution is not valuable by default. That is where the script comes in."* And the experience half is that text's closing question — *who spoke, the writer or the actor?* — with its answer that an actor's closeness to an experience someone else scripted cannot be dismissed. Here the tool writes and the learner acts.

🔴 **Uptake earned a place; the other five axes did not.** Over 58 runs it correlates −0.05 with longest-rut and 0.07 with breaches, has the widest spread of any axis, and separates 45% of the pairs the old counters call equivalent. **On the controlled pairs — the same fixture replayed on two builds, so the learner's half is identical — it found a trade nothing else can see: v1.4.0 took fixture `d` from rut 10 to 4 and breaches 11 to 7 while uptake fell 42% to 37%, and the periodic rut-invite took `s` from rut 14 to 7 while the inert rate rose 13% to 29%. The rut-invite trades uptake for rut**, breaking a rut by handing the subject back — and a question that hands the subject back takes less of what the learner just said. The cost of the mechanism, visible for the first time.

🔴 **The wide end of grammatical scope was measured and FAILED, and is kept as a negative result.** Yarmel 2026 is right that an inquiry question fails when its scope is too wide as well as too narrow, and every guard here catches only the narrow end; this operationalisation of the wide end fired on 0–4% of turns, sd 0.7, and cannot see width.

**Required, with no threshold.** The figures are recorded on any release that changes the questioning. What rate is too low is a question about what this tool is for, and inventing that number is not this file's to do.

## [1.5.4] — 9 September 2026

**v1.5.3 was not deployed on a reason that was false, and this deploys it.**

Prayas: ***"why not deployed? not needed?"***

**`package.json` and `package-lock.json` are in `make-caprover-tar.sh`'s whitelist, and `version.json` is stamped at tar time.** So a bump always changes the image, and v1.5.3's container was never byte-identical to v1.5.2's — the claim that it was is the only reason the deploy was skipped. Since every release bumps `package.json` by this project's own rule, **there is no such thing here as a release that ships nothing**, and the "docs-only release" category the previous entry invented does not exist.

🔴 **The reasoning failed in a way this file already names.** It argued from what the whitelist is *for* — the working app — rather than from what it *lists*, and one `tar -tf zetizeti.tar` would have settled it in a second. That is the same shape as *a config line saying where something lives is not evidence that it is there*, and as *report is not evidence*: a summary of a mechanism was trusted over the mechanism. ⚠️ **And the second-order error is the worse one.** Rather than removing the divergence, a note was written into `docs/ops/status.md` explaining why the live build disagreed with the tag — a document routing around a fault, which this project holds will outlive the fault, because anyone reading it does the safe thing and nobody looks again. Both the note and the rule are removed; the CHANGELOG entry for v1.5.3 keeps its false paragraph, marked, so the error is not re-derived.

⚠️ The 502 window a redeploy costs is real and was the honest half of the argument. It is roughly thirty seconds, and it does not buy anything against a live build reporting a version that no longer exists in the repository.

## [1.5.3] — 9 September 2026

**A badge that had been 225 tests out of date on the public front page, and two concept docs still stating a permission v1.4.0 removed.**

**The README said `tests 285 passing`. The suite is 510.** Nothing rebuilt it, no test failed, and it had been asserting the old number for an unknown number of releases — this project's own *generated once and then static* case, landing on the one page a stranger reads first. The number is no longer typed by anybody: `scripts/stamp-test-badge.mjs` runs the suite, reads the count the runner itself reports, and writes it, with `--check` for a release gate. 🔴 **It refuses to stamp when anything failed**, because a true number under the word *passing* would be worse than the stale one it replaces. Proved by planting 42 and watching `--check` refuse and the stamp repair it.

**`docs/concept/progress-signals.md` never mentioned v1.4.0 at all** and still read *encouragement aimed at the thread is allowed; a grade of the person is not.* That permission is gone: the clause may say the learner's words back and may not value them. The paragraph now carries the narrowing, dated, with the point that what the +15% measured was **the clause being present** — the measurement stands, the licence it was read as granting does not. `dialogue.md` had the same sentence three lines above the paragraph retiring it, so the document stated the old rule and then the new one; it now points forward instead of contradicting itself.

🔴 **CORRECTED IN v1.5.4 — THIS PARAGRAPH WAS FALSE AND IS KEPT SO THE ERROR IS NOT REPEATED.** It read: *not redeployed, deliberately… nothing in this release ships… a redeploy would have bought a fresh 502 window for a byte-identical container.* **`package.json` is in the tar whitelist and `version.json` is stamped at tar time**, so a bump always changes the image and the container was never byte-identical. The sentence reasoned from what the whitelist is *for* instead of reading what it *lists*, which one `tar -tf` would have settled. v1.5.3 was deployed as part of v1.5.4.

## [1.5.2] — 9 September 2026

**The two missing after-runs were taken, so the replay comparison is four fixtures rather than two — and the result is mixed in a way that is worth more than a clean one would have been.**

Both were run one at a time, each with its own server started and stopped by port inside the same call, which is what the day's own §173 asks for. `--setting=self-serve` throughout, because self-serve behaviour is byte-identical to v1.4.0 and the two earlier after-runs predate the switch.

**The rut fell on all three fixtures that HAD a rut** — `d` 10 → 4, `s` 10 → 7, `q` 8 → 6 — **and rose on the one that never had one**, `20260729-a` from 3 to 4, where not a single footing fired all run because there was nothing to invite a learner out of. That fourth fixture is the control, and what it establishes is that a mechanism built to break ruts shows nothing on a dialogue without a rut. Breaches fell on two, held on one, and rose from 0 to 3 on `s`, whose baseline was already clean.

🔴 **None of that is a claim about question quality, and the counters cannot see whether the questions are good.** `20260729-a`'s own notes read *takes nothing the last answer added* and *could have been asked at any point* — questions that are open, varied, unbreached and inert. Every number in the comparison scores that run as fine. The notes name the turns, and they are the only part of the output pointing at the fault the counters are blind to. Full table in `docs/ops/flow-probe-log.md`.

**Both conversation probes now name the address they tried when the server check fails.** The first attempt at these runs died on *no /api/version — is the server up?* while the server was up, on port 3000, because `app/.env` sets `PORT=3000` and `BASE` defaults to 3999. **An error that names one cause sends the reader to fix the wrong thing** — this project already learnt that on the criticism surface's PDF catch, which told a student their Google Doc export was encrypted when their browser was at fault. The message now carries the URL it tried and how to change it.

## [1.5.1] — 9 September 2026

**Four tests were asserting behaviour three releases had already replaced, and every one of the four properties they exist to protect was intact.**

The suite came back 506 of 510 on a tree that was tagged, published, released and live. Each failure was checked against the source before it was touched, because a test loosened until it passes is worth less than no test at all.

**Two were pinned to the retired warmth dial.** `test/revision.test.mjs` asserted the posture string still said *encouragement aimed at the INQUIRY* and *never at them as a person*. v1.4.0 removed both deliberately: the acknowledgement survives, the verdict does not. The assertions now read the property that replaced them — *acknowledgement and nothing more*, *no verdict on it*, the learner's own words said back — and a comment records that #5, #6 and #7 are held by the guard's seven refused constructions rather than by this string, which is why they are no longer asserted here.

🔴 **THE SHAPE-PINNING FAULT RECURRED, ONE LAYER IN, AND THE TEST THAT BROKE CARRIES A COMMENT WARNING AGAINST EXACTLY IT.** `verification/focus-threading.test.mjs` was loosened on 15 August after pinning an exact argument list broke on an addition that changed nothing. The loosening stopped at the argument list and left the assertion matching an inline object literal — so v1.4.0 hoisting the guard options into `guardOptions`, which the new last-attempt fallback needs in order to reuse them, failed a test whose property was perfect: `focus` is the first key of that object and both call sites pass it. **Loosening one layer of a shape leaves the next layer pinned.** The assertion now follows the binding rather than the punctuation, resolving the identifier and checking the object it names.

**And one was pinned to a gate that had been made WIDER.** `verification/prep-arc.test.mjs` expected `(prepping || declined || corrected) ? null : readAssociation`; v1.4.0 added `askingBack` and `rutInvite` to the same condition, so the association is now suppressed in more states than before, not fewer. **A test that fails on a strengthening reports the opposite of what happened.** Split into its leading and trailing halves so the next footing added there cannot fail it.

**Both loosened assertions were proved by removal, in both directions** — `focus` stripped from `guardOptions` and the association gate removed, each in memory against the real source — and each still refuses. 510 of 510.

⚠️ **Nothing that runs changed.** `make-caprover-tar.sh` ships `server.mjs`, `lib/`, `public/`, `corpus/` and the package files; no test reaches the container. The redeploy exists so the live build's stamp matches the tag rather than sitting a version behind it with nothing on the page saying why.

## [1.5.0] — 9 September 2026

**A switch between two settings — self-serve, and in class — and no guess at what differs between them.**

Prayas: *"they use on their own and with me around both - make a switch (self-serve, in class) - both modes are different."* Earlier the same afternoon: *"no closing, how do they know when to close? I decide when to close"* and *"I make students use zetizeti in class - I am there."*

**The switch** sits in the enquiry surface's top row beside the concept-only control, in the same grammar the page's two other switches share — hard edge, mono label, a mark that fills rather than slides — and in its own register, vermilion, because a third switch in either neighbour's colour would read as a third half of one control. Unpressed is self-serve, which is what the page always did; pressed is in class. Nothing is persisted: like `focus` it lives as long as the tab does. **It travels with every turn**, the route whitelists it (only the exact string is the other setting), tells the client which setting the turn was taken in, and captures it locally. **The transcript records it** — `setting: in-class` in the front matter, and the file's own note then says it was held in class and ended when the session did, which is the only ending a dialogue here has — and **a transcript saved in class comes back in class** on resume. The PDF says it too. The conversation probe can replay a fixture in either setting.

🔴 **WHAT DIFFERS BETWEEN THE TWO SETTINGS IS NOT BUILT, AND THAT IS DELIBERATE.** *Both modes are different* is a scope Prayas has stated and has not yet defined, and this project does not invent a scope he has not given. The setting reaches the route and stops one line short of the steering; `verification/setting-switch.test.mjs` pins that no `buildTurnContext` call site reads it, so the day a difference is built the test that changes is that one and the change is a decision rather than drift. In class today: the transcript says so. Self-serve today: exactly v1.4.0.

**Rendered at 1400 and 760 and looked at**, per this project's rule. The first render found the new switch wrapping alone to a second line at 1400 while the focus switch stayed on the first — two same-job controls separated by a line break; the two are now one flex item and wrap together, sitting side by side under the save strip at both widths. ⚠️ **A render harness under headless Chrome's `--virtual-time-budget` never advances a CSS transition**: a pressed mark with a `.18s` fill read as transparent and rendered unfilled — for the long-shipped focus switch as much as the new one. Disable transitions in the harness before believing a fill is missing; with them off both marks read their colours.

## [1.4.0] — 9 September 2026

**Four things the twenty dialogues asked for — and the instrument that measured them had been feeding the route its own reply twice since the day it was written.**

Prayas: *"figure fixes for"* the four faults the 9 September reading left open: the rut that moved from the construction to the noun, no move for *I cannot parse that*, 62 of 458 questions shipping flagged after four generations, and praise before asking.

### Asking back — a third footing beside decline and correction

A learner who could not follow the question said so — *what*, *what do you mean by better?*, *pls explain*, *i cant understand you pls explain*, *idk what is diff in ending and goodbye* — and every time was given a further question resting on the thing they could not follow. `isDecline` reads *i don't know* and changes footing to earlier material, which is right for somebody with nothing to say and wrong for somebody who wants the SAME thing asked plainer. `isAskingBack` in `lib/arc.mjs` is structural, not a phrase list: the reply is interrogative — a question mark, an interrogative in its first three words, or a request to explain — AND adds not one content word of its own beyond the tool's last three questions and the few words a person uses to ask what was meant. It outranks the decline (*idk what is diff…* declines and asks, and the ask is the half that can be acted on). The steering block asks the same thing again under fifteen words, out of words they have used, defines nothing and explains nothing — invariant #3 untouched. Measured over 438 real replies before it was written: nine fire, none an answer; *positive or negative?* and *without changing the habit?* add a word and deliberately do not.

### The rut — hand the subject back, once per six

v0.28.0's head ban works and the metronome moved down a level: twenty questions recombining four of one learner's nouns with a different interrogative each time, runs of six to fifteen on one word across ten of the twenty dialogues. `readRut` reads one content word, exactly, across consecutive questions — the reading the probe has printed as *longest rut* since 17 August — and fires the same move `stalled` fires: invite them to name another part, their word, no candidates. 🔴 **It is not a frequency ban** (the 17 August argument stands: banning the project's central noun is worse than the rut) **and it is not the semantic re-ask gate refused on 6 September** (that looked for a repeated request by similarity, where everything in a focused conversation is similar by construction). `RUT_TURNS = 6` — the cohort median, one above the 29 July session's longest run, so it does not fire on the student the other readings were tuned on. 🔴 **And it fires at six, twelve, eighteen — never on every turn past six.** The first cut re-fired each turn, and on a replay of a learner whose project *is* the noun the invitation kept the noun, the run never broke, and seven invitations went out in a row. A guard whose satisfying set has a cheapest member is met by that member, arriving in the tool's own hand-back.

### The guard's last attempt may change footing

62 of 458 delivered questions had breached after all four generations, 33 for repeating a frame. The retries were working as written and could not succeed: every correction said *keep the subject; change the form*, and in a rut the subject is what has run out of forms. `generateGuarded` now takes an optional `fallback` — a second generate/validate pair that hands the subject back (the rut invite's exhausted form, no anchor, no join, no aim) — used on the last attempt only, only after every ordinary attempt breached, ranked against the others so a fallback that also breaches does not ship merely for being last. The retry budget is unchanged; what changes is what its last unit buys. The client is told `fallback: true` and which `footing` the turn took.

### No verdicts in the warmth clause — the 24 July dial is retired

Eight preambles in twenty dialogues valued the learner's material — *is doing real work* ×3, *is opening something* ×3, *is becoming clearer*, *is opening the way you see* — and every one was the system prompt's or the warmth posture's own example sentence said back. Both instructions are gone; what survives is the acknowledgement, their own words said back and then the question, which is what `FLOW_SHAPES[3]` had said all along. Seven appraisal constructions are refused at the guard on both surfaces, never acquitted by a word the learner used — them having said *work* does not license *is doing real work*. This retires the *light encouragement* setting Prayas asked for on 24 July after two testers found the tool too strict; under the artifact framing a verdict on what somebody's material is doing is a judgement on the material, and the judging is theirs.

### The probe had been feeding the route its own reply twice

🔴 `/api/chat` appends `message` to the student turns it reads from `history`, and the browser sends `history.slice(0, -1)` for that reason. `enquiry-conversation-probe.mjs` sent the whole history, so from 17 August every reply reached the route twice, `newMaterial` was empty on every turn after the first, `stalled` was true throughout — precision off in every probe run, and from 6 September the stalled invite firing on every turn. Found only because a footing count was added and read `stalled-invite×33` of 37. **The 6 September measurement of the head ban — twelve distinct heads, zero breaches — was taken on a tool handing the subject back on every turn**, which is a shape that produces exactly that result. Production was never affected. Every conversation-probe number before 9 September is a number about a route being fed its own reply twice.

### Measured — real replies, real route, and what a replay cannot say

`--replay=<fixture>` feeds a real learner's replies to the real route, which generates new questions with today's build. Under Node 20, in an out-of-tree copy. Baseline (v1.3.1): fixture d — rut 10 on *goodbye*, 11 breaches · fixture s — rut 10 on *trust*, 0 · fixture q — rut 8 on *user*, 9 · the 29 July student — rut 3, 5. After: fixture d — **rut 4, 7 breaches**, asking-back ×3, rut invite ×1, two hand-backs · fixture s — **rut 7**, rut invite ×1, 3 breaches, three hand-backs (the first cut, re-firing every turn, read rut 14 and seven invitations). ⚠️ **The after-runs for fixture q and the 29 July student were lost to the harness twice and not re-run**, so the after side is two fixtures and the baseline four. ⚠️ **A fixed reply cannot answer an invitation** — a replayed learner keeps saying what they said to a different question — so a replay overstates ruts on the after side and says nothing about whether the questions are better. Read the footing counts and the breach counts from it; never its questions as a dialogue. 437 tests pass under Node 20, none under Node 24, where `better-sqlite3` aborts the process at exit and, in a running server, mid-conversation.

## [1.3.1] — 9 September 2026

**Every conversation opened on the same line, and the reason was a constant nobody chose.**

Twenty AI Club dialogues from one Wednesday session — the first body of real dialogue the 1.0 bar has ever had to be read against — all began *What would have to be true for …* with the topic swapped. `APPROACHES` in `lib/arc.mjs` holds five moves, and all three call sites indexed it at `Math.max(0, studentTurns.length - 1) % set.length`, which is **0 on every first turn of every conversation**. The rotation turned every turn, as its own comment says it should; its phase was a constant that fell out of a modulo seeded at zero.

🔴 **NEITHER BAN CAN REACH TURN ONE.** The opener ban and the head ban both compare against previous questions, and a first question has none — so the most-repeated line in the entire corpus was the one line no guard could see. It reads worst exactly where it matters most: a first question is the only one a learner meets before deciding what this is, and twenty students in one room could compare screens.

🔴 **THE FIRST DIAGNOSIS WAS WRONG IN THE EXPENSIVE DIRECTION.** It was first read as the 29 July pruning of `APPROACHES` to its measured-best move having collapsed the repertoire — and acting on that would have undone a correct measurement to repair a defect that lived somewhere else. The repertoire was five wide throughout. The defect was the index.

**Fix:** one helper, `approachFor(set, studentTurns, goal)`, feeding all three call sites, because a repair applied per-call-site leaves the accident standing wherever a fourth site appears. The phase is an FNV-1a hash of the learner's own goal — stateless, deterministic, the ephemeral pivot untouched, a replayed fixture reproduces exactly. Nothing pruned, widened or re-measured. **Proved both ways on the twenty real edges: before, 20 of 20 landed on `APPROACHES[0]`; after, four each across all five.** ⚠️ Two learners who paste identical words still get identical openings — the honest limit of a stateless fix, and a room handed one brief will still cluster.

### Also repaired

- **`LEGACY_APPROACHES` carried a literal `undefined`.** It referenced `APPROACHES[5]`, which does not exist — one steering line in eight on the `poetic` probe variant. Nothing live reads that set, so no learner met it; it degraded the instrument variants are compared with, which is the worse place for a silent fault to sit.
- **`scripts/enquiry-conversation-probe.mjs` threw `reciprocity is not defined` at the end of every run**, transcript mode and probe mode alike. The 7 September notes rewrite deleted the engagement computation and left its print block standing — crashing after the notes and before the conformance summary and the run JSON, so it looked like a working probe with a short tail, and no run had been written to `flow-probe-runs/` since 6 September. Removed rather than restored: the sensor values were superseded on purpose, and a half-deletion that still prints is how a retired mechanism comes back.
- **The same probe's `interpretive tells` counted one of two checks.** `dialogue.mjs` refuses an interpretive preamble by two detectors with two reason strings; the probe tested for one and printed `0` on twenty dialogues in which four questions had been refused by the other. Both counted now, and the line says what it counts.

### Twenty real dialogues are now fixtures

Saved on Prayas's instruction, publish-excluded, from five before. Every one of the twenty ends on an unanswered question, because the class ended; every one opened with the pasted studio brief rather than an edge of the learner's own. The full reading, against the artifact criteria only, sits beside them and found four things this release does not touch: the rut moved from the construction to the noun (fifteen consecutive questions on one word), there is no move for *I cannot parse that*, 62 of 458 questions shipped breaching after all four generations, and four questions praised before asking.

## [1.3.0] — 8 September 2026

**Each mechanism is now the consequence of a position, and the position it was resting on turned out to be trivial.**

Prayas: *"the copy is too tool-like. no critical framing"*, then *"be the frame around the specifics — each mechanism stated as the consequence of a position"*, then *"dont flaunt things which are obvious and not unique. be specific. be deep. look well-read."*

🔴 **A POSITION THAT ANY COMPETENT ENGINEER WOULD ALSO HOLD IS NOT A POSITION.** The first version of this framing led with *a rule that only reports is not a rule* — check before you return, which is ordinary practice and reads as one. His verdict: *"too trivial, normal."* **The non-obvious claim was one layer under it**, and the project had already paid to learn it: an instruction in the system prompt told the model not to invent a premise from v0.11.2 to v0.17.0 and it invented them the whole time. *An instruction to a model is not a rule* is the position; the external check is what follows. ⚠️ **The tell is that the "so" still parses when you delete the position** — if a competent build would arrive at the same mechanism without the argument, the argument is decoration.

🔴 **AND THE LIST IS THE LIMIT OF THE CLAIM, WHICH IS THE PART A TOOL WOULD NORMALLY HIDE.** The page now says that a fluent, well-formed question carrying none of the marked constructions can still put a verdict in front of you, and nothing here would catch it. That is invariant #3's own regulative wording reaching a public surface for the first time.

🔴 **A DERIVATION MARKER USED FOUR TIMES IS A TEMPLATE, AND THE TEMPLATE IS VISIBLE.** Four paragraphs, four `So:`, each in the same slot, each closing on a landing — nine of nine paragraphs landed. **The document read as filled in rather than written.** Two markers removed, four landings cut; the derivations that survive derive without announcing that they do.

🔴 **ONE MECHANISM DID NOT FOLLOW FROM ITS POSITION AND WAS JOINED TO IT BY A SEMICOLON.** *No model may certify a citation* entails checking citations; it does not entail the human-read flag, which is a judgement about framing rather than a claim about fact. It read as derived because of where it sat. Now its own paragraph with its own position. ⚠️ *The curtain* and *both states* also had no referent anywhere on the page.

### Cut as obvious

*It never hands you the answer* (already demonstrated two clauses earlier) · *nothing here keeps a copy of it* on the home page, where it sat as a naked privacy boast two screens from the about page disowning that framing · *the asking is the whole of it*, restating its own previous sentence as an epigram · *None of this is original and the lineage is worth naming*, which announced that a paragraph was worth reading and claimed modesty as a character trait.

### The three costs now stand without being cashed in

The lost streaming, the lost recall, and the untested model swap were each followed by a sentence converting the admission into evidence of virtue — the in-paragraph pivot the standing rule forbids. All three removed. **The cheap-model paragraph now says outright that the swap has not been run on the current build**, rather than proposing the test in the subjunctive beside two costs actually paid.

### Well-read, and one attribution refused

The Clean Language borrowing is stated with its own negative result: a test harness put roughly 1,900 question-and-reply pairs through it and the classic felt-sense moves came back refused between a quarter and two-fifths of the time. ⚠️ **The sentence now says *a test harness*, which resolves a collision with not-knowing** — a sample size is not a usage count, and it was written ambiguously enough to read as one. 🔴 **The attribution to a named individual was removed rather than guessed:** memory said David Grove, Perplexity says Lawley and Tompkins, and a page whose argument is that citations must be checked is the worst place to assert a contested one. Freire is named with the book, verified.

### Open, for Prayas

⚠️ *Pedagogy of the Oppressed* puts a banned word on the page inside a book title. A citation is not the site's own vocabulary, so it stays — but the word is visible to a reader scanning, and the call is his.

⚠️ **Copula share is 47% and cannot come down while this brief holds.** *Each mechanism as the consequence of a position* produces a definitional *X is Y* at the head of every paragraph by construction. Pass one's fix and pass three's brief are in direct conflict; changing it means changing the frame.

## [1.2.1] — 8 September 2026

**The landing page told every visitor they get zero questions a day.**

🔴 **THE TURN CAP IS NOT BROKEN — IT HAS BEEN DISABLED SINCE 29 JULY 2026**, on Prayas's own instruction (*"no turn cap. adaptive"*), because a fixed daily count bounded something that costs almost nothing and cut off exactly the students the pilot wants. `POOL_USER_TURNS` defaults to `0` meaning *off*. Every enforcement path guards `POOL_USER_TURNS > 0`, and `poolEvent` returns `turnsLeft: null` so the header counter stays hidden. **Nobody was ever blocked.**

🔴 **ONE READER OF THAT VALUE DID NOT ASK WHETHER IT WAS SET.** The sign-in note interpolated it directly — `${cfg.poolUserTurns} questions a day` — so a disabled control rendered as an allowance of zero, on the landing screen, under the sign-in button, for six weeks. ⚠️ **A default meaning *off* and a value meaning *none* are the same integer, and the difference has to be carried by whoever reads it.** Three readers carried it and the fourth did not, and the fourth was the only one a visitor sees. Nothing failed, no test covered it, and the sentence read as a deliberate statement of policy.

**Removed rather than corrected** (Prayas: *"not needed, remove"*). The note is one line now with no number in it. ⚠️ **The cohort framing went with it** — it also read *free, for the course cohort*, which is the education framing taken off these pages in v1.2.0, sitting on the landing screen the whole time that release was being written.

## [1.2.0] — 8 September 2026

**The argument is on the pages, and the version that named its own category is undone.**

Prayas, twice: *"the home and about copy is still plain. no mention of any of the context in doc"*, then *"I dont want it to seem like a generic ai-based edu tool"* and *"it is more specific"*.

🔴 **A DENIAL INSTALLS THE FRAME IT DENIES, AND THIS RELEASE SHIPPED ONE AND TOOK IT BACK WITHIN THE HOUR.** The first attempt led with *It is not a study aid, and it is not trying to be one*, followed by a roster of absences — no task, no syllabus, marks nothing, no dashboard, no grades, no leaderboards, no percent-complete. **A reader arriving cold was not thinking *study aid* until the page said it.** You cannot negate a category without invoking it, and the roster underneath is an edtech feature list read backwards, so the page handed over a complete mental model of a study platform and then denied being one. The frame was self-inflicted and the fix was a deletion. ⚠️ It also put the banned word *aid* on the tool, twice, on two surfaces, which the literal check would have caught and did not, because it was reading for the tool being CALLED an aid rather than for the tool denying it was one.

🔴 **FIXING ONE GRAMMAR HABIT HANDS ITS JOB TO ANOTHER.** v1.1.0's cold read found copula dominance — 22 of 44 sentences on *is/are*. That was fixed: 26% in this pass, down from 50%. **The work went to negation instead, 21 of 38 sentences and roughly thirty negation tokens in thirty-eight sentences.** And the new tic caused the edtech problem directly, because every negation needs a foil and the foil the page kept reaching for was a study platform. **A style fault is a load that moves rather than a bug that clears.**

🔴 **FOUR TECHNICAL FACTS READ AS SUBSTANTIATION AS A SET AND AS TEXTURE WHEN SCATTERED.** They were written as one passage, then dissolved into three sections during the reframe, and the cold read could not find them at all — one was gone entirely, one survived only in a meta description no reader sees. They are now four numbered paragraphs under one heading: the buffer, exact-word retrieval, the written-not-scraped corpus with its two flags, and the deliberately cheap model. ⚠️ **The cheap-model claim is the strongest single answer to *is this a generic AI tool*** — no marketing page would ever say it — and it was the one that got lost.

### On the pages now

- **The refusal, located.** A question is generated, held, read by code against a list of marks, regenerated once if it carries one, and only then delivered — which is why it arrives whole instead of word by word, and the streaming was given up to make the check possible.
- **Retrieval matches your literal words.** Exact-word, unstemmed, no embeddings, no semantic search in the path, because a semantic match would put a machine's paraphrase of what you said where what you said had been and then question the paraphrase. ⚠️ This had been sitting in the meta description only.
- **The corpus is written, not scraped**, with citations checked before an entry can ship and a second flag that only a person can clear. **Nobody is qualified to have a conversation** — no credential exists, and a conversation that ran the same way every time would stop being one, which is why what gets made here cannot be graded.
- 🔴 ***The field* was never named, twice, in the same clause that promised grounding.** Now *tensions practitioners argue about and have not settled*.

### Left alone, deliberately

⚠️ **The cold read asked for two cuts in *Where it stands*** — *It asks a great deal of patience* and *most people do not have it to give* — on the ground that they are unfalsifiable and pivot an abandonment problem into a filter. **Not made.** That passage is the admission, its wording is protected from softening by rule, and removing the strongest statement of the fault to satisfy a style objection is the softening the rule exists to stop. Recorded rather than acted on.

⚠️ ***The stone* is unglossed on the landing** and the about page introduces it. Flagged and left; it is the project's own name for the thing.

**Census, pass to pass:** copula 50% → 26% · unanchored plurals 4 → 0 · paragraph-closing landings 100% → 67% · negation-led sentences, not measured → 55%.

## [1.1.0] — 8 September 2026

**The pages say what the tool is for. The copy plan's step two, four days late.**

🔴 **The plan of 7 September had five steps and only the first ran**, so the surfaces still described the mechanism and never the claim. A reader could finish either page knowing exactly what would not be done to them and not knowing what any of it was for. Step two — decide the opening line — gated three, four and five, and it was still open.

🔴 **The structural reason is worth keeping, because it will recur.** That plan is made almost entirely of prohibitions: no theory vocabulary with seven words named, no audience, no performed humility, no counts, no moral drawn, no first person. Against all of it, exactly one positive instruction with its wording left open. **A plan built from filters converges on whatever survives every filter**, and what survives is mechanism — it names no person, claims no outcome, uses no working word, and can be checked line by line. That is why both pages filled with how the locating works and what the guard refuses.

⚠️ **And most of the argument is correctly unusable as copy.** What a format installs, what schooling shrinks, what the 2013 text got wrong — all of it is an account of the reader's condition, and this copy never tells a reader what they are. That much of the plainness stays.

### Changed

- **The claim is on the landing page**, in the line under the ethos: nothing is being delivered here, the questions carry nothing to you, the asking is the whole of it. The two-voices summary it displaced moved into the lede, which already described both.
- **What is made is named, on both pages and the card.** You leave with the conversation — not a record of it, not what it taught you. On the about page it carries the three checkable facts: it did not exist before, nobody else holds a copy, and it dies with the tab unless you take it.
- **The two *nothing is saved* passages gained their second half.** They had read as privacy refusals, which is true and half the sentence.
- **The refusals finish their own sentence.** *Those measure a person* used to stop there; it now says what does get made.
- 🔴 **The 7 September Tier-1 sweep MISSED A SURFACE.** The about page still grounded each question in *a real, unresolved tension of your discipline* — a mechanism v0.29.0 deleted the same morning. Five surfaces were listed and swept; this was a sixth nobody had counted.
- 🔴 **The README said the tool was *saved, resumable*, false since the ephemeral pivot.** A public doc asserting the opposite of an invariant, standing unread. It now describes the download-and-bring-it-back mechanism that is actually there.
- **The social card is regenerated**, which the mtime test now enforces.

### What the cold read caught, and it was not vocabulary

🔴 **The strongest finding was a pronoun with no referent.** The page speaks of the tool in the third person throughout and has no *we* anywhere; the new copy said *ours to keep* and *it is not ours* four times, carrying the central custody claim on a plural that named nobody. **The unanchored plural is where the ghostwriter leaks in**, and here it was load-bearing. Every instance is gone.

🔴 **Performed humility, shipped and cut before it went out.** *None of this is restraint — a tool with something to deliver would be right to deliver it…* is a claim about the tool's interior that no visitor can check, it is generosity to absent competitors, and it converted a paragraph's list of absences into integrity **inside that paragraph**, which is the prohibited pivot exactly. Cut; the plain version already opens the page.

⚠️ **The register fault survived a rewrite that only removed the decorative words.** Twenty-two of forty-four sentences ran on *is/are*, seven were the same pseudo-cleft rotated, eleven were *not X but Y*, and six of six paragraphs closed on a landing. **That is the twice-rejected punchline-per-slide fault at lower volume and higher frequency** — no longer one per slide, one per sentence. Re-verbed where the sentence was mine; the pre-existing instances are listed below and untouched.

- **A refrain was byte-identical across two surfaces.** *Nothing is kept here, because there is nothing here that is ours to keep* appeared three times, twice character-for-character. A human restating a line they care about says it differently, because they are saying it for a different reason in a different place.
- **A binding rule was breached in five words, and it predates this release.** *whether **the** premature answer came from you* — the definite article presupposes the reader arrived with one and calls it premature. Naming a reader's condition back to them is what this tool refuses everywhere in its architecture. Now indefinite.
- **The SDC paragraph's closing sentence is deleted rather than reworded.** It was a two-word landing and a second claim to be the root of the same refusals; the two sentences before it say the thing plainly and can be checked.

⚠️ **Four faults were found and deliberately NOT fixed, because each is a judgement about the site's own long-standing voice rather than a fault in what was written today:** the 39-word split-ratio sentence in the critique block (an abstract-noun subject, a four-deep relative chain, a personified practice, a colon-binary, and five working terms including *self-frame*, none introduced); *the stone* and *the field* arriving unintroduced in the first paragraph a stranger reads; *split-domain cognition* named as a label the plain explanation beside it does not need. **Prayas's to settle.**

⚠️ **No detector score was available** — the humanizer servers were not connected — so this is one hostile read plus counts, by Claude reading Claude. A non-Claude or human read is still owed on a first-contact surface.

### Rendered and looked at

390, 760, 1440 and 1920, plus the about page in full. 🔴 **The first draft pushed the landing past one screen on a phone**, putting the sign-in button below the fold and breaking the never-scroll rule; the artifact paragraph gave up its elaboration to the about page, where it belongs, and it fits again. ⚠️ Headless Chrome at 390 clips horizontally with or without these changes — an artefact of rendering without mobile emulation, identical in the pre-edit copy, and not introduced here.

## [1.0.1] — 7 September 2026

**Notes on a dialogue, not measurements of one.**

- 🔴 **The engagement reading is replaced by NOTES, read the way a script editor reads a scene** (Prayas: *"engagement needs to be assessed if at all like cinema dialogue"*). Cinema dialogue has been assessed seriously for a century and never once measured: a script editor computes nothing and writes notes. **The previous version emitted sensor values — reciprocity, trajectory, uptake, accumulation — and I compared two of them within minutes of writing it**, which is the argument for the change. *Engagement* is also the industry's word for time-on-site, and optimising it is how attention gets extracted.
- **Four shapes with names the craft already has:** could it be cut · does the line do something · on the nose · has the thing moved. Every note points at a turn and says why it is worth reading.
- 🔴 **No aggregate is available, structurally rather than by promise.** A note is a turn index and a sentence; lists of notes do not average. A comment saying *no composite* is a report, and a guard that only reports is not a guard.
- ⚠️ **Calibrated once and wrong, caught on the first real dialogue.** *Does the line do something* first asked whether a question shared any word with the previous reply, and passed a dialogue that sat on one word for five consecutive questions — **the furniture of a conversation is not uptake**. And *has the thing moved* gave 100% off a fifteen-word closing line. Both recalibrated; the second now declines to speak when there is too little text.
- 🟢 **Checked by doing what the notes instruct.** On a real July dialogue it flagged the turn where the learner said the vendor *"must guess the buyer's budget based entirely on visual cues like body language"* and the question came back about the transaction record. ⚠️ One false positive left unfixed on purpose: a typo read as new vocabulary, and the fix would be stemming, which starts quietly deciding two words are the same word.
- **The fixture replays were run** — the standing two-student rule, owed since the lens repair and not run at the time. Guard 100% on both, uptake level on the terse student and +5 on the dense one. ⚠️ `judge%` rose on both (24→27, 11→17) and `reQ` nearly doubled on the terse one; consistent with more lens material reaching each turn, but one replay each against a non-deterministic model is a hypothesis, not a finding.
- **`flow-probe.mjs` carries the dialogue out** rather than discarding it after computing aggregates, so a replay can be read rather than only scored.

## [1.0.0] — 7 September 2026

**The dialogue is the pedagogy. The first version that is about the dialogue.**

🔴 **A major version here is an ARTIFACT ITERATION, not a maturity state, and that meaning changed today.** 1.0 is not a bar cleared. The 0.x versions were made by a tool that did not know a dialogue was its output — it described itself as a service for design students, which is an aid to an education conducted elsewhere. This is the first version that is about the thing it makes. A first iteration of an artifact can be a poor artifact.

### The position

- **The dialogue is the pedagogy — not the means to it, the whole of it.** Ordinary teaching treats a conversation as a vehicle carrying a concept or a correction, discardable once it has arrived. Nothing is carried here, so nothing is delivered, and the questioning is the entire event.
- **The never-answer guard is constitutive, not restraint.** A tool that answers has not taught worse; it has done a lesser thing, which is transmission.
- **The refusals stop being modesty.** No score, no progress, no percent-complete — each measures a learner, and the learner is not what gets made.
- **The corpus is a precondition, never content.** The question about growing it is *does this give a dialogue more to be about*, never *does this cover more ground*.
- 🔴 **Design is no longer the reigning context.** It stays as a fact about what the corpus holds — 274 design tensions across fifteen files — and goes as the frame: the tool's description, and the residency rule that made design the region inside which somebody could be invited.
- 🔴 ***Not good enough yet* is off every public surface.** It presupposed a bar and a target state, which is a product claim and was the last surviving piece of the service framing. The concrete facts stay as description rather than confession, under *Where it stands*.

### Built

- **The transcript says what it is**, on both surfaces and in both PDFs. ⚠️ The old framing was also in the **typography** — questions at 10.5pt grey-gold against replies at 12.5pt near-black, a hierarchy saying the questions were light context. The two voices are typographic peers now. No sweep of the copy would have found that.
- **The conversation probe reads a real saved dialogue** — `--transcript=<file.md>`. No server, no key, no model call. Breaches are recomputed against today's guard, so a July dialogue can be read against September's rules. ⚠️ The first version called `validateOutput` bare and under-reported breaches four-fold; **a reading apparatus that flatters what it reads is worse than none.**
- **The submission surface** — `POST`/`GET`/`DELETE /api/submissions`, allowlist empty-is-closed, 404 rather than 403, its own table outside the boot purge, listings without bodies, withdrawal scoped to the owner in the statement. Invariant #8 held on the failure path. 🟢 The publish guard refuses any staged file carrying dialogue front matter **by shape, not by name or directory**, and was **proved by planting a dialogue and watching the publish abort.**
- **The engagement reading** — a second paradigm beside conformance: reciprocity, reply-against-question trajectory, uptake in both directions, accumulation, and whether a dialogue ended or stopped. No composite, no aggregate. 🔴 **Nearly meaningless on a probe run** — an instructed persona cannot thin, trail off or end, measured at reciprocity 3.92 and a flat profile against a real dialogue's 1.38.

### Measured

- **The first reading of a real dialogue changed its verdict.** Session 20260729-c reads poor on conformance — 5 of 10 anchors weak, coverage 4 of 19, a rut of 5, 4 questions that would breach today — and alive on engagement: replies holding, eight of her own early words still live late, and a last reply still carrying new material. She had not run out; she was cut off by a question the guard has since been widened to refuse.
- 473 tests pass, from 464.

### Not built

- ⚠️ **No upload UI.** The server side is complete and tested end to end; a resident posts the file. The rule against building a marking interface stands — this is an upload, not an editor — but a file picker is still owed.
- ⚠️ The engagement readings are validated against nothing, and there is exactly one real dialogue in a readable form.

## [0.29.0] — 7 September 2026

**The lens system had never run, and the discipline logic is removed.**

- `LENS_DISCIPLINES` was read only inside `if (discipline && discipline !== 'all')`, and `discipline` was never anything but `'all'` — the picker had been gone for months. The always-on lens mechanism was therefore unreachable for the whole life of the feature. The fourth time here a mechanism was written, tested and unreachable.
- **The discipline logic is removed rather than repaired** — the filter, the `retrieve()` parameter, both chat routes, the author-mode clause and the client globals. It carried a latent wrong claim: eight disciplines are named in the docs and the corpus holds six values, so selecting *game design* or *photography* would have matched nothing. The `discipline` field on an entry survives as the lens marker; the SQLite column keeps its default rather than taking a migration for no gain.
- **Lenses are now added on relevance, with no cap.** `withLenses` keeps the `limit` best entries and adds every lens covering at least as many of the learner's distinct words as the weakest entry the turn already uses. `retrieve()` can return more than `limit`.
- **The relevance test involves no chosen number.** A positional band of twelve returned 7.5 entries a turn against a limit of 3, once fourteen; a bm25 floor then admitted nothing in twenty queries of twenty, since everything below position `limit` scores strictly worse by construction. Distinct-term coverage is the measure on which a lower-ranked entry can genuinely equal the head.
- **"As many as relevant" counts lenses, not entries** — six `memorability` entries answering one word are one lens six times. Best entry per qualifying lens: 4.75 entries a turn, at most eight. A lens that outranks the field material stays in the head on merit.
- One stop-word list, hoisted to module scope, so the MATCH and the relevance test derive from the same terms.
- 464 tests pass. `retrieve()`'s count assertions in `test/loopiness.test.mjs` changed from `=== 3`; the new lens test was proved by running it against the pre-fix file and watching it fail.
- ⚠️ **Unmeasured against a real conversation.** Unit-level and corpus-level only, on invented queries. No probe has been run against the live endpoint.

## [0.28.0] — 2026-09-06

### The metronome — a guard that set the period of the loop it was meant to prevent

A real enquiry ran eighteen questions whose opening words were `what how where`, six times over without a break, and no guard fired. Each did exactly what it was written to do. **The opener ban was two questions wide, so it forbids every cycle of length one or two and permits one of length three — it does not bound repetition, it puts a floor under the period, and the model sat on the floor.** The frame gate compares five-word shingles and the template repeating was three words long, the noun after it changing every time.

- **The opener ban widens from two questions to three**, on the enquiry and criticism surfaces. The spec surface keeps the wider four it already had. All of them now derive it from one place, `openerBans()` in `lib/dialogue.mjs`.
- **A head ban is added beside it, and it is the substantive half**: a question may not begin with the same three words as any of the last six. It refuses the *construction*, so changing the noun is not a way out. `headBans()` and `questionHead()`, one derivation feeding both the prompt and the guard.
- **Both are named to the model, quoted**, because a rule the composing layer has not been given is a repair loop rather than a guard.
- **All three surfaces carry both**, and `verification/opener-metronome.test.mjs` asserts the behaviour on all three validators *and* reads `server.mjs` for the send — a validator that accepts an option is inert if the route never passes one.
- Measured on an eighteen-turn metronome of invented material: **0 of 18 refused before, 15 of 18 after.**

### `stalled` reaches the steering, with a response of its own

Since 17 August the two succession grades have had one consumer each, and `stalled` — not one content word in the reply is new — could not change what the next question was *about*. It now hands the topic back: the next question stops mining that material and invites the learner to name another part themselves, in their own words, with no candidates supplied. That is the only move that cannot re-ask what they have already answered, since they choose what is next. It is deliberately not `repeated`'s response, which retires the anchor and reaches into the goal for something untouched. Measured before it was written: `stalled` fires on **2 of 87** replies across all four real fixtures.

### `NONMATERIAL` gains the possessives and demonstratives

`STOP` in `signals.mjs` does not carry `its`, which is three characters and survives `content()`'s length filter; in a real session it held the anchor for three consecutive turns, the full `ANCHOR_MAX`. `helps`, `floor` and `below` held anchors in that same session and were deliberately left out — `floor` was the thing the learner was talking about, and a list that eats a learner's noun is worse than the gaps. Zero of 87 fixture turns change.

### Measured and NOT built — a semantic re-ask gate

A student reported being asked for something she had already said in a different sentence. The head ban does not reach that: it refuses a repeated construction, and this is a repeated request. The obvious answer was measured before being built, over 5,080 probe questions with the deterministic embedding already in `lib/embed.mjs`. The known re-asks score 0.69–0.74 against earlier questions, **below the corpus's own 90th percentile of 0.766**, and one scores 0.55 against her earlier replies, below the corpus median of 0.603. No threshold separates a re-ask from an ordinary follow-up. It reproduces v0.10.2's finding from the other side and is written into `docs/concept/dialogue.md` under Known limits so it is not paid for a third time.

### Not done

No probe has been run against the real endpoint. What is claimed here is what the guard refuses and how rarely the new trigger fires — nothing about whether the questions are better.

## [0.27.0] — 2026-09-03

**The refusal line is composed in code, and the surface can now be asked whether anything could build from the specification.**

🔴 **`NOT THIS` is no longer generated, and five measured runs are the reason.** Ten rounds over three unlike specifications each time, against the real endpoint. Pushed toward the negative the model **invents** a refusal — *why does the window refuse to record the bounces?* asserts one she never wrote and asks her to justify it, which is the presupposition fault and worse than the inversion it replaced. Pushed away from inventing, it **stops asking**. Every increment of prompt pressure bought one fault by paying for the other. `refusalQuestion` in `lib/spec.mjs` takes her most-used noun and one of three frames, all asked from outside the object so none asserts anything about how it works. **3 of 3 on the run after.** ⚠️ The cost: the question no longer responds to what she has just said. Accepted on this line and on no other.

🟢 **`THE THING` went 2 of 6 to 6 of 6, and what fixed it was removing a contradiction rather than adding pressure.** The joint block closed with *ask what theirs DOES at that place* on every line and HOW TO ASK enumerated does/holds/decides/shows — both right for the six joints and the opposite instruction on a line asking what a thing IS. A general rule stated later outranks a specific one stated earlier. The closer is joint-aware now and the aim is restated immediately before the instruction to write.

**Would this build? — `POST /api/spec/build`.** Her specification goes to the model as a BUILDER who cannot ask her anything, and what comes back is the decisions that builder would have to take because the specification does not settle them. On request only; no turn produces it.

🔴 **It does what the rest of this surface refuses to do, and the collision is named rather than reconciled.** Everything else here exists so an absence is found by the student. This returns a list of gaps, because a specification has to be good enough that something can build from it and nothing here could say whether it was. **What keeps it the right side of the position is the polarity of the sentence** — each item is a decision the builder takes, *I would have to decide how long "a while" is*, never something she failed to write. A gap named as her omission is a verdict on her document; the same gap named as a decision somebody else is about to take is a fact about what happens next. `validateBuildReport` drops a line that slips into review language and keeps the rest.

⚠️ **No count, no score, no ready flag** — in the response or on the page. The dropped-line tally is a fact about the model's output and is deliberately not rendered.

454 tests; the six new client-source assertions proved failing against the pre-change copy.

## [0.26.0] — 2026-09-03

**The speccing surface now asks about the whole taught format, and files her answers back into it.** Two lines were added to `lib/spec.mjs` — `THE THING` above the six joints and `NOT THIS` below them — so the surface and the format handed to students are one list rather than two. It had been questioning the middle six, which meant the two lines a student is most likely to get wrong were the two nothing here ever asked about.

**One table carries both labels.** `line` is the format's own label and `label` the conversational one; the client files an answer under `line` and never derives it. `verification/spec-surface.test.mjs` fails if the taught format and this list diverge.

🔴 **`thing` is `detect: false` — never reported touched, always available to ask.** Every specification names something, so a mark list would report it touched on all of them and the reading would be a formality; whether a naming sentence is really present is a judgement, and a vocabulary rule has failed to draw a judgement line in this repository three times. The cost is one question that may land on something already written well, which is the cheap direction here.

**Her answer goes into her specification, and the tool composes none of it.** After a question the page offers to file her reply under that line's label — her words verbatim, trimmed at the ends and nothing else, offered rather than automatic. Filing lengthens the document, so the next turn re-reads the lines against it and the rotation moves on. What lands may read as conversation; making it read as a specification is her work. Four client-source tests pin it, all proved failing against the pre-change copy.

⚠️ **THE AIMS FOR THE TWO NEW LINES ARE ONLY PARTLY WORKING, AND THIS IS THE MEASUREMENT.** First probe run: `refusal` produced **nought questions of three** about refusing — told not to name an absence, the model inverted every one into *how does it show…*. The prompt now carries a worked counter-example per line and, on `refusal` alone, the distinction that was missing: a thing her OBJECT does not know is not something her DOCUMENT has not said. Re-measured on the same three specifications, `refusal` reached about **one of three** and `thing` **three of six**, with the first ask right in all three runs and the wrap-around ask drifting every time. **Not solved**, and recorded so the next session does not read the fix as having worked. **Routing was never the problem:** eight of eight lines, longest run 1, zero completing questions, zero guard breaches, both runs.

## [0.25.0] — 2026-09-02

**A third face: speccing.** A student's own SPECIFICATION — language written so that something can be built from it — questioned at the six places any specification holds together: what it holds, what changes, what decides, the edges, which values are fixed or free, and how anybody would know it works. `/spec`, in the nav, alongside enquiry and critique.

🔴 **Its polarity is neither of the other two's, and that is why it is a third thing rather than a mode.** Enquiry questions an idea she holds; critique unpacks a text she brought and did not write. Here her own document is the OBJECT, unfinished on purpose and editable while the conversation runs. It could not be the critique surface with the slots swapped: that one refuses, by regex, any question pairing *your project* with *justify, defend, prove*, which is right there and would refuse this surface's whole purpose. They share their FORM checks and nothing else.

**It never needs to know the domain.** A specification's gaps are gaps in language, not errors in engineering — *what decides a bounce* is askable without knowing physics. So there is no retrieval and no corpus on this path: a domain passage would arrive as material the stone knows and the student does not, which is the position from which it starts telling. The same six joints served a bouncing ball, a doorway counter and a lending shelf.

🔴 **What it refuses is what a competent reviewer would say, and all of it is true.** *You have not said what happens at the edges* is accurate and is an answer. Refused: naming an absence, instructing, grading the specification, and *your <thing she never wrote>* — the last needing its own check, because the shared invention guard fires on a deictic and *your gravity* is not one. Added here rather than to the shared function, which two live surfaces depend on.

**Measured against the real endpoint before shipping**, which this repository requires of a planner and has recorded as owed since the prep arc: `scripts/spec-conversation-probe.mjs`, ten rounds over three unlike specifications, run twice after the fixes. Six of six joints every run, longest run on one joint 1, and **zero questions naming an absence or instructing across sixty delivered questions**. Breaches 0–2 per run, all frame repeats that were surfaced — the range the enquiry surface already reports.

⚠️ **The probe found three things no unit test could, and one of them was in the product.** The rotation stalled after the sixth question — the fallback returned the first joint ever asked, so a run went state · fixed · enough · change · decision · edges · then state · state · state · state, with all seventeen unit tests green, because each proves one call and none ran a conversation long enough. Fixed to least-recently-asked and pinned by an eighteen-turn test. The other two were in the harness: a play-acted student that returned empty nine times in ten and was silently replaced by the probe's own fallback, and an invention count of 20 that was mostly ordinary English and is now reported under its true name.

⚠️ **Register fixes, all from reading transcripts rather than columns.** Every question wrapped her words in quote marks, several tearing out fragments that broke the grammar; four opened *By what / By which*; and the questions presupposed mechanisms she had never written — *how does the box determine the duration of the delay* invents a delay and tells her the remaining problem is tuning it. After: quote marks 30/30 → 0/30, those openers 4 → 0, and the presupposition instruction carries the worked example. The opener ban looks back four questions here rather than two.

⚠️ **One thing reduced rather than solved, and stated as such.** Rotating the joint does not move the subject: a run visited all six joints while seven of ten questions asked about the same noun. Naming the circled words in the prompt took that to four of ten, and the overlap barely moved. On a three-sentence specification there are few nouns to move to, and pushing harder would buy variety by asking about nothing.

## [0.24.1] — 2026-09-02

**The saved PDF is refused by name at the resume input, and the two download links say which is which.**

The transcript saves as `.md` or `.pdf` and only the markdown can be brought back: `buildTranscriptMd` writes front matter and `**Q.**`, `downloadTranscriptPdf` writes neither, both deliberately, because the PDF is for reading and handing on. Until now the resume input's `accept` excluded PDFs, so a student who had saved one opened the picker, found her own file greyed out, and was told nothing at all. `accept` now includes `.pdf` and the handler refuses it **before** `readAsText`, naming the `.md` she should pick instead. Refusing after the read would have handed postscript to `parseTranscriptMd`, whose honest answer — *that does not look like a zetizeti transcript* — is true, useless, and wrong about the cause.

⚠️ **Found by measurement rather than by a complaint, which is the unusual part.** All ninety-five prep transcripts submitted to a course app were read on 2 September 2026: **six were the text inside one of these PDFs, pasted in as though it were the transcript**, and six of those belong to one group scaffold, so it is one wrong method spreading by copying. Nothing on either side had ever said which file to keep. Full account in `docs/ops/prep-arc-transcript-measurement-20260902.md`.

**The strip now says it on the page**: `.md — to carry on · .pdf — to read, cannot be resumed`. Two identical-looking links were asking a student to choose, unknowingly, whether her conversation could ever be resumed.

🔴 **It was written as tooltips first and that was wrong** (Prayas, the same evening: *"the download link should say that the pdf cannot be resumed"*). A `title` needs a hover, so on every phone and tablet it said nothing at all — to exactly the students most likely to take the wrong file. **A caveat that appears only to somebody with a mouse is not a caveat.** The titles are kept as the longer sentence; the visible words are what the rule requires, and the test now fails on the tooltip-only version as well as on the original, proved against private copies of both.

`app/verification/transcript-pdf-refusal.test.mjs` pins all four halves and **fails four of five on the pre-fix client**, which is kept privately. Its fifth assertion is a tripwire rather than a check on this release: if the PDF ever starts writing front matter it becomes resumable and this refusal is wrong, so the test fails and the decision gets made rather than inherited.

🔴 **The ordering assertion failed on correct code first, and that is worth keeping.** The comment explaining the guard uses the word `readAsText` and sits above the guard, so the test read prose about the code as the code. A source-reading test cannot tell the two apart; comments come out before any order is checked.

## [0.24.0] — 2026-08-30

**A one-sitting prep now goes as deep as the sheet affords.** It was six questions — two per line, and stations advanced early once your own words had touched their region, which somebody fluent in the material satisfies on the first question every time. Fluency and exhaustion are indistinguishable to that measure, so a well-written sheet answered well collapsed the whole arc.

**Depth is read off each line's own region rather than picked.** Roughly one question per two passages, floored at four so a thin line still gets a real go and capped at twenty-four so a fat one cannot run away. On a 158-passage sheet whose glossary region holds 42 passages and whose worth-and-hype region holds 6, that is 68 questions rather than 6. **The useful consequence is that a thorough prep is not a setting to be turned up — it is what a thorough sheet affords**, so somebody who wants a longer sitting writes more sheet.

**Three-sitting walks are untouched.** Two questions a station, advancing early, exactly as before.

## [0.23.0] — 2026-08-30

**The sheet's name decides whether it is walked in one sitting or three, and nobody is asked.** A prep sheet whose filename contains *mentor* runs straight through; every other sheet is walked in three parts. The parts exist to hold the gaps and the gaps exist to hold the things to go and do — somebody preparing themselves at one desk takes no gaps, and the boundary turns would be a quarter of the sitting with neither able to say anything true.

**The line that ends the prep no longer says anything about you.** It read *prepared — the enquiry is yours from here*, which tells the learner they now **are** prepared: a characterisation of the person, which this tool's invariants keep out, delivered at the moment they are least placed to disagree with it. It now names what actually finished, which is the sheet.

**The one-or-three control added an hour earlier is gone.** The doorway's whole job is one uncluttered decision, and it was asking somebody to choose a shape before they had read a word of the arc.

## [0.22.1] — 2026-08-30

**A prep now offers the save from its first question.** The download chip was revealed only at a part boundary, so it was missing for the whole of part one — and once a sheet could be walked in one sitting, with no boundaries at all, it never appeared. In a tool that holds nothing the download *is* the state, so closing the tab lost the entire conversation with no control on screen having visibly failed.

## [0.22.0] — 2026-08-30

**A prep sheet can now be walked in one sitting instead of three.** Once a sheet is attached the doorway offers the choice, and one sitting is a different shape rather than a hurried version of the same one: the six lines of questioning run straight through with no part boundaries at all, and the strip stops reporting which part you are in, because *part 1 of 1* is a progress figure with the progress taken out.

**Why the boundaries were costing something.** The parts exist to hold the gaps, and the gaps exist to hold the tasks. At one desk with no tasks document, the two closing and two resuming turns are a quarter of the sitting, and neither can say anything true — one asks what you will go and do, the other what happened while you were away.

**Three remains the default,** and an unrecognised value falls back to it rather than to an unspecified shape. A course built around three separate submissions should keep three; nothing about the existing arc has changed for anybody who does not choose otherwise.

## [0.21.2] — 2026-08-30

**The line at the end of a part no longer tells you to do a task, or to leave.** It read *save your transcript, do the task, and bring the file back to carry on* — three claims the page cannot make. It does not know whether a task was set, because the closing question is what carries one; and it does not know whether you are stopping. Somebody walking the whole arc in one sitting, with no tasks document attached, was told to go and do a task that did not exist and to leave a conversation he was in the middle of. The boundary is still marked and the save is still offered; the choice is left where it belongs.

## [0.21.1] — 2026-08-30

**The doorway no longer offers a separate slot for a tasks file.** Tasks travel inside the prep sheet, so a second upload asking for them again read as a step you had missed rather than as an option. The mechanism is untouched: a sheet carrying its own things-to-try behaves exactly as before, and the closing turn still points at them. Only the door is gone.

## [0.21.0] — 2026-08-30

**A prep sheet now begins the prep, and there is nothing to type.** Attach a sheet on the enquiry screen and press begin: the walk starts at its first question. Naming an edge first was asking for the one thing the prep exists to give you — a learner who can already state their edge in a field does not need preparing in it. The box stays there and stays optional; anything typed in it is kept as the edge for after the prep ends rather than discarded.

**The fix underneath it: the prep arc could not be reached from the enquiry screen at all.** Starting a fresh enquiry clears any attached sheet, which is correct and deliberate — a sheet surviving into the *next* enquiry would prepare you in the wrong field with nothing to indicate it. But the same clearing ran at the start of the enquiry the sheet had just been attached for. So attaching a sheet and pressing begin discarded it before the first question, the conversation opened as an ordinary enquiry and asked about an edge, and no error appeared anywhere. Six lines of questioning, three parts and a full concept document, all correct, all behind a closed door for two days.

**The doorway now says what it will do, in both directions.** Once a sheet is attached the button reads *begin the prep*; leaving the screen puts it back. A surface that goes on describing an attachment which no longer exists is a surface disagreeing with its own state.

*Also in this release:* `verification/prep-doorway.test.mjs`, which reads the client source for whether the door is open — there is no other consumer test for a browser path here, and this repo has now shipped the same shape three times: a mechanism written, measured and unit-tested while unreachable from the route that would call it. It was proved by running it against the pre-fix copy, where five of five fail. The 0.20.0 heading above also loses a parenthetical saying it was awaiting a go-ahead; it was tagged, deployed and published on the day it was written.

## [0.20.0] — 2026-08-28

**Enquiry mode takes a prep sheet, and walks you into an area you do not work in yet.** Attach a glossary or briefing when you begin an enquiry and the conversation opens differently: instead of asking about the edge you named, the stone walks six lines of questioning through the document you brought — what the field calls things, where it came from, what you need before you can start, what is hard here, what is already to hand, and what the field says about itself. Then it stops, and the enquiry is yours again, in an area you now have words for.

**It preps by asking and never by teaching**, which is the constraint the whole feature is shaped by and the one a later reading will be tempted to relax. You brought the document; the document does the telling. `noDefine` withholds a question that glosses a term in the tool's own voice, while a quote from your own sheet passes — you have it open, and quoting a text the learner brought is the criticism surface's method rather than an assertion.

**Three parts, meant for three sittings, with no state stored anywhere.** Two lines of questioning a part. Each part ends by putting the task for the gap in front of you and asking how you will meet it; each later part opens by asking what actually happened. Nothing is kept between sittings: you save your transcript and bring it back, which is the machinery built on 30 July for continuing an ended conversation, and the walk resumes because the transcript is what says how far it got. There is no account, no saved plan and no resume code, and the ephemeral pivot needs no new argument defending it.

**The tasks are pre-set by a document and the stone never writes one.** Whoever prepared the material decides what is worth going away and doing; the stone reads the task out as it stands and asks one question about how this particular person will meet it. Where no tasks document is attached, the closing turn asks the learner to name something small themselves.

**Asking another model is worked around by the questions rather than by a detector.** Students will paste prep questions into another window, and reading their replies for signs of it would be a judgement about the learner that invariant #7 keeps out of this system — built, besides, from a phrase list that could only find students who write like the one it was written from. So every question asks for something that exists nowhere but in the person answering: what they took a word to mean before today, what they can already do, what is on their desk this week, what actually happened when they did the task. A question with no *you* in it is withheld before it is read.

**The worth-and-hype line never says what is hype.** Its lexicon finds promotional language in the document — a sentence in which the field makes a large claim about itself — and the stone points at it and asks what the learner makes of it. `noHypeVerdict` withholds a question that has already decided. The acquittal is per word, after the first version acquitted a whole pattern if the learner had used any of its words, so one use of "hype" licensed the stone to call something "just marketing".

**Two faults were found by running things rather than reading them.** The worth-hype aim originally asked for *"what would you need to see"*, which trips a forbidden pattern guarding the never-answer invariant since the beginning — every turn of that station would have been repaired. The fix went into the aim, never into the gate. And `hidden-guard.test.mjs` caught the new tasks chip carrying `hidden` on a class that sets `display`, which is the v0.14.2 studio-strip fault exactly; that test exists because nothing else detects it.

**Prep turns are counted apart from enquiry turns.** Sixteen prep turns in front of an enquiry would make every prepped conversation look deep in the survival curve, and every comparison against a day before this release wrong, with nothing failing and nobody looking.

⚠️ **The arc is unmeasured.** The criticism plan was measured against its clock and came back null on question quality; `readArc` was measured null before it. This one has been measured against nothing, and no probe has been run against the real endpoint. What is claimed for it is coverage and an ending — the two things the criticism plan's null did not touch either.

New: `app/lib/prep.mjs`, `POST /api/prep/readiness`, `docs/concept/prep-file.md` (the file format, and the brief for an assistant asked to write a sheet), `verification/prep-arc.test.mjs` (20 assertions). Suite: 388.

## [0.19.1] — 2026-08-26

**A student's turn died mid-question and the tool could not have known.** She was signed in and mid-conversation on the enquiry surface when the stone came back `connection lost — TypeError: Failed to fetch`, with no partial text. That string comes from one place: the catch around the whole SSE read in `public/index.html`. It fires when the transport itself fails, never when the server answers — any HTTP response, including a proxy's own error page, would have taken the other branch and read *the model didn't return a question — try again*. So the connection broke rather than replied.

**The gap it exposed is the cost of invariant #3, and nothing had ever paid it.** The guard buffers the question — generate, validate, repair up to twice, deliver whole — because a question cannot be withheld after it has been read. That creates an interval in which the response is open and nothing at all travels down it: after `curtain` and `signals`, before the single `token`. zetizeti.com sits behind Cloudflare, a proxy cuts a stream that has gone quiet, and the browser then throws from `reader.read()` with nothing yet painted. There was no heartbeat, no keepalive, no timer anywhere in `server.mjs`.

**Every SSE stream now carries a keepalive, and opening a stream is what starts it.** `lib/heartbeat.mjs` writes an SSE comment frame every fifteen seconds while the response is open, and stops itself on `close` and `finish` so none of the handler's nine early returns can leak a timer. `/api/chat` had been setting the three SSE headers inline, a few hundred lines from the `sseHeaders` every criticism route used — so a stream-wide fix would have reached two surfaces of three, one copy away from the guard-parity fault this project has already paid for twice. There is now one opener, it starts the heartbeat inside itself, and a test fails if any route sets `text/event-stream` by hand again.

**Every call to the credit engine is bounded.** Neither the key resolve nor the roster fetch carried an abort signal, so a hung engine was held for undici's five-minute default with the student's stream open and silent throughout. Eight seconds now, against the ~110ms the engine answers in when it is well. The timeout lands on a path already handled: an abort returns `ENGINE_UNREACHABLE`, which falls through to any other wallet the student is listed for. A slow engine reads as a payment failure, which is what it is.

**What was not established, and is recorded rather than smoothed over.** The server did not restart under her — `startedAt` spans the incident continuously — and the engine is healthy. But her own network would produce a byte-identical failure, and there are no logs to separate the two, by rule and rightly. This closes the mechanism the project owns. It does not diagnose that instance.

**A turn that dies here is invisible to the one instrument built to see people leave.** `turn_depth` is written on delivered turns only, so a dead turn writes no row and the survival curve records a shorter conversation — indistinguishable from a student who had had enough. That, rather than the incident, is why this was worth closing rather than watching.

**What it costs.** A turn that is genuinely stuck will now keep a student waiting instead of failing in front of her. A wait is legible and recoverable; a dead socket mid-question is neither.

Proved live on the auth-less local build against the real model, not from a green suite: the raw stream reads `curtain`, `signals`, three keepalive frames, `token`. Both guards proved by removing the fix and watching them fail. 368 tests.

## [0.19.0] — 2026-08-26

**Two lists held the same roster and nothing kept them in step.** zetizeti carried the AI Club membership in `ZETIZETI_AICLUB_ALLOWLIST` while the credit engine held the same roster in its own table. On 26 August they had drifted: a student seeded on the engine on 15 August was absent from the env list eleven days later. She held a funded OpenRouter key, resolved perfectly at `/resolve`, and could not sign in at all — no error on either side, and she would have discovered it in front of a classroom.

**The fix is that there is no longer a second list.** The engine grew `POST /cohort/members`, and zetizeti now fetches the roster on boot and every five minutes. While that snapshot is present the env var is never read. A drift alarm was the obvious alternative and was rejected: a guard that only reports enforces nothing, and the two copies would have gone on disagreeing while something dutifully mentioned it.

**Depending on the engine costs no availability, which is what makes this safe rather than merely tidy.** If the engine is unreachable an AI Club student cannot generate anyway — the key resolve fails and the turn is refused. Gating membership on the same service surrenders nothing that was not already lost. The env list survives only for a cold start during an outage, and `/api/config` reports `aiClub.source` as `engine` or `env` so a fall back to the stale copy is visible rather than silent.

**A failed refresh changes nothing.** `fetchAiClubRoster` returns `null` on every failure path, and `null` is not an empty cohort. The tempting `setAiClubRoster(result || [])` would empty the roster on one network blip and lock out the whole class — a worse failure than the one being fixed. There is a test for it.

**And a test that fails when the version drifts.** `package-lock.json` had read 0.14.3 while `package.json` read 0.17.0 — three releases behind, in a file that publishes publicly, unnoticed because the running version comes from `git describe` and nothing reads the lockfile's field at all. A value nobody reads is a value nobody checks. `verification/version-consistency.test.mjs` is the thing that now reads it.

**498 macOS AppleDouble files had accumulated in the tree**, including inside `app/scripts/`, which the publish script ships wholesale. The publish guard was already refusing them, which is the guard working. They are deleted and gitignored.

## [0.18.0] — 2026-08-26

**Being on two lists refused you, and the refusal was silent.** Precedence between the cohort tiers was written as a preference order and behaved as an exclusive assignment. An email on both the AI Club allowlist and the personal allowlist resolved to the AI Club tier, asked the credit engine for that student's own key, was told there was none, and stopped there — never reaching the operator key it had been put on the personal list to use. Nothing errored, nothing logged, and the person simply could not generate. It was Prayas's own Anant account, among others.

`tiersForUser()` in `lib/cohorts.mjs` now returns every tier an email qualifies for, in preference order, and both key-resolution paths — `/api/chat` and the criticism endpoints — walk it and take the first tier that can actually produce a key. `tierForUser()` is unchanged and still returns the head, so the status endpoints and everything else behave exactly as before.

**Only a missing key falls through, and the distinction is the whole safety of it.** Fall-through answers *this tier cannot pay for you*. It must never answer *this tier said no about you* — so a revoked student stays refused rather than escaping to another wallet, and a ₹ ceiling that has been reached is still a ceiling.

**A keyless student was being told she was not registered.** The credit engine distinguishes `NO_KEY` — on the roster, no OpenRouter key yet — from `NOT_REGISTERED`, which means the roster has never heard of the email. zetizeti's client read neither code, fell through to the bare 404, and reported both as `NOT_REGISTERED`. An enrolled student who had simply not made a key yet was told she was not registered for her own course. The code is now mapped and has its own message, which says what to actually do about it.

**A maintenance door, on the operator's instruction.** `POST /maint/session` mints an admin session directly from the bearer token in `ZETIZETI_MAINT_TOKEN` — no Google round-trip, no membership of `ZETIZETI_ADMIN_EMAILS`, and, unlike the guest door, no refusal in production, because reaching the deployed app is the entire point of it. Every other gate is off on that path by instruction, which leaves the token carrying the whole weight, so it is built to: a minimum length enforced rather than advised (under 32 characters disables the door instead of guarding it weakly), a timing-safe comparison over a fixed-length digest, a 404 rather than a 403 when unconfigured so the route never admits it exists, and a two-hour session rather than the thirty days a person gets.

**What the door deliberately cannot do.** It cannot spend. The maintenance identity is on no cohort allowlist, so the classifier resolves it to `NONE` and every generation path refuses it — admin surfaces are readable, no wallet is reachable. That is not a promise in prose: `test/fallthrough-and-maint.test.mjs` asserts it against the live classifier, and would fail the day somebody put that address on a list.

Seventeen new tests, and eleven of them are refusals — a wrong token, a missing header, a truncated token, an empty string — because a guard nobody has watched refuse has not been shown to work.

## [0.17.0] — 2026-08-17

**A student repeated herself twice and left, and nothing was watching for that.** A real AI Club enquiry
session (private record in `docs/ops/`): nineteen questions, eighteen answered, two of the replies word-for-word
identical to the reply before them, and the nineteenth left alone. The last seven questions sat inside one
small detail of her idea while four things she had named in her own opening were never asked about. She did
not complain — she said afterwards that it was better than before.

That last fact is the finding. **Every detector this engine had required the learner to declare the problem**
— refusal, correction, redirect all read a sentence like *"you asked that twice"* — because each was built
from a transcript where a student said exactly that. A fluent, agreeable learner does not, and the whole
family was blind to her.

### Added

- **The two grades of succession** (`lib/arc.mjs`, `server.mjs`). `newMaterial` has been computed on every
  turn since v0.11.0 and its zero state did nothing: a prompt block was added when it was non-empty and
  silently omitted when it was empty. Now **stalled** (no content word is new) and **repeated** (the reply
  *is* the previous reply) are read, with exactly one consumer each.
- **`isRepeatOf` / `readRepeat`** — normalised equality, plus an identical token set for a reordered
  restatement. Deliberately *not* a similarity measure: few new words and the same words are different
  facts, and conflating them would rotate away from a terse learner constantly.
- **`verification/succession-repeat.test.mjs`** (synthetic, published) and
  **`test/succession-real.test.mjs`** (the real session, publish-excluded). Both exist because a probe that
  silently substitutes invented material for a real one measures something else under the same name.

### Changed

- **A verbatim repeat retires the dwell anchor immediately**, without waiting out `ANCHOR_MAX`. Pressing a
  live thread one turn too long still beats abandoning it — that decision is untouched — but a learner who
  has stopped producing sentences is not persisting.
- **The goal tether is promoted from a fallback to a preference.** It has existed since v0.11.0 behind
  *nothing left to anchor on*, so it was unreachable while anything was live; in that session something
  always was, and it never ran. On a repeat the tool now prefers an untouched thing the learner named over
  the next-hottest word in the rut.
- **The precision gate reads more than volume.** It granted pointed asks on word count alone, so a reply
  repeated verbatim — thirty words, no refusal — held it fully open, licensing demands for particulars at
  the moment she had none left. Her exhaustion presented to the gate as capacity.
- **The interpretive preamble is refused on the tell, not counted in a ratio** (`PREAMBLE_TELLS`,
  `lib/dialogue.mjs`). The `ownWords` rule compares how many of the clause's words are the learner's, so an
  interpretation *built out of her own nouns* passed it — one clause by a single word. Both clauses she
  received asserted a transformation she never described. A tell she used herself is hers and still passes.
- **One `topicLabel` for both transcript surfaces** (`public/index.html`). The enquiry title's truncation
  guard sat on the fallback branch only, so a set goal came back whole: her hundred-word opening became the
  18pt title and printed again as the first body block, and the filename cut mid-word. The critique surface
  had solved this in v0.13.0, sentence-aware and tested, and the knowledge did not travel — the same shape
  as the `hidden` guard written correctly four times and missed once. The critique behaviour is the one kept.

### Added — the instrument that should have existed first

- **`scripts/enquiry-conversation-probe.mjs`** — a whole enquiry, ten rounds, against the REAL `/api/chat`.
  The enquiry surface has never had one. It reads the CONVERSATION rather than the turn: distinct anchors,
  weak anchors, goal coverage, the longest rut and the word it is on, student repeats, tells, breaches.
  Two personas, and the second is the point: **`agreeable` never complains** and restates when she has
  nothing new. `flow-probe.mjs`'s student is instructed to say "you already asked me that", so that harness
  could only ever find faults that make a student complain — the same assumption `isDecline`,
  `isCorrection` and `isRedirect` are built on, and the exact reason a real session was invisible.
- **`--force-repeat-at=N`.** A unit test on `readDwell` proves the function answers a repeat and proves
  nothing about whether the route ever hands it one. That wiring is the link this project has twice found
  broken with every test green. Forcing a repeat through the live endpoint is the only proof, and it moved
  the anchor off a spent word onto an untouched thing in the learner's own goal.

### Fixed — found by that probe, on its first run

- **`NONMATERIAL` had inflection gaps and no contractions.** `make` was on the list and `makes` was not.
  It carried `dont`, `arent`, `isnt` — the apostrophe-*less* spellings — while `content()` keeps the
  apostrophe, so every contraction a student actually types walked past a list built to stop it. Across
  three ten-round runs the anchor was `like`, `probably`, `makes` or `aren't` on half the turns: a session
  anchored on a hedge, which is precisely the drift this list exists to prevent, and nothing has ever
  asserted what an anchor IS across a conversation.
  Measured against all four real fixtures: the hedges and inflections change **5 of 87 turns** and every one
  moves from a light verb to the learner's own material (`getting`→`space`, `making`→`app`); the
  contractions change **0 of 87**. Weak anchors in a ten-round run went from six to three.
  ⚠️ `see`, `look`, `feel`, `need` and `use` were measured and deliberately **left out** — in a design
  tutorial they can be the material itself. The probe still reports them, so the judgement stays visible
  rather than being silently encoded. Two of the three weak anchors remaining in the last run are these.

### Fixed — the two surfaces had disjoint guard sets

**`validateOutput` passed `avoid`, `banOpeners`, `noBinary`, `noClosed`, `ownWords` and `mustHold`.
`validateCriticismOutput` took `{ focus, brief, artefactTerms }` and nothing else.** So the opener rotation
enforced on enquiry since 29 July had never reached the criticism surface, and neither had the frame-repeat
gate, the closed-question refusal or the length cap. A ten-round critique opened **"When you say…" on nine
of ten questions** — the identical failure the enquiry ban was built against — and built three of ten on
*"what is the difference between A and B"*, a two-box menu the widened `BINARY_DEMAND` did not recognise.

This is the second instance of the defect fixed on 16 August, when `BINARY_DEMAND` turned out to be
unreachable from that same function. One parameter list away from the first, one day later.

- **Six form checks now have one implementation** (`sharedFormChecks`) that both validators call: length,
  the menu, the closed opener, the opener ban, the frame-repeat gate, the interpretive tell.
- **`BINARY_DEMAND` widened to the comparison form** — *"the difference between A and B"* is the same two
  boxes stated as a comparison, and the student's replies to all three were the shortest in that run.
- **Both routes now SEND every shared guard.** The criticism route builds `banOpeners` from its own last two
  questions and an `ownWords` licence of the student's words *union the artefact's* — the union is the point,
  since this surface legitimately says the text back.
- **`maxWords` fired for the first time on either surface.** It was written 28 July as "brevity as a
  condition of delivery" and neither route ever passed it. 34 on enquiry (measured mean 18.3, longest 32
  across fifty probe questions), 45 on criticism, which quotes the text inside the question.
- **`verification/guard-parity.test.mjs`** — seven shapes both validators must refuse, plus a route-level
  assertion that both call sites actually pass every shared option. A validator that accepts an option
  nobody sends is inert, which is precisely how this shipped twice.

**Measured after:** the criticism surface went from nine identical openers to **ten distinct** ones, three
comparisons to zero, and five of six stations to six of six. Enquiry: zero weak anchors, one delivered
breach. ⚠️ Three criticism questions still ship flagged on the frame gate — the model swapped one tic for
another and the gate caught that too, but `generateGuarded` repairs only once, so a persistent tic is
delivered visible rather than fixed. That is the design working as written, and it is worth revisiting.
⚠️ The interpretive *invention* is still prompt-only and still fires: one enquiry question invented the word
"artisanal" and asserted a shift the student never described. `PREAMBLE_TELLS` catches the clause before the
question; it does not catch a noun invented inside it.

### Fixed — invention, and a repair that could not reach what was wrong

- **The invent-no-premise rule is a guard now, not an instruction.** It has been in the system prompt since
  v0.11.2 — addressed to the model that is doing the inventing, which is the same shape as a guard that
  only reports. A probe asked *"…the specific moment when the rider realises the repair has shifted from a
  fast service to an artisanal one?"* about a student who had described no shift and never said
  "artisanal". Every existing rule passed it: not a menu, not closed, not too long, preamble clean, content
  words mostly the learner's. **Its precision is what made it dangerous.** Two narrow constructions, both
  in `sharedFormChecks` so both surfaces get them: the *pinpoint of an undescribed change* (a
  moment/point/threshold question naming a transformation the learner never named — either half alone is
  fine), and the *deictic invention* ("this pharmacy of components", where `this`/`that` presupposes a
  thing nobody named). `the` is deliberately not a trigger; English needs it constantly.
- **The second correction escalates.** `generateGuarded` repaired once and handed back the same words, so a
  model fighting its own tic simply produced it again — three questions shipped flagged after the opener
  ban, because it had dropped "When you say…" and invented a replacement construction immediately. Attempts
  raised 2 → 3 (two corrections), and the second one constrains **shape** rather than subject: one clause,
  no second question joined with "and", a different opening word. Both surfaces get the same budget — the
  retry policy is not a per-surface difference, and making it one would be a new asymmetry of exactly the
  kind `guard-parity.test.mjs` exists to prevent. A clean turn still costs one generation.
- **`NONMATERIAL` gained the modals** — `would`, `could`, `should`, `might`, `must`, `shall`. A student
  describing a design speaks almost entirely in them, so they recur constantly and are the emptiest words
  in a reply; a probe anchored two of ten turns on `would` and `could`. Zero of 87 fixture turns change.
  `will`, `can` and `may` stay out: each is also an ordinary noun.

**Measured, same document and probe, before → after:** criticism breaches **5 → 0**, declines 4 → 2,
questions 30.7 → 23.0 words, nine identical openers → nine distinct. Enquiry weak anchors **5 → 1**, longest
rut **10 → 4**. ⚠️ The deictic rule misfired twice on its own first live run and was narrowed both times —
it refused "that accountability" where the text said "accountable", and read the verb in "this word
deciding" as an invented thing. Both are regression-tested. ⚠️ Enquiry's remaining breaches are `mustHold`
association misfires, the known 15–20% rate, untouched by any of this. ⚠️ One anchor still landed on
"there", which is not in `NONMATERIAL`. Reported by the probe rather than patched: extending a hand-written
list one word per run is the failure mode, and the reading now makes the gaps visible.

### Fixed — the join demanded hedges, and the probes measured a server nobody was running

- **`mustHold` required the model to say a hedge back.** `assoc.mjs` filters `NONMATERIAL` in four places —
  its own comment says a hedge may never become a carried word — and the route then built the guard's
  demand from unfiltered content words. Two of ten probe questions were refused for failing to *"reuse one
  word from each"* when the words on offer were `maybe/paper/receipt` and `good/point/hadn't`. The module
  had the discipline; the route threw it away at the last step, which is this release's recurring shape.
  `flow-probe.mjs` mirrors the route and was aligned in the same commit, since a mirror that drifts measures
  a build nobody runs. ⚠️ This is not the whole of the known 15–20% join misfire rate — only the part the
  guard was manufacturing itself.
- 🔴 **`/api/version` now reports `startedAt`, and both probes refuse a stale server.** A ten-round run was
  reported against a server that had crashed on a port collision, leaving an OLDER process still bound and
  still answering: the numbers described a build that no longer existed, and two already-fixed faults were
  written up as still failing. The build string cannot reveal this — same commit, older code in memory — so
  the probes now compare the server's start time against the newest mtime under `lib/` and `server.mjs` and
  abort. **This is the deploy rule arriving locally: a green log is not evidence that anything shipped.**

### Narrowed — five times, each after it refused a question that was fine

The deictic half of the invention guard was wrong in five distinct ways, and every one of them refused a
GOOD question rather than letting a bad one through. Kept as a list because the pattern is the lesson: a
rule about language written by reading it is a rule that has not met language yet.

1. `the` as a trigger — ate a warmth clause made entirely of the learner's own words.
2. A lazy middle group — skipped the head noun and flagged an adverb three tokens later ("hold **instead**").
3. A preposition read as the head noun ("That guess **about** the rider's budget").
4. Order — with `theirs` tested first, the learner's own noun let the scan walk through to the verb after it.
5. `that` as a trigger — a relative pronoun far more often than a determiner ("the information **that
   tells** them"), and questions are where that use clusters. Dropped, accepting that "that X" inventions
   are no longer caught.

⚠️ `gap` came out of the widened menu rule for the same reason: *"the gap between what is promised and what
is delivered"* asks about a gap rather than handing over two boxes, and a gap is ordinary vocabulary in the
register this surface works in.

### Fixed — criticism breaches to zero, without loosening a single gate

Three changes, in the order the runs forced them.

- 🔴 **The composing layer was never told what the guard would refuse.** The opener ban reached this
  surface earlier in the day and was enforced with the prompt silent, so the model was refused for opening
  with a word it had no way to know was spent. The enquiry prompt has carried `openerBlock` since 29 July.
  This is the 16 August lesson arriving as **silence rather than contradiction**, and it has the same
  effect: a rule the composing layer has not been given is a repair loop, not a guard. The criticism prompt
  now carries the banned openers and the shapes already used — *named*, because "do not repeat a frame" is
  unactionable and "you have already asked in these shapes" is. **One list feeds both the prompt and the
  guard**, so they cannot disagree.
- 🔴 **One question per turn, enforced.** Every question that survived the opener ban and still shipped had
  the same shape: a first question, then *", and what would it take to…"*. Rotating the opener changed the
  first clause and left the second — **the frame was never the opening, it was the join.** Both modes'
  repair instructions have always demanded ONE question; neither was ever code. Now `noCompound` refuses a
  second interrogative joined with "and", and a second question mark, on both surfaces. Quoted spans are
  exempt: the text under question may itself contain a question.
- **The repair budget is 4 generations (three corrections)**, raised across the day as the guards arrived.
  Each extra generation is spent only on a turn that has breached every time before it, so the cost lands
  exactly where the breaches are and is near zero on a surface that rarely breaches.
  🔴 **The budget is the right lever and the gates are not.** Reaching zero by loosening the frame gate or
  the opener ban would buy the number by giving up the thing being measured.

**Verified, fresh server, ten rounds each: criticism 0, 0, 0 breaches across three runs.** Enquiry 0–1,
and both remaining kinds are the guard working — a closed "can …?" refused, and an association join whose
two sides could not both be held. ⚠️ Station coverage varies 3–5 of 6 run to run and is not improved by
this; the plan's own measurement stands.

### Notes

- **Measured before it was written:** across 87 replies of real transcripts — both students the two-student
  rule names — there are **zero** consecutive verbatim repeats. The repeat path therefore fires nowhere in
  any session anybody has, which is the two-student rule discharged by construction rather than by argument.
  The stalled reading fires twice in the same 87, which is why it gets the weaker response.
- **Not wired into `validateCriticismOutput`, deliberately.** There the preamble points at a text rather
  than at a person's words, there is no `ownWords` to acquit a verb against, and verdict-drift is already
  that surface's own guard. Recorded in the source so it reads as a decision and not as the 16 August
  oversight repeating.
- **Unmeasured against the clock.** Every claim above is about what the tool now *sees*; none is a claim
  that it asks better questions. `readArc` and the reading plan were both measured null on exactly that.
  306 assertions pass.
- ⚠️ **The four probe runs are four different conversations, not an A/B.** Distinct anchors 4→8 and mean
  overlap with the previous question 2.78→0.89 point the right way and are not a controlled comparison;
  only the weak-anchor count is directly attributable, because those words are now unable to anchor at all.

## [0.16.2] — 2026-08-16

### The corpus figure comes off the student-facing surfaces, and is corrected where it stays

Shipped in 0.16.1, off again within the hour. Prayas: *"201 of the 274 entries in its corpus have not been read by a person. -- dont say this. students will not use it then."* Two faults, and the second is the more serious.

**It would have cost the tool the students the admission was written for.** A prospective user reading that line hears *nothing here has been checked* and closes the tab. An admission made to be honest with students must not be the reason those students never arrive — a tool nobody opens has not been honest with anybody. The qualitative admission stays on every surface. The one figure that only frightens now sits in the README alone, where a reader has come looking for that resolution. ⚠️ That is a real limit on *all public surfaces* and not a loophole to widen later.

🔴 **And the sentence was wrong.** *Have not been read by a person* implies the entries are unvetted. They are not: **every citation is verified before an entry ships — invariant #0, an absolute gate — and what is pending is the sign-off on the FRAMING**, which the curtain already states per entry in the learner's own view. The README now says that with the distinction intact. **A self-critical sentence gets the least scrutiny of anything on a page, because nobody suspects it of flattering.** Overstating a fault is not the safe direction to be wrong in; it is still a false statement about the tool, and this one would have been paid for in users.

`verification/admission-figures.test.mjs` no longer requires a figure on every surface. It now checks that wherever a figure appears it is true, and that at least one surface still carries one — an admission with nothing checkable left in it has become the performance it was written against. Re-proved by planting a wrong figure.

## [0.16.1] — 2026-08-16

### Every public surface says what the tool does not yet do

Prayas, 16 August 2026: *"not good enough yet - admit on all public surfaces that we do not do what we claim to do yet."* The landing page, the about page and the README each now carry it, and no public surface may claim more than the tool has earned. It is a standing rule. It comes down when the 1.0 bar is cleared, and it comes down because he says so.

**What it says, on all three:** it works for students who stay patient with it and loses the others — which is the versioning ladder's own definition of the 1.0 bar, unmet. Then the specifics. 201 of the 274 corpus entries have not been read by a person, and the curtain already says which on each entry. The method core is one note where it should be many. The reading plan measured null on question quality against the clock it replaced. And the criticism surface asked two-box menu questions until v0.16.0.

🔴 **No counts of use, here or anywhere.** What prompted this was a number, and the number stays in the private record. A usage figure on a public page becomes a benchmark, which is the precise thing the not-knowing position exists to prevent. The qualitative claim is the stronger one in any case: *it loses the students who are not patient with it* cannot be argued down by a better quarter.

🔴 **The failure mode the copy was written against is PERFORMED HUMILITY.** An admission made to look trustworthy converts a confession into a credibility play, and a reader sharp enough to value it is sharp enough to smell it. The cold-read on the first draft found the fault in three of four paragraph endings, all of them telling the reader how to feel rather than handing over a fact, and the clearest case was a sentence declaring the section was not humility furniture — a denial of the performance being the performance. Four such sentences were cut. The test applied to every remaining one: does it give the reader something checkable they could use *against* the tool? Both closing paragraphs that drew the moral were removed on the same principle. State the fault; do not draw the lesson from it in the same breath.

**`verification/admission-figures.test.mjs` makes it self-enforcing.** Two things needed holding and neither holds itself. The admission has to still be there — a later session reading self-deprecating copy will tidy it away in good faith, because nothing on a page says it is deliberate. And `201 of 274` is a figure written into prose, generated once and then static, which nothing rebuilds and no test would catch drifting. So the count is read from `corpus/domain/` and compared against what each surface claims: sign one entry off and the suite fails until the copy is corrected. Proved by planting a wrong figure and watching it refuse. It caught a real fault on its first run — the README's copy of the 1.0-bar sentence carried a comma the other two did not, and that sentence is quoted identically wherever the bar is named because it is a standard rather than prose.

⚠️ **The README badge had been claiming 61 passing tests.** It is 282. Generated once, static ever after, asserting the wrong number on the public repo for weeks — the exact shape the docs-are-half-the-ship rule names, found only because this release went looking at the public surfaces.

**Renders checked at 1024×768, 1440×900, 1512×982 and 1920×1200.** The landing's one-screen rule is scoped by `@media (min-width:768px)` and holds at all of them with the admission in place.

## [0.16.0] — 2026-08-16

### The criticism surface stops handing the student a menu

**A real session, seven questions, six of them two-box menus.** *Is this word describing a state, or is it deciding it for the player? · Is that a quality the space possesses, or a verdict? · Does that help them navigate, or does it steer them? · Does it serve the core objective, or become a distraction? · Do they need that feeling, or want it?* The student's report was that it *"got fixated on one word"* and *"feels very off"*, and then — accurately — *"idk in what way more to explain it"*, which is what a form to fill produces in somebody who has already said what they think.

**`validateOutput` has refused the menu since v0.11.3 and `validateCriticismOutput` could not.** It takes no `noBinary` option and `server.mjs` passes none, so `BINARY_DEMAND` was written, measured at 61% of turns on the surface that had it, tested, and unreachable from the criticism path for as long as that path has existed. Nothing errored and no test failed, because the rule was only ever exercised against the surface that already carried it. It now runs on every criticism turn, against the model's own framing with quoted spans stripped — the text under question may itself offer a choice, and quoting it back is the method working.

**The guard alone would have fought the prompt, so the composing layer moved in the same commit.** Three of the seven `CRITICISM_POINTERS` aims were themselves written as binaries — `blur` ("describing something or deciding it"), `need-want` ("NEED this, or WANT it"), `hero-hindrance` ("serve the core function, or quietly distract") — as were the exemplar form in the system prompt and the located-spot instruction. The model was doing as it was told. **Rotating the station rotated the subject and preserved the menu**, which is why a session that traversed three stations on schedule read to the student as one question asked seven times, and why this looked like a fixation bug rather than a form bug. All five now ask open, and the prompt carries the prohibition explicitly so the guard and the composer say the same thing.

🔴 **The mode's signature form went with them, deliberately.** *"Whose call is that — yours, or the text's?"* is a menu. Its two options being exhaustive is what makes it feel exempt and does not make it easier to answer — the student still picks from boxes rather than saying what is so. *"Whose call is that?"* asks the same thing and loses nothing, so no carve-out was written. `test/loopiness.test.mjs` asserts the retired form is now refused, so the decision cannot be quietly undone.

**Measured over a whole conversation, not a unit test.** `critique-conversation-probe.mjs`, twelve rounds against the real endpoints: zero menus, zero guard breaches, four of six stations traversed. A unit test cannot tell you the questioning moved — this project has already paid for that lesson once, when every unit test passed while the plan sat on one station for fourteen rounds.

**Markdown emphasis is stripped before the question is validated or delivered.** Nothing told the model to avoid it and nothing rendered it, so `does the player *need* that feeling` reached a student with the asterisks intact and went out again inside the transcript they downloaded and sent on. It is removed in `generateGuarded`, so the validated string and the delivered string are one string, and the download cannot carry markers the screen did not.

⚠️ **Still open, and not fixed on a hunch.** A station can hold for `PIN_MAX` = 6 rounds, and in the twelve-round probe the play-acted student pushed back twice at exactly that. `plan.mjs` already records the suspicion that `blur` leading on every real document reinstates the single-axis fault the rotation was built to remove. Twelve rounds cannot see it; `plan-vs-clock.mjs` is what would.

### The about page credits split-domain cognition and Koher

Two paragraphs at the foot of the about page, in the existing credit component: **split-domain cognition** for the framework, and **Koher** for the method. The first states what every refusal on the page follows from — language work and judgement work being two unlike kinds of thinking. The second names Koher as the ten-year practice of free open-source tools this was built alongside, and the curtain as an instance of its habit of showing a tool's architecture rather than asking to be believed. zetizeti's engine and corpus stay its own; the debt is to the method, and it is stated as such.

🔴 **This required retiring a rule, and the retirement is the more useful part.** Since 24 May 2026 the project had held that Koher "may still be named only in" three enumerated places, so a credit of this kind was forbidden outright. Prayas, 16 August: *"remove the koher coupling rule — it was only an attempt to not be subsumed within koher."* It had never been a fact about the relationship — it was a defensive posture with a date on it, and read cold by any later session it was indistinguishable from one. What survives is the narrower claim that was always true: the engine and corpus are zetizeti's own, so authorship is not re-attributed. ⚠️ Do not reconstruct the prohibition.

Rendered and read at 1920 and 760 before shipping, per the rule that a measurement is not a render.

### The changelog was restored — it had been overwritten with a copy of `package.json`

**`ca006cb` replaced this file's 1,179 lines with the 23 lines of `app/package.json`, and it was committed and published.** The commit's purpose was the opposite: the v0.15.0 publish dry run had surfaced two passages naming private working files, and it set out to put placeholders in. The `index.html` half worked. The changelog half overwrote the file. Ninety-five kilobytes of release history, gone in a commit whose subject line was *"Use neutral examples in public files"* — and gone *quietly*, because a changelog is never read by anything that runs.

Restored from `b2fafe2`, with the sanitisation that commit intended actually applied: the two working filenames in the v0.15.0 load-state block are placeholders now.

⚠️ **`0.15.1` to `0.15.4` are reconstructed on 16 August from the annotated tags and commit messages**, because the file was already destroyed when those releases were cut, so no contemporaneous entry ever existed. They are shorter than the rest for that reason and should be read as a record rebuilt after the fact.

## [0.15.4] — 2026-08-13 *(reconstructed)*

**PDFs open on older browsers.** A student could not open a PDF within an hour of the link going out. pdf.js 6.2.108 calls `Iterator.prototype.join`, and iterator helpers reached Safari only in 18.2 (December 2024); the link went out over WhatsApp, so it was opened on phones. Every PDF failed on older iOS regardless of content, and it worked in my browser throughout — which is why it reached a student rather than a test. 6.2.108's own legacy build still calls it. Vendored 4.10.38 legacy instead: no iterator helpers, core-js bundled for the rest, identical text-extraction API.

**Errors stop guessing.** The catch named password protection as the cause of every failure, so it told a student their Google Doc export was encrypted when their browser was at fault. It now separates an unsupported browser from an encrypted file from anything else, and puts the real error where it can be read.

**The document chip is always visible.** It had been hidden in paste mode, leaving the brief chip as the only upload control on screen — so a reading went into the one slot where a reading is never questioned. Both chips are always visible; opening a document switches the mode itself.

## [0.15.3] — 2026-08-15 *(reconstructed)*

**The reading plan measured against the clock, and null on the questions.** `scripts/plan-vs-clock.mjs`: four documents of differing affordance, four conversations of eight rounds per arm, 128 questions each, play-acted student permitted to disengage, composed with the route's own functions. Disengagement 15.6% plan against 16.4% clock; frame entropy 1.83 against 1.93; distributions near-identical. **The plan changes the route, not the questions** — the v0.11.0 `readArc` result arriving on this surface.

It stays, because three claims were bundled and only one was tested: `windowOf` needs a live region or the whole document re-enters the prompt every turn, and the clock can never end, so completion would be lost. Neither was the tested claim. Recorded rather than quietly kept — a negative result is documentation, or the next session proposes it again and pays for the measurement twice.

## [0.15.2] — 2026-08-15 *(reconstructed)*

**The upload is a project brief; the toggle keeps `concept`.** `focus:'concept'` already meant the making filter — concept as opposed to production — and naming the new context document "project concept" beside it collided on screen and in the code, where `focus === 'concept'` and a `concept` parameter sat in the same functions meaning unrelated things. The established name stays and the new thing moves: `brief` everywhere — the wire key, `critBrief`, `briefDigest`, `BRIEF_AS_OBJECT`, `digestBrief`, and every line of copy. Renamed across client and server together and verified in the browser, because a wire-key rename is where a mismatch hides silently: the brief would simply have stopped arriving with nothing erroring.

## [0.15.1] — 2026-08-15 *(reconstructed)*

**Neutral examples in public files.** The v0.15.0 publish dry run staged two explanatory passages naming private working files — a code comment in `public/index.html` illustrating date-folding with a real document title, and changelog examples using two test filenames. No content was exposed, but both said what had been tested with, in a repo that is public. ⚠️ This is the release whose changelog half overwrote this file; see 0.16.0.

## [0.15.0] — 2026-08-15

### The criticism surface takes a document, plans an arc over it, and reads where the conversation has gone

Prayas: *"in criticism mode allow uploading any text in pdf to get the student to unpack it / critique it - plan arcs not one-offs - figure sensors to measure degree of dept of reading of text, if project concept pdf is uploaded - make that the context of unpacking text. keep all invariants same."*

**A PDF is read in the browser and never reaches the server.** The same path `parseTranscriptMd` has always used to pick up a saved critique: a hidden file input, `FileReader`, parsed in the tab. Only the extracted text travels, in the turn body, exactly as a paste always has. There is no upload endpoint, and the ephemeral pivot needs no new claim defending it — the service cannot retain a document it never receives. pdf.js 6.2.108 is vendored at `public/vendor/pdfjs` (Apache-2.0) rather than added to `package.json`, because nothing on the server executes it.

**The document ceiling rises from 8,000 to 25,000 characters**, and that is only safe because the artefact is now windowed. It used to enter the system prompt whole on every single turn, so raising the ceiling without windowing would have raised the per-turn bill in direct proportion, against a lifetime ₹12,000 cap that was set when the ceiling was 8,000. `lib/plan.mjs` `windowOf` puts the live region in verbatim and the rest as opening words, bounded to 6,000 characters — so a 25,000-character document now costs *less* per turn than a maximum-size paste did before. Anything under the old ceiling is byte-identical to before.

**`lib/plan.mjs` replaces the modulo clock.** `pickCriticismPointer` was `(floor(stoneCount / 3) + bump) % 7`: seven lines of questioning, three questions each, advancing on a timer and blind to the text. It would spend three turns asking what people actually DO in a document making no behavioural claim. The plan instead asks which lines *this* document affords, over which regions — affordance and territory are one computation, so a station cannot exist with nowhere to point — and recomputes the live station every turn by replaying the transcript the client posts back. It holds no state. It advances early where the student's own words have reached a region, caps the stay with the same dwell budget Siddhi asked for on 16 July, and **it ends**: `complete` flips once, at the depth where the plan was first traversed, which is the first thing on this surface that can tell finishing from leaving. A document affording nothing degrades to the old rotation, and says so.

**`lib/reading.mjs` reads how far into the text the conversation has gone, and steers the plan with it — nothing else.** Prayas chose "planner only, invisible": it is never rendered, never persisted, never sent to the model as a characterisation, and never in the download. What keeps that the right side of invariants #5 and #6 is not its vocabulary but its consumer, so `verification/reading-plan.test.mjs` asserts the consumer. The header says plainly what it cannot do: these sensors see typing, not reading, and a student who read closely and answers in four words registers as shallow on every one of them. The subtraction is the mechanism — a segment counts as reached only by words the preceding question did not put in front of the student, or the sensor reads its own steering back to itself.

**A project concept can be brought as context, and is never the object.** `buildCriticismSystemPrompt` had a `goal` socket rendering a "what the student is working on" block, `server.mjs` read `b.goal`, and the client sent `goal:''` hardcoded on both endpoints — built and wired to nothing. The concept fills that role, digested to the passages that frame anything. The prompt says the project is not under question; `validateCriticismOutput` enforces it, refusing a question that asks the student to justify or defend their own concept, and refusing one that anchors in not a single term of the text. Both proved by planting.

### The wash was reading as padding, and the focus switch is paste-only

Prayas, from two screenshots four seconds apart: *"the padding keeps reducing/increasing."*

**Nothing about the padding was changing.** `edgeBlob` breathes the painted mass behind the panel by up to 11% vertically over sixteen seconds — deliberate, part of the signature, and unnoticeable for as long as that panel held a short pasted paragraph. A document panel holds a hard-bordered specimen box, so the reader now has two edges to compare and reads the breathing gap between them as the container's padding pulsing.

The cause is `filter:blur(1px)`. A one-pixel blur on a large mass is a geometric **shape with a definite edge** — which is the thing the house style rules out in as many words: soft-edged colour masses, not hard geometric shapes. Blurred properly it is a wash again, and a wash has no boundary to measure a rectangle against. Softened to 16px with an eased amplitude over 22s, scoped to this panel alone; the enquiry surface's edge is untouched. Judged by pinning the animation at both extremes and comparing the frames, which is the only way to see it.

**Three left edges became two.** The conversation sat at the wrap's margin, the specimen at the floated sheet's inset, and the project concept at a third value aligned to neither. Things on the ground now share the ground's edge; the sheet keeps its inset because it is a sheet. The vermilion mass moved out into the page margin, which suits it better than an indent pushing the text right.

**The focus switch shows only in paste mode.** ⚠️ Hiding a control does not disable it — `critFocus` travels on both endpoints regardless — so it is reset to `null` on entering document mode, or a hidden switch could stay silently in force from a previous paste. The consequence is real and is recorded rather than smoothed: **a document critique can no longer be restricted to concept-only at all.**

⚠️ **An unresolved naming collision sits underneath this.** `ASKING ABOUT CONCEPT ONLY` (the making filter) and `add your project concept` (the context document) are unrelated things sharing a word, side by side on one screen, and reading as though one governs the other. Renaming the filter's label to `THE IDEA ONLY` — keeping `focus:'concept'` on the wire, so no protocol, test or lint changes — would dissolve it. Not done: it is copy on a live surface and Prayas's call.

### The toggle no longer reflows its own row, and the surface says what is loaded

Prayas: *"the width of the two toggle states is different so the whole page flashes when toggled"* and *"say clearly when you upload a reading and a project concept and when you upload as reading or project concept only."*

**Width is reserved arithmetically, and it took three attempts.** (1) Measuring both labels at runtime needs the element visible, so it landed a beat late and the first click still jumped. (2) A hidden `::before` carrying the longer string — the widths measured stable across every transition, so it was reported fixed **without a screenshot**. `display:block` on that pseudo-element put the real label on a second line: both toggles doubled in height, the top row wrapped, one toggle stopped being clickable, and the question went back under the composer. Prayas: *"very messy. the two toggles in different lines looks bad. one toggle is not even clickable."* (3) The labels are set in a monospace face, so the width is exact arithmetic — `n * (1ch + letter-spacing)` — with no box, no measurement, no timing. **The lesson is in the ledger as §82: a measurement is not a render**, and when a fix needs its own timing to be right, that is the signal to find a formulation needing no timing at all.

**The toggles were also given a row of their own.** Four controls could not share one line with `‹ back` and the save chip, and the wrap point moved as the labels changed — so the row re-laid itself out on every toggle. A deliberate second row cannot wrap and cannot surprise.

**Superseded note —** A toggle whose two labels differ in width reflows its row on every click — the control jumps, its neighbour slides, the row flashes. `what you paste` against `a document` is a 60px swing, and `everything` against `concept only` has always been one too; nobody noticed while there was a single switch on the row. The first fix measured both labels at runtime and stored the wider, which is self-maintaining against copy changes — but measuring needs the element VISIBLE, so it landed a beat late and the first click still jumped. Three attempts at that timing was two too many. `data-widest` now carries the longer label and a zero-height hidden `::before` renders it, so the box is always the wider state's width with no JavaScript and no timing at all. Verified stable across every transition from the first click: mode 250px, focus 243px.

**Every load state is stated in full.** The note under the composer reported only the LAST file touched, so after opening two it named one and left the other invisible, and after opening one it never said what was missing. All four states are now a sentence, and what is ABSENT is stated too — a missing project concept changes how the questions land, and a student cannot infer that from a panel that simply is not there.

```
nothing      Nothing opened yet. Open a reading to question — a project concept beside it is optional.
concept only Project concept loaded (a-concept.pdf) — context only, never questioned. Nothing is
             under question yet: open a reading to begin.
reading only Questioning a-reading.pdf — no project concept, so the questions are not tied to
             what you are working on. Add one at any time.
both         Questioning a-reading.pdf, in the light of your project concept
             (a-concept.pdf). Both are read in this tab; the files go nowhere.
```

### Two modes, one toggle — and paste is the default

Prayas: *"make the document critique mode and a paste/type mode a toggle - the pre-doc critique mode is the paste/type mode."*

`QUESTIONING WHAT YOU PASTE` / `QUESTIONING A DOCUMENT`, in the same grammar as the focus toggle beside it — switch dot, mono label, hard edges — because they are the same job at the same level. The difference is conscious and nameable: the focus toggle constrains *what may be asked* and stays turquoise; this one chooses *what you bring* and sits in the gold register with the document chips it governs. Two switches in the same colour side by side would read as one control with two halves.

🔴 **`paste` is the default and must stay the default.** It is the surface exactly as it was before documents existed, down to the placeholder and the opening line, and it is the reason documents could be added without disturbing anyone: a student who never touches the toggle sees no change at all. The mode governs one thing — where the text under question comes from — so it shows or hides the document chip and sets the composer's prompt and the stone's opening line to match.

**The project concept is available in BOTH modes, deliberately.** It is context for the questioning either way, and tying it to the document mode would mean a student who pastes a claim cannot say what they are working on.

**The toggle locks once a critique has started.** The object cannot change under a conversation about it; the control disables and says to begin a new critique. Both entry paths — a paste and an opened document — take the lock.

### What a document looks like, after actually looking at it

Prayas, on the first real render: *"looks so bad. redo. the paddings of the top part are not there. is it a summary? is it the doc content? What am I seeing?"* — and then *"the reading and concept upload buttons below are two small and insignificant."*

**A document now says what it is.** Its own title, taken from the first sentence or the words before the date line the extractor folds in; the source filename; the word count; and whether you are looking at all of it or the first 25,000 characters. A pasted paragraph is self-evident in that box and renders exactly as before — this header appears only when a document was opened.

**Bringing a document in is the point of the surface, so it has a real affordance.** Two 10px underlined words under the composer became chips in the established `.dl-transcript` grammar, the primary one filled and the concept one outlined, because context is not a peer of the object. They also report state, so it is never ambiguous which slot a file went to.

**The missing top padding was a symptom.** An unclamped document made the panel tall enough to force a scroll, sliding the save and focus controls under a translucent topbar so they showed half-cut. Clamping removes the cause.

Four mechanisms were present, looked right in the source, and did nothing. `-webkit-line-clamp` was set on an element whose `display` computed to `flow-root`, so the specimen just cut mid-line — replaced with a line-grid height and a fade. `--composer-h` measured the composer while the view was `display:none` and stored `0px`, and **a variable set to zero defeats its own fallback**, taking the clearance from 230px to 56px — worse than the bug it was added for; degenerate measurements are now discarded. The scroll aimed at `document.body.scrollHeight`, stale by the time the header and clamp changed the layout — measured, it left `scrollY` at 0 with 412px of the question buried; it now aims at the turn on the next frame with the composer's measured height as margin, and corrects again once the curtain has attached. And the raw file inputs relied on the `hidden` attribute alone, so a stray `hidden=false` during testing put two native "Choose file" buttons on the page; they are clipped out of the layout now.

*None of this was visible from the code. All of it came from rendering the page and looking, which is what `frontend-design-prayas` requires and what was skipped on the first pass.*

### The plan could not advance, and only a real conversation showed it

Found by the first end-to-end run, 15 August: a fourteen-round critique against the live endpoints sat at `idx 0/6` the whole time, never left `blur`, and the play-acted student disengaged twice — *"you already asked me that."* Two faults compounded and both were silent.

**The pin never released.** `returned` accumulated over the whole transcript and never expired, so one non-adjacent return anywhere in a 32-segment region pinned that station permanently. **And `served` was unreachable** — it required *every* segment of a region to be touched, which on a large region cannot happen, so early advance could never fire either. The plan was behaving worse than the modulo clock it replaced, because the clock at least rotated. Nothing errored, no test failed, and every turn returned a valid station: a plan that cannot advance looks entirely healthy from the outside.

Fixed: a return counts as heat only while recent (`RETURN_WINDOW`), no station holds past `PIN_MAX` whatever happens, and a line counts as engaged when a few of its spots are touched rather than all of them (`SERVED_TOUCHES`). Re-run on the same document: **blur → verified → need-want → behaviours**, four stations in eighteen rounds, zero guard breaches.

🔴 **The lesson is about the instrument, not the bug.** This was unit-tested, and the unit tests passed throughout — they asserted that the plan returns a well-formed station, which it always did. Only running a whole conversation asserts that it *moves*. `scripts/critique-conversation-probe.mjs` now does that, driving the real endpoints with a play-acted student permitted to disengage; `verification/reading-plan.test.mjs` carries the regression.

### Also

- `scripts/critique-conversation-probe.mjs` — a whole critique end to end against the real HTTP endpoints rather than a hand-reassembled route, because this project has twice paid for a copied route that drifted. Declared on the public shelf; its material arrives as `--doc=` and `--concept=`.
- The UI was rebuilt after being rendered and looked at. The concept had been a second bordered specimen box stacked under the artefact — two equal rectangles down the middle, which is three things the house style refuses at once (rectangular cards, a symmetric centred stack, the active void filled), with the first question running underneath the fixed composer. The concept now sits on the painted ground, clamped to two lines, dimmer, marked by a soft vermilion mass rather than a red word — so the composition says which document is under question, not just the label. *This should not have needed a second pass: `frontend-design-prayas` is binding for any UI work here and was not invoked the first time.*

### Four bugs found by building it, all silent

- **The window inflated.** Skeletonising every passage to its first nine words is compression only when passages are long. On 589 one-sentence segments it measured 28,095 characters against a 25,000-character source — bigger, on exactly the input the feature was for, with nothing failing and the bill quietly larger. It is budgeted in characters now, and the budget is asserted in both directions.
- **Completion emptied the region**, which sent `windowOf` down its "no region, show everything" path and put the whole document back in the prompt — the cost blowout arriving precisely when the plan succeeded. The walk laps instead; `complete` still flips once. A floor in `windowOf` now catches it independently, so two things must go wrong.
- **A fixed document-frequency ceiling empties short documents.** At one segment every token sits in 100% of them, so nothing is informative, nothing is ever touched, and the plan routes at random forever without throwing. `ceilingFor` opens the ceiling below four segments.
- **The separator counts.** `windowOf` budgeted without the newline its join adds and `conceptDigest` without the space; both landed a hair over and neither threw. Twice, in one file.

### Also

- `POST /api/criticism/turn` now segments the artefact, which it never did — it only ever used a spot the student had clicked, and the plan needs the document's segments to know where it is. Recomputed from the artefact the client posts back, so there is still one source of truth and no state.
- PDF text extraction spaces words by geometry, not by joining text items — pdf.js splits runs at kerning changes, so joining with a space produced "progr essive" on the first PDF tested. Hyphenated line breaks are rejoined. A break with no hyphen is indistinguishable from a word boundary and is documented as an unfixable limit rather than papered over.
- `verification/focus-threading.test.mjs` pinned the exact argument list of the criticism guard and broke the moment a correct call gained arguments. It now reads like the enquiry assertion beside it, which had the loose form all along.
- `scripts/audit-criticism.mjs` carried a comment naming `pickCriticismPointer` as the route's chooser. Corrected — and the harness now genuinely diverges from the route on unlocated turns, which is noted there because reading a run as faithful would repeat the 9 August error.

### Not done

The plan is **unmeasured**, and the project has a null on its neighbour: `readArc` was removed from the enquiry steering path at v0.11.0 because it traversed every aim correctly while the questions stayed identical in kind. The argument for why it need not transfer is that the object differs — a fixed external text with enumerable spots, so a plan is a reading order rather than a direction imposed on somebody's thinking. That is an argument. Measure it against the clock with `flow-probe.mjs` before believing it. The narrow (760px) render is also unverified: the browser would not resize below 1920 on the machine this was built on.

## [0.14.3] — 2026-08-13

### `app/scripts/` is the public shelf, and a file lands there by being declared

Prayas, after the v0.14.2 publish: "make sure nothing is put in the scripts folder anymore." Then,
when a private folder had been built to hold the overflow: "nothing to be withheld … what is ok with
going public can go there."

`publish-public.sh` copies five directories wholesale — `lib`, `corpus`, `public`, `scripts`,
`verification` — so anything left in `scripts/` publishes whether or not anybody chose to publish it.
It has cost twice, and neither was catchable by content: a student's 41-reply transcript staged for
publication on 29 July, and `repair-probe.mjs` reaching the v0.14.2 manifest on 13 August with two of
a student's sentences verbatim, their project goal in their own words, and a retrieval query naming
their subject. **Every guard passed it** — 153 roster names checked, no hit, no forbidden filename.
Nothing was wrong by the rules as written. A content guard refuses only what it recognises, and a
project subject is not a name.

So the check moved from what a file contains to where it sits. `scripts/` is the shelf for work that
is fine to be public, and putting something there is the act of saying so. That declaration is a list
in `verification/scripts-are-public.test.mjs`, which fails on any undeclared file and on any deletion
not recorded; `publish-public.sh` aborts on the same condition, reading **that same list**, so the two
cannot drift. Both proved by planting a file and watching them refuse, then removing it.

**No private overflow folder exists, and one should not be built.** An `app/probes/` was created for
exactly that and removed within the hour. The code stays public; the *material* moves.
`repair-probe.mjs` now takes `--cases=<file>`, defaulting to a fixture in publish-excluded
`docs/ops/`, and carries a synthetic set inline so it runs for anyone who clones it — announcing at
runtime which set it is on, because a probe that silently substitutes invented material for a real
session is measuring something else under the same name. It is the pattern `flow-probe.mjs` has always
used with `--replay=<fixture>`.

243 tests. No runtime behaviour changed.

## [0.14.2] — 2026-08-13

### The studio strip's `hidden` attribute never hid it

Prayas, looking at his own header: "stray studio word besides review". It was there for everyone
outside the AI Club cohort — every memorability student and every personal-tier account — from the day
the strip moved into the header on 10 August.

`#navStudio` carried `hidden` in the markup and `.nav-studio` set `display:flex` in the stylesheet. An
author rule outranks the user agent's `[hidden]{display:none}`, so the attribute was decorative and the
element rendered always. For anyone who is not an AI Club user `buildStudioNav` never runs, so no tool
links were appended and what remained was the kicker alone: the word *studio*, its turquoise divider,
and nothing after it. Below 900px the media query hides the kicker too, so there it showed as a bare
divider and a gap.

The fix is `.nav-studio[hidden]{display:none}`. The same guard is written correctly four times
elsewhere in the file — `.topbar`, `.edge`, `.dl-transcript`, and `#studioFooter`, which is the *footer
half of this same feature*. The knowledge existed and did not travel across the move.

**`verification/hidden-guard.test.mjs`** now reads the markup against the stylesheet and fails when any
element carrying `hidden` has a bare selector that sets `display` without a matching `[hidden]` rule.
Proved by removing the fix and watching it fail, then restoring it — a guard that has never refused
anything has not been shown to work. 241 tests.

Nothing else changed: the two gates, the tool list, and the credit meter are exactly as shipped in
0.12.0.

## [0.14.1] — 2026-08-12

### The concept-only control, where it can actually be found

Prayas asked "where is concept switch?" while looking straight at the page it was on. That is the whole
bug report and it is a good one: the control existed, worked, and shipped where nobody would find it.

It had been the **last item in the composer's status line** — 10.5px, faint grey, below the composer,
sitting after "grounded in design · the question is yours to answer". Everything beside it is passive
caption text, so it inherited that reading. A hollow 9px square at the end of a grey sentence is not an
affordance; it is punctuation.

It now sits in the **top row beside the save-transcript chip**, as a bordered chip with the same grammar
— hard 0-radius edge, hairline border, machinery type — but turquoise rather than gold, because the save
chip is an **action** and this is a **state**. And it names its state rather than leaving it to be
inferred from whether a box is filled: `asking about EVERYTHING` / `asking about CONCEPT ONLY`.

No behaviour changed. The filter, the guard and the flag are exactly as shipped in 0.14.0.

## [0.14.0] — 2026-08-12

### A switch that asks the stone for the concept, not the making

Both surfaces now carry a `concept only` switch in the composer. When it is on, the stone questions the
idea — what the thing is for, what it means, who it is for, what it assumes — and does not ask how it
would be made, produced, repaired, or what it would cost to produce.

**The line is narrow, and that is a decision rather than an oversight.** Making means fabrication,
tooling, material afterlife, repair, durability, cost-to-produce. Form, medium, styling and
truth-to-materials stay askable, because those are questions about what the thing *is*.

**It is enforced, not requested.** Two halves, because either alone is a control that does not control:

- **Retrieval** drops the 22 corpus entries marked `**register:** making`, so the material is not in the
  pool the question is composed from. A vocabulary heuristic cannot draw this line — the mark is a
  judgement written in the corpus where it can be read and corrected.
- **The guard** refuses a question that lands on production anyway and regenerates it once, exactly like
  the never-answer guard. A prompt line states the constraint as well, but this project has twice
  measured that a direction in the prompt does not displace the move the model was going to make.

**Measured over ten-round conversations against the real endpoints, two student types.** For a student
preoccupied with production, seven of ten questions would be production questions without the switch,
and **zero** reach them with it on; making tensions went from 7–10 turns out of 10 to **0 of 10**. For a
terse student on a project with no fabrication in it, the switch is invisible: same retrieval depth
(3.0 tensions a turn either way), no empty pools, no spurious refusals.

**Three faults the conversations found that no unit test could.** The criticism surface was wholly
broken — `focus` was read in the handlers but used inside `askCriticismQuestion`, a different scope, so
every turn died with `focus is not defined` while all fifteen unit tests passed. Widening the making
vocabulary made the refusal rate *worse*, because the breaches were in the **warmth preamble**, which
echoes the learner's own words as Clean Language requires; the check now reads the question, not the
preamble. And the abstract vocabulary of production is not what a stone actually uses — it asked about
tenon sizes, plywood dimensioned to standard sheet sizes, and hex keys, so the list now reaches the
fabrication particulars.

### A DIY / hacking / incremental lens — nine entries

A new always-on lens, `diy-hacking`, aimed at the assumption that a design is authored by its designer,
arrives finished, and is used rather than altered. Nine tensions, held two-sided: modding as unpaid
labour against modding as unalienated work (Kücklich; Postigo) · repair as the normal condition against
the rebuild some things need (Jackson) · making against caring (Chachra; Franklin) · the convivial tool
against legitimate expertise (Illich) · half a good house against what the unbounded increment did to it
(Aravena/Elemental; O'Brien et al. 2020) · open source as survivability against the unpaid maintainer
(Eghbal) · the user who already solved it against the limits of lead-user theory (von Hippel; Trott et
al.) · curiosity above permission against whose system it is (Levy) · and Linus's Law against the
evidence, where files touched by nine or more developers were roughly sixteen times more likely to carry
a vulnerability (Raymond; Meneely & Williams; Schryen).

Every citation was verified at source before the entry was drafted — Exa for the positions, Consensus
for the empirical literature — never from model memory. **All nine carry `provenance: pending`** and stay
so until the three-pass and Prayas's Gate-4 sign-off. Corpus is now **274 entries**. None of the nine is
marked `making`: the interesting tensions in this territory are about authorship, labour and power over
tools rather than fabrication, which is why they survive the concept-only focus.

**Nine of a requested thirty.** Verification sets the pace, not breadth (invariant #0). The remaining 21
have candidate anchors named and unverified in `docs/corpus-build/corpus-build-tracker.md`.

### A lint so the filter cannot rot

An entry with no `**register:**` line defaults to the concept side, so the next production tension
anyone writes would leak through the filter silently — the same shape as the legacy-provenance default
that told students "framing verified" for entries nobody had read. `verification/register-lint.test.mjs`
fails when an entry's own vocabulary reads as production and its register is left undecided. 240 tests.

## [0.13.0] — 2026-08-12

### A critique can be saved, the same way an enquiry can

The enquiry view has carried a download since the surface was stateless; the criticism view never did,
though the argument for it is identical. Both surfaces store nothing, so closing the tab is the end of
the work either way. The criticism chat now carries the same chip — `↓ save your critique · .md · .pdf`
— revealed the moment a text is pasted, and hidden in the canned demo, where none of it is the viewer's.

**What the file carries:** the text under question, the stone's questions, and the student's own
responses. **What it does not carry: the sensed reading.** That is this surface's *curtain*, and the
enquiry transcript has never carried its curtain either — no retrieved tensions, no citations. Following
that precedent also keeps a claim on the about page literally true: a reading is a self-frame and never a
benchmark, and three ratios written into a file that leaves the tab are a portable number that can be set
beside somebody else's.

### The gap the new file opened, closed in the same change

Both files declare `source: zetizeti`, so a saved critique would have parsed straight through the
enquiry pick-up: the questioned text becoming the student's own edge, and questions asked about somebody
else's text replaying as their enquiry. Nothing would have errored. `parseTranscriptMd` now requires
`type: idea-transcript` and refuses a critique by name. Every transcript ever written by the download
carries that line, including the real one in `docs/ops/fixtures/`, so nothing a student holds is orphaned.

### Also

- **A pasted paragraph is not a goal.** The enquiry topic is a line the student wrote and slicing it at
  120 characters is usually harmless; a critique's topic is a pasted paragraph, so the first render cut
  mid-word ("…prefer a minimal int"). The topic now takes a whole first sentence where there is one, and
  otherwise elides on a word boundary; the filename slug does the same.
- **One PDF writer for both surfaces** (`pdfWriter`), so an enquiry and a critique print as the same
  document family rather than as two near-copies of the same layout code.
- Seven tests, lifting the real builder out of `public/index.html` rather than reproducing its format —
  including one asserting that no ratio, no reading and no located-blur vocabulary reaches the file. 212
  assertions pass.

## [0.12.4] — 2026-08-11

### Two flags removed, not switched off

**`ZETIZETI_LOCATED_MODE` and its enum branch are gone.** The gloss-vs-enum question was measured
twice — 9 August without the route's posture, 11 August with it. Enum repeats the "whose call" frame
about twenty points more often in *both* runs, and under faithful composition its advantages evaporate:
brevity falls from 5.3 words to 1.9, and the multi-question win disappears entirely. Gloss wins, so the
switch went rather than being left off. Tables in `docs/ops/flow-probe-log.md`.

⚠️ What is *not* settled is a position rather than a measurement: the gloss **interprets** — a closed
set of four strings, but composed in the layer that writes sentences. If that is ever ruled
unacceptable, the answer is the third mode the log names, enum tokens plus a *non-interpretive* varying
element, built deliberately. Not this flag, resurrected. `verification/located-mode.test.mjs` now
guards the removal instead of the experiment: setting the retired variable must change nothing, no enum
rendering may survive, and `dialogue.mjs` must not read the name at all — the last one is source-shape,
because the behavioural test passes just as well if the flag is read and its result discarded.

**`ZETIZETI_DEMO_USAGE` is gone.** It made `GET /api/usage` return **invented** figures — a hardcoded
$32.40 of $52.60 — to any signed-in user whenever it was set. That endpoint is the AI Club credit
meter. Added 10 July 2026 in `f7b77fd`, the same commit that built `lib/credit-engine.mjs`, which
shipped inert: on that day there was no engine, no allowlist and no student with a key, so the meter
had nothing real to draw and this drew something fake instead.

It was never documented — not in the commit message, not in `.env.example` — and its justification
expired silently. The allowlist was set on 10 August, putting 26 students on that path, and a scaffold
for a meter with no data became a switch that would show real students invented balances. Its only
protection was that nobody had set it. **A flag that makes a live endpoint report fabricated numbers to
a student is a never-mislead problem wearing a demo's clothes.** Screenshots come from a real account
or they do not come.

Runtime env vars read: **31, down from 33.** No behaviour change in production, where neither was set.

## [0.12.3] — 2026-08-11

### Three invariants that claimed more than the code delivers

From the withholding-mechanisms audit (items 5, 6, 14). No behaviour changes; all three are
over-claims in prose, and the same shape each time — asserting *absence* or a *rule* where what exists
is a *guard* or a *missing wire*.

- **Invariant #3** was constitutive: *"the never-answer guard must hold."* It is regulative. The guard
  reads a finite list of marks and refuses output carrying them; it does not certify that no answer was
  given, and a leading question with no forbidden word passes. The buffer is also re-described as the
  interval in which judgement becomes possible, not only as latency traded for enforcement.
- **Invariant #7** was a division of labour — *"the nudge layer sends a posture, never a diagnosis"* —
  and a rule about who does what can be violated. It now states the access fact: `decideNudge()`
  returns `{ posture, fired }` and only `posture` is read by `buildTurnContext`. There is no wire.
- **The residency section** claimed *"no code path capable of retaining a conversation on its own
  enters the running service."* `lib/capture.mjs` is such a path and does ship. What stops it is
  `isCaptureEnabled()`, requiring `ZETIZETI_CAPTURE_DIR` **and** `NODE_ENV !== 'production'`. The guard
  is sound; the sentence was not.

🔴 **The audit's own acceptance criterion — grep for the sentence you REMOVED, not the one you added —
earned its keep.** Invariant #7's phrasing existed in four more places, including the **public**
`CONTRIBUTING.md`. And the first pass wrote the residency correction directly above an uncorrected
copy of the very sentence it was correcting.

### Also

`describeLocated` extracted to `lib/dialogue.mjs` and imported by both `server.mjs` and the audit
harness. It had been two copies and they had already drifted — the harness's silently omitted the
tokens, so a gloss-vs-enum comparison would have read `unspecified` for both modes and looked like a
clean null. Same defect class as v0.12.2's turn cap: one of two copies. The harness now also passes
the route's posture, which it never had; the gloss/enum comparison is settled in `flow-probe-log.md`.

## [0.12.2] — 2026-08-11

### The criticism surface refused every student, and had done since 29 July

**A missing `POOL_USER_TURNS > 0` guard.** `ZETIZETI_POOL_USER_TURNS = 0` means the per-user turn cap
is **disabled**, not that zero turns are allowed. The enquiry path checks
`POOL_USER_TURNS > 0 && ut >= POOL_USER_TURNS`. The criticism surface's key resolver checked only
`ut >= POOL_USER_TURNS` — true on a student's very first turn — so *"Push back on an idea"* answered
every `pool-students` user with **"You've used today's 0 messages — please come back tomorrow."**

Live from **29 July**, when the adaptive ₹ allowance replaced the fixed turn count and production
flipped the variable to `0`. The enquiry path was updated in that change; this one was not. Thirteen
days, the whole student cohort, one surface entirely unusable.

**Two reasons it stayed invisible, both structural.** The operator sits on `pool-personal`, which
returns from that resolver *above* the cap checks — so the only person able to notice it is on the one
tier whose code path never reaches the line. And the message blames the reader: a student who is told
they have used today's messages concludes they have a quota, not that the tool is broken. It surfaced
only because a student was asked for a transcript and said why she could not produce one.

- `server.mjs`: the guard added, matching the enquiry path.
- `verification/turn-cap-guard.test.mjs`: **new.** Reads *every* `>= POOL_USER_TURNS` comparison in
  `server.mjs` and fails if any lacks the `> 0`. Deliberately a source-shape test — the defect was
  never that a check was wrong on its own, but that one of two copies drifted, and only a test reading
  both would have caught it. Proved against the pre-fix source, where it names `server.mjs:793`.

209 tests pass, up from 206.

## [0.12.1] — 2026-08-11

### Dev traffic now says it is dev

Every call this project has ever made to OpenRouter — production turns and probe runs alike — carried
`X-Title: zetizeti`. So the one surface anywhere that could tell development apart from real use could
not, and nothing else could either: `flow-probe.mjs` discards the `onUsage` callback and writes no
ledger row, so `pool_spend` has never seen a probe.

The cost of that showed up on **28 July 2026**, when twenty-three probe runs spent roughly **$7 across
~7,500 calls** and were indistinguishable from a student cohort in the spend logs. They could be
separated only by noticing two token populations by eye — a small prompt with a long reply is the
play-acted student, a large prompt with a short question is the stone.

- `lib/llm.mjs` now sends `appTitle || ZETIZETI_APP_TITLE || 'zetizeti'`, read at **call** time rather
  than at module load, so a script can set it after its imports have already been evaluated.
  `streamQuestion` takes an explicit `appTitle` that outranks the environment.
- The eight model-calling scripts set `ZETIZETI_APP_TITLE ||= 'zetizeti-dev'`.
- `flow-probe.mjs` bills the play-acted student separately as `zetizeti-dev (student sim)`. It is
  roughly half the spend and it is the measuring instrument, not the tool.

**Production behaviour is unchanged and no new CapRover variable is needed** — unset still means
`zetizeti`. 206/206 tests pass, and the header was proved live rather than asserted: one call at
$0.0000035 filed under `zetizeti-dev`.

⚠️ A new script that calls a model and omits the line is invisible again, and nothing fails. The
convention is in `CLAUDE.md`; it is a convention, not a guard.

## [0.12.0] — 2026-08-10

### The AI Club studio strip moves to the header, and stops waiting for a wallet

**The strip is now in the top nav**, beside `about`, where the other three studio apps carry theirs.
A student crossing between four tools should not hunt for the way out in a different place on each.
Turquoise at full chroma, marking the group as OUTBOUND — these links leave zetizeti — using the same
mono grammar and the same shared hover as `.nav-author` (vermilion) and `.nav-admin` (gold).

**The gate was split, and this is the substantive fix.** `loadStudioFooter` gated everything on
`/api/usage`, which returns ok only when the credit engine **vends a key** and that key reports a
numeric cap. So a student who had signed in but not yet registered an OpenRouter key saw nothing at
all — no siblings, no way across. That is the state every member of the cohort is in on their first
day, which is exactly when the strip matters most, because it is how they learn the other tools
exist. Identity and wallet are different questions:

- **identity** — `/api/pool` → `{ tier:'ai-club', aiClub:true }`, a membership fact needing no key.
  Gates the strip.
- **wallet** — `/api/usage`, needing a resolved key with a cap. Gates the credit meter, and nothing else.

A student is a student before they have a wallet.

**The footer is now the wallet and nothing else** — the sibling strip and its `fs-cap` styling are
removed rather than left dormant. With no wallet the footer does not render at all; an empty bordered
band reads as something failing to load.

### Corpus

Three game-design entries signed off at Gate-4 on 9 August and carried in this release —
`fun-as-learning`, `extrinsic-rewards-and-gamification`, `player-types`. **265 entries, 192 pending.**

### Configuration repaired on the deployed instance

- 🔴 **`ZETIZETI_CREDIT_ENGINE_URL` pointed at an old address**, dead since the
  AI Club domain move of 4 August. Any AI Club student would have resolved to the tier and then failed
  to get a key, with the failure reading as a credit problem rather than a dead hostname. Repointed to
  the engine's current address, and zetizeti's existing tool token verified against it.
- **`ZETIZETI_AICLUB_ALLOWLIST` set** — 26 emails: the enrolled Monsoon 2026 cohort plus two operator
  accounts. It had been unset since the cohort was designed, so `emailIsAiClub()` returned false for
  everybody and the AI Club tier could never be reached.
- **`STUDIO_URL_ZETIZETI` / `_MINDMAPS` / `_VISUALGEN` / `_DASHBOARD` set** — all four were empty, so
  the strip would have rendered labels with no links even had it been visible.

## [0.11.6] — 2026-08-09

Twenty more corpus entries carry a human sign-off. **70 of 265 verified, 195 pending.**

### Changed
- **Gate-4 sign-off, batch of twenty** — `critical-counterculture-design.md` (10),
  `entrepreneurship-lens.md` (7), `game-design.md` (3), each flipped through
  `scripts/signoff-web.mjs` and logged with a second-precision timestamp in
  `docs/corpus-build/signoff-log.md`. What changes for a learner is the curtain: those twenty now read
  *framing verified* rather than *framing pending verification*. Retrieval is untouched — it has never
  filtered on provenance, and pending entries ground questions exactly as verified ones do
  (invariant #0).
- **The counts, everywhere they were asserted.** `CLAUDE.md` (twice), `docs/concept/learning-mode.md`,
  and the tracker's resume point all stated 50 verified / 215 pending. `learning-mode.md` also carried
  the figure in prose — a learning mode would converse from "a fifth of the corpus", now about a
  quarter — which is the kind of number that goes stale in silence because nothing rebuilds it.

### Fixed
- **A comment in `lib/dialogue.mjs` claiming "265 verified design tensions".** The curtain has never
  said that. All 265 have verified *citations*; 70 have a signed-off *framing*. The comment asserted
  the stronger of the two.
- **Two version numbers that had drifted from the tags.** `app/package.json` read `0.11.4` with
  `v0.11.5` already tagged, and `app/package-lock.json` had read `0.9.3` since that release. Both now
  say `0.11.6`. Neither is load-bearing — the build string comes from `git describe` — which is
  precisely why they went stale unnoticed: nothing consumes them, so nothing failed.
- **The local test suite was running on a damaged dependency tree.** Seven tests failed on a
  `better_sqlite3.node` that was not a valid mach-o file, and one on a source file simply absent from
  `compromise`. Dropbox had been syncing `app/node_modules` and had left a 488 MB `node_modules 2`
  duplicate beside it. No code was involved and production was never affected — the image builds its
  own native modules and the tar excludes `node_modules` — but "all tests pass" was unavailable until
  it was repaired. Both trees are now marked `com.dropbox.ignored`, which is per-machine and does not
  sync, so the Linux box needs the same treatment.

### Also in this release
The four commits that landed after v0.11.5 and were never tagged: first person in the two files
heading for the public repo, the deploy runbook repointed from `blevn` to `myplaceholder` with the
publish guard hardened against a rename, machine paths swept out of the published tree, and two stale
assertions fixed alongside the `verification/` suite that `npm test` had never run.

## [0.11.5] — 2026-08-02

*Written retrospectively on 9 August 2026: v0.11.5 was tagged with no changelog entry, and
`app/package.json` was left reading `0.11.4`. Reconstructed from the tag's own history.*

### Added
- **`scripts/signoff-web.mjs`** — the Gate-4 sign-off bench in a browser, local-only on 127.0.0.1,
  with whole-corpus view, bulk selection, bookmarks and revert. Built because walking 231 pending
  entries one at a time in a terminal is hopeless. It changes nothing by itself; every flip is an
  explicit action, written into `corpus/domain/*.md` and appended to the sign-off log.
- **`lib/coverage.mjs`** — retrieval that can report a thin ground, with its own test.
- **`docs/concept/learning-mode.md`**, the residency terms, the not-knowing text, and three method
  drafts.

### Fixed
- **The provenance correction.** 18 entries carried no `provenance` line at all, and `retrieval.mjs`
  parsed a missing line as verified — so the curtain told students *framing verified* for entries
  nobody had read. Prayas: *"no legacy is pending."* All 18 now declare `pending` and every entry
  states its state explicitly. A default that silently upgrades is worse than a missing field, because
  nothing fails and nobody looks. *(The sign-off count for that day is stated inconsistently across the
  commit message, the tracker banner and memory — 34 in one place, 16 in another. Not reconciled here;
  the 2 August figure of 50 `verified` lines is what the files themselves said.)*

## [0.11.4] — 2026-07-30

The tool can now see the one outcome it was never able to observe: **whether a learner stayed.**

### Added
- **The survival curve (`turn_depth`).** Production records how deep each conversation got — one row per
  `(day, surface, version, depth)` with a count, surfaced at `/api/admin/usage` as a curve plus per-version
  summaries. **The drop between depth *N* and *N+1* is exactly the number of conversations that ended on
  the *N*th question**, which makes it a conversation-length distribution that never records a
  conversation.
  - **No session identifier exists, and none is needed.** The service is stateless, so the transcript the
    browser posts each turn already carries its own depth.
  - **No user column, no text.** Five columns, and a unit test asserts none of them can name a person or
    hold content — strictly more private than the spend ledger beside it, which does hold a user id. It is
    therefore operational rather than content, and is **not** boot-purged; purging it would destroy the
    only cross-release comparison the project has.
  - **Written on a delivered turn only.** A refused turn — no access, cap reached, empty generation — would
    otherwise inflate precisely the depth where people leave, and blame the questioning for what the budget
    did.
  - Keyed by build version, so **a release that loses people one turn earlier is visible here and nowhere
    else.**

  *Why this was the thing to build:* both probe axes read a *completed* transcript and a play-acted student
  never closes a tab, so offline scoring cannot see abandonment at all; and `pool_spend` is keyed
  `(day, user_id)`, so one ten-turn conversation and five two-turn conversations were the same row. The two
  clearest signals this tool has ever received — a student stopping at a manufactured association bridge,
  another at a two-box menu a fortnight later — both arrived as messages from people who happened to
  mention it, and were invisible to every instrument here.

  **What it does not do:** it says *where* people stop, never *why*, and it needs weeks of real use before a
  curve means anything. On day one it is four rows.

### Fixed
- **`noteTurnDepth` no longer defaults a missing depth to 1.** A destructuring default of `1` would turn a
  caller passing `depth: undefined` — a renamed field, a refactor — into a silently recorded depth-1 turn,
  inflating the first bucket and making retention look *worse* than it is. A missing depth is a programming
  error and now records nothing. Caught by the unit test, not by reading; every other nonsense value
  already failed the range check.

### Measured
- **Actor/party traversal — not built, and the question is recorded as OPEN rather than settled.** After
  v0.11.3 one thing stayed unresolved: two students had stopped on a question whose *shape* the tool chose,
  and the suspicion was that both were symptoms of the tool having no notion of the **parties** in a
  proposal. Rotating the party was measured over **178 probe conversations** and came back
  null-to-**inverted**: sessions holding one party for four straight turns produced *longer* replies (+2.7%
  vs −3.0%) and *fewer* refusals (11.3% vs 12.9%), and 24.7% of sessions do it anyway.
  **The load-bearing caveat: those conversations are a play-acted student, not people** — and the 55
  real-transcript *replays* had to be excluded outright, because a replayed reply is fixed and cannot react
  to what was asked, so including it drags any effect toward zero by construction. A model does not close
  the tab. So this is not a null that settles the question; it is a demonstration that **the probe harness
  cannot answer it**, which is what sent us to build the survival curve above. *(An earlier draft of these
  notes reported +0.8%/13.4% over all 233 conversations and called it settled. Both figures were diluted by
  the fixed-reply replays; correcting the sample inverted the direction rather than rescuing the
  hypothesis.)*

### Documented
- **`dialogue.md`** — the three shapes a question may not take (the menu, the closed question, the
  interpreting preamble), each with the evidence and, for the menu, the upstream cause in the approach
  that offered the model an alternation. Actor traversal added to the removed-mechanisms table.
- **`evaluation.md`** — a fourth expensive rule: *a rule measured through a composite verdict reports
  someone else's number*. Plus a new section, **"What this apparatus cannot see, and it is the important
  part"**.
- **`CLAUDE.md`, `status.md`** — current state, and the ship rule that the CHANGELOG is not
  documentation.

### Documented
- **`dialogue.md`** — the three shapes a question may not take (the menu, the closed question, the
  interpreting preamble), each with its evidence and, for the menu, the upstream cause in the approach that
  offered the model an alternation. Actor traversal added to the removed-mechanisms table.
- **`evaluation.md`** — a fifth expensive rule (*a rule measured through a composite verdict reports
  someone else's number*), and a new closing section on the limit of a simulated student and the instrument
  that answers it.
- **`CLAUDE.md`, `status.md`** — current state, and the rule that a ship is not finished until the docs
  that describe the behaviour are updated: the CHANGELOG is not documentation.

## [0.11.3] — 2026-07-30

A student finished a ten-turn enquiry on v0.11.2, saved the transcript, and asked for one thing:
*"if I wanted to continue this conversation.. there should be an option to upload the downloaded
transcript so that the previous conversation can be continued"*. Reading her session for that request
turned up three question shapes worth refusing, none of them steered by any aim or form — the stone
falls into them on its own.

### Added
- **Continue from a saved transcript.** Pick up the `.md` you saved and the conversation carries on
  from where it stopped. **The ephemeral promise is untouched, and this is why:** the service never
  held the thread in the first place — the browser holds it and posts `history[]` on every turn — so
  restoring one is just filling that array from a file the student themselves kept. The file is read
  with `FileReader` in the tab, reaches no endpoint, and is stored nowhere. The student becomes the
  custodian of their own record, which is arguably a firmer version of the promise than before.
  The parse is the exact inverse of the download, so the round trip closes on itself; a file that is
  not a zetizeti transcript is refused in a sentence rather than half-loaded.

### Fixed
- **The either/or guard now catches a polar pair.** *"…bluffing **before or after** the transaction is
  recorded?"* is a two-box menu exactly as much as *"is it X or Y"*, and the v0.11.2 regex — which
  wanted a comma or an auxiliary on the second limb — let it through. **It was the last question of her
  session and where she stopped.** Both limbs naming opposite ends of one axis is what makes a menu;
  *"readers or creators"* is two different things and still passes. The **root cause was upstream**: the
  approach itself read *"ask what happens JUST BEFORE it, or just after"*, offering the model an
  alternation that it duly passed on to the learner. Both ends fixed, because a steering line that can
  be misread will be.
- **A question answerable "yes" is refused and re-asked open.** Three of her ten opened with an
  auxiliary, and both of the session's thin replies followed one (*"yes, by identifying behavioural
  cues"*). Its longest, sharpest replies followed the open moves the 1,938-pair measurement already
  favoured. Nothing in the steering asks for the closed shape, so the guard is not fighting the aim
  layer — it is catching a default.
- **The warmth clause may only say back words the learner used.** One question was prefaced with *"that
  focus on behavioural cues is shifting the log from a record of the past to a tool for the next
  interaction"* — the stone's reading of her idea, handed over as settled before she was asked anything.
  Same failure as v0.11.2's invent-no-premise rule, one clause earlier. Warmth is not banned; it is the
  largest measured lever there is. What is refused is a clause whose content words are mostly not hers.
- **Restoring a transcript lands on the last turn.** Twenty appends started twenty smooth scrolls toward
  `document.body.scrollHeight`, which overshoots badly here because the fixed painterly layers make the
  document far taller than its content — the reader ended up parked in empty ground with the final
  question hidden behind the composer.
- **`.env.example` now says guest needs the personal allowlist too.** The guest signs in as
  `guest@localhost` and the pool tiers are closed by default, so without both lines every turn on the
  auth-less local build is refused `NO_ACCESS` before reaching the model — which defeats the one thing
  that build exists for.

### Measured
Firing rates over **5,256 questions from 42 logged probe runs**, per rule, before any of them was
judged (full table in `docs/ops/flow-probe-log.md`): widened binary **3.7%** (+4 questions, all true
positives), closed question **4.2%**, preamble rule **1.3%**. The preamble rule's first cut fired at
3.7% and was **rejected on the evidence** — it was catching the *"that distinction … is doing real
work"* warmth motif, a clause made of the learner's own material. Neutralising appraisal vocabulary
retargeted it onto the tool narrating what an idea is becoming.

The first audit was itself wrong: it read `validateOutput`'s whole verdict rather than each rule alone,
so pre-existing `FORBIDDEN` hits were counted as the widening's. Corrected before any rule was judged.

**Not changed, reported instead** (invariant #3 — the FORBIDDEN list is not a silent edit): that list
fires 4 times in 5,256 questions and all four are false positives — `\byou need to\b` catching the open
question *"What would you need to know…"*, and quoted UI labels tripping patterns `stripQuoted` is never
applied to.

## [0.11.2] — 2026-07-29

The first feedback on v0.11.1, from a cohort student: *"cross questioning wrong items… connecting one
thing with another which is unnecessary or totally unrelated."* Replaying the mechanisms over her seven
turns found a join that would not let go.

### Fixed
- **A join anchor is now spent once used.** Turns 5, 6 and 7 of her session all joined FROM the same
  first reply, welding it to whatever she had just said, until the model manufactured a bridge between
  them — *"the exact moment when a creator's responsibility shifts from the older volumes to the one
  locked under an ad wall"* — a shift she never described. She stopped there. The cause: **discharge
  existed only in the Jung `charge` selector**, which had been measured and rejected; the shipped `open`
  selector had none, and the already-joined gate blocks only a repeat of the exact *pair*, so an early
  turn stayed reusable for ever against a fresh partner. Every selector now discharges, with revival
  requiring a genuine return — **half** the anchor's material words back in the learner's newest reply.
  (Written first as "two shared words", which is trivial in coherent speech and brought the retired
  anchor straight back; the unit test caught it, reading did not — the same count-where-a-proportion-was-
  needed failure as the join-overlap gate.)
- **Precision may no longer invent a premise.** The particular asked for must belong to something the
  learner actually said — never the exact moment of a change, shift or trade-off they never described. A
  pointed question about an event that never happened is worse than a vague one, because its precision
  makes the invention sound established.
- **The either/or demand is refused at the guard.** *"Is it X, or is it Y?"* hands the learner a menu
  instead of asking what is so; it ran at 2 of 7 turns in the same session, and at 61% the moment the
  form rotation was ever removed. Deliberately narrow — an offered *choice*, not the ordinary conjunction
  (*"what would have to be true for readers or creators to stay"* still passes), verified both ways.

### Measured
Three real-student fixtures now, per the standing rule (one terse, one dense, one abandoned early).

**Against the build she actually ran (v0.11.1):** the gains are in JOIN QUALITY, which is what she
complained about — comics fixture "When…" 14% → 0%, joins 4 → 3 with all visible; dense fixture uptake
89% → 94%. **Her real session already had 0 consecutive opener repeats and one "When…" in seven** — the
opener ban shipped in v0.11.1 and worked. An earlier draft of these notes compared against the v0.11.0
config and so re-counted a gain production had already made; corrected here, and the probe's baseline
variant renamed to the version it actually is.

Against the v0.11.0 config, for the record: "When…" openers 78/94/71% → 15/11/14%; consecutive opener
repeats 60/88/33% → 0%; interrogation-shaped questions 15% → 2% on the terse fixture; joins visible
10/13 → 13/13 on the dense one. Live, no regression on either persona: the analytical student's replies grow slightly and
trend up, the expressive student's confusion falls to zero and visible joins rise from 1.3/4.0 to
3.3/3.3. 97/97 tests, two new.

### Known, and deliberately not built
The same transcript is **lopsided in a way the tool cannot see**: the student places responsibility on
the creator, twice, while the platform she also defined takes a share of the revenue. The questioning
circled that nerve twice and asked the wrong party each time — it has no notion of the *parties* in a
proposal, only of words. Actor-level reading is the standing open question; it changes what the tool
anchors on, which is the class of decision that cost a week in v0.10.1, so it waits for a conversation.

## [0.11.1] — 2026-07-29

The first real test of v0.11.0 (a tester's two sessions, sent with written notes at 2 AM) found the
frame the metrics could not see, and three structural gaps. This release closes all of them.

### Fixed
- **The opener anaphora.** 22 of 24 questions in her sessions opened "When …" while both sameness
  metrics read clean — one compares four-word prefixes, the other drops stopwords; a one-word frame was
  invisible to each. The question now may not open with the word either of the two previous questions
  opened with: named proactively in the turn context, enforced in the guard (`questionOpener`,
  `banOpeners`). Measured on her real replies: **When 94→6–17%, consecutive opener repeats 88→0%.**
- **Join visibility.** Joins fired on 13 of 17 turns of her session and were visible in none — a
  steering block the model may ignore is not steering (the aim-block lesson, relearned). A join now
  must reuse at least one of the learner's content words from EACH quoted side (`mustHold`), enforced at
  the guard: **13–15 of 15 visible** on replay.
- **The dead hedging branch.** `conviction` was computed on the GOAL STRING — constant for an entire
  session, so answering "i think so / i feel like" changed nothing, which was precisely the experiment
  she had planned. It now reads sustained hedging across the last three replies and recovers when the
  hedging stops. Her epistemics are honoured in the lexicons: *"i think / i feel like"* are hedges;
  *"i noticed / i have noticed"* are INSIGHT — first-person evidence routes to acknowledgement, not to
  a commitment test.

### Added
- **Feature traversal** — her most substantial suggestion, with "feature" meaning a concrete thing in
  the learner's own account (the storefront, the flyers, the chat), never a product-taxonomy object.
  Among the learner's recurring concrete things the dwell anchor now prefers the LEAST-asked-about
  (coverage read from the stone's own past questions, replayed statelessly); early conversations tether
  to an untouched concrete word from the GOAL rather than drifting into the person's life; and when
  every named thing has had its questions, the stone does not re-enter one — it invites the learner to
  NAME another part that would help the people it is for. Only the learner adds to the idea's parts.
- **Warmth for the analytical student.** The `movement` gate is a lexicon of self-narrated insight
  ("realise", "actually", "oh") — a student who never narrates read 0.00 for 24 straight turns and the
  release's headline lever fired zero times. A second route now fires on sustained development
  (advancement ≥ 0.5 carried by a reply of ≥ 10 content words), with wording that must name the
  specific thing just added. Her replay: 0 → ~5 firings per session; the expressive route unchanged.
- **Conditional precision.** The pointed asks she requested ("which one?", "what exactly?", "the exact
  moment") return — gated on the session's own evidence (median ≥ 10 content words across the last
  three replies, no recent refusal), so a learner at a wordless moment never meets them. On the terse
  fixture: fired 0 of 41 turns; decline footing untouched.
- **The adaptive allowance** (`no turn cap — adaptive`). The fixed 40-turn day cap is retired: it
  bounded something that costs almost nothing (28 users, ₹37 of ₹12,000) and cut off exactly the long
  engaged sessions the pilot wants. The day control is now a ₹ share that BREATHES with the pool —
  2% of the remaining budget per user per day, clamped to ₹2–₹50 (`adaptiveUserDailyInr`): effectively
  unlimited while the pool is healthy, shrinking proportionally only if it depletes, with the lifetime
  ₹ ceiling absolute above it. The client turn counter hides in adaptive mode (the budget chip carries
  the day share); a self-hoster who wants a hard count sets `ZETIZETI_POOL_USER_TURNS` explicitly.

## [0.11.0] — 2026-07-29

A student's session of 28 July — *"i worked with my idea but it was not much helpful / it was just
circling back the question and something some bs / i guess it didnt get the project idea"* — ran on
v0.10.2, the build shipped the previous day to fix exactly that complaint. Replaying `readArc` over his
41 replies shows the arc did everything it was designed to do: all ten aims reached, both movements
traversed in order, the lap rising to 2 at turn 35. Across those forty questions, twenty-four asked
about *sound* and ten asked him to name the one particular sound at a threshold. The rotation and the
sameness were running on different axes.

The cause is that the aim arrives as a DIRECTION and the shape as a GRAMMAR, and neither displaces the
move just made — while every aim closes by binding the question to the learner's own words (#1). His
words were *sound, vacuum, trapped, silence, air*. Each aim, executed faithfully in his vocabulary,
produced another question about a sound at a threshold. Two aims prove it: at turns 31–32 the arc was on
`next` ("what would have to be made or tried FIRST") and produced *"What makes the person stop trying to
escape?"*; at 33–34 it was on `redraw` ("say in one sentence what you are now trying to do") and produced
*"what is the sound that finally makes them stay?"* Both were reached. Neither was executed.

The method core was never the browbeater. `corpus/method/clean-questioning.md` already contains a section
headed **"Never require the precise word"**, the question *"when you try to say it and the words don't
quite fit — what's there, that the words are missing?"*, and a section **"Open, don't only sharpen"**.
None were asked. `FORM_SHAPES[3]` — *"Ask for a particular: a thing, a moment, a person, a number"* —
contradicts that method note directly, and a bracketed imperative next to the question beats ninety-four
lines of resident prose on a cheap model.

### Changed
- **The aim block is no longer injected** (`server.mjs`). `readArc`/`aimBlock` stay exported and tested —
  the honest record of the 27 July attempt, and the material the dwell reader is built from — but they no
  longer steer the question.
- **The form rotation stays, and runs on `FLOW_SHAPES`** (`lib/nudge.mjs`) — `FORM_SHAPES` with its
  fourth shape replaced by one in the register Prayas set: *"not like talking to a judge but to a
  friend"*. Removing the rotation altogether was measured and rejected: it did not make the stone
  friendlier, it made it ask *"are you X, or are you Y?"* on 61% of turns and let questions grow to 38
  words. One tic was replacing another.

### Added
- **Succession** (`buildTurnContext` → `newMaterial`) — the question is built from a word the learner has
  just brought in for the first time. The student laid a trail of new material on nearly every turn (vacuum →
  no air → background sounds → anxiety) and the stone followed none of it.
- **Dwell** (`lib/arc.mjs` → `readDwell`, `APPROACHES`) — persistence is heat, not exhaustion. `arc.mjs`'s
  `spent` reads a reply with few new content words as a line that has stopped yielding, so a learner
  circling one thing is read as spent and rotated away from. Prayas, 28 July: *"the learner persisting
  with the same thing multiple times should be a signal — I think the student was searching for a way out, a
  breakthrough, not a browbeating."* What holds is the learner's most-returned-to word; what moves is the
  approach, and the approaches are the moves already written in `corpus/method/` that the July steering
  layer had no way to reach.
- **`validateOutput(text, { maxWords })`** — brevity as a condition of delivery. Built, measured, and NOT
  enabled: see below.
- **`isRedirect()`** (`lib/arc.mjs`) — reads a learner's in-chat redirect. Built, measured as unproven,
  NOT wired: see below.
- **`app/scripts/flow-probe.mjs`** — variant comparison against a play-acted student who is permitted to
  disengage, and a `--replay` mode that runs a variant against a real student's real replies. Every run
  appends to `docs/ops/flow-probe-log.md` and writes full transcripts to `docs/ops/flow-probe-runs/`.

### Measured, and rejected
- **Vantage from the corpus** — promoting a retrieved tension to the dimension the question opens. It
  removed particular-demands entirely (0%) but dropped uptake to 44%, below the control's 56%, and
  produced non-sequiturs: told *"i don't know - unable to put that into words"* it asked whether the time
  spent felt *"like a cost to be measured"*. The corpus-as-map idea is not dead, but standing in a tension
  pulls away from the learner's own material, which is the opposite of what was being built.
- **Brevity enforced in the guard** — at ≤20 words the guard passed 54% of turns, at ≤28 words 93%. It was
  also unnecessary: the flow build already produces shorter questions (16–18 words, two-thirds under
  twenty) than the baseline, for free.
- **Learner redirect heard in-chat** — the reader fires correctly, but treating a redirect as a re-draw
  re-anchors the enquiry to `locate`, and inside the winning combination it sat within run-to-run noise.
  that transcript contains exactly one redirect in 41 turns, so this fixture cannot measure it. Kept
  as an unwired function pending a fixture with several redirects.

### Added later the same day (evening — the association rounds)
- **Widening by associative value** (`lib/assoc.mjs`): the join — one question holding two things the
  learner said far apart and never together. Selector `open` ships: generous recurrence-valued joining
  behind protective gates. The Jung charge selector (`readCharges` — refusal, named articulation
  failure, contraction, correction, perseveration, insight) is kept selectable as an instrument; as
  targeting it was measured three times and bounced ~30% of its joins — charged material is resistant
  material — so Jung ships as TACT (corrected footing, quotability, repeat gate), not as aim. The
  spoken manner is gathered from Cummings (minimal connective, concrete handle, de-animation, oblique
  entry; analysis private in docs/ops/, nothing in-copyright ships — invariant #2).
- **Corrected footing** (`isCorrection`): a learner's "that's not what i meant" suppresses the steering
  and the next question takes up their re-assertion. **Repeat gate** in the guard: a question sharing a
  five-word frame with an earlier one is withheld and repaired (`validateOutput { avoid }`).
- **Two-axis scoring** (`scripts/flow-score.mjs`): ENGROSSING and MEANING-ARC, with per-third arcs.
  Full record: `docs/ops/flow-probe-log.md` rounds 1–4.

### Warmth first (29 Jul — the both-axes pass)
Analysing **1,938 question→reply pairs** across nine logged 20-round runs, rather than guessing another
variant, found one element that moves engagement and meaning the same way: a turn opening with a brief
line naming what is working draws a reply **15% above that conversation's own baseline** (plain turns:
−5%) and is refused **10%** of the time against **23%**. It is a lever, not a selection effect — the
reply *before* such a turn sits at +1%, and matched on turns where the learner was already warm it still
gives +19% / 7%. `acknowledge` had been sitting sixth in `decideNudge`, **behind** the three-turn
refractory, so any other nudge silenced the best element in the layer. Promoted above the refractory,
thresholds 0.3→0.15/0.2, with a one-turn gap of its own. Three testers had asked for warmth
independently; the measurement now agrees with them.

Two further findings from the same analysis, both shipped:
- **Brevity was the wrong instinct — there is a floor, not a ceiling.** Questions of ≤12 words are
  refused **26%** of the time against **16%** at 20–24 words, and the gap survives excluding the decline
  path (where short questions are correct) and excluding the warm preamble. A very short question is
  usually an under-specified one. `FLOW_SHAPES[0]` had demanded "twelve words or fewer".
- **Three of the six dwell approaches fail, in a pattern worth naming.** *What kind of* 43% refused,
  *makes possible* 34%, *anything else about* 27% (and the lowest insight measured), against *what would
  have to be true* at 15% with the best reply-lift and *what would you want* at 16% with the highest
  insight. The losers are the classic Clean Language felt-sense moves; the winners treat the material as
  a **design proposition**. Asked of a technical object, "what kind of X is that X?" produces *'what kind
  of "avoid" is that?'* — measured, refused half the time. This is a finding about
  `corpus/method/clean-questioning.md`, not only about that list.

Held, implemented and runnable but NOT shipped: **join spacing** (a join may not follow a join). It buys
a further 7 engrossment points for a further 8 arc points — a much worse rate than warmth's 9-for-7 —
and the simulated engagement axis cannot adjudicate it, since the deployed v0.10.2 tops that axis while
being precisely the build that student abandoned. `--variants=R` runs it.

### Result
On that student's own 41 replies, against the v0.10.2 baseline: interrogation-shaped questions (precision
demands + either/or demands) **32% → 7–17%**; questions that take up what the learner just said
**41% → 82–90%**; mean question length **21.0 → 17.9 words**; guard **100%**. With a play-acted student
free to disengage, dry replies **15% → 5%**. Every run is logged in `docs/ops/flow-probe-log.md`.

## [0.10.2] — 2026-07-27

Three purpose-built 20-round conversations — a fluent restater, a genuine developer, and a developer
whose vocabulary circles — run against the real model on the auth-less build. They were meant to verify
a semantic freshness channel. They killed it, and found three further faults underneath. The lesson the
version turns on: **structure beats detection wherever the detector is weaker than the pattern it is
chasing.**

### Added
- **A deterministic FORM rotation** (`lib/nudge.mjs` `formShape`, rendered as its own SHAPE block in
  `buildTurnContext`). Four question shapes cycle by turn, each forbidding the construction the last one
  invites, so no opener can survive two turns running. This is the arc's logic applied to the sentence:
  the repetition is *prevented*, not detected. Measured across 60 questions after the change —
  "If you were to" **0**, "the specific" **2** (was 11–13), 49 distinct three-word openers out of 60,
  mean length 15.6 words.
- **`lib/novelty.mjs` — the semantic freshness channel, SHADOW ONLY.** Computed and logged beside what it
  *would* have done, so the comparison `docs/ops/todo-inquiry-maths.md` asks for can be made on real
  transcripts. It does not steer, and the reason is in the module header at length.

### Fixed
- **The refractory was dead for every silent posture, and had been.** `turnsSinceNudge` only reset when a
  nudge carried a `surface` line to display; most postures carry none, so whichever silent branch matched
  fired every single turn. The old self-echo branch had been masking this by returning first. The server
  now emits the nudge event whenever a posture fires, `surface` null when there is nothing to show, and
  the client starts the refractory on it. `acknowledge` went from **15 turns of 20 to 6, properly spaced**;
  the layer is quiet by default again, as designed.

### Removed
- **The self-echo branch** (`lib/nudge.mjs` §0). Measured across the three runs, `selfEcho` ran 0.44–0.76
  with a mean of **0.58 in every one of them**, so it fired on 16 turns of 19 and its "escalation" on 17.
  It was not detecting that the stone had repeated itself; it was detecting that two English questions
  resemble each other in a hashed embedding space. Worse, standing above the refractory it pre-empted the
  rest of the policy — `acknowledge` reached a learner 3 times in 60 turns, `widen` once. The signal stays
  computed and watch-side.

### Measured — and this is why the semantic channel does not steer
Five candidate measures were built and tested against the fixtures. **None separates "the same idea in
new words" from "a new idea."**

| measure | restater | developer | verdict |
|---|---|---|---|
| whole-utterance nearest cosine | 0.430 | 0.394 | inverted |
| per-item EdgeSpan novelty | 0.444 | 0.353 | inverted |
| utterance-level EdgeSpan novelty | 0.713 | 0.751 | no separation |
| similarity-to-goal | 0.133 | 0.236 | inverted |
| goal-drift slope | −0.0055 | −0.0100 | too small, confounded by register |

Every one tracks vocabulary and register; the restater simply paraphrases with fresh vocabulary. The
per-item measure had looked right on the first fixture pair only because that student reused her *literal*
words, which the exact-string shortcut caught — semantics never entered it. MiniLM-class embeddings do not
carry propositional content, and word-level cosines sit on a ~0.2 anisotropy floor that `feltshift.mjs`
had already documented. **What protects a learner from the fault is therefore structural, not a detector:
no line of questioning may be held beyond four turns, so a restater still receives five different lines
across twenty turns.** The reported fault — seven turns on one axis — cannot recur whether or not anything
notices the restatement.

### Process note
`docs/ops/todo-inquiry-maths.md` already carried the rule this violated: *"Start as a shadow signal…
Do not wire it to steering until it has been watched."* It was wired to steering on one pair of fixtures.
The three runs that caught it are what the rule was asking for, done in the wrong order.

## [0.10.1] — 2026-07-27

A fix for the single-axis loop on the **enquiry** surface — the fault criticism mode had fixed on
16 July and enquiry never did. Siddhi's 26 July session (13 turns, seven of them restating one
question) is the fixture. The loop detector was not asleep: it fired on eleven of those turns and
each time issued *"keep the thread, vary the FORM"*, because the branch that decides between varying
the form and dropping the line reads **word novelty**, and a fluent student restating one idea in
eight vocabularies scores high on it every time. Verified on the auth-less local build against the
real model before commit, per the working rule.

### Added
- **`lib/arc.mjs` — the enquiry surface's dynamic arc.** Ten aims across three movements
  (*locate* → *press* → *land*), replayed statelessly from the transcript each turn (nothing stored;
  the ephemeral guarantee is untouched). The counterpart of `CRITICISM_POINTERS`, which enquiry never
  had: until now its only rotation was prose in the system prompt asking the model to move the angle,
  which is not a rotation but a request addressed to the party doing the circling.
  **Dynamic, not scheduled** — the session's length is unknowable in advance, so aims are held while
  they yield and released when they stop (2–4 turns), and movements advance on readiness in the
  learner's own replies. The same eight turns land in different places depending on what the learner
  is giving. **It does not end:** when *land* is spent the lap rises and the arc re-enters *locate*,
  where an aim must take up material introduced since its last visit.
- **`thinning`** (`lib/signals.mjs`) — the learner's replies contracting against the session's own
  median. The earliest legible sign a line is spent: a bored student stops writing before they start
  repeating. Releases the current aim; never surfaced, never scored.
- **`sustainedEcho`** (`lib/signals.mjs`) — `selfEcho` across a six-turn window, which answers what
  the three-turn reading cannot: whether the correction was already issued and refused.

### Changed
- **The arc owns the LINE; the nudge owns the FORM** (`lib/nudge.mjs` §0). Until the arc existed, the
  echo branch had to move the line of questioning as well, and decided by `advancement` — new words,
  which a fluent student produces while restating one idea. It now corrects wording only, and escalates:
  `sustainedEcho` (the same echo across six turns rather than three) says the mild correction was already
  sent and ignored, so the strong version names the actual tells and forbids them. Three 20-round runs
  showed what `selfEcho` really tracks — the stock opener ("When you say…", "If you were to…", "what is
  the specific…") recurring while the content moves — which is a fact about wording, not about whether a
  line is spent. After the change, "If you were to" appears once across 60 questions; mean question
  length 16.8 words. The old *"we've circled the same question — is this still the live thread?"* surface
  is removed: with the arc moving the line it would no longer be true.
- **A re-draw returns the arc to locating the new edge.** Only the learner changes the topic; carrying on
  pressing the previous line after someone has just said what they are actually trying to do is the tool
  not listening. Found in the 27 July run C, where a re-drawn edge was answered with a question about the
  sentence before it.
- **Retrieval exclusion widened from one turn to three** (`server.mjs`). With a discipline selected a
  student draws on a few dozen entries at three per turn; a one-turn exclusion let the same tensions
  return every other turn, so the aims rotated while the grounding beneath them repeated.
- **`buildTurnContext` takes an `aim`** alongside the posture — the line of questioning and the mode of
  asking are different things, and a felt event now holds the aim rather than competing with it.
- **Invariant #0's framing corrected in `CLAUDE.md`.** It claimed pending entries stay out of the live
  corpus and must not ground a learner's question. No code has ever performed that exclusion: all 265
  domain entries are indexed and retrieved, 231 of them `pending`. What `pending` marks is the
  **framing** awaiting sign-off; the citations under it are verified, which is what the curtain has
  always told the learner. A doc asserting an enforcement nothing carries out is the failure shape the
  corrections ledger names, so it is corrected rather than left standing.

### Tests
- `test/arc.test.mjs` — the first **sequence** tests in the suite. Every turn of the 26 July session
  decided correctly by its own rule and the session still failed, so these assert what a whole
  transcript produces: that the arc leaves its opening line, that no steer is reissued unchanged, that
  a sustained echo escalates, that a long enquiry raises its lap, and — after the 20-round runs caught it
  — that **the arc never runs backwards**. Two fixtures pull opposite ways: the loop that must be moved
  off its line, and Prayas's 24 July probe, a sharpening thread that must be left alone. 86 tests pass.

### Verified
- **Three 20-round conversations on the auth-less local build against the real model** (60 turns, guard
  clean throughout): a disengaging student, an elaborating one, and a mixed session with a re-draw at
  turn 11. The pacing is visibly driven rather than timed — the disengaging session traverses the whole
  arc and rolls into a second lap by turn 20; the elaborating one holds each line to its ceiling and is
  only reaching the landing at turn 20; the mixed one re-draws and starts locating again.
- **A non-monotone arc, found and fixed in that run.** `sustainedEcho` had been applied as a current-turn
  override on top of a stateless replay, so an aim advanced on the turn it fired and reverted on the
  next (press → locate → press). An override that is not part of the replayed history cannot survive a
  replay. Nothing is overridden now; the one current-turn input, a felt-shift event, may only *hold*.

### Known, not fixed here
- `advancement` still counts new WORDS. The escalation catches its failure deterministically, but the
  semantic measure that would fix it belongs with the Stalling Index work — **booked for 0.10.2**
  (`docs/ops/todo-inquiry-maths.md`).
- "the specific" survives as a wording tic: 11 occurrences across 60 questions, down from a heavier
  pattern but not gone.

## [0.10.0] — 2026-07-24

The felt-shift detector joins the live dialogue — the first working shard of Position 2 (*measure the
inquiry, never the inquirer*) in the shipped tool. Every behaviour was signed off on real-route
auth-less transcripts before shipping, per the working rule.

### Added
- **The felt-shift detector runs on every enquiry turn** (`server.mjs` ← `lib/feltshift.mjs`):
  watch-side, over the learner's own words, stone turns entering coverage unscored. Two event channels —
  SEM (a tethered cluster of new, edge-relevant material) and LEX (the words settling: an insight named
  without hedging) — each driving a short, signed-off **felt posture** that outranks the cadence nudges
  at the event moment (`lib/nudge.mjs feltPosture`, the single home; the probe imports it). Between
  events, the ordinary nudge layer breathes unchanged.
- **`feltEvent` / `feltWhy`** — additive fields on the `signals` SSE event: an observation about the
  articulation, never a score (invariants #5/#6 hold; the SSE contract's shape is extended, not changed).
- **Felt telemetry** on `/api/admin/usage` — counts + last-compute latency + backend liveness; no content.
- **Listen-first, warm-async boot:** the app serves immediately; the embedding model warms in the
  background (190 ms warm locally, ~4 s on a fresh container). Until warm — or if the model cannot load —
  felt turns are simply skipped and the dialogue is untouched.
- **`scripts/server-probe.mjs`** — the real-route auth-less driver (guest session → `/api/chat` SSE):
  the sign-off artefact for server-side changes.

### Fixed
- **A loader race that could poison the embed memo:** concurrent first calls during the model load
  previously fell back to 256-dim deterministic vectors and cached them beside 384-dim neural ones. The
  loader is now promise-cached and only genuine neural vectors are memoised.

### Measured
- Felt compute 25–45 ms per turn on the real route — inside the guard's existing buffering beat.

## [0.9.4] — 2026-07-24

The migration build: same behaviour as 0.9.3, new ground under it. Deployed to the `myplaceholder`
server (4 GB / 2 vCPU) ahead of the domain cut-over; blevn (2 GB / 1 vCPU, five apps, already swapping)
was measured and found too thin for the neural stack's resident footprint and per-deploy build cost.

### Changed
- **Base image `node:20-alpine` → `node:20-slim` (glibc).** Required: `onnxruntime-node` ships no musl
  binary and DLOPEN-crashes the process at runtime on alpine — the build succeeds, the breakage only
  appears live (caught in a local Docker gate, not in production). Never revert while these deps exist.

### Added
- **The felt-shift event detector** (`lib/feltshift.mjs` + 10 model-free tests incl. a log-det parity
  proof; calibration harness `scripts/feltshift-test.mjs`) — the measure behind Position 2, cracked in
  three formulations (the failures documented in-file): per-word coverage novelty (neural MiniLM,
  synonym-aware) × per-turn tether gate × SEM/LEX event channels. **Shipped UNWIRED** — nothing in the
  server calls it yet; it joins the dialogue as v0.10.0 after its own auth-less sign-off.
- `@huggingface/transformers` (pinned MiniLM, WASM-safe loader with deterministic fallback, memoised) —
  installed, inert until the wiring.

## [0.9.3] — 2026-07-24

### Added
- **The criticism sensed reading surfaces all three readings** — strict · balanced · generous — as a
  range, not just strict (`public/index.html`). The split-ratio canon's discipline: never a single
  authoritative number; the reader adjudicates the range. The three readings were already computed and
  sent; the curtain now shows them, framed still as "a sensed reading — not a score."
- **`feltShift` — a watch-side shadow signal** (`lib/signals.mjs`): a v1 composite indicator of
  enquiry-side edge-condensation (the vague-to-precise move, read off the learner's own words), in the
  signals payload but **driving nothing**. The first approximation of the felt-shift measure the position
  centres on; the rigorous version (re-pointing He et al.'s closed-form info-gain at edge-vagueness) is the
  next phase. Auth-less transcripts show it rising on a sharpening learner (0.41→0.72), falling to 0 on a
  stalled one — directionally sound, not yet a crisp per-turn event detector, and honest about it.

### Changed
- The `de-ai-cold-read` agent now renders **position notes in the MoVD voice** (Prayas's Museum of
  Vestigial Desire register), calibrated from the actual corpus.

## [0.9.2] — 2026-07-24

The signals move to embedding-space geometry, and the dialogue gains felt nuance — the "verified
foundation" increment. Every behaviour here was tuned against real auth-less transcripts (a live model,
no OAuth), not unit tests alone.

### Added
- **`lib/embed.mjs`** — an embedding layer with a deterministic, always-works backend (feature-hashed
  character-3-gram + word cosine; no model, no network, fully reproducible + auditable) and an optional,
  lazy neural MiniLM backend (WASM) behind the same interface. The deterministic layer ships active;
  neural is scaffolded but not installed, so the build stays light.
- **`scripts/dialogue-probe.mjs`** — the auth-less local dialogue test: the real engine (retrieval →
  signals → nudge → guard → live model) with no OAuth/tier shell, to show dialogue nuance before sign-off.
- **`scripts/signoff.mjs`** — the quick Gate-4 corpus sign-off tool (removes friction, never the human call).

### Changed
- **The Stalling Index is embedding-based.** `selfEcho` / `cycling` / `convergence` / `drift` compute over
  feature-hashed cosine, not Jaccard token-overlap — catching near-duplicate phrasing the old measure blurred
  (near-identical 0.84 vs varied 0.23).
- **The loop-break no longer derails an advancing learner.** When the learner brings fresh ground, a stone
  form-rut triggers *vary-the-form* (thread kept, no false "we've circled — shall we move?"); the genuine
  loop-break with its surface fires only when the learner has also stalled.
- **The warmth dial → "light encouragement."** It names what is *working in the inquiry* ("that distinction
  is doing real work"), aimed at the thread and never the person (invariants #5/#7 hold), and fires earlier —
  but still requires genuine insight, never hollow praise on fresh tokens alone.
- **Anti-blandness:** the system prompt pushes form variation — not every question a hypothetical reframe.

## [0.9.1] — 2026-07-24

The never-answer guard now **holds** rather than merely reporting — invariant #3 made true.

### Fixed
- **The guard enforces (`lib/guard.mjs`).** `validateOutput` / `validateCriticismOutput` had computed a
  verdict that no code acted on: the question streamed to the student first and was validated after, so a
  breach was reported in a collapsed panel and never prevented — and on the criticism surface the client
  assigned the verdict to a variable it never read. Now a turn is generated in full, **buffered**, checked,
  and **regenerated once** with the guard's own reasons fed back; only an accepted question is sent, and a
  breach surviving both attempts is delivered flagged, never silently.

### Changed
- **The question no longer streams token by token.** A question cannot be withheld after it has been read,
  so it is delivered whole after a beat — the deliberate price of the guard actually holding.

### Added
- **Empty-response backstop** — an empty generation is a breach like any other, so the same retry covers a
  provider blip or a cold local model; two empties end in a clear refusal, never a blank turn.
- **Guard telemetry** at `/api/admin/usage` — turns / repaired / flagged per surface (counts only, no
  content; invariant #8).
- 12 deterministic tests (`test/guard.test.mjs`).

## [0.9.0] — 2026-07-16

First formally versioned build. The post-pilot revision, from Siddhi's and Sourav's feedback.

### Changed
- **Question sameness fixed across both surfaces.** The anti-sameness machinery (self-echo watch,
  retrieval rotation) that the enquiry path gained in July now runs on the criticism surface too — it
  previously had none, and collapsed to one axis ("is this a verdict or a property?") every turn.
- **Criticism rotates its line of questioning** on a pointer budget (~3 questions per line, then
  advance): the verdict/blur move is now one aim among several, alongside design-reasoning lines
  (problem · verified-vs-observed · stakes · behaviours · need-vs-want · hero-hindrance).
- **Enquiry retrieval de-staleness** for the "bland tail" — rolling-window query + rotate-by-default
  with graceful cycle-back; each question pushed to be more concrete than the last.
- **Modes named by purpose**, in prompts and public copy: one to **develop** an idea, one to
  **stress-test** whether it holds. Criticism register softened from adversarial to alongside.

### Added
- A warmth dial: a movement-observation posture ("you got more specific just now") — never praise
  (invariants #3/#6 held).
- SemVer versioning aligned to git (`lib/version.mjs`, `/api/version`, build stamp in the deploy image).
- 15 deterministic regression tests (`test/revision.test.mjs`).

### Fixed
- Composer starts taller (a tester found the initial text box too small).

_Prior builds (first production deploy 10 Jul; ephemeral pivot + two-tier keys 11 Jul; criticism
surface live + first loopiness fix 13 Jul) predate formal versioning and are not tagged._
