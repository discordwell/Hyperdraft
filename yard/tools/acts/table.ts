// Action economy of the pool: for every card with its upgrade, every keepsake, a Hunch and every favour, which of the four
// it does with somebody's turn and what it pays. In yard/:
//
//   node tools/acts/table.ts [fights.jsonl]            the table of docs/yard/four-dollars/acts.md, from the cards' own data
//   node tools/acts/table.ts ID...                     one thing or several, each with its sums said out loud
//
// An act is a card used: a card and the room to use it, an energy for its deed or a pitch for its symbols. A card more is a
// quarter of one, an energy a half, a pitch three quarters (worth.ts says why). A symbol put on the case by no card (a Fill,
// a Hunch's wild) is a whole one: it is what a pitched card does.
//
//   GIVE    acts more in this turn or the next      SAVE    what goes on by itself: acts a turn, for the rest of the fight
//   RETURN  a spent card that comes back            DENY    moves of theirs that do not come
//   SIZE    how big the deed is, in starter cards: 6 damage, 5 Block, 2 Exposed or 2 Shaken, 2 Grit, 4 Bleeding
//
// A card that counts something is read with what that count comes to in played runs (usual.json, written by
// tools/acts/page.ts). NET is all it gives, less all it pays, a starter card being 0.

import { existsSync, readFileSync } from "node:fs";
import type { Amount, CardDef, Condition, Count, Effect, Op, Passives, RelicDef } from "../../packages/core/src/index.ts";
import { cardText, relicText, upgradeText } from "../../packages/core/src/text/render.ts";
import { withVoice } from "../../packages/core/src/text/grammar.ts";
import { noir } from "../../packages/content-noir/src/index.ts";
import { CARD, DEED, ENERGY, PITCH, actsIn } from "./worth.ts";

type Usual = { readonly counts: Readonly<Record<string, readonly [number, number]>>; readonly aTurn: Readonly<Record<string, number>>; readonly turns: number };
const USUAL = JSON.parse(readFileSync(new URL("./usual.json", import.meta.url), "utf8")) as Usual;
const HALF = 0.5;
/** Cards this face has looked at before what is being read: the window it counts is the one it has just filled. */
let looked = 0;
const usually = (of: Count): number => (looked > 0 && of.count === "windowSize" ? looked : looked > 0 && of.count === "differentSymbols" && of.in === "window" ? Math.min(5, 0.8 * looked + 0.4) : USUAL.counts[`of:${JSON.stringify(of)}`]?.[0] ?? (of.count === "statusStacks" ? 1 : of.count === "timesPlayed" ? 0.7 : of.count === "dealt" ? 7 : 1));
const holds = (c: Condition): number => {
  if (c.cond === "paired") return USUAL.counts["paired"]?.[0] ?? HALF;
  const u = USUAL.counts[`if:${JSON.stringify(c)}`];
  if (u !== undefined && u[1] >= 10) return u[0];
  if (c.cond === "compare" && "atLeast" in c) return Math.min(1, usually(c.of) / Math.max(1, c.atLeast));
  return HALF;
};
const num = (a: Amount): number => (typeof a === "number" ? a : Math.max(0, a.base + a.per * usually(a.of)));
const FOES = usually({ count: "enemies" });
/** Turns a fight goes on after a Habit is down or a man is gone: the usual fight's length less the turn a card is played on. */
const LEFT = Math.max(1, USUAL.turns - usually({ count: "turn" }) + 1);

export type Ways = { give: number; save: number; back: number; deny: number; size: number; pays: number; notes: string[] };
const none = (): Ways => ({ give: 0, save: 0, back: 0, deny: 0, size: 0, pays: 0, notes: [] });
const to = (op: { readonly target?: { readonly sel: string } }): number => (op.target?.sel === "allEnemies" ? FOES : op.target?.sel === "cameIn" ? 1.5 : 1);
const add = (a: Ways, b: Ways, by = 1): void => { a.give += b.give * by; a.save += b.save * by; a.back += b.back * by; a.deny += b.deny * by; a.size += b.size * by; a.pays += b.pays * by; for (const n of b.notes) if (!a.notes.includes(n)) a.notes.push(n); };

/** Said of a card that is played once and goes on giving, as a Habit does. */
const ALL_CASE = "to the end of the case";
const STATUS = { exposed: HALF, shaken: HALF, bleeding: 0.25, grit: HALF } as Readonly<Record<string, number>>;
/** What an effect does with a turn. */
export function read(effect: Effect): Ways {
  const w = none();
  for (const op of effect) one(op, w);
  return w;
}
function one(op: Op, w: Ways): void {
  switch (op.op) {
    case "gainEnergy": { const n = num(op.n); if (typeof op.n === "number" && op.n < 0) { w.pays -= op.n * ENERGY; w.notes.push(`${-op.n} energy next turn`); } else w.give += n * ENERGY; break; }
    case "draw": w.give += num(op.n) * (CARD + (op.free === true ? ENERGY : 0)); break;
    case "drawUntil": w.give += Math.max(0, op.symbols - usually({ count: "differentSymbols", in: "otherCards" }) + 1) * CARD; break;
    case "spendLimit": if (op.lasts === "encounter") { w.save += op.delta * PITCH; w.notes.push(ALL_CASE); } else if (op.delta < 0) { w.pays -= op.delta * PITCH; w.notes.push("a pitch"); } else w.give += op.delta * PITCH; break;
    case "fill": w.give += num(op.n); break;
    case "hunch": w.give += noir.content.tuning.hunch.wilds; break;
    case "giveBoth": case "twice": w.give += 1; break;
    case "thisTurn": if (op.rule === "both") w.give += 1.5; else if (op.rule === "hand") w.back += CARD * 2; else if (op.rule === "block") w.save += HALF; else w.notes.push(op.rule === "paired" ? "draws Paired" : "symbols wild"); break;
    case "setPaired": w.notes.push(op.all === true ? "hand Paired" : "draws Paired"); break;
    case "comeBack": w.back += CARD; break;
    case "changePlaces": { const apart = noir.content.economy.energy - noir.content.tuning.spendLimit; w.give += apart * PITCH; if (op.up !== true) w.pays += apart * ENERGY; break; }
    case "spendBeside": w.give += (op.sides === "both" ? 1.6 : 1) * PITCH; break;
    case "takeSymbols": w.pays += usually({ count: "torn" }); w.notes.push("symbols off the case"); break;
    case "putSymbolsBack": w.back += usually({ count: "torn" }); break;
    case "takeBack": w.back += 2 * (CARD + (op.free === true ? ENERGY : 0)); break;
    case "giveBack": w.back += CARD * 2; break;
    case "topdeck": w.notes.push("puts cards back"); break;
    case "exhaustFromHand": w.notes.push("thins"); break;
    case "changeIntent": w.deny += to(op); break;
    case "pin": w.give += Math.floor(32 / op.per); w.notes.push("once he is beaten"); break;
    case "call": w.pays += 0.5; w.notes.push("the next wave now"); break;
    case "sleepOn": w.save += op.all === true ? 2.5 : 2; w.pays += 2 * PITCH; w.notes.push("spend nothing tonight"); break;
    case "goad": w.deny += usually({ count: "goaded" }) * 0.5; w.notes.push("they swing at you"); break;
    case "turnAround": w.deny += 1; w.size += (FOES - 1) * usually({ count: "blow", target: { sel: "chosen" } }) / 6; break;
    case "flee": case "takeAway": w.deny += LEFT; break;
    case "getOut": w.deny += LEFT * FOES; w.notes.push("no pay"); break;
    case "damage": { const n = (num(op.amount) * num(op.times) * to(op)) / 6; if (op.target.sel === "player") { w.pays += num(op.amount) / 5; w.notes.push("your health"); } else w.size += n; break; }
    case "block": w.size += num(op.amount) / 5; break;
    case "heal": w.size += num(op.amount) / 5; break;
    case "gainGrit": w.size += num(op.n) * HALF; break;
    case "takeGrit": w.size += 0.3 * to(op); break;
    case "applyStatus": {
      const n = num(op.stacks) * (STATUS[op.status] ?? HALF) * to(op);
      const ill = op.target.sel === "player" ? op.status !== "grit" : op.status === "grit";
      if (ill) { w.pays += n; w.notes.push(op.target.sel === "player" ? `${op.stacks} ${op.status} on you` : "they get Grit"); } else w.size += n;
      break;
    }
    case "spread": w.size += (FOES - 1) * usually({ count: "differentStatusesOn", target: { sel: "chosen" } }) * HALF; break;
    case "bleedNow": w.size += usually({ count: "statusStacks", status: "bleeding", target: { sel: "chosen" } }) / 6; break;
    case "drink": w.pays += 0.25 * op.n; w.notes.push(`Drink${op.n > 1 ? ` ${op.n}` : ""}`); break;
    case "setDrunk": w.notes.push(op.n > 0 ? `${op.n} Drunk` : "sober"); if (op.n > 0) w.pays += HALF; break;
    case "addDrunk": w.notes.push(op.n > 0 ? `${op.n} Drunk` : "sober"); break;
    case "delay": add(w, read(op.effect), op.turns ?? 1); if (!w.notes.includes("next turn")) w.notes.push("next turn"); break;
    case "repeat": add(w, read(op.effect), num(op.times)); break;
    case "if": { const p = holds(op.cond); add(w, read(op.then), p); add(w, read(op.else), 1 - p); break; }
    case "addJunk": w.pays += CARD; w.notes.push("junk"); break;
    case "scry": looked += num(op.n); w.notes.push("looks"); break;
    case "meter": w.deny += num(op.n) * HALF; break;
    case "anySymbol": w.give += 1; w.notes.push("any symbol fits"); break;
    default: break;
  }
}

const aTurn = (what: string): number => USUAL.aTurn[what] ?? 0;
/** How often a turn a trigger goes off, in a run of any deck. */
function often(t: Passives["triggers"][number]): number {
  switch (t.on) {
    case "turnStart": case "turnEnd": return t.when === null ? 1 : t.when.cond === "turnIs" ? 0 : holds(t.when);
    case "encounterStart": case "caseClosed": return 0;
    case "cardSpent": return t.when?.cond === "subjectHas" && t.when.has !== "drink" ? aTurn(`cardSpent:${t.when.has}`) + aTurn("cardSpent:wild") : aTurn("cardSpent") * (t.when === null ? 1 : t.when.cond === "paired" ? holds(t.when) : 0.15);
    case "statusApplied": return t.status === undefined ? ["exposed", "shaken", "bleeding"].reduce((n, s) => n + aTurn(`status:${t.to}:${s}`), 0) : aTurn(`status:${t.to}:${t.status}`);
    case "symbolSpent": return 1;
    case "cardMissed": return 0.2;
    default: return aTurn(t.on) * (t.when === null ? 1 : holds(t.when));
  }
}
/** What goes off once a case, as it starts. */
const atStart = (t: Passives["triggers"][number]): boolean => t.on === "encounterStart" || (t.on === "turnStart" && t.when?.cond === "turnIs");
function standing(p: Passives): Ways {
  const w = none();
  for (const t of p.triggers) {
    const does = read(t.effect);
    if (atStart(t)) { add(w, does); w.notes.push("once a case"); continue; }
    const n = often(t);
    // What a Habit gives in its turns goes on by itself: it is saved, whatever it was; what it denies them stays that.
    w.save += (does.give + does.back) * n; w.size += does.size * n; w.deny += does.deny * n; w.pays += does.pays * n;
  }
  for (const m of p.statics) switch (m.mod) {
    case "energyPerTurn": case "drawPerTurn": case "spendLimitAlways": {
      const n = m.delta * (m.mod === "energyPerTurn" ? ENERGY : m.mod === "drawPerTurn" ? CARD : PITCH) * (m.when === undefined ? 1 : HALF);
      const what = m.mod === "energyPerTurn" ? "energy" : m.mod === "drawPerTurn" ? "card" : "pitch";
      if (n < 0) { w.pays -= n; w.notes.push(`${-m.delta} ${what} a turn`); } else w.save += n; break;
    }
    case "endOfTurnKeep": w.save += (m.which === "all" ? 2 : 1) * CARD; break;
    case "energyCarry": w.save += ENERGY; break;
    case "bribe": w.deny += 2 * s.times; w.pays += 2 * PITCH * s.times; w.notes.push("any card stops him"); break;
    case "roomCarry": w.save += PITCH; break;
    case "blockStays": w.save += HALF; break;
    case "hunchBonus": w.save += m.n * aTurn("hunch"); break;
    case "hunchThreshold": if (m.n > 5) { w.pays += aTurn("hunch"); w.notes.push("no Hunch"); } else w.save += 0.4; break;
    case "floorRule": w.save += 0.3; break;
    case "symbolIsWild": case "symbolTwice": w.save += aTurn(`cardSpent:${m.symbol}`) * HALF; break;
    case "spendFromWindow": w.save += CARD * 0.5; break;
    case "enemyStatusesStay": case "statusesStay": w.save += HALF; break;
    case "drunkSweep": w.size += (aTurn("cardMissed") || 0.4) * m.times; w.notes.push("a miss hits all"); break;
    case "scryBonus": case "drinkScries": w.notes.push("looks"); break;
    case "hideIntents": w.notes.push("intents hidden"); w.pays += 0.25; break;
    case "economy": if ((m.delta ?? 0) < 0 || m.set === 0) w.notes.push(m.field === "offerSize" ? "a card fewer to choose of" : m.field === "offDutyPerAct" ? "a day off an act" : m.field === "healAfterCase" ? "no healing after a case" : m.field); break;
    default: break;
  }
  return w;
}

type Row = { readonly id: string; readonly name: string; readonly kind: string; readonly when: string; readonly faces: readonly { readonly w: Ways; readonly net: number; readonly cost: string }[]; readonly words: string };
const { cards, relics } = noir.content;
function ofCard(c: Exclude<CardDef, { type: "junk" }>): Row {
  const faces = (c.favor === true ? [c.base] : [c.base, c.upgraded]).map((f) => {
    looked = 0;
    const w = read(f.effect);
    looked = 0;
    if (c.type === "habit") add(w, standing((f as typeof c.upgraded & { passives: Passives }).passives));
    if (f.keywords.includes("both")) w.give += 1;
    if (f.keywords.includes("pocket")) w.save += CARD * 0.5;
    if (f.returns !== undefined) w.back += aTurn("playerStepFilled") * (CARD + ENERGY);
    const pitch = read(f.spent ?? []);
    const foot = (f.symbols ?? c.symbols).length;
    // A pitch is one act; more than one symbol at the foot is more than one act where the case asks both. What it does as it is pitched comes on top.
    if (f.spent !== undefined) { w.notes.push(`pitched: ${[pitch.give > 0 ? `+${r(pitch.give)}` : "", pitch.back > 0 ? "comes back" : "", pitch.size > 0 ? `size ${r(pitch.size)}` : ""].filter(Boolean).join(", ") || "more"}`); w.give += pitch.give * HALF; w.back += pitch.back * HALF; w.size += pitch.size * HALF; }
    if (foot > 1) w.notes.push(`${foot} symbols`);
    const paid = CARD + f.cost * ENERGY + w.pays;
    const cost = [c.favor === true ? "used up" : `${f.cost}`, ...(c.type === "habit" ? ["its place"] : f.keywords.includes("exhaust") ? ["Exhaust"] : [])].join(", ");
    const net = w.give + w.back + w.size * DEED + w.deny + (c.type === "habit" ? w.save * LEFT + w.size * DEED * (LEFT - 1) : w.save * (w.notes.includes(ALL_CASE) ? LEFT : 1)) - (c.favor === true ? 0 : paid);
    return { w, net, cost };
  });
  const tc = withVoice({ game: noir, combat: null }, "you");
  const when = c.favor === true ? "who owes you" : c.rarity === "starter" ? "start" : c.rarity === "special" ? "a room deals it" : c.rarity;
  return { id: c.id, name: c.name, kind: c.favor === true ? "favour" : c.type === "habit" ? "Habit" : "card", when, faces, words: `${cardText(tc, c, false)} / ${upgradeText(tc, c)}` };
}
function ofRelic(d: RelicDef): Row {
  const starts = d.passives.triggers.filter(atStart);
  const once = standing({ triggers: starts, statics: [] }), always = standing({ triggers: d.passives.triggers.filter((t) => !atStart(t)), statics: d.passives.statics });
  const net = (w: Ways): number => w.give + w.save + w.back + w.size * DEED + w.deny - w.pays;
  const w = none(); add(w, always); add(w, once);
  const tc = withVoice({ game: noir, combat: null }, "you");
  return { id: d.id, name: d.name, kind: "keepsake", when: d.place?.at === "caller" ? "a caller" : d.place?.at === "case" ? "one case" : d.rarity === "boss" ? "Act 1's boss" : d.rarity === "fence" ? "shop" : d.rarity, faces: [{ w, net: net(always) + net(once) / (LEFT + 1), cost: "" }], words: relicText(tc, d) };
}
const r = (n: number): string => (Math.abs(n) < 0.05 ? "" : String(Math.round(n * 10) / 10));
const HUNCH: Row = { id: "rule:hunch", name: "A Hunch", kind: "rule", when: "always", faces: [{ w: { ...none(), give: noir.content.tuning.hunch.wilds, notes: ["2 wilds for all five"] }, net: noir.content.tuning.hunch.wilds, cost: "4 kinds of symbol" }], words: "Spend four different symbols in a turn." };
export const rows: readonly Row[] = [HUNCH, ...Object.values(cards).filter((c) => c.type !== "junk").map((c) => ofCard(c as Exclude<CardDef, { type: "junk" }>)), ...Object.values(relics).map(ofRelic)];

const args = process.argv.slice(2);
const file = args.find((a) => existsSync(a));
const ids = args.filter((a) => a !== file);
type Did = Partial<Record<"plays" | "pitched" | "left" | "energy" | "draws" | "limit" | "fills" | "back" | "kept" | "held" | "out", number>>;
type Line = { is: string; by?: Record<string, Did>; turns?: number; what?: string; of?: string[]; took?: string[]; act?: number; s?: number; row?: string };
const lines = file === undefined ? [] : readFileSync(file, "utf8").split("\n").filter((l) => l.startsWith("{")).map((l) => JSON.parse(l) as Line);
/** What it was seen to do in played runs: acts a play for a card, acts a turn for what stands. */
const seen = (row: Row): string => {
  const keys = row.kind === "keepsake" ? [`relic:${row.id}`] : [row.id, `${row.id}+`];
  let plays = 0, turns = 0, acts = 0, held = 0;
  for (const l of lines) for (const k of keys) { const d = l.by?.[k]; if (d === undefined) continue; plays += d.plays ?? 0; turns += l.turns ?? 0; acts += actsIn(d); held += (d.held ?? 0) + (d.out ?? 0); }
  const n = row.kind === "card" ? plays : turns;
  return n < 8 ? "" : `${r(acts / n) || "0"}${held > 0 ? `, denies ${r(held / n) || "0"}` : ""} (${n})`;
};
/** What became of it in a hand: played, pitched, thrown away unused, in hundredths of the times it was held. */
const used = (row: Row): string => {
  if (row.kind === "keepsake" || row.kind === "rule") return "";
  let [plays, pitched, left] = [0, 0, 0];
  for (const l of lines) for (const k of [row.id, `${row.id}+`]) { const d = l.by?.[k]; plays += d?.plays ?? 0; pitched += d?.pitched ?? 0; left += d?.left ?? 0; }
  const n = plays + pitched + left;
  return n < 20 ? "" : [plays, pitched, left].map((x) => Math.round((100 * x) / n)).join(" / ");
};
const taken = (row: Row): string => {
  const offers = lines.filter((l) => l.is === "choice" && l.what !== "shop" && l.of?.some((x) => x.replace("+", "") === row.id) === true);
  return offers.length === 0 ? "" : `${offers.filter((l) => l.took?.includes(row.id) === true).length} of ${offers.length}`;
};
const cell = (row: Row, f: (w: Ways) => number): string => { const v = row.faces.map((x) => r(f(x.w)) || "0"); return v.every((x) => x === "0") ? "" : v.length === 1 || v[0] === v[1] ? v[0]! : `${v[0]} > ${v[1]}`; };

if (ids.length > 0) for (const id of ids) { const row = rows.find((x) => x.id === id); console.log(row === undefined ? `no ${id}` : JSON.stringify(row, null, 1)); }
else {
  console.log(`| Thing | From | Pays | Gives | Saves a turn | Returns | Denies | Size | Net | In runs | Played / pitched / left | Taken | Besides |\n| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |`);
  const order = (x: Row): number => ["rule", "card", "Habit", "keepsake", "favour"].indexOf(x.kind);
  for (const row of [...rows].filter((x) => x.when !== "a room deals it").sort((a, b) => order(a) - order(b) || b.faces[0]!.net - a.faces[0]!.net))
    console.log(`| ${[row.name, row.when, [...new Set(row.faces.map((f) => f.cost))].join(" > "), cell(row, (w) => w.give), cell(row, (w) => w.save), cell(row, (w) => w.back), cell(row, (w) => w.deny), cell(row, (w) => w.size), [...new Set(row.faces.map((f) => r(f.net) || "0"))].join(" > "), seen(row), used(row), taken(row), [...new Set(row.faces.flatMap((f) => f.w.notes))].filter((n) => n !== "looks").join("; ")].join(" | ")} |`);
}
