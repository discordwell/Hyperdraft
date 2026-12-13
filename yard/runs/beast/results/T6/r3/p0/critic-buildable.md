# T6 r3 p0, critic-buildable: the revision builds, and four of its new rules meet no check

Stage T6 (style) of `beast`, round 3, a following round with no drafts, 2026-12-12. I read the revise seat's result
(`run/results/T6/r3/p0/revise.md`) through one lens: can it be built in this engine and proved by its checks. Paths
are from the graphics lane's root unless they start with `run/`. Line numbers are of
`docs/yard/beast/style/packet-gloss.md` as the lane holds it.

**In one line.** What the revision changed is safe: one file, additions only, and every check it names passes again
here. What it added in words for the last boss is not yet buildable as written: the smudge lands on the plan's key at
the small size, the thing at the gate fails the outline line by design, and the dark picture fails the screens' hue
line by design. Five findings, none worse than 2. Nothing blocks the gate.

## By eye

No treatment is ranked: there is one, and the owner kept it (LN192). The sixteen screens and the scene are the
base's, byte for byte, so I opened those the new rules touch: screens 2, 3, 4 and 5 and the Act 1 close at 1024, and
screen 4 at 2560. The look is its own and nothing in the revision takes from another work.

## What I ran, and what it showed

| Claim of the revision | How I checked | Result |
|---|---|---|
| One file changed, 102 lines added, none removed | `git status`, `git diff --stat` in the lane | True |
| The gate passes with the base's values | `pnpm yard check --stage T6 --game beast --runs <my scratch>` | `art.hue-spread` pass (32), `art.public-paths` pass (106), `art.vibrancy-and-busyness` pass (37). The two bands read the same values as `run/verdicts/T6.json` |
| The art tool reads the same packet | `parsePacket` and `namedLines` of `yard/tools/art/packets.ts` on the base and the revised file | The same. The slice's differs (control). The merged file reads as the slice's |
| A clean merge with the slice's packet | `git merge-file` of the revised file, the base and the file at the tag `beast-v0.5` | Exit 0, no conflict, every heading of both kept |
| The names checks pass | `belongs.py check` and `entries.py check` with `--dir docs/yard/beast/research` | Both exit 0. A planted SCP-173 exits 1 |
| `test_style.py` and `refs.mts --check` | Run in the lane | Both ok |
| The ask is filed | `run/asks.jsonl`, `T6-smudge-shape` | One valid line, to gameplay, open |

Two probes, in my scratch folder (`probe.py`, read by `yard/tools/art/check/screen.py measure`). Each is the Yard
fight at both sizes with one thing changed. They are crude composites to read the checks, not pictures of the game.

| Probe | 1024 wide | 2560 wide | The line it meets |
|---|---|---|---|
| The dark picture: the window filled with the ink's green | 2.13 hues, 0.7% strong colour | 1.67 hues, 0.6% strong colour | The hue line section 12 gives for a composed screen (line 294). The screens as composed hold 5.13 and 5.49 |
| A pale patch with a soft edge and no line, in the figure mask | outline median 6.8, 91% of its edge under the line | median 2.8, 94% under | The outline line section 12 gives (line 298), from `references.json` |
| The same patch with a hard edge | median 72.9, none under | median 73.3, none under | Passes |

## Findings for the fixer, worst first

**1. The smudge lands on the plan's key, and its rule is wider than the story's (worst 2).** Lines 387 to 391 and
decision (c), lines 425 to 427.

- The packet puts it in "the picture's upper left", "about as wide as a card", in "every shot: a fight, the plan,
  home, a scene". On screen 4 at 1024 the upper left of the picture is the key: it runs from x 20 to 220 and y 120 to
  490, with 58 pixels of wall over it. A card there is 100 wide. So the patch lies on the key and softens its words.
- The list of what it never lies on is "a figure, a plate, an intent, a caption or a card". It does not name the key,
  a room's mark or a path. Those are what LN22 asks the player to read ahead.
- The story's section 5.4 says the smudge "is in the story's pictures and his lines only. Nothing is asked of the
  frame or of the fight screen: the style stands (LN192)". The revision made it a rule of every page. No late note
  asks that.
- It costs four builds for one mark: a second ground for each place (the stage draws a ground by key), a layer on a
  panel, one on the run page and one at home. No test holds "the same spot" or "never lies on".
- **Mend.** Either keep the smudge to scenes and story pictures, as the story has it, and write the every-shot form
  as the step beyond. Or keep (c) and add three things: the key, the rooms and the paths to the list; its spot on each
  page at both sizes, or no smudge on the run page; and the test that holds the list when it is drawn.

**2. The thing at the gate is neither a figure nor a ground, and fails the outline line as a figure (worst 2).**
Line 402.

- The packet does not say how it is made. "Not painted, and not to be in this run: SCP-3125 in any pose" (line 412)
  reads as a painted figure later. A figure on a composed screen is in the screen's mask, and `outline` reads it. A
  soft pale patch with no line reads 6.8 and 2.8 where the line asks at least the weakest kept figure's. It fails by
  the rule that defines it.
- Left out of the mask, no line reads it. The check's own words for that are "a check that looked at too little has
  not passed".
- A fight "still reads them as dangerous. Each carries an intent and a number" (line 158). The shell stands a plate
  under a figure and an intent over its head. A thing "as tall as the gatehouse, behind everything" has no head and
  no feet on the stage. The packet gives its plate and its intent no place.
- The pose plan asks idle, attack, hit and defeat of every enemy, and a contact frame of a boss (lines 247 to 249).
  The packet gives it idle, attack and defeat. There is no hit and no contact frame.
- Its defeat is "small enough for a cage" (line 403). Section 9 says "A caged figure is drawn at its full size"
  (line 238), and the story's close says "flat on the concrete with a cage over it". The packet does not say this
  one is the exception.
- By eye, the probe's soft patch at 1024 reads as a lamp's glow. The Yard already has two floodlights with pale
  pools. The packet says the floodlights do not light it, and gives nothing that tells it from light.
- **Mend.** Say it is drawn in code in the ground's layer, as every ground is, in no art table and no figure mask.
  Say where its plate and intent stand. Give its hit and its contact frame in words. Say what tells it from a lamp.
  If it is to be a painted figure, file an ask to the harness for how `outline` reads a thing with no line, with the
  probe's numbers.

**3. The dark picture fails the screens' hue line by design (worst 1).** Line 401.

- A window of one flat field holds 2.13 and 1.67 hues and under 1% strong colour. Composed as a screen or a scene,
  it fails `screens` or `scenes`. Section 11 keeps the Act 1 close out of `screens/` and says why (lines 271 to 273).
  The dark picture has no such line.
- It builds: a row's scene is panels, each a picture's key with none, one or two lines
  (`yard/packages/core/src/content.ts`, `RowScene`, `EndingSays`). So it is one panel with no line inside *One at a
  Time*. The packet does not name its key.
- **Mend.** One sentence: it is a state of the frame, a panel with no line, kept out of the folders the screens' and
  scenes' lines read. Or an ask to the harness with the probe's numbers.

**4. Two things the mechanic is told it may rely on are plans, not things built (worst 1).** Lines 435 to 441.

- "Every enemy's `defeat` pose is the thing in its cage." On the trunk the office guard, the kennel dog and the fence
  walker have no `defeat` picture (`art-runs/yard-beast/final/gloss/`), and no stage of this run paints one (LN193).
  What makes the sentence true is the cage the slice's client draws in code over a figure with no `defeat`. The
  bullet should say that.
- "Energy has a drawing ready." It is `energy` in `compose/frame.py`, a mock in Pillow. No client draws it at the
  tag. After the slice's merge, section 3 and decision 15 say the tin is struck, and this bullet says it is ready,
  with no path between them. Name the function, and say T7 builds it if the mechanic spends energy.
- "The last boss's box is the room by the gatehouse." In the fight its box is the cage (line 403); the room is the
  ending's third picture. For a mechanic that ends a fight by boxing a thing, say the fight's box is the cage.

**5. The new rules name no test (worst 1).** The standing packet names a test for each rule a picture could break
(lines 96 and 128). The new part has none: never pink, no count of five in its shape, the same spot, never on a
figure. `belongs.py` reads words, so it cannot hold a shape. Nothing can be tested until something is drawn (LN193).
The packet should say which of these the redraw's stage holds with a test and which by eye.

## What stands

- The revision changed no look, no picture, no screen, no table and no script. The proof is the lane's `git status`.
- Every addition sits where the slice's packet has no change, so the slice's next round merges without a conflict.
- "From the control room on" needs no new fact from the engine: *The Control Room* is row 10 of Act 2's spine in
  every run, so the act and the row say it.
- "A count is drawn on the thing it acts on" builds: the shell's plate holds chips. The research backs both of its
  claims (`docs/yard/beast/research/counts.md`, section 1). The research asks it as a question of the mechanic
  stage; the packet states it as the look's rule, which is the style's to do.
- "His chalk tallies are the story's days" agrees with the story's section 12.
- No arm and no count of five (decision b) is the cheaper build and the safer one. The ask is filed.

## Late notes

Read at the start, at each append to my notes and before finishing: 86 rows, LN6 to LN200, none added while I worked.

| Row | Status | How, or why |
|---|---|---|
| LN12 | taken | Names read with `belongs.py` and `entries.py`; a planted entry is caught |
| LN16 | taken | Scratch in my seat's own folder; the gate run with `--runs` into it; no process left |
| LN17, LN18, LN24, LN25 | taken | The frame and the controls stand byte for byte. Finding 1 reads the smudge against "never a cost to reading" |
| LN19 | taken | Read the last boss's one exception; finding 2 asks for its hit |
| LN21, LN22, LN23 | taken | Finding 1: the smudge on the plan's key |
| LN171, LN172 | taken | The tally and the count bullets read against the story and the research; they stand |
| LN187 | taken | This is the round it asks for |
| LN192 | taken | One file, additions only. Finding 1 cites it against decision (c) |
| LN193, LN200 | taken | Nothing painted or composed in the lane. My probes are in scratch and are no picture of the game |
| LN194, LN195 | taken | Finding 4 |
| LN196, LN197, LN198 | taken | Findings 2 and 3 |
| LN6 to LN11 | not mine | The premise, the tone and the genre: the story's and the research's, carried unchanged |
| LN13, LN14, LN15, LN20 | not mine | T3, T4, T2's third round, the harness |
| LN26 to LN29, LN34, LN40, LN43, LN115, LN116, LN119, LN124, LN127, LN151, LN152, LN153, LN155, LN156, LN160, LN163, LN165, LN169, LN170, LN173, LN175, LN179, LN181, LN182, LN184, LN185 | not mine | Placed at T7 |
| LN30 to LN33, LN35 to LN39, LN41, LN42, LN44, LN125, LN126, LN154, LN161, LN174, LN176, LN177, LN178, LN180, LN183, LN188, LN189, LN199 | not mine | Placed at T1, T3, T4, T5, A1, A2, A3 or G4 |
| LN186 | not mine | The tag is the maintainer's. I read the packet at it |

## Decisions the owner would have been asked

| What | The alternative | Evidence | To overrule |
|---|---|---|---|
| I count decision (c), the smudge on every page, as a finding | Let it stand as the revise seat's decision | The story's 5.4 asks nothing of the frame or the fight (LN192), and the spot is the key's at 1024 | The referee strikes finding 1's first mend and keeps its second |
| I read the two new states with crude composites in scratch | Judge the words alone | A probe costs minutes and gives the check's own numbers | Ignore the probe table; the findings then rest on the checks' rules as written |
| I filed no ask | File one to the harness for a thing with no line and for a dark state | Words in the packet mend both, and the fixer picks | The fixer files it, with the probe's numbers |

## Done

- Ran the gate, the art tool's reading, the merge, the names checks, the style test and the references check again.
  All are as the revise seat says.
- Opened the screens the new rules touch, at the sizes they touch them.
- Read the new rules against the story, the pose plan, the art check's lines and the engine's scene and stage models.
- Probed the dark picture and a patch with no line against the art check.
- Named five findings, each with its line and a mend.

## Open, worst first

1. The story still gives the last boss five arms. It waits on `T6-smudge-shape`.
2. Nothing of the last boss is drawn, so no finding here is tested on a real picture. That is the redraw's (LN193).
3. The look as built is in two places until the slice's next round merges the trunk's packet.

## Left

- I did not open screens 1, 6, 7 and 8, nor the 2560 size of 2, 3 and 5: they are the base's and no new rule
  touches them.
- I did not run `pnpm gfx` or the whole-game loop: no code, picture or data changed.
- I did not check the tale's page behind decision (b); I took the story referee's finding 1 as given.
