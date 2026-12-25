# Between cases: the office, the city and the story that joins the cases

Her Mark's screens between fights, redesigned around Augie's office and a painted map of Harrow, and the story text that says why one case leads to the next. A painter can paint from sections 2 to 6 and 10 alone; a builder can build from sections 1 to 9 alone; a writer for Acts 2 and 3 works from section 11. **No rule changes.** A day is still one lead followed or one day off (rules 106 to 122, 147, 149, 185, ruling 22), one new lead still arrives each day from day 3 to 10 as rule 149 draws it, and every number stays. This is how the same choices are shown and told.

Sources: the owner's words of 2026-12-06 (below), story bible §3, §5, §7, §8, §12; mechanics rules 96 to 122, 147, 149, 150, 185; `content-noir/src/act1`; the client's run screens (`Board.tsx`, `Calendar.tsx`, `LeadCard.tsx`, `Rest.tsx`, `Fence.tsx`, `Study.tsx`, `Reward.tsx`, `IntroCard.tsx`, `ActCard.tsx`); `yard/notes/screen-r4.notes.md`; the style B art set (`art-runs/yard-noir/final/B`, manifest.json). Sketches: `sketches/*.svg`, each 1440 by 900, drawn by `sketches/gen.py` from the same coordinates as `hotspots.json`.

**What the game does now (Her Mark stage 4, wave d, 2026-12-11).** This file is the hub's design of 2026-12-06; the owner's rebuild of the story (BRIEF 5.14, 5.17) and the words build (BRIEF 5.21, 5.22; `../../words/BUILD-WORDS.md`, `../../words/VOICE.md`) changed what its screens say and some of what they show. Where this file and the game differ, the game is right, and these are its sources:
- **No case card.** FOLLOW goes straight to the fight; a case no lead card names shows its name over the fight's first frame (BUILD-WORDS section 3). Sections 1.1, 1.2 and 7's case card is history.
- **The run's opening** is the black beat with no words, then the intro's four panels, Ida's lines under panels 2 to 4 and Augie's one line on panel 4 (`../../story-v3/STORY.md` 7.1; `yard/packages/content-noir/src/story/channels.ts` `intro`). Section 1.2 and 12.2 say so now.
- **The office's prop** is Ida's paper on the blotter in Acts 1 and 2 ("Ida's paper" under the pointer, opening to its witness line) and the bare blotter with the kit in Act 3 (`yard/packages/client/src/run/hub/Office.tsx`; STORY.md 10.4). Section 2 says so now.
- **Arrivals are pictures in the office with no words, and an act's first day has no office page** (BUILD-WORDS W4; `channels.ts`). A lead card carries one short speech by whoever brought it, beside their face (`leadHooks` in the words table). Section 11's passages, captions and lead texts, and section 12.3's captions and calls, are the first design's: the lines a player reads are the words table's (`../../words/words.json`).
- **Acts 2 and 3** are Black Water (the Hale Colliery) and The Long Night as built (`../02-story.md` section 5; STORY.md sections 5 to 7); the act cards show their numbers only.

## The owner's direction (binding, 2026-12-06)

> The game needs an intro and when you're going between cases ... The whole point is that you go back to your office between cases and then you see a map of the city. There are options like different areas. You can draw a city map and it's like, "Oh you go down to the docks," and then it'll show you what is happening there. Or you could go down to Uptown or Merchant's District. The town should have some character. But then you can click on specific buildings for the upgrade, rest, and shop options. And then a shop screen obviously.

> it needs some transition and it needs an introduction. The player needs to understand, especially when you're thrust into the middle of a case and it's like, "What the fuck is this shit?" I almost like that idea.

> each case needs to have some text. No, there needs to be a story transition as to why we're going from these scenarios to each other so you get to figure that out. Does each scenario open up two leads specifically? Are those leads randomly generated? Is it something where each scenario has a "how" and then the "what" is random? ... the "how" being the thing where it's like, "Oh you saved the maid from the rats and now she taught now. Now the dame opens her lips and she says," and then the "what" is well, something that makes sense leading to whatever the next possible options are.

Standing direction that still binds: few words on screen, read by eye, symbols and pictures over sentences (BRIEF 5.4); player text states only the result, precise and concise; nothing counts turns. The story text below lives on the office, the card before a case and the case's close, never over the fight.

## 0. The owner's questions, answered

- **Does each scenario open two leads?** No. Rule 114: three leads are on the board on day 2, then one new lead a day on days 3 to 10. A few cases also name a fixed follow-up (the Wine Cellar names Her Employer's Letter; the water tower names the Gray Homburg; the Gray Homburg names A Clean Pair of Hands), which joins as the case closes (rule 96). So most cases lead to one new thing, a few to two.
- **Are the leads randomly generated?** Drawn at random, not generated. Rule 149 draws the day's lead from the act's written pool (a street lead when the pool is spent or the drawn case is already on the board). Every lead's text is written by hand.
- **A "how" per case and a random "what"?** Yes; this design is that. Every case has a fixed closing scene, its **how**: who opens up now, and why, and what Augie takes away. Every lead has a **what**: the fact, in a sentence or two, written so it can follow any how. The day's draw decides the what; a rule decides whether the case's speaker tells it or it reaches the office another way (the telephone, a note under the door, the paper, Tuesday's chalk, Doc's toe tag). Section 11 has the shape, the joining rules and the whole of Act 1.

## 1. The run between fights

### 1.1 The flow

```
NEW RUN
 ├ first run of a profile:  BLACK (no words) → 4 PANELS (Ida's paper; story v3 7.1) → ACT CARD → the cold open's FIGHT (its name over its first frame)
 ├ after a death:           ROOM 9 (story §12, as today) → FREEZE → CASE CARD → FIGHT
 └ after a win:             FREEZE → CASE CARD → FIGHT

FIGHT closes → CASE CLOSED stamp → REWARD (as today) → CLOSE SCENE (the how [+ a what]) → WALK HOME → OFFICE

OFFICE (arrivals: the day's new leads told) ─┬→ MAP ─┬→ pin: lead card → FOLLOW → CASE CARD → FIGHT
                                             │       ├→ DISTRICT → station: lead card → FOLLOW → CASE CARD → FIGHT
                                             │       └→ BUILDING (the Fence) → its scene → LEAVE → BUILDING CLOSE (line [+ a what]) → WALK HOME → OFFICE
                                             ├→ CASE FILE (the board's lead row) → FOLLOW → CASE CARD → FIGHT
                                             ├→ COT / DESK LAMP (Rest and Study, in the office, every act) → scene → OFFICE
                                             └→ DOOR, when only walking the beat is legal → "I walked the beat." → CASE CARD (street) → FIGHT

DAY 12: WALK HOME → OFFICE (2 s; only the boss's pin on the wall map) → CASE CARD (boss) → FIGHT → REWARD → CLOSE SCENE (the twist)
        → ACT CARD (as today) → OFFICE of the next act (its new state; the act's call) → CASE CARD (cold open) → FIGHT
LAST BOSS → ending panels and the won Over screen (run-whole R9, as today)
HP 0      → Over (lost), as today → title → next run opens in Room 9
```

The rules engine sees exactly the actions it sees today: `followLead`, `offDuty` (rest, study, fence), `walkBeat`, the reward picks, Study's and the Fence's actions. Every new screen is a place to choose them from or a beat that shows what they did.

### 1.2 The run's opening (sketch `01-intro.svg`)

The owner half-liked landing in the middle of a case. The opening keeps the shock and then answers who, where and why, the way a noir film opens on the crisis and cuts back.

1. **Freeze (1.6 s).** The run starts on the cold open's first frame as the fight will show it: the place, the actors standing, graded to gray, the case's opening line typed in its usual place ("Two of them went up an hour ago. Said they were cousins."). Nothing is clickable. This is the shock.
2. **Black (1.4 s).** No words (VOICE.md, "What each screen carries"); Strand is first seen in Room 9.
3. **Four panels (3 s each).** Painted, full 16:9 on ink (section 12.2 has the copy and section 10 the art): Harrow from the lake, with no line; Ida at Augie's desk with her paper; Dot's photograph; 1921 at the Ragman's stove, the paper's foot painted large. Ida speaks under panels 2 to 4, beside her face, and Augie's one line follows hers on panel 4.
4. **The case card** (section 7) of the chosen cold open: its place, its name, two lines of why, its steps in symbols. The card's kicker is HARROW, 1931 · DAY 1.
5. **The freeze thaws.** The card's picture grows back into the stage and turn 1 starts from the frame the player saw first.

Skipping: a click moves to the next beat; Esc goes to the card. The panels play once per profile (`introSeen`); a returning player gets the freeze (a click skips it) and the card. Settings keeps a PROLOGUE button that plays them again.

### 1.3 The days, screen by screen

| Screen | What the player decides | Where it is specified |
|---|---|---|
| Office | Go out (the map), follow from the case file, rest or study at home, read the notebook | §2 |
| Map | Which lead or building, at a glance; or look into a district | §3 |
| District | Read what is happening there; follow a lead or enter a building | §4 |
| Building | The Fence | §5 |
| Case card | Nothing; it frames the case | §7 |
| Fight, reward | As today | — |
| Close scene | Nothing; the case's how, and maybe the day's what | §11 |

### 1.4 Every transition

| From → to | What moves | Length | Skip |
|---|---|---|---|
| New run → freeze | Cut; the opening line types | 1.6 s | click: next; Esc: the card |
| Freeze → black → panels | Cut to black, line fades in; each panel pushes in 3%, its line fades in at 0.3 s | 1.4 s, then 3 s each | click: next; Esc: the card |
| Case card | Holds; hover holds it | 3.5 s | click |
| Case card → fight | The card's picture grows into the stage (0.5 s), the actors fade in (0.3 s) | 0.8 s | click: cut |
| Fight → stamp → reward | As today | — | as today |
| Reward → close scene | Crossfade to the case's place dimmed 60% (0.3 s), the speaker's bust slides in (0.25 s), the how types at 70 characters a second; after a 0.4 s pause the what types under a rule and its pin drops beside it | about 4 s | click: finish typing; click: go on; Esc: the office |
| Close scene → office ("walk home") | Cut to the map; a dotted line runs from the case's pin to the office's boot sign (0.8 s); cut into the office | 1.2 s | click: cut |
| Office arrivals | Per arrival, its channel's object moves (the telephone rings twice, 0.6 s; a note slides under the door, 0.5 s; the paper thumps on the stairs, 0.4 s; chalk draws on the frame, 0.6 s; a silhouette rises behind the door's glass, 0.5 s), the notebook's page rises (0.3 s), the what types, the pin flies from the page to the wall map (0.5 s) | ≤ 2 s each, at most 3 | click: next; Esc: all |
| Office → map | Zoom into the wall map's frame until it fills the screen | 0.5 s | click: cut |
| Map → district | Zoom toward the district (0.3 s), crossfade to its plate (0.3 s), stations rise in turn (0.2 s) | 0.8 s | click: cut |
| Pin or station → lead card | The card turns up beside it (the board's turn, 0.25 s) | 0.25 s | — |
| FOLLOW → case card | The pin lifts off the map, ink fades in | 0.4 s | — |
| Map → building | Zoom on the building (0.3 s), crossfade to its scene (0.3 s) | 0.6 s | click: cut |
| Building → its close → office | As the close scene, then walk home | as above | as above |
| Boss reward → act card → new office | The close scene (the twist); the act card as today (min 1.5 s, a press); the office crossfades its window and props to the new act (0.6 s), the act's call arrives | — | click |

Reduced motion (the OS setting or Settings): every zoom and pan is a 150 ms crossfade and text appears whole. Settings adds TEXT: TYPED / AT ONCE.

### 1.5 Days off, the act's end, the run's end

- **Days off are places.** Rest and Study are the cot and the desk lamp in the office, in every act; the Fence is a building on the map. A place whose day off is not allowed today (rule 109, ruling 22) hangs a CLOSED card on it with the observation's `offDutyNot` as the tooltip; with none left, it is dark.
- **The act's end.** Day 11's case closes; the walk home; on day 12 the office shows the wall map with only the boss's pin and the calendar's burst for two seconds, then the boss's case card. After the boss: reward, the close scene (the twist, section 11.6), the act card (run-whole R8, unchanged), then the next act's office in its new state with the act's call (section 12.3), then the cold open's card.
- **The run's end.** Unchanged (run-whole R9): the last boss pays nothing, the ending's panels play, the won Over screen is Room 9's win. A lost run ends on the Over screen as today and the next opens in Room 9.

## 2. The office (sketch `03-office.svg`)

Augie's office: one room above a Cable Street shoe repair in the Flats (story §2). It is home between cases and the frame every day starts in.

**What is in it, and what each thing does** (hotspots in `hotspots.json` under `office/base`, normalized to the picture):

| Thing | Where | Does |
|---|---|---|
| The city map, pinned to the wall | back wall, centre: x 0.20–0.58, y 0.08–0.50 | **The way out.** Click: the map screen. The day's pins are on it in miniature, so a glance from the office says where the leads are. |
| The door, frosted glass lettered A. SLOANE · INQUIRIES (reversed) | left: x 0.02–0.16, y 0.10–0.84 | Also the way out (the map). Visitors' silhouettes rise behind the glass when they bring a lead (Ida, Tuesday, Feld the cobbler, Mrs. Kowalczyk). When walking the beat is the only legal action, the door is the only lit thing and says so. |
| The letter slot | x 0.04–0.15, y 0.84–0.90 | Where notes, Doc's toe tags and the paper land. |
| The calendar, a bank's wall calendar | x 0.61–0.70, y 0.10–0.38 | Today's `Calendar.tsx` drawn as a paper calendar, days crossed in pencil; click enlarges it. |
| The window | right: x 0.74–0.97, y 0.06–0.56 | The act's weather and Cable Street; the fire bell on Tar Street is heard through it. No click. |
| The cot | under the window: x 0.72–0.99, y 0.60–0.86 | **Rest**, every act. |
| The green desk lamp and a stack of books | desk, left: x 0.18–0.27, y 0.50–0.70 | **Study**, every act. |
| The deck: index cards under a rubber band | x 0.28–0.34, y 0.72–0.82 | The deck drawer (as the run bar's deck button). |
| Ida's paper on the blotter | x 0.36–0.44, y 0.65–0.71 | Acts 1 and 2. Under the pointer: "Ida's paper"; a click opens it to its witness line. In Act 3 the blotter is bare and the kit stands on the desk. |
| The notebook | x 0.45–0.56, y 0.70–0.84 | Today's passages (section 11) rise from it; a click opens every passage of the run (the Log). |
| The case file, a manila folder | x 0.57–0.66, y 0.66–0.80 | The open leads as today's lead cards in a row, each with FOLLOW: the board, kept as the fast path. |
| The telephone | x 0.66–0.72, y 0.60–0.74 | Rings when a lead arrives by telephone. No click. |

The run bar stays on top (its words unchanged: 4). Keys: M the map, F the case file, D the deck, L the log, Space the next passage.

**A day in the office.** The page of the day's arrivals rises from the notebook (section 11.4 says what is on it); a click folds it back into the notebook, the new pins already on the wall map. The office is then still: the player clicks the map (or presses M). A returning player does it in one click: the passages only show what is new, and a click dismisses them.

**The office by act** (section 10 has the paintings; section 12.3 the words):
- Act 1: dusk, dry; Ida's paper on the blotter; the cot made; the window shows the Flats' roofs and the shoe repair's hanging boot sign.
- Act 2: night rain on the glass (it rains in Act 2 on Cable Street and Lantern Row only); Coyle's sedan across the street with its parking lights on; the blotter bare. Doc comes up the stairs to sew on a Rest day; Dot brings her reading to the desk lamp on a Study day.
- Act 3: night, dry; a gas lamp lit on an iron post outside the window, where the Flats never had one (the League's lamps have come down the Hill, A3-2). Rest and Study stay at the cot and the desk lamp.

## 3. The city map (sketches `04-map-act1.svg`, `04-map-act2.svg`, `04-map-act3.svg`)

One painted map of Harrow, a pictorial 1931 city map seen from over the lake at dusk, painted at 3200 by 2000 and shown at 1440 by 900. The run bar covers the top 5.4% (paint sky); the day strip covers the lower right (paint water). No hotspot sits in either.

### 3.1 The districts, and the owner's names for them

The owner's "the docks", "Uptown" and "Merchant's District" are three of the bible's five districts. The map labels them by the bible's names and the district view's subtitle gives the owner's words, so both read. No sixth district: every case already stands in one of the five, and a district with nothing happening in it is the opposite of "it'll show you what is happening there".

| District | Owner's word | Polygon (map) | Character at a glance | Landmarks | Tag (district view) |
|---|---|---|---|---|---|
| **The Flats** | (home) | (0.02,0.12) (0.22,0.10) (0.40,0.14) (0.44,0.40) (0.40,0.56) (0.34,0.64) (0.18,0.62) (0.02,0.66) | Low brick tenements, laundry lines, coal smoke, rail yards fanning off the top left; dried-blood brick and coal blue | the riveted **Kessler Viaduct** arching over the yards; the water tower; the jungle's oil-drum fire under the arches; a gasholder; the Ragman's loft; Augie's boot sign; Sorkin's three brass balls | Wet coal and other people's laundry. |
| **The Narrows** | the docks | (0.02,0.66) (0.18,0.62) (0.34,0.64) (0.50,0.70) (0.56,0.78) (0.54,0.88) (0.02,0.88) | Piers, cranes, fog banks, warehouses, masts; bottle green and fog gray | **Pier Nine and its cranes** running into the lake; the Anchor; the fish market; the county morgue's squat brick and chimney | Fog, cranes and the county morgue. |
| **Lantern Row** | Merchant's District | (0.40,0.14) (0.56,0.16) (0.56,0.28) (0.62,0.40) (0.60,0.62) (0.50,0.70) (0.34,0.64) (0.40,0.56) (0.44,0.40) | The city's shop and pleasure street: marquees, bank columns, barbershop poles; crimson and brass | **the Gilded Bell's bronze bell sign**; the Lantern Row Savings Bank; the *Harrow Ledger* building; the Public Library | Wet neon. Every barbershop pours. |
| **The Cut** | (none) | (0.56,0.28) (0.70,0.30) (0.80,0.40) (0.78,0.56) (0.72,0.74) (0.64,0.88) (0.54,0.88) (0.56,0.78) (0.50,0.70) (0.60,0.62) (0.62,0.40) | A raw diagonal trench from the lake up to the Hill: timber shoring, derricks, lamps on wires; ochre and indigo | **the Crown Line trench** and its tunnel mouth under the Hill; the Local 12 hall; Sluice Gate Nine by the lake | Mud, timber and lamps on wires. |
| **Crown Hill** | Uptown | (0.56,0.07) (0.98,0.07) (0.98,0.88) (0.64,0.88) (0.72,0.74) (0.78,0.56) (0.80,0.40) (0.70,0.30) (0.56,0.28) (0.56,0.16) | White mansions behind iron fences, poplars, a switchback road of gas lamps; lilac and pale green | **City Hall's clock tower**, the highest thing in the picture; **the Athenaeum**'s dome and open-mouthed grotesques; the Ashworth house with every curtain drawn; the Hill trolley stop | Iron fences, gas lamps, the clock. |

Landmark positions for the painter are in `hotspots.json` (`map/harrow.landmarks`); the composition follows `04-map-act3.svg`.

### 3.2 The map by act

Acts 1 to 3 climb the city (story §3). One painting; each act's state is lights layers painted to the same size, plus haze, fog and rain done in code and clipped to district polygons.

| | Act 1 (dusk, dry) | Act 2 (night, rain) | Act 3 (night, dry) |
|---|---|---|---|
| Open | The Flats, the Narrows; of Crown Hill only the Ashworths' tradesmen's gate, (0.62,0.17) (0.74,0.17) (0.75,0.31) (0.63,0.32) | The Flats, the Narrows, Lantern Row, the Cut | All five |
| Hazed (clickable, a teaser, no stations) | Lantern Row, the Cut, the rest of the Hill | Crown Hill | — |
| Lights (`map/lights.N`) | Flats windows, the jungle's fire, Ashworth's windows | Lantern Row's neon, the Cut's lamps on wires, the tunnel mouth's glow | The Hill's forty-one gas lamps up the switchback, City Hall's clock face, the Athenaeum's windows, one new lamp at the Kessler yards; Lantern Row's neon half out |
| Weather (code) | Fog drifting over the Narrows; coal smoke over the Flats (painted) | Rain over Lantern Row and the Flats only | Rain over the Viaduct only, while The Man in the Rain (A3-1) is on the board |

A hazed district answers a click with its plate dimmed and one line in Augie's voice (section 12.4), so the town has character before it opens.

### 3.3 The day's leads on the map

Each open lead is a **pin** at its case's spot (`where.spot`, section 9): a round picture in a brass ring (the lead's contact's bust, or a crop of its case's place when it has none), and under it a paper tag carrying exactly the board's facts, as symbols:

- the hint symbol (rule 113; a split lead's two routes are two pins tied by a red string, one tag);
- the days left as pips, the last lit (rule 112);
- the pay: coin and number, card, relic (`LeadView.pays`);
- what going cold does: a snowflake (vanishes), a lemon (sours), a warning sign (a consequence; its tooltip names the later case) (`LeadView.goesCold`);
- **the elite's red pencil**: a hand-drawn red grease-pencil ring round the pin (`redPencil`);
- a soured lead: the lemon on the ring; a lead pushed off tomorrow (`pushedOutNext`): the pin tilted, loose;
- the hot tip's elite (`LeadView.tip`, open today only): the tip's glyph beside its one day, "Hot tip, today only" in its tooltip, on the pin and on its district's station alike;
- two leads to one case (`sameCase`): a red string between the pins.

A district that holds a lead lights its windows (a soft glow on its polygon), so where the day's work is reads from across the screen. A lead that arrived this morning pulses once. The midpoint or Hard's first elite on its must-follow day (`mustFollow`) is the only pin lit; the rest are dimmed.

Hover a pin: its hook (`act1/hooks.ts`, ≤12 words). Click: its lead card turns up beside the pin (the board's `LeadCard`, its full text one more click away, turned over), with FOLLOW. Pins closer than 44 px fan out round their spot.

The map also shows the buildings of this act's days off (section 5) as their painted signs, a brass outline on hover; Augie's office (the boot sign) is always there and returns home. A compact day strip (12 cells, the board's calendar at small size) sits at the lower right over the water, and the day line (what went cold, struck through, ≤8 words) at the upper left under the run bar.

### 3.4 A district (sketch `05-district.svg`)

Clicking a district shows "what is happening there": its own painted plate full width (the existing `bg/district/*` plates: their skyline holds the landmarks and their empty floor band holds the people), the district's name and its tag at the upper left, and the owner's word as a subtitle where there is one (THE NARROWS · the docks).

The district's leads stand on the floor as **stations**, in slots across the floor (x 0.09, 0.254, 0.418, 0.582, 0.746, 0.91 of the plate; feet at 0.82; up to six, narrower when more): each a doorway-shaped vignette of its case's place with the lead's contact standing beside it (a person sprite at the stage's people height, 0.38), and under it a paper tag: the hook and the same facts row as the pin. The red pencil rings an elite's vignette. A building in the district stands as a station too: its scene's picture in a square door frame with a brass plaque, its day-off symbol and number (heal and the HP it would give, the upgrade count, the coin and your gold) and the days off left as pips, CLOSED when not allowed.

Click a station: its lead card turns up with FOLLOW; click again: the full text. Click a building: its scene. Esc or THE MAP (bottom left): back. A hazed district shows its plate dimmed, no stations, and its teaser line.

## 4. Where every case stands

Each case gets a district and a spot on the map; a lead stands where its case does (a split lead at both routes). Act 1, checked by `gen.py` (every spot inside its own district and no other):

| Case | District | Spot | | Case | District | Spot |
|---|---|---|---|---|---|---|
| Somebody's Been in Her Room | Flats | 0.13, 0.55 | | Smoke Over Tar Street | Flats | 0.07, 0.49 |
| Night Court | Flats | 0.26, 0.60 | | Sorkin Writes Everything Down | Flats | 0.21, 0.44 |
| Fulton Street at Dawn | Flats | 0.16, 0.59 | | Big Sal's Back Office | Flats | 0.11, 0.45 |
| The Jungle Under the Viaduct | Flats | 0.22, 0.43 | | Twelve Dollars and a Watch | Flats | 0.30, 0.40 |
| Down in the Wine Cellar | Crown Hill (gate) | 0.67, 0.26 | | The School on Cable Street | Flats | 0.34, 0.57 |
| The Ashworth Study | Crown Hill (gate) | 0.70, 0.21 | | The Ragman's Loft (3 variants) | Flats | 0.18, 0.35 |
| Closing Time at the Anchor | Narrows | 0.24, 0.72 | | The Shell Game | Flats | 0.37, 0.52 |
| Chalk on the Water Tower | Flats | 0.08, 0.22 | | Rats in the Coal Cellar | Flats | 0.05, 0.54 |
| The Gray Homburg | Narrows | 0.42, 0.79 | | A Truck Off Pier Nine | Narrows | 0.32, 0.86 |
| A Clean Pair of Hands | Narrows | 0.10, 0.70 | | Two Drunks Swinging | Narrows | 0.26, 0.75 |
| Ninth Street Shakedown | Flats | 0.36, 0.47 | | The Paddy Wagon | Flats | 0.14, 0.25 |
| | | | | The Ragman's Cart | Narrows | 0.35, 0.78 |
| | | | | Coffee in the Jungle | Flats | 0.25, 0.45 |
| | | | | Dips on the Trolley | Flats | 0.31, 0.61 |

Acts 2 and 3 (districts; spots are placed by their writers the same way):
- **Act 2.** Lantern Row: Last Call at the Gilded Bell, Rosa Hears Things and The Sergeant's Game, The Hill Account, Glass Plates, Benny's Envelope, The Policy Writer, The Raid Wagon, The Bag Man. The Cut: Union Hall Thursday Night, Sluice Gate Nine, The Steward in the Footing, Section Four, Pour Night, The Tunnel Mouth, Coffee on the Picket Line. The Narrows: Crates Off the *Molly B.* and The Fish Trucks, The Deacon's Furnace (the Coyle Brothers plant), Rye Under the Bread, The Wake at the Anchor. The Flats: Rye on the Trolley.
- **Act 3.** Crown Hill: The Civic Improvement Ball, The Reading Room, Under Crown Hill, Ashworth's Mirrors, The Athenaeum Choir, Every Death in Harrow, The Shell Game (the Athenaeum steps), The Last Car Up the Hill. The Flats: The Man in the Rain and Tuesday's Tally, The Lamplighters' Round and The Kessler Lamp, Rats in the Coal Cellar, The Paddy Wagon, Coffee in the Jungle. Lantern Row: Stop Press. The Narrows: A Truck Off Pier Nine, Two Drunks Swinging, The Dead Cart.

Act 1's two Crown Hill cases are why the Hill shows one lit corner in Act 1: Augie goes into the Hill only by the servants' door until Act 3.

## 5. The buildings for the days off

Each day off opens its own scene. The rule's effect is unchanged (rule 110). Rest and Study are at home in every act (BRIEF 5.14, story v3 10.1), and Dot meets Augie at his desk to study. Only the Fence's place changes by act.

| Day off | Act 1 | Act 2 | Act 3 |
|---|---|---|---|
| **Rest** (heal 30%) | **The cot** in the office. | The cot. Doc comes up at six and sews what he can. | The cot, the blind down against the new lamp. |
| **Study** (upgrade 2) | **The desk lamp** in the office: his own notebooks. | The desk lamp: Dot brings the colliery's safety reports. | The desk lamp: Dot and the Trust's ledgers. |
| **The Fence** (the shop) | **Sorkin's front counter**, the Flats: a pawnshop, before the Bell is met. | **The Gilded Bell**, Rosa's bar, Lantern Row. | The Gilded Bell. |

Doc's morgue, the Public Library and the Athenaeum hold no day off: the map shows no day-off sign at them. Doc stays the morgue's keeper.

### 5.1 Rest and Study scenes (sketch `08-dayoff.svg`)

- **Rest.** The office zoomed to the cot, lamp dimmed, full screen in every act; the act's line (section 12.3), and the heal rising into the run bar as a heart and a number for 1.2 s (today's `Rest.tsx` beat). A click continues.
- **Study.** `duty/study` behind, the green lamp and the notebook, in every act; and today's Study panel on a paper sheet over it: the cards upgraded, the upgrades left as pips, DONE.

### 5.2 The shop (sketch `07-shop-pawnshop.svg`)

The Fence is a real place with a counter, the person behind it, and the wares laid out on it. The data is today's `FenceView`; only the room changes.

**Act 1: Sorkin's front counter.** Abe Sorkin (`person/sorkin`) behind a long glass counter, loupe in his eye; behind him shelves of pawned things (clocks, a cornet, a tray of wedding bands), the window's three brass balls. Laid out:
- **Six cards** on the glass, two rows of three, each with a paper pawn-ticket tag tied on with string: coin and price. The half-price card's tag has the old price struck in red pencil. A sold card leaves its tag, torn.
- **Three relics** under the glass on velvet, each with a tag.
- **The removal: PAWN IT.** A ticket pad on a spike at the counter's end with its price (75, +25 for each one bought, rule 127). Pawning a card: Sorkin writes it a ticket that will never be redeemed; the card goes into his window. Never the last Attack card (rule 126); that card is drawn dim with the reason as its tooltip.
- **LEAVE**: the shop bell over the door.
- Sorkin's line (section 11.5), on a slip at the upper left.

**Acts 2 and 3: the Gilded Bell.** Rosa Quill (`person/rosa`) behind the mahogany bar, a towel on her shoulder; the back bar's bottles; a chalk slate of tabs; the bronze bell sign through the window. Cards laid on the bar like a dealt hand, prices on coasters; relics among the bottles on the back bar with chalked prices; the removal is **WIPE THE SLATE**: Rosa wipes a tab off her slate and the card with it. LEAVE: the door.

What cannot be afforded is drawn dim, its price struck red, "need N more" the tooltip (as today).

## 6. The deck, the calendar and the case file

Kept as they are, given a place: the deck is the index cards on the desk and the run bar's deck button (the drawer, as today); the calendar is the wall calendar (enlarged on click) and the map's day strip; the case file is today's lead row, which stays the fastest way to follow (two clicks from the office) and the accessible one.

## 7. The card before each case (sketch `02-case-card.svg`)

Shown after FOLLOW (and as the intro's last frame for a cold open), replacing today's black intro band for every case. It frames the case: where, why, and what Augie is there to do.

- **Left:** the case's place, its `place.plate` as a framed picture (880 by 495).
- **Right:** a kicker (DAY 6 · THE NARROWS; HARROW, 1931 · DAY 1 on the run's first case; ON THE BEAT · DAY 7 when walked), the case's name in display type, and its **opening**: one or two sentences of why Augie is here, from the lead he followed (section 11), ≤30 words.
- **The steps in symbols**, as the fight's case track draws them in miniature: each step its symbol chips and count, a fist for a Defeat way, "or" as a slash between ways, beats in order with an arrow, steps taken together bracketed. No step names (they belong to the fight).
- **Pays:** coin and number, card, relic. An elite's name is ringed in red pencil. A boss shows its name under the case's.
- **Then** it holds 3.5 s (or a click; hover holds it) and the picture grows into the stage.

Words: kicker 3 or 4, name ≤6, opening ≤30.

## 8. First-time teaching

The first time a player meets each new thing, one short line appears, once per profile, never again (`ClientProfile.taught`). It is a pencil note in the margin with a pencil arrow to the thing, ≤8 words, gone after the player acts on that thing or after 6 s. The guided cellar (SPEC §11.1) still teaches the fight in full from the title, and while it runs these notes are off.

| Thing, first time | The line | Points at |
|---|---|---|
| The office | The map is the way out. | the wall map |
| The map | Each pin is a lead. One a day. | the first pin |
| A lead's last day | Last day. Tomorrow it goes cold. | its last pip |
| The red pencil | Red pencil: a hard case. Pays a relic. | the ring |
| A soured lead | Gone sour: harder, and no card. | the lemon |
| A red string | One case, two ways in. Follow one. | the string |
| A day off allowed | A day off: rest, study or shop. | the first lit building |
| A day off closed | Days off are earned: close a case first. | the CLOSED card |
| Walking the beat | No lead open: walk the beat. | the door |
| A step | Fill the lit step with these symbols. | the open step |
| Spending a card | Spend a card for its symbols instead. | the spend zone |
| A wave's tell | More are coming. Here, next turn. | the wave's mark |
| Passing by fighting | Beat them all and the case passes. | the fist |
| A pending choice | Choose where this card goes. | the choice |
| A rival's meter | If this fills first, it costs you. | the meter |
| An optional step | Optional. Fill it for a bonus. | the step |

A returning player sees none of these, no prologue panels, and the same tooltips as today. What a returning player still sees is the story: the case cards and the passages, which differ by the way each case closed, the flags the run set and the day's draws, so a second run reads differently. Settings: SHOW TIPS AGAIN clears `taught`.

## 9. Data: what each screen needs and where it comes from

### 9.1 Already there

- **Observation** (`core/src/observe.ts`): `BoardView` (`leads`, `offDutyLeft`, `offDutyNot`, `offDutyUsable`, `mustFollow`); `LeadView` (`title`, `text`, `hints`, `routes`, `lastDay`, `pays`, `goesCold`, `redPencil`, `soured`, `sameCase`, `pushedOutNext`); `FenceView`, `StudyView`, `RewardView`; `RunView` (`act`, `day`, `hp`, `gold`, `flags`, `deck`, `relics`).
- **Events** (`core/src/events.ts`): `day`, `leadArrived` (with `soured`), `leadGone` (with why), `encounterEnded` (with `way`: `cracked` or `passed`), `actStarted`. The client already reads a step's arrivals (`account.ts morning`) and the days done (`daysDone` from the journal).
- **Content:** each case's `place` (its picture), `opening` line, `people`, `followUps`; each lead's `kind`, `target`, `text`; `act1/hooks.ts`; `ActDef.card`; the manifest's busts and people.

### 9.2 New, all presentational

Kept **outside `game.content`** (a separate export of `content-noir`, `noirCity` and `noirStory`), so the content hash, every seed and trace, the simulations and saved games' `contentHash` are unchanged.

```ts
// content-noir/src/city/types.ts
type DistrictId = "flats" | "narrows" | "lantern_row" | "cut" | "crown_hill";
type Pt = readonly [number, number];                 // normalized to the map picture
type Poly = readonly Pt[];
type BuildingId = "office" | "pawnshop" | "morgue" | "gilded_bell" | "library" | "athenaeum";
type City = {
  readonly map: ArtKey;                                // "map/harrow"
  readonly districts: Readonly<Record<DistrictId, { name: string; owner: string | null; tag: string; poly: Poly; plate: ArtKey }>>;
  readonly buildings: Readonly<Record<BuildingId, { name: string; poly: Poly; scene: ArtKey }>>;
  readonly acts: Readonly<Record<ActNo, {
    open: readonly DistrictId[]; partial: readonly { district: DistrictId; poly: Poly }[];
    hazed: Readonly<Partial<Record<DistrictId, string>>>;          // the teaser line
    lights: ArtKey; rain: { districts: readonly DistrictId[]; whileLead: readonly LeadId[] }; fog: readonly DistrictId[];
    rest: BuildingId | "cot"; study: BuildingId | "desk"; fence: BuildingId;
    office: { window: ArtKey; props: readonly ArtKey[] };
  }>>;
  readonly where: Readonly<Record<CaseId, { district: DistrictId; spot: Pt }>>;   // every case (lint)
  readonly contact: Readonly<Partial<Record<LeadId, ArtKey>>>;                      // the pin's and station's person
  readonly office: Readonly<Record<OfficeThing, Poly>>;
};
```

The values are `hotspots.json` (generated by `sketches/gen.py`); after painting, the builder re-measures the polygons on the finished pictures as the manifest's ways were measured. The story's types are in section 11.3.

- **A pin's place:** `LeadView.lead` → `LeadDef.target` → its case (both cases of a split) → `where`. Its picture: `contact[lead]`, else a crop of the case's plate.
- **Which buildings and which scene:** `city.acts[act]` and the observation's legal off-duty actions (today's tiles' logic, moved onto the buildings).
- **The day's passages:** `tell(...)` (section 11.4, in `content-noir/src/story/tell.ts`, the data beside it in `story/act1.ts` and later acts), fed by the step's events (what closed and how, what arrived and why) and the run's flags. Why a lead arrived comes from its `LeadDef.kind` (`followUp`, `midpoint`, `elite`, `pool`, `street`) and `leadArrived.soured`.
- **Client state:** `ClientProfile` gains `introSeen: boolean` and `taught: string[]`; each `JournalEntry` that turned the day gains `told: Passage[]`, so the notebook (the Log) replays every passage and a resumed run reopens on its last one.
- **Lints** (content-noir tests): every case has a `where` and a case story; every pool and street lead a `what`, every midpoint and elite an `arrives`; every follow-up told by a case that lists it; the word limits of section 12.1; every circle a what names known by some speaker or channel; every channel a joint in every act it is used; every pin inside its district (`gen.py` asserts it for Act 1).

### 9.3 The text game and the simulated players

Nothing changes in the rules, the observation, the state, any roll or any hash. The text game (`players` session) prints the day's passages once, in full mode, after the step that turned the day and before the board, and `story` reprints the last; brief mode prints none. The board's text stays as it is, so the case file and the text game list the same leads. The simulated players never call `tell` and see no difference.

## 10. The art

Style B, "pulp": authentic pulp-cover gouache, made less busy, not mostly orange and black, rain only where it rains. Every new picture below has its key and one painter's sentence.

### 10.1 New pictures

| Key | Size | Painter's sentence |
|---|---|---|
| `map/harrow` | 3200 × 2000 | A 1931 pictorial city map of Harrow in pulp-cover gouache, a bird's-eye view from over the lake at dusk: open water along the bottom eighth, Pier Nine and its cranes running into it at lower left, the brick Flats with laundry lines and coal smoke under the riveted iron Kessler Viaduct arching over fanned rail yards on the left, Lantern Row's marquees and bronze bell sign down the middle, the raw timber-shored trench of the Crown Line cutting diagonally up to a tunnel mouth under Crown Hill, and Crown Hill at upper right with white mansions behind iron fences, a switchback road of unlit gas lamps, City Hall's clock tower as the highest point and the domed Athenaeum with its open-mouthed grotesques; each district in its own colour family (the Flats dried-blood brick and coal blue, the Narrows bottle green and fog gray, Lantern Row crimson and brass, the Cut ochre and indigo, the Hill lilac and pale green), no lettering, no figure taller than a thumbnail, flat simple masses so pins read over them, laid out as `sketches/04-map-act3.svg` places them, the top sixteenth plain sky. |
| `map/lights.1`, `.2`, `.3` | 3200 × 2000, transparent | Only the lights of the same map, each act's (section 3.2): Act 1 the Flats' windows, the jungle's fire and the Ashworth house's windows; Act 2 Lantern Row's neon, the Cut's work lamps strung on wires and the tunnel mouth's glow; Act 3 forty-one gas lamps lit up the Hill road, City Hall's clock face, the Athenaeum's windows, and one lone lamp at the Kessler yards. |
| `office/base` | 2880 × 1800 | Augie Sloane's one-room office above a Cable Street shoe repair, 1931, seen from behind his desk chair: a frosted-glass door at left lettered A. SLOANE · INQUIRIES in reverse with a coat rack, a large city map of Harrow pinned on the back wall, a bank's wall calendar beside it, a tall window at right over a made-up army cot, and in the foreground a scarred desk with a green-shaded lamp and a stack of books, a rubber-banded stack of index cards, a blotter, a notebook, a manila case file and a black candlestick telephone; green-shaded lamplight and window light only, worn wallpaper in muted green, browns kept warm but not orange, each thing where `sketches/03-office.svg` puts it, the window glass left empty for the window pictures. |
| `office/window.1`, `.2`, `.3` | fits the window hotspot | The view through the office window: Act 1 dusk over the Flats' roofs and chimneys with the shoe repair's iron boot sign hanging outside, dry; Act 2 night, rain streaking the glass, a black sedan across the wet street with its parking lights on; Act 3 night, dry, a lit gas lamp on an iron post right outside where none stood before. |
| `office/prop/note`, `/tag`, `/paper`, `/chalk` | small, transparent | A folded pencil note half under a door; a manila toe tag on a string; a folded *Harrow Ledger*; a yellow hobo-chalk mark (a circle with a cross) on a door frame. |
| `office/glass/ida`, `/tuesday`, `/cobbler`, `/kowalczyk` | door glass, transparent | A figure's silhouette blurred behind frosted glass: Ida Pruitt in a cardigan; Old Tuesday in a greatcoat with an eyepatch; Feld the cobbler in a leather apron; Mrs. Kowalczyk in a church hat. |
| `panel/intro/city` | 1672 × 941 | Harrow from the lake at dusk, the Viaduct black against a green sky, Mayor Hale's face on a billboard over the rail yards, boxcars with men sitting in the open doors. |
| `panel/intro/four_dollars` | 1672 × 941 | Close on a scarred desk under a green lamp: a laundress's cracked red hands untying a knotted handkerchief, four worn dollar bills inside. |
| `panel/intro/dot` | 1672 × 941 | A studio photograph held up to window light: a small young woman with self-cut red hair in a boy's tweed coat, chin up, unsmiling. |
| `panel/intro/stairs` | 1672 × 941 | A tall stooped man in a too-big tan overcoat and a crushed brown fedora going down a narrow stair to a rainless street, the shoe repair's boot sign over the door, a blood-red tie. |
| `shop/pawnshop` | 1672 × 941 | Abe Sorkin's pawnshop from the customer's side: a long glass counter across the bottom third painted empty and clean, velvet visible under its glass, shelves of pawned clocks, a cornet and a tray of wedding bands behind, a ticket spike at the counter's right end, three brass balls in the window, gaslight and dust; Sorkin himself drawn separately. |
| `shop/gilded_bell` | 1672 × 941 | The Gilded Bell's bar from the stool side: a long mahogany bar top across the bottom third painted empty, back-bar bottles and a chalk slate of tabs, the bronze bell sign through the front window, wet neon light in crimson and brass. |
| `dayoff/library` | 1672 × 941 | The Harrow Public Library's basement stacks: municipal ledgers on steel shelves, a reading table under a green lamp, three returned books in a strap on a radiator, one high window at street level. |
| `person/doc`, `person/ida`, `person/vendor` | as `person/*` | Full figures for district stations: Doc Hennessy, round, rubber apron, flask; Ida Pruitt, 46 looking sixty, blue housedress and a man's cardigan, the knotted handkerchief; the Ninth Street vendor, a one-legged veteran on a crutch with a bundle of papers. |
| `bust/vendor` | as `bust/*` | The newsstand man on Ninth: weathered, cap, a Great War ribbon on his coat. |

### 10.2 Reused

The five `bg/district/*` plates are the district views (their floor bands hold the stations; Act 1's Crown Hill view is the plate's iron gate). Every `bg/case/*` plate is its case's card picture, its close scene and its vignette. `duty/study` is Study and the office painting zoomed to the cot is Rest, in every act; `dayoff/library` is drawn by no screen (story v3 10.1 freed it); `person/sorkin` and `person/rosa` stand in the shops; the busts are the close scenes' speakers; `bg/act/*` and the ending's panels are unchanged.

### 10.3 Hotspots

`hotspots.json` holds, as the manifest writes ways (normalized polygons): `map/harrow.districts`, `.partial` (Act 1's Hill gate), `.buildings`, `.landmarks` (for the painter), `.safe` (bands to keep clear), `office/base.hotspots`, `where/act1` and the district stations' slots. The painter paints to them; the builder re-measures them on the finished art.

## 11. The story between cases

### 11.1 The model

- Each case has a **how**: its closing scene. Two to four sentences: who opens up now and why, and what Augie takes away, in that case's voice. A case cracked and a case passed by fighting (`encounterEnded.way`) may differ. A case with a follow-up tells it inside its how.
- Each lead has a **what**: what it is and where, one or two sentences, written to follow any how.
- Each how that can pass a what on has **hands**: its joint, one short sentence ("Doc poured two and told me one more thing."). A how without hands tells its follow-up, or nothing more.
- Each what names its **circles** (who in Harrow would know it: the house, the docks, the jungle ...) and one **channel**: how it reaches the office when the last speaker would not know it. A channel's object is in the office and its **joint** is one line ("A note under the door, in pencil:").
- The midpoint and the elites arrive by their own fixed **arrives** passage; a soured elite by its **soured** line.
- Each case has an **opening** for its card: why Augie is here, from the lead he followed (a case two leads reach may open two ways).
- Each day off has a **line** and, where its host would hear things, hands and circles too (Rosa's tip at the Fence).
- A day may bring one **day's passage** (R8): a few sentences on a channel, said once, on its day, in its channel's place in the office. It carries its own lead-in, so its channel prints no joint before it. It is never on day 1, whose one leadless office passage is the act's call.

Voice: **Augie telling it to Lieutenant Strand** (story §12: every run is Augie's statement in Room 9). First person, past tense, short declaratives, similes from work, weather and money. Whats are past tense too, and never say how they were heard (the joint does).

### 11.2 The rules that keep it coherent

1. The day's what is told by the last thing the player did: the case just closed, or yesterday's day off. Rule 115 brings the day's new lead as the day starts, so the close scene shown after the reward already knows it.
2. A how hands on at most one what, and only when the how has hands, the case told no follow-up, and the speaker knows one of the what's circles. Every other arrival reaches the office by its channel, in arrival order, at most three on a day (day 2 with an elite is the only three).
3. A follow-up is told by the how of the case that names it, never by a channel; that case has no hands.
4. A cracked how may state the result of any step the case needs; a passed how states none (passing does not fill them); an optional step's result is told only by an `add` keyed on its flag.
5. Flags choose variants, read after the case's `onClose`: `swap` replaces a how; `add` appends one sentence.
6. A what starts with a place or a person, carries its own facts, never says "you", never names how it was heard, and never contradicts what the run has shown. When a case a run may already have played changes a lead's facts, the lead's what carries a `swap` or `add` on that case's flag.
7. A how never announces a lead; only its what does. The recurring cast (story §7) may be named anywhere; other people only once the run has met them.
8. The dead and the gone do not speak again (Fenn after the loft).
9. No process: no days, turns, rules, symbols or numbers of the game in story text. Names as story §7 and §8 spell them.
10. Word limits (section 12.1). A how stands whole without a what, since days 11 and 12 bring none.

### 11.3 The data shape

```ts
// content-noir/src/story/types.ts
type Circle = "flats" | "laundry" | "street" | "jungle" | "rail" | "docks" | "river" | "morgue" | "pawn"
            | "house" | "precinct" | "press" | "hill" | "lantern" | "cut";
type ChannelId = "door" | "phone" | "paper" | "chalk" | "tag" | "ida" | "window" | "cobbler" | "rosa";
type Words = readonly string[];                          // sentences, joined with one space
type When<T> = { readonly when: readonly Condition[]; readonly then: T };   // core's Condition: flags

type CaseStory = {
  readonly case: CaseId;
  readonly opening: Words;                              // the card; ≤30 words
  readonly openingBy?: Partial<Record<LeadId, Words>>;  // when two leads reach the case
  readonly speaker: ArtKey | "augie";                   // a bust key
  readonly cracked: Words;                              // ≤45 words
  readonly passed?: Words;                              // when passing differs; ≤45
  readonly swap?: readonly When<{ cracked: Words; passed?: Words }>[];
  readonly add?: readonly When<string>[];               // one sentence, ≤15 words
  readonly hands?: string;                              // ≤10 words; absent: tells its follow-ups or nothing
  readonly knows: readonly Circle[];
};
type LeadStory = {
  readonly lead: LeadId;
  readonly what?: Words;                                // pool and street leads; ≤25 words
  readonly circles?: readonly Circle[];
  readonly channel: ChannelId;
  readonly arrives?: Words;                             // midpoint and elites: their own passage; ≤45
  readonly soured?: Words;                              // an elite gone sour; ≤20
  readonly add?: readonly When<string>[];
};
type Channel = { readonly id: ChannelId; readonly object: OfficeThing | "door-glass"; readonly glass?: ArtKey;
                 readonly joint: Readonly<Partial<Record<ActNo, string>>>; };   // ≤10 words
type DayOffStory = { readonly act: ActNo; readonly kind: "rest" | "study" | "fence"; readonly line: Words;
                     readonly lineWhen?: readonly When<Words>[]; readonly hands?: string; readonly knows: readonly Circle[] };
type DayPassage = { readonly channel: ChannelId; readonly words: Words };            // R8: ≤45 words, its own lead-in
type ActStory = { readonly act: ActNo; readonly caption: string; readonly call?: { channel: ChannelId; words: Words };
                  readonly beat: Words; readonly hazed: Readonly<Partial<Record<DistrictId, string>>>;
                  readonly days?: Readonly<Partial<Record<number, DayPassage>>> };   // never day 1
type Story = { cases: readonly CaseStory[]; leads: readonly LeadStory[]; channels: readonly Channel[];
               daysOff: readonly DayOffStory[]; acts: readonly ActStory[]; intro: readonly { panel: ArtKey; line: string }[] };
```

### 11.4 Joining a how and a what

```ts
type Did = { kind: "case"; case: CaseId; way: "cracked" | "passed" } | { kind: "dayOff"; off: "rest" | "study" | "fence" }
         | { kind: "beat" } | { kind: "actStart" };
type Arrival = { lead: LeadId; why: "followUp" | "drawn" | "street" | "midpoint" | "elite"; soured: boolean };
type Passage = { where: "scene" | "office"; speaker: ArtKey | "augie" | ChannelId; lines: string[]; leads: LeadId[] };
function tell(story: Story, did: Did | null, arrivals: readonly Arrival[], flags: readonly FlagId[], act: ActNo, day: number):
  { scene: Passage | null; office: Passage[] };
```

1. **Scene.** The case's how (`passed` when the way was passed and one is written, else `cracked`), then the first `swap` whose flags hold, then every `add` whose flags hold; its `leads` are the follow-ups among the arrivals. For a day off, its line. A null `did` (a day no case or day off told) has no scene.
2. **Hand-on.** If the scene has hands, the first `drawn` or `street` arrival whose circles meet the scene's `knows` is appended: the hands sentence, then the what (with its adds). It becomes the scene's last lines, under a thin rule, its pin dropping beside it.
3. **Office.** The act's call when the act starts; then on its day the day's passage (R8), `{ where: "office", speaker: <its channel>, lines: <its words>, leads: [] }`, with no joint before it; then every other arrival, in arrival order: a midpoint or elite by its `arrives` (a soured elite by `soured`), each through its channel's object; a drawn or street lead by its channel's joint followed by its what.
4. **Nothing arrives** (days 11 and 12): the scene alone, with the day's passage if the day has one.
5. A pure function: no rolls, no state; the same inputs always give the same words. The day's passage is said once because one step turns the day: `toldOf` tells it on that step, and `toldFromState` on a save of that day.

The days' passages (story v3 10.2; Act 2's days 5 and 10 come with C6 and C4):

| Act, day | Channel | Passage |
|---|---|---|
| 1, day 9 | `chalk` | Chalk on my door at dawn, in Tuesday's hand: a cage. By noon the whole Flats said it. The Ragman had her. |
| 2, day 7 | `phone` | The telephone. A voice that gave no name: 'The Hill remembers its witnesses, Mr. Sloane.' |
| 3, day 9 | `cobbler` | Feld the cobbler, up the stairs with a message: a League lamp burned on my landing. Nobody had carried it up. |

**Two days of Act 1, joined:**

> *Day 6.* The player cracks Chalk on the Water Tower; its follow-up (The Gray Homburg) joins and day 7's draw is Ninth Street Shakedown (A1-6).
>
> Close scene, the brakeman's bust: "By matchlight the mark was a door with a man in it. The brakeman sobered up enough to say the rest: a Packard at two in the morning, a gray homburg chalking the tower. City plate. It slept behind a Pier Nine warehouse." The Gray Homburg's pin drops. The how has no hands (it told a follow-up), so Ninth Street goes to the office:
>
> The office, a note sliding under the door: "A note under the door, in pencil: Two hoods leaned on the newsstand on Ninth every Friday, for money the vendor never owed. It was Friday."

> *Day 8.* The player cracks Smoke Over Tar Street and day 9 draws A Wedding Band (A1-8B, circles pawn and laundry). Lottie knows the Flats and the laundry, so she tells it:
>
> "Lottie came out the window coughing and wouldn't let go of the sill. Dot had been scared of a gentleman, she said. Not the Ragman. A gentleman. Wrapped in my coat, she told me one more thing. Ida had pawned her wedding band at Sorkin's to make my four dollars. Sorkin keeps a copy of every ticket he writes."

That is the owner's "you saved the maid from the rats and now the dame opens her lips", with the what that leads to the next options.

### 11.5 Act 1, the full set

The model for Acts 2 and 3. Each line is the exact text. A `—` hands means the how passes nothing on.

#### The office's channels (Act 1)

| Channel | Object | Joint | Circles it serves |
|---|---|---|---|
| door | the letter slot | "A note under the door, in pencil:" | street, flats, pawn |
| phone | the telephone | "The telephone. A voice that gave no name:" | house, hill, precinct, docks |
| paper | the letter slot (the paper on the stairs) | "The evening *Ledger*, thrown up the stairs:" | press, street |
| chalk | the door frame, Tuesday's glass | "Tuesday's chalk on my door frame, and a road kid:" | jungle, rail |
| tag | the letter slot | "A toe tag through the slot, in Doc's hand:" | morgue, river, docks |
| ida | the door's glass | "Ida Pruitt on the landing, smelling of lye:" | laundry, flats |
| window | the window | "Through the window, from Tar Street:" | flats |
| cobbler | the door's glass | "Feld the cobbler, up the stairs with a message:" | docks, street |

#### The cold opens

**Somebody's Been in Her Room** · speaker `bust/landlady` · knows flats, laundry, street
- opening: "Ida gave me the key to Dot's room. The landlady said two cousins had gone up an hour before me. Dot has no cousins."
- cracked: "The cousins were the Ragman's, and they left by the window with nothing. Under the floorboard Dot had kept a train schedule, one line underlined. The landlady watched me read it. 'She paid on time,' she said. 'Mostly.'"
- passed: "The cousins left by the window, one of them limping. The landlady swept up the glass and talked while she swept. Dot paid on time, mostly, and kept odd hours."
- hands: "She had one more thing, for free."

**Night Court** · speaker `bust/june` · knows street, precinct, flats
- opening: "June Lacey saw Dot run, and the Fourth was holding her for vagrancy. I reached night court before the Ragman's lawyer. Just."
- cracked: "June told it twice, the same both times. Dot ran from a gentleman in a good coat, not from the Ragman's boys. She ran toward the Viaduct."
- passed: "The lawyer's men went out the side door and June went out the front. On the steps she told it fast: a gentleman in a good coat, and Dot running for the Viaduct."
- hands: "June knew one more thing."

**Fulton Street at Dawn** · speaker augie · knows street, pawn, flats
- opening: "Dot ran with a crew of dips off Fulton Street. They split the night's take on a stoop at dawn. One of them had something of hers."
- cracked: "The kid with her scarf talked to keep his teeth. Dot had lifted a little black book off a gentleman slumming on Fulton. Since then every fence in Harrow wanted it."
- passed: "The crew ran and left the kid with her scarf in the gutter. He talked to keep his teeth: a little black book, off a gentleman slumming on Fulton."
- hands: "He had one more thing to trade."

#### The midpoint

**The Jungle Under the Viaduct** (lead A1 midpoint) · channel chalk · speaker `bust/tuesday` · knows jungle, rail
- arrives: "Old Tuesday climbed my stairs, which he never does. A red-haired girl had slept four nights in the jungle under the Viaduct. The jungle wouldn't want me. He'd come anyway."
- opening: "Tuesday's fire under the Viaduct. Every man at it could tell a cop by his shoes."
- cracked: "Dot's bedroll held a cigarette tin of lockpicks and a train ticket west, never used. Tuesday walked me out past the bulls. 'She drew a mark on my pillar,' he said. 'One I never taught her.'"
- passed: "The bulls carried their own out. Tuesday found her bedroll himself: lockpicks in a cigarette tin, a train ticket west, never used. He didn't thank me. He poured me coffee."
- add (tuesday_taught): "Then he taught me the rest of the marks."
- hands: "Tuesday spat in the fire and had one more."

#### The pool leads and their cases

**Down in the Wine Cellar** · speaker `bust/bridget` · knows house · tells its follow-up, Her Employer's Letter
- what (A1-1, circles house, channel phone): "The Ashworths' maid went down for the Alderman's wine an hour ago and hadn't come up. Cook said the rats were bad."
- what (A1-1B, circles house, channel phone): "Mrs. Daly, who cooks for the Ashworths, could hear the maid down in the cellar, and the rats. She wasn't going down after either."
- opening (A1-1): "Cook let me in the kitchen door. The maid had been down an hour, and the cellar door sticks."
- opening (A1-1B): "Mrs. Daly pointed at the cellar door with a ladle and went back to her stove."
- cracked: "Bridget held my sleeve all the way up. She owed Fritz Haller eleven dollars, and Haller didn't want money now. He wanted a letter out of the Alderman's study. The butler had orders to burn it tonight."
- passed: "I carried Bridget up past the dead rats. No bottle, and Cook docked her for it. On the stairs she told me the rest: Fritz Haller, eleven dollars, and a letter the butler would burn tonight."
- hands: —

**Her Employer's Letter, route one: Closing Time at the Anchor** · speaker `bust/haller` · knows docks, street
- opening: "Haller drank at the Anchor on Pier Nine until they closed it around him. Bridget's eleven dollars was my excuse."
- cracked: "Haller had the letter already, folded small in his hatband. He couldn't read it. I could. Ashworth's hand, about silver going up the Hill every Friday."
- passed: "His friends went home early, carried. Haller gave up the letter from his hatband before I asked twice. Ashworth's hand, about silver going up the Hill."
- hands: "Haller sold me one more thing for a beer."

**Her Employer's Letter, route two: The Ashworth Study** · speaker `bust/housekeeper` · knows house, hill
- opening: "The Alderman dined at the Athenaeum on Thursdays. His housekeeper let me in by the area door and didn't watch."
- cracked: "The letter was in the cabinet, in Ashworth's own hand, about silver going up the Hill. The housekeeper let me out the way I came. 'You were never here,' she said again."
- passed: "The footman and the driver left by the kitchen. The butler stood at his fire with nothing to burn. The letter was in the cabinet: Ashworth's hand, silver going up the Hill."
- swap (letter_burned, both ways): "The butler got the letter into the fire first. I read the ash. The paper was Ashworth's, and so was the hand. The housekeeper let me out. 'You were never here.'"
- add (cufflink): "I kept a cufflink off his desk: a little brass lamp."
- hands: "At the area door she said one more thing."

**Chalk on the Water Tower** · speaker `bust/brakeman` · knows rail, docks · tells its follow-up, The Gray Homburg
- what (A1-3, circles jungle and rail, channel chalk): "Somebody was chalking marks on the Kessler yards' water tower. Not hobo marks. Two men who slept under it were gone, boots left behind."
- what (A1-3B, circles rail and docks, channel cobbler): "The night brakeman at the Kessler yards was drinking to a pair of empty boots under the water tower. He'd seen something."
- opening (A1-3): "Tuesday wouldn't come within a block of the tower. I found the brakeman instead, and bought him another."
- opening (A1-3B): "I paid the brakeman's tab at the Anchor. He walked me as far as the yard fence."
- cracked: "By matchlight the mark was a door with a man in it. The brakeman sobered up enough to say the rest: a Packard at two in the morning, a gray homburg chalking the tower. City plate. It slept behind a Pier Nine warehouse."
- passed: "The bulls went back to their office with their lanterns broken. At the fence the brakeman said the rest: a Packard at two in the morning, a gray homburg chalking. City plate. It slept on Pier Nine."
- add (mark_copied): "The mark went into my notebook."
- hands: —

**The Gray Homburg** (follow-up) · speaker augie · knows docks, river · tells its follow-up, A Clean Pair of Hands
- opening: "The Packard slept behind a Pier Nine warehouse. New padlock, old door. I brought a hatpin."
- cracked: "The crates held silver: plate, hand mirrors, a candlestick with the parish filed off. The bill of lading said C.I.L., by hand. Under the pier, the harbor police were hauling out a man with no shoes and chalk in his palms."
- passed: "The Packard's driver went off the pier and came up somewhere else. Under the pier, the harbor police were hauling out a man with no shoes and chalk in his palms."
- hands: —

**A Clean Pair of Hands** (follow-up) · speaker `bust/doc` · knows morgue, river, docks
- opening: "Doc left the coal door open and his back turned. The floater had a number. I meant to get him a name."
- cracked: "The coat lining held a harmonica reed and nothing else. Doc knew the reed. Whistling Joe Mercer, who played for nickels under the Viaduct. Doc wrote the name on the tag and drank to it."
- passed: "The pickers left without the coat. Doc held up a harmonica reed from the lining and knew it: Whistling Joe Mercer. He wrote the name on the tag and drank to it."
- hands: "Doc poured two and told me one more thing."

**Ninth Street Shakedown** · speaker `bust/vendor` · knows street, press
- what (A1-6, circles street, channel door): "Two hoods leaned on the newsstand on Ninth every Friday, for money the vendor never owed. It was Friday."
- what (A1-6B, circles street and press, channel paper): "The newsstand man on Ninth left a leg at the Marne. Two hoods took his week out of a cigar box every Friday."
- opening (A1-6): "Friday on Ninth. The vendor saw me coming and put his cigar box under the counter."
- opening (A1-6B): "I bought a paper I didn't want and stood where the hoods would have to walk around me."
- cracked: "The vendor got his week back and counted it twice. He didn't want me next Friday. He wanted to watch them go, and he had."
- passed: "The hoods left Ninth holding their arms, and the collector held his. The vendor counted his week twice and gave me a paper for nothing."
- hands: "He folded the paper with a page turned down."

**Smoke Over Tar Street** · speaker `bust/lottie` · knows flats, laundry (no passed: nobody to fight)
- what (A1-7, circles flats and laundry, channel ida): "Smoke over Tar Street. Number 112, where Lottie Brandt boards, Dot's last friend. The fire company was out front, haggling."
- what (A1-7B, circles flats, channel window): "The fire box on Tar Street had rung ten minutes and no engine came. Lottie Brandt was in the third-floor back."
- opening (A1-7): "Smoke out of every window of 112. The stairs had gone first. Lottie was still up there."
- opening (A1-7B): "The fire box was still ringing. No engine. Lottie was in the third-floor back."
- cracked: "Lottie came out the window coughing and wouldn't let go of the sill. Dot had been scared of a gentleman, she said. Not the Ragman. A gentleman."
- hands: "Wrapped in my coat, she told me one more thing."

**Sorkin Writes Everything Down** · speaker `bust/sorkin` · knows pawn, street
- what (A1-8, circles pawn and street, channel door): "Abe Sorkin had written a pawn ticket for every deal since 1903. The Ragman's people sold through him. Somebody had been in his back room."
- what (A1-8B, circles pawn and laundry, channel cobbler): "Ida had pawned her wedding band at Sorkin's to make my four dollars. Sorkin keeps a copy of every ticket he writes."
- opening (A1-8): "Sorkin's back room was behind a curtain. He saw me coming in the glass of his counter."
- opening (A1-8B): "I put Ida's pawn ticket on Sorkin's counter. He looked at it like it owed him money."
- cracked: "Twenty-eight years of tickets, and Sorkin had never heard of anybody. The silver buyer was a charity. 'Melts it down for soup kitchens,' he said. One ticket put the Ragman's vault under his loft."
- passed: "The back room was kindling, and Sorkin was under his desk. His tickets put the Ragman's vault under the loft. The noise carried uptown. The Ragman would know I was coming."
- add (ragman_warned, cracked): "His runner was out the back before I turned a page."
- hands: "Sorkin had heard of one thing, for a dollar."

#### The elites

**Big Sal's Back Office** (A1-9) · channel door · speaker augie · knows street, flats
- arrives: "A card in my door: SEE SAL. Everybody on Tar Street owed Big Sal. He kept the Ragman's books himself, behind two of his boys."
- add (word_out): "Sal had heard a precinct man was asking."
- soured: "Sal heard I was coming and doubled the boys at his door."
- opening: "Sal sees anybody who owes him. I told his boys at the door I owed him plenty."
- cracked: "Sal's ledger had every name on Tar Street. Ida Pruitt's was in it, nine dollars behind. I tore her page out, and Sal watched me do it."
- passed: "Sal went down like a wardrobe, and his boys carried him out the back. His ledger stayed on the desk. I tore out Ida Pruitt's page."
- hands: "One of Sal's boys had something to sell."

**Twelve Dollars and a Watch** (A1-10) · channel paper · speaker augie · knows street, jungle, press
- arrives: "The *Ledger*'s night clerk got his head opened under the Viaduct for twelve dollars and his notes. A man in a peacoat laughed the whole time."
- add (joe_named): "The notes were about men like Joe Mercer."
- soured: "The Peacoat signed on a coal boat, jumped ship, and came back. He'd heard."
- opening: "Payday under the Viaduct, a crowd to hide in. The Peacoat sat on the steps, laughing."
- cracked: "The Peacoat stopped laughing long enough. A gentleman in a gray homburg had paid him for the clerk's notes, a story about men who go missing from the jungle. I took the notes back to the *Ledger*."
- passed: "His shipmates carried the Peacoat down to the boat, still laughing. Under the steps I found the clerk's notes: men who go missing from the jungle. I took them back to the *Ledger*."
- hands: "The clerk, bandaged, gave me a tip for them."

**The School on Cable Street** (A1-11, Hard) · channel door (`office/glass/kowalczyk`) · speaker `bust/stanley` · knows street, docks
- arrives: "Mrs. Kowalczyk on my landing in her church hat. Her Stanley, nineteen, a bantamweight, hadn't been home in nine days. She'd seen him at the fish market holding a man's wallet."
- soured: "The Professor moved his school one cellar over and doubled the lookouts."
- opening: "I trailed the class back from the fish market to Cable Street. Stanley was keeping the door."
- cracked: "Stanley walked out of the school with his hands in his own pockets. I rode the trolley home with him. He didn't say a word until his mother's stop."
- passed: "The Professor's class let out through the windows. Stanley came with me because his jaw said so. His mother cried at both of us."
- hands: "At the door Stanley found his voice."

#### The street

**The Shell Game** · speaker augie · knows street
- what (circles street, channel door): "A shell game on Cable and Ninth drew a crowd that never won. The shell man's friend carried a pipe."
- opening: "Cable and Ninth. I watched three rounds of the shells before I watched the hands."
- cracked: "The crowd got its money back and didn't thank me. The shell man kept his hands. I kept the pea."
- hands: "A man in the crowd owed me now."

**Rats in the Coal Cellar** · speaker `bust/super` · knows flats, street
- what (circles flats, channel window): "The super at 40 Tar Street couldn't light the furnace for the rats. The tenants were burning their chairs."
- opening: "The super held the lantern at the top of the stairs and not one step lower."
- cracked: "The furnace caught on the second match. The super paid me the dollar and looked like he wanted it back."
- hands: "He leaned on his shovel and talked."

**A Truck Off Pier Nine** · speaker augie · knows docks, river
- what (circles docks and river, channel phone): "A bakery truck went off Pier Nine before dawn with the driver in the cab. The harbor police were coming after lunch."
- opening: "The cab was going down nose first. The harbor police were still at lunch."
- cracked: "The driver came up blue and swearing about his bread. I sat on the pier with him until his teeth stopped."
- hands: "When his teeth stopped, he talked."

**Two Drunks Swinging** · speaker augie · knows docks
- what (circles docks, channel cobbler): "Two stevedores were swinging at each other outside the Anchor, over a woman neither had met. The crowd was betting."
- opening: "Outside the Anchor the crowd made a ring and laid money on it."
- cracked: "Both stevedores woke up friends. Neither had met Rosie. They bought me a beer to prove it."
- hands: "Over the beer, one of them talked."

**The Paddy Wagon** · speaker `bust/drifter` · knows rail, precinct
- what (circles rail and precinct, channel chalk): "A yard bull had a drifter against a boxcar at the Kessler yards. The drifter said he knew me from the Fourth."
- opening: "The drifter saw me from the boxcar and called me by my old rank."
- cracked: "The wagon went back empty. The drifter had never been at the Fourth; he'd read my name in the paper, at the trial. He thanked me anyway."
- hands: "He had one thing worth a dime."

**The Ragman's Cart** · speaker augie · knows docks, morgue
- what (circles docks and morgue, channel tag): "A picker lifted a dead man's burial coat off a bench on Pier Nine. His widow wanted it back."
- opening: "Two streets from the widow, a cart piled with other men's coats."
- cracked: "The widow got the good coat back, still warm from the picker. She'd bury him in it Thursday."
- hands: "She pressed a nickel and a rumor on me."

**Coffee in the Jungle** · speaker `bust/tuesday` · knows jungle, rail
- what (circles jungle, channel chalk): "A new man in the jungle wouldn't share his fire or his name, and the coffee had gone short."
- opening: "Tuesday pointed with his chin at a man alone by his own fire."
- cracked: "The new man shared his fire after that, and his name, which was Carl. The coffee came back. Tuesday said nothing, which is his thanks."
- hands: "Tuesday spat in the fire and had one more."

**Dips on the Trolley** · speaker `bust/motorman` · knows street, docks
- what (circles street, channel cobbler): "Two dips worked the Cable Street trolley at the shift change. The motorman got a quarter not to look."
- opening: "I rode the Cable Street car to the end of the line, standing."
- cracked: "The dips got off at the car barn, and so did I. The motorman looked back for the first time in a year."
- hands: "At the barn, the motorman had a word."

A street case's how is the same cracked or passed: these are small mercies, and the street does not care how they were done.

#### Walking the beat

- beat: "Nothing on the desk and nobody on the stairs. I walked the beat."

#### The boss

**The Ragman's Loft** · speaker augie · the act's last how; nothing follows but the act card
- opening (The Roofs): "Somebody had warned the Ragman. He was waiting on the roofs over his loft, in the rain."
- opening (Sorkin's Vault): "Sorkin's tickets put the Ragman's vault under his loft. I went in under it."
- opening (The Ledger Cage): "Every debt in the Flats was written down in the Ragman's loft. I went up to read mine."
- cracked: "Fenn died laughing in his rags. 'Hill stakes me,' he said. 'Her paper went back up.' Dot came out on her own feet. I gave her back her tin. She didn't take my hand. I took the book off his wrist." (story v3 C1's close)
- hands: —

Then the boss's rewards, Act 1's closing cutscene, the heal between acts and Act 2's card, which carries no line (rule 186).

#### The days off (Act 1)

- **Rest, the cot** · knows none: "I slept on the cot under the map, with my shoes on."
- **Study, the desk** · knows none: "A pot of coffee, the notebook, and the lamp until two."
- **The Fence, Sorkin's counter** · knows pawn, street · hands "Wrapping the parcel, Sorkin mentioned something."
  - line: "Front counter's for buying, Mr. Sloane. I never heard of anybody."
  - line (sorkin_tickets): "Front counter only, Mr. Sloane. The back room's closed for repairs."

### 11.6 For the writers of Acts 2 and 3

- **Write in this order:** each case's opening, cracked, passed (only where passing tells a different story), hands and knows; each pool and street lead's what, circles and channel; each elite's and the midpoint's arrives and soured; the act's channels (Act 2 adds `rosa`: "The telephone. Rosa, over the band:"; the Act 1 channels carry over with new joints where the act changes them, such as the paper's headline in Act 3); the act's days off.
- **The how** answers three things in two to four sentences: who opens up, why now (because of what Augie just did), what he takes away. End on the thing taken away, so it stands without a what.
- **The what** answers what and where, as a fact someone would pass on. Read it after each of the act's channel joints and after three hands from other cases; if any reading is wrong, rewrite the what, not the joint.
- **Hands** say who speaks and that there is one more thing, nothing else.
- **Keep the plants** (story §6): a how is where a plant can sit in plain sight (the silver, the chalk, the gentleman), as Act 1's do. Never explain one before Act 3.
- **Bad:** "Thanks to your help, Bridget now trusts you and reveals a new lead about the Anchor." (process, second person, announces a lead). **Good:** "Bridget held my sleeve all the way up. She owed Fritz Haller eleven dollars ..."
- **Check** with the word counter (section 12.1) and the lints of section 9.2.

## 12. Words

### 12.1 Targets

The owner's "few words" holds; the story's words live where nothing is being decided against a clock. Words at rest, run bar included, card and relic text apart, as `run-words.spec` counts them.

| Screen | Target | Made of |
|---|---|---|
| Freeze | ≤12 | the cold open's opening line |
| Intro panel | ≤12 each | one line |
| Case card | ≤40 | kicker 4 + name 6 + opening 30 |
| Fight | as today | (unchanged) |
| Close scene | ≤85 | speaker's name 2 + how 45 + hands 10 + what 25 |
| Office, a typical day | ≤50 | run bar 4 + caption on the act's first visit 12 + one office passage (joint 10 + what 25) |
| Office, day 2 | ≤115 | run bar 4 + caption 12 + up to three passages |
| Map at rest | ≤25 | run bar 4 + day line 8 + district names 9 (hooks only on hover, ≤12) |
| District view | ≤80 | name 3 + tag 6 + up to six hooks of 12 + the back key |
| Rest | ≤20 | run bar 4 + the line ≤16 |
| Study | ≤10 beyond card text | run bar 4 + the line on hover only + DONE |
| The Fence | ≤25 beyond card and relic text | run bar 4 + the host's line 12 + PAWN IT / WIPE THE SLATE 3 + LEAVE |
| Teaching line | ≤8 | one line |

Per-field limits (lint): opening 30; how 45; add 15; hands 10; what 25; arrives 45; soured 20; joint 10; day-off line 16 (story v3 10.1's Act 2 Rest is 16 words, and the Rest screen's 20 holds); a day's passage 45; panel line 12; caption 12; teaser 12; an act's call 25; a teaching line 8. Every Act 1 line in section 11.5 is within them.

### 12.2 The intro's copy

As built (`yard/packages/content-noir/src/story/channels.ts` `intro`; the words table's `noirStory.intro`):

| Beat | Picture | Line |
|---|---|---|
| Black | — | none |
| Panel 1 | `panel/intro/city` | none: Harrow from the lake, Hale on the billboard |
| Panel 2 | `panel/intro/desk` | Ida: "I'm Ida Pruitt. I can't read, Mr. Sloane. Would you read this to me?" |
| Panel 3 | `panel/intro/dot` | Ida: "That's my Dot. I owed the Ragman money, and he took her for it when she was nine. She's run off from him now. Will you bring her home?" |
| Panel 4 | `panel/intro/stove` | Ida: "I put my X on that paper, and a policeman signed it for me." Then Augie: "I read her all of it but my name." |

### 12.3 Each act's office

| Act | Caption (first visit of the act, then gone) | The act's call (before the cold open's card) |
|---|---|---|
| 1 | (cut by the words build: no office page on an act's first day) | (the intro) |
| 2 | "Rain on Cable Street. Coyle's car across the way, motor running." | phone: "The telephone, after midnight. Rosa Quill at the Gilded Bell: 'Your redhead checks coats here. The cops come tonight.'" |
| 3 | "A gas lamp outside my window. The Flats never had one." | window: "The lamp outside my window lit itself at dusk. Nobody climbed the pole." (story v3 7.3: the papers to serve come from Act 3's opening cutscene, where Dot files her case) |

The later acts' days off (story v3 10.1): Rest at the cot and Study at the desk lamp, Augie's lines, knowing nothing and handing nothing on. Act 2 Rest: "Rain on the glass all night. Doc came up at six and sewed what he could." Act 2 Study: "Dot brought the colliery's safety reports. We read them under the lamp till two." Act 3 Rest: "The lamp outside burned till dawn. I slept with the blind down." Act 3 Study: "Dot and the Trust's ledgers, and the lamp until two." The Fence at the Bell: Act 2 Rosa's line as today, "I sell drinks and I sell what I hear. Only one of them's watered."; Act 3 "The Hill drinks here now. They tip in silver."; hands "Rosa poured one more and sold me something.", knows lantern, precinct, docks, street.

### 12.4 The hazed districts' teasers

| Act | District | Line |
|---|---|---|
| 1 | Lantern Row | "The Row didn't know the Pruitt girl. Not yet." |
| 1 | The Cut | "A hole in the ground with the city's money in it." |
| 1 | Crown Hill, beyond the gate | "The Hill doesn't open its gates to Cable Street." |
| 2 | Crown Hill | "The Hill's gates were shut, and its lamps unlit." |

## 13. The design against the owner's sentences

| The owner said | How it is met |
|---|---|
| "The game needs an intro" | §1.2: the freeze, Augie's line, four painted panels, the cold open's card. |
| "and when you're going between cases" | §1.1, §1.4: the close scene, the walk home across the map, the office; every transition timed and skippable. |
| "you go back to your office between cases" | Every day starts in the office (§2); even day 12 passes through it. |
| "and then you see a map of the city" | The map pinned on the office wall is the way out; one click opens it full screen (§3). |
| "There are options like different areas." | Five districts, each with its own leads and buildings (§3.1, §4). |
| "'Oh you go down to the docks,' and then it'll show you what is happening there" | Clicking a district opens its plate with its leads standing in it as people and places, each with its hook, the full text a click away (§3.4). The docks are the Narrows. |
| "Or you could go down to Uptown or Merchant's District." | Uptown is Crown Hill, the Merchant's District is Lantern Row; the district view gives the owner's word as its subtitle (§3.1). |
| "The town should have some character." | Each district has its own palette, landmarks and tag; the map changes by act (lights, weather, the Hill lit in Act 3); hazed districts speak a teaser; the office changes by act (§3.2, §2, §12.4). |
| "you can click on specific buildings for the upgrade, rest, and shop options" | The Fence is a building on the map and a station in its district, opening its own scene; Rest and Study are the cot and the desk lamp at home, in every act, as the owner later asked (BRIEF 5.14; §5). |
| "And then a shop screen obviously." | Sorkin's counter and Rosa's bar, with the wares laid out as cards and relics with prices and a removal named in the world, PAWN IT and WIPE THE SLATE (§5.2). |
| "it needs some transition" | §1.4. |
| "especially when you're thrust into the middle of a case ... I almost like that idea." | The run still opens in the middle of the cold open (the freeze), then cuts back to who, where and why, then returns to the same frame (§1.2). |
| "each case needs to have some text." | Every case has an opening on its card and a closing how (§7, §11.5). |
| "there needs to be a story transition as to why we're going from these scenarios to each other" | The day's new lead is told as what the last case's how gave up, or what reached the office, joined by rule (§11.2, §11.4). |
| "Does each scenario open up two leads specifically? Are those leads randomly generated?" | §0: no, one a day (three on day 2) plus a few fixed follow-ups; drawn at random from written leads. |
| "each scenario has a 'how' and then the 'what' is random?" | Yes: the how is the case's, fixed; the what is the day's draw (§11.1). |
| "you saved the maid from the rats ... the dame opens her lips" | The Wine Cellar's how is exactly that: Bridget, on the cellar stairs, tells Augie about Haller and the letter (§11.5). |
| "the 'what' is ... something that makes sense leading to whatever the next possible options are" | A what is told by the speaker only when the speaker would know it (circles), otherwise by the office channel that would carry it; it never contradicts the run (§11.2). |
| BRIEF 5.4, "way too many words" | The fight carries none of this; every screen has a word target (§12.1); the board's facts stay symbols. |
| Style B, "rain only where it rains" | Rain is clipped to the districts it falls on (Act 2's Row and Flats; Act 3's Viaduct while the Man in the Rain stands there) and to Act 2's office window (§3.2, §10). |

## 14. Choices made here, for the owner to overrule

- **The freeze-and-cut-back opening** keeps the shock of landing in a case and answers it at once. The alternative, panels first and then the case, loses the shock.
- **Augie narrates to Strand** in first person, past tense, so the story text and Room 9 are one telling.
- **The close scene comes after the reward**, "on the way out": the receipt first, then the person who talks. The rules bring the day's new lead after the reward, so this order lets the scene tell it.
- **Rest and Study are at home in every act**, the cot and the desk lamp, and the city keeps the Fence: the owner's direction (BRIEF 5.14), built by story v3 10.1. The earlier plan sent Rest to Doc's morgue from Act 2 and Study to the library and the Athenaeum.
- **Sorkin is Act 1's Fence.** He is the Flats' pawnbroker already, so his front counter is a shop and his back room a case.
- **No sixth district.** The owner's three names map onto the bible's five districts.
- **The case file keeps the old board** as the two-click path and the accessible one.
