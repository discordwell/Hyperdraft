// What a command brought, in the page's names: a player who types it sees neither the ships go nor the shots.

import { cardName, inFight, partName } from "./game.ts";
import type { Fight, Happening, Run, Seen, Ship } from "./game.ts";
import { count, counted, list } from "./fight.ts";
import { bayName, namesIn, partOfHer, stopId, stopName } from "./words.ts";
import type { Names } from "./words.ts";

const WHY: Readonly<Record<string, string>> = { crushed: "is crushed", destroyed: "is broken", fuel: "is lost, no fuel left", left: "leaves", taken: "is taken", cut: "is cut by his cable", lost: "is lost" };
const side = (by: number): string => (by < 0 ? "port" : "starboard");

/** What went on in a fight. Who only goes where he was seen to go is not told: the next screen says where everybody is. */
function tellFight(g: Ship, v: Seen, events: readonly Happening[], after: Fight | null): string[] {
  const then = after === null ? [] : g.fight.see(after).ships;
  const born = new Map<string, string>(), known = namesIn(g, v), names: Names = (id) => born.get(id) ?? known(id), out: string[] = [];
  const whose = (e: Happening): string => (e["his"] === 1 ? "his" : "her"), it = (e: Happening): string => (e["his"] === 1 ? "He" : "She"), card = (id: unknown): string => cardName(g, String(id));
  const by = (id: unknown): string => (id === "me" ? "she" : id === "him" ? "he" : /^[sf]\d+$/.test(String(id)) ? names(String(id)) : g.called(String(id), g.words));
  /** Blows of one that land at the same place are told as one. */
  let last: { head: string; n: number; armor: number; took: number; dmg: number; lost: string[]; size: number | null; great: boolean } | null = null;
  const flush = (): void => {
    if (last === null) return;
    const { head, n, armor, took, dmg, lost, size, great } = last;
    out.push(`${head}: ${n}${armor > 0 ? `, armor takes ${armor}` : ""}${took > 0 ? `, what lies there takes ${took}` : ""}${size !== null ? ` of ${size}` : great ? (dmg > 0 ? `, hull -${dmg}` : ", no hull lost") : ""}${lost.length > 0 ? `; ${list(lost)} is lost` : ""}`);
    last = null;
  };
  for (const e of events) {
    if (e.t === "hit") {
      const great = e["to"] === "me" || e["to"] === "him", bay = typeof e["bay"] === "number" && e["bay"] >= 0 ? bayName(g, e["bay"]) : e["side"] ?? "bow", head = `${by(e["by"])} hits ${great ? `${e["to"] === "me" ? "her" : "his"} ${bay}` : names(String(e["to"]))}`;
      if (last !== null && last.head !== head) flush();
      last ??= { head, great, n: 0, armor: 0, took: 0, dmg: 0, lost: [], size: great ? null : typeof e["size"] === "number" ? e["size"] : null };
      const n = Number(e["n"] ?? Number(e["dmg"]) + Number(e["stopped"] ?? 0));
      last.n += n; last.armor += Number(e["armor"] ?? 0); last.dmg += Number(e["dmg"]); last.took += great ? Math.max(0, n - Number(e["armor"] ?? 0) - Number(e["dmg"])) : 0;
      if (e["lost"] === true && great) last.lost.push(card(e["card"]));
      continue;
    }
    if (e.t !== "shove") flush();
    switch (e.t) {
      case "new": {
        const p = e["piece"] as { readonly id: string; readonly kind: string; readonly card?: string };
        born.set(p.id, `${g.words.cards[p.card ?? then.find((q) => q.id === p.id)?.card ?? ""]?.name ?? g.called(p.kind, g.words)} ${p.id}`);
        out.push(`${names(p.id)} ${e["due"] !== undefined || e["bay"] === undefined ? "comes" : `leaves ${whose(e)} ${partOfHer(g, e["bay"])}`}`);
        break;
      }
      case "gone": if (e["id"] === "me" || e["id"] === "him") out.push(`${e["id"] === "me" ? "SHE" : "HE"} BREAKS UP`); else if (WHY[e["why"]] !== undefined) out.push(`${names(e["id"])} ${WHY[e["why"]]}`); break;
      case "home": out.push(`${card(e["card"])} comes aboard${e["bay"] == null ? "" : ` at ${whose(e)} ${bayName(g, e["bay"])}`}`); break;
      case "gun": out.push(`${e["id"] === "me" ? "Her" : e["id"] === "him" ? "His" : `${names(e["id"])}'s`} ${card(e["card"])}${typeof e["bay"] === "number" ? ` at ${bayName(g, e["bay"])}` : ""} fires`); break;
      case "shot": if (e["at"] !== null) out.push(`${names(e["id"])} fires`); break;
      case "work":
        if (e["how"] === "rob") out.push(`${names(e["id"])} takes ${card(e["card"])}${e["to"] === "him" || e["to"] === "me" ? ` out of ${e["to"] === "me" ? "her" : "his"} ${bayName(g, e["bay"])}` : ` from ${names(e["to"])}`}`);
        else if (e["how"] === "guard") out.push(`${names(e["id"])} stops a hit on ${by(e["to"]) === "she" ? "her" : by(e["to"]) === "he" ? "him" : by(e["to"])}`);
        else if (e["how"] === "board") out.push(`${names(e["id"])} boards ${e["to"] === "me" ? "her" : e["to"] === "him" ? "him" : names(e["to"])}`);
        else if (e["how"] === "shove" || e["how"] === "pull") out.push(`${names(e["id"])} ${e["how"] === "pull" ? "pulls" : "pushes"} ${e["to"] === "me" ? "her" : e["to"] === "him" ? "him" : names(e["to"])}`);
        else if (e["how"] === "clear") out.push(`${names(e["id"])} goes for ${names(e["to"])}`);
        break;
      case "ram": out.push(e["by"] === "both" ? `Bow meets bow: ${e["dmg"]} hull each` : `${e["by"] === "me" ? "She rams him" : "He rams her"}, ${e["side"]}: ${e["dmg"]} hull, and it costs ${e["by"] === "me" ? "her" : "him"} ${e["cost"]}`); break;
      case "turn": if (e["id"] === "me" || e["id"] === "him") out.push(`${e["id"] === "me" ? "She" : "He"} swings${typeof e["by"] === "number" ? ` to ${side(e["by"])}` : ""}`); break;
      case "held": out.push(e["id"] === "me" || e["id"] === "him" ? `${e["id"] === "me" ? "She" : "He"} is held and does not go on` : v.small.some((q) => q.id === e["id"] && q.kind === "torpedo") || /torpedo|spread/i.test(names(e["id"])) ? "" : `${names(e["id"])} can't get by`); break; // a torpedo that is stopped strikes, and that is told
      case "shut": out.push(`${e["his"] === 1 ? "His" : "Her"} ${bayName(g, e["bay"])} is shut ${e["why"] === "taken" ? "for the rest of the fight" : "next turn"}`); break;
      case "state": if (e["is"] === "held") out.push(`${e["id"] === "him" ? "He" : e["id"] === "me" ? "She" : names(e["id"])} is held`); break;
      case "taken": out.push(`${names(e["id"])} has taken ${e["bay"] === null ? "a ship" : `the ${bayName(g, e["bay"])}`}`); break;
      case "breaks": out.push(`None of ${e["id"] === "him" ? "his" : "her"} ships is out and half of the hull is gone: ${e["id"] === "him" ? "he" : "she"} breaks`); break;
      case "away": out.push(e["beaten"] === true ? "He leaves, beaten" : "He gets away"); break;
      case "use": if (e["his"] === 1) out.push(`He plays ${card(e["id"])}`); break;
      case "load": out.push(`${it(e)} loads the ${card(e["card"])}${typeof e["bay"] === "number" ? ` at ${bayName(g, e["bay"])}` : ""}`); break;
      case "order":
        if (e["his"] === 1 && e["what"] === "fire") out.push("He orders Fire");
        else if (e["what"] === "speed") out.push(`${it(e)} goes one ${Number(e["by"]) > 0 ? "faster" : "slower"}`);
        else if (e["what"] === "part" && e["is"] === "done") out.push(`${it(e)} has ${partName(g, String(e["id"]))} now`);
        break;
      case "called": out.push(e["right"] === true ? `Called right: he swings to ${side(e["by"])}, and has no orders` : `He swings to ${side(e["by"])}: not what was called`); break;
      case "roll": out.push(`${it(e)} rolls: port and starboard bays have changed places`); break;
      case "sweep": out.push(`${whose(e) === "his" ? "His" : "Her"} Wrecking Ball sweeps round to ${side(e["by"])}`); break;
      case "haul": out.push(`${names(e["id"])} ${e["back"] === 1 ? "sets back what it took along" : `takes ${names((e["piece"] as { readonly id?: string } | undefined)?.id ?? "rubble")} along`}`); break;
      case "scrap": if (e["stopped"] === 1) out.push("A thrown card is shot down"); break;
      case "drift": out.push("The rubble moves a space"); break;
      case "parts": out.push("He breaks in two: both halves fight on"); break;
      case "plates": out.push("Ice is pushed in between the two"); break;
    }
  }
  flush();
  // A gun of 5 goes off in two events, and says so once.
  return out.filter((x, i) => x !== "" && x !== out[i - 1]);
}

const drawn = (g: Ship, was: Seen, is: Seen): string[] => { const new_ = is.hand.filter((c) => !was.hand.some((x) => x.uid === c.uid)); return new_.length === 0 ? [] : [`Into her hand: ${counted(new_.map((c) => cardName(g, c.id)))}`]; };
/** What is in one list and not in the other, each as often as it is. */
const more = (is: readonly string[], was: readonly string[]): string[] => { const left = [...was]; return is.filter((x) => { const i = left.indexOf(x); if (i < 0) return true; left.splice(i, 1); return false; }); };

/** What came of her between two moments of the run, a fight or a stop between them. */
function changed(g: Ship, was: Run, is: Run): string[] {
  const out: string[] = [], cards = (l: readonly string[]): string => counted(l.map((id) => cardName(g, id)));
  if (is.hull !== was.hull) out.push(`Hull ${was.hull} to ${is.hull} of ${is.of}`);
  if (is.steel !== was.steel) out.push(`Steel ${was.steel} to ${is.steel}`);
  const into = more(is.deck, was.deck), off = more(was.deck, is.deck), parts = more(is.parts, was.parts), gone = more(was.parts, is.parts);
  if (into.length > 0) out.push(`Into her deck: ${cards(into)}`);
  if (off.length > 0) out.push(`Out of her deck: ${cards(off)}`);
  if (parts.length > 0) out.push(`New on her: ${list(parts.map((id) => partName(g, id)))}`);
  if (gone.length > 0) out.push(`Left behind: ${list(gone.map((id) => partName(g, id)))}`);
  return out;
}

/** `met`: the state in which he gave his orders, `his` what he did then. */
export function happened(g: Ship, was: Run, is: Run, key: string, events: readonly Happening[], met: Run | null, his: readonly Happening[]): string[] {
  const f = inFight(was), out: string[] = [], now = inFight(is);
  if (key === "undo") return ["Taken back"];
  if (f !== null) out.push(...tellFight(g, g.fight.see(f), events, inFight(met ?? is)));
  if (f !== null && key !== "end" && now !== null) out.push(...drawn(g, g.fight.see(f), g.fight.see(now)));
  if (is.place === "end") out.push(is.end === "won" ? "THE RUN IS WON" : "THE RUN IS LOST");
  else if (f !== null && now === null) {
    const w = is.here?.won;
    out.push(w?.away !== undefined && w.away !== null && w.away !== 0 ? "The fight is over: he got away" : "The fight is won", ...changed(g, was, is));
    if ((w?.jammed ?? 0) > 0) out.push(`Half of her hull or less is left: ${count(w!.jammed!, "Jammed card")} in her deck`);
  } else if (key === "sail") {
    out.push(...changed(g, was, is));
    const q = g.run.stopAt(is);
    out.push(is.act !== was.act ? `Act ${is.act + 1}, ${g.table.ACTS[is.act]!.name}` : `She comes to ${is.at > g.run.rows(is) ? "the end of the act" : stopId(is.at, is.way.at(-1) ?? 0)}: ${stopName(g, is, q)}`);
  } else if (key === "look") out.push(...changed(g, was, is), "She has looked further in");
  if (met !== null) out.push(...tellFight(g, g.fight.see(inFight(met)!), his, now).map((x) => `His orders: ${x}`));
  return out;
}
