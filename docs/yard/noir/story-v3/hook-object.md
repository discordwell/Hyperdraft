# The Ragman's Book: a hook built on an object

This answers BRIEF 5.14 and 5.17. It replaces section 2 of `story-v2/STORY.md` ("The hook: four dollars") and the title. The rest of story-v2 stands except where section 5 below names a change. Word limits are story-v2's: a cutscene panel 12 words, a cutscene 48 with its act card, a case opening 30, a close 45 with its adds.

## Why the four dollars fail

1. The owner has called the hook wrong twice: "totally inconsistent". A sum would fit a parody, but this game is played straight, and a number as the title promises a wry tone the game never has.
2. Four dollars is too small for the stakes. Next to children taken for debts, a flooded colliery and a man who eats people's years, the sum reads as a joke.
3. It is an anecdote, not a stake. As a fee, nothing is lost if Augie says no. As story-v2's debt, it needs a paragraph of 1931 prices to make sense, and a hook that needs explaining fails.
4. The player never risks it, wins it or uses it. It sits on the blotter, gets refused, and gets paid into court: a prop following the plot.
5. It has nothing to do with the villain. Ashworth has no use for four dollars, so the hook stops at Act 1 and has to be carried by hand to the doorstep.

## 1. The hook

**In one sentence.** A gentleman from the Hill pays Augie to bring back the book a pickpocket lifted off the Ragman's wrist, and to bring it back unread. It is the list of everyone in Harrow the gentleman means to collect, and Augie is on it.

**As a player tells a friend (12 words):** "You're hired to find a stolen book, and your name's in it."

**What the book is.** A small black book on a fine chain, the one story-v2 already puts on the Ragman's wrist.

- **The front pages** are the Ragman's pencil: ten years of debts in the Flats, written on the Trust's money.
- **The back pages** are in another hand. They list names marked for the Hill, and the men the black water took (Tom Pruitt, January 1921, is one of them). Dot's name is there, and so is Augie's.
- **The villain needs it.** Ashworth's door opens on names read from his roll, and these back pages are the newest part of the roll. Discovery's page one says so.
- **The city fears it.** Everyone below the Hill is in it, and whoever holds it owns them.
- **Everyone wants it.** The Ragman wants it back on his wrist, every fence wants to sell it (Fulton Street), the gentleman wants it delivered (the intro), Dot wants her name out of it, and in the end the court wants it as Exhibit A.

**Why the case is Augie's from the first panel.** He took the money. The gentleman wanted the one man in the Flats the Ragman does not own: in 1928 Augie testified against the Ragman's captain and was finished at the Fourth. The Ragman says this as the loft opens ("You cost me a captain once. I been carrying it."). The deeper reason is never said aloud: Augie is marked, and a marked man brings the book home. The Ragman's dying line, "Book always goes back up.", hints at it.

**Why the last boss must fall, and how the player feels it.** The man who hired Augie in the first panel is the villain. Augie's own name is in his book. In Act 3 the villain comes after the book and the Pruitts: a lamp is lit under Ida's window. At the mirror he greets Augie like a delivery: "My book, Mr. Sloane. I believe I owe you the other half." The player has carried that book since Act 1. Reading it out loud is what brings him down.

**How it sits on what the player does.**

- **Reading is already a verb in the game.** The knowledge symbol is a book. The client's one condition is "Unread.", and every run breaks it. The idea of reading runs through the whole story: Ida's "Who reads?", Ashworth's fear of being read, and Augie's last word to him, "I read it."
- **Act 1 is the hunt for the book**, and so for Dot, who has it. The fences, the Ragman's men and the gentleman's homburg all chase it.
- **The ritual's fixed piece is the book.** Augie carries it from Act 1's boss to the mirror. *Read the names* is the first step at the glass, and *Open the windows* is the reading done.
- **Every run starts again with the same book.** Augie tells Strand "Start with the book." on black. After a death, Strand says "Again, from the book." Each run is the same commission, taken again.

## 2. The intro

The intro uses story-v2's panels and budgets: four panels, 46 words.

| # | Picture | Line | Words |
|---|---|---|---|
| | black (Augie to Strand) | Start with the book. | 4 |
| 1 | `panel.intro.city` (kept) | Harrow, 1931. Hale's face on every wall. Men in every boxcar. (kept) | 11 |
| 2 | **New** `panel.intro.client`, in place of `panel.intro.four_dollars` (section 6) | A gentleman from the Hill paid me to find his book. Unread. | 12 |
| 3 | `panel.intro.dot` (kept): Dot's photograph in Augie's taped hand | Dot Pruitt lifted it off the Ragman's wrist. Eleven days gone. | 11 |
| 4 | `panel.intro.stairs` (kept): Augie going down to the street | Every fence in Harrow wanted it. I used to be the police. | 12 |
| | | **Panels** | **46** |

Then the act card, ACT ONE · ON ACCOUNT. The cold open's case card carries **Act 1's call**, on Ida's channel as built:

> Ida Pruitt on the landing, smelling of lye: "Whatever he's paying you, Mr. Sloane, bring my Dot home first."

**The NEW RUN epigraph** (`client/src/run/NewRun.tsx`) becomes:

> The Flats smell like wet coal and other people's laundry. Everybody down there is written in somebody's book.

## 3. The thread

The book, and the client tied to it, from the first screen to the last. A dash in the second column means the book is not in the picture. Nothing else in the story is called "the book". The Trust's books become ledgers, and the paymaster's book becomes the payroll (section 5).

| Where | Who holds the book | What is said |
|---|---|---|
| Title | — | **The Ragman's Book** |
| NEW RUN | — | "...Everybody down there is written in somebody's book." |
| Black beat | Dot | Augie: "Start with the book." |
| Intro panel 2 | Dot | "A gentleman from the Hill paid me to find his book. Unread." |
| Intro panels 3, 4 | Dot | "Dot Pruitt lifted it off the Ragman's wrist..." / "Every fence in Harrow wanted it..." |
| Act 1's call | Dot | Ida: "Whatever he's paying you, Mr. Sloane, bring my Dot home first." |
| Act 1 office | Dot | Caption: "Cable Street, over the shoe repair. Hill money on the blotter." The prop is the gentleman's envelope. Tooltip: "Half now, half for the book. He said he'd find me." |
| Cold open, Fulton Street (one of three) | Dot | As story-v2: she lifted his own book, and every fence in Harrow wants it. |
| Day 9 | the Ragman | Flag, as story-v2: "The Ragman's men found Dot, and his book." Tuesday's chalk: a cage. |
| Act 1 boss, as it opens | the Ragman's wrist | The Ragman: "Come about a debt, Mr. Sloane? You cost me a captain once. I been carrying it." (kept) |
| *Read the debts* fills | the Ragman | The Debtors walk out (as built). The Ragman: "Everybody's in the book, Mr. Sloane. Even you." |
| The loft's close | Augie, from here on | "Fenn died laughing in his rags. 'Hill stakes me,' he said. 'Book always goes back up.' Dot came out on her own feet. I took the book off his wrist." (30 words) |
| Act 1's closing cutscene | Augie | `a1.book` "Ten years of names. Some marked for the Hill. Hers. Mine." / `a1.pages` "Past the names, another hand. It hurt to look at." (kept) / `a1.lighter` "I had a lighter. The names burned. His pages wouldn't." / `a1.hill` "Up on the Hill, somebody felt it burn." (kept). 39 words. |
| Act 2's opening cutscene | Augie | `a2.home` "Dot went home. The gentleman never got his book." / `a2.office` Dot: "Hale's miners owe on the Ragman's paper. Help me, mister." (kept) / `a2.pithead` "Tom Pruitt was in his pages. Number Nine, January '21." 33 words with the act card. |
| Act 2 office | Augie | Caption as built: "Rain on Cable Street. Coyle's car across the way, motor running." The prop is the book. Tooltip: "His pages won't take a match. Rag paper, the bank kind." |
| Act 2, day 7 (door channel) | Augie | "A note under the door, damp from the stairs: Hill paper, no name. 'The other half stands, Mr. Sloane.'" |
| Act 3's opening cutscene | Augie | `a3.office` Dot: "You tried to burn it? That's evidence. There's a whole legal system." / `a3.carbon` Dot: "Carbon says Ashworth Trust. Book says the rest. That's a case." / `a3.clerk` Clerk: "Pruitt against the Ashworth Trust. Exhibit A: one book, scorched." / `a3.road` Dot: "Serve him at the League's ball. By the books, mister." (kept). 48 words with the act card. |
| Act 3 office | Augie | The book on the blotter, with the kit's pieces beside it. Tooltip: "Exhibit A. His names, and mine." |
| The Ball, as it opens | Augie | "The League's memorial ball for Mayor Hale. Ashworth gave the eulogy in the voice that hired me. I had papers for him." (22) |
| The Ball's close | Augie | "Ashworth read to Exhibit A and smiled. He took his gray homburg from a footman, and the mirror behind him opened like a mouth. He stepped into it. The chandeliers went out. The band kept playing." (36; 45 with *lapel_lamp*'s add) |
| Discovery's close | Augie | "The Trust's ledgers went back to 1849, in the hand from the book's back pages. Dot was in them, unpaid. Page one said how his door opens: names read, something rung, lit, said, drawn. Three will do." (37; 44 with *joe_named*'s add) |
| Day 9, Act 3 | Augie | "A lamp was lit under Ida Pruitt's window." (kept) |
| The boss card | Augie | The kit, the book first: "The Ragman's book. The choir's hymn. ..." |
| Beat 1, before the glass | Augie | *Read the names*, under the book's picture. |
| Beat 2 opens | Augie | Ashworth: "My book, Mr. Sloane. I believe I owe you the other half." |
| *Open the windows* fills | Augie | Augie: "Keep the other half. I read it." |
| Beat 3 | Augie | Augie: "Rent's paid, Landlord. Nobody else goes in." (kept) |
| Ending panel 3, `end.court` | the clerk, handing it back | "Judgment for the Pruitts. Every note in his books, void." (kept) |
| Ending panel 4, **new** `end.lighter` | Augie | "I had a lighter. This time it burned like paper." |
| Ending panel 5, `doorstep_home` | ash | Dot, giving Ida her voided carbon: "We're out of the book, Ma." |
| Ending panel 6 | — | `panel.last_image` or `last_image_alone`, wordless (kept). The ending totals 47 words. |
| Room 9, *From the Top* | the next run's Dot | "You say you died in an alley on Tar Street, Mr. Sloane. You're drinking my coffee. Again, from the book." |
| Room 9, *The Other Half* (a death in Act 2; replaces *Another Dollar*) | — | "Strand slides a cream envelope across the desk. 'A gentleman left it for you, Mr. Sloane.'" |
| Over screen, lost run | — | AGAIN, FROM THE BOOK |

**Act 2's close does not show the book.** It is about Hale going under, and the seam into Act 3 brings the book back in three of its four panels. Each act's office also shows it, so the player sees it in every act.

**The book never turns up by chance.** It has one owner after the loft, Augie, and he holds it until the court hands it back for the stove. The gentleman's envelope reappears only where he sends it (the note in Act 2, Room 9), which is the point of those scenes.

## 4. The title

| Title | What the searches found | Verdict |
|---|---|---|
| **The Ragman's Book** | No film, novel or game by this title. The nearest are Kirk Douglas's autobiography *The Ragman's Son* (1988), the film *The Ragman's Daughter* (1972), DC Comics' Ragman, and horror novels called *Ragman* and *The Ragman* ([Wikipedia: Ragman](https://en.wikipedia.org/wiki/Ragman), [Faherty](https://www.simonandschuster.ca/books/Ragman/JG-Faherty/9781787587465), [Borto](https://www.fictiondb.com/title/the-ragman~james-borto~2917602.htm)). None of them is this title. | **The pick** |
| **The Rent Roll** | No work found. The nearest are *The Rent*, an itch.io game about poverty ([itch.io](https://tinstargames.itch.io/the-rent)), and *Luck Be a Landlord*, a roguelike about paying rent ([Wikipedia](https://en.wikipedia.com/wiki/Luck_Be_a_Landlord)). That neighbour makes this title read as a rent game, and "rent roll" is a trade term that needs explaining before Act 3 explains it. | Second |
| **Unread** | No film, novel or game found. It does not name the object, and today it reads as unread e-mail. | Third |

**Rejected on search or record:**

- **Black Book.** Morteshka's *Black Book* (2021) is a Slay the Spire-like deckbuilder about an occult book ([Wikipedia](https://en.wikipedia-on-ipfs.org/wiki/Black_Book_(video_game))). The title also belongs to novels by Pamuk and Durrell, and to Verhoeven's 2006 film.
- **Bad Paper.** It is Jake Halpern's 2014 best-seller about debt collectors ([Wikipedia](https://en.wikipedia.org/wiki/Bad_Paper_(book))): the same title on the same subject.
- **The Names** (DeLillo, 1982) and **The Other Hand** (Cleave, 2008) are known novels.
- **The Chained Book.** No work was found by this title, but *The Chain* (McKinty) and *Chained Together* sit close to it, and the title describes the chain, not what the book does.

**The pick: The Ragman's Book.**

- It names the object as the player first meets it: intro panel 3, "off the Ragman's wrist".
- It reads plainly. It needs no explaining, carries no number and promises no wink.
- It sounds like an interesting box found on a shelf, which is the brand's pitch (`docs/design/brand.md`).
- It turns at the end. The Flats call it the Ragman's book for the whole run, and behind the glass Ashworth calls it "My book". The title is true the way the city sees it, and the ending shows whose book it was.

The title screen reads **HYPERDRAFT YARD** in capitals, above *The Ragman's Book* and "Harrow, 1931".

## 5. What changes in the rewrite

### In `story-v2/STORY.md`

- **Title and Summary.** The title becomes *The Ragman's Book*.
  - Summary bullet 1 is replaced by section 1's sentence.
  - The ritual bullet changes only its source: the book now comes from Act 1's boss and is carried through Acts 2 and 3.
  - The other bullets stand.
- **Section 1.** The bullet about Dot's case becomes: "Her carbon is folded in the tin in her bedroll at Act 1's midpoint, and the book she lifted before the first panel is in Augie's hands from Act 1's boss." The rest stands.
- **Section 2.** It is replaced by this file. "The path of the money" and "Every line that mentions the money" go.
- **Section 3.**
  - "Before the game" stands.
  - The Pruitts:
    - "Ida borrowed four dollars from the Ragman for coal" becomes "Ida borrowed from the Ragman for coal". No sum is named anywhere.
    - "Tom Pruitt died in Number Nine" becomes "Tom Pruitt drowned in Number Nine", so he is on the roll.
  - Act 1:
    - "Eleven days later Ida brings Augie the four dollars she never could pay" becomes "Eleven days later a gentleman from the Hill pays Augie to find the book, unread".
    - The tender sentence goes.
    - "He burns it" becomes "He tries to burn it. The names burn; the back pages will not."
  - Act 2: "The book burned. The paper did not" becomes "The Flats' pages burned. The paper did not".
  - Act 3:
    - "The Ragman refused Ida's four dollars in front of her, and her carbon names the Trust" becomes "Her carbon names the Trust, and the book names her".
    - "She pays the four dollars into court" becomes "She files with the book as Exhibit A".
    - New sentence: "Served, Ashworth knows where his book is and that it will be read in open court, so he stops hiding to take it back."
  - "How it ends": the court hands back the book, it burns like paper, and Dot brings Ida her voided carbon.
- **Section 4, the cast.** The new lines are in section 3 above.
  - **Augie.**
    - Wants the gentleman's other half at first. Then he wants Dot home and his own name out of the book.
    - Fears that he is the Hill's man after all.
    - His change: he tries to burn the first evidence and cannot. He ends carrying it as Exhibit A into his client's house, and he reads it aloud.
  - **Dot.** Two lines change: "You tried to burn it?..." and "Carbon says Ashworth Trust...". The doorstep line becomes "We're out of the book, Ma." Her other lines stand.
  - **Ida.**
    - Wants Dot home.
    - Fears that Augie is the gentleman's man, and still fears that Dot will not forgive her for signing.
    - Her lines are the call and "Who reads?". The Act 2 tooltip and "It's Friday." go.
  - **Ashworth.**
    - Add: "He hired Augie, unnamed, in the intro's panel 2."
    - His behind-the-glass line becomes "My book, Mr. Sloane. I believe I owe you the other half."
    - His Ball lines and his fear of being read stand.
  - **The Ragman.** *Read the debts* becomes "Everybody's in the book, Mr. Sloane. Even you." His dying line becomes "Hill stakes me. Book always goes back up." "Principal ain't the debt..." goes.
- **Section 5.**
  - The table's Act 1 reason becomes "The intro (Dot hunted for the book)".
  - Section 5.1:
    - The intro bullet becomes "Dot is hunted for the book on the Ragman's wrist".
    - The boss bullet becomes "Dot is in his cage, and Augie is in his book".
    - Step 3 loses the tender.
    - The Ledger Cage's opening becomes "The Ragman kept Dot in a wire cage in his loft, and the book on his wrist." (17 words)
    - The close is in section 3 above.
    - The occult tease adds "and the back pages will not burn".
  - Section 5.2: *The paymaster's book* becomes ***The payroll*** (same symbols and numbers), and its close becomes "...The payroll floated past me, open. Every page was stamped ASHWORTH TRUST."
  - Section 5.3: "The Trust's books" becomes "the Trust's ledgers" in Discovery's arrival, opening and close. The Ball's opening and close, Discovery's close, beat 2's line and the *Open the windows* line are in section 3 above.
- **Section 6.**
  - A1-8B's lead becomes "...pawned her wedding band at Sorkin's to meet the Ragman's Friday..."
  - A1-8B's what becomes "Ida pawned her wedding band at Sorkin's to meet the Ragman's Friday. 'He gave me a paper,' she said. 'I signed it. Who reads?'"
  - Big Sal's line ("one girl, on account, 1921") stands.
  - The Loft row becomes: "Dot in his cage. Augie in his book. The book off his wrist."
  - In 6.4, "Every run holds three more...: Dot's carbon, the refused four dollars, and the paymaster's book" becomes "Dot's carbon, the book, and the payroll".
- **Section 7.**
  - 7.1 is replaced by section 2 above.
  - In 7.2, Act 1's closing panels 1 and 3 and Act 2's opening panels 1 and 3 change.
  - In 7.3, Act 3's opening panels 1, 2 and 3 change.
  - In 7.4, the ending gains `end.lighter` between the court and the doorstep, and the doorstep line changes.
  - Room 9's *Friday* becomes *The Other Half*.
  - The Act 3 office shows the book on the blotter, not a bare blotter.
  - The lines that stay are listed below.
- **Section 8.**
  - 8.2 rule 2 becomes: "The book is in the kit from Act 3's first day, every run: 'The Ragman's book', carried since Act 1's boss." Discovery no longer yields a piece.
  - The kit is shown on the blotter beside the book.
  - 8.3's floor becomes: "every run that reaches Act 3 beat the Ragman and holds the book."
  - 8.4's example list starts "The Ragman's book."
  - Everything else in the ritual stands.
- **Section 9.** "The paymaster's book" becomes "the payroll". Nothing else changes.
- **Section 10.2.** It gains Act 2's day-7 passage (the note on Hill paper).
- **Section 11.**
  - The game is *The Ragman's Book*.
  - The renamed relic is Four Dollars → **The Float** (id `float`).
  - Add: "The client: Corwin Ashworth, unnamed until the Ball."
- **Section 13.**
  - "The four dollars are kept" is replaced by "The four dollars go (BRIEF 5.17)".
  - Add: "The book half-burns. The owner's example has Augie burn it at Act 1's end. The names burn and the back pages do not, so the run carries the hook to the mirror, and the book burns whole in the ending."
- **Section 14.** Critique-owner 2 ("The hook still reads as a fee") is superseded by this file.

### Lines that stay word for word

| Who or where | Line |
|---|---|
| Intro panel 1 | "Harrow, 1931. Hale's face on every wall. Men in every boxcar." |
| Intro panel 4, its second sentence | "I used to be the police." |
| The Ragman, as the loft opens | "Come about a debt, Mr. Sloane? You cost me a captain once. I been carrying it." |
| Act 1's closing panel 2 | "Past the names, another hand. It hurt to look at." |
| Act 1's closing panel 4 | "Up on the Hill, somebody felt it burn." |
| Act 2's opening panel 2 | Dot: "Hale's miners owe on the Ragman's paper. Help me, mister." |
| Act 2's call | "The colliery whistle at six, three long blasts: men under a fall. By seven the company was calling it God." |
| Act 2's spine | Every line, except that "the paymaster's book" becomes "the payroll" |
| Act 2's closing cutscene | All three panels |
| Act 3's opening panel 4 | Dot: "Serve him at the League's ball. By the books, mister." This is the owner's phrase. |
| Act 3's call | "The lamp outside my window lit itself at dusk. Nobody climbed the pole." |
| Act 3, day 9 | "A lamp was lit under Ida Pruitt's window." |
| Ashworth at the Ball | Both lines |
| The Ball's close | Its last three sentences, so Room 9's "The chandeliers went out." still quotes it true |
| The last boss | Its opening, "Rent's paid, Landlord. Nobody else goes in.", and its close |
| The ending | Panels 1, 2 and 3, and the last image |
| Room 9 | Every other scene, and Strand's won-run line |

All of Hale's, Tuesday's, Gorski's, Nell's, Dunne's, Doc's, Rosa's and Strand's lines stay, as do Dot's "Nobody looks for girls like me..." and Ida's "Who reads?". Every case not named above stands. Night Court's "a gentleman in a good coat" and Smoke Over Tar Street's "scared of a gentleman" stand, and now point at Augie's client.

### In `story-v2/BUILD.md`, `art-list.md` and `for-the-harness.md`

- **BUILD.md.** The money rows of the story table (its lines 196-203, 468 and 627-648) take this file's lines. The Room 9 row becomes *The Other Half*. The office-prop row becomes Act 1's envelope and the Acts 2-3 book. The relic row becomes `float`, with a new picture.
- **art-list.md.** The rows for `a3.clerk`, `end.court`, `doorstep_home` and `a2.home` take section 6's repaint briefs. Rows are added for `intro.client`, `end.lighter` and the two props.
- **for-the-harness.md, rule 11.** "If the hook is a small sum" becomes "The hook's object is one object every time; anything else that would share its name is renamed."

### In the built game (`yard-join/yard`)

**Content** (`packages/content-noir/src/`):

- `story/channels.ts`: `black` and the four `intro` panels.
- `story/act1.ts:228` (A1-8B's what) and `:269` (the Act 1 caption).
- `act1/leads.ts:153`: A1-8B's lead text.
- `relics/boss.ts:55`: the Four Dollars relic.
- `act3/spine.ts:240`: the doorstep line.
- `wiki/index.ts:10`: the title.
- `wiki/index.ts:18`: Ida becomes "Dot's mother, a laundress on Tar Street. She asks you to bring Dot home." A new entry for the client: "A gentleman from the Hill. He pays you to find a book and bring it back unread."
- `wiki/differ.ts:9`: the lede.

**Client** (`packages/client/`):

- `index.html:6` and `src/shared/theme/skin-a.ts:22`: the title.
- `src/run/NewRun.tsx:27`: the epigraph.
- `src/run/Over.tsx:236`: AGAIN, FROM THE BOOK.
- `src/run/Room9.tsx:31,33`: *The Other Half*, and "Again, from the book."
- `src/run/hub/Office.tsx:278,323-325`: the prop by act.
- `src/run/hub/city.ts:71`: the prop's position.
- `src/shared/assets/draw/hub.ts:130,174,181,248`: the stand-in drawings.

**Tests that quote the old strings:**

- `content-noir/test/acts-2-3.test.ts:114`
- `relics-b.test.ts` and `verify-4a/relics.test.ts` (the relic's name)
- `vocab-text.test.ts:212`
- `client/e2e/screens.spec.ts:26`
- `acceptance.spec.ts:580,592`
- the page-title tests in `client/test/run/variants.test.ts` and `gfx/input/variants.spec.ts`

The wiki's `model.ts:288` comment about "Four Dollars" also being a card's name goes, because the title and the relic no longer share a name. `packages/content-anchor` is the frozen anchor build, and it stays as it was.

**Identifiers (BRIEF 5.17: no identifier carries the title or the hook).**

- The game id `four-dollars`, used in 73 files (most under `harness/` and `tools/art/check/`), becomes a neutral id such as `noir`.
- The office thing `four_dollars` becomes `blotter`.
- The relic id `four_dollars` becomes `float`.
- The new art keys are named by place: `panel.intro.2` in place of `panel.intro.four_dollars`, `office.prop.blotter.1` (Act 1) and `office.prop.blotter.2` (Acts 2 and 3).
- No new identifier says "book" or the title.

## 6. The pictures

I looked at every intro, story and ending panel in `art-runs/yard-noir/final/B`, the office base, the office props, the relic and Ashworth's figure.

**Still right as painted (27):**

- the intro panels `panel.intro.city`, `panel.intro.dot` and `panel.intro.stairs`;
- the Act 1 cutscene panels `panel.a1.book`, `panel.a1.pages`, `panel.a1.lighter` and `panel.a1.hill`. In `a1.lighter` the flame takes the book's body while the page of marks is only scorched at its edge, so "The names burned. His pages wouldn't." matches it;
- the Act 2 cutscene panels `panel.a2.office`, `panel.a2.pithead`, `panel.a2.under`, `panel.a2.dawn` and `panel.a2.dawn_walt`;
- the Act 3 cutscene panels `panel.a3.office`, `panel.a3.carbon` and `panel.a3.road`;
- `panel.ball`, `panel.mirror_open`, `panel.end.windows` and `panel.ledger`;
- `panel.last_image`, `panel.last_image_alone` and `panel.room9`;
- `char.ashworth` (all poses), `bust.ida`, `person.ida`, `office.glass.ida` and `office.base`.

**Repaint in place (5).** Each is redrawn from its own `final/B` picture, with only the object changed:

- **`panel.a2.home`.** The knotted handkerchief in Augie's open palm becomes the small black book: its front half charred, its back pages clean, a short fine chain hanging from the spine.
- **`panel.a3.clerk`.** The handkerchief and four bills become the same book lying shut on the marble, with a buff exhibit tag tied to its chain. The tag is left blank so the client can set EXHIBIT A over it. The two hands and the bars stay.
- **`panel.end.court`.** The clerk passes Dot the book across the rail in place of the handkerchief.
- **`panel.doorstep_home`.** Dot presses her folded lilac carbon into Ida's hands, the same paper as in `panel.a3.carbon`, in place of the handkerchief.
- **The relic picture, renamed `relic.float`.** The knotted handkerchief of bills becomes a fold of worn bills under a bank's paper band, which is money advanced. The old picture is Ida's four dollars and would be the last trace of them in the game.

**New (4):**

- **`panel.intro.2`, the client.**
  - The scene: Augie's office at night, seen from Augie's chair across the green desk. In the client's chair sits a gentleman in a lilac-gray homburg and gray overcoat, gloved hands folded on the silver head of a stick. The green lamp lights only the desk, his gloves and a heavy cream envelope under his fingertips, and his face is lost in the dark above the lamp.
  - He must match `char.ashworth`'s homburg, coat and gloves.
  - The picture shows no mirror and nothing strange.
- **`panel.end.lighter`.** It rhymes with `panel.a1.lighter`, in the same framing: the taped hand and the brass lighter, the small black book alight from end to end, and the page of marks curling into ash.
- **`office.prop.blotter.1`** (Act 1): a heavy cream envelope, unmarked, thick with bills, its flap tucked in.
- **`office.prop.blotter.2`** (Acts 2 and 3): the small black book, front half charred, a short fine chain from its spine. It is also the kit's small picture for the book piece, so the book has one picture wherever it is small.

**Retired:** `panel.intro.four_dollars` and `office.prop.dollars`. `panel.doorstep_shut` and `panel.ending` stay retired, as in story-v2.

## 7. The risks

| Risk | Where it could fail | The guard |
|---|---|---|
| **It reads as borrowed.** | Comparisons with *The Ninth Gate* (a man hired by a rich collector to find an occult book), *Angel Heart* (a detective hired by a stranger who turns out to be the devil) and *The Maltese Falcon* (the object everyone wants). | The book is a loan shark's debt ledger first. The Flats fear it for what it says about them, before anyone sees anything strange. Panel 2's client is a courteous man with an envelope, with no devil's tells. The twist is not that Augie is the man sought: his name is in the book the way a poor man's is. Nothing in the book's story is numbered nine. |
| **It reads as weak.** | "A book" is a stock prize everyone chases. | The client puts a condition on it: "Unread." Dot's name and Augie's are in it by the end of Act 1 ("Hers. Mine."). The Ragman warns "Book always goes back up." The book is the piece the mirror needs (*Read the names*), and the hook ends on a line the player has earned: "Keep the other half. I read it." |
| **It reads as parody.** | A villain hiring the hero can feel arch. | The client never gloats on screen. The reveal is one plain clause at the Ball, "in the voice that hired me". Nobody remarks on the irony. Ashworth's "I believe I owe you the other half" is bookkeeping, not a joke. The funny lines stay in how people talk about money and paper ("Who reads?", "Rag paper, the bank kind"). |
| **It reads as a coincidence.** | The man Augie is hired by turns out to have marked him. | The Ragman puts Augie in the book for a reason before the reveal: the 1928 captain ("I been carrying it", then "Even you."). The gentleman chose a marked man on purpose, and "Book always goes back up." says so without saying it. |
| **"Why doesn't he just take it?"** | Ashworth leaves the book with Augie for all of Act 2. | Coyle's car watches the office every Act 2 day (the built caption). The note on day 7 shows he is patient: "The other half stands." He expects the book to be delivered, and in Act 3 it is. Once served, he comes for it with his lamps and Tenants. |
| **"Why didn't Augie know his client?"** | The Ball's reveal could look like a cheat. | Panel 2 paints the face above the lamp, in shadow. The client left no name. Augie knows him by his voice at the Ball. |
| **"Book" means too many things.** | The game's knowledge symbol, the Trust's books, the paymaster's book, Dot's "by the books". | The Trust's books become ledgers, and the paymaster's book becomes the payroll. The symbol stays, because reading is the hook's verb. "By the books" is the owner's phrase and stays as Dot's idiom. |
| **The occult is sprung too soon.** | A book that won't burn is strange. | The first strange thing is still at Act 1's end, as rule 7 asks, and the cover story is given in the next scene: "Rag paper, the bank kind." A shut book does burn badly. Act 2 never shows the book do anything. |
| **The title names a man who dies in Act 1.** | A player could ask why the game is named for Act 1's boss. | The Flats keep calling it his book, and the ending says whose it was ("My book, Mr. Sloane"). If the owner wants the title to name the villain's meaning instead, *The Rent Roll* is the second choice. |
| **Augie takes the villain's money.** | The player could dislike him for it. | He never delivers. Act 2's first panel says so on every run: "The gentleman never got his book." Ida's call puts the choice to him on day 1, and he makes it before the act ends. |
| **Ida loses the hook.** | Ida no longer starts the story. | Ida's call is now the run's moral line ("bring my Dot home first"). She is still on the spine at Act 2's opening, in Act 3's day 9, at the court and on the doorstep. |
