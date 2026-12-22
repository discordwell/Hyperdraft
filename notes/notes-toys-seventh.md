# Toy: a seventh joins

Worktree ~/wt/toys (branch pelagic/toys), shared with the ink's and the guests' makers: commit only toys/seventh/ and small additions to toys/base/, at once.

## Decisions
- Animals: nautilus, king crab, herring ball, orange roughy copied out of pelagic/figures (skin/pool) into seventh/pool/, put in by seventh/figures.ts (build.ts has a stand-in for skin/figures.ts, made by the guests' maker).
- Who goes: as the kernel's `firstToGo` (a fry first, the smallest, then the LAST to join). base/fight.ts takes the first fry: other toys keep it, this one has its own Run.
- Six places as six fixed nests behind Maren; the newcomer takes the nest of the one that goes, nobody else moves. So two things move and no more.
- One at a time: a card that brings several has each join, be answered, and make room before the next. (The kernel counts all of a line's joins before the first is answered: Sea Lily beside The Bloom gives 36 there, 21 here. To be said in the report.)

## State (plays; committed)
- seventh/: rule.ts (Flood: one at a time, every step kept with its fight), cards.ts, fight.ts, places.ts, score.ts (when each step happens), paint.ts, main.tsx (what is where), figures.ts + pool/.
- Base additions made: Toy.play / home / bornAt, Table.finish / sendHome / homing, own plays do not block buttons, a phone's cup without sources.
- Looking scripts in /tmp/seventh: a.ts (each kind of card), b.ts (Rise, UNDO, END TURN, round again), c.ts (the newcomer itself, attackers, the end).
- Hunter 48 health: of about 4000 ways to play the first hand 3 in 100 win in one turn.

## Done
- Played by script at both sizes (every card, drops back over the hand, UNDO twice, cards one on another, Rise, turn 4, a death, a win, UNDO of a win, round again) and by 120 random real presses: no error, no request, page and fight always agree.
- index.html is built from the committed base (/tmp/seventh/clean.sh archives HEAD, puts seventh/ in, builds): others had uncommitted base changes at the time.
- For the report: Sea Lily + The Bloom, and what differs from the kernel (one joining at a time).

## Mend after the stranger's play (08:35)
Scripts in /tmp/seventh2. The page he played was built before base 465ee1e5d: frame round END TURN, phone names, are mended there by a rebuild. To do:
1. Who goes: her six stand in the order they would go (biggest at the top, fry last, next to the heap); the newcomer slides in at its rank and pushes the last one off. Places clear of Maren's bar and arms.
2. Rise: an empty card place with its picture at the hand's end, in a slot of its own, lit when it is held.
3. Shoal: +N on the plate, the strike's number on its run.
4. A follower read by hover / tap (ink/read.tsx). 5. No guard where nothing comes; a guard whose strike goes away waits again.
6. Bloom's fry crossed and counted. 7. Held card smaller, off the heap. 8. Mana cup, UNDO's name, hand of eight, raised card closes on any press, finger on a shield, strike number gone once struck, Maren dies.

### Done (commits e8626421d, 8247c32cd, 520357284, cb3b529fe)
All eight above, and after playing it again: the ball that joined seventh had no place for a moment and vanished (now at the edge), the hunter's strike has its number on every turn, what strikes land stands clear of plates and of each other on a phone, a Sea Lily's +N is said by the heap when she is the one that sinks.
Checked: 600 random fights by the rule (rule.test.ts), v1-v4 at both sizes with pictures (cards of each kind, rise, shoal, guards, dead lane, a guard whose strike goes away, death, win, UNDO of a win, round again), random real presses at both sizes.
Pictures are taken on worker the worker with /tmp/seventh2/go.sh (its script goes to ~/seventh2, the toy to ~/job/toys).
The guests' maker has uncommitted changes in base/: seventh/index.html is built before them. Build it again only with the base committed.
Last: random presses clean at both sizes with the check that knows the hand of eight; page built before the guests' base commit 728dde11c, its source still typechecks on it.
