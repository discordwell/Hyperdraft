# T6 r3 p0 critic-buildable: notes

- Lane: yard-trunk-lanes/graphics. Scratch: yard-trunk-lanes/beast/scratch/T6/r3/p0/critic-buildable.
- Late notes read at start: 86 rows, LN6 to LN200.
- Read: the brief, revise.md, the revise seat's notes. Lens: can it be built in this engine and proved by its checks.
- Lane state: one file changed, the packet (102 lines added, none removed). Gate run in the lane with --runs to my
  scratch: hue-spread pass (32), public-paths pass (106), vibrancy-and-busyness pass (37); same as run/verdicts/T6.json.
- Merge of the revised packet, the base and the slice's (tag beast-v0.5): git merge-file exit 0, no conflict marker.
  After the merge the packet says both "the tin of chalk is struck" (slice, section 3 and decision 15) and "energy has
  a drawing ready" (new part). Not a contradiction in fact, but "ready" is a Pillow mock (compose/frame.py energy()).
- Opened screens 2, 3, 4, 5 and the Act 1 close at 1024, screen 4 at 2560. Run page: the key is taped in the
  picture's upper left (1024: x 20-220, y 120-490). The packet puts the smudge "upper left ... in every shot: a
  fight, the plan, home, a scene" and lists what it never lies on: figure, plate, intent, caption, card. Not the key,
  a room or a path of the plan. At 1024 a card-wide patch in the upper left lies on the key (LN22, LN24).
- Probe (scratch/probe.py, screen.py measure, the Yard fight at both sizes):
  dark picture (window filled with INK): hues 2.13 at 1024, 1.67 at 2560; strong colour 0.7%. The screens line in
  packet section 12 is "at least 3.83" hues. So the dark picture fails screens/scenes by design if a folder holds it.
  A pale patch with a soft edge, put in the figure mask: outline median 6.8 (1024) and 2.8 (2560), 91% and 94% of its
  edge under the line; the outline line is median at least 17.7 and at most 11.9% under. Hard-edged: 72.9, passes.
  So the last boss fails `outline` by design when it is a figure in the mask; the packet does not say it is ground.
- Late notes re-read: 86 rows, none new.
- Checked again, all as the revise seat says: the art tool reads the same recipe and colour lines from the base and
  the revised packet (scratch/blocks.mts; the slice's differs; the merged file reads as the slice's); belongs.py and
  entries.py exit 0 on the packet (--dir docs/yard/beast/research), a planted SCP-173 exits 1; test_style.py ok;
  refs.mts --check ok; git status in the lane: the packet alone.
- Story 5.4 (synthesis line 396): the smudge "is in the story's pictures and his lines only. Nothing is asked of the
  frame or of the fight screen: the style stands (LN192)". The packet's decision (c) puts it on every page.
- Engine: a row's scene is panels, each a picture key and 0 to 2 lines (core content.ts RowScene, EndingSays), so the
  dark picture is a panel with no line: expressible. The Control Room is row 10 of Act 2's spine in every run, so
  "from the control room on" needs no new fact. The stage draws a ground as a picture or a drawing in code by key
  (shell stage/backdrop.ts), so a smudge in a ground is a second key; figures are sprites over it.
- The pose plan asks idle, attack, hit, defeat and a boss's contact frame; the packet gives the last boss idle, attack
  and defeat. No hit, no contact frame, no place for its plate and intent.
- On the trunk three kinds have no defeat picture (office guard, kennel dog, fence walker): "every enemy's defeat pose
  is the thing in its cage" is the plan. The tin is `energy` in compose/frame.py, a mock; no client has it at the tag.
- The soft patch of the probe, by eye at 1024: reads as a lamp's glow in the Yard. Crude; said as such.
- Late notes re-read: 86 rows, LN6 to LN200, none new. Next: the report.
- Report written: run/results/T6/r3/p0/critic-buildable.md. Late notes at last read: 86 rows, LN6 to LN200, none new.
