// A fight in words, out of a page and nothing else (tell.ts).

import type { Thing } from "../../../protocol/src/page.ts";
import type { After, Bay, Blow, Captain, Her, Lies, Loose, Out, ShipAct, ShipFight, ShipPage, Small, Spot, Strike } from "./page.ts";
import { big, count, counted, list, liesThen, placeIs, small, spacesAre, wayIs, when } from "./say.ts";
import { cardLine, joined, LIST, names, of, parts, top } from "./tell-between.ts";

// ---------------------------------------------------------------------------
// The two great ships

const armor = ({ armor: a }: Her | Captain): string => (a === undefined ? "" : ` Armor: ${(["port", "starboard", "bow", "stern"] as const).map((s) => `${s} ${a[s].now}${a[s].most === undefined ? "" : ` of ${a[s].most}`}`).join(", ")}.`);
const ordered = (its: Her["ordered"]): string => of(its).map((o) => `${o.says} (${when(o.in)})`).join("; ");

/** What lies in a bay of hers. */
function held({ holds: h, fired, shut }: Bay): string {
  const is = (): string => {
    if (h === undefined) return fired === undefined ? "empty" : `${fired}, fired and not loaded`;
    switch (h.is) {
      case "gun": { const o = h.goesOff; return `${h.name}, loaded, brings ${h.brings}; ${o === undefined ? "does not go off this turn, Fire is not ordered" : `${o.fire === true ? "with Fire: " : ""}${o.at === undefined ? "nobody before it this turn" : `goes off at ${list(o.at)} this turn`}`}`; }
      case "torpedo": return `${h.name}, ${h.way === undefined ? "stays in this turn, somebody lies right before the bay then" : wayIs(h.way)}`;
      case "ship": return `${h.name}, ${h.goes === undefined ? "stays in this turn: its way is blocked, or no more ships can be out" : `goes out to ${placeIs(h.goes)} when the turn ends`}`;
      case "mine": return `${h.name}, goes out when the turn ends`;
      case "ball": return h.name;
    }
  };
  return `${is()}${shut === undefined ? "" : `; ${shut}`}`;
}
/** What lies in a bay of his. */
function his({ holds: h }: Bay): string {
  if (h === undefined) return "empty";
  return `${h.name}${h.is === "gun" ? `, loaded, brings ${h.brings}` : h.is === "torpedo" ? (h.way === undefined ? "" : `, ${wayIs(h.way)}`) : h.is === "ship" ? (h.goes === undefined ? ", stays in this turn" : ", goes out when the turn ends") : ""}`;
}

function she({ run: r }: ShipPage, { you: y, piles: p }: ShipFight): string[] {
  const bays = [...y.bays, ...(y.tube === undefined ? [] : [y.tube])], open = bays.filter((b) => b.holds === undefined && b.shut === undefined && b.fired === undefined);
  return [
    `SHE: hull ${r.health.now} of ${r.health.most}. Orders left ${y.energy.now} of ${y.energy.turn}. Ships out ${y.out.now} of ${y.out.most}. Goes ${y.speed} ahead a turn.${armor(y)}`,
    ...(y.ordered === undefined ? [] : [`Ordered: ${ordered(y.ordered)}.`]), ...parts(r),
    ...bays.filter((b) => !open.includes(b)).map((b) => `Bay, ${b.name}: ${held(b)}.`), ...(open.length === 0 ? [] : [`Empty and open: ${list(names(open))}.`]),
    `Cards to draw: ${counted(names(of(p.draw.cards))) || "none"}. Used: ${counted(names(of(p.discard.cards))) || "none"}.${p.gone.cards === undefined ? "" : ` Out for this fight: ${counted(names(p.gone.cards))}.`}`,
  ];
}

function he(c: Captain): string[] {
  const out = [`HE, ${c.name}: hull ${c.health.now} of ${c.health.most}. Middle at ${placeIs(c.at)}, heading ${c.heading}, goes ${c.speed} a turn.${armor(c)} Ships out ${c.out.now} of ${c.out.most}. Holds ${count(c.holds, "card")}.`];
  if (c.ordered !== undefined) out.push(`He has ordered: ${ordered(c.ordered)}.`);
  if (c.then !== undefined) out.push(`${liesThen("He", c, c.then)}.${c.turns === undefined ? "" : ` The turn after that he goes on, or swings to ${list(c.turns.to)}: ${c.turns.sealed === true ? "which of it is sealed" : "nothing is sealed"}.`}`);
  for (const x of of(c.could)) out.push(`He can also ${x.turns === undefined ? `go ${x.goes}` : `swing to ${x.turns}`} next turn in the open, with ${list(x.with)}.`);
  const bays = c.bays.filter((b) => b.holds !== undefined || b.shut !== undefined);
  out.push(bays.length === 0 ? "His bays are all empty and open." : `His bays: ${bays.map((b) => `${b.name}: ${his(b)}${b.shut === undefined ? "" : ` (${b.shut})`}`).join("; ")}. The others are empty.`);
  if (c.tube?.holds !== undefined) out.push(`The ${c.tube.name}: ${his(c.tube)}.`);
  for (const p of of(c.parts)) out.push(`His part: ${p.name}: ${p.says}`);
  if (c.gets !== undefined) out.push(`He gets ${list(names(c.gets.parts))} ${when(c.gets.in)}: ${c.gets.parts.map((p) => p.says).join(" ")}`);
  for (const x of of(c.statuses)) out.push(`${x.name}${x.n === undefined ? "" : ` ${x.n}`}${x.in === undefined ? "" : `, ${when(x.in)}`}: ${x.says}`);
  if (c.arms !== undefined) out.push(`His arms: ${c.arms.map((a) => `${a.side} ${a.there ? "there" : "broken off"}`).join(", ")}.`);
  if (c.says !== undefined) out.push(`Of him: ${c.says}`, `His whole deck: ${counted(of(c.deck))}.`);
  return out;
}

// ---------------------------------------------------------------------------
// The map, bow up, four letters a space: only what lies there now, and the outline of where the two great ships go.

const BAYS = ["PB", "PM", "PS", "SB", "SM", "SS"], BOWS = { "her way": ["^^", 1, 0], "to her starboard": [">>", 0, 1], "against her": ["vv", -1, 0], "to her port": ["<<", 0, -1] } as const;
function drawn(f: ShipFight, him: Captain | undefined, foes: readonly Small[]): string[] {
  const at = new Map<string, string>(), key = (c: Spot): string => `${c.ahead},${c.starboard}`, put = (c: Spot, sign: string, over = true): void => { if (over || !at.has(key(c))) at.set(key(c), sign); };
  for (const c of of(f.mass?.cells)) put(c, "@@");
  for (const c of of(f.rubble?.cells)) put(c, "##");
  const great = (it: Lies & { readonly bays: readonly Bay[] }, hers: boolean): void => {
    for (const c of it.cells) put(c, hers ? "||" : "**");
    for (const [i, b] of it.bays.entries()) for (const c of b.cells) put(c, hers ? BAYS[i]! : BAYS[i]!.toLowerCase());
    const [arrow, ahead, starboard] = BOWS[it.heading], bow = { ahead: it.at.ahead + 3 * ahead, starboard: it.at.starboard + 3 * starboard };
    if (it.cells.some((c) => key(c) === key(bow))) put(bow, arrow);
  };
  if (him !== undefined) great(him, false);
  great(f.you, true);
  for (const q of foes) for (const c of q.cells) put(c, q.id);
  for (const q of [...of(f.loose), ...of(f.ships?.hers), ...of(f.ships?.his)]) put(q.at, q.id);
  for (const c of of(him?.rule?.cells)) put(c, "::", false);
  const solid = [...at].filter(([, sign]) => sign !== "##" && sign !== "@@").map(([k]) => k.split(",").map(Number) as [number, number]);
  for (const [it, sign] of [[f.you, "+"], [him, "x"]] as const) for (const c of of(it?.then?.cells)) { put(c, sign, false); solid.push([c.ahead, c.starboard]); }
  const hi = Math.max(...solid.map((c) => c[0])), lo = Math.min(...solid.map((c) => c[0])), left = Math.min(...solid.map((c) => c[1])) - 1, right = Math.max(...solid.map((c) => c[1])) + 1;
  const cols = Array.from({ length: right - left + 1 }, (_, i) => left + i), cell = (x: string): string => x.padStart(4);
  return [`     ${cols.map((o) => cell(String(Math.abs(o)))).join("")}`, ...Array.from({ length: hi - lo + 1 }, (_, i) => hi - i).map((a) => `${String(Math.abs(a)).padStart(3)}${a < 0 ? "a" : " "} ${cols.map((o) => cell(at.get(`${a},${o}`) ?? "")).join("")}`.trimEnd())];
}

// ---------------------------------------------------------------------------
// Whoever and whatever else is there

const shipOut = (x: Out): string => {
  const says = [
    x.with === undefined ? "" : `with ${x.with.who}${x.with.part === undefined ? "" : `, ${x.with.part}`}`, x.health === undefined ? "" : `hull ${x.health.now} of ${x.health.most}`, x.fuel === undefined ? "" : `fuel for ${count(x.fuel, "turn")}`, x.goes === undefined ? "" : `goes ${x.goes}`,
    x.sent === true ? "sent this turn, can be sent anew" : "", x.done === true ? "has done its work" : "", x.twice === true ? "works twice" : "", x.held === undefined ? "" : x.held.in === 0 ? "held" : "held from the next turn", x.inRubble === true ? "in rubble" : "", x.does === undefined ? "does nothing this turn" : small(x.does),
    x.ends ?? (x.then === undefined ? "stays there" : `then at ${placeIs(x.then)}`),
  ];
  return `${x.name}: at ${placeIs(x.at)}; ${says.filter((s) => s !== "").join(", ")}`;
};
const strike = (h: Strike): string => `at ${h.who === "her" || h.who === "him" ? `${h.who === "her" ? "her" : "his"} ${h.part ?? "ship"}` : h.who}${h.damage === undefined ? "" : ` for ${h.damage}`}${h.breaks === true ? " (it breaks)" : ""}${h.stopped === undefined ? "" : ` (${h.stopped} stops it)`}`;
/** What it does this turn, when it does so otherwise, and what holds it. */
function does({ move: m, next: n, held: h }: Small): string {
  const now = m.is === "none" ? "" : m.is === "idle" ? `; it ${m.says} this turn, but ${m.why}` : `; it ${m.says} this turn${m.hits === undefined ? "" : ` ${list(m.hits.map(strike))}`}`;
  return `${now}${n === undefined ? "" : `; it ${n.says} ${when(n.in)}`}${h === undefined ? "" : h.turns === undefined ? "; held from the next turn" : `; held for ${count(h.turns, "turn")}`}`;
}
const shell = ({ shell: is, opens }: Small): string => (is === undefined ? "" : is === "open" ? ", open, for it strikes this turn" : `, closed: in the turn in which it strikes it is open, and ${opens} break it`);
const foe = (x: Small): string => `${x.name}: at ${spacesAre(x.cells)}, heading ${x.heading}; size ${x.size}, ${x.reached === 0 ? "nothing reaches it" : `${x.reached} reach it`} this turn${x.left === undefined ? "" : `, and ${x.left} more break it, for hits of before count still`}${shell(x)}${does(x)}; ${x.ends !== undefined ? `${x.ends} when the turn ends` : x.then === undefined ? "stays there" : `then at ${spacesAre(x.then)}`}`;
const runs = (x: Loose): string => `${x.hers === true ? "Hers" : "Theirs"}: ${x.name}: at ${placeIs(x.at)}${x.heading === undefined ? "" : `, heading ${x.heading}`}; ${x.lost === true ? "lost when the turn ends" : x.way === undefined ? "lies there" : `${wayIs(x.way)}${x.hits === undefined ? "" : `; it takes ${x.hits} hits to stop it`}${x.turns === undefined ? "" : `; it can still turn ${x.turns === 1 ? "once" : x.turns === 2 ? "twice" : `${x.turns} times`}`}`}`;

// ---------------------------------------------------------------------------
// What comes of the turn

const partOf = ({ who, part }: Pick<Blow, "who" | "part">): string => (who === "her" || who === "him" ? `${who === "her" ? "Her" : "His"} ${part}` : who);
function blow(b: Blow): string {
  const n = b.damage !== undefined ? `−${b.damage}` : b.short !== undefined ? `${b.short} short` : "0", great = b.who === "her" || b.who === "him";
  return `${partOf(b)}: ${!great ? n : b.damage !== undefined ? `${n} hull` : `no hull lost${b.short === undefined ? "" : `, ${n} of it`}`}. ${[...b.by, ...(b.stops === undefined ? [] : [b.stops.replace(/\.$/, "")]), ...(b.lost === undefined ? [] : [`Lost there: ${list(b.lost)}`])].join(". ")}.`;
}
function ifNow({ run: r }: ShipPage, { you, endNow: e, after }: ShipFight, him: Captain | undefined): string[] {
  const out: string[] = [];
  if (e.over === "won") out.push(him === undefined ? "The fight is won." : "He is beaten.");
  if (e.over === "lost") out.push("SHE BREAKS UP, AND THE RUN IS LOST.");
  out.push(`Her hull ${r.health.now} to ${e.health.now}.${him === undefined || e.foes === undefined ? "" : ` His hull ${him.health.now} to ${e.foes[0]!.hull}.`}${e.over === undefined && you.then !== undefined ? ` ${liesThen("She", you, you.then)}.` : ""}`, ...of(e.blows).map(blow));
  for (const x of of(e.gone)) out.push(`${x.hers === true ? "Lost" : "Broken"}: ${x.name}${x.by === undefined ? "" : ` (${x.by})`}.`);
  for (const x of of(e.leaves)) out.push(`${x} leaves.`);
  for (const x of of(after?.lost)) out.push("bay" in x ? `Lost the turn after, as things stand: what lies at her ${x.bay}.` : `Crushed the turn after, as things stand: ${x.hers === true ? "her" : him === undefined ? "their" : "his"} ${x.name}.`);
  if (e.blows === undefined && e.gone === undefined) out.push("Nothing is hit.");
  if (after !== undefined) out.push(...next(after));
  if (e.saves !== undefined) out.push(e.saves ? "There is an order that still saves her." : "No single order saves her any more.");
  return out;
}
function next({ damage, searched, least = 0, dies, at, turns, then }: After): string[] {
  const found = searched === true ? ", as far as the game finds" : "", span = (from: number, to: number): string => (from >= to ? `${to}` : `${from} to ${to}`);
  return [
    damage === 0 ? `Next turn can take nothing from her hull${found}.` : `Next turn takes ${least >= damage ? damage : least > 0 ? `${least}, on its way already, up to ${damage}` : `up to ${damage}`} from her hull${dies === true ? ", ALL THAT SHE HAS LEFT" : ""}${found}: ${of(at).map((x) => `${x.part} ${span(x.least ?? 0, x.damage)}${x.by === undefined ? "" : ` (${list(x.by)})`}`).join("; ")}.`,
    ...(turns === undefined ? [] : [`By the way he turns then: ${turns.map((x) => `to ${x.to} up to ${x.damage}`).join(", ")}.`]),
    ...of(then).map((x) => `In 2 turns, as things stand: ${x.damage} hull at ${x.part}.`),
  ];
}
/** The first six ways: each is an order, or several together. */
function threat({ name, damage, less }: NonNullable<ShipFight["threats"]>[number], says: ReadonlyMap<string, string>): string {
  const by = [...new Set(of(less).map((ids) => ids.map((id) => `"${says.get(id)}"`).join(" and ")))];
  return `${big(name)} (${damage} hull): ${by.length === 0 ? "nothing of hers that is here stops it" : `less comes of it with ${by.slice(0, 6).join(", or ")}`}.`;
}

// ---------------------------------------------------------------------------
// The whole

/** The words of everything that is there, each once. */
const whatIs = ({ named }: ShipPage, f: ShipFight, foes: readonly Small[]): string[] => {
  const cards = [...f.hand.map(({ costs, ...c }) => ({ ...c, cost: costs ?? c.cost! })), ...of(named).map((x) => x.card)], rules: readonly Thing[] = [...foes, ...of(f.later), ...of(f.loose)].flatMap((x) => of(x.rules));
  // Two cards can have one name and other words, a Grapple of hers and one of his: what stands once is the line.
  return [...new Set([...cards.map(cardLine), ...rules.map((x) => `${x.name}: ${x.says}`)])];
};
const comes = (a: ShipAct): string => (a.undoes !== undefined ? `takes back ${a.undoes}` : a.ends === true ? "the turn is played as told above" : of(a.comes).join("; "));

export function tellFight(page: ShipPage, f: ShipFight, listed: readonly ShipAct[]): string[] {
  const { run: r, acts } = page, him = f.foes.find((x): x is Captain => x.is === "captain"), foes = f.foes.filter((x): x is Small => x.is === "small"), out: string[] = [];
  out.push(`${top(r)}, stop ${Math.min(r.day, r.stops)} of ${r.stops}. Fight: ${f.name}. Turn ${f.turn}.`, f.lasts, "", ...she(page, f), ...(him === undefined ? [] : ["", ...he(him)]));
  out.push("", `MAP. Her bow is up. All places, the later ones too, are told from her middle as she lies now: "3 ahead, 2 port". a: astern; left of 0 is port. PB PM PS, SB SM SS: her bays${him === undefined ? "" : "; small letters: his"}; an arrow: a bow; ## rubble; +${him === undefined ? "" : " x"}: where she${him === undefined ? " lies" : " and he lie"} when the turn is over${him?.rule === undefined ? "" : `; :: ${him.rule.says}`}.`, ...drawn(f, him, foes));
  if (f.ships?.hers !== undefined) out.push("", "HER SHIPS THAT ARE OUT", ...f.ships.hers.map(shipOut));
  if (f.ships?.his !== undefined) out.push("", "HIS SHIPS THAT ARE OUT", ...f.ships.his.map(shipOut));
  if (foes.length > 0) out.push("", "FOES", ...foes.map(foe));
  if (f.loose !== undefined) out.push("", "TORPEDOES AND MINES", ...f.loose.map(runs));
  for (const x of of(f.shots)) out.push(`A shot of ${x.by ?? "theirs"} comes down ${when(x.in)} for ${x.damage} at ${spacesAre(x.cells)}.`);
  for (const x of of(f.later)) out.push(`${x.name}, size ${x.size}, comes ${when(x.in)} at ${spacesAre(x.cells)}.`);
  if (f.rubble !== undefined) out.push(`Rubble: ${f.rubble.says}${f.rubble.goes === undefined ? "" : ` It goes ${f.rubble.goes}.`}`);
  if (f.mass !== undefined) out.push(`${f.mass.name}, its middle at ${placeIs(f.mass.at)} (@@): ${f.mass.says} The line lies ${f.mass.reach} spaces from its middle.`);
  const says = new Map(acts.map((a) => [a.id, a.says]));
  out.push("", "IF THE TURN ENDS NOW", ...ifNow(page, f, him), ...of(f.threats).map((x) => threat(x, says)));
  out.push("", "HER HAND AND WHAT IS HERE", `Hand: ${counted(names(f.hand)) || "empty"}.`, ...whatIs(page, f, foes));
  if (him?.brings !== undefined) out.push("", "WHAT COULD REACH EACH SIDE OF HIM THIS TURN", ...him.brings.map((b) => `${big(b.side)}, armor ${b.armor}: ${b.now} as things stand, ${b.all} with all that is out${b.by === undefined ? "" : ` (${b.by.map((c) => `${c.name} ${c.damage}`).join(", ")})`}.`));
  out.push("", LIST, ...joined(listed.map((a) => ({ act: a, says: comes(a), ...(a.lies === undefined ? {} : { at: placeIs(a.lies) }) }))));
  if (f.you.noFire !== undefined) out.push(`Fire can't be ordered: ${f.you.noFire}.`);
  const sent = of(f.ships?.hers).filter((x) => acts.some((a) => a.who === x.id && a.where !== undefined && a.along === undefined));
  if (sent.length > 0) out.push(`A ship can be sent to any free place it can reach, as in "${sent[0]!.name} to 3 ahead, 2 port". Orders to ships that are out cost nothing. Its number can be left out where she has only one of that name out.`);
  for (const x of sent) {
    const takes = [...new Set(acts.filter((a) => a.who === x.id && a.along !== undefined).map((a) => a.says.slice(0, a.says.length - a.to!.length).replace(/ to $/, "")))];
    if (takes.length > 0) out.push(`Also: ${takes.map((h) => `"${h} to PLACE"`).join(", ")}.`);
  }
  return out;
}
