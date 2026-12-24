// The examples in the game's words (packages/wiki/src/examples.ts `ExampleWords`, `ExampleStyle`; W1 r1 p1, looker-rules
// F2, looker-screen 1: the example pages printed the scripts' payloads, labels and empty checks). Each module check of an
// example (examples/) is said as the screen shows it, a Work as the turn's act, and every thing by the name the screen
// gives it. The course's and the noise's events are left to the narration above them, which says what happened in the
// game's own lines; the build runs every check whether or not it is said here.

import type { Json, MechCheck } from "../../../packages/core/src/index.ts";
import type { ExampleMoment, ExampleStyle, ExampleWords, ModuleAct } from "../../../packages/wiki/src/examples.ts";
import { sizes } from "../mechanics/course/who.ts";
import { levelName, tierName } from "../mechanics/course/words.ts";
import { NOISE_TUNING } from "../mechanics/noise/tuning.ts";

type Obj = { readonly [key: string]: Json };
const isObj = (j: Json | null | undefined): j is Obj => typeof j === "object" && j !== null && !Array.isArray(j);

/** The value at a dotted path into a module's view ("blocks.2.stands.name"), or null. */
function at(j: Json | null, path: string): Json | null {
  let here: Json | null = j;
  for (const key of path.split(".")) {
    if (Array.isArray(here)) here = (here as readonly Json[])[Number(key)] ?? null;
    else if (isObj(here)) here = here[key] ?? null;
    else return null;
  }
  return here;
}

const listed = (xs: readonly string[]): string => (xs.length <= 1 ? (xs[0] ?? "") : `${xs.slice(0, -1).join(", ")} and ${xs.at(-1)}`);
const oneOf = (name: string): string => (/^The /.test(name) ? name : `${/^[AEIOU]/.test(name) ? "an" : "a"} ${name}`);
const block = (i: number | string): string => `block ${Number(i) + 1}`;

/** A row typed as the course takes it ("{PickA}@3,{BraceA}@0"), each card by its name at its block, left to right. */
function rowSaid(payload: string, m: ExampleMoment): string[] {
  return [...payload.matchAll(/\{([^}]+)\}@(\d+)/g)]
    .map((x) => ({ card: m.card(x[1]!), at: Number(x[2]) }))
    .sort((a, b) => a.at - b.at)
    .map((x) => `${x.card} on ${block(x.at)}`);
}

/** The thing standing on a block, by name, as the view shows it. */
const standing = (m: ExampleMoment, i: string): string => {
  const name = at(m.shown, `blocks.${i}.stands.name`);
  return typeof name === "string" ? `The ${name} on ${block(i)}` : `The thing on ${block(i)}`;
};

/** A foe of the course's view by its place in the line: by the name the example's screen gives it. */
function foe(m: ExampleMoment, i: string): string {
  const uid = at(m.shown, `foes.${i}.uid`);
  const named = typeof uid === "number" ? m.enemy(uid) : null;
  const name = at(m.shown, `foes.${i}.name`);
  return named ?? (typeof name === "string" ? name : `foe ${Number(i) + 1}`);
}

/** What the course shows at a path, as a sentence. */
function courseShown(path: string, is: Json, m: ExampleMoment): string | null {
  const blockAt = /^blocks\.(\d+)\.(.+)$/.exec(path);
  if (blockAt !== null) {
    const [, i, what] = blockAt as unknown as [string, string, string];
    switch (what) {
      case "free":
        return `${block(i).replace(/^b/, "B")} is ${is === true ? "free" : "taken"}.`;
      case "face":
        return is === true ? `${block(i).replace(/^b/, "B")} is where the ore is dug.` : `${block(i).replace(/^b/, "B")} is not where the ore is dug.`;
      case "rime":
        return `${block(i).replace(/^b/, "B")} is ${is === true ? "frozen" : "not frozen"}.`;
      case "stands":
        return is === null ? `Nothing stands on ${block(i)}.` : isObj(is) && typeof is["name"] === "string" ? `${is["name"]} stands on ${block(i)}.` : null;
      case "stands.name":
        return is === null ? `Nothing stands on ${block(i)}.` : `${String(is)} stands on ${block(i)}.`;
      case "stands.health":
        return `${standing(m, i)} has ${String(is)} health.`;
      case "stands.n":
        return `${standing(m, i)} has reached ${String(is)}.`;
      case "stands.flat":
        return `${standing(m, i)} ${is === true ? "is down" : "stands up"}.`;
      default:
        return null;
    }
  }
  const foeAt = /^foes\.(\d+)\.(lit|front)$/.exec(path);
  if (foeAt !== null) {
    const who = foe(m, foeAt[1]!);
    return foeAt[2] === "lit" ? `${who} is ${is === true ? "lit" : "in the dark"}.` : `${who} is ${is === true ? "the front foe" : "not the front foe"}.`;
  }
  const beside = /^beside\.(\d+)\.name$/.exec(path);
  if (beside !== null) return is === null ? "Nothing stands beside the blocks." : `${String(is)} stands beside the blocks.`;
  switch (path) {
    case "len":
      return `There are ${String(is)} blocks.`;
    case "lit":
      return is === true ? "Every foe is lit." : "Not every foe is lit.";
    case "lights":
      return `Lights lit: ${String(is)}.`;
    case "dug":
      return `Ore dug this fight: ${String(is)}.`;
    case "loose":
      return `Ore shaken loose this fight: ${String(is)}.`;
    case "seam.ore":
      return is === 0 ? "The seam holds no ore." : `The seam holds ${String(is)} ore.`;
    case "seam.metal":
      return `The seam's ore is ${tierName(Number(is))}.`;
    default:
      return null;
  }
}

/** An arrival as the noise's view shows it: "a Starving Wolf of size 2, with 21 health". */
function arrivalSaid(a: Json | null): string | null {
  if (!isObj(a)) return null;
  return `${oneOf(String(a["name"]))} of size ${String(a["level"])}, with ${String(a["hp"])} health`;
}

/** What the noise shows at a path, as a sentence. */
function noiseShown(path: string, is: Json, m: ExampleMoment): string | null {
  const told = /^told\.(\d+)(?:\.(.+))?$/.exec(path);
  if (told !== null) {
    const which = told[1] === "0" ? "The first thing on its way" : "The next thing on its way";
    switch (told[2]) {
      case undefined:
        return is === null ? (told[1] === "1" ? "Only one thing is on its way." : "Nothing is on its way.") : `${which}: ${arrivalSaid(is) ?? ""}.`;
      case "name":
        return `${which} is ${oneOf(String(is))}.`;
      case "level":
        return `${which} comes at size ${String(is)}.`;
      case "hp":
        return `${which} has ${String(is)} health.`;
      case "turns":
        return `${which} comes in ${is === 1 ? "next turn" : `in ${String(is)} turns`}.`;
      default:
        return null;
    }
  }
  const next = /^next\.(name|level|hp)$/.exec(path);
  if (next !== null) {
    const what = next[1] === "name" ? `is ${oneOf(String(is))}` : next[1] === "level" ? `wakes at size ${String(is)}` : `has ${String(is)} health`;
    return `What sleeps by the seam ${what}.`;
  }
  switch (path) {
    case "heard": {
      const of = at(m.shown, "of");
      return `${String(is)}${typeof of === "number" ? ` of ${of}` : ""} noise is heard toward the next time the dark hears you.`;
    }
    case "of":
      return `The dark hears you at every ${String(is)} noise.`;
    case "marks":
      return is === 0 ? "The dark has not heard you yet." : `The dark has heard you ${is === 1 ? "once" : is === 2 ? "twice" : `${String(is)} times`}.`;
    case "wakesAt":
      return `What sleeps by the seam wakes the ${["", "first", "second", "third", "fourth", "fifth"][Number(is)]} time the dark hears you.`;
    case "level":
      return `What wakes now comes at size ${String(is)}.`;
    case "carried":
      return is === 0 ? "The act's noise makes nothing bigger here." : `The act's noise makes what wakes here ${sizes(Number(is))} bigger.`;
    case "owed":
      return is === null ? "Nothing waits behind a braced door." : `Behind the braced door: ${arrivalSaid(is) ?? "something"}.`;
    case "next":
      return is === null ? "Nothing sleeps by the seam any more." : `By the seam sleeps ${arrivalSaid(is) ?? "something"}.`;
    case "told":
      return Array.isArray(is) && is.length === 0 ? "Nothing is on its way." : null;
    default:
      return null;
  }
}

/** Ore by metal (`{ "2": 7 }`), as the pack holds it. */
function oreSaid(is: Json): string {
  if (!isObj(is)) return "no ore";
  const held = Object.entries(is).filter(([, n]) => typeof n === "number" && n > 0);
  return held.length === 0 ? "no ore" : listed(held.map(([metal, n]) => `${String(n)} ${tierName(Number(metal))} ore`));
}

/** What the course or the noise keeps for the run at a path, as a sentence. */
function carriedSaid(id: string, path: string, is: Json): string | null {
  if (id === "course") {
    if (path === "ore") return `The pack holds ${oreSaid(is)}.`;
    const metal = /^ore\.(\d+)$/.exec(path);
    if (metal !== null) return `The pack holds ${String(is)} ${tierName(Number(metal[1]))} ore.`;
    if (path === "free") return is === 0 ? "The forge owes no free raise." : `The forge owes ${String(is)} free ${is === 1 ? "raise" : "raises"}.`;
    return null;
  }
  if (id === "noise") {
    if (path === "count") return `The act's count holds ${Number(is) / NOISE_TUNING.unit} noise.`;
    if (path === "act") return `The count is Act ${String(is)}'s.`;
  }
  return null;
}

/** A forecast's fire (`PickW@1:8`, `x2` for a second fire): the card by its name, its block, the tier it fires at. */
function fireSaid(fire: string, m: ExampleMoment): string {
  const f = /^(.+)@(\d+):(\d+)(?:x(\d+))?$/.exec(fire);
  if (f === null) return fire;
  const again = f[4] === undefined ? "" : ` (time ${f[4]})`;
  return `${m.card(f[1]!)} on ${block(f[2]!)} at ${levelName(Number(f[3]))}${again}`;
}

/** Each module check of delve's examples in the game's words; a module's events are the narration's. */
export const exampleWords: ExampleWords = (c: MechCheck, m: ExampleMoment): string | null => {
  switch (c.check) {
    case "observed":
      return c.id === "course" ? courseShown(c.at, c.is, m) : c.id === "noise" ? noiseShown(c.at, c.is, m) : null;
    case "carried":
      return carriedSaid(c.id, c.at, c.is);
    case "events":
      return null;
    case "tier":
      return `${m.card(c.card)} is ${levelName(c.is)}.`;
    case "forecast": {
      const row = listed(rowSaid(c.payload, m));
      if (c.fires.length === 1 && c.fires[0] === "refused") return `With ${row}, the forecast shows nothing: that row cannot be laid.`;
      return `With ${row}, the forecast shows the Work activate ${listed(c.fires.map((f) => fireSaid(f, m)))}.`;
    }
    case "refused": {
      const row = listed(rowSaid(c.payload, m));
      return c.is === null ? `You may lay ${row}.` : `You may not lay ${row}: ${c.is.replace(/\.$/, "")}.`;
    }
    case "can":
    case "offered":
    case "inDeck":
      return null;
  }
};

/** A Work as the turn's act, and a raise at the forge, as a player does them. */
function actSaid(a: ModuleAct, m: ExampleMoment): string | null {
  if (a.do === "endTurn") {
    const row = rowSaid(a.payload, m);
    return row.length === 0 ? "End the turn with no card laid." : `End the turn with ${listed(row)}.`;
  }
  // A stop entered or a scene said between fights: Delve! has neither act.
  if (!("payload" in a)) return null;
  const raise = /^raise:\{([^}]+)\}$/.exec(a.payload);
  return raise === null ? null : `At the forge, raise ${m.card(raise[1]!)}.`;
}

/**
 * How the examples name things: as the screens do, a Work by its row, and the chassis's pile of cards out of play by what
 * holds them here (LN40: what stands on the course is no "Exhausted" card).
 */
export const exampleStyle: ExampleStyle = {
  act: actSaid,
  shown: true,
  piles: { exhausted: "Standing, or gone for the fight" },
};
