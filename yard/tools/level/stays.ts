// stays.ts: whatever in Harrow gives the player something he keeps, and can give it again, or give more, for a turn more in
// the same case: health, money, max health, a card, a better deck. Nobody should stay in a won case for it (the owner, 24
// December 2026; docs/yard/four-dollars/staying.md), so each has the reason beside it why it may stay. What nobody has given a reason
// for stands first. It advises, and stops nothing.
//
//   node tools/level/stays.ts          run in yard/
//
// It reads the data: the cards, the relics, what people and rooms do, what a case pays by how it stands. Of the room rules
// it knows those that say that what they hold goes out with a win (`RoomRule.carries`), and those whose file has a line that
// gives money or health. What a telling of the run gives (Big Sal's $2 for a drink) is in staying.md alone.

import { readFileSync, readdirSync } from "node:fs";
import { noir } from "../../packages/content-noir/src/index.ts";
import { roomRule } from "../../packages/mechanics/src/case/rooms/played.ts";

/** By `kind id`, or `kind id what` where one has two that differ: why nobody stays for it, or why he may. */
const WHY: Readonly<Record<string, string>> = {
  "card owed_captain_toomey": "A favor is used up, and he walks out with no pay.",
  "card owed_mrs_sabo": "A favor is used up.",
  "card sign_it": "A price: the paper stays in his deck. The relic on the drawer is there on turn 1 alone.",
  "card company_credit": "A price: what he owes is hit out of him.",
  "card loaf_of_bread": "Six loaves, and they fill his hand until they are over.",
  "card chalked_hat": "It turns their blows and leaves the case with nobody.",
  "relic hair_of_the_dog": "The first drink of a case alone.",
  "relic dime_novel": "A step fills once.",
  "person sawyer": "Sway only takes from the pay.",
  "person mrs_abernathy": "A blow.",
  "person pops_wetzel": "He burns cards and books, and the card is back when the case is closed.",
  "person nowak_cousin": "Every thing he carries out is off the pay.",
  "person benny_lusk its own: slow": "A price: a slow turn.",
  "person benny_lusk its own: bought": "$25 every fourth turn, and he hits harder each time: $50 cost 23 health. It ends itself.",
  "person amos_crale": "He nails the box shut: 2 more to fill.",
  "person valentine_orr": "A blow.",
  "person the_bailiffs_mover": "He takes a Habit away.",
  "case a_clean_pair_of_hands": "Two ways to end it, and the poor one is the shorter.",
  "case shell_game_act1": "$6 less every turn.",
  "case dips_on_the_trolley_act1": "It holds what they have not taken yet.",
  "case two_undertakers": "Who is left standing pays, and whom he puts down is the fight. The strongest player waited once, a turn for $21.",
  "case down_in_the_third": "He falls on turn 3 or it is no good. The line says so from the start, and it is over with that turn.",
  "case he_cant_talk": "$20 more for leaving him on exactly 1: five turns and 6 health on one board of four. If somebody is seen to wait for it, 1 to 8 pay alike.",
  "case the_pot": "Nothing puts a dollar in, and a blow that hurts takes $10.",
  "case day_twenty": "Sway only goes up, and the pay with it down.",
  "case mrs_abernathy_goes_in": "Never to have hit her can only be lost.",
  "case mrs_toths_furniture": "A thing less every turn. The step that brings one back fills once.",
  "case captain_royce": "It holds the papers he signed, and those are a price.",
  "case the_bag_man_act2": "One bag has the money. Whom he puts down settles it, once.",
  "case coffee_on_the_picket_line_act2": "Five cups, and they only grow fewer.",
  "case one_of_each": "The dead vote again every turn, so a turn more pays only if he puts one of them down in it. That is the case's own question. Not counted.",
  "case the_wire_chief": "One call while he is on the line, the same on every turn.",
  "case air": "Ten energy for the whole dive.",
  "case air_to_the_strongroom": "Ten energy for the whole dive.",
  "case both_sides_of_the_street": "The strikers only go down.",
  "case bread_over_the_wall": "He may go at three loaves, and all six are a favor. That is the case's own question, asked once.",
  "case the_long_drift": "It pays more for being out before turn 4.",
  "case the_reading_room": "It holds the books that are left, and they only grow fewer.",
  "case the_wrong_husband": "Two ways to end it.",
  "case forty_men_at_the_pay_window": "Two ways to end it.",
  "case the_funhouse": "They change places once, as turn 1 ends, and a case closed before that gives the same.",
  "case around_the_block": "Closed, the case gives what the next lap would.",
  "case the_client_wants_to_go": "Two ways to end it, and they come for him by themselves.",
  "case the_toll_on_hill_road": "It holds the card a gate has taken: a price.",
  "case the_dead_cart_act3": "$10 for each of the dead, and 15 to 30 health a turn.",
  "case down_number_nine": "Open: three men come with the first three steps, but the last wave's two on turn 4 ride up as well. A turn more had 8 more max health for 6 health on one board.",
  "case a_truck_off_pier_nine_act1": "$3 for each symbol no step takes, eight at the most, and the water takes 10 to 23 health a turn.",
  "case the_policy_writer_act2": "The nickels come with the damage done him, up to a sum, and he leaves on a set turn.",
  "case bennys_envelope": "What he pays for a slow turn: see Benny Lusk.",
  "lead quiet_job": "Nobody beaten down can only be lost, whoever gets up again.",
  "lead rush_job": "It pays more for being early.",
};

/** What a player keeps when the case is over, by the operation that gives it. A person's or a room's `mech` is the room's own and may be anything. */
const KEPT = new Set(["heal", "reward", "tip", "trade", "getOut", "mech"]);
/** Heard once in a case. */
const ONCE = new Set(["encounterStart", "caseClosed", "firstTurn"]);

type Node = { readonly [k: string]: unknown };
type Found = { readonly who: string; readonly what: string };
const found: Found[] = [];
const said = (op: Node): string => {
  if (op["op"] === "mech") return `its own: ${String(op["ev"])}`;
  if (op["op"] !== "reward") return String(op["op"]);
  return String((op["grant"] as Node)["grant"]);
};
/** Every operation of `x` that gives something kept. */
function gives(x: unknown): string[] {
  if (Array.isArray(x)) return x.flatMap(gives);
  if (x === null || typeof x !== "object") return [];
  const node = x as Node;
  if (typeof node["on"] === "string" && ONCE.has(node["on"])) return [];
  return [...(typeof node["op"] === "string" && KEPT.has(node["op"]) ? [said(node)] : []), ...Object.values(node).flatMap(gives)];
}
const note = (who: string, x: unknown): void => { for (const what of new Set(gives(x))) found.push({ who, what }); };

/** The room rules with a line of their own that gives something, by id. */
const ROOMS = new URL("../../packages/mechanics/src/case/rooms/", import.meta.url);
const GIVES = /gainGold\(es, (?!-)|run\.(?:gold|hp|maxHp) \+?= |op: "(?:reward|heal)"/;
const giving = new Set(
  readdirSync(ROOMS, { recursive: true, encoding: "utf8" })
    .filter((f) => f.endsWith(".ts"))
    .map((f) => readFileSync(new URL(f, ROOMS), "utf8"))
    .filter((code) => GIVES.test(code))
    .flatMap((code) => /^  id: "(\w+)"/m.exec(code)?.[1] ?? []),
);

const { cards, relics, enemies, cases, jobs } = noir.content;
for (const c of Object.values(cards)) note(`card ${c.id}`, [c.base, c.upgraded]);
for (const r of Object.values(relics)) note(`relic ${r.id}`, r);
for (const e of Object.values(enemies)) note(`person ${e.id}`, [e.pattern, e.triggers]);
let once = 0;
for (const c of Object.values(cases)) {
  const who = `case ${c.id}`;
  note(who, c.scene);
  once += gives([c.optional, c.beats]).length;
  // What it pays by how it stands as it closes.
  if ((c.pays ?? []).some((w) => w.counts !== undefined) || (c.pays ?? []).length > 1) found.push({ who, what: "pays by how it stands" });
  if (JSON.stringify(c.onClose).includes('"count"')) found.push({ who, what: "gives by a count as it closes" });
  const rule = (c.mech?.["case"] as { readonly rule?: { readonly id: string } } | undefined)?.rule?.id;
  if (rule !== undefined && roomRule(rule)?.carries === true) found.push({ who, what: "its rule holds something that goes out with him" });
  if (rule !== undefined && giving.has(rule)) found.push({ who, what: "its rule gives as it goes" });
}
for (const j of Object.values(jobs?.kinds ?? {})) if ((j.pays ?? []).some((ways) => ways.length > 1)) found.push({ who: `lead ${j.id}`, what: "pays by how it stands" });

const why = (f: Found): string | undefined => WHY[`${f.who} ${f.what}`] ?? WHY[f.who];
const open = found.filter((f) => why(f) === undefined);
if (open.length > 0) console.log(`NO REASON YET (${open.length})\n${open.map((f) => `  ${f.who}: ${f.what}`).join("\n")}\n`);
console.log(`MAY STAY (${found.length - open.length})`);
for (const f of found) if (why(f) !== undefined) console.log(`  ${f.who}: ${f.what}. ${why(f)}`);
console.log(`\nGiven once, as a step fills: ${once}. A step fills once in a case.`);
const stale = Object.keys(WHY).filter((k) => !found.some((f) => k === f.who || k === `${f.who} ${f.what}`));
if (stale.length > 0) console.log(`\nA reason for what is no longer there: ${stale.join(", ")}`);
