# Toys: the base, and the ink

Worktree ~/wt/toys (branch pelagic/toys). Source: yard/games/pelagic/toys/.

## State
- base: committed, played at both sizes by mouse and finger, no error, no request
- ink: done and committed (toys/ink/index.html), played at both sizes by mouse and finger

## How to use the base (toys/base/)
All commands from yard/.
- A toy is a folder toys/<name>/ with `main.tsx` that calls `mount({name, backdrop, start, ...})`. Smallest example: toys/bare/main.tsx.
- Build: `node games/pelagic/toys/build.ts <name>` writes toys/<name>/index.html, one file (about 1.3 MB). Types: `node_modules/.bin/tsc -p games/pelagic/toys/tsconfig.json` (2 s).
- Look: base/look.ts plays the built page with a real mouse or finger and takes pictures. Time stands still but while something moves or `run(secs)`:
  `const t = await open("bare", "desk" | "phone", "/tmp/shots"); await t.take(t.card("krill")); await t.move(t.water(700, 420)); await t.shot("held"); await t.drop(); await t.press("undo" | "end-turn" | "start-again"); await t.said(); t.errors`.
  Spots: `card(key, n)`, `fish(name, n)`, `kin(n)`, `water(x, y)`. It waits for the shared browser slot; that is normal.
- base/fight.ts is the made-up fight and its rules: plain data `Fight<X>` (`x` is the toy's own state), `Run` (does things to a copy and lists what happened: join, sink, hurtKin, hurtHunter, sweep, drop, vent, done), `playCard`, `endTurn`. What is shown before letting go IS the run that then happens.
- base/cards.ts: the pool's cards with the few lines each does. `addCards({key: CardDef})` for a toy's own cards or bodies.
- base/plain.ts: `fightOf(setup)` makes a fight from lists of card keys; `plain()` is one ready made.
- base/table.ts `Toy<X>` is what a toy may give:
  - `over(t, card, at)`: what a held card would do where it is: a `Way {key, word, run, lead?, hint?}`, null for nothing, undefined for "as any card" (laid, cast, joins). `key` must change when the outcome changes. `t.under(at, "foe" | "follower")` says who is under the card. `hint: true` = shown by the toy's own painters, the numbers stay.
  - `out(f)`, `poseOf(t, uid)`, `back(f, uid)`: cards kept out of the hand (in an arm, aboard a host): still cards, can be dragged from there.
  - `closing(f)`, `opening(f)`: the fight as END TURN takes it, and as the next turn starts.
  - `tick(t, scene, dt)`, `under(g, scene, t)`, `over_(g, scene, t)`, `front(g, scene, t)`: every frame, and painters under the animals, over them, and over the cards. Units: the stage's (1728 by 694 at a desk; the same numbers on a phone). `figure(actor, fig, scene)` changes an animal's figure or takes it away (null) so the toy paints it. `may(f, id, order)` forbids an order.
- In a painter: `s.actor(figOf(x))` has x, y, w, h of an animal as drawn now; `t.held` (card, at, way, run), `t.playing`, `t.did`, `t.clock`.
- UNDO is a stack of whole fights, so whatever is in `x` is covered. END TURN empties it (cards were drawn).
- Not used from the real game: water.tsx, fight.tsx, stage.tsx (tied to the engine's observation and store); numbers.tsx, hand.tsx, page.tsx and stage.tsx draw the same things again. Used as they are: board/{scene,draw,cast,sea,live,stand,pins,measure,skin-paint}, layoutOf, slotsOf, the shell's Card, Glyph, theme.
- Stand-ins: Orange Roughy wears the lancetfish's body, King Crab the hairy crab's.

## Ink: decisions
- Rule in ink/rule.ts (pure): `need`, `free`, `give` (into an arm; the last one pours), `back`, `closing`, `opening`. A card in an arm is a step in UNDO; the last one's step is called "Ink".
- Arms: at rest their curled ends stand over her head, one for each card the next ink takes; asleep and dimmed once she has inked, with the one more already there. A card held: they reach. Over her: the card snaps into the nearest free arm (so it does not cover her), its colour runs down it.
- First of several cards: only a faint sign of what is coming, no number on the page changes. Last card: the full preview, the same run as what then happens.
- No colour: three marks above her arms; which one the card is nearest is the colour.
- Drift's part of the cloud stays near her and draws together into the ghost; Glow's and Heat's go over the board. The ghost is not sent to guard by itself: it leans toward the heaviest open strike until touched. It may not eat.
- A dazzled hunter's lane is drawn at 0.56 of its width (the water's own width rule hardly narrows 14 to 7).
- A held fish-stir is stopped while a card is in the hand (base/table.ts).
- Backdrop bg.sparks.fight. Fight: hunter 90 hp, strikes 14 7 20 9 26 12 32 15 38; Maren 28/46.

## Ink: checked
- 299,162 previews and turn ends against what happened, by random play of the same functions outside a browser: equal. (Before the last change of the fight's numbers; the rules have not changed since.)
- By real pointer events in the browser, Maren's and the hunter's life raised so that it lasts: one play of 9 turns with a mouse, four of 8 or 9 turns with a finger. Every number shown was the one that came; no error, no request.
- On a phone a card grabbed in the first 0.2 s of a turn, while it still flies in from the pile, can be missed.
- Simulated players: careless wins 8 of 24 with ink, 0 of 24 without; a fair one 16 of 24 and 13 of 24; about 9 turns a fight.
- Not checked: a real phone, real frame rate (this machine draws in software).

## Mend after the stranger's play (07:45)
Plan, in order:
1. Arm tips left floating (front canvas), arms standing when she dies, her standing up again at 0. 
2. At rest: card-shaped empty places in her arms (as many as the next ink takes), her arm answers a card looked at; the three choices as pictures of what they do, in the arm's place, only when a card of none is near; places fan to the left, off the attack sign.
3. After the ink: she holds a card off (no play for mana on her body), places shut until next turn.
4. A follower's own card on hover / long press; +1 on plates; the strike's number on its run where it is not the plate's.
5. Cloud: a front that passes, not a cover. Phone: mana, names, marks answer above the screen's edge.
Shares the worktree with guests' and seventh's makers: base edits small, additive, committed at once.
- Floating tips: Chromium's software canvas drops a frame that only clears (old headless shell, reproducible: /tmp/ink2/tup.mjs); base/stage.tsx draws one unseen speck. Done, committed.
- (08:20) Built, not yet committed: place.ts (the empty card places, the three choices as pictures), read.tsx (a follower's card on hover / tap), arms.ts (places held, asleep with shut places), cloud.ts `out` passes as a wave, main.tsx. Base: hand.tsx (phone hand uses the ink button's room, names whole), page.tsx (phone's mana counts, no frame round END TURN), numbers.tsx (food number clear of a held fish), table.ts (`looked`, nobody rises once it is over).
- Scripts: /tmp/ink2/s1.ts s2.ts s3.ts (desk|phone), pictures beside them. The browser slot is shared: runs wait minutes.
- Desk s1, s2 looked at: right. To look at: phone s2, s3 both.
- Rule check again (/tmp/ink2/sim): 11,368 previews equal; careless 8 of 24 with ink, 0 of 24 without.
- (08:30) All of it committed. s3 and s5 looked at on both forms: a kin that blocks Hatchetfish lets go under the flash (90 to 88), one, two and three arms, a card refused after the ink stays in the hand, UNDO of a three-card ink gives the board back, death and starting again. Found and mended: the new ghost's lean carried its 0/3 onto Maren's life; it now strains 15 units, no further.
- Running: /tmp/ink2/s6.ts (random hands, time held, what was promised against what came), then s7 (the lean) on the last build.
- (08:55) Finished. Last build equals the committed one. Random hands on the page: 110 deeds with a mouse, 45 with a finger, 24 turns ended, 9 falls and new starts, 50 refusals: no card lost, no promised end number that did not come, no error. A win by ink on a phone and starting again: right. The ghost's 0/3 on her life: 0 px over a whole breath at a desk (Hatchetfish's plate touches the bar's frame by 1 px on a phone: client/board/stand.ts, not ours).
- For the lead: phone with 4 or 5 followers still crowds plates (shelter in client/board/stand.ts); frame rate on a real phone not seen.
