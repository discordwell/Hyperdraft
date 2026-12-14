# The SCP licence: what beast may take, and what it owes

Stage T1 (research) for beast, round 1, unit `licence`, 2026-12-10. This page answers LN12 (2): what the SCP Wiki's
licence asks of the game, what share-alike means for this repository, where the credits go, and which entries and
pictures the game may not use [judged: the unit's scope, from the architect's contract]. Each entry's facts are in
`entries/entries.json`, built by `entries/entries.py` from `entries/seed.json` [read R21].

Tags: `[read Rn]` a source states it, `[counted: how]` counted here, `[inferred: from ...]` follows from named
claims, `[judged]` this unit's opinion. Nothing here is legal advice; the wiki itself tells game makers to take their
own counsel [read R2].

## 1. What CC BY-SA 3.0 asks of the game

- **Credit.** Anyone who shares the work or an adaptation keeps its copyright notices and gives, as fits the medium:
  the author's name or pseudonym, the work's title, the address the licensor names for it, and for an adaptation a
  credit line naming the use ("based on the original work by ...") [read R1, section 4(c)].
- **As prominent as the rest.** Where an adaptation lists credits for all its contributors, this credit sits among
  them and is at least as prominent as the others [read R1, section 4(c)].
- **Share alike.** An adaptation may be shared only under this licence, a later version with the same elements, or
  a jurisdiction port of 3.0 or later, and a copy or the address of that licence goes with every copy [read R1,
  section 4(b)]. No licence outside Creative Commons is compatible with BY-SA 3.0; GPLv3 is compatible, one way,
  with BY-SA 4.0 only [read R6].
- **No extra terms, no locks.** The sharer adds no terms that narrow the licence and applies no "effective
  technological measures" that stop a recipient using its rights [read R1, sections 4(a) and 4(b)].
- **No endorsement.** The credit may not suggest that the authors or the wiki endorse the adaptation [read R1,
  section 4(c)].

## 2. How the wiki asks to be credited

- **The form.** The wiki's guide gives its own example, `682's Lovely Tea Party is based on "SCP-682" by "Dr
  Gears"`, with a link, and names the three parts every credit holds: the work's name, the author's name or chosen
  alias (screen names in quotes), and a link or other citation [read R2].
- **A general idea needs the wiki only.** A work that uses a general idea, "a character, Group of Interest, or the
  concept of the Foundation as a whole", credits the wiki; a work that uses a specific item or tale credits that
  article and its author as well [read R2].
- **The author.** The guide sends readers to a ranking site for authorship and keeps "author unknown" for pages
  whose record says so [read R2]. That site was not used here: the authors come from each page's own licence box,
  then from Crom, which reads the wiki's attribution record [read R13, R16], as the architect's decision D3 asks
  [read: run/results/T1/r1/p0/architect.md].
- **The release statement for games.** "Content relating to the SCP Foundation, including the SCP Foundation logo, is
  licensed under Creative Commons Sharealike 3.0 and all concepts originate from [the wiki] and its authors. [Game],
  being derived from this content, is hereby also released under Creative Commons Sharealike 3.0" [read R2].
- **Which version.** The guide says a derived work "MUST" be released under CC BY-SA 3.0 and that its maker "can't
  change the license" [read R2]. The staff's statement of September 2026 asks for derived works "under CC BY-SA 3.0
  or later" [read R5]. The licence's own text allows a later version with the same elements [read R1, section
  4(b)]. So 3.0 meets all three, while 4.0 meets the licence and the newer statement but not the guide's wording
  [inferred: from R1, R2, R5]. The choice is the owner's (fork F1) [judged].
- **GPLv3.** The guide offers GPLv3 for a game, which also obliges publishing its full source [read R2]. Creative
  Commons lists GPLv3 as compatible with BY-SA 4.0, not 3.0 [read R6], so that route runs through 4.0 [inferred:
  from R1, R6].

## 3. What "derived" covers

- **A work in the setting is derived even with no existing anomaly.** Asked whether a film that uses no existing SCP
  would still be derived, the staff answer yes, and compare it to new series set in an older franchise [read R5].
- **So the whole of beast is an adaptation.** The Beast is an SCP, the run is a containment breach, and the goal is
  to lock every SCP and the Foundation into containment [read: run/late-notes.md, LN6 and LN8]. Every part built on
  that frame is derived from the Foundation as a whole [inferred: from R5, LN6 and LN8].
- **Titles alone.** The guide says titles are generally not protected by copyright [read R2]. An entry's number and
  title still carry its concept, which the guide says stays under the licence even if its author sells the idea
  [read R2]. So a real entry named in the game is credited [inferred: from R2].
- **Not reached by it.** The send-up side of the game is not SCP material, and its lines are the format unit's (LN12
  (1)) [inferred: from LN12]. Code that holds no SCP text is not itself an adaptation of an entry; whether a built
  game that bundles such code must be offered under the licence as a whole is the question the wiki declines to
  answer for game makers [read R2] (fork F2).

The derived parts of the game [inferred: from R1 section 1, "Adaptation", R2 and R5]:

- names: the Foundation, its object classes, sites, O5, task forces, groups of interest, and every entry's number
  and title the game takes;
- text: card, relic and enemy text, story lines, rules text and manual text that retell the setting;
- pictures: any picture of an entry, of the Foundation's places or of its people, drawn from a description in an
  entry, whether or not it copies a wiki picture;
- the wiki the game ships, and the documents that quote entries.

## 4. What share-alike means for this repository

- **No licence today.** The tree holds no licence, copying or notice file [counted: `git ls-tree -r --name-only
  HEAD` at the lane's head, filtered for "licen", "copying" and "notice"; the one hit is a picture named
  `unlicensed-heaven.png`] [read R20]. The repository is public [read: the brief's rules].
- **The base already has the problem.** The house SCP card game names 11 real entry numbers (SCP-169, 0863, 1004,
  1190, 2052, 2451, 2776, 2998, 3001, 3199, 4011), each under a title of its own, and nothing in the tree credits the
  SCP Wiki or states its licence [counted: `git grep` at the lane's head for "SCP Wiki", "wikidot", "Creative
  Commons" and "CC BY-SA" over the whole tree; no hit outside run records and research notes] [read R19, R20], and
  this unit reports it and does not fix it.
- **No locks.** A web build served as plain files meets the no-technical-measures term; a store build with copy
  protection would not [inferred: from R1 section 4(b), R5].

What must be offered under the licence once beast holds derived material [inferred: from section 3 and R1 section
4(b); the folders are those the game's brief names, read: yard/games/beast/brief.md]:

| Part | Where | Why it is derived |
|---|---|---|
| The pack: cards, relics, enemies, their text | `yard/games/beast/content/` | names and text from the setting |
| The story and the plan | `yard/games/beast/bible/` | the breach, the Foundation, entries |
| The pictures | `art-runs/yard-beast/`, and any copy the client ships | pictures of entries, places and staff |
| The wiki's game data and built pages | `yard/games/beast/wiki/` and its build output | they retell the derived text |
| The game's documents | `docs/yard/beast/` | they quote and summarise entries |
| The client screens' words for beast | `yard/games/beast/client/` | screen words drawn from the setting |

What a notice must cover [inferred: from R1 sections 4(a) to 4(c), R2 and R5]:

1. which files and folders it covers, since the repository mixes code and several games;
2. the licence's name and version, and its address or a copy;
3. the credit: the SCP Wiki and its authors for the setting, and each entry the game takes by title, authors and
   page;
4. that no further terms apply to that material;
5. that no build of the game ships with a measure that stops copying;
6. that the game is not endorsed by the wiki or its authors;
7. each picture or sound taken from elsewhere, with its own author and licence.

- **Where a notice could go** [judged]: (a) a licence file in each of beast's folders above, naming CC BY-SA 3.0 for
  their contents; (b) one notice file at the repository's root that lists which folders carry which licence; (c)
  the same credit shown to players in the client's Credits drawer and on the wiki. (a) or (b) answers for the
  repository, (c) for the game as players get it, and the licence asks for both [inferred: from R1 sections 4(b)
  and 4(c)]. The choice is the owner's: ask T1-notice, fork F2 [judged].

## 5. Where the credits live

- **The client's Credits drawer** shows one line naming the type faces and their licence and saying the sound
  effects are synthesized, then the music and ambience list from the audio manifest, each with title, author,
  licence and a source link [read R17]. It has no place for the SCP Wiki or for an entry [read R17].
- **The wiki package** builds a home page, a "how this game differs" page, the manual, cases, people, cards, relics,
  enemies, the glossary, the rules and the examples; it has no credits page, and its page frame has no footer and
  no licence line [read R18]. Every page retells derived text, so W1 owes a credits page with the drawer's lines
  and a licence line in the frame of every page [inferred: from R1 section 4(b), R18]. The wiki package is the words
  lane's own path [read: yard/harness/run/lanes.ts], so this is a line for W1, not an ask.
- **Asks.** The drawer's change is an ask to graphics (T1-credits); the notice is an ask to harness (T1-notice)
  [judged: the paths' owners, per the architect's contract].

What the drawer and the wiki's credits page must list [inferred: from R1 section 4(c) and R2]:

- one line for the setting: that the game is based on the SCP Foundation, from the SCP Wiki and its authors, and
  that its SCP-derived text and pictures are under CC BY-SA 3.0, with the licence's link;
- one line for each entry the game takes: its id and title, its authors, "from the SCP Wiki", the licence, and its
  page name, read from `entries.json` or from the game data a later stage writes from it;
- one line for each outside picture or sound, as the music lines already are;
- a line that the game is not endorsed by the wiki;
- all of it in the same drawer and the same type as the music list, so it is no less prominent.

## 6. The entries: the rule, the seed and what came back

The rule `entries.py` applies, as the architect set it [judged: the architect's rule, built as given; read:
run/results/T1/r1/p0/architect.md, shape D]:

- usable: the text is under CC BY-SA 3.0 and every picture the page shows or showed is free;
- not used: a picture is not free, the entry is a likeness of a work not under the licence, or the seed marks it
  with a reason;
- unsettled: the page was not read, or a picture's licence is unknown, or, for a page every other rule passes, the
  source of a revision was not read;
- the seed can make an entry not used, never usable; a seed that says "usable" is refused.

What "shows or showed" covers, as `entries.py` reads it [read R21]:

- the pictures in the page now, those its styles draw as backgrounds, and those its licence box lists;
- every picture file uploaded to the page, kept or deleted, from its revision history;
- every picture embedded in a revision whose comment names a picture, and in the revision before it, read from
  their source: an image tag, an image component, a gallery line, an HTML image, or a background a style or a
  component draws;
- for a page those pass, the same in every revision that has a source, since a picture can come and go under any
  comment: SCP-096, SCP-294 and SCP-426 showed pictures in April Fools edits commented "April Fools" (the T1
  verifier's finding 1);
- the wiki's `_image` tag: a page that carried it, where no picture was found, holds one unnamed picture of unknown
  licence.

The free test, one row a licence as the pages write it once `norm_licence()` folds its spellings [read R1, R2, R3,
R6]:

| Licence | Free | Why |
|---|---|---|
| CC BY-SA 3.0 | free | the wiki's own licence (R1) |
| CC BY-SA 2.0 or 2.5 | free | the wiki accepts them (R3), and their adaptations may take a later version (R6) |
| CC BY 2.0, 2.5, 3.0 or 4.0 | free | they ask only for credit; the wiki accepts them, 4.0 on its English branch (R3) |
| CC0, public domain | free | the wiki accepts them (R3) |
| CC BY-SA 4.0 | not free while the game is 3.0 | a 3.0 work cannot take 4.0 material (R1 section 4(b), R6); free if the owner picks 4.0 |
| NC or ND, any version | not free | the wiki refuses them as narrower than its licence (R3) |
| copyrighted, all rights reserved, used with permission | not free | a permission given to the wiki is not given to the game (R3) |
| permission for non-commercial use only | not free | SCP-173's former picture (R2) |
| "CC BY-SA" with no version, any other string, none | unknown | |

The seed, 102 pages [counted: `entries/seed.json`, 2026-12-10]:

| Set | Pages | Population |
|---|---|---|
| The house SCP game | 11 | every entry number in `src/cards/scp/*.py` at the lane's head; the architect's count, rechecked (R19) |
| The best-known | 15 | the entries the architect named |
| The top-rated | 30, 18 not already in the seed | the first 30 main-category pages tagged scp and not joke or explained, by rating, on 2026-12-10 (R10) |
| Groups of interest | 52 | the hub and the 51 group hubs of its main list (R14) |
| The Foundation's guides | 5 | about the Foundation, object classes, clearance levels, facilities, task forces |
| Deleted with its author's works | 1 | SCP-963, added beside SCP-1004 (R23) |

What came back [counted: `entries/entries.json`, 107 entries, rebuilt by the T1 fixer on 2026-12-10 with every
revision read for a page its picture comments pass; the top-rated row counts all 30, overlaps included]:

| Set | Usable | Unsettled | Not used |
|---|---|---|---|
| The house SCP game, 11 | 5 | 4 | 2 |
| The best-known, 15 | 0 | 13 | 2 |
| The top-rated, 30 | 4 | 21 | 5 |
| Groups of interest, 52 | 8 | 36 | 8 |
| The Foundation's guides, 5 | 2 | 3 | 0 |
| All 107, the join's five among them | 18 | 69 | 20 |

- **Why so many are unsettled.** Of the 69, 32 have a picture shown now, or listed without a licence, that has no
  licence on record; 37 are unsettled only by pictures since removed, with no licence on record [counted:
  `entries.json`, each unknown picture's `from` field]. Of 1,150 pictures read, 512 are free, 623 unknown and 15 not
  free [counted: `entries.json`].
- **Eleven came back usable at the join and are unsettled now.** Read in every revision, with backgrounds and HTML
  pictures counted, SCP-096, SCP-294, SCP-426, SCP-079, SCP-2776 and four group hubs showed pictures with no licence
  on record that no picture comment named, April Fools edits among them (SCP-096 in 2011, 2020 and 2021; SCP-294 in
  2020 and 2021; SCP-426 in 2021 and 2023; SCP-079 in 2012); the Herman Fuller hub's was a background.
  SCP-5031 and the Children of the Scarlet King's hub draw a picture as a background now [counted: `entries.json`
  before and after the rebuild, each new picture's `from` field].
- **The best-known are mostly unsettled by old pictures.** SCP-682, 106, 999, 914, 087, 500, 131, 529, 1048, 055
  and 3000 each lost every picture they once showed, and no record gives those pictures' licences [counted:
  `entries.json`]. SCP-096 is unsettled by its April Fools pictures, so none of the fifteen is usable [counted:
  `entries.json`].
- **What the game may take today**: SCP-169, 2052, 2451, 2998, 3001, 5000, 2317 and 2000; the object-classes and
  clearance-levels guides; and 8 group hubs [inferred: from the table below].
- **The join's five.** The integrator added the five entries `genre.md` names that the seed lacked, by `entries.py
  add`: SCP-079 came back usable and is unsettled since every revision was read; SCP-2006 is not used (a picture used with permission); SCP-173-J is not used (it copies
  SCP-173 and so its sculpture's look); SCP-321 and SCP-590 are not used (their pages hold the staff's notice, now
  caught by `entries.py` itself) [counted: `entries/entries.json`, 107 entries: 18 usable, 69 unsettled, 20 not
  used].

The object entries and guides, one row an entry [counted: `entries/entries.json`, built 2026-12-10; authors as the
page's licence box or Crom credits them, R13]:

| Entry | Title | Authors | Set | Use | Reason |
|---|---|---|---|---|---|
| SCP-169 | The Leviathan | Unknown Author | house | usable | text and its 1 picture free |
| SCP-863 | Patchwork Crabs | Tanhony | house | unsettled | 3 pictures with no licence on record, 1 shown now |
| SCP-1004 | N/A | Staff | house | not used | deleted by the wiki's staff with its author's works; the page holds their notice |
| SCP-963 | N/A | Staff | deleted | not used | deleted by the wiki's staff with its author's works; the page holds their notice |
| SCP-1190 | Universal Simulator | Foxen | house | unsettled | 1 removed picture with no licence on record |
| SCP-2052 | Perpetual Motion Cloth | NomadMonad | house | usable | text free; no picture on record |
| SCP-2451 | Love Through Time, Space and Species | Crayne | house | usable | text free; no picture on record |
| SCP-2776 | Mr. President | djkaktus | house | unsettled | 3 removed pictures with no licence on record |
| SCP-2998 | Anomalous Transmission, 2485 MHz | Eskobar | house | usable | text free; no picture on record |
| SCP-3001 | Red Reality | OZ Ouroboros | house, top 30 | usable | text free; no picture on record |
| SCP-3199 | Humans, Refuted | bittermixin | house | not used | resized.jpg: Copyrighted (Used with permission) |
| SCP-4011 | History is Written by the Victors | incidental_cabbage | house | unsettled | 1 picture with no licence on record, 1 shown now |
| SCP-173 | The Sculpture - The Original | Moto42 | best-known, top 30 | not used | the sculpture's photograph, non-commercial permission only |
| SCP-096 | The "Shy Guy" | Dr Dan | best-known, top 30 | unsettled | 3 removed pictures with no licence on record |
| SCP-682 | Hard-to-Destroy Reptile | Dr Gears, Epic Phail Spy | best-known, top 30 | unsettled | 5 removed pictures with no licence on record |
| SCP-049 | Plague Doctor | Gabriel Jade, djkaktus (rewrite), Gabriel Jade (rewrite) | best-known, top 30 | unsettled | 10 pictures with no licence on record, 2 shown now |
| SCP-106 | The Old Man | Dr Gears | best-known, top 30 | unsettled | 15 removed pictures with no licence on record |
| SCP-999 | The Tickle Monster | ProfSnider | best-known, top 30 | unsettled | 1 removed picture with no licence on record |
| SCP-914 | The Clockworks | Dr Gears | best-known, top 30 | unsettled | 1 removed picture with no licence on record |
| SCP-087 | The Stairwell | Zaeyde | best-known, top 30 | unsettled | 6 removed pictures with no licence on record |
| SCP-500 | Panacea | snorlison | best-known | unsettled | 1 removed picture with no licence on record |
| SCP-131 | The "Eye Pods" | Unknown Author | best-known | unsettled | 1 removed picture with no licence on record |
| SCP-529 | Josie the Half-Cat | Unknown Author | best-known | unsettled | 1 removed picture with no licence on record |
| SCP-1048 | Builder Bear | trennerdios | best-known | unsettled | 2 removed pictures with no licence on record |
| SCP-055 | [unknown] | qntm, CptBellman | best-known, top 30 | unsettled | 1 removed picture with no licence on record |
| SCP-3008 | A Perfectly Normal, Regular Old IKEA | Mortos | best-known, top 30 | not used | built on a real retailer |
| SCP-3000 | Anantashesha | A Random Day, djkaktus, Joreth | best-known, top 30 | unsettled | 5 removed pictures with no licence on record |
| ●●\|●●●●●\|●●\|● | ●●\|●●●●●\|●●\|● | LurkD | top 30 | not used | scp_number.jpg: Copyrighted (Used with permission) |
| SCP-5000 | Why? | Tanhony | top 30 | usable | text and its 3 pictures free |
| SCP-093 | Red Sea Object | Unknown author, NekoChris (rewrite) | top 30 | unsettled | 1 removed picture with no licence on record |
| [REDACTED PER PROTOCOL 4000-ESHU] | [REDACTED PER PROTOCOL 4000-ESHU] | PeppersGhost | top 30 | unsettled | 13 removed pictures with no licence on record |
| SCP-5031 | Yet Another Murder Monster | PeppersGhost | top 30 | unsettled | 1 picture with no licence on record, 1 shown now |
| SCP-3999 | I Am At The Center of Everything That Happens To Me | LordStonefish | top 30 | unsettled | 2 removed pictures with no licence on record |
| SCP-1730 | What Happened to Site-13? | djkaktus | top 30 | unsettled | 10 pictures with no licence on record, 3 shown now |
| SCP-426 | I am a Toaster | Flah | top 30 | unsettled | 3 removed pictures with no licence on record |
| SCP-2317 | A Door to Another World | DrClef | top 30 | usable | text free; no picture on record |
| SCP-4999 | Someone to Watch Over Us | CadaverCommander | top 30 | unsettled | 1 removed picture with no licence on record |
| S. D. Locke's Proposal | S. D. Locke's Proposal | S D Locke | top 30 | unsettled | 4 pictures with no licence on record, 1 shown now |
| SCP-2000 | Deus Ex Machina | HammerMaiden | top 30 | usable | text and its 1 picture free |
| SCP-231 | Special Personnel Requirements | DrClef | top 30 | not used | the seed: its subject is the ritual abuse of a child (LN12 (4)) |
| Dr Clef's Proposal | Dr Clef's Proposal | DrClef | top 30 | unsettled | 5 removed pictures with no licence on record |
| SCP-1981 | "RONALD REAGAN CUT UP WHILE TALKING" | Digiwizzard | top 30 | not used | built on a real person |
| SCP-2316 | Field Trip | djkaktus | top 30 | unsettled | 4 removed pictures with no licence on record |
| SCP-294 | The Coffee Machine | Arcibi | top 30 | unsettled | 3 removed pictures with no licence on record |
| SCP-035 | Possessive Mask | Kain Pathos Crow | top 30 | unsettled | 5 removed pictures with no licence on record |
| About The SCP Foundation | About The SCP Foundation | The Administrator | guide | unsettled | 1 picture with no licence on record, 1 shown now |
| Object Classes | Object Classes | Aelanna, MayD (rewrite) | guide | usable | text free; no picture on record |
| Security Clearance Levels | Security Clearance Levels | Aelanna | guide | usable | text free; no picture on record |
| Foundation Facilities | Foundation Facilities | Aelanna, EstrellaYoshte (rewrite), HarryBlank (rewrite), Liryn (rewrite), Jerden (rewrite), L200 (rewrite), Ralliston (rewrite), various authors (rewrite) | guide | unsettled | 273 pictures with no licence on record, 273 shown now |
| Mobile Task Forces | Mobile Task Forces | Anonymous, various authors | guide | unsettled | 5 pictures with no licence on record, 4 shown now |

The group hubs: 8 usable (Dr. Wondertainment, Her Majesty's Foundation, the Mages Academy, Marshall, Carter and
Dark, ORIA, Oneiroi, TotleighSoft, Wilson's Wildlife Solutions); 8 not used, each for a CC BY-SA 4.0 picture (the
Groups of Interest hub, the Alcur Hospital, the Daevites, Febris Pharmaceuticals, the Global Occult Coalition,
Goldbaker-Reinz, Pseudogenesis Productions, Valravn Corporation); 36 unsettled, among them Ambrose Restaurants, the
Children of the Scarlet King, Gamers Against Weed, Herman Fuller and Vikander-Kneed Technical Media, usable before
every revision and background was read [counted: `entries/entries.json`].

**Added for the story on 2026-12-12 (LN196, LN198).** The owner named the game's last boss, so the story stage read
two more pages with `entries.py`: a seed of the two pages, built on its own and joined to the file, so the 107 entries
above stand as they were read on 2026-12-10 [counted: `entries/entries.json`, 109 entries: 19 usable, 70 unsettled, 20
not used].

| Entry | Title | Authors | Set | Use | Reason |
|---|---|---|---|---|---|
| SCP-3125 | The Escapee | qntm | the story's last boss (LN196) | usable | text free; no picture on record in any of its 39 revisions with a source |
| Antimemetics Division Hub | Antimemetics Division Hub | qntm | the tales the entry belongs to (LN198) | unsettled | 1 picture not listed in the page's licence box (`1tdbla.png`, embedded 2025-09-15) |

- **What the game takes.** The entry's number, its class, its unit and the facts of its text, and the name of the
  Antimemetics Division, which the entry's own text gives [read R24]. It takes no picture from either page, and no name
  or fact from the 2025 book edition [judged: LN198].
- **The hub stays unsettled** by the rule above, for the one picture; the game names no page of the hub but the entry
  [counted: `entries/entries.json`] [read R25].

## 7. Entries and pictures not under the licence

- **SCP-173.** Its picture was a photograph of Izumi Kato's sculpture Untitled 2004. The sculptor allowed the wiki
  non-commercial use only and never released it under a compatible licence, so the wiki removed it; he holds the
  sculpture's copyright, and the wiki warns that commercial use of its likeness may bring legal action [read R2].
  The photograph was by Keisuke Yamamoto; the original poster held rights to neither; the picture was removed in
  February 2022 and, at the author's request, not replaced [read R4]. The page's history shows the two files:
  `SCP-173.jpg`, uploaded 2008-07-25 and deleted 2022-02-14, and `scp-173-4-1-09.jpg`, uploaded 2009-04-01 and
  deleted 2019-05-03 [read R7]. The text is under CC BY-SA 3.0 [read R2]; the entry is not used, because its look
  is the sculpture [judged: LN12 (2)].
- **Pictures used with permission.** SCP-2521's `scp_number.jpg` and SCP-3199's `resized.jpg` are listed as
  "Copyrighted (Used with permission)" [read R21]. Both entries are not used [counted: `entries.json`].
- **Built on real things.** SCP-3008's title names a real furniture retailer as what the place is [read R8], and
  SCP-1981's title names a real former head of state whose speech the entry is [read R9]. Both are not used under
  LN12 (1) and (4) [inferred: from R8, R9 and LN12].
- **Deleted by the wiki.** SCP-1004 and SCP-963 now open on the staff's notice: in May 2022 the staff banned their
  author for sexual misconduct, minors among those harmed, and then deleted all of the author's works, among them
  SCP-963 and the Dr. Bright character [read R23]. The game uses none of them [judged]. The house SCP game's "SCP-1004"
  names one of these deleted entries [read R19, R23]; that is the base's to fix.
- **The seed's own mark.** SCP-231 is not used: its subject is the ritual abuse of a child, and LN12 (4) keeps
  comedy off a real kind of victim [judged].
- **CC BY-SA 4.0 pictures.** Eight group hubs show one or more CC BY-SA 4.0 pictures, which a 3.0 game cannot take
  [read R21; inferred: from R1 section 4(b), R6]. A 4.0 notice would turn them usable or unsettled (fork F1)
  [inferred: from R6].
- **The wiki's own rule on outside property.** An article whose subject is someone else's copyrighted work is no
  longer allowed, and the crossover articles were unlisted; a passing reference is allowed [read R2]. Any entry
  found later whose subject is a real work, person or brand is treated as SCP-3008 is [judged].
- **Group hubs and general ideas.** A hub's use covers its page's text and pictures. A group as a general idea
  needs only the wiki's credit [read R2], so a hub that is not used or unsettled does not stop the game using the
  group as an idea [inferred: from R2].

## 8. The name and the logo

- **The logo is under the licence.** Commons holds the emblem under CC BY-SA 3.0 and credits it: the original logo
  by far2, from a free asset that was itself based on the electrostatic-discharge warning symbol, and the first
  high-resolution version by Aelanna [read R11]. The guide's release statements name "the SCP Foundation logo" as
  under CC BY-SA 3.0 [read R2].
- **Who acts for them.** The wiki's licensing staff hold a formal agency from the creators of SCP-173, of the
  Foundation concept and of the logo, and act as rights agents against infringement [read R2].
- **No trade mark of the wiki's own.** English Wikipedia says none of the characters or assets are trademarked by
  the Foundation itself [read R4].
- **Russia, 2019 to 2022.** A Russian resident filed the name and logo as trade marks in 2019 and used them against
  sellers in Russia; the Federal Antimonopoly Service ruled against him in November 2021; the wiki's appeal
  succeeded in April 2022, and the mark was cancelled that October [read R4].

The United States register, 2026-12-10 [counted: the USPTO's trademark search, word marks holding the phrase "SCP",
186 records, 11 of them naming games, toys, fiction or entertainment in their goods; the four holding "SCP
FOUNDATION" read in full; one row a mark or one holder's set of marks] [read R15]:

| Mark | Holder | Goods | State |
|---|---|---|---|
| SCP FOUNDATION; SCP FOUNDATION SECURE. CONTAIN. PROTECT. | FoundationMedia Incorporated | web pages of collaborative fiction (class 42) | three applications, 2022 and 2024, all abandoned |
| SCP FOUNDATION SECURE CONTAIN PROTECT | a clothing company in Foshan, China | clothing (class 25) | registered 2023-02-14, live |
| DR. SCP | Internet Money, LLC | fiction podcasts and animated videos (class 41) | registered 2021-12-07, live |
| THE SCP EXPERIENCE | Internet Money, LLC | the same; a second filing for horror and science-fiction podcasts | registered 2023-07-25; the second filed 2026-05-26 |
| V/H/SCP | Image Nation US Feeder, LLC | film and media production (class 41) | filed 2026-07-22 |
| SCP PLUSH | a trading company in Henan, China | toys (class 28) | abandoned |

Other registers, 2026-12-10 [counted: TMview, the trade mark search of the European Union's intellectual property
network, trade mark names containing "SCP Foundation", all offices, 10 records; its office filter lists China,
India, Russia and the United States only, so no office of the EU network shows such a mark; one row an office]
[read R22]:

| Office | Mark | Goods | State |
|---|---|---|---|
| China | "SCP FOUNDATION" with the name in Chinese, three marks | classes 6, 20 and 21: metal goods, furniture, housewares | filed July 2021, registered; the list does not show the applicant |
| India | "SCP FOUNDATION (LABEL)", an individual's | class 41: education and entertainment | filed 2012-01-30, registered |
| Russia | "SCP FOUNDATION SECURE CONTAIN PROTECT" | classes 9, 16, 28, 35 and 41: software, print, games, trade, entertainment | filed 2017-06-05; TMview shows it registered, while R4 says it was cancelled in October 2022 |
| United States | the FoundationMedia filings; "SCPFOUNDATION" from the Foshan clothing company | class 42; class 25 | ended; "SCPFOUNDATION" filed 2021-07-09, registered |

- **The licence does not cover trade marks** [inferred: from R1, which grants copyright permissions, and R4]. A
  mark on the name in a game class (India's class 41; Russia's classes 9, 28 and 41 if it stands) is a risk the
  licence does not answer, in those countries only [inferred: from R22]. If the game is ever sold there, the owner
  takes counsel (fork F3) [judged].
- **What it means for beast**: the game may say "SCP" and "the Foundation" and use the wiki's motto, as the
  setting's own words under the licence [judged]. It should not use the four live marks above as names, should not
  put the whole registered clothing phrase on any goods, and should draw its own emblem rather than the wiki's, so
  no player reads the game as the wiki's own [judged]. Each of the four marks is a row in `belongs/licence.json`,
  licence-8 to licence-11, and the emblem is licence-7 [read: the rows].

## 9. What later stages do with this

- **Prefer invented entries** in the wiki's manner, as LN12 (2) asks; each still credits the wiki and its authors
  as the setting's source [read R2; read: run/late-notes.md LN12].
- **Before naming a real entry**, run `python3 entries/entries.py add <page> --by <reader>`, then
  `python3 entries/entries.py check <file>`; use only an entry that comes back usable, and carry its credit
  (id, title, authors, page) into the game's data [judged].
- **Settling an unsettled entry** takes a source for each unknown picture's licence, entered in `KNOWN_PICTURES`
  with its id in this page's References; the seed cannot do it [read R21].
- **Pictures** [judged]: draw every picture new; trace no wiki picture; draw no statue that could be read as the
  sculpture in section 7; draw the game's own emblem.
- **No locks.** Ship no build with copy protection [inferred: from R1 section 4(b), R5].
- **Fork F1, the version.** 3.0 meets the licence, the guide and the 2026 statement; 4.0 meets the licence and the
  statement, lets in CC BY-SA 4.0 pictures, and opens GPLv3 [inferred: from R1, R2, R5, R6]. Settled by the
  owner's notice (T1-notice), and `GAME_LICENCE` in `entries.py` follows it [judged].
- **Fork F2, the scope.** A notice over beast's folders only, over every content folder, or GPLv3 for code with CC
  BY-SA for content [inferred: from section 4, R2, R6]. Settled by the owner (T1-notice) [judged].
- **Fork F3, the marks.** Where the game is sold decides whether the marks in section 8 matter; settled by the
  owner when the game is distributed beyond the web build [judged].

## Not reached

- **The wiki's licensing master list.** The page name `licensing-master-list` returned 404 on 2026-12-10. It was not
  sought further: each page's licence box and history carry the facts for the pages read.
- **The wiki's own account of the trade mark dispute.** The wiki's search sends to Crom, whose search for
  "trademark" found no page; the facts come from English Wikipedia (R4), whose API answered 429 while the plain page
  answered.
- **The USPTO's documented search route** answered 405; the search service's own route answered (R15).
- **TMview's own API** answered with a bot check; the browser read the same search (R22). WIPO's Global Brand
  Database was not tried; TMview covers the offices this page names except WIPO's international register.
- **The Chinese marks' applicant** is not shown in TMview's list; each mark's own page was not opened.
- **Uncommented revisions of a page the rule already stops.** `entries.py` reads every revision with a source only
  for a page that passes on its picture comments; for a page already unsettled or not used, such a revision could add
  only another unknown or not-free picture, so it was not read.

## References

| Id | Site | Title | Read | Used for |
|---|---|---|---|---|
| R1 | Creative Commons | Attribution-ShareAlike 3.0 Unported, legal code | 2026-12-10, page | the licence's terms: credit, share alike, no extra terms, no technical measures, no endorsement |
| R2 | the SCP Wiki | Licensing Guide (page licensing-guide, by DrClef) | 2026-12-10, page | how the wiki asks to be credited; release statements; game makers; SCP-173's former picture; titles; general ideas |
| R3 | the SCP Wiki | Image Use Policy (page image-use-policy, by TroyL) | 2026-12-10, page | which picture licences the wiki accepts; the licence box's picture lines |
| R4 | English Wikipedia | SCP Foundation | 2026-12-10, page (its API answered 429) | the Russian trade mark dispute; SCP-173's picture history |
| R5 | the SCP Wiki | Statement On V/H/S SCP Foundation Film (page statement-on-vhs-film), updated 2026-10-16 | 2026-12-10, page | "3.0 or later"; no technical measures; derived without an existing anomaly |
| R6 | Creative Commons | Compatible Licenses | 2026-12-10, page | BY-SA 3.0 adaptations under 3.0 or later; GPLv3 with BY-SA 4.0 only |
| R7 | the SCP Wiki | page scp-173: licence box and revision history | 2026-12-10, page and the wiki's history module (API) | the two picture files, uploaded 2008 and 2009, deleted 2019 and 2022 |
| R8 | the SCP Wiki | page scp-3008 and Series 4's index, its title "A Perfectly Normal, Regular Old IKEA" | 2026-12-10, page | the entry built on a real retailer |
| R9 | the SCP Wiki | page scp-1981 and Series 2's index, its title "RONALD REAGAN CUT UP WHILE TALKING" | 2026-12-10, page | the entry built on a real person |
| R10 | the SCP Wiki | its ListPages module: main-category pages tagged scp, not joke or explained, by rating | 2026-12-10, API | the seed's top-rated set |
| R11 | Wikimedia Commons | File:SCP Foundation (emblem).svg | 2026-12-10, page | the logo's authors and licence |
| R12 | the SCP Wiki | Statement On NEON Film (page statement-on-neon-film) | 2026-12-10, page | staff do not endorse outside projects |
| R13 | Crom, the search and attribution service the SCP Wiki's own search page uses | page attributions and ratings | 2026-12-10, API | authors where a page has no licence box |
| R14 | the SCP Wiki | Groups Of Interest (page groups-of-interest) | 2026-12-10, page | the 51 group hubs in its main list |
| R15 | United States Patent and Trademark Office | Trademark search: word marks holding "SCP" | 2026-12-10, API (the search service's route) | United States marks |
| R16 | the SCP Wiki | Attribution Metadata (page attribution-metadata) | 2026-12-10, page | the wiki's own record of authorship, which Crom reads |
| R17 | this repository | yard/packages/client/src/run/Credits.tsx | 2026-12-10, the lane's tree | the Credits drawer |
| R18 | this repository | yard/packages/wiki/src/site/pages.ts and html.ts | 2026-12-10, the lane's tree | the wiki's pages and page frame |
| R19 | this repository | src/cards/scp/foundation.py | 2026-12-10, `git show HEAD` | the house SCP game's entry numbers |
| R20 | this repository | the whole tree at the lane's head | 2026-12-10, `git ls-tree` and `git grep` | no licence file; no SCP credit |
| R21 | the SCP Wiki | the pages of `entries/seed.json` (102 at the unit's finish, 107 after the join), read by `entries/entries.py` | 2026-12-10, page and the wiki's history, source and list modules (API); Crom (API) | `entries/entries.json` |
| R22 | the European Union Intellectual Property Network | TMview, trade mark search: names containing "SCP Foundation", all offices | 2026-12-10, browser (its API answered with a bot check) | marks in China, India, Russia and the United States |
| R24 | the SCP Wiki | page scp-3125 ("SCP-3125", by qntm; "The Escapee" on Series 4's index): its licence box, its history, and the source of each of its 39 revisions with one | 2026-12-12, page and the wiki's history and source modules (API) | the last boss's entry: usable; the facts the story takes |
| R25 | the SCP Wiki | page antimemetics-division-hub ("Antimemetics Division Hub", by qntm): its licence box, its history, and the source of each of its 47 revisions with one | 2026-12-12, page and the wiki's history and source modules (API) | the hub of the tales: unsettled by one picture |
| R23 | the SCP Wiki | Bright Works Message, the staff's notice that pages scp-1004 and scp-963 now show | 2026-12-10, page | the deleted entries and why |
