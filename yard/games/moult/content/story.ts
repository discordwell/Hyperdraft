// The story as it is told between the fights: pictures with a line or two each. The opening; what comes of each boss
// she breaks; the way into the next act. A scene knows which boss it was (a flag, set as the fight closes:
// mechanics/road.ts), so the next run is told another one.
//
// Dame Gunnora Tull speaks in the opening, and as little as she can after that. Loy is always grateful.

import type { ActNo, EndingSlot, FlagDef, FlagId, IntroData, Line, PersonDef, RowScene, RunView, Speaker } from "../../../packages/core/src/index.ts";
import type { PersonId } from "./people.ts";
import { PEOPLE } from "./people.ts";

/** Four pictures and forty words. */
export const INTRO: IntroData = {
  who: "Dame Gunnora Tull", doing: "going to see the man who has been her for eleven years",
  screens: [
    { picture: "scene/open-1", lines: ["You outgrow your shell and climb out, and for three days you’re soft. Somebody minds the door."] },
    { picture: "scene/open-2", lines: ["Perkin Loy minded mine. He unlocked it, and walked out in my shell."] },
    { picture: "scene/open-3", lines: ["He’s been Dame Gunnora Tull eleven years. They say I’ve improved."] },
    { picture: "scene/open-4", lines: ["On Friday the King climbs out, and Dame Gunnora Tull minds his door. I thought I’d be there."] },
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
  [shown({ panel: "scene/yard", says: [["cheale", "It’s the same price."]] })],
];

/** After the boss of Hasp: what the landlady has to say about it, who is wearing it, and where the road goes from there. */
const KING: readonly EndingSlot[] = [
  byBoss([
    ["number_nine", { panel: "scene/left-nine", says: [["cheale", "Forty-three years it had that room, and never once came down to breakfast. Dame Gunnora’s taken it, with the door."]] }],
    ["robber", { panel: "scene/left-robber", says: [["cheale", "Those are Thirty’s trousers. The rest went off on two carts. Dame Gunnora signed for it."]] }],
    ["victualler", { panel: "scene/left-victualler", says: [["cheale", "He had fourteen of mine over the winter and never settled up. I’ve kept the copper. Dame Gunnora wanted the rest."]] }],
  ]),
  byBoss([
    ["number_nine", { panel: "scene/loy-nine", says: [["loy", "I’ve had the lock taken off, ma’am. I thought you’d want to know."]] }],
    ["robber", { panel: "scene/loy-robber", says: [["loy", "Nobody’s touched me since Tuesday, ma’am. They can’t reach. I’d no idea it was so quiet."]] }],
    ["victualler", { panel: "scene/loy-victualler", says: [["loy", "He spoke very highly of you, ma’am. He said you were nearly done."]] }],
  ]),
  [shown({ panel: "scene/acres", says: [["walkelin", "That’s him. Mine’s the bit with the cow on it. You wouldn’t think, to look at it, that he was getting up."]] })],
];

/** The King's door, before the last fight. He is inside it, by law. */
const DOOR: readonly EndingSlot[] = [
  byBoss([
    ["stag", { panel: "scene/door", says: [["loy", "It’s not locked, ma’am. I know it’s meant to be."]] }],
    ["wallfish", { panel: "scene/door", says: [["loy", "Come in, ma’am. I heard you on the stairs. You’ve still got the bad foot."]] }],
    ["hornet", { panel: "scene/door", says: [["loy", "Is that you, ma’am? I’ve left it on the latch."]] }],
  ]),
];

/** What Loy says in the last fight, for whoever writes it: as each shell goes and he runs for the next, as he climbs into one she has left lying, and on the floor with nothing on, before her last turn. */
export const LOY = {
  runs: ["One moment, ma’am.", "I’ve another somewhere.", "This one’s yours. I’ve looked after it."],
  hers: "You don’t mind, ma’am?",
  floor: "I’ve not slept behind a door since, ma’am.",
} as const;

/** How the last fight ended: she hit him, or she ended her turn and he put the gauntlet down and went. The fight sets one (`setFlag`). */
export const LEFT = { dead: "loy_dead" as FlagId, alive: "loy_left" as FlagId } as const;
const went = [{ cond: "flag", flag: LEFT.alive, set: true }] as const;
/**
 * What the King says when he can: by who had been speaking for him, or, where Loy walked out past him, about that. Then
 * the clerk's book, and what they say of her. The second end is for whoever let him go (a stranger tried it, 2026-12-23):
 * nothing before it hints at it, and nobody in it forgives anybody aloud.
 */
const ENDS: readonly EndingSlot[] = [
  [
    shown({ panel: "scene/king-out", says: [["king", "Who was that, going out?"], ["her", "My squire."]] }, went),
    ...byBoss([
      ["kings_tongue", { panel: "scene/king-out", says: [["king", "What day is it?"], ["her", "Friday."]] }],
      ["dowager_1", { panel: "scene/king-out", says: [["king", "Was that my mother?"], ["her", "Yes."]] }],
      ["king_at_nineteen", { panel: "scene/king-out", says: [["king", "I had one like that."], ["her", "You were nineteen."]] }],
    ]),
  ],
  [
    shown({ panel: "scene/minds-back", says: [["clerk", "Dame Gunnora Tull? I’ve got you down as gone home."], ["her", "I’m back."]] }, went),
    shown({ panel: "scene/minds-alone", says: [["clerk", "Dame Gunnora Tull? I’ve got you down as inside already."], ["her", "I was."]] }),
  ],
  [
    shown({ panel: "scene/letters", says: [["her", "I’m Dame Gunnora Tull again. They say I’ve gone off. My letters are as good as ever."]] }, went),
    shown({ panel: "scene/gone-off", says: [["her", "I’m Dame Gunnora Tull again. They say I’ve gone off."]] }),
  ],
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

const BOSSES: readonly (readonly [string, string])[] = [["stag", "the Stag"], ["wallfish", "the Wallfish"], ["hornet", "the Hornet"], ["number_nine", "Number Nine"], ["robber", "the Robber"], ["victualler", "the Victualler"], ["kings_tongue", "the King’s Tongue"], ["dowager_1", "the Dowager"], ["king_at_nineteen", "the King at Nineteen"]];
export const FLAGS: Readonly<Record<FlagId, FlagDef>> = Object.fromEntries([
  ...BOSSES.map(([id, name]) => ({ id: brokeFlag(id), meaning: `she broke ${name}` })),
  { id: LEFT.dead, meaning: "she hit Perkin Loy with nothing on him" }, { id: LEFT.alive, meaning: "she let Perkin Loy go" },
].map((f) => [f.id, f]));

/** What the dealer says as she comes to his stall: the first of an act's, then the next. Five, for a road has four of his stalls at most. Nobody says anything where she sleeps. */
const STALL: Readonly<Record<number, readonly string[]>> = {
  1: ["Everything’s had one owner.", "It’s all dead. I check.", "A crack’s a third off. Two cracks goes by weight.", "Four pound of that’s glue. I’ve taken it off the price.", "I don’t hold things for people. They don’t come back."],
  2: ["It’s dearer in town. It’s the same stuff.", "I don’t do soft. Soft’s three doors down.", "There’s no whole ones. They go before I’ve got them off the cart.", "They buy by the look here. I still weigh it.", "Seven a pound in, twelve out. The five’s rent."],
  3: ["If you break it, I’ll buy it.", "I’m shut Friday.", "It’ll all be half this on Saturday.", "That’s court plate. A third of it’s paint.", "If it’s still wet, I take that off the weight."],
};
/** What he says at the stall she stands at: he never says a thing twice in a run. */
export function stallSays(run: Pick<RunView, "act" | "map">): string {
  const been = (run.map?.stops ?? []).filter((s) => s.kind === "shop" && s.been === "taken").length;
  return STALL[run.act]?.[Math.max(0, been - 1)] ?? "";
}
