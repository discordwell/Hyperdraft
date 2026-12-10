# Check A: the rulings and apply.ts

The independent check of two finished units on `yard-words`: the maintainer's rulings (period names back, `owner-lines.md`, commits e0fc0fcd8 and b206c37d9) and the tool that writes `words.json` into Her Mark (`yard/tools/words/apply.ts`, W1, cdf865e07 to a1aefd405). The checker wrote neither. Working notes: `notes/check-a.md`.

## Verdict

The table is ready in its words. The tool is safe to run: in every break below it reported what it could not do and wrote nothing wrong, once one silent mis-write was fixed. Neither is ready to run unattended after the story team's merge, for one reason: a client key is its file and line, and the story branch moves about 250 of them. Run on `yard-story` merged with this branch, `apply.ts` applies none of those 253 client entries and `--check` fails on 315 moved or gone keys. Nothing re-keys them, so the first thing that goes wrong after the merge is a builder renaming about 300 keys by hand in five section files. A re-key step (rename a moved key when its old text stands at exactly one key of the same file, and match a built plan line to its `plan:` entry) would do 296 of them.

## 1. The rulings

### owner-lines.md, read as the owner would

- Every line spoken on his run as sent (`first-run.new.md` at eee8fbd86) is there, in play order, with its speaker. Every quote is an entry's `new` text, word for word. The landlady's Sorkin card and the chalk card are each two fields (the close's `hands` and the hook), shown as one line.
- Every line that differs from what he was sent shows the sent line and why: 11 lines. The two lines the page marked new are the plan's, and say so.
- **Fixed.** The plan's closing Act 1 panel 3, Augie's "I signed the Ragman's papers for two years and never read one.", is on his run after the Ragman's close and before ACT TWO, and was missing. It is now in a section "The end of Act 1", marked new; the intro says the plan adds three lines.
- **Fixed.** The chalk boy spoke as "The road kid", the words of the jungle enemy's plate that the page's last paragraph lists as a period name back. The rulings say the game shows one road kid; the owner's page showed two. He is "The boy from Tuesday's fire" now. The picture briefs still call him "the road kid" (`act1.read.md` 311, `act3.read.md` 209 and 673, `act3.pictures.md` 13, `seams.pictures.md` 66, `chrome.read.md` 747); a painter could put the enemy's face in his corner.

### The period names where a player meets them

- No restored name leaves a player unable to act. Plates carry no name on screen (`EnemyPlate.tsx`: the name is the tooltip, "the jostler · Pickpocket"), steps are filled by their symbols, and cards and relics say what they do.
- No period word is in a button, label, heading, setting or note in the table (373 entries of those kinds scanned).
- One name for one thing holds across the acts, with one exception the table cannot reach: the shop. After W1 it is SHOP, "the shop" and "Shop" everywhere the table reaches, and still "The Fence" in three places: `dayoff.tsx:48`, the shop sign's tooltip title, which is in no census row; `RunBar.tsx:105` "Spent at the Fence." (cut, waits on W10); `Fence.tsx:104` "Runs the Fence." (cut, waits on a person).
- "Not a bull" shows in the jungle's first beat; the Yard Bull's plate comes in the second. The step is understood from Tuesday's "a cop in the jungle" and "They can tell a cop by his shoes", not from the plate VOICE.md says stands beside it.

### The fixed lines, read aloud

Each reads as its person: Augie's "I read her all of it but my name." and "He didn't say a word until his mother's stop."; Tuesday's card and "Hers is the third bedroll from the fire."; Sorkin's "The silver? A charity buys it, and who am I to ask?"; the Peacoat's homburg; the boy's "Old Tuesday sent me."; the wake card's bathtub gin. Two read stiffly aloud, the owner's call: the Casebook's "The special police's pay" (the possessive on "police"), and "A yard bull's got a drifter against a boxcar at the yards" (yard twice).

### Plants

Planted one at a time through `rewrite-section.ts` into a section file of a scratch copy, then `join.ts`, `join.ts --check`, the render check, the words tools' tests and `vocab-text.test.ts`:

| Plant | Caught by |
|---|---|
| "Read me this carbon. Bring my Dot home." on intro panel 2 | `join.ts --check` (the ban, and first-run.new.md), the words tests, `vocab-text.test.ts` |
| "Close the case before this fills (rule 138)." on the rival's note | `join.ts --check` (rule number, and first-run.new.md), the words tests |
| "THE FENCE" on the calendar's label | nothing |

The third was a missing check. **Fixed:** `voice.ts` now holds a period word in a button, label, heading, setting or note as a fault (VOICE.md rule 4), with tests in `voice.test.ts`. The plant is caught by `join.ts --check` and the words tests; the table as decided passes. The render check fails before and after every plant ("999 of 1120 shown rows found"), as it did before the rulings.

## 2. The tool

### The run

In a scratch worktree at a1aefd405: 596 texts rewritten and 106 cut strings removed in 127 files, as reported. The second run wrote no file (702 already new). Measured on the same tree:

| | Unapplied | Applied |
|---|---|---|
| Fast gameplay tests (`game*`, not `sweep`) | 3,987 passed, 0 failed | 3,921 passed, 57 failed |
| Client tests | 609 passed, 8 failed | 584 passed, 33 failed |
| `pnpm typecheck` | | exit 0 |

The 8 unapplied client failures are the missing `loops/frames.jsonl`. No failure on the applied tree is a string in the wrong place: each is a test quoting an old line or name, a rule of writing the table retires, a recorded text, or a text-game command (`hand-run.test.ts` types "fence", which is now "shop").

### Twenty strings, read where they now stand

Act 1: the landlady's close, its `passed` and `hands`; Sorkin's opening and his close in both the close and its swap (two elements, in place); Tuesday's close; the school's opening; Bridget's opening; the brakeman's opening; "Smoke" and "Flames" on the two fire moves that were both "Fire"; Big Sal's "Boys."; the Ragman's "Call a Debtor", "Two Hooks" and "Collect". Seams: intro panels 2 to 4; the act cards' removal (`acts.ts`); the record notice and Settings' note. Chrome: the eight pencil notes (`Margin.tsx`), the rest sign and day-off tooltips (`dayoff.tsx`), the empty relic drawer, the Hard tooltip and the run-in-progress JSX text (`NewRun.tsx`), TUTORIAL on the title, the lead card's facts, the guided panel's lines. Each is the table's new text in the field its key names, and nothing beside it changed.

Cuts removed the field and not its neighbour: the Ashworth study's `opening: null` beside `people: []`, the shell game's `cracked: []` beside its `hands`, Act 1's `beat: []` and `hazed: {}`, the day offs' `line: []`, a beat's `line` beside its `place`. Two cosmetic marks: a cut at the end of an object also takes the trailing comma of the property before it (11 places in the content), and a cut in the middle leaves its comment behind (`acts.ts`, Act 3: "Act 2's twist in one line." now heads nothing).

### Breaks

- **A key whose text is neither old nor new** (Sorkin's opening reworded in the content, the office note reworded in the client): both reported as moved, with what they show now; neither written; everything else applied.
- **An old text twice in a file.** A second, unreached copy in `act1/cases.ts` and in `Margin.tsx`: only the keyed one rewritten. A literal two keys read, one of them a key the table does not hold (the Vault's and the Ledger Cage's scene names taken out of a scratch table): the tool rewrote the shared `loft` constant and renamed both other scenes "The Roofs", unlisted. It excused any key without an entry as rules text. **Fixed:** the probe now reads each key's kind, and only rules or glossary text is excused (`sharesBlock` in `apply-source.ts`, with a test). The same break now lists the Roofs' entry as not placed. On the real table the counts are unchanged; on the story merge the case does not arise yet, but every string the story team adds is a key the table does not hold.
- **A client key moved by three lines** (three lines inserted above `NOTES` in `Margin.tsx`): every key below reported as moved or gone with the key its old text now stands at; nothing written in the file. No neighbour within three lines shares an old text with a different new one, so a shift cannot land a key on the wrong string today.

In every case a writing run exits 0 and lists the problem in its report; only `--check` fails.

### Found along the way

- **The carbon regression test passed with the owner's fault put back.** It excused any built string whose text is an old text the table rewrites, so the intro's carbon line restored after W1 passed. **Fixed:** the test names the six built strings that still say it, each with the unit that removes it (W1, W3, W4, W10), and fails while it names a string the game no longer shows. On the applied tree the W1 strings must come off it, and then the restored line fails the test.
- **`census.ts --check` fails at the branch head.** The trunk merge (b9bf3ae86) moved 54 shared lines in `narrate.ts` and `observe.ts` and added `noirWords.pass` and `passed`. Regenerated, `join.ts --check` reports 100 problems. `apply.ts --check` cannot pass either: it counts the 54 shared keys as moved or gone before it counts them as shared.
- **INTRO_VERSION stays 2 after the apply.** BUILD-WORDS section 6 says W1 makes it 3, so a profile that saw version 2, the owner's, sees the new panels once. The tool writes strings only. Added to W1 in BUILD-WORDS.
- **W1 must land with W2.** The tool leaves each line's speaker as built, so on W1 alone Augie's face stands beside "Ma sent you, didn't she?" and the Ragman's dying line. Section 5 already pairs them.
- **The owner's line survives W1.** Act 1's call ("Read me this carbon. Bring my Dot home.") and the black line wait on W3.
- **The Strand swap is not a table fault**, as the dry-run report says: the table moves Strand's warning to Section Four, whose built opening is still the shift boss's. It works once the story team makes Strand the speaker there.
- **Names inside test quotes are rewritten in fixtures that never quoted the game**: a synthetic step "Pick" became "Pickaxe" (`lints.test.ts`), a fixture move "Foreclose" became "Collect" (`verify/vocab-content.ts`), and a negative control's "The Float" became "Head Start" (`vocab-text.test.ts`). None flips an assertion; the 123 named rewrites need a look by eye when W1 lands.

### After the story team's merge

`origin/yard-story` (a17a1dd5b) merged with this branch in a scratch worktree, the three core and protocol conflicts resolved to this branch's side for the measurement only: 529 rewritten, 99 removed, 47 already new, 83 moved, 232 gone, 7 not placed. The moved and gone are 253 client keys (248 with their old text at one new key in the same file), the 54 shared lines and 8 content keys the story team reworded or built from the plan (Night Court's opening, Act 2's name, Acts 2 and 3's day-off lines, Act 3's call, `tenants_out`). The story team's own new strings are keys the table does not hold, so `join.ts --check` also fails until each has an entry.

## Changed on yard-words

- `owner-lines.md`: the end of Act 1; the boy from Tuesday's fire.
- `BUILD-WORDS.md` W1: moved client keys, and INTRO_VERSION.
- `yard/tools/words/voice.ts`, `voice.test.ts`: a period word in the game's own words.
- `yard/tools/words/apply.ts`, `apply-probe.ts`, `apply-source.ts`, `apply.test.ts`: a shared literal read by a key the table does not hold.
- `yard/packages/content-noir/test/vocab-text.test.ts`: the carbon test's list that shrinks.

Checks at this head: `join.ts --check` passes; the words tools' tests 41 passed; `vocab-text.test.ts` 110 passed; `tsc -p tools/words` and `tsc -p tsconfig.test.json` clean. No applied change is on the branch: the applied trees were scratch worktrees, removed.

## Open, for the builders

1. A re-key step for moved keys (above). Large; the first thing after the merge.
2. Re-key the 54 shared lines and give the trunk's two new rows entries, so `census.ts --check`, `join.ts --check` and `apply.ts --check` can pass at this head.
3. `dayoff.tsx:48` "The Fence": give it a census row.
4. The 10 strings the tool could not place, as the dry-run report lists them.
5. The picture briefs' "the road kid" for the chalk boy.
