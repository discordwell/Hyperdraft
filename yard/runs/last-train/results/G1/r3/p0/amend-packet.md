# G1 r3 p0, amend-packet: the packet amended for the pictures that kept failing

The art is the Codex agent's (LN374, LN375; BRIEF 5.44, 5.45). This round painted nothing. It found why the failing
pictures fail, amended the packet and the art tables' words so a repaint comes out right, handed the changed words
on, and ran the art check on the pilot again. Codex's sign-in answers again, so the handoff can be painted.

## Why this round opened

r2's gate passed every gate check. Its stage end was refused on `run.stage-end` alone: 311 `path.outside` faults and 2
`check-file` faults (`run/results/G1/r2/stage-end.log`). Every one is a trunk file (delve, core, sim, shell, wiki, two
harness checks), not this lane's work. The gate merges both the local trunk and the remote's trunk into the lane. The
end then reads its diff from the merge base with the local trunk alone, which then lacked the remote commits the gate
had merged. Read from the current trunk, the lane's committed head has no guard fault: 68 files, all in the graphics
lane's paths. Ask `G1-end-trunk-base` (harness) names the cause in `yard/harness/run/stage.ts`. If the remote trunk
gets ahead of the local one again at this round's gate, the end will be refused again the same way.

## The pictures that kept failing, and why

| What fails | Cause, measured |
|---|---|
| The cast's chroma, 20.0 against the references' 6.0 to 19.1 (art.vibrancy, every round) | The 22 cars of a strong paint (lemon, azure, jade, ash) were painted with the whole machine in that paint. Their 44 pictures average 24.8. The bone and bare cars average 12.8, and the foes, people, engines and bosses 18.8. |
| r2's fix for it | r2 reworded only the three lemon cars. Repainted at 15 to 18, those six pictures leave the cast at 19.09 to 19.23. That is not enough. |
| Headbutt's car out of outline on Over the Moon's rim (art.outline), and Brace's holes | The words of every car on the bare flatcar asked for "the rail along the top of the flatcar's sides", and the bare flatcar has no rail. All 44 of Codex's pictures of these 22 cars have a painted bar floating over the deck, with a slit of background about 3 px tall under it: 412 to 2,532 clear pixels in each picture. The bare flatcar itself has none. |
| Gold on eight cars (a breach of the core block's "no gold, no brass") | "A round lemon boss", "a lemon grip", "a lemon base" and "a lemon seal" came out mustard gold. They also put Heat's paint on cars that strike, bring cards or burn Cinders. |
| `bust.ox` and `bust.stoker`, which the coverage check asks for (every round) | The art tables had no words for the two people who speak at the seams. Every handoff listed both as waiting for words, so they could never be painted. |

## The amendment

- **The packet** (`yard/games/last-train/style/packet-night-line.md`):
  - Section 3 gives three rules: a car's paint is a band, never its whole machine; one car carries one paint; the
    machine rests on its deck, and the deck's top plank carries the paint, with no rail above it.
  - Section 2 adds Buck's bust, and Clinker's bust is painted from his idle. "Character colours" adds Buck.
  - Section 9 records this round's readings, and the header says what changed.
- **The art tables** (`yard/games/last-train/art/tables.ts`), each change with a dated comment:
  - `ON_DECK` and `flatcarPaint` write every car on the bare flatcar. On a car of a strong paint, its top plank and one
    band round the machine carry the paint, and the rest is slate iron and pale steel. A bone car stays bone.
  - Steam Hammer's, Salvage Crew's and Dining Car's cars take the band. Runaway Boiler's and Bellows' cars take the
    plank, not a rail.
  - Bosses, grips, bases and seals are pale steel, slate or plum.
  - The four card pictures already on the list to paint again now show their car banded, as the train carries it.
  - `people` gives Buck and Clinker words. Clinker's bust is painted from `char.stoker.idle` (`clinkerBust`), so he is
    one face.
- **The jobs.** `pnpm art:catalog --game last-train` wrote 136 jobs into
  `art-runs/yard-last-train/catalog/night-line/jobs.json`. The plan now has words for both busts: face 2, waiting 0.
- **The handoff.** `pnpm art:handoff`, written to this seat's scratch with `--since run/art-handoff.json`, lists 54
  keys under "Its words changed": both poses of 27 cars. The two busts now carry prompts. It also lists `bust.yokemate`
  as dropped. That comes from the content (Bright no longer speaks at a seam), not from this round.

## The pilot again, and the art check

No picture was made: the pictures are Codex's, and nothing new was delivered since r2. So the pilot is the kept
finals. `pnpm yard art check --game last-train` on them:

| Part | Verdict |
|---|---|
| hue spread | pass: red plus orange 1.3% |
| vibrancy | **fail**: the cast's chroma 20.0, outside 6.0 to 19.1; strong colour 29.4% |
| busyness | pass |
| coverage | **fail**: 22 checked keys have no picture |
| consistency | pass: 130 figures, 0 faults |
| likeness, weather | listed |

The same parts fail as before the amendment, since no picture changed. Projected from the per-picture readings, the
cast reads 17.7 once the 44 reworded car pictures read like the kept style's cast (17.9). It reads 18.1 even if every
one of them reads at the band's top.

`pnpm yard check --stage G1 --game last-train` in the lane, after the changes. Every gate passes: art.built,
art.consistency (130), art.public-paths (225) and story.one-face-one-person (15). art.hue-spread passes, and
art.likeness passes as an advisory. art.vibrancy-and-busyness fails on 20.0. art.outline fails on 3 figures, as in r2.
art.screens examined nothing: the screens tool's imports changed with the trunk merge after r2 composed the screens,
and the stage end composes them again. No screen's content changed in this round (LN378).

## Tests

- `yard/games/last-train/client/test/art.test.tsx`, three new tests, each failing on the old tables:
  - Every car painted from the bare flatcar asks to rest on its deck and names no rail.
  - Every car of a strong paint keeps it to a band.
  - Every person of the pack gets a bust to paint, and Clinker's bust is painted from his figure.
- Client vitest: 261 passed, 4 skipped. The art tools' tests pass: 86, then 84 with 15 skipped. The client, its tests
  and the art folder typecheck clean. `pnpm gfx` was not run: the client imports neither the tables nor the packet, and
  no client file changed.

## Each part that still fails

1. **Vibrancy, the cast's chroma 20.0.** It waits on Codex painting the 44 reworded car pictures.
2. **Coverage, 22 checked keys with no picture.** These are the 14 fights' places, the four boss contact poses, the two
   dead cars and the busts of Buck and Clinker. All 22 now have words. Only the busts lacked them.
3. **art.outline, 3 figures.** The two Headbutt faults close when its car is painted again from the new words. The hound
   at 1024 by 768 is a layout fault carried to G3 (LN684).
4. **art.screens.** It is unread at this tree. Its last reading was Low Country at 1280 by 720, 12.6%, carried to G3
   (LN685). The banded cars will carry less paint onto a fight's screen, so the screens' hues are read first when the
   cars come back (packet section 9).
5. The handoff does not list a card picture whose words changed, since a card's subject is not compared. The four
   cards are on the tables' list to paint again, so nothing is lost. No ask was filed.

## Decisions

- **Every car of a strong paint is reworded, not only the three lemon ones.** The alternative was r2's three. The
  evidence is that those three leave the cast at 19.1 to 19.2. To undo, restore the `onFlatcar` words in
  `yard/games/last-train/art/tables.ts`.
- **The bone cars are reworded for the deck alone.** All 44 flatcar pictures have the slit, Brace's among them. To undo,
  drop `ON_DECK` from `flatcarPaint`'s bone branch.
- **Small lemon parts become pale steel, slate or plum.** The alternative was lemon-white. The evidence is that every
  such part came out gold. To undo, restore the eight phrases.
- **Clinker's bust is painted from his figure,** so the stoker on the footplate and the face at the seams are one imp.
  The alternative was words alone. To undo, drop `clinkerBust` from `own` in `artTables`.
- **Nothing was painted.** Codex's sign-in works again, and the image tool could have repainted the 44 cars here. The
  brief and LN374 give the art to the Codex agent, so it was handed on. To overrule, run
  `python3 yard/tools/art/codex_image.py batch` on the jobs after moving the old raws to `rejected/`.
- **The handoff went to scratch, not to `run/art-handoff.*`,** as in r1 and r2. To publish it, run
  `pnpm art:handoff --game last-train` in the trunk after the merge.

## What was done, what is open

Done: found the causes of the cast's chroma, the slit and the gold on the cars, and of the two busts with no words.
Amended the packet and the tables' words for 27 cars, 54 pictures, and two busts. Wrote the jobs, handed the changes
on, ran the art check and the gate, added three tests and filed ask `G1-end-trunk-base`. Open: the vibrancy and
coverage failures until Codex paints the handoff. The two outline faults on Headbutt's car close when it is
repainted, and the hound's is carried to G3. art.screens is read again at the stage end, and the end's trunk base waits
on the harness.
