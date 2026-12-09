# The title: Her Mark

**The title stands: *Her Mark*.** A search on 2026-12-07 found no film, novel, television show or known game of that name, and a search again on 2026-12-08 found the same. The only exact use is a small browser visual novel made for a game jam in 2022. The fallback, *What I Signed*, is clear as well and is not needed.

## What the title names

Said straight, it names three things in the story, each on screen:

- **Ida's X.** A woman who cannot read makes her mark, and the witness writes "Ida Pruitt, her mark" around it (intro panel 2's band, `panel.a3.carbon`'s band). The witness is Augie, so the title is his guilt without his name in it.
- **The Hill's mark on Dot.** "Ten years of names. Some marked for the Hill. Hers, too." (Act 1's closing, every run).
- **Dot's own mark.** "She drew a mark I never taught her." (Tuesday, the Jungle, every run).

It has no number and no pun on the cards. One card did share the word: the grifter's *Mark* (`content-noir/src/cards/grifter.ts:49` on `yard-join`, `:41` on the trunk), in the player's deck, the same kind of clash as "my hand", if milder. It becomes *Size Him Up*; its id, effect and picture stay. Rule 192's countless chips (*Amphibious*, *Diving Dress*), which story v2 called marks, are *traits* in the rules, the glossary and their tooltips. Then "mark" on screen means only an X, a chalk sign (Tuesday's marks) or the Hill's choosing, and no card, relic or screen reads it as a joke. *Marked Bill* keeps "marked" in its crime sense.

The wiki tags each of the game's own terms with the title. It wrote "<title>'s own.", which would read "Her Mark's own.", a possessive of "mark"; it says "Only in Her Mark.", and no glossary term links a word inside the title (`wiki/src/glossary.ts`, `familiarLine` and `findTerms`).

Alone on the shelf's plate or a browser tab, two words can read like the romances the search found (*His Mark*, the jam game). Everywhere a player first meets it, it stands over "Harrow, 1931" (the title screen) or over the shelf's line with the noir cover. If the owner reads it as a romance, *What I Signed* is the fallback: the black line's last three words, clashing with nothing.

One more reading comes free: in crime slang a mark is a con's target. Dot is a pickpocket, and the Ragman was her mark when she lifted his book. It is true in the story and played straight, so it adds to the title and does not undercut it.

## The search

Searches of the web, IMDb, Steam, Goodreads and Amazon, for each title as an exact phrase.

| Title | What was found | Ruling |
|---|---|---|
| ***Her Mark*** | Searched 2026-12-07 and again 2026-12-08. One exact use: *Her Mark*, a free browser visual novel made in Godot for inkJam 2022 by Cassie Soliday, Dom Parker and Giannis G. Georgiou ("A bounty hunter falls for her mark in this cozy LGBTQ+ romcom fantasy adventure"), with one rating on itch.io. No film, novel, show or Steam game of that name. Near titles, none the same: *Making Her Mark* (a YA mystery, 2017), *His Mark* (Aria Cole, a romance, 2020), several films called *The Mark*, *Her Story* (Sam Barlow, 2015) and *Her Name* (2025). | **Stands.** The one prior use is a jam game few players would know, in another genre, and its "mark" is the con's target, not a signature. |
| *What I Signed* | No film, novel, game or song of that name. | Not needed. It is the black beat's last three words and would say the same thing, but as a clause it reads as half a sentence on a shelf. |

*Witness My Hand* (the hook's own pick) was dropped by the maintainer's decision: in a deckbuilder "my hand" is the cards held, and a pun over a straight story is the wink the owner objected to (BRIEF 5.14).

## The words

**The title screen** (`client/src/shared/theme/skin-a.ts`, `title`):

> HYPERDRAFT YARD
> **Her Mark**
> Harrow, 1931

The tab reads "Her Mark · Extra loose · `commit`" on every screen, Credits reads "HYPERDRAFT YARD: Her Mark", and every wiki page's header reads Her Mark.

**The shelf's one line** (`frontend/src/roguelike/shelf.ts`, 25 words):

> Harrow, 1931. A laundress who can't read brings an ex-cop the paper that sold her daughter. His name is on it. A noir detective deckbuilder.

The shelf's plate reads "1 game on the shelf · Her Mark", and the path is `/roguelike/noir/`.

## Sources

- [Her Mark, itch.io](https://giannisg.itch.io/her-mark)
- [His Mark, Aria Cole, on Margins](https://margins.app/his-mark/w/29718d4b5f554fd79878580bbc11eefb)
- [Her Name, Steam](https://store.steampowered.com/app/2143760/Her_Name)
- [Her Story, Steam](https://store.steampowered.com/app/368370)
- [Making Her Mark, on Margins](https://margins.app/making-her-mark/w/99776bd575e84eb0aa4b721cd832192b) (as `hook-augie.md` found it)
