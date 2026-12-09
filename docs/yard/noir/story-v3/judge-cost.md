# The hooks judged: cost and the game as built

Five hooks replace the four dollars: `hook-augie.md` (*Witness My Hand*), `hook-free.md` (*Something of Mine*), `hook-city.md` (*Crown Hill*), `hook-person.md` (*The Pruitt Girl*) and `hook-object.md` (*The Ragman's Book*). This file weighs what each one costs against story v2, the build on `yard-join`, and the pictures in `art-runs/yard-noir/final/B`. Every picture named below was looked at.

**Pick: the Augie hook, *Witness My Hand*.** It costs the least on every count, and it reuses the painted pictures because its object still rides in Ida's handkerchief. Its title needs a guard (section 6).

## 1. What every hook pays, and what actually costs

- **The floor is the same for all five.** `census.md`'s sweep (W1 to W25, the relic, the office prop, the intro's panel 2, Room 9, the Over button, the hook's identifiers and the game id) is paid by any hook. Every hook renames the relic The Float and repaints its picture, and every hook but the object one makes the Over button AGAIN, FROM THE TOP. The hooks differ only above that floor.
- **Story v2 is not built.** On `yard-join` Act 3 still ends on Hale ("Defeat Mayor Hale", `act3/spine.ts`) and the doorstep is still the pre-v2 line. A changed v2 line is a document edit. A built line that v2's unit C1 already rewrites costs nothing extra to change again. A built line that C1 keeps is extra code and extra tests.
- **Image calls are cheap. Lost work and figures are not.** Top-up 4 made 83 calls in seven batches of about 30 minutes in all, and the plan runs to 2026-12-12. Any hook here fits. What costs is (a) undoing the 41 story-v2 pictures painted yesterday, (b) a new figure, which needs its face, legs and palette checked (yesterday `panel.a3.clerk` came back as a stranger in a cloche and had to be redone), and (c) a painted picture left on screen that contradicts its line.
- **The harness reads the hook's words.** `packages/lint/src/story/hook.ts` flags every line that says a hook word in a scene that does not carry the object. Its pattern matches word starts, so a hook word also matches longer words built on it ("photograph" matches "photographed").

## 2. The count

My counts, from each file's section 5 against story v2. "Lines" are player-visible strings beyond the ones every hook must change because they name the money.

| | Augie | Free | City | Person | Object |
|---|---|---|---|---|---|
| Image jobs (repaint + new) | **4** (3 + 1) | 8 (6 + 2) | 8 (6 + 2) | 10 (6 + 4) | 9 (5 + 4) |
| Of yesterday's 41, changed or dropped | **1** (`a3.clerk`) | 6 (5 repainted, `a3.clerk` cut) | 5 | 5 | 5 (4 repainted; `piece.book` superseded) |
| New figures | **0** | 0 | 0 | 1 (`person.dot_window`) | 1 (the seated client in `panel.intro.2`) |
| Painted pictures left wrong | 0 | 0 | 1 (`panel.a2.office`) | 0 | 2 (`panel.a2.office`, `piece.book`) |
| v2 lines changed | **9** | 14 | 17 | 10 | 19 |
| Built lines changed that v2's C1 keeps | **0** | 2 | 3 | 0 | 0 |
| Cases whose lines change (beyond A1-8B) | 4 | 8 | 5, and 2 new passages | 3, and a day-9 event | 5 |
| Mechanic words and rules | **none** | none | none | 1 step renamed; new staging; day-9 prop | 1 step renamed; the ritual's book rule; Discovery's yield |
| Recurring people whose part changes | Augie (his past), Ida, Dot | Ida (not the client), Augie (paid), Ashworth (seen from the intro) | the same as Free, and Dot | Dot (taken on day 9), Ida | Ida (not the client), Augie (paid), Ashworth (the client) |
| Census sweep in the file | misses W1, W19, W22 to W25 | **all** (cites W1 to W25, writes the shelf line) | misses W1, W19, W22 to W24 | misses W1, W19, W22 to W25, and the game id | misses W19, W22 to W25 |

## 3. Each hook

### Augie: *Witness My Hand*

- **Strongest point.** Ida's paper rides in her knotted handkerchief, so the handkerchief keeps a meaning. `panel.a2.home`, `panel.a2.office`, `panel.end.court` and `panel.doorstep_home` serve as painted, and `panel.a3.carbon` only takes new words set in code. One of yesterday's 41 is touched. The intro's panel 2 is a repaint of Ida's hands with the bills swapped for a carbon, not a new composition. No step, case, lead or ritual rule changes. The built lines it touches (the Jungle's closes, the Ragman's opening) are ones C1 rewrites anyway.
- **Worst fault.** The title. In a deckbuilder "my hand" is also the cards a player holds, so on the shelf it can read as a pun. A wink is the tone slip that sank the four dollars twice. It costs one string to fix (section 6).
- **Lesser faults.** The object is called "paper", the story's word for every note (41 lines of v2's `STORY.md`: "the Ragman's paper", "Her paper went back up", "His paper ain't", the papers served at the Ball). Bare "paper" as a hook word would trip the hook lint all over Acts 1 to 3. On the doorstep Ida asks "What's it say?" over a closed knot: the picture shows no paper. The ending says "void" three times in two panels. The file's sweep table leaves out `index.html`, `act1/hooks.ts:30` ("to pay me"), the shelf and the play page.

### Free: *Something of Mine*

- **Strongest point.** No figure, no mechanic change, and nothing left wrong. The new intro panel is gloved hands and a hat, framed like the old one. The `panel.a3.carbon` repaint also fixes yesterday's weak point (the hand did not read as a young woman's). It is the only file that sweeps every census string, the shelf line included, and the only one that picked hook words the lint will not trip on ("Dot's picture", not "photograph").
- **Worst fault.** It undoes 6 of yesterday's 41, the most of any hook, and drops `panel.a3.clerk`, which took two calls yesterday. It also rewrites both built Night Court closes, which C1 keeps.

### City: *Crown Hill*

- **Strongest point.** No figure and no mechanic change. The client's two notes use rows on R8's passage table that story v2 already builds, so the hook stays on screen through Act 2 at no picture cost.
- **Worst fault.** It repaints `panel.a1.pages`, the panel that carries the game's first strange thing, to lay a photograph over the marks. It leaves `panel.a2.office` as painted, with a knotted handkerchief on the blotter, under a hook that takes the handkerchief from Ida and puts the photograph on that blotter. Fixing that makes it 9 jobs and 6 of yesterday's. It rewrites 8 built Act 1 lines. Three of them are lines C1 keeps: the Wine Cellar's cracked close, the Study's opening and its *letter_burned* swap. Its hook word, "photograph", matches "photographed" in two of Act 2's lines (`BUILD.md` C2 and C6).

### Person: *The Pruitt Girl*

- **Strongest point.** It keeps the most of the people and the build. Ida stays the client. Augie's motive and intro panel 4 are the lines the owner first played. The title is already Act 1's name in the build (`content-noir/src/acts.ts`). It changes no built line that C1 keeps.
- **Worst fault.** Its cost lands in the last boss, which `BUILD.md` calls the riskiest unit (C10): a renamed step (*Open her window*), Dot as a bystander in a window who then stands behind Augie (C1's loft staging, built a second time), a new figure for her (`person.dot_window`, a face that must match `bust.dot`), a day-9 abduction, an Act 3 joint on Ida's channel and an office prop keyed to day 9. It inpaints 5 of yesterday's panels, although its own intro would let it keep 3 of them (`a2.home`, `a2.office`, `doorstep_home`): panel 2 says the picture came "knotted in a handkerchief". The file calls its 10 pictures "all small", but one is a figure. `panel.intro.dot`, kept, shows the photograph flat and unmarked, while later panels call it creased.

### Object: *The Ragman's Book*

- **Strongest point.** Reading is already a verb in the game (the book symbol, *Read the debts*, *Read the names*), and its closing line lands on a step the player fills: "Keep the other half. I read it."
- **Worst fault.** It changes the two things the task says stand. It renames an Act 2 step (*The paymaster's book* becomes *The payroll*), changes the ritual (the book now comes from Act 1's boss, Discovery yields nothing, the piece's name changes) and renames "the Trust's books" to "ledgers" through Act 3. That is the most lines (19), plus a sixth ending panel and a seated figure in the new intro. It counts `panel.a2.office` as "still right" although its handkerchief contradicts the Act 2 book prop. It makes its book prop "the kit's small picture for the book piece", which supersedes yesterday's `piece.book`, a large plum ledger with brass corners. The file never counts that.

## 4. Ranking

1. **Augie, *Witness My Hand*.** It is the cheapest on every count: 4 jobs, 1 of the 41, no figure, no mechanic, 9 lines, and no extra built line. It is not cheap because it does less. Its object fits the handkerchief, so the painted panels read as intended.
2. **Free, *Something of Mine*.** It makes no mechanic change and leaves nothing wrong, and its sweep and hook words are the most careful. It undoes the most of yesterday's work.
3. **City, *Crown Hill*.** It is the same shape as Free and makes no mechanic change. It has more built lines, damages a strong panel and leaves one picture wrong.
4. **Person, *The Pruitt Girl*.** It is cheapest in people and built lines and dearest in the last boss: a step, a staging, a figure and a day-9 event.
5. **Object, *The Ragman's Book*.** It changes the ritual and a step name, has the most lines and a figure, and leaves two pictures wrong.

## 5. Trying to break the first choice

- **"Picture counts are too small to matter."** True: all five fit the plan. The ranking does not rest on the count. It rests on yesterday's work kept, no figure, nothing left wrong, and no mechanic change. Augie leads on all four.
- **"The handkerchief panels only work if the player reads them that way."** The repainted intro shows the carbon inside the handkerchief on the first run, and every later panel follows the story's word, which is how the four dollars worked. The weak one is the doorstep's "What's it say?" over a closed knot. A line fixes it ("Void, Ma." alone, or Dot unfolds it in the line), not a repaint.
- **"Paper is everywhere."** It is. The hook words must be "Ida's paper" and "her mark", never bare "paper", and "Her paper went back up" (the original, at the loft) must stay outside them. That is a bible entry, not a picture.
- **"The cheapness hides a bigger change."** It rewrites Augie's past: he witnessed notes for the Ragman for two years. That is a larger change to a person than a new object, but it costs words only. Whether the owner wants a hero with that past is the story judges' call, not this lens's.
- **"It drops the 1928 line from the Ragman."** The reason Ida comes to Augie moves to her call ("They say you stood up to the captain."), which plays every run.
- **"Act 2 drifts."** Mid-act the paper is only on the blotter. One dated passage on R8's table, words only, carries it (graft 2).
- **"The title is a pun."** This is a real risk (section 6). It costs one string to change, so it does not move the ranking.

The pick holds.

## 6. Grafts for the winner

1. **From Free: lint-safe hook words and the whole sweep.** Name the hook in the bible by possessive phrases (`hook: ["Ida's paper", "her mark"]`), as Free did with "Dot's picture", so the hook lint does not fire on the Ragman's paper, the served papers or the evening *Ledger*. Take `census.md` W1 to W25 whole, the shelf line included.
2. **From City: a dated note on R8's passage table.** One office passage in Act 2, on a fixed day, keeps the hook on screen mid-act with no picture. City used the letter slot. For Augie it could be the Trust's lawyers asking after "the witness".
3. **From Person: end on an every-run line.** "Somebody looked, Ma." answers Discovery's "Nobody looks for girls like me", which every run hears. Augie's doorstep answers "Who reads?", which lives in the pool lead A1-8B, so many runs never hear the setup. Answer intro panel 4 ("I never read what I signed.") instead.
4. **From Object: close the hook on a step the player fills.** "Keep the other half. I read it." plays when *Open the windows* fills. Give Augie's hook its own line on that fill, the way C1 gives the Ragman a line when *Read the debts* fills, so the confession lands in play and not only in a cutscene.

Also for the winner: the intro's carbon, `office.prop.blotter` and `panel.a3.carbon` show one paper, so paint the first two from `panel.a3.carbon`'s lilac carbon.

## 7. The titles

| Title | Stands on its own? |
|---|---|
| *Witness My Hand* | Yes, as a period oath with three straight meanings. On a deckbuilder's shelf, "my hand" also reads as a card pun. Keep it only if the owner does not hear a wink. The fallbacks cost one string: *Her Mark* (Ida's X, the chalk marks, "marked for the Hill") or *The Pruitt Girl*. |
| *Something of Mine* | No. It is a stock villain's line with no place, period or genre. It lands only after panel 2. |
| *Crown Hill* | Barely. It is a place name that reads as a suburb or a cemetery (Crown Hill Cemetery) until "Harrow, 1931" sits under it. |
| *The Pruitt Girl* | Yes. It is plain period noir, and the owner has already played under it as Act 1's name. It sits in a crowded field of "girl" titles. |
| *The Ragman's Book* | Yes. It is the most "interesting box" of the five (`docs/design/brand.md`), though it names a man who dies in Act 1. |
