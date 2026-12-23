// A played fight in words, a turn at a time: what was in hand, where the drivers were, what was planned, what happened.
//
//   node players/tell.ts --seed 3 [--fight 2] [--wheel person|strong] [--habits owner|careful]    a fight of a whole run
//   node players/tell.ts --group pair --seed 3 [--deck gun,gun,twin+] [--hull 70]                 one fight by itself

import { book, fight, run, tongue } from "../content/index.ts";
import type { Ev, Fight } from "../fight/index.ts";
import { SIDES } from "../fight/index.ts";
import { loose } from "../../../packages/run/src/dice.ts";
import type { CardInDeck } from "../../../packages/run/src/types.ts";
import type { Habits } from "./captain.ts";
import { pilot } from "./run.ts";
import { turn, type Wheel } from "./wheel.ts";
import type { RunState } from "../content/types.ts";

const flag = (name: string, or = ""): string => {
  const i = process.argv.indexOf(`--${name}`);
  return i < 0 ? or : (process.argv[i + 1] ?? or);
};
const WORDS: Record<string, string> = { port: "left", starboard: "right", bow: "front", stern: "back" };

const card = (s: Fight, uid: string | undefined): string => {
  const c = uid === undefined ? undefined : s.cards[uid];
  return c ? tongue.name(c.id) + (c.level > 0 ? "+" : "") : (uid ?? "");
};
const at = (o: { x: number; y: number; h: number }): string => `(${o.x.toFixed(1)}, ${o.y.toFixed(1)}) facing ${Math.round(o.h)}`;

/** What is on the road before a plan is made. */
function scene(s: Fight): string {
  const held = SIDES.map((side) => `${WORDS[side]}: ${s.ports[side].map((l) => card(s, l.c) + (l.g === undefined ? "" : ` ${l.g}`)).join(", ") || "-"}`).join("   ");
  return [
    `\nTURN ${s.turn}   hull ${s.hp} of ${s.max}   you ${at(s.me)}, drove ${s.me.len}`,
    ...s.foes.map((f) => `   ${f.id} ${f.kind} ${f.hp}/${f.max}${f.burn ? ` burning ${f.burn}` : ""}${f.tar === s.turn ? " stuck" : ""} ${at(f)}, ${f.open === 0 ? "shut, " : ""}will ${f.plan.lane ? `drive ${f.plan.len}, ${f.plan.turn} to its right` : `drive ${f.plan.len} bending ${f.plan.turn}`}`),
    ...s.blocks.map((b) => `   ${b.id} the wreck of a ${b.kind} at ${at(b)}`),
    ...s.due.map((f) => `   ${f.kind} comes in on turn ${f.turn}`),
    ...(s.item.done === "open" ? [`   the examiner asks: ${fight.asks(s).what} ${s.item.kind === "pass" ? "" : `(${s.item.x.toFixed(1)}, ${s.item.y.toFixed(1)}) `}${fight.asks(s).by}, for ${fight.asks(s).pays}`] : []),
    `   hand: ${s.hand.map((u) => card(s, u)).join(", ")}`,
    `   loaded: ${held}`,
  ].join("\n");
}

const act = (s: Fight, key: string): string => {
  const [what, a = "", b = ""] = key.split(":");
  if (what === "load") return `${card(s, a)} to the ${WORDS[b]}`;
  if (what === "helm") return `${card(s, a)} to the wheel`;
  if (what === "unload") return `${card(s, s.ports[a as "port"][Number(b)]?.c)} from the ${WORDS[a]} to the wheel`;
  if (what === "sail") return `drive ${a} bending ${b}`;
  return what === "swing" ? `end turned by ${a}` : "";
};

function happened(s: Fight, events: readonly Ev[]): string {
  const who = (id: string | undefined): string => (id === "me" ? "you" : `${id} ${[...s.foes, ...s.due].find((f) => f.id === id)?.kind ?? ""}`.trim());
  return events.flatMap((e): string[] => {
    const why = `${e.close ? " door to door" : ""}${e.aims ? " as it aims at you" : ""}${e.wake ? " on the road behind" : ""}${e.answer ? " in answer" : ""}`;
    switch (e.t) {
      case "pass": return [`pass ${who(e.to)} on the ${WORDS[e.side as string]}, ${e.gap} off`];
      case "hit": return [`  ${e.by === "me" ? "" : `${who(e.by)}: `}${card(s, e.card)} takes ${e.dmg} off ${who(e.to)} (${e.hp} left)${why}`];
      case "hurt": return [`! ${e.by === "me" ? card(s, e.card) : who(e.by ?? e.from)} takes ${e.dmg} off you on the ${WORDS[e.side as string] ?? "hull"}${e.stopped ? `, ${e.stopped} stopped` : ""} (${e.hp} left)${why}`];
      case "burn": return [`  ${card(s, e.card)} sets ${who(e.to)} burning ${e.burn}`];
      case "dies": return [`  ${who(e.to)} is wrecked`];
      case "test": return [`  the examiner: ${e.id} ${e.done ? "done" : "missed"}`];
      case "cover": return [`  ${who(e.to)} stands before ${who(e.from)}`];
      case "leaves": return [`  ${who(e.to)} drives off the end of the road`];
      case "yields": return [`  ${who(e.to)} gives up`];
      case "push": case "crash": case "ram": case "stop": case "mute": case "hook": case "boom": case "smoked": return [`  ${e.t} ${who(e.to)}`];
      default: return [];
    }
  }).map((l) => `      ${l}`).join("\n");
}

/** Tells a turn as it is played, key by key. */
function telling(): (s: Fight, key: string, events: readonly Ev[]) => void {
  let turnSeen = 0;
  let did: string[] = [];
  return (s, key, events) => {
    if (s.turn !== turnSeen) console.log(scene(s));
    turnSeen = s.turn;
    if (key !== "end") return void did.push(act(s, key));
    console.log(`   PLAN ${did.join("; ") || "nothing new"}`);
    console.log(happened(s, events));
    did = [];
  };
}

const wheel = flag("wheel", "person") as Wheel;
const seed = Number(flag("seed", "1"));
if (flag("group")) {
  const g = book.groups[flag("group")]!;
  const ids = flag("deck", book.starter.join(",")).split(",");
  const deck: CardInDeck[] = ids.map((id, i) => ({ uid: `c${i + 1}`, id: id.replace("+", ""), level: id.endsWith("+") ? 1 : 0 }));
  const hull = Number(flag("hull", String(book.numbers.health)));
  let s = fight.start({ seed, act: g.act, rank: g.rank, group: flag("group"), foes: g.foes, deck, artifacts: [], health: hull, healthMax: hull, rules: { ...book.numbers.rules } });
  const d = loose(seed);
  const tell = telling();
  while (fight.over(s) === null) for (const key of turn(s, wheel, d)) {
    const r = fight.step(s, fight.read(s, key)!);
    tell(s, key, r.events);
    s = r.state;
  }
  console.log(`\n${fight.over(s)} on turn ${s.turn}, hull ${s.hp} of ${s.max}`);
} else {
  const next = pilot({ wheel, habits: flag("habits", "owner") as Habits }, seed);
  const which = Number(flag("fight", "0"));
  let s: RunState = run.newRun({ seed, difficulty: "hard" });
  let n = 0;
  let tell = telling();
  while (run.ended(s) === null) {
    const key = next(s);
    const r = run.step(s, key);
    if (!r.ok) throw new Error(r.why);
    const here = s.place.at === "fight" && s.asks.length === 0;
    if (s.place.at === "fight" && here && (which === 0 || n === which)) tell(s.place.fight as Fight, key.slice(2), r.events.flatMap((e) => (e.e === "fight" ? [e.event as Ev] : [])));
    for (const e of r.events) if (e.e === "fightBegun") {
      n++;
      tell = telling();
      console.log(`\n=== FIGHT ${n}, act ${r.state.act}, stop ${r.state.path.length}: ${e.group} (${e.rank}), hull ${r.state.health} of ${r.state.healthMax}. Deck: ${r.state.deck.map((c) => tongue.name(c.id) + (c.level ? "+" : "")).join(", ")}. Souvenirs: ${r.state.artifacts.map((a) => tongue.name(a.id)).join(", ")}`);
    } else if (e.e === "fightWon") console.log(`=== won on turn ${e.turns}, hull ${r.state.health}`);
    if (!here) console.log(`  ${key}${s.asks[0]?.ask === "offer" && s.asks[0].cards ? `  of ${s.asks[0].cards.map((c) => tongue.name(c.id) + (c.level ? "+" : "")).join(", ")}` : ""}   [hull ${r.state.health}, gold ${r.state.gold}]`);
    s = r.state;
  }
  console.log(`\n${run.ended(s)} in act ${s.act}, stop ${s.path.length}, by ${s.tally.lostTo}`);
}
