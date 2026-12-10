# T2 r1 draft-3: the report

The draft is `docs/yard/beast/story/draft-3.md` in the gameplay lane (`yard-trunk-lanes/gameplay`), 648 lines,
written blind. It is not committed: the stage's end commits it.

## What it is

- **Title.** *A Cell for Everything*. Also searched: *Back in Your Box*, *Everybody in a Cell*. The search found no
  game, film or book with any of the three names.
- **Hook.** Every cell on the Site has opened, and the one monster who loves cages walks out of his to lock
  everything back up, the Director last.
- **Frame.** research.md 4.1's third, *By the Book*. No late note gives a seat a frame. Delve's T2 gave draft-N the
  Nth frame, so this draft does the same.
- **Villain.** The Site's Director. She is met in the second intro picture, where she shuts the shelter door with
  Ruth still outside. Her breach procedure is the spine. The Retriever (Act 1) serves her. The burn team's Captain
  (Act 2) answers to her. She is the Act 3 boss, at the lid of the Disposal.
- **Premise.** The Beast's cell has no lock, because he never leaves a cell he has shut himself. The power fails, he
  walks out with Ruth, and he cages everything. He cages the Foundation's staff by their own rule: anyone who has been
  near an anomaly is held for observation. Then he walks back into his own cell: "Day one."
- **World.** Act 1 is the Cell Block, Act 2 is Admin and Act 3 is the Vault, each with its ground and its light.
- **Between fights.** Home is his own cell: his bunk, Ruth reading a page from the book, and Nan trading through the
  bars of Cell One. The map is the floor plan of the area, with the doors he can reach. A door he walks past brings
  its thing back in a later fight. A door he shuts becomes his cell.
- **Spine and pool.** Each act has its spine. The pools hold 16, 11 and 8 pieces, with two linked pairs in Act 1 and
  one in Act 2. Section 7.6 has three sample runs.
- **Collectible.** The ID cards of the Site's four department heads, taken by caging them. Each one shuts off one of
  the Director's tools in the last fight. Every run also gets the Director's spare card at Act 3's midpoint.
- **Seams and ending.** Section 8 has the cutscene at each seam and the ending. Section 9 marks all 15 lines of the
  parity table. Section 12 proposes a voice page.

## Checks run

- `python3 docs/yard/beast/research/tools/belongs.py check docs/yard/beast/story/draft-3.md`: exit 0, no hits. I
  tested the tool on a scratch file holding two listed names, and it caught both (exit 1). `belongs.py lint`: exit 0,
  7 files, 263 rows.
- `pnpm yard check --stage T2` was not run. Its checks read `bible/story.ts`, and a draft writes none. The
  synthesis's story checks and the lint's dealer (`story.collectible`) are not run on this draft's data.

## Late notes, as the file stood at my last read (LN6 to LN14)

- LN6, taken: the Beast is an SCP who cages everything. His cell, his want and his look come from the SCP side.
- LN7, taken: the story's count is a tally on every cage, "That's day one" after the first boss and "Day one" at the
  end. T3 builds the mechanic as the owner gave it.
- LN8, taken: the spine is a breach in which he passes up the way out three times. Act 2 cages the staff and Act 3
  the Director, and the ending puts him back in his cell. Ruth alone stays outside (decision below).
- LN9, taken: the world is a containment site in breach, seen as a challenge video.
- LN10, taken: the pool pieces play on the video formats (hide and seek, the prize cupboard, counting, one more day in
  the white room, prizes for everybody). Naming the cards is A3's job.
- LN11, taken: the place is played straight and only the Beast is bright (5.4).
- LN12, taken: (1) no real name, brand, platform or event, and the names check passes; (2) no real wiki entry and no
  entry number, the setting's words credited as a general idea; (3) every boss is caged, not killed; (4) the horror is
  the place and the comedy is the Beast's eye.
- LN13, not mine: each mechanic draft's routes to breaking the game belong to T3.
- LN14, not mine: what each card in the mechanic module grows with belongs to T4.

## Decisions the owner would have been asked

Section 11 of the draft has the full table, with how to overrule each one. The main ones:

1. The frame is *By the Book*, by seat order.
2. The villain is the Director, not a loose thing or a rival host.
3. His cell has no lock, and he goes back in at the end.
4. Ruth is the one person left uncaged, so someone brings the trays.
5. The Foundation is caged by its own rule about being near an anomaly.
6. There is no genre turn (defaults 2 and 7 dropped). Defaults 3, 4, 5, 6, 8, 10, 11 and 12 are taken.
7. The run layer is the lead board drawn as a floor plan of doors, and a passed door's thing comes back later.
8. No real wiki entries are used.

## Done, and open

Done: the whole draft, with its name and title searches, and its parity marks.

Open:

- The rule that a passed door's thing joins a later fight has no engine support yet (about S). The synthesis files it
  as an ask to A1 if it keeps this run layer.
- The kit's promise (1 to 5 pieces, two finales) still needs the lint's dealer, run on `story.ts`.
- The lines still need the judges' read-aloud and, later, the cold read.
