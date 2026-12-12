# T6 r3 p0, revise: the style stands, with the last boss in words

Stage T6 (style) of `beast` (*Everybody Back In*), round 3, a following round with no drafts, 2026-12-12. Base: round
2's synthesis, as the trunk holds it. Work is in the graphics lane (branch `yard/beast/T6`), uncommitted. Paths are
from the lane's root unless they start with `run/`.

**In one line.** The kept style is still `gloss`, framed as his video. No look changed, nothing was painted and no
screen was composed again (LN192, LN193). The packet gained 102 lines of words: how the kept style shows the last
boss and the ending the story added, and what the look fixes for the mechanic designed again. The gate passes with the
same values as on the base.

## What changed before this round, and what it means for the style

| Before it | What changed | For the style |
|---|---|---|
| T1, round 3 | Research on the mechanic: depth, thresholds, waiting, counts, growth | Nothing in the look is made false. Its count of counts (`docs/yard/beast/research/counts.md`, section 1) has a look side: where a count is drawn, and what the frame already keeps. The packet now says both, for T3 |
| T2, round 5 | SCP-3125 as Act 3's boss; three pictures at the head of the ending; two new scenes; the room by the gatehouse; the dark picture while he is in it | The story asks no picture of this run and lists six for the redraw (its sections 5.4, 12 and 15). No ask carried them, and its referee's finding 3 says so. The packet now says how the kept style shows each |
| The owner, LN192 and LN193 | The style and the look stand as built; the pictures are to be redone in 3D outside this run | Nothing is redrawn. The brief's "redraw what it changes" gives way to LN193: the new things are written, not drawn |

## The one file changed

`docs/yard/beast/style/packet-gloss.md`, 102 lines added, none removed or reworded.

| Where | What was added |
|---|---|
| The head | Two paragraphs: the owner's two rows and what this round added; and that the slice's changes to the look are in the packet at the tag `beast-v0.5` |
| "On one page" | Two bullets at its top: it stands as built; the last boss has no ink line |
| Section 11, its end | The sixteen screens and the scene stand as composed on 2026-12-10, and none shows the last boss or the ending |
| Section 13, its head | The art tools paint nothing more for this game in this run |
| "Belongs to one work" | Two rows: the shape a tale of the wiki gives SCP-3125; a camera's faults and a ghost in the footage |
| A new part, "The last boss and the ending" | The look of SCP-3125, nine pictures of the story each with how the style shows it, one step beyond in words, what is not painted, and five decisions |
| A new part, "What the mechanic may rely on" | Seven things the look fixes or leaves free, for T3 |

**The last boss, as the kept style shows it.**

- It is the one thing with no ink line. Everything else in this style wears the same even line, so a soft-edged pale
  patch reads as on his lens and not in the room.
- It has no colour of its own. The picture under it goes pale and soft. It is never pink and never a dark.
- It keeps its place. From the Offices' control room on, it sits in the same spot of the player window in every shot.
- Its fear is its size. It has no eyes and no body to show fear, so it shrinks as more look at it.
- At the gate it has left the lens and stands in the yard. Beaten, it is small enough for a cage, and the cage keeps
  its line and his tag.
- The dark picture is the frame held round one flat field of deep bottle green. The style has no black.

## Kept and changed, part by part

| Part | Kept or changed | Why |
|---|---|---|
| The look: the line, the palette, the light, whose colour is whose | Kept | LN192. Nothing before this round names it |
| The frame: the window, the bar, the dress, the Route bar, captions, his camera, the cover | Kept | LN192. Two states are added in words: the dark picture, and the smudge in the picture |
| The controls: the play disc, the tin of chalk | Kept | LN192. The tin stays in the trunk's packet as energy's drawing, should the mechanic keep energy (LN195) |
| The plan | Kept | LN192. The last boss's page is added in words, pinned by the gate on the Yard's plan |
| Who is afraid of him | Kept | LN192. One thing is added: the last boss is not afraid until the end |
| The places, the cast, the cage, the pose plan | Kept | Nothing names them. The last boss is in no table: nothing of it is painted |
| The 51 finals and their manifest | Kept, byte for byte | LN193. `git status` shows the packet alone |
| The 16 composed screens, their masks, the Act 1 close | Kept, byte for byte | LN192, LN193 |
| The art tables, `poses.json`, `references.json`, the compose scripts, `test_style.py` | Kept, byte for byte | Nothing to paint, measure or compose |
| The manifest's art block | Kept | It names the references file by its path already |
| The blocks the catalog reads, and "Character colours" | Kept, read the same by the tool | Shown by script, below |
| Sections 1 to 15 of the packet | Kept, every line | Each addition sits between lines that stand |
| The packet's account of the last boss, the ending and the mechanic | Added | T2's fifth round, T1's third, LN194, LN196, LN197 |

## The look as built, and where it is

LN192 keeps the look "as built on 2026-12-12". The slice changed parts of it while it built the game: an old thing's
attack painted as its worst (LN28), the fight's video marks (LN26), the Deep Cells' rooms, the pen. Those 216 lines
are in the packet on the branch `yard/beast/T7` and at the tag `beast-v0.5`. They never reached the trunk, since the
slice has not ended. The trunk's packet is round 2's, and that is my base.

I did not bring them over: they are the slice's work, and its pen section describes the mechanic now being designed
again. I placed every addition where the slice's version has no change. `git merge-file` of my packet, the base and
the slice's gives no conflict, so the slice's next round takes the trunk cleanly. The packet's head says where the
slice's changes are until then. The new parts agree with them: the last boss's attack is its worst, and the smudge
keeps out of the corner the slice gave his maker's mark.

## Checked

- **The gate**, `pnpm yard check --stage T6 --game beast` in the lane's `yard/`, verdicts in my scratch folder:
  `art.hue-spread` pass (examined 32), `art.public-paths` pass (examined 106), `art.vibrancy-and-busyness` pass
  (examined 37). Run on the base first and again after the change: the same states, values and evidence.
- **The art tool reads the same packet.** A script in my scratch folder parses the base and the amended packet with
  `yard/tools/art/packets.ts` and compares the recipe for each act and every colour line: the same. As a control, the
  base against the slice's packet reads different.
- **The merge with the slice's packet:** no conflict, and the merged file keeps every heading of both.
- **Names:** `belongs.py check` and `entries.py check` exit 0 on the packet. A planted statue's number is caught.
- **`compose/test_style.py`:** ok. **`compose/refs.mts --check`:** the references file is what its script writes.
- **`git status` in the lane:** one file changed, the packet.
- I did not run `pnpm gfx` or the whole-game loop. No code, picture or data changed, and only an integrator runs it.

## Round 2's open items

| Item | Now |
|---|---|
| 1, 3, 4, 5, 6 (the plan a mock; the frame and the shell's bar; a caged figure leaving; vibrancy on a screen; a scene's line) | Their asks are closed in `run/asks.jsonl`. What they built is the slice's, at the tag |
| 2 (the Offices fight close under the busy line) | Stands. No screen is composed again |
| 7, 8, 9 (two pictures painted before the colours; `camhit` a little large; likeness by eye) | Stand. Nothing is painted again (LN193) |
| 10 (no two corridors share a run, held by the drawing and no test) | Stands. The slice redrew the plan's corridors; its version comes with its round |
| 11 (the image tool's paths and lock) | Its asks are closed |

## Late notes

Read at the start, at each append to my notes and before finishing: 86 rows, LN6 to LN200, none added while I worked.

| Row | Status | How, or why |
|---|---|---|
| LN6, LN7, LN8, LN10, LN11 | taken | Carried from round 2 unchanged. The last boss ends in a box too, the room |
| LN12 | taken | (1) and (4) carried. (2) One entry is now taken; its look is held off the tale's shape, and the entries check passes. (3) Every defeat is a cage, the last boss's among them |
| LN16 | taken | Scratch in my seat's own folder; the gate run with `--runs` into it; no process left; nothing painted or built |
| LN17, LN18 | taken | Carried as built, with their dated comments. No number moved. The new frame states keep the frame |
| LN19 | taken | Carried. The last boss is the one old thing not afraid until the end; its fear is its size |
| LN21, LN22, LN23 | taken | The plan carried. The page with a number is pinned on the Yard's plan |
| LN24, LN25 | taken | Carried. The dark picture and the smudge copy no real player's dress; the step beyond uses the watching count |
| LN171, LN172 | taken | In "What the mechanic may rely on": a tally drawn as a count means days held; a count is drawn on the thing it acts on; the dress's three are told apart from a fight's counts |
| LN187 | taken | This is the round it asks for: revised on T1's third round and T2's fifth |
| LN192 | taken | No look changed. One file changed, by addition only |
| LN193, LN200 | taken | No flat picture, no batch, no screen composed. The new things are in words for the redraw |
| LN194, LN195 | taken | The look relies on a beaten thing going into a box and on nothing else of the mechanic; energy's drawing stands ready |
| LN196, LN197, LN198 | taken | The last boss and the ending's three pictures, as the kept style shows them, from the entry's page alone; ask `T6-smudge-shape` |
| LN9, LN13 to LN15, LN20 | not mine | The genre, T3, T4, T2's third round, the harness |
| LN26 to LN29, LN34, LN40, LN43, LN115, LN116, LN119, LN124, LN127, LN151 to LN153, LN155, LN156, LN160, LN163, LN165, LN169, LN170, LN173, LN175, LN179, LN181, LN182, LN184, LN185 | not mine | Placed at T7. LN26 to LN28 changed the look, and those changes are in the slice's packet |
| LN30 to LN33, LN35 to LN39, LN41, LN42, LN44, LN125, LN126, LN154, LN161, LN174, LN176 to LN178, LN180, LN183, LN188, LN189, LN199 | not mine | Placed at T1, T3, T4, T5, A1, A2, A3 or G4 |
| LN186 | not mine | The tag is the maintainer's. I read the packet at it |

## Asks

- **Filed:** `T6-smudge-shape`, to gameplay. The story's synthesis gives SCP-3125 "five blunt arms" and calls the look
  ours; a tale of the wiki draws that shape and the credit does not name the tale. The story stage strikes the arms,
  or credits the tale.
- **Open and addressed to graphics:** `T1-credits` and `T2-credit-3125`. Both are the client's Credits drawer, the
  slice's and G1's. Neither is this stage's to close.

## Decisions the owner would have been asked

| What | The alternative | Evidence | To overrule |
|---|---|---|---|
| Nothing is redrawn, though the brief says to redraw what the change before it changes | Compose the smudge on the Yard fight, or paint the last boss | LN193 is the owner's and outranks the brief. The story says it asks no picture of this run | Draw a smudge in `compose/frame.py` and compose screen 3 again |
| The slice's changes to the packet are left on its branch, and my edits are placed to merge with them | Bring its 216 lines to the trunk now | They are the slice's work, and its pen section is being designed again. The merge is shown clean | Merge the packet from `beast-v0.5` |
| SCP-3125 has no ink line and no colour of its own | Round 2's rule for an old thing: pale, with one strong cold colour | The story calls it a smudge on his lens; with no line it reads as on the lens in a style where everything else has one | An entry for it under "Character colours" |
| It has no arm and no count of five | The story's "five blunt arms" | A tale of the wiki draws a five-fingered hand, and the credit names the entry's page alone (T2's referee, finding 1) | Credit the tale; then the row in "Belongs to one work" goes |
| The smudge is in every shot from the control room on, fights too, as a rule for the redraw | The story's reading: in his lines and the story's pictures only | His line says "in every shot" three times, and the screen is his video (LN18). It lies on no figure, plate, intent, caption or card | Strike "a fight" from "It keeps its place" |
| The dark picture is deep bottle green | Black | The style has no black | The row in the new part's table |
| One step beyond: the watching count stands at everybody in the ending's second picture | No step beyond, since nothing is shown | LN197's "everyone at once" is the dress's own number. It gives that number something a person can explain (LN172) and is still spent by nobody | Strike the paragraph |
| The packet tells the mechanic stage what the look fixes | Say nothing, since no look changed | The style is read before the mechanic is designed (L13-style), and the research's count of counts has a look side | Strike "What the mechanic may rely on" |
| The last boss is written in prose, not in the art tables or "Character colours" | A row and a colour line | A row would have the catalog write a job nobody paints (LN193) | Add both |

## Done

- Read the research's third round and the story's fifth for what each means to the look.
- Added to the packet, in words: the last boss, the ending's pictures, the dark picture, and what the mechanic may
  rely on. Changed no other line of it.
- Painted nothing, composed nothing, and left every picture, screen, table and script byte for byte.
- Showed the gate again, the art tool's reading unchanged, and a clean merge with the slice's packet.
- Filed one ask.

## Open, worst first

1. The look as built is in two places. The trunk's packet is round 2's with this round's additions. The slice's
   changes (LN26, LN28, the rooms, the pen) are on its branch and at the tag until its next round merges them. A
   reader of the trunk's packet alone reads old things as afraid in every pose, where the built game paints the attack
   as its worst. The packet's head now says so.
2. The story's synthesis still gives the last boss five arms (`T6-smudge-shape`).
3. Nothing of the last boss or the ending is drawn or measured. The packet's words for them have met no picture, so
   whether a patch with no line reads at fight size is untested. That is the redraw's (LN193).
4. On the base, since the story's fourth round: screen 3 gives the Porter a health plate and an intent, and the story
   never has him fought. It is not composed again.
5. Round 2's items 2 and 7 to 10 stand, as the table above says.

## Left

- No picture of SCP-3125, its page, the room by the gatehouse, the ending's three pictures or *No Such Department*.
- No screen with the smudge, the dark picture or the last fight.
- No row for the last boss in the art tables, the pose plan or "Character colours".
- The slice's amendments to the packet are not on the trunk.
- The Credits drawer (`T1-credits`, `T2-credit-3125`) is the client's.
