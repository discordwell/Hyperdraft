// How long what moves between the fights takes, ms at normal speed: the pages, the replay (beats.tsx) and the sounds
// (audio/cues.ts) read the same numbers. None of it is waited for: a press works at once, and with motion off each is at
// once as it ends.

/** The cards of a hand are written on the page from the left, one so long after another, each in so long: five of them in less than half a second. */
export const INTO_HAND = { apart: 45, ms: 200 } as const;
/** On the road from one stop to the next: so many steps in so long. */
export const WALK_MS = 290, WALK_STEPS = 3;
/** An act's map grows from its foot up, the first time it is seen. */
export const GROWS_MS = 900;
/** A thing she takes on its way to the bar, and the bar's number as it lands; the replay holds the page for both. */
export const TAKES_MS = { goes: 300, lands: 120 } as const;
/** An answer at an event: what it takes goes, then what it gives comes, and the bar's number as it lands; the replay holds the page for all of it. */
export const TRADES = { pays: 180, gets: 240, lands: 80 } as const;
/** A card she takes after a fight is written into her entry (hers.tsx): the pen, then the colour in its initial, and it stands there a moment. The replay holds the page for all of it. */
export const WRITES = { pen: 400, paint: 100, stands: 60 } as const;
export const WRITES_MS = WRITES.pen + WRITES.paint + WRITES.stands;
/** The pearls it paid: the first rises after so long, when the leaf is off what lies there, the next so long after it, each so long on the way; and how long the purse counts. Each is seen by itself, up to `most`; the rest go in with the last. */
export const PEARL = { most: 8, after: 300, apart: 55, goes: 440, counts: 320 } as const;
/** What she pays goes over the page to the dealer: each pearl so long on the way, as far apart as those she is paid. */
export const PAYS_MS = 360;
export const pearlsSeen = (n: number): number => Math.min(PEARL.most, Math.abs(n));
/** A jar that lay in a fight's litter goes to its place on the bar once the pearls are in: it rises after so long, the next so long after it, each so long on the way. */
export const JAR = { after: 900, apart: 260, goes: 620, lands: 260 } as const;
/** She sleeps: her eyes shut, dusk falls, her back rises once and falls, the fire sinks, her health goes up; then it is the next day. The replay holds the page for all of it. */
export const SLEEPS = { ms: 1100, dusk: 500, breath: 980, sinks: 620, heals: 280, healing: 560 } as const;
/** A card made better (rewrite.tsx): its old words are scraped off, the new ones written, its frame gilded; it stands there, and goes to the deck. The replay holds the page for all of it. */
export const UPGRADES = { scrape: 250, write: 450, gild: 150, stands: 230 } as const;
export const UPGRADE_MS = UPGRADES.scrape + UPGRADES.write + UPGRADES.gild + UPGRADES.stands + TAKES_MS.goes + TAKES_MS.lands;
/** A card is struck out of the deck at the shop (strikes.ts), or cut out of it like a leaf out of a book at an event (cut.ts), and falls; the replay holds the page for it. */
export const CUTS = { cut: 190, falls: 330 } as const;
/** One picture of the story gives way to the next in its frame; and at the same place only who is in it changes. What each then does is in acts.ts. */
export const PASSES = { ms: 420, same: 130 } as const;
/** An oyster's page has come: it lies there shut, is pulled at after so long, gives after so long, and springs open; then what was in it comes out, one after another. The sound of it (audio/things.ts `oyster.opens`) lets go as it gives. */
export const OPENS = { pulled: 300, gives: 680, springs: 260, comes: 240, apart: 60 } as const;
/** At the foot of the last page a quill draws the run: it sets out as the leaf is off it, and takes so long and so much for each fight, but no longer than so; one longer than the leaf goes by under it, in so long however long it is, stands at its end so long, and goes back to its hardest blow. */
export const DRAWS = { after: 480, least: 260, each: 55, most: 1500, passes: 2500, ends: 450, back: 700 } as const;
