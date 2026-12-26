// What each ship strikes us with, and what it takes things with. Everybody has a shield, and only what is slow gets through
// one: so they come in close and strike, with iron and edges, and nothing is shot (asked for by the lead, 2026-12-23).
// None of them has a hand, an arm or a claw: hands are ours.

export type Weapon = "ram" | "hammer" | "saw" | "press" | "guillotine" | "weight" | "lance" | "drill" | "blade" | "shears" | "missile";
export type Takes = "hook" | "magnet" | "scoop" | "net" | "noose";

const STRIKE: Readonly<Record<Weapon, readonly string[]>> = {
  ram: ["picket", "muster", "usualChannels", "everythingInItsPlace", "station", "sentence", "talok"],
  hammer: ["ram", "bouncer", "pressBoat", "bosun", "thankYouForWaiting"],
  saw: ["grinder", "handsToYourself", "boom"],
  press: ["capstan", "lighter", "ifEveryoneDidThat", "oyster", "weDontDoThatHere"],
  guillotine: ["seenAndNotHeard", "turretA", "turretB", "turretC", "turretD", "knowYourStation", "monitor"],
  weight: ["bailiff", "wrecker", "lightsOutAtNine"],
  lance: ["kettle", "greaser", "pigeon", "properDistance", "duellist"],
  drill: ["limpet", "clerk", "tick"],
  blade: ["leastSaid", "porter", "wipeYourFeet", "orchard", "glasshouse"],
  shears: ["cutter"],
  missile: ["tagalong", "fireship", "loft"],
};
const TAKE: Readonly<Record<Takes, readonly string[]>> = {
  hook: ["bailiff", "chain"],
  magnet: ["wrecker"],
  scoop: ["lighter", "ifEveryoneDidThat", "relief"],
  net: ["bumboat"],
  noose: ["limpet", "pressBoat"],
};
/** Those with no hold: what they took stays in the tool, whichever it is. */
export const NO_HOLD: readonly string[] = ["relief"];
/** Those that never strike us. */
export const UNARMED: readonly string[] = ["bumboat", "hospital", "cable", "chain", "relief", "blockship", "appeal"];

const by = <T extends string>(all: Readonly<Record<T, readonly string[]>>): ReadonlyMap<string, T> => new Map((Object.keys(all) as T[]).flatMap((w) => all[w].map((id) => [id, w] as const)));
const WEAPON = by(STRIKE), TAKES = by(TAKE);
/** On trial (asked for so, 2026-12-23): the corvettes of the Melk have no tool on them, they come in and bite. `?her=old` gives them their tools back. */
const BITES: ReadonlySet<string> = new URLSearchParams(globalThis.location?.search ?? "").get("her") === "old" || typeof document === "undefined" ? new Set() : new Set(["capstan", "picket", "grinder", "bailiff", "tagalong", "bumboat", "wrecker", "limpet", "fireship", "seenAndNotHeard", "ifEveryoneDidThat", "handsToYourself", "usualChannels", "clerk", "muster", "ram", "lighter"]);
/** Whether the new look is on, and whether a ship of this kind is one of its own. */
export const NEW_LOOK = BITES.size > 0;
export const isOfNewLook = (kind: string): boolean => BITES.has(kind);
/** What a kind of ship strikes with; null for one that does not, and for one that is not known. */
export const weaponOf = (kind: string): Weapon | null => { const w = WEAPON.get(kind) ?? null; return w !== null && BITES.has(kind) ? "ram" : w; };
/** Of those the ones whose tool is a part of the painted ship. */
const SHOWS_IT: ReadonlySet<string> = new Set(["bailiff", "bumboat", "wrecker", "ifEveryoneDidThat"]);
/** What it takes something of ours with, or stops it with; null: it takes nothing. */
export const takesOf = (kind: string): Takes | null => (BITES.has(kind) && !SHOWS_IT.has(kind) ? null : (TAKES.get(kind) ?? null));
