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

/** The scenes between the acts, each as the run comes to the first row of the next. */
export const SCENES: readonly RowScene[] = [{ id: "to-hasp", act: 2 as ActNo, row: 0, panels: [...SOLD, ...HASP] }];
/** What the run ends on while the act named is its last. */
export const endingOf = (act: number): readonly EndingSlot[] => (act === 1 ? SOLD : []);

const BOSSES: readonly (readonly [string, string])[] = [["stag", "the Stag"], ["wallfish", "the Wallfish"], ["hornet", "the Hornet"]];
export const FLAGS: Readonly<Record<FlagId, FlagDef>> = Object.fromEntries(BOSSES.map(([id, name]) => [brokeFlag(id), { id: brokeFlag(id), meaning: `she broke ${name}` }]));
