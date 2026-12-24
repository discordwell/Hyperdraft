// Throwaway (think:road, 24 December 2026): the road between the fights by hand, in text, with a road rule laid over it.
//   node games/only-skating/players/try-road.ts <state.json> new <boards.jsonl> <board> [act] [cards to drop] [parts to drop]
//   RULE=ways|buys|door|joined|sleeps node games/only-skating/players/try-road.ts <state.json> "<move>; <move>"
// Moves on the road: "go 2b", "3" (the third thing listed), "key <start>", "look". In a fight: card names ("name@2"), "land 2",
// "ride", "back" (the turn's start), "auto" (the careful player fights it out). "undo n" anywhere. TRY=1 keeps nothing.
import { readFileSync, writeFileSync } from "node:fs";
import { game as shipped } from "../content/index.ts";
import { compareRiskWrites, contentHash, legalAction, legalActions, observe, seed, step } from "../../../packages/core/src/index.ts";
import { makeMap } from "../../../packages/core/src/run/map.ts";
import { narrate } from "../../../packages/protocol/src/index.ts";
import { nameActions } from "../../../packages/protocol/src/names.ts";
import { publicModel } from "../../../packages/sim/src/index.ts";
import { wholeSave } from "../mechanics/saved.ts";
import { playerBy } from "./last-park.ts";

compareRiskWrites(false);
const RULE = new Set((process.env["RULE"] ?? "").split(",").filter(Boolean));
const CLIMB = Number(process.env["CLIMB"] ?? 8);
const KINDS = ["spin", "grind", "hands", "flip"] as const;
const [file, first, ...rest] = process.argv.slice(2);
const POUND = new Set((process.env["POUND"] ?? "a2_seal,a2_bigger,a2_fees,a3_hook,a3_bids").split(","));
type X = { all?: { uid: number; name: string }[]; held?: { deck: Record<string, any>; on: number; names: string[] } | null; left: Left[]; n?: number; bill?: string[]; won: { uid: number; name: string; points: number } | null; kinds: string[]; note: string[] };
type H = { s: any; x: X };

// ---- the rules tried ------------------------------------------------------------------------------------------------

/** What each way out of a fight asks (ways): a Stash, a Shop or a hard fight by a kind; beds and ordinary fights by none. */
export function wayAsks(run: any, from: any, to: any): string | null {
  if (!["fight", "first", "again", "hard"].includes(from.kind)) return null;
  if (!["stash", "shop", "hard"].includes(to.kind)) return null;
  // No two ways out of one fight ask the same kind.
  const locked = from.to.map((id: string) => run.map.stops.find((s: any) => s.id === id)).filter((s: any) => ["stash", "shop", "hard"].includes(s.kind));
  // One way out of every fight is open to any win.
  if (!RULE.has("climb") && locked.length === from.to.length && locked.at(-1).id === to.id) return null;
  let g = 2166136261 ^ Number(run.seed);
  for (const ch of `${run.act}/${from.id}`) g = Math.imul(g ^ ch.charCodeAt(0), 16777619) >>> 0;
  return KINDS[((g >>> 7) + locked.findIndex((s: any) => s.id === to.id)) % 4]!;
}
/** What she left him, as a line by her own sum (buys): points times 1 + 0.25 a trick on its bar + 0.5/1/2 for two/three/four kinds. */
const PACE = Number(process.env["PACE"] ?? 2);
const SHARE = Number(process.env["SHARE"] ?? 1), EACH = process.env["EACH"] ?? "best";
type Left = { card: string; tier: number; name: string; points: number; sym: Record<string, number> };
const leftOf = (c: { card: string; tier: number }): Left => { const d: any = shipped.content.cards[c.card as never], l = d.mech?.line; return { ...c, name: d.name, points: Number(l?.points?.[c.tier] ?? 0), sym: l?.symbols?.[c.tier] ?? {} }; };
function hisSum(line: readonly Left[]): { n: number; points: number; times: number; tricks: number; kinds: number } {
  const bar: Record<string, number> = {}; for (const c of line) for (const [k, n] of Object.entries(c.sym)) bar[k] = (bar[k] ?? 0) + n;
  const tricks = Object.values(bar).reduce((p, q) => p + q, 0), kinds = Object.values(bar).filter((q) => q > 0).length, points = line.reduce((p, c) => p + c.points, 0);
  const times = 1 + 0.25 * tricks + [0, 0, 0.5, 1, 2][kinds]!; return { n: Math.floor(points * times * SHARE), points, times, tricks, kinds };
}
/** What goes on his bill (bill): whatever she takes in Act 3 without a fight, but sleep; and what he hits for with each line of it. */
const PER = Number(process.env["PER"] ?? 4), STRIKE = Number(process.env["STRIKE"] ?? 75);
const billed = (key: string): string | null => { if (!RULE.has("bill") || s.run.act !== 3) return null; const m = /^(upgrade|buyCard|buyRelic|removeCard|mech:debt:take)/.exec(key); if (m) return m[1]!.replace("mech:debt:take", "gift"); return /^take/.test(key) && s.run.map?.at && stopOf(s.run.map.at).kind === "stash" ? "stash" : null; };
const LORDS = ["lord", "lord_collection", "lord_deep"];
/** The game with his blow at what his line comes to with `n` of her leavings on it. */
function withHand(left: readonly Left[], n: number, fixed?: number): any {
  const g: any = { ...shipped, content: { ...shipped.content, enemies: { ...shipped.content.enemies } } }, blow = fixed ?? hisSum(left.slice(0, n)).n;
  for (const id of LORDS) {
    const e: any = structuredClone(g.content.enemies[id]);
    for (const a of e.pattern.actions) for (const list of [a.effect, a.hardEffect]) for (const op of list ?? []) if (op.op === "attack") op.amount = blow;
    g.content.enemies[id] = e;
  }
  return g;
}

// ---- state ----------------------------------------------------------------------------------------------------------

if (first === "new") {
  const [boards, name, act, dropCards = "0", dropParts = "0"] = rest;
  const b = readFileSync(boards!, "utf8").trim().split("\n").map((l) => JSON.parse(l)).find((q) => q.name === name);
  const s: any = wholeSave(shipped, { contentHash: contentHash(shipped.content), schema: 1, run: structuredClone(b.run), screen: { screen: "board" } } as never);
  const run = s.run;
  if (act !== undefined && (Number(act) !== run.act || run.map === undefined || run.map.taken.length > 0)) {
    const uids = Object.keys(run.deck).map(Number).sort((a, c) => c - a).slice(0, Number(dropCards));
    for (const u of uids) delete run.deck[u];
    run.relics = run.relics.slice(0, run.relics.length - Number(dropParts));
    run.act = Number(act); run.day = 1; run.closed = run.closed.filter((c: string) => !c.startsWith(`a${act}_`)); delete run.map;
    run.mech.debt = { ...run.mech.debt, offer: null, offers: run.mech.debt.offers.filter((o: any) => o.act !== Number(act)), blessings: run.mech.debt.blessings.filter((q: any) => q.act < Number(act)), owed: run.mech.debt.owed.filter((q: any) => q.act < Number(act)) };
    run.map = makeMap(shipped, run, run.act);
  }
  writeFileSync(file!, JSON.stringify([{ s, x: { left: [], won: null, kinds: [], note: [] } }]));
}
const hist: H[] = JSON.parse(readFileSync(file!, "utf8"));
let { s, x } = hist.at(-1)!;
let game: any = shipped;
const regame = (): void => {
  const lord = s.screen.screen === "encounter" && /^a3_(boss|deep|collection)$/.test(s.screen.enc.caseId);
  if (!lord && x.n !== undefined) x = { ...x, n: undefined };
  if (RULE.has("buys") && lord && x.n === undefined) x = { ...x, n: Math.min(PACE, x.left.length) };
  game = RULE.has("buys") && lord ? withHand(x.left, x.n!) : RULE.has("bill") && lord ? withHand([], 0, PER * (x.bill?.length ?? 0)) : shipped;
};
regame();
const O = (): any => observe(game, s);
const str = (v: unknown): string => (typeof v === "string" ? v : JSON.stringify(v) ?? "");
const mostKind = (bar: any): string[] => { const m = Math.max(...KINDS.map((k) => bar[k])); return m > 0 ? KINDS.filter((k) => bar[k] === m) : []; };

// ---- what is said ---------------------------------------------------------------------------------------------------

const stopOf = (id: string): any => s.run.map.stops.find((q: any) => q.id === id);
const sayStop = (q: any): string => `${q.id} ${q.kind}${q.case ? " " + q.case : ""}`;
function road(): string {
  const m = s.run.map; const row = m.at === null ? -1 : stopOf(m.at).row; const L: string[] = [];
  for (let r = Math.max(0, row); r <= 9; r++) L.push(`   ${m.stops.filter((q: any) => q.row === r).map((q: any) => `${q.id === m.at ? "*" : ""}${sayStop(q)} > ${q.to.map((t: string) => { const a = RULE.has("ways") ? wayAsks(s.run, q, stopOf(t)) : null; return t + (a ? `[${a}]` : ""); }).join(",")}`).join("  |  ")}`);
  return L.join("\n");
}
function fight(): string {
  const o = O(), q = o.screen, v = q.mech.line, t = v.spot?.trick, L: string[] = [];
  L.push(`== T${q.turn} hp ${o.run.hp}/${o.run.maxHp} coin ${o.run.gold} block ${q.player?.block ?? q.block} energy ${q.player?.energy ?? q.energy} grip ${v.grip} draw ${q.piles?.draw ?? "?"}`);
  if (t) L.push(`  SIGN: ${t.says}  MARK ${str(t.sign).slice(0, 200)}`);
  if (v.next?.length) L.push(`  NEXT IN: ${v.next.map((n: any) => n.name + (n.n > 1 ? " x" + n.n : "")).join(" + ")}${v.nextThen?.length ? " THEN " + v.nextThen.map((l: any) => l.map((n: any) => n.name + (n.n > 1 ? " x" + n.n : "")).join("+")).join(", ") : ""} | swing ${v.nextSwing}${v.nextDoes ? " | " + (v.nextDoes.says || v.nextDoes.asks) : ""}`);
  const marks = Object.entries(v.marks ?? {}).filter(([, z]) => z && !(Array.isArray(z) && z.length === 0)).map(([k, z]) => k + (z === true ? "" : "=" + str(z)));
  if (marks.length) L.push("  ON HER: " + marks.join(", "));
  q.enemies.forEach((e: any, i: number) => L.push(`  ${i + 1}. ${e.name} ${e.hp}/${e.maxHp}${e.block ? " BLOCK " + e.block : ""}${e.justIn ? " (just in)" : ""} | ${str(e.intent?.text ?? e.intent).slice(0, 120)}`));
  L.push(`  LINE ${v.cards.length}: ${v.cards.map((c: any) => c.name + "(" + c.points + ")").join(" ")} | bar s${v.bar.spin} g${v.bar.grind} h${v.bar.hands} f${v.bar.flip} leads ${mostKind(v.bar).join("+") || "-"} | x${v.times?.n}`);
  for (const l of v.lands) L.push(`  LAND ${q.enemies.findIndex((e: any) => e.uid === l.foe) + 1} [${l.landing?.deals}]: ${l.words.replace(/^.*?(?=Fells|Leaves|Wins|He |She |It |They |Who |The |You |One |A new|Next|Hits|Takes)/, "").slice(0, 220)}`);
  if (RULE.has("ways")) L.push(`  WAYS OUT: ${opens(v.bar)}`);
  if (x.n !== undefined) L.push(`  HIS LINE (${x.n} of ${x.left.length} down): ${sayHis(x.left)}  he hits for ${hisSum(x.left.slice(0, x.n)).n}, for ${hisSum(x.left.slice(0, x.n - 1)).n} if you land on him; next turn ${hisSum(x.left.slice(0, x.n + PACE)).n}`);
  if (x.held) L.push(`  HE HOLDS (foe ${q.enemies.findIndex((e: any) => e.uid === x.held!.on) + 1}): ${x.held.names.join(", ")}`);
  if (RULE.has("pound") && v.cards.length) L.push(`  IF THIS WINS the pound gets: ${[...new Set(v.cards.filter((c: any) => !c.plain).map((c: any) => c.name))].join(", ")}`);
  if (v.notYet) L.push("  NOT YET: " + v.notYet);
  L.push(`  RIDE takes ${v.ride?.takes}: ${(v.ride?.words ?? "").slice(0, 160)}`);
  const legal = legalActions(game, s).map((a: any) => a.key as string); const can = new Set(legal.map((k) => /^play:(\d+)/.exec(k)?.[1]).filter(Boolean));
  const other = legal.filter((k) => !k.startsWith("play:") && !k.startsWith("endTurn")); if (other.length) { const l = legalActions(game, s) as any[], n = nameActions(game, s, l as never) as any[]; l.forEach((a, i) => { if (!a.key.startsWith("play:") && !a.key.startsWith("endTurn")) L.push(`  key ${a.key}: ${String(n[i]?.name).slice(0, 160)}`); }); }
  const text = process.env["TEXT"] === "1";
  L.push("  HAND: " + q.hand.map((c: any) => `${can.has(String(c.uid)) ? "" : "x"}${c.name} (${c.cost?.n ?? c.cost ?? "-"})${text ? " " + str(c.text).slice(0, 170) : ""}`).join(text ? "\n        " : ", "));
  return L.join("\n");
}
const opens = (bar: any): string => { const at = s.run.map?.at; if (!at) return "?"; const f = stopOf(at), k = mostKind(bar); return f.to.map((t: string) => { const a = wayAsks(s.run, f, stopOf(t)); return `${sayStop(stopOf(t))}${a ? `[${a}${k.includes(a) ? " OPEN" : " shut"}]` : ""}`; }).join(" / "); };
/** The ways on she may take now, by the rule. */
function legalNow(): any[] {
  const l = legalActions(game, s) as any[];
  if (!RULE.has("ways") || s.screen.screen !== "board" || !s.run.map?.at) return l;
  if (RULE.has("climb")) return l;
  const from = stopOf(s.run.map.at);
  return l.filter((a) => { const m = /^travel:(.+)$/.exec(a.key); if (!m) return true; const asks = wayAsks(s.run, from, stopOf(m[1]!)); return asks === null || x.kinds.includes(asks); });
}
function view(): string {
  const o = O(), q = o.screen; if (q.view === "encounter") return fight();
  const L = [`## ${q.view} act ${o.run.act} hp ${o.run.hp}/${o.run.maxHp} coin ${o.run.gold} cards ${Object.keys(s.run.deck).length} parts ${s.run.relics.join(",")}`, `   gifts ${s.run.mech.debt.blessings.map((b: any) => b.id).join(",")} owes ${s.run.mech.debt.owed.map((d: any) => d.god + ":" + d.blessing).join(",") || "-"}`];
  if (RULE.has("buys") && x.left.length) L.push(`   HE HAS: ${sayHis(x.left)}`);
  if (RULE.has("bill") && s.run.act === 3) L.push(`   HIS BILL ${x.bill?.length ?? 0}: ${(x.bill ?? []).join(", ")} = he hits for ${PER * (x.bill?.length ?? 0)}`);
  if (RULE.has("ways") && x.kinds.length) L.push(`   last win led by ${x.kinds.join("+")}`);
  if (RULE.has("door") && x.won) L.push(`   the trick that won: ${x.won.name} (${x.won.points}) sits out the next fight`);
  if (q.view === "board") L.push(road());
  const l = legalNow(); const names = nameActions(game, s, l as never) as any[];
  l.forEach((a, i) => L.push(`  ${i + 1}. ${String(names[i]?.name ?? a.key).slice(0, 260)}${sayOffer(a)}${billed(a.key) ? `   -> his hit ${PER * (x.bill?.length ?? 0)} > ${PER * ((x.bill?.length ?? 0) + 1)}` : ""}   <${a.key.slice(0, 60)}>`));
  return L.join("\n");
}
const sayHis = (left: readonly Left[]): string => `${left.map((c) => `${c.name}(${c.points} ${Object.entries(c.sym).map(([k, n]) => k[0] + n).join("")})`).join(" ")} = ${left.map((_, i) => hisSum(left.slice(0, i + 1)).n).join(" > ")}`;
/** Under buys: what his line comes to if she does this. */
function sayOffer(a: any): string {
  const c = RULE.has("buys") && s.run.act >= 3 ? offer() : null; const t = c && goes(c, a.key); if (!t) return "";
  return `   -> he gets ${t.map((q) => q.name).join(" + ")}: ${hisSum(x.left).n} > ${hisSum([...x.left, ...t]).n}`;
}
function offer(): { card: string; tier: number }[] | null { const q: any = s.screen.queue?.[0]; return s.screen.screen === "reward" && q?.choice === "card" ? q.options : null; }
function goes(cards: { card: string; tier: number }[], key: string): Left[] | null {
  if (!/^(takeCard|skipCard)/.test(key)) return null;
  const left = cards.filter((c) => key !== "takeCard:" + c.card).map(leftOf); if (EACH === "all") return left;
  return left.sort((p, q) => hisSum([...x.left, q]).n - hisSum([...x.left, p]).n || q.points - p.points).slice(0, 1);
}

// ---- moves ----------------------------------------------------------------------------------------------------------

/** The cards out of the deck for one fight (door), given back after it. */
let out: Record<string, unknown> = {};
function act(a: any): string[] | null {
  const before = O(), was = s; const v = before.screen.view === "encounter" ? before.screen.mech.line : null;
  const c = RULE.has("buys") && s.run.act === 3 ? offer() : null; const his = c ? goes(c, a.key) : null;
  let from = s;
  // The door: as she sets out for a fight, the trick that won the last one stays behind.
  if (RULE.has("door") && x.won && /^travel:/.test(a.key) && ["fight", "again", "hard", "last"].includes(stopOf(a.key.slice(7)).kind)) {
    from = structuredClone(s); const u = x.won.uid; if (from.run.deck[u]) { out = { [u]: from.run.deck[u] }; delete from.run.deck[u]; x = { ...x, note: [JSON.stringify(out)] }; }
  }
  const line = billed(a.key); if (line) x = { ...x, bill: [...(x.bill ?? []), line + " " + (a.key.split(":").at(-1) ?? "")] };
  // Over the fence: a way her last win did not open costs her health.
  if (RULE.has("climb") && s.run.map?.at && /^travel:/.test(a.key)) {
    const asks = wayAsks(s.run, stopOf(s.run.map.at), stopOf(a.key.slice(7)));
    if (asks !== null && !x.kinds.includes(asks)) { from = structuredClone(s); from.run.hp = Math.max(1, from.run.hp - CLIMB); console.log(`     ** over the fence (${asks} asked, won by ${x.kinds.join("+")}): -${CLIMB} health`); }
  }
  // The pound: as a fight there opens, the tricks that won the last one are with the first man of it.
  if (RULE.has("pound") && (x.all?.length ?? 0) > 0 && /^travel:/.test(a.key) && POUND.has(stopOf(a.key.slice(7)).case ?? "")) {
    from = structuredClone(s); const deck: Record<string, any> = {}; for (const u of x.all!) if (from.run.deck[u.uid]) { deck[u.uid] = from.run.deck[u.uid]; delete from.run.deck[u.uid]; }
    x = { ...x, held: { deck, on: -1, names: x.all!.map((u) => u.name) } };
  }
  if (x.n !== undefined && x.n > 0 && a.key.startsWith("endTurn:land:") && LORDS.includes(from.screen.enc.enemies.find((e: any) => String(e.uid) === a.key.split(":")[2])?.enemy)) { x = { ...x, n: x.n - 1 }; game = withHand(x.left, x.n!); }
  const r = step(game, from, a.action, { events: true }); if (!r.ok) return null; s = r.state as any;
  if (x.held && x.held.on < 0 && s.screen.screen === "encounter") x = { ...x, held: { ...x.held, on: s.screen.enc.enemies.find((e: any) => /privateer|attendant|framer/.test(e.enemy))?.uid ?? s.screen.enc.enemies[0].uid } };
  if (x.held && s.screen.screen === "encounter" && !s.screen.enc.enemies.some((e: any) => e.uid === x.held!.on && e.hp > 0)) {
    s = structuredClone(s); Object.assign(s.run.deck, x.held.deck); const p = s.screen.enc.piles, back = Object.keys(x.held.deck).map(Number), room = Math.max(0, 10 - p.hand.length);
    p.hand = [...p.hand, ...back.slice(0, room).map((uid) => ({ uid, paired: false }))]; p.window = [...back.slice(room), ...p.window]; console.log(`     ** he falls: ${x.held.names.join(", ")} back in the hand`); x = { ...x, held: null };
  } else if (x.held && was.screen.screen === "encounter" && s.screen.screen !== "encounter") { s = structuredClone(s); Object.assign(s.run.deck, x.held.deck); x = { ...x, held: null }; }
  if (was.screen.screen === "encounter" && s.screen.screen !== "encounter") {
    const lv = v.lands[0]; const bar = v.bar, cards = v.cards.filter((k: any) => !k.plain && k.points > 0);
    const top = [...cards].sort((p: any, q: any) => q.points - p.points)[0];
    x = { ...x, all: [...new Map(v.cards.filter((k: any) => !k.plain).map((k: any) => [Number(k.uid), { uid: Number(k.uid), name: k.name }])).values()] as { uid: number; name: string }[], kinds: mostKind(bar), won: top ? { uid: top.uid ?? top.card, name: top.name, points: top.points } : null };
    if (x.note.length) { s = structuredClone(s); Object.assign(s.run.deck, JSON.parse(x.note[0]!)); x = { ...x, note: [] }; }
    void lv;
  }
  if (his) x = { ...x, left: [...x.left, ...his] };
  // His line: a landing on him knocks the last trick off it before he lands it; each new turn he puts one more down.
  if (RULE.has("buys") && was.screen.screen === "encounter" && s.screen.screen === "encounter" && x.n !== undefined && s.screen.enc.turn !== was.screen.enc.turn) x = { ...x, n: Math.min(x.left.length, x.n + PACE) };
  regame(); hist.push({ s, x });
  return narrate(r.events, before, O(), { content: game.content });
}
let ended = false;
const moves = (first === "new" ? "?" : first ?? "?").split(";").map((m) => m.trim()).filter(Boolean);
for (const m of moves) {
  if (m === "?") continue;
  const u = /^undo ?(\d*)$/.exec(m); if (u) { for (let i = 0; i < Number(u[1] || 1) && hist.length > 1; i++) hist.pop(); ({ s, x } = hist.at(-1)!); regame(); continue; }
  if (m === "unroad") { do hist.pop(); while (hist.length > 1 && hist.at(-1)!.s.screen.screen !== "board"); ({ s, x } = hist.at(-1)!); regame(); continue; }
  if (m === "back") { const t = O().screen.turn; while (hist.length > 1 && (() => { const p: any = hist.at(-2)!.s; return p.screen.screen === "encounter" && p.screen.enc.turn === t; })()) hist.pop(); ({ s, x } = hist.at(-1)!); regame(); continue; }
  if (m === "strike") { if (s.screen.screen !== "fence" || s.run.gold < STRIKE || !x.bill?.length) { console.log("NO: strike"); break; } s = structuredClone(s); s.run.gold -= STRIKE; x = { ...x, bill: x.bill.slice(0, -1) }; hist.push({ s, x }); console.log(`     ** a line struck off for ${STRIKE} coin`); continue; }
  // The searcher of break:hardasks fights it out: "search" sees the draws, "habit" looks one turn ahead.
  if (m === "search" || m === "habit") {
    const { solve } = await import(process.env["SOLVER"] as string), hp = s.run.hp, r: any = m === "search" ? solve(s, 8, 50, "none") : solve(s, 1, 120, "fair", 14);
    if (!r.fs) { console.log(`-- ${m}: no way through found: ${r.h.join(" | ")}`); break; }
    s = r.fs; x = { ...x, n: undefined }; regame(); hist.push({ s, x }); console.log(`-- ${m}: hp ${hp} > ${s.run.hp} in ${r.turns}: ${r.h.join(" | ")}`); continue;
  }
  if (m.startsWith("auto")) {
    const upTo = m.endsWith(" last"), bot = playerBy(m.split(" ").filter((w) => w !== "last")[1] ?? "careful"); const hp = s.run.hp; let turns = 0;
    // "auto last" stops as the last room stands, at the start of a turn, for the hand to play it.
    for (let i = 0; i < 2000 && s.screen.screen === "encounter"; i++) { if (upTo) { const q = O().screen; if (!(q.mech.line.next?.length) && q.mech.line.cards.length + 0 >= 0 && (i === 0 || ended)) break; } ended = false; const l: any = legalAction(game, s, (bot.decide(O(), publicModel(game, s)) as any).key); if (l.key.startsWith("endTurn")) { turns++; const v = O().screen.mech.line; console.log(`   T${turns} ${l.key} line ${v.cards.length} bar s${v.bar.spin} g${v.bar.grind} h${v.bar.hands} f${v.bar.flip} most ${Math.max(0, ...v.lands.map((q: any) => q.landing?.deals ?? 0))} hp ${s.run.hp}`); } act(l); ended = l.key.startsWith("endTurn"); }
    if (s.screen.screen === "encounter") { console.log(`-- brought to the last room: hp ${hp} > ${s.run.hp} in ${turns}`); continue; }
    console.log(`-- fought by the careful player: hp ${hp} > ${s.run.hp} in ${turns}, led by ${x.kinds.join("+")}, best ${x.won?.name}`); continue;
  }
  const legal = legalNow(), q = O().screen; let k: string | undefined; const land = /^land (\d+)$/.exec(m);
  const keys = legal.map((a) => a.key as string);
  if (/^\d+$/.test(m) && q.view !== "encounter") k = keys[Number(m) - 1];
  else if (m.startsWith("go ")) k = keys.find((z) => z === "travel:" + m.slice(3));
  else if (m.startsWith("key ")) k = keys.find((z) => z.startsWith(m.slice(4)));
  else if (m === "ride") k = keys.find((z) => z === "endTurn:ride") ?? keys.find((z) => z.startsWith("endTurn") && !z.includes("land"));
  else if (land) k = keys.find((z) => z === "endTurn:land:" + q.enemies?.[Number(land[1]) - 1]?.uid);
  else if (q.view === "encounter") {
    const [nm, at] = m.split("@"); const e = at === undefined ? null : q.enemies[Number(at) - 1]?.uid;
    const h = q.hand.find((c: any) => c.name.toLowerCase().startsWith(nm!.trim().toLowerCase()) && keys.some((z) => z.startsWith("play:" + c.uid)));
    k = h && (e !== null ? keys.find((z) => z.startsWith("play:" + h.uid + ":") && z.includes(String(e))) : keys.find((z) => z === "play:" + h.uid) ?? keys.find((z) => z.startsWith("play:" + h.uid + ":")));
  }
  if (!k) { console.log("NO: " + m); break; }
  const hp = O().run.hp, lines = act(legal.find((a) => a.key === k)); if (lines === null) { console.log("REFUSED " + k); break; }
  if (k.startsWith("endTurn")) console.log(`-- ${m}: hp ${hp} > ${O().run.hp}\n${lines.slice(0, 14).map((l) => "     " + l.slice(0, 200)).join("\n")}`);
}
console.log(view());
if (process.env["TRY"] !== "1") writeFileSync(file!, JSON.stringify(hist));
void seed;
