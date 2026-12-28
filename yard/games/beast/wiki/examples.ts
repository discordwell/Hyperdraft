// The sentences under the rules' examples for what the cage and the dares show (packages/wiki/src/examples.ts
// `ExampleWords`): each module check of an example (examples/) said as the screen says it, in the game's words. Every
// check is run by the build whether or not it is said here; one this file has no sentence for is left unsaid, and a
// module's events are left to the narration above them, which says what happened in the game's own lines.

import type { Json, MechCheck } from "../../../packages/core/src/index.ts";
import type { ExampleMoment, ExampleWords } from "../../../packages/wiki/src/examples.ts";

type Obj = { readonly [key: string]: Json };
const isObj = (j: Json | null | undefined): j is Obj => typeof j === "object" && j !== null && !Array.isArray(j);

/** The value at a dotted path into a module's view ("things.0"). */
function at(j: Json | null, path: string): Json | null {
  let here: Json | null = j;
  for (const key of path.split(".")) {
    if (Array.isArray(here)) here = (here as readonly Json[])[Number(key)] ?? null;
    else if (isObj(here)) here = here[key] ?? null;
    else return null;
  }
  return here;
}

const n = (count: number, one: string, many: string): string => `${count} ${count === 1 ? one : many}`;

/** A thing on the board by its index in the cage's view, as the example labels it ("G1"), else by its name. */
function thing(m: ExampleMoment, index: string): string {
  const t = at(m.shown, `things.${index}`);
  if (!isObj(t)) return `thing ${Number(index) + 1}`;
  const label = typeof t["uid"] === "number" ? m.enemy(t["uid"]) : null;
  return label ?? String(t["name"]);
}

/** A thing by its uid (a pick), as the example labels it. */
const byUid = (m: ExampleMoment, uid: Json): string => (typeof uid === "number" ? (m.enemy(uid) ?? "a thing") : "no thing");

/** What a door does as the turn ends, by the cage's forecast. */
const PRESS: Readonly<Record<string, string>> = {
  shut: "the door shuts as the turn ends",
  burst: "the cage bursts as the turn ends",
  none: "the cage is empty, so nothing happens as the turn ends",
};

/** The ends of a turn the door offers, by the cage's payload. */
const PAYLOAD: Readonly<Record<string, string>> = { shut: "end the turn and shut the door", press: "end the turn", hold: "hold the door", burst: "let the cage burst" };

function doorSentence(d: Json | null): string | null {
  if (!isObj(d)) return null;
  const parts = [`${n(Number(d["heads"]), "thing", "things")} in the cage`];
  if (Number(d["short"]) > 0) parts.push(`the bars ${n(Number(d["short"]), "bar", "bars")} short`);
  parts.push(PRESS[String(d["press"])] ?? String(d["press"]));
  if (typeof d["hold"] === "number") parts.push(`holding the door costs ${d["hold"]} health`);
  else if (d["keepsNobody"] === true) parts.push("holding the door is not offered, as it would keep nobody in");
  else if (typeof d["holdOff"] === "number") parts.push(`holding the door is not offered, as its ${d["holdOff"]} health would end the run`);
  if (Number(d["takes"]) > 0) parts.push(`the door takes ${n(Number(d["takes"]), "bar", "bars")}`);
  return `The door: ${parts.join("; ")}.`;
}

/** A dare's verdict, as its line on the screen says it. */
const DARE_NOW: Readonly<Record<string, string>> = { open: "open", won: "won", lost: "lost", burst: "lost to a burst", held: "won if you hold the door", either: "judged by the door" };

function dareSentence(d: Json | null): string {
  if (!isObj(d)) return "";
  const on = isObj(d["clean"]) ? "a door that shuts on a calm cage" : d["tight"] === true ? `a door whose bars hold with ${d["bet"]} or fewer to spare` : n(Number(d["bet"]), "thing", "things");
  return `a dare on ${on}, forfeit ${d["forfeit"]} health, paying ${d["pays"]} prize money`;
}

/** Where a forfeit booked now lands. */
const LANDS: Readonly<Record<string, string>> = {
  turn: "at the start of the next turn",
  fight: "at the start of the next fight",
  room: "at the start of the next fight",
  never: "never",
  heldFight: "at the start of the next turn if the cage bursts, or at the next fight if you hold the door",
  heldNever: "at the start of the next turn if the cage bursts, or never if you hold the door",
};

function cageShown(path: string, is: Json, m: ExampleMoment): string | null {
  const thingAt = /^things\.(\d+)\.(.+)$/.exec(path);
  if (thingAt !== null) {
    const who = thing(m, thingAt[1]!);
    const what = thingAt[2]!;
    switch (what) {
      case "fright":
        return `${who} has ${is} Fright.`;
      case "panic":
        return `${who} has ${is === 0 ? "no" : is} extra push.`;
      case "push":
        return `${who} pushes with ${is}.`;
      case "inCage":
        return `${who} is ${is === true ? "in the cage" : "not in the cage"}.`;
      case "out":
        return is === 0 ? `${who} has not got out of the cage.` : `${who} has got out of the cage ${is === 1 ? "once" : `${is} times`}.`;
      case "cls":
        return `${who} is ${String(is).charAt(0).toUpperCase()}${String(is).slice(1)}.`;
    }
    const mark = /^marks\.(\d+)\.name$/.exec(what);
    if (mark !== null) return `${who} is marked ${is}.`;
    return null;
  }
  switch (path) {
    case "bars":
      return `The cage has ${n(Number(is), "bar", "bars")}.`;
    case "push":
      return `The cage's push is ${is}.`;
    case "hype":
      return is === null ? "Hype is not shown." : `You have ${is} Hype.`;
    case "noise":
      return is === null ? "This turn's Loud is not shown." : `This turn's Loud is ${is}.`;
    case "cells":
      return `${n(Number(is), "cell has", "cells have")} been shut this fight.`;
    case "caged":
      return `${n(Number(is), "thing is", "things are")} shut in.`;
    case "door":
      return doorSentence(is);
    case "door.heads":
      return `${n(Number(is), "thing is", "things are")} in the cage as the turn ends.`;
    case "door.hold":
      return is === null ? "Holding the door is not offered." : `Holding the door costs ${is} health.`;
    case "door.press":
      return `Ending the turn: ${PRESS[String(is)] ?? String(is)}.`;
    case "picks.runNow":
      return is === null ? "Last One In would take no thing." : `Last One In would take ${byUid(m, is)}.`;
    case "picks.runNext":
      return `Last One In would take ${byUid(m, is)} with it.`;
    case "picks.lockOne":
      return is === null ? "A Hundred Days would take no thing." : `A Hundred Days would take ${byUid(m, is)}.`;
    case "air.given":
      return is === 0 ? "Every letter of the name over the door is lit." : `The boss has taken ${is} Fright this turn.`;
    case "air.off":
      return "The name over the door is dark, and the boss is off the air.";
    case "turn":
      return Array.isArray(is) && is.length === 0 ? "No power is down for this turn." : `Down for this turn: ${(is as readonly Json[]).join("; ")}.`;
  }
  return null;
}

function dareShown(path: string, is: Json): string | null {
  const one = /^open\.(\d+)\.(now|end)$/.exec(path);
  if (one !== null) {
    const which = `Dare ${Number(one[1]) + 1}`;
    if (one[2] === "now") return `${which} is ${DARE_NOW[String(is)] ?? String(is)}.`;
    return is === null ? `${which} is not judged by the door at this turn's end.` : `The door at this turn's end leaves ${which.toLowerCase()} ${DARE_NOW[String(is)] ?? String(is)}.`;
  }
  switch (path) {
    case "open":
      return Array.isArray(is) && is.length > 0 ? `Open: ${(is as readonly Json[]).map(dareSentence).join("; ")}.` : "No dare is open.";
    case "due":
      return Array.isArray(is) && is.length > 0 ? `Forfeits to land: ${(is as readonly Json[]).map((f) => `${f} health`).join(", ")}.` : "No forfeit is waiting to land.";
    case "lands":
      return is === null ? null : `A forfeit lost now lands ${LANDS[String(is)] ?? String(is)}.`;
  }
  return null;
}

function carried(id: string, path: string, is: Json): string | null {
  const cell = /^cells\.(\d+)\.heads$/.exec(path);
  if (id === "cage" && cell !== null) return `Cell ${Number(cell[1]) + 1} holds ${n(Number(is), "thing", "things")}.`;
  if (id === "dare" && path === "owed") return Array.isArray(is) && is.length > 0 ? `Owed at the next fight: ${(is as readonly Json[]).map((f) => `${f} health`).join(", ")}.` : "No forfeit is owed.";
  return null;
}

export const exampleWords: ExampleWords = (c: MechCheck, m: ExampleMoment): string | null => {
  switch (c.check) {
    case "observed":
      return c.id === "cage" ? cageShown(c.at, c.is, m) : c.id === "dare" ? dareShown(c.at, c.is) : null;
    case "carried":
      return carried(c.id, c.at, c.is);
    case "can":
      return c.do.do === "endTurn" && "payload" in c.do ? `You ${c.is ? "can" : "cannot"} ${PAYLOAD[c.do.payload] ?? `end the turn with ${c.do.payload}`}.` : null;
    case "refused": {
      const what = PAYLOAD[c.payload] ?? c.payload;
      return c.is === null ? `You can ${what}.` : `You cannot ${what}: ${c.is.replace(/^\w/, (x) => x.toLowerCase()).replace(/\.$/, "")}.`;
    }
    default:
      return null;
  }
};
