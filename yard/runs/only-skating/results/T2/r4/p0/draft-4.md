# T2 r4 p0, draft-4: the story, drafted fresh

Stage T2 (story, cast and world) of `only-skating`, round 4, a again round, seat draft-4. Written blind on
2026-12-19. Paths are from the lane's root or the run folder.

**The draft:** `docs/yard/only-skating/story/draft-4.md` in the gameplay lane. It replaces this seat's round 2 draft at
that path. No other file in the lane changed: no code, no bible, no test.

## What the draft is

The owner liked the intro and the story, called it a bit incoherent, asked for a more sinister bargain, an Act 4 with
Velvet, four gods for the four kinds of trick, and Scuff as a grown woman. The draft keeps the story he played and does
those things.

- **It hangs together (LN578, LN592).** Section 1 of the draft lists nine places the story broke, each with its mend.
  The main ones: the villain now acts on Scuff for a reason heard in play (Velvet sells to whoever is in a skater's
  way, so the skater will need the gods, and in Act 4 the gods offer to let her come down if she brings them Scuff);
  the unseen rule that billed Velvet for every debt let off is dropped; Velvet's past is told one way; the lord's
  purchase in Act 3 comes due; every fight opens on words, since the five that opened on a picture opened on nothing.
- **Four gods (LN624).** Mercy (slaughter, spin), Patience (rot that outlasts, grind), Joy (excess, flip), Hope
  (schemes, Hands): kind names skaters gave them. Each god's sign is its kind's symbol everywhere (LN617). Each boss
  bought one god's blessing from Velvet; Velvet's own curse is Hope's.
- **More sinister (LN577).** Words: each god speaks its own offer, as if it knows her ("they hurt you. wouldn't you like
  to hurt them back?"). Look: while she owes a god, its sign shows on her, small and wrong. What it does: the price is
  taken back in the coin the blessing gave, as Wheels lost her legs for speed and Velvet the ground for never falling.
- **Act 4, *Private Collection* (LN613, LN614, LN620 to LN622).** The gods take the park the lord hid as his price.
  Velvet asks Scuff in with Scuff's own words from the pool. The pump room is the Rest, with the last two blessings.
  In the Last Park Velvet falls in a turn and stands at 1 health because she cannot fall. Hit again, her shadow stands
  up as the Receiver; Scuff fights it with the line she said for Nibs: "Put her down. I'm right here." Beaten, Velvet
  touches the ground and asks for a hand. The secret ending, *Free and Clear*: with all eight blessings free and
  clear and the 8x4 landed at her 1 health, Talk her down replaces the last hit; they kiss; she flies a drop ship of the
  Unbending and tells them she doesn't land.
- **Scuff in her twenties, small and slight; Velvet a woman (LN629).** "Kid", "child" and "young lady" are gone.
- **The feats by act (LN611)** told in play by one new string, "we've seen that.", beside the owner's line.

## What was carried, what was dropped, and why

**Carried unchanged:** the description, the title, the intro's three pictures and four lines, the call, the cast and
their wants, the fifteen parties, the three places, every Act 1 to 3 spine scene but small edits, every pool piece but
five ways in, the optional tricks and their pay, the tips, the follow-ups, the loss pictures of Acts 1 to 3, and the
liked lines ("Put him down. I'm right here.", "Leave it. This one stays.", "Can you give me a hand?", "Your go, Nibs.").
Nothing the owner did not name is dropped but what the change needs.

**Changed:** Velvet's pronouns and "kid" (LN629); Velvet's Act 2 line, to say why she sells to the bosses; her "I can't.
That's where I fell." at the pool; Act 3's old ending pictures 1 to 3 become Act 3's closing, since Act 4 follows; the
gods' strings, now one voice a god; five ways in, from pictures to words; three party glances, for round 3's referee
(data 7); the opening stash holds three things (LN545).

**Dropped:** *Other People* (Velvet billed for debts let off, by a rule no screen showed); *Still Skating* (Act 4 ends
her story in play); the gods' old lines; "the dark gods are never named" (LN624 names four; they still have no colour
or number).

## Checks run

| Check | Result |
|---|---|
| `belongs.py check` over the draft | Only founder-19, on the parity table's own row names (Create-A-Skater, Create-A-Park), as in round 3's synthesis |
| `names.py search` on 13 new names, into the seat's own copy of the research folder | All searched; MusicBrainz did not answer for two. The lane's `names/searched.json` is untouched, for the synthesis |
| `names.py check` and `lint` on that copy, over the new names and the cast | Exit 0 |
| `pnpm yard check --stage T2 --game only-skating`, in the lane | 16 of 17 pass, all five gates; `story.seams` (advisory) fails on the pack's seams, as in round 3. The bible is unchanged, so this reads round 3's story, not the draft |

Not run: the game's tests and the client's suite. The draft changes no file they read.

## Late notes

Read at the start, at each append to my notes, and before finishing: 201 rows, LN257 to LN629, unchanged throughout.

| Row | Status | How, or why |
|---|---|---|
| LN257 | not mine | The game was started at T0. |
| LN258 | taken | Every place is the grim dark far future at war, and she is on a board in every picture (5.1, 5.2). |
| LN259 | taken | The Levy want her loot and call it booty; Tolley follows her to the Deep End and writes it off in Act 3's closing. |
| LN260 | taken | The Greedyguts want to eat her; the Cook is Act 2's boss, unchanged. |
| LN261 | taken | Lord Alabaster wants her off every ground he counts as his; the park he hid is Act 4. No lawn. |
| LN262 | taken | Blessings chosen at the stash and every Rest, given first, collected in the coin they were given (6.5). |
| LN263 | taken | T3's rule; the story tells the way out as feats the gods have not tired of, growing by act (6.5). |
| LN264 | taken | His line to the letter, in his lower case, dated, said each time a feat lets a debt go (8.6). |
| LN265 | not mine | A verdict on risk, placed at T1. |
| LN266 | taken | No name, design, colour, number or mark of the theme's setting; belongs.py check over the draft and names.py on the new names (section 10). |
| LN267 | not mine | T1's, and the finish is T6's. |
| LN268 | taken | No notice anywhere in the draft. |
| LN269 | taken | Five tropes, each known at a glance; the knights made broad (5.3). |
| LN270 | taken | The collector is Lord Alabaster; no line names the theme's. |
| LN271 | not mine | T1's. |
| LN272 | not mine | T1's. |
| LN273 | taken | Fifteen parties and four named gods; a sixteenth offered to T3 (5.3, 12). |
| LN274 | taken | Every party and god a role under the game's own name; the owner's quotes in the draft are bracketed where they hold the setting's words. |
| LN281 | taken | The knights stay on three pictures every run sees, and fill the drop ship in the secret ending; LN281's barred cues handed to T6 (12). |
| LN282 | not mine | T7's. |
| LN283 | taken | One drop into the Deep End; Scuff's board whole all run (7.3). |
| LN314 | not mine | T7's. |
| LN315 | not mine | T3's row; the story does not hold it. |
| LN316 | not mine | T3's row; the story does not hold it. |
| LN317 | taken | The offer lets her take any shown, or none (6.5). |
| LN318 | not mine | T3's row; the story does not hold it. |
| LN319 | not mine | T3's row; the story does not hold it. |
| LN320 | not mine | T3's row; the story does not hold it. |
| LN321 | taken | The offer stays one she may refuse, with a refusal line an act (8.6). |
| LN322 | not mine | T3's row; the story does not hold it. |
| LN323 | not mine | T3's row; the story does not hold it. |
| LN326 | not mine | T3's row; the story does not hold it. |
| LN324 | not mine | T3's row; the story does not hold it. |
| LN325 | not mine | T3's row; the story does not hold it. |
| LN327 | not mine | T3's row; the story does not hold it. |
| LN329 | not mine | T7's. |
| LN331 | not mine | T7's. |
| LN343 | not mine | T7's. |
| LN344 | not mine | T4's row; the story does not hold it. |
| LN345 | not mine | T4's row; the story does not hold it. |
| LN346 | not mine | T5's row; the story does not hold it. |
| LN347 | not mine | T5's row; the story does not hold it. |
| LN348 | not mine | T5's row; the story does not hold it. |
| LN349 | not mine | T5's row; the story does not hold it. |
| LN350 | not mine | T5's row; the story does not hold it. |
| LN351 | not mine | T5's row; the story does not hold it. |
| LN352 | not mine | T5's row; the story does not hold it. |
| LN353 | not mine | T5's row; the story does not hold it. |
| LN358 | taken | Every new name searched with yard/tools/research/names.py, into the seat's own copy (section 10). |
| LN361 | not mine | A1's row; the story does not hold it. |
| LN369 | not mine | T7's. |
| LN372 | not mine | T7's. |
| LN373 | not mine | T5's row; the story does not hold it. |
| LN391 | not mine | A3's row; the story does not hold it. |
| LN392 | not mine | A6's row; the story does not hold it. |
| LN393 | not mine | A1's row; the story does not hold it. |
| LN396 | not mine | A6's row; the story does not hold it. |
| LN397 | not mine | F3's row; the story does not hold it. |
| LN398 | not mine | A6's row; the story does not hold it. |
| LN404 | not mine | T7's. |
| LN406 | not mine | G2's row; the story does not hold it. |
| LN407 | not mine | G1's row; the story does not hold it. |
| LN410 | not mine | J2's row; the story does not hold it. |
| LN492 | not mine | Where builds run: no stage's row. |
| LN493 | not mine | G1's row; the story does not hold it. |
| LN494 | taken | Every new line read aloud against the voice page; none joins three clauses on 'and' or ends on a saying (section 13). |
| LN505 | taken | The build's faulted lines stay out; no cut line is put back. |
| LN506 | taken | No line in the faulted manner; the gods' new lines are short and plain. |
| LN495 | not mine | T4's row; the story does not hold it. |
| LN496 | not mine | T7's row; the story does not hold it. |
| LN497 | taken | No trick is renamed, beyond LN600's Hands. |
| LN498 | taken | Every kind's four of a kind lets a debt go in Act 1, as the 720 does (6.5). |
| LN499 | not mine | T3's row; the story does not hold it. |
| LN500 | taken | No line speaks of a bail that loses the line (6.8). |
| LN507 | not mine | T3's row; the story does not hold it. |
| LN501 | taken | Riding on keeps every trick and costs health (6.8). |
| LN502 | taken | Nothing in the story makes a ride a penalty to step round. |
| LN503 | not mine | T7's row; the story does not hold it. |
| LN508 | not mine | T7's row; the story does not hold it. |
| LN504 | not mine | A3's row; the story does not hold it. |
| LN509 | taken | Ultimate is the word for four of a kind, in 6.5 and the screen marks. |
| LN510 | not mine | T3's row; the story does not hold it. |
| LN511 | not mine | T3's row; the story does not hold it. |
| LN512 | not mine | T3's row; the story does not hold it. |
| LN514 | not mine | T3's row; the story does not hold it. |
| LN513 | not mine | T3's row; the story does not hold it. |
| LN515 | not mine | T3's row; the story does not hold it. |
| LN516 | not mine | The hosted ask: no stage's row. |
| LN517 | not mine | The session's Codex: no stage's row. |
| LN518 | taken | Four grimdark places with ground and light; no screen led by orange (5.2). |
| LN519 | taken | Each trope's weight, the knights broad (5.3). |
| LN520 | taken | Every weapon reads as a weapon; nothing household in a hand. |
| LN524 | taken | The Attendants hold staves with a lit blade, unchanged. |
| LN521 | taken | Every kind has its god, its sign and its Ultimate; the depth is T3's. |
| LN522 | taken | The 720 is one Ultimate of four, and the feats of Acts 2 to 4 mix kinds. |
| LN523 | taken | Velvet's 'like a seven-twenty' gives an example of a class; the four gods build the whole class. |
| LN525 | taken | The gods and feats are built for every kind, never for spin alone. |
| LN526 | not mine | T6's row; the story does not hold it. |
| LN527 | not mine | T7's row; the story does not hold it. |
| LN528 | not mine | T7's row; the story does not hold it. |
| LN529 | not mine | T3's row; the story does not hold it. |
| LN531 | not mine | T3's row; the story does not hold it. |
| LN530 | not mine | T3's row; the story does not hold it. |
| LN532 | not mine | T3's row; the story does not hold it. |
| LN533 | taken | Read as one rule with LN498, LN509, LN521 and LN522 (6.5). |
| LN534 | taken | The description says one thing, unchanged. |
| LN543 | taken | The quoted hook is in no line of the draft. |
| LN535 | taken | The description is his sentence, to the letter (section 2). |
| LN536 | not mine | T7's row; the story does not hold it. |
| LN537 | not mine | T7's row; the story does not hold it. |
| LN538 | not mine | T3's row; the story does not hold it. |
| LN539 | not mine | T7's row; the story does not hold it. |
| LN540 | not mine | T3's row; the story does not hold it. |
| LN541 | not mine | T1's row; the story does not hold it. |
| LN542 | not mine | T3's row; the story does not hold it. |
| LN544 | not mine | T3's row; the story does not hold it. |
| LN545 | taken | The opening stash holds three things drawn at random, of which she takes one (6.4). |
| LN546 | not mine | T3's row; the story does not hold it. |
| LN547 | not mine | T4's. The draft keeps the mend for T4: a fork of first fights on row 1 (6.3). |
| LN548 | not mine | T4's. The draft gives every fight a spoken way in for the pack to place (section 7). |
| LN549 | not mine | T4's. The tips point at a hard fight she can still reach, or pay coin (7.1, 7.2). |
| LN550 | not mine | T4's, in files no player reads. |
| LN551 | not mine | T3's; the draft's stash says three, as LN545 asks. |
| LN552 | not mine | T3's; the two hard fights and the sixteenth party are offered again (12). |
| LN553 | taken | The three glances moved: the knights broad, the Wrights in soot grey, the Huntsman with wheels on his belt (5.3). |
| LN554 | not mine | T7's. |
| LN555 | not mine | T7's. |
| LN556 | not mine | T7's. Of its three lines, the Act 3 offer is replaced by the gods' own lines. |
| LN557 | not mine | T5's. |
| LN558 | not mine | T3's row; the story does not hold it. |
| LN581 | not mine | T3's row; the story does not hold it. |
| LN559 | not mine | T3's row; the story does not hold it. |
| LN560 | not mine | T3's row; the story does not hold it. |
| LN582 | not mine | T3's row; the story does not hold it. |
| LN561 | not mine | T3's row; the story does not hold it. |
| LN583 | not mine | T3's row; the story does not hold it. |
| LN562 | not mine | T3's row; the story does not hold it. |
| LN584 | not mine | T3's row; the story does not hold it. |
| LN563 | not mine | T3's row; the story does not hold it. |
| LN564 | taken | The blessings stay, theme and all, with named gods; the mechanic is T3's, with the draft's wants (12). |
| LN565 | not mine | T3's row; the story does not hold it. |
| LN585 | not mine | T3's row; the story does not hold it. |
| LN586 | not mine | T3's row; the story does not hold it. |
| LN566 | not mine | T3's. The draft does not have a beaten Bailiff simply take the blessing (6.6). |
| LN587 | not mine | T3's row; the story does not hold it. |
| LN567 | taken | Every buyer shown is worse for it; only a deck in order reaches the secret ending (6.5). |
| LN568 | not mine | T3's row; the story does not hold it. |
| LN569 | not mine | T3's row; the story does not hold it. |
| LN570 | not mine | The session's reading of his runs. |
| LN571 | not mine | T5's row; the story does not hold it. |
| LN572 | not mine | T3's row; the story does not hold it. |
| LN588 | not mine | T3's row; the story does not hold it. |
| LN573 | not mine | T3's row; the story does not hold it. |
| LN589 | not mine | T3's row; the story does not hold it. |
| LN574 | not mine | T3's row; the story does not hold it. |
| LN590 | not mine | T3's row; the story does not hold it. |
| LN575 | not mine | T5's row; the story does not hold it. |
| LN591 | not mine | T5's row; the story does not hold it. |
| LN576 | not mine | T3's row; the story does not hold it. |
| LN577 | taken | 6.5: the gods' words, her signs and the price in its own coin; Velvet's Act 2 sale. |
| LN578 | taken | Section 1: nine places the story did not hang together, each mended; the intro and story kept. |
| LN592 | taken | Section 1, read against the story as played. |
| LN579 | taken | Velvet's curse stands, is explained once at the pool, and ends the story. |
| LN580 | taken | Velvet does tricks and never lands (6.8); the secret ending has her use the curse. |
| LN593 | not mine | T7's row; the story does not hold it. |
| LN596 | not mine | T7's row; the story does not hold it. |
| LN594 | not mine | T3's row; the story does not hold it. |
| LN595 | not mine | A question to the session's reading of his play. |
| LN597 | not mine | T3's. The offer is refused by its control or by moving on; the gods answer either way. |
| LN598 | not mine | T3's cards. Each kind has its god as identity in the story. |
| LN599 | not mine | T3's row; the story does not hold it. |
| LN600 | taken | Hands is the fourth kind, Hope's. |
| LN601 | not mine | T3's row; the story does not hold it. |
| LN602 | not mine | T3's row; the story does not hold it. |
| LN603 | not mine | T3's. The two relics he likes are named in the hand-off (12). |
| LN623 | not mine | T3's row; the story does not hold it. |
| LN604 | not mine | T3's rule; Mercy's kind is the damage kind in 3.2. |
| LN605 | not mine | T3's row; the story does not hold it. |
| LN606 | not mine | T7's row; the story does not hold it. |
| LN607 | not mine | T3's rule; Patience's kind is the blocking kind in 3.2. |
| LN608 | not mine | T3's row; the story does not hold it. |
| LN609 | not mine | T3's rule; Hope's kind keeps her on the board, and holds Velvet up. |
| LN610 | not mine | T3's rule; Joy's kind keeps the line in 3.2. |
| LN611 | taken | The feats by act in 6.5, told in play by 'we've seen that.' |
| LN612 | taken | Two blessings an act, eight a run, the last two at the pump room (6.5). |
| LN613 | taken | Act 4: one Rest, then the Last Park the lord hid, Velvet its boss (7.4). |
| LN614 | taken | Velvet falls in a turn; the last two blessings at the pump room just before (7.4). |
| LN615 | not mine | T3's; the story says the screen counts what is left to land (6.5). |
| LN616 | taken | The Last Park favours every kind, and a spot's mark is the kind it favours (6.1, 12). |
| LN617 | taken | A god's sign is its kind's symbol, the same everywhere (3.2). |
| LN618 | not mine | T3's row; the story does not hold it. |
| LN619 | not mine | T3's row; the story does not hold it. |
| LN620 | taken | Beaten once she stands at 1 health because she cannot fall; hit again, the Receiver comes out of her shadow (7.4). |
| LN621 | taken | The secret ending's condition, as given, in 7.4 and 12. |
| LN622 | taken | Free and Clear: talked down in place of the last hit, a kiss, a drop ship carrying the Unbending (7.4). |
| LN624 | taken | Mercy, Patience, Joy and Hope, each with its kind, sign and voice; a blessing is its god's (3.2). |
| LN625 | taken | Taking a blessing is shown as usually a trap; the secret ending is the hard road (6.5). |
| LN626 | not mine | T5's row; the story does not hold it. |
| LN627 | not mine | T3's row; the story does not hold it. |
| LN628 | not mine | T3's row; the story does not hold it. |
| LN629 | taken | Scuff a young woman in her twenties, small and slight; Velvet a woman; 'kid', 'child' and 'young lady' gone. |

## Decisions

Each is in the draft's section 14 with its overrule. In short:

- The four gods are named Mercy, Patience, Joy and Hope, kind names skaters use. Alternative: names that say what
  each is, or none. Hope sits on one word of the theme's schemer's domain, which is the owner's.
- Each boss bought one god's blessing from Velvet; Velvet's curse is Hope's, which makes her 1 health Hope's Grip.
- Velvet sells to whoever is in a skater's way, so the skater will need the gods; her want is to come down, and the
  gods offer it for Scuff.
- The thing in her is the Receiver, her shadow stood up, teased in pictures every act.
- The last park is the one the lord hid, taken by the gods as the price of what he bought in the pool.
- Act 3's ending pictures become its closing; Act 4 ends the run.
- "The Emperor's Own Groove" is kept as the owner's name; the empire's emperor is never seen or drawn.
- Act 4 has no page and no pool, and its Rest costs no fight (LN613; WORDS rule 8).
- Every fight's way in is spoken.

## Done

The story is drafted whole in `docs/yard/only-skating/story/draft-4.md`: hook, three titles and the pick, the villain
and every boss's reason, the cast, four places, the four gods, the run between fights, four spines and three pools,
four sample runs, the intro, three seams, two endings and the loss, the screen list against both parity tables, and
every new name searched and checked.

## Open

- The new names are searched in the seat's copy only; the synthesis writes what it keeps into the lane's
  `names/searched.json`.
- The bible, the screen marks and the story tests are the synthesis's to write from whichever draft it takes.
- The mechanic under the gods, the feats, Velvet's fight, the Receiver and the secret ending's condition is T3's
  (draft section 12); the Act 4 shape and the endings by run fact are T4's.
- No cold reader has read the new lines.
- Asks open from before, not taken here: `T2-client-pins`, `T2-client-follows`, `T2-lane-art`, `T2-close-picture`,
  `T2-party-mark`, `T2-tip`, `T2-ending-by-fact`, `T7-story-ids`, `T7-home-order`.
