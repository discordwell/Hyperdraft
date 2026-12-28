// The story as it is told between the fights: pictures, most of them without a word. The opening; what comes of each boss
// she breaks; the way into the next act; the end. A scene knows which boss it was (a flag, set as the fight closes:
// mechanics/road.ts), so the picture is of that one.
//
// 2026-12-23, the lead: the lines here are his, word for word, and what has no line is told by its picture. A new one has
// to tell a player something true that they want and cannot see. Six weeks is the road: 45 stops, a stop a day.
// 2026-12-27: to whoever knew nothing of it a step was missing here and there; each such line stands beside his. His first one
// had her soft "for three days", and in a fight she is out and hard in the same turn: it says no time now.

import type { ActNo, CaseDef, EndingSlot, FlagDef, FlagId, IntroData, Line, PersonDef, RowScene, Speaker } from "../../../packages/core/src/index.ts";
import type { PersonId } from "./people.ts";
import { PEOPLE } from "./people.ts";

export const INTRO: IntroData = {
  who: "Dame Gunnora Tull", doing: "going to stop the man who has been her for eleven years, before he has the King’s shell too",
  screens: [
    { picture: "scene/open-1", lines: ["When you outgrow your shell you climb out of it, and you’re soft. Somebody has to mind the door."] },
    { picture: "scene/open-2", lines: ["Perkin Loy minded mine. He unlocked it, and walked out in my shell.", "It’s taken me eleven years to grow another."] },
    { picture: "scene/open-3", lines: ["He’s been Dame Gunnora Tull for eleven years. They say I’ve improved."] },
    { picture: "scene/open-4", lines: ["That’s the King, with the town on his back. Dame Gunnora Tull minds his door.", "In six weeks the King climbs out of his, and Perkin Loy will be minding the door. He’ll have that one too, unless I stop him."] },
  ],
};

/** The people as the engine names a line's speaker. */
export const SPEAKERS = Object.fromEntries(Object.entries(PEOPLE).map(([id, p]) => [id, { id, name: p.name }])) as unknown as Readonly<Record<string, PersonDef>>;

const who = (id: PersonId | "her"): Speaker => (id === "her" ? { by: "augie" } : ({ by: "person", person: id } as unknown as Speaker));
type Said = readonly [who: PersonId | "her", says: string];
const line = ([by, says]: Said): Line => ({ who: who(by), says });
type Shown = { readonly panel: string; readonly says: readonly [] | readonly [Said] | readonly [Said, Said] };
const shown = ({ panel, says }: Shown, when: EndingSlot[0]["when"] = []): EndingSlot[0] => ({ when, panel, says: says.map(line) as unknown as readonly [Line] });

export const brokeFlag = (boss: string): FlagId => `broke_${boss}` as FlagId;
/** One picture for each boss it could have been, all with the same words or none; where they name it, with its own. Of a boss that has none here nothing is told: no picture, rather than another's. */
const byBoss = (of: readonly (readonly [boss: string, panel: string, name?: string])[], says: Shown["says"] | ((name: string) => Shown["says"]) = []): EndingSlot =>
  of.map(([boss, panel, name = ""]) => shown({ panel, says: typeof says === "function" ? says(name) : says }, [{ cond: "flag", flag: brokeFlag(boss), set: true }])) as unknown as EndingSlot;

/** After the boss of Hanger Wood, whichever it was: the dealer has its shell on his cart, and Loy tries it on. */
const SOLD: readonly EndingSlot[] = [
  byBoss([["stag", "scene/sold-stag"], ["wallfish", "scene/sold-wallfish"], ["hornet", "scene/sold-hornet"], ["dor", "scene/sold-dor"], ["forty_legs", "scene/sold-forty-legs"]], [["pask", "Dame Gunnora Tull has sent the cart for it."]]),
  byBoss([["stag", "scene/loy-stag", "The Stag"], ["wallfish", "scene/loy-wallfish", "The Wallfish"], ["hornet", "scene/loy-hornet", "The Hornet"], ["dor", "scene/loy-dor", "The Dor"], ["forty_legs", "scene/loy-forty-legs", "Forty-legs"]], (name) => [["loy", `${name}. I’ll wear this one.`]]),
];

/** The way into Hasp. What Loy says on the floor at the very end answers this. */
const HASP: readonly EndingSlot[] = [[shown({ panel: "scene/hasp", says: [["her", "Have you a room without a door?"], ["cheale", "Not in Hasp."]] })]];

/** After the boss of Hasp: Loy wears that one too, and the road goes on over the King's Acres. */
const KING: readonly EndingSlot[] = [
  byBoss([["number_nine", "scene/loy-nine", "Number Nine"], ["robber", "scene/loy-robber", "The Robber"], ["victualler", "scene/loy-victualler", "The Victualler"], ["upholsterer", "scene/loy-upholsterer", "The Upholsterer"], ["porter", "scene/loy-porter", "The Porter"]], (name) => [["loy", `${name}. I’ll wear this one too.`]]),
  [shown({ panel: "scene/acres", says: [["her", "There’s the King. He’s splitting already, and that’s Loy at the door."]] })],
];

/** The King's door, before the last fight. */
const DOOR: readonly EndingSlot[] = [[shown({ panel: "scene/door", says: [] })]];

/** What Loy says in the last fight: as he climbs into her old shell, and on the floor with nothing on, before her last turn. */
export const LOY = {
  hers: "This one’s yours. I’ve looked after it.",
  floor: "I’ve not slept behind a door since, ma’am.",
  /** On End turn, on the turn after: a player who had beaten him found nowhere on the page that it was theirs to choose (2026-12-28). */
  go: "Let Loy go",
} as const;

/** How the last fight ended: she hit him, or she ended her turn and he put the gauntlet down and went. The fight sets one (`setFlag`). */
export const LEFT = { dead: "loy_dead" as FlagId, alive: "loy_left" as FlagId } as const;
const went = [{ cond: "flag", flag: LEFT.alive, set: true }] as const;
/** The King comes out, and asks after Loy where he walked out past him; she minds the door; and what they say of her. Nothing before it hints that Loy can be let go. */
const ENDS: readonly EndingSlot[] = [
  [shown({ panel: "scene/king-out", says: [["king", "Who was that, going out?"], ["her", "My squire."]] }, went), shown({ panel: "scene/king-alone", says: [] })],
  [shown({ panel: "scene/minds-alone", says: [["her", "I’m minding the King’s door myself this time."]] })],
  [shown({ panel: "scene/gone-off", says: [["her", "I’m Dame Gunnora Tull again. They say I’ve gone off."]] })],
];

/** The scenes on the road: the way into each act after the first, as the run comes to its first row, and the King's door, on the row of his. */
const WAYS: readonly RowScene[] = [
  { id: "to-hasp", act: 2 as ActNo, row: 0, panels: [...SOLD, ...HASP] },
  { id: "to-king", act: 3 as ActNo, row: 0, panels: KING },
  { id: "door", act: 3 as ActNo, row: 14, panels: DOOR },
];
/** The scenes of a run that has so many acts. */
export const scenesOf = (acts: number): readonly RowScene[] => WAYS.filter((w) => w.act <= acts);
/** What a run of so many acts ends on. */
export const endingOf = (acts: number): readonly EndingSlot[] => (acts === 1 ? SOLD : acts === 2 ? KING : ENDS);

/** Hard fights of the third act that are flagged as its bosses are. */
const HARD: readonly (readonly [string, string])[] = [["kings_tongue", "The King’s Tongue"], ["dowager_1", "The Dowager"], ["king_at_nineteen", "The King at Nineteen"]];
/** The flags of a game with these fights: each boss on the way has one, whoever it is. */
export const flagsOf = (fights: readonly CaseDef[]): Readonly<Record<FlagId, FlagDef>> => Object.fromEntries([
  ...[...fights.filter((c) => c.tier === "boss" && c.act < 3).map((c) => [c.enemies[0]!.enemy as string, c.name] as const), ...HARD].map(([id, name]) => ({ id: brokeFlag(id), meaning: `she broke: ${name}` })),
  { id: LEFT.dead, meaning: "she hit Perkin Loy with nothing on him" }, { id: LEFT.alive, meaning: "she let Perkin Loy go" },
].map((f) => [f.id, f]));
