# Harness unit HK: the owner's go back, and a built art route

The owner played the second game's slice. He said the mechanic stands, and the theme and the look should be the block
world itself, with figures built of cubes and rendered (BRIEF 5.25). The harness lacked two things for that, and HK
builds both for every game: a way for his words to send a run back to a done stage, and an art route that renders
pictures from models. Neither names a game. HK-A built the first (`harness-HK-a.md`), HK-B the second
(`harness-HK-b.md`). The independent check merged them on `yard-hk-a` and fixed four defects in the go back, each with
a test (`harness-HK-check.md`).

## What now exists, by command and check

### The go back

| Command or check | What it does |
|---|---|
| `pnpm yard back --game <id> --to <stages> --note <rows> [--keep <stages>] [--stands "<w>"] [--why "<line>"] [--dry]` (`harness/cmd/back.ts`) | Takes the run back to a done stage on the owner's words. |
| `pnpm yard note` and `pnpm yard note apply` (`cmd/note.ts`, `intake/cli.ts`) | When an owner's kept row or complaint bears on a done stage, prints the done stages, the earliest, and the `yard back` line. |
| The stop page (`stop/read.ts`, `stop/page.ts`) | Every page has a section "If something built is wrong", listing each send-back since the last stop. |
| Tests | `harness/test/back.test.ts` (14) and `harness/test/lanes-run/back.test.ts` (8, a fixture run through real lanes and shapes) |

What `yard back` does:

- Each `--to` stage goes round "again": a fresh round with its whole cast.
- Every later stage that has run goes round "following": its last result is its base.
- A `--keep` stage only follows.
- A stage not yet run is left as it is, and its brief carries his rows at launch.
- It prints the plan and the launch order. `--dry` writes nothing.
- Run twice, the second run does nothing. A kill between the journal and `state.json` is applied on the next run.
- The stops between are reached again. No step-back bound applies to the owner.
- A stage caught running has its lane's work committed on its branch as its round's. A file outside the stage's paths
  is named, because it keeps every other stage out of the lane.

What a moved round's brief carries (`brief/back.ts`), in a "## Sent back" section:

- **Again:** his words, the last result as what is replaced, and what he did not fault.
- **Following:** what changed before it (kept stages marked kept), its last result as its base, and leave to change
  what the change forces and what a late note asks of it.

When he sends the run back twice before a round launches, the round carries both send-backs. A panel that follows
draws no drafts: a revise seat, then the judges' lenses as critics, then the referee (`brief/cast.ts`,
`brief/roles.ts`).

### The built art route

| Command or check | What it does |
|---|---|
| `pnpm art:build [--game <id>] [<style>] [--raw DIR --out DIR] [--only …] [--force]` (`yard/tools/art/built/build.ts`) | Renders a built style's pictures from its models into `raw/<style>`, then lays out the finals the client reads. Node only, no GPU, the same bytes from the same inputs; only changed models render again. |
| The model and scene formats, written at the heads of `tools/art/built/model.ts` and `look.ts` | A style's folder is `yard/games/<id>/art/built/<style>/`: `look.json`, `palette.vox`, `figures/<id>.vox`, `scenes/<file>.scene`. |
| `yard/tools/art/built/example/` | A hero, a beast, a boss, a night hillside and a card picture. |
| `catalog.ts`, `pnpm yard art-topup` | A built style plans no image job, and its top-up renders instead. |
| The built part of `pnpm yard art check` (`tools/art/check/built.py`, `built.ts`, `rules.ts`) | Finds a figure off its baseline on a loose part, a pose that is its idle again, and two figures that are one model recoloured. |
| The gate `art.built` at G1, G3 and F1 (`harness/checks/art/built.check.ts`) | Passes a painted style with nothing read. Plants: `art.built-off-baseline`, `art.built-idle-again`, `art.built-recolour`. |
| Stage texts T6.draft, T6.judge, T6.referee, T6.synthesis, G1, G3, T7 | A treatment may be built where the theme's kind of game is made of blocks. A kind of look is anyone's; one game's creatures, characters, textures, interface and names are not. A fifth art looker, `own`, holds the pictures to that line. |
| `docs/yard/harness/DESIGN.md` section 7 | Describes the route. |

## Taking the second game back

The live run waits at stop 1 with nothing running, and the owner's words are its late note LN48. Every command runs
in the `yard/` folder of the trunk's checkout, after this branch is merged into the trunk.

1. Read where the run stands:

   ```
   pnpm yard status --game delve
   ```

2. Add one maintainer's row for the mechanic stage. LN48's reading already asks this of "the mechanic's stages", but
   that reading names a date, so the brief can point at it and not quote it:

   ```
   pnpm yard note --game delve --by maintainer --mark instruction --binding kept --placed T3 "When the mechanic stage follows the owner's send-back, it keeps its rules, gives its cards and terms the new world's names, and changes the starter's scaler as LN44 asks."
   ```

3. Dry run. It prints T2 and T6 again, T3 kept, then T4, T5, T7 and T8 following, stop 1 reached again, and the launch
   order:

   ```
   pnpm yard back --game delve --to T2,T6 --keep T3 --note LN48 --stands "the mechanic: cards laid on a row of blocks and one Work that fires the row; he called it a decent roguelike" --stands "Act 1's curve on Hard: a first run in blind loses, and one who knows the game walks it" --why "More of a block world: the theme and the look are redone as the block-world sandbox, built of cubes and rendered; the mechanic stands" --dry
   ```

4. Read the plan. If it is as above, run the same line without `--dry`.

5. Launch the story stage, then record the launch:

   ```
   pnpm yard advance --game delve
   ```

   Launch the workflow line it prints for T2 (a fresh panel of drafts), then:

   ```
   pnpm yard advance --game delve --launched T2=<run id>
   ```

6. Carry the run on as usual: T2, then T6 (fresh treatments, which may be built), T3 (a revision and critics, no
   drafts), T4, T5, T7, and T8's page at stop 1. He reads the new page there.

If he adds words before a round launches, intake writes them as a row and the session runs `yard back` again with that
row. The round then carries both send-backs.

## What is not built

- **The runner's own step back.** T4, T5 or A1 stepping back to T3 reopens a following round that has not run as a
  plain rerun, which drops its "Sent back" section. Watch for it if T4 or T5 fails while following. It is a harness
  unit's work, because the fix moves the dry run's expectations.
- **The built check's footing.** It reads only parts marked `loose`. A wing or a fist that a pose drops below the feet
  becomes the footing, and the feet float without a fault. The style stage's lookers must look for it, and modellers
  should mark such parts loose.
- **The finals step lays out the whole cast on every build.** A cast of thirty with four poses takes 192 s from
  nothing on this machine, and 140 s with nothing changed. The renderer itself takes 62 s.
- **From HK-B:**
  - The template client names a fight's backdrop differently from the catalog's plates.
  - A wide enemy runs off the stage at 1024x768.
  - The template's cards draw no picture.
  - A built style's busyness line waits on a built screen the owner accepts.
- **Blender is not used.** Headless, it runs only from a clone of the app with the quarantine flag removed.
