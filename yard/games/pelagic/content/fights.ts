// The fights: each a hunt of its hunter (content/foes.ts) and the kin that come to it, by turn, named by the story's title
// of its scene (bible/story.ts) and marked on the map with its family's mark.
//
// - `kin`: who comes as that turn of hers starts, while fewer than six stand. Turn 1's stand there before her first card.
// - `every`: one more of these as each turn of hers starts, from turn 2 on.
// - `food`: what the fall opens on: the whale's in Carmine's fight, a heap for the Rattails, a few pieces for the Tiger Shark, nothing in any other.
// - `kit`: Carmine's alone, where who comes to the whale stands on Maren's side (content/kit.ts).
// - `deeds`: Bring everyone through and Don't get touched where nothing is said. Win in a crowd is the Blue Shark's, where
//   the story places it. Glim's reads Don't get touched alone, since Whisk is gone there. Carmine's reads none: a deed pays
//   catch, and his fight ends the run.

import type { CaseDef, Json } from "../../../packages/core/src/index.ts";
import { caseId } from "../../../packages/core/src/index.ts";
import { idOf } from "../mechanics/fall/data.ts";
import type { Family, FallCase, FightDeed } from "../mechanics/types.ts";
import { FALL } from "../mechanics/types.ts";
import type { FightKey, Kin } from "./foes.ts";
import { foeId, kinKey } from "./foes.ts";
import { FIGHTS, hunterOf } from "./keys.ts";

/** The food Carmine's fight opens on. */
export const WHALE = 20;

/** Each family's mark on its stop: what the player reads before choosing a fight. */
export const FAMILY_MARK: Readonly<Record<Family, string>> = {
  flashes: "Carmine's pack",
  threads: "stingers",
  teeth: "long teeth",
  lure: "hunters with lights",
  jaws: "big mouths",
  slime: "scavengers",
  legs: "shell and legs",
  eye: "an eye",
};

/** The acts' places, as the act cards name them (bible/story.ts). */
const PLACE = { 1: "The Blue", 2: "The Sparks", 3: "The Bottom" } as const;

type FightSpec = {
  readonly name: string;
  readonly kin: Readonly<Record<number, Kin | readonly Kin[]>>;
  /** One that comes as each turn starts, from turn 2 on. */
  readonly every?: Kin;
  readonly deeds?: readonly FightDeed[];
  readonly food?: number;
  readonly kit?: true;
};
const EVERY: readonly FightDeed[] = ["together", "untouched"];

export const FIGHT_SPECS: Readonly<Record<FightKey, FightSpec>> = {
  // ---- Act 1, the Blue
  "a1-first-stragglers": { name: "Stragglers", kin: { 1: "kin-squid", 3: "kin-squid" } },
  "a1-first-threads": { name: "A Curtain of Threads", kin: { 2: "kin-thread", 4: "kin-thread" } },
  "a1-first-fangs": { name: "A Mouthful of Fangs", kin: {} },
  "a1-barracudinas": { name: "I Counted Six", kin: {} },
  "a1-tiger": { name: "It Eats Anything", kin: {}, food: 3 },
  "a1-gannets": { name: "From Above", kin: {}, every: "kin-gannet" },
  "a1-mackerel": { name: "From Underneath", kin: {} },
  "a1-long": { name: "The Long One", kin: { 1: "kin-thread", 3: "kin-thread", 5: "kin-thread" } },
  "a1-shark": { name: "Blue Shark", kin: {}, deeds: [...EVERY, "crowd"] },
  "a1-biggest": { name: "Carmine's Biggest", kin: { 1: "kin-squid", 2: "kin-squid", 4: "kin-squid", 6: "kin-squid" } },
  "a1-thresher": { name: "Mind the Tail", kin: {} },
  "a1-humpback": { name: "The Closing Ring", kin: {} },
  "boss-1": { name: "Broadbill", kin: {} },
  "boss-1b": { name: "Gloves", kin: { 2: "kin-silky", 3: "kin-silky", 5: "kin-silky" } },
  "boss-1c": { name: "Bull Sea Lion", kin: {} },
  "boss-1d": { name: "Man o' War", kin: { 1: ["kin-mouth", "kin-tentacle", "kin-brood"] } },
  // ---- Act 2, the Sparks
  "a2-first-lamp": { name: "A Little Lamp", kin: { 1: "kin-light", 3: "kin-light" } },
  "a2-first-teeth": { name: "Teeth That Don't Fit", kin: {} },
  "a2-first-cold": { name: "Cold Squid", kin: { 1: ["kin-squid", "kin-squid"], 3: "kin-squid", 4: "kin-squid" } },
  "a2-seal": { name: "Don't Wake It", kin: { 1: "kin-light", 2: "kin-light", 3: "kin-light" } },
  "a2-oarfish": { name: "A Sea Serpent", kin: {} },
  "a2-cookies": { name: "Round Holes", kin: { 1: ["kin-cookie", "kin-cookie"], 2: "kin-cookie", 3: "kin-cookie", 4: "kin-cookie", 5: "kin-cookie" } },
  "a2-blackfish": { name: "One Long Run", kin: {} },
  "a2-fangtooth": { name: "Fangtooth", kin: {} },
  "a2-red": { name: "A Red Light", kin: { 1: ["kin-drawn", "kin-drawn"], 2: "kin-drawn", 3: "kin-drawn", 4: "kin-drawn", 5: "kin-drawn" } },
  "a2-giant": { name: "The Long Arms", kin: {} },
  "a2-swallower": { name: "How Much Bigger?", kin: {} },
  "a2-phronima": { name: "Somebody's Inside", kin: { 1: "kin-barrel" } },
  "boss-2": { name: "Auntie Glim", kin: { 1: "kin-drawn", 2: "kin-drawn", 3: "kin-drawn", 4: "kin-drawn", 5: "kin-drawn", 6: "kin-drawn" }, deeds: ["untouched"] },
  "boss-2b": { name: "Mother Holdfast", kin: {}, deeds: ["untouched"] },
  "boss-2c": { name: "The Flasher", kin: {}, deeds: ["untouched"] },
  "boss-2d": { name: "The Fire Body", kin: {}, deeds: ["untouched"] },
  // ---- Act 3, the Bottom
  "a3-first-slime": { name: "Hagfish", kin: { 1: "kin-hagfish", 2: "kin-hagfish" } },
  "a3-first-shells": { name: "Shell and Legs", kin: { 1: "kin-isopod", 3: "kin-isopod" } },
  "a3-first-frozen": { name: "Frozen Squid", kin: { 1: "kin-squid", 2: "kin-squid", 3: "kin-squid" } },
  "a3-rattails": { name: "They Can Smell It", kin: {}, food: 6 },
  "a3-lizardfish": { name: "Something in the Mud", kin: {} },
  // One each turn, and none after the fifth: they came without end, and a hunt of eight turns or more was lost to them alone
  // (the players' runs, 2026-12-24: 20 health a meeting, three of twenty runs ended there on turns 8, 9 and 10).
  "a3-wavers": { name: "They're Not Waving", kin: { 1: ["kin-waver", "kin-waver"], 2: "kin-waver", 3: "kin-waver", 4: "kin-waver", 5: "kin-waver" } },
  "a3-carrier": { name: "It's Carrying Something", kin: { 1: "kin-sponge" } },
  "a3-unfed": { name: "The One That Hasn't Eaten", kin: {} },
  "a3-spider": { name: "Long Legs", kin: {} },
  "a3-brisinga": { name: "Eleven Arms", kin: {} },
  "a3-goosebeak": { name: "One Breath", kin: {} },
  "a3-phantom": { name: "Four Ribbons", kin: {} },
  "boss-3": { name: "Carmine", kin: { 1: ["kin-pack", "kin-pack"], 5: ["kin-pack", "kin-pack"], 9: ["kin-pack", "kin-pack"] }, deeds: [], food: WHALE, kit: true },
  // More of the whale lies there, since he eats of it as well as hers.
  "boss-3b": { name: "Carmine", kin: { 1: ["kin-pack", "kin-pack"], 5: ["kin-pack", "kin-pack"] }, deeds: [], food: 1.5 * WHALE, kit: true },
  "boss-3c": { name: "Carmine", kin: { 1: ["kin-pack", "kin-pack"], 5: ["kin-pack", "kin-pack"] }, deeds: [], food: WHALE, kit: true },
};

/** A fight's id in the content tables: its key as a content id. */
export const fightId = (key: string) => caseId(idOf(key));

function fightDef(f: (typeof FIGHTS)[number]): CaseDef {
  const spec = FIGHT_SPECS[f.key];
  if (spec === undefined) throw new Error(`no fight for the key ${f.key}`);
  const arrivals = Object.entries(spec.kin).map(([turn, kin]) => [turn, [kin].flat().map((k) => kinKey(k as Kin, f.act))] as const);
  const data: FallCase = {
    deeds: spec.deeds ?? EVERY,
    ...(spec.food === undefined ? {} : { fall: spec.food }),
    ...(spec.kit === undefined ? {} : { kit: spec.kit }),
    ...(spec.every === undefined ? {} : { every: { from: 2, kin: kinKey(spec.every, f.act) } }),
    ...(arrivals.length === 0 ? {} : { arrivals: Object.fromEntries(arrivals) }),
  };
  return {
    id: fightId(f.key),
    name: spec.name,
    mech: { [FALL]: data as unknown as Json },
    act: f.act,
    tier: f.tier,
    street: false,
    place: { plate: `bg/case/${idOf(f.key)}`, mirror: false, ways: [] },
    opening: null,
    people: [],
    enemies: [{ enemy: foeId(hunterOf(f.key)), cast: null, ownStep: null }],
    waves: [],
    scene: { name: PLACE[f.act], pattern: null },
    beats: [],
    optional: null,
    rival: null,
    onClose: [],
    followUps: [],
    ...(f.tier === "boss" ? {} : { marks: [FAMILY_MARK[f.family]] }),
  };
}

/** Every fight, in content/keys.ts's order. */
export const FIGHT_DEFS: readonly CaseDef[] = FIGHTS.map(fightDef);
