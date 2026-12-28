// What a step did, in short sentences: the page shows it as it moves, so each says who did it, to whom, and by how much.

import { cardName, inFight } from "./game.ts";
import type { CardOffer, Fight, FightEvent, Foe, Hold, RunEvent, RunState } from "./game.ts";
import { nameAmong, namesIn } from "./words.ts";
import type { Names } from "./words.ts";

/** From here on the engine's pull is no number, but says that no grip catches that ship (fight/types.ts). */
export const NEVER = 90;
const KIND: Readonly<Record<string, string>> = { crate: "Container", wreck: "Wreck", shell: "Missile", plate: "Plate", gun: "Weapon", scrap: "Scrap", fruit: "Load" };
/** Names over a step: something may be there only before it, only after it, or only in between. */
export function namesOver(h: Hold, fights: readonly (Fight | null)[], events: readonly FightEvent[]): Names {
  const boards = fights.filter((f): f is Fight => f !== null).map((f) => ({ f, name: namesIn(h, f) })), made = new Map<string, string>();
  for (const e of events) {
    if (e.t === "enter") made.set(String(e["id"]), `${h.tongue.name(String(e["kind"]))} ${e["id"]}`);
    if (e.t === "lob") made.set(String(e["id"]), `the missile ${e["id"]}`);
    if (e.t === "break" && e["wreck"]) made.set(String(e["wreck"]), `its wreck ${e["wreck"]}`);
    if (e.t === "make") made.set(String(e["id"]), `${KIND[String(e["kind"])] ?? "Something"} ${e["id"]}`);
    if (e.t === "born") made.set(String(e["arm"]), `${h.tongue.name(String(e["card"]))} ${e["arm"]}`);
  }
  // What a ship has taken, and what was thrown in this turn, may come back.
  for (const { f } of boards) for (const things of [...f.foes.map((x) => x.has), (f.now.flew ?? []).map((x) => x.was)]) for (const x of things) if (!made.has(x.id)) made.set(x.id, nameAmong(h, things, x.id));
  // A missile flies on when the ship that let it go is gone.
  for (const { f } of boards) for (const x of f.things) if (x.by !== null && x.memo["from"] !== undefined && !made.has(x.by)) made.set(x.by, `${h.tongue.name(String(x.memo["from"]))} ${x.by}`);
  const has = (f: Fight, id: string): boolean => [f.arms, f.gone, f.deck, f.foes, f.things].some((of) => of.some((x) => x.id === id));
  return (id) => {
    const on = boards.find(({ f }) => /^[wrodqx]/.test(id) ? true : has(f, id));
    return on !== undefined ? on.name(id) : (made.get(id) ?? (id[0] === "a" ? "a hand" : "something"));
  };
}
const big = (x: string): string => x.charAt(0).toUpperCase() + x.slice(1);

/** The events of a fight. `own`: the key that was pressed, whose own doing its words have said already. */
export function tellFight(h: Hold, name: Names, events: readonly FightEvent[], own = ""): string[] {
  const { litOr, BATTLE } = h.page.words, out: string[] = [], draws: string[] = [], again = new Set<string>(), bay = (n: unknown): string => name(`r${n}`), [verb = "", hand = "", to = ""] = own.split(":");
  for (const e of events) {
    const n = Number(e["n"]), id = String(e["id"] ?? ""), arm = String(e["arm"] ?? ""), by = typeof e["by"] !== "string" ? "" : e["by"] === "swarm" ? "Their Swarmers" : name(e["by"]);
    switch (e.t) {
      case "hurt": out.push(`${name(id)} loses ${n} hull, ${e["left"]} left`); break;
      case "break": out.push(`${name(id)} breaks${e["back"] !== undefined ? `, and is back in ${e["back"] === 1 ? "1 turn" : `${String(e["back"])} turns`}` : e["wreck"] ? `: ${name(String(e["wreck"]))}, worth ${n}, ${arm === "" ? "drifts" : `is in ${name(arm)}`}` : ""}`); break;
      case "wound": out.push(`${by === "" ? "" : `${by}: `}a wound of ${n} at ${bay(e["rib"])}${e["now"] === undefined || e["now"] === e["n"] ? "" : `, ${e["now"]} in all`}`); break;
      case "batter": out.push(`${by === "" ? "" : `${by}: `}${n} gets through at ${bay(e["rib"])}`); break;
      case "bleed": out.push(e["rib"] === null || e["rib"] === undefined ? `You lose ${n} blood` : `The wound at ${bay(e["rib"])} bleeds ${n}`); break;
      case "knit": out.push(`The wound at ${bay(e["rib"])} gets ${n} smaller, ${e["left"] === 0 ? "and is closed" : `${e["left"]} left`}`); break;
      case "block": out.push(`${name(id)} stops ${n}${by === "" ? "" : ` of the blow of ${by}`} at ${bay(e["rib"])}`); break;
      case "blank": out.push(`The blow${by === "" ? "" : ` of ${by}`} at ${bay(e["rib"])} does nothing`); break;
      case "unknown": out.push(`${by} strikes${Number.isFinite(n) ? ` for ${n}` : ""}, nobody knows where`); break;
      case "lob": out.push(`${by} lets ${name(id)} of ${n} go, at ${bay(e["rib"])}: it lands next turn`); break;
      case "land": out.push(`${name(id)} lands on ${e["to"] ? name(String(e["to"])) : bay(e["rib"])} for ${n}`); break;
      case "blast": out.push(`${name(id)} goes off for ${n} at ${bay(e["rib"])}`); break;
      case "slip": out.push(`${name(arm)} has no grip left and lets go`); break;
      case "letgo": if (e["why"] === "gone" || e["why"] === "made") out.push(`${name(arm)} is empty: ${e["why"] === "gone" ? "what it held is gone" : "it was opened"}`); break;
      case "draw": case "born": draws.push(name(arm)); break;
      case "again": again.add(name(arm)); break;
      case "shuffle": out.push("The spent hands are shuffled into the deck"); break;
      case "enter": out.push(`${name(id)} comes in`); break;
      case "call": out.push(`${by} calls ${name(id)}`); break;
      case "leave": out.push(`${name(id)} leaves`); break;
      case "seize": out.push(`${by} takes ${name(id)}`); break;
      case "drops": out.push(`${by} drops ${name(id)}`); break;
      case "stick": out.push(`${by === "" ? `${name(arm)} is held fast` : `${by} gets hold of ${name(arm)}`}`); break;
      case "cut": out.push(`${by} takes ${n} grip from ${name(arm)}`); break;
      case "grip": out.push(`${name(arm)} has ${n >= 0 ? `${n} more` : `${-n} less`} grip, ${e["now"]} now`); break;
      case "mend": out.push(`${name(id)} mends ${n}`); break;
      case "pull": out.push(`The pull of ${name(id)} is ${e["now"]} now`); break;
      case "bleeds": out.push(`${name(id)} bleeds ${e["now"]} a turn now`); break;
      case "still": out.push(`${name(id)} does nothing for ${n === 1 ? "one turn" : `${n} turns`}`); break;
      case "keep": out.push(`${name(id)} stays caught for ${n === 1 ? "one turn" : `${n} turns`} with no hand on it`); break;
      case "weaken": out.push(`${name(id)} strikes for ${n} less`); break;
      case "dark": out.push(`${n === 1 ? "A light" : `${n} lights`} of the city ${n === 1 ? "goes" : "go"} out, ${e["left"]} left`); break;
      case "gun": out.push(`${name(id)} strikes ${name(String(e["to"]))} for ${n}`); break;
      case "drink": out.push(`You get ${n} blood`); break;
      case "throw": if (!(verb === "throw" && hand === id && to === e["to"])) out.push(`${name(id)} is thrown at ${name(String(e["to"]))}`); break;
      case "strike": if (!(verb === "strike" && hand === arm)) out.push(`${name(arm)} hits ${name(String(e["to"]))}`); break;
      case "grab": if (hand !== arm || to !== e["to"]) out.push(`${name(arm)} takes hold of ${name(String(e["to"]))}`); break;
      case "pass": if (hand !== arm) out.push(`${name(arm)} takes ${name(id)}`); break;
      case "back": out.push(`${name(id)} comes back${arm === "" ? "" : ` to ${name(arm)}`}`); break;
      case "returns": out.push(`${name(id) === "something" ? "What was thrown" : name(id)} comes back${arm === "" ? "" : ` to ${name(arm)}`}, ${n}`); break;
      case "snatch": out.push(`${name(arm)} takes ${name(id)} from ${name(String(e["from"]))}`); break;
      case "swallow": out.push(`${name(id)} swallows ${name(arm)}`); break;
      case "putoff": out.push(`${by} puts the act of ${name(arm)} off to the next turn`); break;
      case "toolate": out.push(`${name(arm)} can't do any more what was put off`); break;
      // With a number it stays where it is and sits out, this turn being the first of them. Without one it is taken from her, as Magpie does.
      case "out": out.push(e["n"] === undefined ? `${name(arm)} is gone from your hands` : `${name(arm)} does nothing more this turn${n <= 1 ? "" : `, nor in the next${n === 2 ? "" : ` ${n - 1}`}`}`); break;
      case "make": out.push(`${name(id)} is there${e["in"] ? `, in ${name(String(e["in"]))}` : ""}, ${n}`); break;
      case "grow": out.push(`${name(id)} gets ${Math.abs(n)} ${n < 0 ? "smaller" : "larger"}${e["now"] === undefined ? "" : `, ${e["now"]} now`}`); break;
      case "change": out.push(`${name(id)} is changed, ${n} now`); break;
      case "bundle": out.push(`${name(id)} is ${n} now`); break;
      case "learn": out.push(`${name(arm)} learns the words of ${h.tongue.name(String(e["card"]))}`); break;
      case "become": out.push(`${name(arm)} becomes ${h.tongue.name(String(e["card"]))}`); break;
      case "haul": out.push(`${name(id)} is dragged to ${bay(e["rib"])}`); break;
      case "lure": out.push(`Every blow goes to ${bay(e["rib"])}`); break;
      case "rest": out.push("No hand tires this turn"); break;
      case "home": out.push(`${name(id)} goes back into its cubicle`); break;
      case "tick": out.push(`${name(id)}: ${n}`); break;
      // The battle over the city: what its lights and either side's Swarmers do.
      case "swarm": if (verb !== "swarm") out.push(`The Swarmers go to ${name(String(e["to"]))}`); break;
      case "storm": out.push(`${BATTLE.strikes(typeof e["at"] === "number" && e["at"] > 0 ? e["at"] : undefined)}`); break;
      case "boards": out.push(`Their Swarmers come down on ${typeof e["rib"] === "number" ? bay(e["rib"]) : "one of your bays, nobody knows which"}: ${n} blood, and a wound of ${n}`); break;
      case "lights": { const its = e["by"] as readonly { readonly id: string; readonly n: number }[]; if (e["was"] !== e["left"] || its.length > 0) out.push(`Viviston: ${litOr(Number(e["was"]))}, ${litOr(Number(e["left"]))} now${its.length === 0 ? "" : ` (put out: ${its.map((x) => `${x.n} by ${name(x.id)}`).join(", ")})`}`); break; }
      case "flees": { const all = [e["id"], ...(e["to"] as readonly unknown[])].flatMap((x) => (typeof x === "string" ? [name(x)] : [])); out.push(e["why"] === "lit" ? `All the lights of Viviston are lit: ${all.join(", ")} ${all.length === 1 ? "turns and runs" : "turn and run"}` : `${name(id)} is broken, and whoever is left turns and runs`); break; }
      case "loft": out.push(`${name(id)} is thrown up, and comes down on ${name(typeof e["on"] === "number" ? `r${e["on"]}` : String(e["on"]))} later`); break;
      case "hangs": out.push(`${name(id)}, ${n}, hangs at ${by}`); break;
      case "more": out.push(`${Math.abs(n) === 1 ? "One" : Math.abs(n)} ${n < 0 ? "fewer" : "more"} place${Math.abs(n) === 1 ? "" : "s"} for hands next turn`); break;
      case "gone": if (id[0] !== "s") out.push(`${name(id)} is gone`); break;
      case "won": out.push(e["next"] === true ? "No ship is left, but another one follows: a new fight begins, with all your hands back in your deck" : "No ship is left: the fight is won"); break;
      case "lost": out.push(e["city"] === true ? "Viviston has fallen: the run is lost" : "Your blood is gone: you are lost"); break;
    }
  }
  if (again.size > 0) out.push(`Can act once more: ${[...again].join(", ")}`);
  if (draws.length > 0) out.push(`New hands: ${draws.join(", ")}`);
  return out.map((x) => `${big(x)}.`);
}

/**
 * What the act with this key changed on the board and none of its events says: who is caught or comes loose, what a ship will do, what
 * stands before a bay or in a cubicle, how hard hands hold and which other one is done for this turn. A bay that a ship had not shown is not named, though it shows it now.
 */
export function changed(h: Hold, was: Fight, is: Fight, key: string): string[] {
  const { door } = h.book, before = door.ask(was), after = door.ask(is), name = namesOver(h, [is, was], []), [, verb = "", who = "", to = ""] = key.split(":"), out: string[] = [];
  const thing = (f: Fight, id: string) => f.things.find((x) => x.id === id);
  for (const x of is.foes) {
    const had = was.foes.find((y) => y.id === x.id);
    if (had === undefined) continue;
    const unseen = had.acts.some((a) => a.rib === null), now: Foe = { ...x, thin: null, acts: x.acts.map((a) => (unseen && a.rib !== undefined ? { ...a, rib: null } : a)) };
    const does = door.ask({ ...is, foes: is.foes.map((y) => (y.id === x.id ? now : y)) }).tell(x.id).now ?? "", caught = after.caught(x.id), pull = after.pull(x.id);
    if (caught !== before.caught(x.id)) out.push(caught ? `${name(x.id)} is caught.` : `${name(x.id)} comes loose.${does === "" ? "" : ` This turn: ${does}`}`);
    else if (does !== (before.tell(x.id).now ?? "")) out.push(`${name(x.id)} means to do something else now${does === "" ? "." : `: ${does}`}`);
    if (pull !== before.pull(x.id)) out.push(pull >= NEVER ? `No grip catches ${name(x.id)} now.` : `The pull of ${name(x.id)} is ${pull} now.`);
  }
  // Another hand than the one that acts: what it held was taken out of it, or thrown.
  for (const a of is.arms) if (a.limp && a.id !== who && was.arms.some((b) => b.id === a.id && !b.limp && !b.acted)) out.push(`${name(a.id)} does nothing more this turn.`);
  for (const a of is.arms) for (const id of a.on === null ? [] : [a.on, ...a.also]) {
    // What its own grip gets larger or smaller by is an event.
    const had = was.arms.find((b) => b.id === a.id && (b.on === id || b.also.includes(id))), grip = after.power(a.id, id);
    if (had === undefined ? grip !== a.grip : grip - before.power(a.id, id) !== a.grip - had.grip) out.push(`${name(a.id)} has a grip of ${grip} on ${name(id)} now.`);
  }
  for (const [r] of is.wounds.entries()) {
    const front = after.front(r);
    if (front === before.front(r) || (verb === "put" && who === front && Number(to) === r)) continue;
    out.push(front === null ? `Nothing stands before ${name(`r${r}`)} any more.` : `${name(front)} stands before ${name(`r${r}`)} now.`);
  }
  for (const x of is.things) {
    const had = thing(was, x.id), at = h.engine.racksIn(is).get(x.id);
    if (had === undefined) continue;
    if (x.home !== null && (had.home !== x.home || (verb === "stow" && who === x.id))) out.push(`${name(x.id)} is in cubicle ${at ?? "?"} now, in ${name(`r${x.home}`)}.`);
    if (x.home === null && had.home !== null && x.rib === null) out.push(`${name(x.id)} stands before no bay.`);
  }
  return out;
}

const s = (n: number, one: string): string => `${n} ${one}${n === 1 ? "" : "s"}`;
/** The events of a run between fights, in the page's words (client/words.ts `SAID`). */
function tellRun(h: Hold, after: RunState, events: readonly RunEvent[]): string[] {
  const { name } = h.tongue;
  return events.flatMap((e): string[] => {
    const n = Number(e["n"]), id = String(e["id"] ?? "");
    switch (e.e) {
      case "sailed": { const way = (e["way"] as readonly string[]).slice(1), by = way.slice(0, -1); return [`You come to ${way.at(-1)}${by.length === 0 ? "" : ` by ${by.join(", ")}`}.`]; }
      case "days": return [...(n > 0 ? [`${s(n, "day")} went by.`] : []), ...(Number(e["lights"]) > 0 ? [`${s(Number(e["lights"]), "light")} of the city ${after.lights >= 0 ? "went out" : after.lights + Number(e["lights"]) <= 0 ? "turned black" : "went out or turned black"}.`] : Number(e["lights"]) < 0 ? [`${s(-Number(e["lights"]), "light")} of the city came on again.`] : [])];
      case "blood": return [n > 0 ? `${n} blood back.` : `${-n} blood lost.`];
      case "bloodMax": return [`You can hold ${Math.abs(n)} ${n > 0 ? "more" : "less"} blood.`];
      case "containers": return [n > 0 ? `${s(n, "container")} taken on.` : `${s(-n, "container")} gone.`];
      case "behind": return [`${s(n, "container")} found no cubicle and ${n === 1 ? "was" : "were"} left behind.`];
      case "racks": return [`${s(Math.abs(n), "cubicle")} ${n > 0 ? "more" : "fewer"}.`];
      case "relit": return [`${h.page.words.SAID.relit(n)}.`];
      case "stronger": return [`${h.page.words.SAID.stronger(n, cardName(h, e as unknown as CardOffer & { both?: true }))}.`];
      case "part": { const says: Record<string, string> = { joined: "joined", home: "was left there", overboard: "was cut loose", furthered: "got better", out: "went off", back: "is back" }; return [`${cardName(h, e as unknown as CardOffer & { both?: true })} ${says[String(e["what"])]}.`]; }
      case "person": { const says: Record<string, string> = { aboard: "came aboard", refused: "stayed behind", off: "got off" }; return [`${name(id)} ${says[String(e["what"])]}.`]; }
      case "arm": return [`Another arm: ${name(String(e["kind"]))}.`];
      case "fightBegun": return ["A fight begins."];
      case "fightWon": return [`Won in ${s(Number(e["turns"]), "turn")}.`];
      case "act": return [`Act ${e["act"]} begins.`];
      case "end": return [e["won"] === true ? "The run is won." : `The run is lost, in act ${after.act} on day ${after.day}.`];
      default: return [];
    }
  });
}

/** What a step did. */
export function happened(h: Hold, before: RunState, after: RunState, events: readonly RunEvent[], key: string): string[] {
  const inside = events.filter((e) => e.e === "fight").map((e) => e["event"] as FightEvent);
  return [...tellFight(h, namesOver(h, [inFight(before), inFight(after)], inside), inside, key.startsWith("f:") ? key.slice(2) : ""), ...tellRun(h, after, events)];
}
