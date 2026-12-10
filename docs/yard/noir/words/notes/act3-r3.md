# act3, revision 3 (the last): notes

Revising sections/act3.* against the second cold read, cold2/act3.r2.md. The row answers are in notes/act3-r3.answers.json and are applied with `node tools/words/rewrite-section.ts act3 ../docs/yard/noir/words/notes/act3-r3.answers.json` (run from yard/). The tool now reads act3's wrapped file shape (`{ about, section, rows, words, entries }`) and keeps its counts, and its render check also finds painted words («...» outside a [Cut] list). One row was added by hand: `new:run-bar:kit:note`.

## Progress

- [x] Read worker.md, WORDS.md, VOICE.md, voice-decision.md, first-run.new.md, sections/README.md, notes/act3.md, notes/act3-r2.md
- [x] Read the four act3 files and cold2/act3.r2.md; checked the built steps and moves (content-noir/src/act3) so each new name says what the step or move does
- [x] Extend rewrite-section.ts to read act3's `{entries}` shape; render check counts painted words; tsc passes
- [x] Write the answers file; --check; apply (114 answers, 20 cuts)
- [x] Hand edits: read.md italics and headings, the kit note (new key), pictures.md, facts.md
- [x] Read the route aloud: the foreman's doubled "for" and Dot's "the club where the ball was" rewritten
- [x] Aligned with Act 1's round 3 (committed while this ran): the shared street moves take Act 1's names (Rats, Boarded up, Cold water, Rising water, A drink for you, Laying bets); The Lake as the truck's room was already the same
- [x] render check 260 of 260; tally below
- [x] Commit and push (16fc78496)

## Tally (read-through, [Cut] lists stripped; tools/words/tally.ts)

Sentence words 878 to 735; all words each once 1422 to 1298; screens with no sentence 47 to 60. Lines holding a name or "sir" 24 of 63 to 11 of 50. words.json after: 1490 to 1369 (each string once, all rows).

## Decisions

- Every step the reader called a bare noun now says what to do (Read the type backwards, Ask the foreman, Open the gate, Look in the mirror, Show the porter the order, Read one more page, Read the marks, Find the missing men, Look at his hands, Stop the singing, Find the October books, Compare the signatures, Run off the lamplighters, Stop the game, Light the furnace, Force the cab door, Haul the driver out, Search the glovebox, Hear him out, Find her husband, Get her husband back, Back away from the mirror, Read the telegrams).
- The possessive stamp: finds are named for what they are, except where a person would say the possessive (Tuesday's chalk, The Trust's books, The choir's hymn, A lamplighter's taper, The servants' hymn, Tuesday's mark); five "somebody's" cast names cut to the kind's plate, two renamed (a masked gentleman, the cart driver).
- Closes: six cut to pictures (Tuesday's square, the motorman, the super, the stevedore, the drifter, Doc's cart), and Vail's turn trimmed. Openings cut: the choir, the Recorder, the trolley, the shell man, the lamp's gentleman, Tuesday at the coffee fire.
- Weapon-named attacks stand (Brass Pole, Hymnal, Carving Knife, Glass Edge), as Act 1's Razor and Club and Act 2's Nightstick and Pickaxe are.
- Stands, with reasons in the answers: Ambrose Hale's eulogy line (now the one line that says the ball is his memorial), Ashworth's "Thank you", Graves's gate line, Pale Crawler, Alderman, the Athenaeum Choir.
- Guest from Below is Faceless Guest; Hollow Man is Dead Man; Recorder Penhallow's plate is The County Recorder; Stop Press is Stop the Presses; the Lamplighters' Round is The New Lamp (its room The Lamp Post).

## For the editor (not mine to change)

- Act 1 keeps bare-noun steps in the same street cases (The cab door, The glovebox, The drifter's story, The furnace); Act 3 now names them as actions. One name across acts needs one choice.
- The kit's pencil note is chrome's kind of string; it lives in act3 as `new:run-bar:kit:note` until chrome takes it.
- seams.read.md day 4 still shows the night porter behind the glass bringing the midpoint, and the night porter is an enemy in the Reading Room; act3's card is Dot's.
- The build points Show the porter the order at Dot (`subject: { person: DOT }`); cast names cut to null need builders to drop the names (the Dead Cart's `CARTER` constant is renamed, not cut, since a step defeats him by name).
- Nine stays as a motif upstream: Pier Nine (Act 1's place), Number Nine (Act 2's mine), Room 9. Act 3 no longer adds page nine or Number Nine.
- cold2/ is untracked in this worktree; these notes and the answers cite cold2/act3.r2.md.
