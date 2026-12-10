# Harness HH: the HG check's list and the shell's open asks

2026-12-09. Branch `yard-hh-a`, the checker's worktree. Two builders worked side by side: HH-A (the gate's records,
the asks rule, the stage texts, the cold read; `harness-HH-a.md`) and HH-B (the shell's asks and the chassis's text;
`harness-HH-b.md`). Their branches and `origin/yard-trunk` are merged here, with the checker's fixes. The independent
check is `harness-HH-check.md`. The harness names no game.

## The asks, answered

Every ask open to the harness in `yard/runs/delve/asks.jsonl` when this unit ended: eleven. Each line can be quoted as
the ask's answer, with its commits. The asks file is the live run's: this unit wrote nothing under it, so each is
closed by the session that merges this branch into the trunk.

| Ask | Answer | Commits |
|---|---|---|
| `T7-intro-keys` | While the run's introduction, a drawer or a panel over the page takes the page, no game key and no Ctrl+Z reach the game; Space still skips and Escape still closes a drawer (`app/keys.ts`; plant `gfx/input/layers.spec.ts`). | `4a346bc03` |
| `T7-tip-nested` | Leaving an inner anchor for its outer one opens the outer's tooltip again after the hover wait (`ui/Tip.tsx`; `gfx/input/tip.spec.ts`). | `d79b80e79` |
| `T7-cover-wrapper` | `cover.ts liftOver` no longer lifts an element that holds a card in reach, so a fan of cards in overlapping wrappers reads shown, and a veil laid over it still reads hidden (`gfx/input/cover.spec.ts`, on every `pnpm gfx:input`). | `6b8949e72` |
| `T7-card-text-fill` | A card's words are drawn at the largest of 16 to 11 px that fits its face, in the middle of their box (`ui/card/Card.tsx`; `gfx/input/fill.spec.ts`). A word half under a drawer's scrolling edge is read for contrast on its part in view (`gfx/facts.ts`; `gfx/input/contrast.spec.ts`). | `ac76fb6a1`, `052f9868e`, `4520ec89e`, `852a4b03b` |
| `T7-keyline-walk` | The keyline's copies draw what the body draws through a walk, a stretch and a breath, and a fallen figure drains with its outline (`stage/actors.ts`; `test/stage/keyline.test.ts`). | `2e605dcf6` |
| `T7-drag-resize` | A card held mid-drag keeps to the pointer across a resize, at the size of the card in its place, and the drop still lays it (`ui/drag.ts refit`; `gfx/input/drag.spec.ts`). | `4416dec60` |
| `T7-off-pace` | The maintainer's ruling: with motion off nothing waits for a move (no wind-up, step out, hit stop, fall or walk home), and a number holds as long as it takes to read, 240 ms and 60 ms for each digit past the first; a game's own cue table reads the level (`stage/timing.ts readMs`, `CueTable.beats`' `at.level`). | `376a96f8a` |
| `T7-shell-words` | The rarity corners say how often a card is offered, the settings drawer's last heading is STOP FOR NOW over BACK TO THE TITLE, and with Names on each glyph on a card's face has its name under it (`ui/card/rarity.tsx`, `ui/Settings.tsx`, `ui/card/Card.tsx`). | `ffb004782`, `ed50837a6` |
| `T7-undo-said` | An undo tells the live region "Taken back: <the action's name>.", by the name the game gives the action (`app/store.ts undo`). | `4e58f8fe2` |
| `T7-presence-walk` | A figure on its way to a new place is not counted present, so its plate, intent and statuses wait for it there and fade in as it arrives; the stage tells who stands in the commit that lays the scene out (`stage/director.ts present`, `stage/app.ts`). | `eec73ee70`, `a65bfc5c8` |
| `T5-chassis-text` | The chassis's text reads a game's own words for health, a lone foe's number, a status's first note and when its story starts, and a module's `standing` counts what stands on its board apart from the spent (`Words.health`, `foeNumbers`, `notesOnIntent`, `storyStarts`, `Mechanic.standing`); a game that states none reads as the chassis does, and the first game states its own. What is left is the one-line end screen, which waits on the game's own ending panels. | `08ede4efb`, `797a69e5f`, `99a71ef44`, `ece528c25`, `6c0702b58` |

## Built without an ask

From the HG check's list (`harness-HG-check.md`):

- **A gate reads records of the tree it gates** (finding 1; HH-A). Each check names the records it reads
  (`Check.reads`), and the registry refuses a `screen.*` check that names none. The lane's gate runs
  `yard check --record` (`harness/run/records.ts`): it builds the client from the lane's tree and makes again the frame
  facts, the resize sweep and the whole-game record when they are not that build's or walker's, saying so in its log. A
  check whose record still cannot be made examined nothing (`verdict.ts NOTHING_EXAMINED`); the stage holds at its gate
  and the run halts with the `--regate` line, with no fix round. A client that does not build is the stage's gate
  `run.records`. Commits `9b5af4bdf`, `27100722b`, `0321cf895`.
- **An open item waits on an ask in the forms fixers write** (finding 5; HH-A). `state.ts waitsOf` reads ids in `ask`
  (now a list) and in the item's words, and an item waits only when it is about its asks alone. Commits `7f263dc30`,
  `48c996c59`.
- **The stage texts' guards** (finding 4; HH-A): F6, J1, T7, W1, F5 and A4, each within 500 words, each held by
  `brief/test/stage-texts.test.ts`. Commit `1b34ff75f`.
- **The cold read keeps a game's own way of talking** (finding 3; HH-A). A game's voice page
  (`<docs>/words/VOICE.md`, section `## Period and trade`), told to every reader; period talk in a mouth or a name is
  no fault; every line is read; a voice word in the game's own words fails by rule. Commits `53d2509c4`, `107bad82d`.
  The checker's fix: a button or link labelled with one of the game's names is the game's own words, so "YARD BULL"
  on a button fails by rule beside an enemy named Yard Bull (`readers/words.ts pageLines`). Commit `9a69b38dc`.
- **HG's table of asks** gains the six it missed (finding 6; HH-A). Commit `5a3b56afa`.

Found on the way:

- A fallen figure drains with its outline (HH-B, in `2e605dcf6`): the keyline stood whole on the floor as the figure
  drained.
- A word cut by a scrolling edge reads 1:1 for contrast (the checker, `852a4b03b`): T7's gate on the slice with this
  branch merged failed `screen.text-contrast` on the deck drawer at 1440 and 2560, where the last row's card words
  stood half under the drawer's edge. The walker now samples the part in view.
- The contract names what HH added (the checker, `6c0702b58`): `docs/yard/harness/X4-contract.md`, "What HH added".

## Not built

- **The first game's voice page section.** `docs/yard/noir/words/VOICE.md` is on the words lane's branch
  (`yard-words`) and has no `## Period and trade` section; until it has one, the first game's cold read tells its
  readers no period. The calibrated text is in `harness-HH-a.md`, "For the checker" 3.
- **The second game's voice page.** `docs/yard/delve/words/VOICE.md` does not exist; T2.synthesis now writes it, but
  delve's story stage is past. An ask to delve's words lane is to be filed by the session.
- **The asks rule over words.** A rule over an item's words misreads some forms both ways (`harness-HH-check.md`,
  finding 2). The FIX duty asks fixers for one defect an item and every id in `ask`; making `ask` a required field and
  reading only it is the next step.
- **A build id that leaves the commit out.** Every commit makes a new client build id, so a gate after any merge makes
  its records again (about 2.5 minutes at T7).
- **`art.screens` reads composed screens no record step remakes.** They are whatever the lane last composed.
- **The scaffold's words** (HH-B, "For the checker" 2): the scaffold keeps the chassis's words until the mechanic
  contract's fixture states its own.
- **The wrapper fan as a live facts plant** (HH-B, "For the checker" 4): the plant runs in `pnpm gfx:input` on a page of
  its own, not on a game's frames.
- **The one-line end screen** of `T5-chassis-text`: the chassis prints a game's ending panels under it, and delve has
  none.

## What delve's lanes must change to use it

- **Graphics, before its next graphics loop.** Two of delve's client tests pin the old pace at OFF and go red when the
  lane takes this branch (`games/delve/client/test/beats.test.tsx`: "winds Wren up ... (motion off)" and "holds a fire
  that strikes no longer than Wren's wind-up"). HH-B's three lines: in `client/beats.tsx mechBeats`, `{ beat: "hold",
  ms: at.level === "off" ? 0 : HOLD.strike }`; in the test, at OFF the blow's and the bite's `at` are
  `toBeGreaterThanOrEqual` their attack's. Its other holds may read the level the same way.
- **Graphics.** `client/fight.tsx`'s own glide of a figure's parts after a walk can go: the parts now wait for the
  figure.
- **Graphics, its band.** `art.screens` is 13 of 20 out on the slice; T7's next gate opens a band round for it.
- **Gameplay.** `games/delve/content/index.ts` words: `health: "health"`, `foeNumbers: "twins"`, `notesOnIntent: true`,
  `storyStarts: "<when its story first speaks>"`; `mechanics/course/index.ts`: `standing: (_es, s) =>
  st(s).built.map((b) => b.uid as CardUid)`. Its ending panels, for the one-line end screen.
- **Words.** Write `docs/yard/delve/words/VOICE.md` with its `## Period and trade` section, keeping off its list any word
  the game's own buttons and notes use (a label that is only a listed word fails by rule), then run the reader stage
  (`node harness/readers/stage.ts --game delve --question words`) so `words.cold-read-list` reads the slice.
