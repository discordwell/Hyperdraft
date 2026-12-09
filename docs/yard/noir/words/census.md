# Her Mark: every word a player reads

Made by `yard/tools/words/census.ts` (run `node tools/words/census.ts` from `yard/`; `--check` says whether these files are current). The list itself is `census.json` beside this file: 3461 rows, one for every string a player can read, in the order a run meets them. Each row has its key (the content's own path to the string, a client file and line, or the plan's section and slot), the text, its word count, the kind of screen, who speaks, when it shows, the picture under it, and whether it is built, planned or rules text.

Where the rows come from: the game's own tables, walked (the content's cases, leads, enemies, cards, relics, people, flags and acts; the story between cases; the board's hooks; the city; the words and statuses; the wiki's data); the client's source, read with a parser (titles, buttons, notices, tooltips, the new-run screen, the recording notice, Settings, the summary and Room 9), with the log's sentences and the rules' labels; and the story's plan (`docs/yard/noir/story-v3/STORY.md`) for the lines it holds that the game does not show yet, marked planned. A plan line the game already shows is listed once, as built. A word is a run of characters between spaces holding a letter or a digit; a client template's code in braces counts as one word.

## Totals

### By kind of screen

| Kind of screen | Built: strings / words | Planned | Rules |
|---|---|---|---|
| page | 1 / 2 |  |  |
| new-run screen | 1 / 23 |  |  |
| tooltip | 519 / 2748 | 6 / 66 |  |
| heading | 9 / 20 |  |  |
| notice | 123 / 873 |  |  |
| screen reader | 33 / 80 |  |  |
| button | 62 / 138 |  |  |
| title screen | 3 / 6 |  |  |
| act card | 4 / 9 | 2 / 9 |  |
| intro panel | 20 / 67 |  |  |
| black line | 1 / 5 |  |  |
| act call | 3 / 56 | 1 / 20 |  |
| case card | 65 / 238 |  |  |
| case opening | 74 / 1323 | 10 / 217 |  |
| case line | 82 / 662 | 17 / 173 |  |
| room name | 65 / 159 |  |  |
| enemy name | 165 / 399 |  |  |
| step name | 204 / 631 | 15 / 51 |  |
| case close | 158 / 3462 | 18 / 432 |  |
| label | 158 / 312 | 8 / 37 |  |
| office caption | 5 / 53 | 1 / 10 |  |
| channel passage | 70 / 1241 |  |  |
| lead card | 186 / 3751 |  |  |
| intent name | 165 / 356 | 13 / 33 |  |
| office passage | 31 / 586 | 4 / 96 |  |
| day off | 13 / 142 |  |  |
| walk line | 3 / 40 |  |  |
| map | 23 / 94 |  |  |
| seam panel | 16 / 153 |  |  |
| log line | 75 / 374 |  |  |
| rules |  | 2 / 7 | 566 / 9131 |
| ending | 7 / 32 | 2 / 21 |  |
| won screen | 2 / 15 |  |  |
| loss screen | 11 / 35 |  |  |
| room 9 | 14 / 125 |  |  |
| settings | 25 / 121 |  |  |
| card name | 112 / 232 |  |  |
| relic name | 56 / 109 |  |  |
| person name | 28 / 67 |  |  |
| wiki | 40 / 851 |  |  |
| glossary |  |  | 164 / 1524 |
| **All** | **2632 / 19590** | **99 / 1172** | **730 / 10655** |

The story's own words, built (the black line, the intro, act cards, calls, case openings and lines, closes, passages, captions, days off, the walk, the ending, Room 9): **501 strings, 7956 words.** Planned and not built: **99 strings, 1172 words.**

### What one run reads

The run counted is the owner's first run on this build: run `r-a7cea61f` in `yard/playtests/runlogs` (2026-12-09, a new profile, Hard, seed 2841260480), whose content is this content. Its first ten minutes (9.8 by its clock) were: the cold open, Somebody's Been in Her Room; day 2, Sorkin Writes Everything Down; day 3, the fire on Tar Street by The Fire Bell; day 4, a Study. From day 5 the route is this tool's: the midpoint, the elites before their last days, the cook's lead to the wine cellar, a Rest, the water tower, then the boss. Acts 2 and 3 go on by one rule (what must be followed, else a day off every third day, else the lead that closes soonest). The choices, day by day: `follow:a1_8_sorkin_writes_everything_down`, `follow:a1_7b_the_fire_bell`, `offDuty:study`, `follow:a1_midpoint_the_jungle_under_the_viaduct`, `follow:a1_9_big_sal`, `follow:a1_1b_the_cook_wont_go_down`, `follow:a1_10_twelve_dollars_and_a_watch`, `follow:a1_11_the_school_on_cable_street`, `offDuty:rest`, `follow:a1_3_chalk_on_the_water_tower`, `follow:a2_9_section_four`, `offDuty:study`, `follow:a2_4_the_hill_account`, `follow:a2_7_bennys_envelope`, `offDuty:study`, `follow:a2_3b_the_sergeants_game`, `follow:a2_6_pour_night`, `offDuty:study`, `follow:a2_5_the_deacons_furnace`, `follow:a2_midpoint_union_hall_thursday_night`, `follow:a3_3_stop_press`, `offDuty:study`, `follow:a3_1_the_man_in_the_rain`, `follow:a3_6_every_death_in_harrow`, `offDuty:study`, `follow:street_last_car_act3`, `follow:a3_2b_the_kessler_lamp`, `offDuty:study`, `follow:a3_4_ashworths_mirrors`, `follow:a3_midpoint_the_reading_room`.

No fight was played to get these screens: the rules closed each case by its steps as it began and turned the day as they do after any win, so the leads that arrived are the ones this seed gives this route, and every passage is the story's own telling, as the client calls it. A fight's words are read from its first turn (the run bar, its line, the open steps, the enemies, the hand, END TURN), with what its later beats and waves bring.

How the words are counted: every string shown at rest on each screen the route passes, each distinct string counted once however often it shows (a card's name and type on every face, its text the first time it is read); tooltips, which show only on a point or a press, and labels only a screen reader reads are left out. The words "as shown" count every showing.

| | First ten minutes | Act 1 | A whole won run |
|---|---:|---:|---:|
| story (narration and speech) | 447 | 1170 | 3394 |
| the screen's own words (buttons, headings, labels, notices) | 97 | 161 | 281 |
| names (cases, leads, steps, enemies, cards, places) | 117 | 343 | 837 |
| card and relic text | 113 | 436 | 852 |
| pencil notes (once a profile) | 69 | 82 | 82 |
| **Words, each string once** | **843** | **2192** | **5446** |
| Distinct strings | 136 | 308 | 679 |
| Words as shown, repeats included | 984 | 2784 | 7527 |
| Screens | 39 | 115 | 319 |

The whole won run is the built game: its Acts 2 and 3 are the story before the plan (Dry Work, the Last Call cold open, Under Crown Hill), not `STORY.md`'s.

## The first run, through Act 1, in the order met

Each line is a string as the screen shows it, with its kind and its word count. The screens are described in `first-run.md` beside this file.

**1. The title screen** (Act 1, day 1)

- `title screen · 2` HYPERDRAFT YARD
- `title screen · 2` Her Mark
- `title screen · 2` Harrow, 1931
- `button · 2` NEW RUN
- `button · 4` THE WINE CELLAR, GUIDED
- `button · 1` WIKI
- `button · 1` SETTINGS
- `button · 1` CREDITS

**2. The new-run screen** (Act 1, day 1)

- `title screen · 2` HYPERDRAFT YARD
- `heading · 2` NEW RUN
- `new-run screen · 23` The Flats smell like wet coal and other people's laundry. Mrs. Pruitt's hands smelled like lye, and her carbon copy smelled like both.
- `notice · 7` A death starts the whole run again.
- `button · 1` REGULAR
- `button · 1` HARD
- `notice · 21` Runs are recorded without a name, to tune the game: the cards, the choices, the times. Turn it off in Settings.
- `button · 1` BACK

**3. The first frame of the first case, frozen** (Act 1, day 1)

- `case line · 12` Two of them went up an hour ago. Said they were cousins.

**4. Black** (Act 1, day 1)

- `black line · 5` Start with what I signed.

**5. A painted panel (1 of 4)** (Act 1, day 1)

- `intro panel · 11` Harrow, 1931. Hale's face on every wall. Men in every boxcar.

**6. A painted panel (2 of 4)** (Act 1, day 1)

- `intro panel · 11` Ida Pruitt can't read. She brought me her carbon from '21.

**7. A painted panel (3 of 4)** (Act 1, day 1)

- `intro panel · 11` It put Dot on the Ragman's account at nine. She ran.

**8. A painted panel (4 of 4)** (Act 1, day 1)

- `intro panel · 12` An X isn't a signature without a witness. I was the witness.

**9. The act card** (Act 1, day 1)

- `heading · 2` ACT ONE
- `act card · 2` ON ACCOUNT

**10. The case card: Somebody's Been in Her Room** (Act 1, day 1)

- `heading · 4` HARROW, 1931 · DAY 1
- `case card · 5` Somebody's Been in Her Room
- `act call · 24` Ida Pruitt on the landing, smelling of lye: 'They say you stood up to your captain. Read me this carbon. Bring my Dot home.'
- `case opening · 24` Ida gave me the key to Dot's room. The landlady said two cousins had gone up an hour before me. Dot has no cousins.

**11. The fight: Dot's Room** (Act 1, day 1)

- `label · 2` ACT 1
- `label · 1` HARD
- `case line · 12` Two of them went up an hour ago. Said they were cousins.
- `step name · 3` Who sent you
- `step name · 3` The loose floorboard
- `enemy name · 1` Ragpicker
- `card name · 2` Jab · ATTACK
- `rules · 3` Deal 6 damage.
- `card name · 3` Rough Up · ATTACK
- `rules · 6` Deal 9 damage. Apply 1 Exposed.
- `card name · 3` Case File · SKILL
- `rules · 3` Draw 2 cards.
- `card name · 4` Shot of Rye · SKILL
- `rules · 4` Gain 1 energy. Drink.
- `card name · 2` Duck · SKILL
- `rules · 3` Gain 5 Block.
- `label · 2` END TURN
- `notice · 7` Fill the lit step with these symbols.
- `notice · 7` Spend a card for its symbols instead.
- `notice · 6` More are coming. Here, next turn.

**12. The fight, later turns** (Act 1, day 1)

- `step name · 3` Down the stairs
- `enemy name · 4` the Ragman's yard man

**13. The reward** (Act 1, day 1)

- `label · 2` CASE CLOSED
- `card name · 2` Telegraphed · ATTACK
- `rules · 16` Deal 5 damage twice. If your window holds 2 or more cards, deal 5 damage twice.
- `card name · 2` Applejack · SKILL
- `rules · 4` Gain 7 Block. Drink.
- `card name · 4` Follow the Trail · SKILL
- `rules · 11` Draw cards equal to the number of cards in your window.
- `button · 1` SKIP

**14. The close** (Act 1, day 1)

- `case close · 38` The cousins were the Ragman's, and they left by the window with nothing. Under the floorboard Dot had kept a train schedule, one line underlined. The landlady watched me read it. 'She paid on time,' she said. 'Mostly.'
- `case close · 7` She had one more thing, for free.
- `channel passage · 25` Abe Sorkin had written a pawn ticket for every deal since 1903. The Ragman's people sold through him. Somebody had been in his back room.

**15. The walk home** (Act 1, day 1)

- `label · 1` OFFICE

**16. The office: a passage** (Act 1, day 2)

- `channel passage · 25` A card in my door: SEE SAL. Everybody on Tar Street owed Big Sal. He kept the Ragman's books himself, behind two of his boys.

**17. The office: a passage** (Act 1, day 2)

- `channel passage · 8` The telephone. A voice that gave no name:
- `channel passage · 22` The Ashworths' maid went down for the Alderman's wine an hour ago and hadn't come up. Cook said the rats were bad.

**18. The office, day 2** (Act 1, day 2)

- `label · 4` ACT 1 ON ACCOUNT
- `label · 1` HARD
- `office caption · 11` Cable Street. Ida's carbon on the blotter, my name on it.
- `label · 2` THE MAP
- `label · 2` GO OUT
- `label · 1` CALENDAR
- `label · 3` 2 OF 12
- `button · 1` CLOSED
- `button · 1` CLOSED
- `label · 1` DECK
- `label · 1` NOTEBOOK
- `label · 2` CASE FILE
- `label · 2` A. SLOANE
- `label · 1` INQUIRIES
- `notice · 6` The map is the way out.
- `notice · 7` Closed today. Point at it for why.

**19. The map** (Act 1, day 2)

- `map · 2` The Flats
- `map · 2` The Narrows
- `map · 2` Lantern Row
- `map · 2` The Cut
- `map · 2` Crown Hill
- `map · 1` Sorkin's
- `button · 1` OFFICE
- `notice · 8` Each pin is a lead. One a day.
- `notice · 8` Red pencil: a hard case. Pays a relic.

**20. A lead's card: Sorkin Writes Everything Down** (Act 1, day 2)

- `lead card · 4` Sorkin Writes Everything Down
- `lead card · 11` Sorkin keeps every pawn ticket. Somebody wants into his back room.
- `button · 1` FOLLOW

**21. The case card: Sorkin Writes Everything Down** (Act 1, day 2)

- `heading · 4` DAY 2 · THE FLATS
- `case card · 4` Sorkin Writes Everything Down
- `case opening · 17` Sorkin's back room was behind a curtain. He saw me coming in the glass of his counter.

**22. The fight: The Back Room** (Act 1, day 2)

- `label · 2` ACT 1
- `label · 1` HARD
- `case line · 8` Never heard of her. Never heard of him.
- `step name · 4` Twenty-eight years of tickets
- `enemy name · 1` Ragpicker
- `enemy name · 2` The Runner
- `card name · 4` Shot of Rye · SKILL
- `card name · 2` Jab · ATTACK
- `card name · 2` Jab · ATTACK
- `card name · 2` Duck · SKILL
- `card name · 2` Snoop · SKILL
- `rules · 5` Scry 3. Draw 1 card.
- `label · 2` END TURN
- `step name · 5` The runner reaches the Ragman
- `notice · 7` If this fills first, it costs you.

**23. The fight, later turns** (Act 1, day 2)

- `step name · 3` The silver buyer
- `enemy name · 1` Pickpocket
- `enemy name · 1` Mugger
- `enemy name · 1` Goon

**24. The reward** (Act 1, day 2)

- `label · 2` CASE CLOSED
- `card name · 3` Black Coffee · SKILL
- `rules · 15` Draw 1 card, plus 1 for each Drunk you have. Your Drunk becomes 0. Exhaust.
- `card name · 4` Walk It Off · SKILL
- `rules · 3` Gain 8 Block.
- `card name · 2` Absinthe · SKILL
- `rules · 5` Draw 3 cards. Drink 2.
- `button · 1` SKIP

**25. The close** (Act 1, day 2)

- `case close · 34` Twenty-eight years of tickets, and Sorkin had never heard of anybody. The silver buyer was a charity. 'Melts it down for soup kitchens,' he said. One ticket put the Ragman's vault under his loft.

**26. The walk home** (Act 1, day 2)

- `label · 1` OFFICE

**27. The office: a passage** (Act 1, day 3)

- `channel passage · 6` Through the window, from Tar Street:
- `channel passage · 21` The fire box on Tar Street had rung ten minutes and no engine came. Lottie Brandt was in the third-floor back.

**28. The office, day 3** (Act 1, day 3)

- `label · 4` ACT 1 ON ACCOUNT
- `label · 1` HARD
- `label · 2` THE MAP
- `label · 2` GO OUT
- `label · 1` CALENDAR
- `label · 3` 3 OF 12
- `label · 1` REST
- `label · 1` STUDY
- `label · 1` DECK
- `label · 1` NOTEBOOK
- `label · 2` CASE FILE
- `label · 2` A. SLOANE
- `label · 1` INQUIRIES
- `notice · 7` A day off: rest, study or shop.

**29. The map** (Act 1, day 3)

- `map · 2` The Flats
- `map · 2` The Narrows
- `map · 2` Lantern Row
- `map · 2` The Cut
- `map · 2` Crown Hill
- `map · 1` Sorkin's
- `button · 1` OFFICE
- `notice · 6` Last day. Tomorrow it goes cold.

**30. A lead's card: The Fire Bell** (Act 1, day 3)

- `lead card · 3` The Fire Bell
- `lead card · 10` The fire box rings on Tar Street. No engine comes.
- `button · 1` FOLLOW

**31. The case card: The Fire Bell** (Act 1, day 3)

- `heading · 4` DAY 3 · THE FLATS
- `case card · 3` The Fire Bell
- `case card · 4` Smoke Over Tar Street
- `case opening · 14` The fire box was still ringing. No engine. Lottie was in the third-floor back.

**32. The fight: The Fire** (Act 1, day 3)

- `label · 2` ACT 1
- `label · 1` HARD
- `step name · 2` Find her
- `card name · 4` Shot of Rye · SKILL
- `card name · 3` Case File · SKILL
- `card name · 2` Duck · SKILL
- `card name · 3` Rough Up · ATTACK
- `card name · 2` Jab · ATTACK
- `label · 2` END TURN

**33. The fight, later turns** (Act 1, day 3)

- `step name · 3` The jammed door
- `step name · 3` Out the window

**34. The reward** (Act 1, day 3)

- `label · 2` CASE CLOSED
- `card name · 4` Talk Him Down · SKILL
- `rules · 14` Apply 1 Shaken. Gain 2 Block, plus 2 for each Shaken on the target.
- `card name · 3` Inside Man · SKILL
- `rules · 7` Gain 7 Block. Paired: gain 1 energy.
- `card name · 2` Flurry · ATTACK
- `rules · 5` Deal 3 damage 4 times.
- `button · 1` SKIP

**35. The close** (Act 1, day 3)

- `case close · 27` Lottie came out the window coughing and wouldn't let go of the sill. Dot had been scared of a gentleman, she said. Not the Ragman. A gentleman.

**36. The walk home** (Act 1, day 3)

- `label · 1` OFFICE

**37. The office: a passage** (Act 1, day 4)

- `channel passage · 30` Old Tuesday climbed my stairs, which he never does. A red-haired girl had slept four nights in the jungle under the Viaduct. The jungle wouldn't want me. He'd come anyway.

**38. The office, day 4** (Act 1, day 4)

- `label · 4` ACT 1 ON ACCOUNT
- `label · 1` HARD
- `label · 2` THE MAP
- `label · 2` GO OUT
- `label · 1` CALENDAR
- `label · 3` 4 OF 12
- `label · 1` REST
- `label · 1` STUDY
- `label · 1` DECK
- `label · 1` NOTEBOOK
- `label · 2` CASE FILE
- `label · 2` A. SLOANE
- `label · 1` INQUIRIES

**39. Study** (Act 1, day 4)

- `heading · 1` STUDY
- `label · 1` LOOKING
- `card name · 2` Jab · ATTACK
- `card name · 2` Jab · ATTACK
- `card name · 2` Duck · SKILL
- `card name · 2` Duck · SKILL
- `card name · 3` Rough Up · ATTACK
- `card name · 2` Snoop · SKILL
- `card name · 3` Sweet Talk · SKILL
- `rules · 3` Apply 3 Shaken.
- `card name · 4` Shot of Rye · SKILL
- `card name · 3` Case File · SKILL
- `card name · 2` Gumshoe · ATTACK
- `rules · 6` Deal 7 damage. Gain 7 Block.
- `button · 1` BACK
- `button · 1` DONE

**40. The close** (Act 1, day 4)

- `case close · 11` A pot of coffee, the notebook, and the lamp until two.

**41. The walk home** (Act 1, day 4)

- `label · 1` OFFICE

**42. The office: a passage** (Act 1, day 5)

- `channel passage · 8` The telephone. A voice that gave no name:
- `channel passage · 24` Mrs. Daly, who cooks for the Ashworths, could hear the maid down in the cellar, and the rats. She wasn't going down after either.

**43. The office, day 5** (Act 1, day 5)

- `label · 4` ACT 1 ON ACCOUNT
- `label · 1` HARD
- `label · 2` THE MAP
- `label · 2` GO OUT
- `label · 1` CALENDAR
- `label · 3` 5 OF 12
- `button · 1` CLOSED
- `button · 1` CLOSED
- `label · 1` DECK
- `label · 1` NOTEBOOK
- `label · 2` CASE FILE
- `label · 2` A. SLOANE
- `label · 1` INQUIRIES

**44. The map** (Act 1, day 5)

- `map · 2` The Flats
- `map · 2` The Narrows
- `map · 2` Lantern Row
- `map · 2` The Cut
- `map · 2` Crown Hill
- `map · 1` Sorkin's
- `button · 1` OFFICE

**45. A lead's card: The Jungle Under the Viaduct** (Act 1, day 5)

- `lead card · 5` The Jungle Under the Viaduct
- `lead card · 10` A red-haired girl slept four nights in the hobo jungle.
- `button · 1` FOLLOW

**46. The case card: The Jungle Under the Viaduct** (Act 1, day 5)

- `heading · 4` DAY 5 · THE FLATS
- `case card · 5` The Jungle Under the Viaduct
- `case opening · 16` Tuesday's fire under the Viaduct. Every man at it could tell a cop by his shoes.

**47. The fight: The Jungle** (Act 1, day 5)

- `label · 2` ACT 1
- `label · 1` HARD
- `case line · 7` They don't like your smell, Sloane. Precinct.
- `step name · 3` Not a bull
- `enemy name · 2` Jungle Buzzard
- `enemy name · 3` the road kid
- `enemy name · 1` Pickpocket
- `card name · 2` Gumshoe · ATTACK
- `card name · 2` Duck · SKILL
- `card name · 2` Hangover · JUNK
- `rules · 4` Can never be removed.
- `card name · 2` Jab · ATTACK
- `card name · 3` Rough Up · ATTACK
- `label · 2` END TURN
- `step name · 3` Learn the marks
- `notice · 6` Optional. Fill it for a bonus.

**48. The fight, later turns** (Act 1, day 5)

- `case line · 8` Hers is the third roll from the fire.
- `step name · 2` Dot's bedroll
- `step name · 4` Out past the bulls
- `enemy name · 1` Mack
- `enemy name · 2` Yard Bull
- `enemy name · 1` Goon

**49. The reward** (Act 1, day 5)

- `label · 2` CASE CLOSED
- `card name · 2` Rotgut · SKILL
- `rules · 15` Gain 2 energy. If your Drunk is 3 or more, gain 2 energy. Drink 2.
- `card name · 3` Inside Job · SKILL
- `rules · 12` The next card you play this turn has Both. Draw 1 card.
- `card name · 3` Master Plan · HABIT
- `rules · 6` Each card you draw is Paired.
- `button · 1` SKIP

**50. The close** (Act 1, day 5)

- `case close · 36` Dot's bedroll held a cigarette tin of lockpicks and a train ticket west, never used. Tuesday walked me out past the bulls. 'She drew a mark on my pillar,' he said. 'One I never taught her.'

**51. The walk home** (Act 1, day 5)

- `label · 1` OFFICE

**52. The office: a passage** (Act 1, day 6)

- `channel passage · 26` The *Ledger*'s night clerk got his head opened under the Viaduct for twelve dollars and his notes. A man in a peacoat laughed the whole time.

**53. The office, day 6** (Act 1, day 6)

- `label · 4` ACT 1 ON ACCOUNT
- `label · 1` HARD
- `label · 2` THE MAP
- `label · 2` GO OUT
- `label · 1` CALENDAR
- `label · 3` 6 OF 12
- `label · 1` REST
- `label · 1` STUDY
- `label · 1` DECK
- `label · 1` NOTEBOOK
- `label · 2` CASE FILE
- `label · 2` A. SLOANE
- `label · 1` INQUIRIES

**54. The map** (Act 1, day 6)

- `map · 2` The Flats
- `map · 2` The Narrows
- `map · 2` Lantern Row
- `map · 2` The Cut
- `map · 2` Crown Hill
- `map · 1` Sorkin's
- `button · 1` OFFICE

**55. A lead's card: Big Sal's Back Office** (Act 1, day 6)

- `lead card · 4` Big Sal's Back Office
- `lead card · 11` Big Sal keeps the Ragman's books behind one of his boys.
- `button · 1` FOLLOW

**56. The case card: Big Sal's Back Office** (Act 1, day 6)

- `heading · 4` DAY 6 · THE FLATS
- `case card · 4` Big Sal's Back Office
- `case opening · 17` Sal sees anybody who owes him. I told his boys at the door I owed him plenty.

**57. The fight: The Back Office** (Act 1, day 6)

- `label · 2` ACT 1
- `label · 1` HARD
- `case line · 8` Sloane. You come to pay, or to borrow?
- `step name · 2` Talk terms
- `enemy name · 1` Goon
- `card name · 2` Gumshoe · ATTACK
- `card name · 2` Hangover · JUNK
- `card name · 4` Shot of Rye · SKILL
- `card name · 3` Rough Up · ATTACK
- `card name · 3` Sweet Talk · SKILL
- `label · 2` END TURN

**58. The fight, later turns** (Act 1, day 6)

- `case line · 3` That's enough talk.
- `step name · 2` The ledger
- `step name · 3` Defeat Big Sal
- `enemy name · 2` Big Sal
- `enemy name · 1` Mugger

**59. The reward: a relic** (Act 1, day 6)

- `relic name · 2` Lead Pipe
- `rules · 11` Whenever an enemy is defeated on your turn, gain 2 Grit.
- `relic name · 1` Matchbook
- `rules · 10` Whenever a card you draw becomes Paired, gain 2 Block.

**60. The reward** (Act 1, day 6)

- `label · 2` CASE CLOSED
- `heading · 3` Big Sal's take
- `card name · 4` On the Payroll · HABIT
- `rules · 18` At the start of your turn, draw cards equal to the number of Paired cards in your hand.
- `card name · 3` Night Shift · HABIT
- `rules · 12` Draw 1 more card each turn. Your spend limit is 1 lower.
- `card name · 3` Inside Job · SKILL
- `card name · 3` Rumor Mill · SKILL
- `rules · 9` Apply 2 Shaken and 2 Exposed to all enemies.
- `card name · 2` Bluff · SKILL
- `rules · 7` Change an enemy's intent to Hesitate. Exhaust.
- `button · 1` SKIP

**61. The close** (Act 1, day 6)

- `case close · 32` Sal's ledger had every name on Tar Street. Ida Pruitt's page said one girl, on account, 1921, and the witness was me. I tore it out, and Sal watched me do it.
- `case close · 8` One of Sal's boys had something to sell.
- `channel passage · 19` Two hoods leaned on the newsstand on Ninth every Friday, for money the vendor never owed. It was Friday.

**62. The walk home** (Act 1, day 6)

- `label · 1` OFFICE

**63. The office, day 7** (Act 1, day 7)

- `label · 4` ACT 1 ON ACCOUNT
- `label · 1` HARD
- `label · 2` THE MAP
- `label · 2` GO OUT
- `label · 1` CALENDAR
- `label · 3` 7 OF 12
- `label · 1` REST
- `label · 1` STUDY
- `label · 1` DECK
- `label · 1` NOTEBOOK
- `label · 2` CASE FILE
- `label · 2` A. SLOANE
- `label · 1` INQUIRIES

**64. The map** (Act 1, day 7)

- `map · 2` The Flats
- `map · 2` The Narrows
- `map · 2` Lantern Row
- `map · 2` The Cut
- `map · 2` Crown Hill
- `map · 1` Sorkin's
- `button · 1` OFFICE

**65. A lead's card: The Cook Won't Go Down** (Act 1, day 7)

- `lead card · 5` The Cook Won't Go Down
- `lead card · 10` The cellar kept the maid. Cook won't go after her.
- `button · 1` FOLLOW

**66. The case card: The Cook Won't Go Down** (Act 1, day 7)

- `heading · 4` DAY 7 · CROWN HILL
- `case card · 5` The Cook Won't Go Down
- `case card · 5` Down in the Wine Cellar
- `case opening · 16` Mrs. Daly pointed at the cellar door with a ladle and went back to her stove.

**67. The fight: The Drain** (Act 1, day 7)

- `label · 2` ACT 1
- `label · 1` HARD
- `case line · 5` It locks behind you, mister.
- `step name · 2` Calm her
- `enemy name · 2` Sewer Rat
- `enemy name · 1` Goon
- `card name · 4` Shot of Rye · SKILL
- `card name · 2` Hangover · JUNK
- `card name · 3` Sweet Talk · SKILL
- `card name · 2` Gumshoe · ATTACK
- `card name · 2` Jab · ATTACK
- `label · 2` END TURN

**68. The fight, later turns** (Act 1, day 7)

- `step name · 3` Find the bottle
- `step name · 3` The locked door
- `step name · 3` Get her out

**69. The reward** (Act 1, day 7)

- `label · 2` CASE CLOSED
- `card name · 2` Applejack · SKILL
- `card name · 3` Burned Bridges · ATTACK
- `rules · 11` Deal 4 damage, plus 4 for each card Exhausted this encounter.
- `card name · 3` Lucky Break · SKILL
- `rules · 3` Draw 1 card.
- `button · 1` SKIP

**70. The close** (Act 1, day 7)

- `case close · 37` Bridget held my sleeve all the way up. She owed Fritz Haller eleven dollars, and Haller didn't want money now. He wanted a letter out of the Alderman's study. The butler had orders to burn it tonight.

**71. The walk home** (Act 1, day 7)

- `label · 1` OFFICE

**72. The office: a passage** (Act 1, day 8)

- `channel passage · 31` Mrs. Kowalczyk on my landing in her church hat. Her Stanley, nineteen, a bantamweight, hadn't been home in nine days. She'd seen him at the fish market holding a man's wallet.

**73. The office, day 8** (Act 1, day 8)

- `label · 4` ACT 1 ON ACCOUNT
- `label · 1` HARD
- `label · 2` THE MAP
- `label · 2` GO OUT
- `label · 1` CALENDAR
- `label · 3` 8 OF 12
- `label · 1` REST
- `label · 1` STUDY
- `label · 1` DECK
- `label · 1` NOTEBOOK
- `label · 2` CASE FILE
- `label · 2` A. SLOANE
- `label · 1` INQUIRIES

**74. The map** (Act 1, day 8)

- `map · 2` The Flats
- `map · 2` The Narrows
- `map · 2` Lantern Row
- `map · 2` The Cut
- `map · 2` Crown Hill
- `map · 1` Sorkin's
- `button · 1` OFFICE
- `notice · 7` One case, two ways in. Follow one.

**75. A lead's card: Twelve Dollars and a Watch** (Act 1, day 8)

- `lead card · 5` Twelve Dollars and a Watch
- `lead card · 12` A man in a peacoat laughed while he split a clerk's head.
- `button · 1` FOLLOW

**76. The case card: Twelve Dollars and a Watch** (Act 1, day 8)

- `heading · 4` DAY 8 · THE FLATS
- `case card · 5` Twelve Dollars and a Watch
- `case opening · 16` Payday under the Viaduct, a crowd to hide in. The Peacoat sat on the steps, laughing.

**77. The fight: Under the Viaduct** (Act 1, day 8)

- `label · 2` ACT 1
- `label · 1` HARD
- `case line · 9` Twelve bucks and a watch, flatfoot. Want the time?
- `step name · 4` Through the payday crowd
- `enemy name · 1` Pickpocket
- `card name · 2` Jab · ATTACK
- `card name · 2` Duck · SKILL
- `card name · 3` Rough Up · ATTACK
- `card name · 2` Gumshoe · ATTACK
- `card name · 2` Duck · SKILL
- `label · 2` END TURN

**78. The fight, later turns** (Act 1, day 8)

- `step name · 3` Who paid him
- `step name · 3` Defeat the Peacoat
- `enemy name · 2` The Peacoat
- `enemy name · 1` Goon

**79. The reward: a relic** (Act 1, day 8)

- `relic name · 2` Dime Novel
- `rules · 7` Whenever the optional step fills, heal 6.
- `relic name · 2` Marked Deck
- `rules · 11` Whenever you spend a Paired card, next turn, draw 1 card.

**80. The reward** (Act 1, day 8)

- `label · 2` CASE CLOSED
- `heading · 3` The Peacoat's take
- `card name · 3` Bad Temper · HABIT
- `rules · 9` At the start of your turn, gain 3 Grit.
- `card name · 3` Con Artist · HABIT
- `rules · 13` Whenever you apply a status to an enemy, deal 5 damage to it.
- `card name · 4` On the Payroll · HABIT
- `card name · 2` Rotgut · SKILL
- `card name · 3` Mean Drunk · HABIT
- `rules · 9` Whenever you play a Drink card, gain 2 Grit.
- `button · 1` SKIP

**81. The close** (Act 1, day 8)

- `case close · 37` The Peacoat stopped laughing long enough. A gentleman in a gray homburg had paid him for the clerk's notes, a story about men who go missing from the jungle. I took the notes back to the *Ledger*.

**82. The walk home** (Act 1, day 8)

- `label · 1` OFFICE

**83. The office: a passage** (Act 1, day 9)

- `act call · 22` Chalk on my door at dawn, in Tuesday's hand: a cage. By noon the whole Flats said it. The Ragman had her.

**84. The office: a passage** (Act 1, day 9)

- `channel passage · 8` The telephone. A voice that gave no name:
- `channel passage · 22` A bakery truck went off Pier Nine before dawn with the driver in the cab. The harbor police were coming after lunch.

**85. The office, day 9** (Act 1, day 9)

- `label · 4` ACT 1 ON ACCOUNT
- `label · 1` HARD
- `label · 2` THE MAP
- `label · 2` GO OUT
- `label · 1` CALENDAR
- `label · 3` 9 OF 12
- `label · 1` REST
- `label · 1` STUDY
- `label · 1` DECK
- `label · 1` NOTEBOOK
- `label · 2` CASE FILE
- `label · 2` A. SLOANE
- `label · 1` INQUIRIES

**86. The map** (Act 1, day 9)

- `map · 2` The Flats
- `map · 2` The Narrows
- `map · 2` Lantern Row
- `map · 2` The Cut
- `map · 2` Crown Hill
- `map · 1` Sorkin's
- `button · 1` OFFICE

**87. A lead's card: The School on Cable Street** (Act 1, day 9)

- `lead card · 5` The School on Cable Street
- `lead card · 9` The Professor teaches pickpockets in a Cable Street cellar.
- `button · 1` FOLLOW

**88. The case card: The School on Cable Street** (Act 1, day 9)

- `heading · 4` DAY 9 · THE FLATS
- `case card · 5` The School on Cable Street
- `case opening · 17` I trailed the class back from the fish market to Cable Street. Stanley was keeping the door.

**89. The fight: The Cellar School** (Act 1, day 9)

- `label · 2` ACT 1
- `label · 1` HARD
- `case line · 9` Bantamweight, glass jaw. That's Stanley, keeping the Professor's door.
- `step name · 3` Past the lookouts
- `enemy name · 2` Stanley Kowalczyk
- `enemy name · 1` Pickpocket
- `card name · 2` Duck · SKILL
- `card name · 2` Jab · ATTACK
- `card name · 2` Duck · SKILL
- `card name · 2` Gumshoe · ATTACK
- `card name · 3` Rough Up · ATTACK
- `label · 2` END TURN

**90. The fight, later turns** (Act 1, day 9)

- `case line · 7` Class, we have a visitor. Pockets, please.
- `step name · 3` Talk Stanley out
- `step name · 3` Defeat the Professor
- `enemy name · 2` The Professor

**91. The reward: a relic** (Act 1, day 9)

- `relic name · 2` Telephone Slug
- `rules · 9` Whenever a step fills, next turn, gain 1 energy.
- `relic name · 2` Marked Deck
- `rules · 11` Whenever you spend a Paired card, next turn, draw 1 card.

**92. The reward** (Act 1, day 9)

- `label · 2` CASE CLOSED
- `heading · 7` The School on Cable Street: the take
- `card name · 4` Dead to Rights · HABIT
- `rules · 6` Whenever you scry, gain 2 Grit.
- `card name · 2` Eureka · HABIT
- `rules · 7` Each Hunch gives you 1 more wild.
- `card name · 5` Spit on Your Hands · ATTACK
- `rules · 7` Deal 7 damage. Spent: gain 1 Grit.
- `card name · 3` Mutual Friend · SKILL
- `rules · 8` Apply 2 Exposed, 1 Shaken and 2 Bleeding.
- `card name · 2` Applejack · SKILL
- `button · 1` SKIP

**93. The close** (Act 1, day 9)

- `case close · 29` Stanley walked out of the school with his hands in his own pockets. I rode the trolley home with him. He didn't say a word until his mother's stop.

**94. The walk home** (Act 1, day 9)

- `label · 1` OFFICE

**95. The office: a passage** (Act 1, day 10)

- `channel passage · 10` Tuesday's chalk on my door frame, and a road kid:
- `channel passage · 24` Somebody was chalking marks on the Kessler yards' water tower. Not hobo marks. Two men who slept under it were gone, boots left behind.

**96. The office, day 10** (Act 1, day 10)

- `label · 4` ACT 1 ON ACCOUNT
- `label · 1` HARD
- `label · 2` THE MAP
- `label · 2` GO OUT
- `label · 1` CALENDAR
- `label · 3` 10 OF 12
- `label · 1` REST
- `label · 1` STUDY
- `label · 1` DECK
- `label · 1` NOTEBOOK
- `label · 2` CASE FILE
- `label · 2` A. SLOANE
- `label · 1` INQUIRIES

**97. Rest** (Act 1, day 10)

- `button · 1` BACK
- `button · 1` REST

**98. The close** (Act 1, day 10)

- `case close · 12` I slept on the cot under the map, with my shoes on.

**99. The walk home** (Act 1, day 10)

- `label · 1` OFFICE

**100. The office, day 11** (Act 1, day 11)

- `label · 4` ACT 1 ON ACCOUNT
- `label · 1` HARD
- `label · 2` THE MAP
- `label · 2` GO OUT
- `label · 1` CALENDAR
- `label · 3` 11 OF 12
- `button · 1` CLOSED
- `button · 1` CLOSED
- `label · 1` DECK
- `label · 1` NOTEBOOK
- `label · 2` CASE FILE
- `label · 2` A. SLOANE
- `label · 1` INQUIRIES

**101. The map** (Act 1, day 11)

- `map · 2` The Flats
- `map · 2` The Narrows
- `map · 2` Lantern Row
- `map · 2` The Cut
- `map · 2` Crown Hill
- `map · 1` Sorkin's
- `button · 1` OFFICE

**102. A lead's card: Chalk on the Water Tower** (Act 1, day 11)

- `lead card · 5` Chalk on the Water Tower
- `lead card · 10` Strange chalk on the water tower, and two men gone.
- `button · 1` FOLLOW

**103. The case card: Chalk on the Water Tower** (Act 1, day 11)

- `heading · 4` DAY 11 · THE FLATS
- `case card · 5` Chalk on the Water Tower
- `case opening · 18` Tuesday wouldn't come within a block of the tower. I found the brakeman instead, and bought him another.

**104. The fight: The Yard Office** (Act 1, day 11)

- `label · 2` ACT 1
- `label · 1` HARD
- `case line · 8` Didn't see nothing. A gentleman. Buy me another.
- `step name · 4` The mark, by matchlight
- `enemy name · 3` the gate bull
- `enemy name · 1` Ragpicker
- `enemy name · 1` Pickpocket
- `card name · 4` Shot of Rye · SKILL
- `card name · 2` Gumshoe · ATTACK
- `card name · 3` Case File · SKILL
- `card name · 3` Sweet Talk · SKILL
- `card name · 2` Duck · SKILL
- `label · 2` END TURN
- `step name · 5` Copy it into the notebook

**105. The fight, later turns** (Act 1, day 11)

- `step name · 3` Over the fence
- `enemy name · 2` Yard Bull
- `enemy name · 3` the yard boss

**106. The reward** (Act 1, day 11)

- `label · 2` CASE CLOSED
- `card name · 4` Pick the Lock · SKILL
- `rules · 8` Draw 1 card. Paired: draw 2 cards instead.
- `card name · 2` Cross-Check · SKILL
- `rules · 14` Scry 3. If your window shows 3 or more different symbols, draw 2 cards.
- `card name · 3` Brass Tacks · ATTACK
- `rules · 11` Deal 10 damage. If this defeats the target, draw 1 card.
- `button · 1` SKIP

**107. The close** (Act 1, day 11)

- `case close · 43` By matchlight the mark was a door with a man in it. The brakeman sobered up enough to say the rest: a Packard at two in the morning, a gray homburg chalking the tower. City plate. It slept behind a Pier Nine warehouse.

**108. The walk home** (Act 1, day 11)

- `label · 1` OFFICE

**109. The case card: Sorkin's Vault** (Act 1, day 12)

- `heading · 4` DAY 12 · THE FLATS
- `case card · 2` Sorkin's Vault
- `case opening · 14` Sorkin's tickets put the Ragman's vault under his loft. I went in under it.

**110. The fight: The Ragman's Loft** (Act 1, day 12)

- `label · 2` ACT 1
- `label · 1` HARD
- `case line · 9` Sorkin's tickets said under the loft. There's his vault.
- `step name · 3` The vault door
- `enemy name · 2` Stanley Kowalczyk
- `enemy name · 3` a yard man
- `enemy name · 2` Sewer Rat
- `card name · 2` Duck · SKILL
- `card name · 3` Case File · SKILL
- `card name · 2` Hangover · JUNK
- `card name · 3` Sweet Talk · SKILL
- `card name · 4` Shot of Rye · SKILL
- `label · 2` END TURN

**111. The fight, later turns** (Act 1, day 12)

- `step name · 2` The tickets
- `case line · 9` Reading my tickets, Mr. Sloane? Every one's a debt.
- `step name · 3` Read the debts
- `step name · 3` Defeat the Ragman
- `step name · 3` The loft stairs
- `enemy name · 2` The Ragman
- `enemy name · 1` Ragpicker

**112. The reward: a boss's relic** (Act 1, day 12)

- `relic name · 2` Desk Drawer
- `rules · 17` Your hand is not discarded at the end of your turn. Draw 1 fewer card each turn.
- `relic name · 2` Blank Check
- `rules · 18` Your spend limit is 1 higher. At the start of each encounter, apply 1 Grit to all enemies.
- `relic name · 2` Violin Case
- `rules · 12` Gain 1 more energy each turn. Your spend limit is 1 lower.

**113. The reward** (Act 1, day 12)

- `label · 2` CASE CLOSED
- `card name · 3` Dutch Courage · SKILL
- `rules · 14` Gain 1 Grit, plus 1 for each Drunk you have. Double your Grit. Exhaust.
- `card name · 3` Everybody Freeze · SKILL
- `rules · 7` Change every enemy's intent to Hesitate. Exhaust.
- `card name · 3` Crime Scene · SKILL
- `rules · 18` Put 5 cards from your hand on top of your draw pile. Scry 5. Draw 5 cards. Exhaust.
- `button · 1` SKIP

**114. The close** (Act 1, day 12)

- `case close · 41` Fenn died laughing in his rags. 'Hill stakes me,' he said. 'Her paper went back up.' Dot came out on her own feet. I gave her back her tin. She didn't take my hand. I took the book off his wrist.

**115. The act card** (Act 2, day 1)

- `heading · 2` ACT TWO
- `act card · 2` BLACK WATER
- `act card · 1` “undefined”
