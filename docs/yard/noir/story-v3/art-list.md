# Her Mark: the pictures

Every picture the story's screens show, ruled keep, repaint or new against `STORY.md` beside this file. Each existing picture was looked at in `art-runs/yard-noir/final/B` before it was ruled on. The aim is the fewest new paintings that leave no painted picture contradicting its line.

**Ten jobs: three new paintings and seven repaints.** No figure is new and no person's look changes, so no palette or legs check is needed. Six of the seven repaints touch pictures painted on 2026-12-07 in top-up 4 (`panel.a1.pages`, `panel.a1.hill`, `panel.a3.clerk`, `panel.a2.home`, `panel.end.court`, `panel.doorstep_home`). Each changes one named thing, `panel.a3.clerk` two, the way `panel.doorstep_home`'s coat was changed (`PanelScene.repaint` in `tools/art/scenes.ts`, on `main`, where the paintings run). Job 2 needs the same `repaint` field on `INTRO_SCENES` (`tools/art/hub.ts`), which `main`'s tool lacks; the job adds it, and brings `catalog.gen.ts` and the finals' `manifest.json` across with the new keys. A painting is new when it keeps nothing of an earlier picture.

| Job | Key | Kind | Why |
|---|---|---|---|
| 1 | `panel.intro.stove` | new | The villain must be on screen in the intro: the gray-gloved hand holding the pen out to the patrolman in 1921 |
| 2 | `panel.intro.desk` | repaint of `panel.intro.four_dollars` | The four bills become Ida's carbon |
| 3 | `panel.a1.pages` | repaint | A witness column beside every name, for code to set "A. Sloane": the column is seen, not only said |
| 4 | `panel.a1.hill` | repaint | The gray glove on the mirror's frame: the gloves return at Act 1's close by sight |
| 5 | `panel.a3.clerk` | repaint, two changes | The four bills become Ida's carbon; Dot's plum sleeve becomes her grey tweed, her one look |
| 6 | `office.prop.blotter` | new, replacing `office.prop.dollars` | The blotter's prop showed three bills |
| 7 | `relic.float` | new, replacing `relic.four_dollars` | The relic showed four bills in a knotted handkerchief: the old hook in the player's hand. The new picture keeps nothing of it |
| 8 | `panel.a2.home` | repaint | The knot in Augie's palm is the size of a few coins, too small for the folded form; the carbon shows on the open handkerchief |
| 9 | `panel.end.court` | repaint | The same, in the clerk's hand across the rail: the hook's last court picture, every won run |
| 10 | `panel.doorstep_home` | repaint | The same, between Dot's hands and Ida's: Ida asks "What's it say?" of the paper, not of a handkerchief |

Style B's rules hold for every brief: the light is white or cream, never orange or amber; a ground is one strong colour, never near black; no lettering, words or numbers are painted (the client sets any words over a blank); no blood, cuts or wounds; every person on screen is an adult. Ida's carbon is one paper in every picture: a thin lilac-grey carbon copy of a printed form, folded in thirds, as `panel.a3.carbon` painted it. Where it is carried it lies on her white handkerchief, and every picture of the hook's last moves (the stoop, the court, the doorstep) shows the paper on the open handkerchief, never a knot the size of a few coins. The one closed knot left, far off on the blotter in `panel.a2.office`, is the size of the folded form beside the books.

## 1. Rulings, picture by picture

### The intro

| Key | Ruling | What it shows, and why |
|---|---|---|
| `panel.intro.city` | keep | Harrow from the lake at dusk, Hale's billboard, men in the boxcars. Its line is kept. |
| `panel.intro.four_dollars` | repaint, as `panel.intro.desk` | Ida's chapped hands untying the handkerchief on the green blotter, four bills inside. The bills are the old hook; everything else is the hook's first picture. |
| `panel.intro.dot` | keep | The hand-tinted photograph of Dot in Augie's taped hand. "It put Dot on account at nine. Eleven days ago she ran." fits it. |
| `panel.intro.stairs` | keep, unused | Augie going down his stairs. The 1921 panel takes its place in the four. It leaves the intro list, `INTRO_SCENES`, the stand-ins and the catalog; its file stays in `final/B`, and Settings' replay no longer shows it. |
| `panel.intro.stove` | new | The 1921 witnessing, hands only. |

### Act 1's closing

| Key | Ruling | What it shows, and why |
|---|---|---|
| `panel.a1.book` | keep | Augie reading the chained book under the skylight, Dot by the open cage with her tin. |
| `panel.a1.pages` | repaint | The open pages in Augie's taped hand. Each row of names is painted as two stroke groups, so there is no blank where a witness's name could be set; the right-hand group of each row goes, leaving a ruled column. The marks in another hand stay. |
| `panel.a1.lighter` | keep | The brass lighter under the book's corner, the spiral mark last to catch. "I'd witnessed two years of them and never read one." sits over the burning. |
| `panel.a1.hill` | repaint | The homburg before the gilt mirror, the book burning far off in the glass. His hands are not in the picture, so the line's "a man in gray gloves" has nothing to point at; his gloved hand goes on the frame. |

### Act 2's seams

| Key | Ruling | What it shows, and why |
|---|---|---|
| `panel.a2.home` | repaint | Augie on Ida's stoop looking at the small knotted handkerchief in his palm; no bills show, but the knot is the size of a few coins, too small for the folded form, and reads as the old hook's purse. The carbon goes in its place, folded in thirds on the open handkerchief, under "Ida wouldn't have her carbon back in the house." |
| `panel.a2.office` | keep | Dot in the doorway with the Trust's notices, the white knot on the blotter: the carbon, still in Augie's keeping. Far off, beside the books, the knot is the size of a folded form, and Dot is the picture's point. |
| `panel.a2.pithead` | keep | The headframe, Hale's poster, the women at the gate. |
| `panel.a2.under` | keep | The red sash and a white glove going under. The glove is Hale's and white; every line that means Ashworth says "gray". |
| `panel.a2.dawn`, `panel.a2.dawn_walt` | keep | The cage up at dawn, Nell (and Walt). |
| `panel.ledger` | keep | Newspapers with a blank headline band and a crutch. Its headlines are set in code; "They found his gloves" is a line, not a picture. |

### Act 3's opening, the mirror and the ending

| Key | Ruling | What it shows, and why |
|---|---|---|
| `panel.a3.office` | keep | Dot on the desk with a law book, Augie in his chair, the lamp outside the window. |
| `panel.a3.carbon` | keep | Dot's open tin of picks and a blank lilac carbon under a young woman's hand. It is Ida's carbon out of its handkerchief; only the words the client sets change. The tin's empty tray stays as painted: no line puts the clipping there. |
| `panel.a3.clerk` | repaint, two changes | Augie's taped hand pushing the knotted handkerchief with four bills under the clerk's bars; a young woman's hand at the lower left in a smooth plum sleeve. The bills go, and the sleeve becomes Dot's grey tweed: she is one person in one coat. Nothing is added: the line says her name, so no complaint or band is painted. |
| `panel.a3.road` | keep | Augie climbing the Crown Hill road with papers in his breast pocket: the affidavit on top. |
| `panel.ball` | keep | Masked dancers under the chandelier. Wordless. |
| `person.ashworth` | keep | White tie, mourning band, gray gloves holding the folded notes of his eulogy, which read right before he is served: "Ashworth gave the eulogy. I knew his gray gloves." |
| `char.ashworth` (idle and poses) | keep | Gray homburg, gray coat, gray gloves, the sliver of mirror: the gloves behind the glass. |
| `panel.mirror_open` | keep | The mirror opening like a mouth onto rows of lit windows. |
| `scene.landlord` | keep | The house of windows in a man's shape; his head is a lit window with the blind half up and nobody in it. It serves "One is yours." as painted. |
| `panel.end.windows` | keep | Grown men and women climbing down past Augie. |
| `panel.end.court` | repaint | Dot and Ida at the plaintiffs' table, ledgers at the rail, the clerk passing back a knot the size of a few coins. The knot becomes Ida's carbon, folded in thirds on the open handkerchief: the paper returned. |
| `panel.doorstep_home` | repaint | Dot presses a small white knot into Ida's hands; Augie a step below, hat in hand. Under "What's it say?" the knot reads as a handkerchief, or a purse. It becomes the carbon, folded in thirds on the open handkerchief between their hands: Ida asks of the paper she cannot read. |
| `panel.last_image`, `panel.last_image_alone` | keep | Tuesday at his fire, with Joe Mercer or alone. |
| `panel.doorstep_shut` | retired (v2) | Its Dot wears the lilac livery; the ending no longer turns her away. |
| `panel.ending` | unused (v2) | |

### Room 9 and the office

| Key | Ruling | What it shows, and why |
|---|---|---|
| `panel.room9` | keep | The bare table under the bulb. Strand's bust stands behind it. |
| `bust.strand` | keep | |
| `office.base` | keep | The office with a bare green blotter, so the prop sits on it. |
| `office.prop.dollars` | retired | Three creased one-dollar bills with Washington painted. |
| `office.prop.blotter` | new | Ida's carbon in her half-open handkerchief. |
| `office.glass.ida`, `bust.ida`, `person.ida` | keep | Ida with a small white handkerchief at her waist. It reads as her laundress's handkerchief, and in the story it holds the carbon. |
| `bust.dot`, `person.dot` | keep | Dot with her flat green tin. |

### The relic and the ritual

| Key | Ruling | What it shows, and why |
|---|---|---|
| `relic.four_dollars` | repaint, as `relic.float` | Four bills fanned from a blue knotted handkerchief: the old hook's own image in the player's hand. |
| `relic.retainer` | keep | An envelope of bills: the Retainer, a detective's fee, not the hook. |
| `piece.book` | keep | The plum ledger with brass corners: "The Trust's rent roll". |
| `piece.bell`, `piece.candle`, `piece.chant`, `piece.chalk` | keep | |

Everything else the game paints (enemies, plates, cards, the other people and props) is untouched by the hook and stands as story v2's `art-list.md` and the art runs ruled it.

## 2. The briefs

### Job 1. `panel.intro.stove` (new)

An `INTRO_SCENES` entry in `tools/art/hub.ts`, key `stove`, painted in Act 1's core, light from the upper left.

> Scene: close on the flat iron top of a squat pot-bellied stove in a moneylender's loft in the Flats, on an October day in 1921, seen from a little above. A printed form lies flat on a board across the stove's top, its thin lilac-grey carbon copy showing at one edge beneath it, a broad plain empty band across the form's middle where its words go, and no letters, words, numbers or marks anywhere. From the right, a gentleman's hand in a fine dove-grey kid glove holds a black fountain pen out across the form, its cap off, the nib toward the left; from the left, a big bare man's hand, unscarred and untaped, in the cuff of a patrolman's dark blue wool tunic with one brass button, reaches to take it, the cuff and its button lying across the cream form so they read against it, not against the iron; the pen and the two hands are the focal point. At the top right edge, held low in the gentleman's other hand, the brim of a grey homburg. No face is in the picture. The one light is a dusty window light from the upper left, a clear pale cream, never orange or amber; the stove is cold and shows no glow. The ground is the loft's plank wall behind, a strong muted plum, going to a deep Prussian blue in the shade; the stove's iron is a deep Prussian blue, never black.
>
> Refs: `char.ashworth.idle.png`. "The reference image is the gentleman whose gloved hand and hat these are; only his hand, its glove and his hat's brim are in the picture. This is a new painting, not an edit of the reference."

The client sets in the band: an X in black ink, the fountain pen's, and below it the printed word WITNESS with nothing after it. The patrolman's hand is untaped because the tape is Augie's of 1931; his cuff is the only sign he is police.

### Job 2. `panel.intro.desk` (repaint of `panel.intro.four_dollars`)

The `INTRO_SCENES` entry `four_dollars` becomes `desk`, with the `repaint` field `PanelScene` has (`from`, `change`); repaint from its `final/B` picture, changing only what lies in the handkerchief.

> Keep the same chapped, reddened hands with no cuts, the grey cardigan cuffs, the knotted white handkerchief being untied, the brass lamp with its green shade and the green felt blotter exactly as painted. The four dollar bills go. In the open handkerchief lies a thin lilac-grey carbon copy of a printed form, folded in thirds and opened flat, a broad plain empty band across its middle third where its words go, and no letters, words, numbers or marks anywhere on it.

The client sets in the band: IDA PRUITT, HER X MARK · WITNESS A. SLOANE, FOURTH PCT. (the printed words in type; the X and the names in the hand face, in carbon violet).

### Job 3. `panel.a1.pages` (repaint)

`PANEL_SCENES.a1.pages`, act 1; repaint from its `final/B` picture.

> Keep the same taped hand, the same small black book and its two open pages, the same light and ground, and the pale curling marks on the right page exactly as painted. On both pages, each row of pencilled names keeps its first group of soft grey strokes and loses the second, and a thin ruled pencil line runs down each page near its outer edge, so that every row of names has an empty space beside it. The rows are evenly spaced and parallel, and the ruled column is straight. No letters, words or numbers anywhere.

The client sets in each row's space, in the hand face in grey pencil: A. Sloane, one block a page, since the rows are even. The rows above the marks on the right page take it too. The page is one of his two years; no date is set. Look at a frame at the size the client plays it and confirm "A. Sloane" reads.

### Job 4. `panel.a1.hill` (repaint)

`PANEL_SCENES.a1.hill`, act 1; repaint from its `final/B` picture.

> Keep the same tall room, the candle on its iron stand, the gilt mirror, the book burning far off in the glass, and the gentleman seen from behind in his grey homburg and dove-grey overcoat exactly as painted. Add his right hand, in a fine dove-grey kid glove, resting on the mirror's carved gilt frame at shoulder height, fingers spread, plainly gloved. Nothing else changes.

### Job 5. `panel.a3.clerk` (repaint)

`PANEL_SCENES.a3.clerk`, act 3; repaint from its `final/B` picture.

> Keep the same barred window, the brass bars, the marble counter, the light, the man's big taped hand pushing the white handkerchief under the bars and the clerk's hand with its sleeve garter reaching for it, exactly as painted. Two things change. The four dollar bills go: in the open handkerchief lies a thin lilac-grey carbon copy of a printed form, folded in thirds. The young woman's small hand at the lower left keeps its place and pose, but its sleeve is now the coarse grey herringbone tweed of her coat in the reference, not plum. Nothing else is added. No letters, words or numbers anywhere.
>
> Refs: `bust.dot.png`. "The reference image is the young woman whose sleeve this is; only her hand and the cuff of her coat are in the picture."

The client sets no words on it.

### Job 6. `office.prop.blotter` (new, replacing `office.prop.dollars`)

A prop in `tools/art/hub.ts` (`PROP_FRAME`): "One small object on its own for a game screen, seen from slightly above at a three-quarter angle, centred, filling about 70% of the canvas, with clear margins."

> Object: a small white cotton handkerchief lying open with its knotted corners half undone, and in it a thin lilac-grey carbon copy of a printed form folded in thirds, one fold lifted a little; no letters, words, numbers or marks anywhere.

Its hot spot and place keep `four_dollars`' box on the blotter, renamed `blotter` (`content/city/harrow.ts:210`); its aspect comes from the painting.

### Job 7. `relic.float` (repaint of `relic.four_dollars`)

The relic subject `four_dollars` in `tools/art/subjects/relics.json` becomes `float`. It is a new painting: it keeps nothing of `relic.four_dollars`.

> A thick roll of worn paper banknotes in the pale sage green of old bills, their printing faded to nothing, held tight by a red rubber band, with no handkerchief and nothing else. The ground behind it is a strong plum.

### Jobs 8 to 10. The knot becomes the carbon (repaints)

Each is a `PANEL_SCENES` entry repainted from its `final/B` picture, one named change. The carbon is the one `panel.a3.carbon` painted.

Job 8, `PANEL_SCENES.a2.home`, act 2:

> Keep the same stoop, the open blue door, the young woman in the grey tweed coat looking back, the older woman behind her, and the man on the step below with his hat, exactly as painted. The small white knot in his open palm goes: in its place a white cotton handkerchief lies open across his palm, and on it a thin lilac-grey carbon copy of a printed form, folded in thirds, a little longer than his palm is wide. No letters, words or numbers anywhere.

Job 9, `PANEL_SCENES.end.court`, the ending:

> Keep the same courtroom, the two women at the table, the ledgers at the rail and the clerk's arm, exactly as painted. The small white knot the clerk holds out goes: from his hand a white cotton handkerchief hangs open, and on it lies a thin lilac-grey carbon copy of a printed form, folded in thirds, held out across the rail to the young woman. No letters, words or numbers anywhere.

Job 10, `PANEL_SCENES.doorstep_home`, the ending:

> Keep the same doorway, the two women and the man a step below with his hat, exactly as painted, the young woman's grey tweed coat included. The small white knot between their hands goes: the young woman's hands press a thin lilac-grey carbon copy of a printed form, folded in thirds, lying on an open white cotton handkerchief, into the older woman's hands. No letters, words or numbers anywhere.

## 3. Words the client sets over a blank

| Picture | Words |
|---|---|
| `panel.intro.stove` | an X in black ink; WITNESS, with nothing after it |
| `panel.intro.desk` | IDA PRUITT, HER X MARK · WITNESS A. SLOANE, FOURTH PCT. |
| `panel.a1.pages` | A. Sloane, in every row's space |
| `panel.a3.carbon` | IDA PRUITT, HER X MARK · ONE GIRL, ON ACCOUNT · PAY TO THE ASHWORTH TRUST · WITNESS A. SLOANE, FOURTH PCT. |
| `panel.ledger` (Act 2's close) | MAYOR LOST IN MINE FLOOD · GORSKI ELECTED |
| `panel.ledger` (the ending) | ASHWORTH TRUST CLOSES ITS DOORS |

Printed words are in type. Hands are in one hand face the client hosts itself: on a carbon (the intro desk, `panel.a3.carbon`) the X and the two names are in carbon violet, because a carbon copy shows that colour whatever wrote the original; on the stove's original the X is the fountain pen's black ink; on the Ragman's pages "A. Sloane" is grey pencil, like the names beside it. Each box is measured on the final painting and kept beside `Over.tsx`'s `LedgerType`, and a picture check holds each word on its paper at 1024 and 1440 wide (`BUILD.md` K10).

## 4. Retired, and the stand-ins

- **Retired:** `panel.intro.four_dollars`, `office.prop.dollars` and `relic.four_dollars`, kept in the frozen and rejected folders as the art runs keep them, and the coin-sized knots of the three pictures jobs 8 to 10 repaint. `panel.intro.stairs` stays in the finals, unused.
- **Stand-ins** (`client/src/shared/assets/draw/hub.ts`), drawn until a painting lands: a lilac form in a white handkerchief for `panel/intro/desk` and `office/prop/blotter`; a grey glove and a pen over a form for `panel/intro/stove`. The bill-green rectangle, the two bills and the `stairs` stand-in go.
- **Production:** the finals folder production mounts (`final/B-frozen-acts`) is frozen again with the ten, after `catalog.gen.ts` and the finals' `manifest.json` are rebuilt and `pnpm yard art check` passes.
