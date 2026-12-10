# T1 r1 p0, unit-4-licence: the SCP licence and the entries

Stage T1 (research) of `beast`, round 1, unit `licence` of the architect's plan. Lane: words. Every path below is
from the lane's root; the research folder is `docs/yard/beast/research/`.

## What was done

| Path | What it holds |
|---|---|
| `docs/yard/beast/research/licence.md` | The reader: what CC BY-SA 3.0 asks, how the wiki asks to be credited, what "derived" covers, what share-alike means for this repository, where the credits live, the entries and what came back, what is not under the licence, the name and the logo, what later stages do. 23 references by site and title. |
| `docs/yard/beast/research/entries/seed.json` | 102 pages, by hand: the house game's 11, the 15 best-known, the top 30 by rating (18 new), the Groups of Interest hub and its 51 group hubs, 5 Foundation guides, and SCP-963. |
| `docs/yard/beast/research/entries/entries.py` | `fetch`, `build`, `add`, `check` to shape D, plus `top N` (the population behind the top-rated set). Stdlib only. Reads the page, its licence box, its revision history, the source of every revision whose comment names a picture, Crom's attributions and the series index, one request at a time with a pause. |
| `docs/yard/beast/research/entries/entries.json` | Built by `entries.py build`: 102 entries, 28 usable, 58 unsettled, 16 not used. |
| `docs/yard/beast/research/entries/test_entries.py` | 21 stdlib tests on planted pages, no network, plus three checks on the committed data. |
| `docs/yard/beast/research/belongs/licence.json` | 33 rows: the not-used entries, the sculpture, the non-free pictures, the wiki's emblem, the trade marks. |

## The gate, part by part

- **Every claim tagged.** `python3 tools/tags.py licence.md` lists nothing (exit 0). A planted untagged bullet, a
  missing R id and a host were each listed when tried on a copy.
- **40 references with no stops.** Not this unit's part (`look`).
- **Belongs.** `python3 tools/belongs.py lint` passes over all six files (234 rows). Three match strings that
  genre already holds ("ikea", "dr bright", "jack bright") were left to genre's rows; mine name them in `why`.
- **Entries.** `python3 entries/entries.py check licence.md` lists 54 lines: every entry licence.md names that is
  not usable, as expected for a page that lists them.

## Tests

- `docs/yard/beast/research/entries/test_entries.py`: 21 pass. Among them: a planted not-free picture gives not
  used; a seed marking an entry usable is refused (exit 2, nothing written); an unread page gives unsettled; a
  page without history is unread; a deleted file with no record is unknown; SCP-173's files are not free; a picture
  only a past revision embedded is unknown; `check` lists an absent entry and a not-used one and passes a usable
  one; `SCP-0863` resolves to page scp-863; no address in `entries.json`; every committed use follows the rule.
- Mutation check by hand: ignoring not-free pictures, letting a seed force usable, freeing CC BY-SA 4.0, and
  treating an unread page as read each turned the suite red.

## The base already has this

The house SCP card game names 11 real entry numbers and credits none; the tree has no licence or credit for the SCP
Wiki; and its "SCP-1004" names an entry the wiki deleted in 2022 with all of its author's works. Reported, not
fixed.

## Decisions

- **D-L1. The game's licence for the free test is CC BY-SA 3.0.** A CC BY-SA 4.0 picture is therefore not free, and
  eight group hubs are not used for one. Alternative: 4.0. Evidence: the wiki's guide says "MUST" 3.0; its 2026
  statement says "3.0 or later"; the licence allows a later version. Overrule: set `GAME_LICENCE = "4.0"` in
  `entries.py` and build again once the owner picks 4.0 (T1-notice).
- **D-L2. "Shows or showed" counts pictures removed long ago.** 28 entries, SCP-682, 106, 999, 914, 087, 500, 131,
  529, 1048, 055 and 3000 among them, are unsettled only by removed pictures with no licence on record.
  Alternative: count only the pictures a page shows now. Evidence: the architect's rule says "shows or showed",
  and SCP-173's barred picture is itself a removed one. Overrule: the owner says removed pictures do not count;
  `pictures_of` then drops history-only pictures, or a reader settles one in `KNOWN_PICTURES` with a source.
- **D-L3. SCP-231 is marked not used in the seed** [judged]: its subject is the ritual abuse of a child.
  Alternative: let the rule decide (it would be unsettled). Overrule: drop the seed's mark.
- **D-L4. SCP-1004 and SCP-963 are marked not used in the seed**: the wiki deleted them. Alternative: none sensible.
- **D-L5. Likeness, by a table in the script**: SCP-173 (the sculpture), SCP-1981 (a real head of state), SCP-3008
  (a real retailer). Alternative: judge text only. Overrule: delete the line in `LIKENESS`.
- **D-L6. "The groups of interest pages" is the hub and the 51 group hubs of its main list**; the hub's "additional
  groups" are not seeded. Group hubs take the same rule as entries, though a group as a general idea needs only the
  wiki's credit (licence.md section 7). Overrule: `entries.py add` any other page.
- **D-L7. Authors come from the licence box, then Crom.** The guide's suggested ranking site was not used.
- **D-L8. Individuals on trade mark registers are not named**; the Russian applicant is "a Russian resident", the
  Indian applicant "an individual".
- **D-L9. The T1-credits ask says the drawer lists the type faces and the music**, where the architect's text said
  "music only": the drawer also names the faces.

## Hand-off to the join

### Findings
- The whole game is an adaptation: the wiki's staff say a work in the setting is derived even with no existing anomaly [read: licence R5], so beast's pack, story, pictures, wiki and documents go under CC BY-SA [inferred: licence section 3 and section 4].
- The repository has no licence file, and nothing in it credits the SCP Wiki [counted: licence R20].
- The version is open: the guide says "MUST" 3.0, the 2026 statement says "3.0 or later", and the licence allows a later version [read: licence R1, R2, R5].
- 102 pages read: 28 usable, 58 unsettled, 16 not used; of the 15 best-known only SCP-096 is usable [counted: entries/entries.json].
- Not used: SCP-173 (the sculpture's photograph, non-commercial permission only), SCP-2521 and SCP-3199 (pictures used with permission), SCP-3008 and SCP-1981 (a real retailer, a real head of state), SCP-963 and SCP-1004 (deleted by the wiki), SCP-231 (the seed), eight group hubs (CC BY-SA 4.0 pictures) [read: licence R2, R7, R8, R9, R21, R23].
- A group of interest, a character or the Foundation as a general idea needs only the wiki's credit; a specific entry or tale credits its article and authors [read: licence R2].
- The wiki holds no trade mark of its own; others hold live marks on "SCP" names: DR. SCP and THE SCP EXPERIENCE (fiction podcasts), V/H/SCP (a film), the clothing marks, and marks in China, India and Russia [read: licence R4, R15, R22].
- The client's Credits drawer and the wiki have no place for SCP credits [read: licence R17, R18].
- The USPTO's search service answers through its own search route though its documented route does not; format's page reports the register unreached [read: licence R15; read: format.md].

### Frames
- none

### For later stages
- T2: prefer invented entries; keep out SCP-173's look, SCP-3008, SCP-1981, SCP-963 and Dr. Bright, SCP-231; credit the wiki for the setting [read: licence R2, R23].
- T3: run `entries.py add` then `entries.py check` on every entry a mechanic names; only usable entries; groups as ideas credit the wiki [read: licence R21, R2].
- T4: carry each real entry's id, title, authors and page into the game data, for the Credits drawer [inferred: licence section 5].
- T6: draw every picture new; no statue that reads as Untitled 2004; the game's own emblem, not the wiki's [judged: licence section 8, section 9].
- W1: a credits page and a licence line in the frame of every wiki page [inferred: licence section 5].

### Forks
- F1, the version: CC BY-SA 3.0 or 4.0; settled by the owner's notice (T1-notice).
- F2, the scope: a notice over beast's folders, over every content folder, or GPLv3 for code with CC BY-SA for content; settled by the owner (T1-notice).
- F3, the marks: whether the marks in China, India and Russia matter depends on where the game is sold; settled when the game is distributed beyond the web build.

### Disagreements
- none

### Not reached
- The wiki's licensing master list: tried the page (404); not sought further.
- The wiki's own account of the trade mark dispute: tried Crom's search (no page); read from English Wikipedia, whose API answered 429 while the plain page answered.
- The USPTO's documented search route: 405; the search service's own route answered.
- TMview's API: a bot check; the browser read it. WIPO's Global Brand Database: not tried.
- The Chinese marks' applicant: not shown in TMview's list; the marks' own pages not opened.
- Pictures hot-linked in a revision whose comment names no picture: not seen by the method.

### Asks filed
- T1-credits
- T1-notice

## What is done and what is open

Done: licence.md, the entries tool, its tests and its data, the belongs file, and both asks.

Open: the notice and its version (T1-notice, owner); the Credits drawer (T1-credits, graphics); the wiki's credits
page (W1); 58 unsettled entries, which need a source for each unknown picture or the owner's reading of D-L2.
