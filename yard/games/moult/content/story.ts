// The story as it is told between the fights: pictures with a line or two each. The opening; what comes of each boss
// she breaks; the way into the next act. A scene knows which boss it was (a flag, set as the fight closes:
// mechanics/road.ts), so the next run is told another one.
//
// Dame Gunnora Tull speaks in the opening, and as little as she can after that. Loy is always grateful.

import type { ActNo, EndingSlot, FlagDef, FlagId, IntroData, Line, PersonDef, RowScene, Speaker } from "../../../packages/core/src/index.ts";
import type { PersonId } from "./people.ts";
import { PEOPLE } from "./people.ts";

/** Four pictures and forty words. */
export const INTRO: IntroData = {
  who: "Dame Gunnora Tull", doing: "going to see the man who has been her for eleven years",
  screens: [
    { picture: "scene/open-1", lines: ["You outgrow a shell. You climb out and lie soft three days. Somebody minds the door."] },
    { picture: "scene/open-2", lines: ["Perkin Loy minded mine."] },
    { picture: "scene/open-3", lines: ["He’s been Dame Gunnora Tull eleven years. They say I’ve improved."] },
    { picture: "scene/open-4", lines: ["The King climbs out Friday. I’m on the door, apparently."] },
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
const after = (boss: string, s: Shown): EndingSlot[0] => shown(s, [{ cond: "flag", flag: brokeFlag(boss), set: true }]);
/** One picture for each boss it could have been; the first is told where none is known. */
const byBoss = (of: readonly (readonly [boss: string, s: Shown])[]): EndingSlot => [...of.map(([boss, s]) => after(boss, s)), shown(of[0]![1])] as unknown as EndingSlot;

/** After the boss of Hanger Wood: the dealer has it on his cart, and has sold it. */
const SOLD: readonly EndingSlot[] = [
  byBoss([
    ["stag", { panel: "scene/sold-stag", says: [["pask", "No cracks. I’ve one customer for no cracks, and she’s sent the cart."]] }],
    ["wallfish", { panel: "scene/sold-wallfish", says: [["pask", "You left the door on it. She’ll go another shilling for that. She always asks about the door."]] }],
    ["hornet", { panel: "scene/sold-hornet", says: [["pask", "There’s no weight in it. I said so. Dame Gunnora said she’d pay by the yard."]] }],
  ]),
  byBoss([
    ["stag", { panel: "scene/loy-stag", says: [["loy", "Thank you, ma’am. I could never have managed the big ones. You still drop your left."]] }],
    ["wallfish", { panel: "scene/loy-wallfish", says: [["loy", "It’s very roomy, ma’am, thank you. I do hope you’re sleeping."]] }],
    ["hornet", { panel: "scene/loy-hornet", says: [["loy", "I’ve never had wings, ma’am. I’m much obliged. Mind your left in Hasp, it’s all corners."]] }],
  ]),
];

/** The way into Hasp. */
const HASP: readonly EndingSlot[] = [
  [shown({ panel: "scene/hasp", says: [["cheale", "Three days, in advance. No beasts, and no screaming after ten. You’ll want a good lock."], ["her", "Have you one without a door?"]] })],
  [shown({ panel: "scene/yard", says: [["cheale", "That’s the yard. It’s the same price."]] })],
];

/** After the boss of Hasp: what the landlady has to say about it, who is wearing it, and where the road goes from there. */
const KING: readonly EndingSlot[] = [
  byBoss([
    ["number_nine", { panel: "scene/left-nine", says: [["cheale", "Forty-three years it had that room, and never once came down to breakfast. Dame Gunnora’s taken it, with the door."]] }],
    ["robber", { panel: "scene/left-robber", says: [["cheale", "Those are my spoons, and those are Thirty’s trousers. The rest went off on two carts. Dame Gunnora signed for it."]] }],
    ["victualler", { panel: "scene/left-victualler", says: [["cheale", "He had fourteen of mine over the winter and never settled up. I’ve kept the copper. Dame Gunnora wanted the rest."]] }],
  ]),
  byBoss([
    ["number_nine", { panel: "scene/loy-nine", says: [["loy", "It comes with a door, ma’am. I’ve had the lock taken off. I thought you’d want to know."]] }],
    ["robber", { panel: "scene/loy-robber", says: [["loy", "Nobody’s touched me since Tuesday, ma’am. They can’t reach. I’d no idea it was so quiet."]] }],
    ["victualler", { panel: "scene/loy-victualler", says: [["loy", "He spoke very highly of you, ma’am. He said you were nearly done."]] }],
  ]),
  [shown({ panel: "scene/acres", says: [["walkelin", "That’s him. Mine’s the bit with the cow on it. You wouldn’t think, to look at it, that he was getting up."]] })],
];

/** The way into each act after the first, told as the run comes to the act's first row. */
const WAYS: readonly RowScene[] = [
  { id: "to-hasp", act: 2 as ActNo, row: 0, panels: [...SOLD, ...HASP] },
  { id: "to-king", act: 3 as ActNo, row: 0, panels: KING },
];
/** The scenes of a run that has so many acts. */
export const scenesOf = (acts: number): readonly RowScene[] => WAYS.filter((w) => w.act <= acts);
/** What a run of so many acts ends on. */
export const endingOf = (acts: number): readonly EndingSlot[] => (acts === 1 ? SOLD : acts === 2 ? KING : []);

const BOSSES: readonly (readonly [string, string])[] = [["stag", "the Stag"], ["wallfish", "the Wallfish"], ["hornet", "the Hornet"], ["number_nine", "Number Nine"], ["robber", "the Robber"], ["victualler", "the Victualler"]];
export const FLAGS: Readonly<Record<FlagId, FlagDef>> = Object.fromEntries(BOSSES.map(([id, name]) => [brokeFlag(id), { id: brokeFlag(id), meaning: `she broke ${name}` }]));
