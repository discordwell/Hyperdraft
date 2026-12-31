// What a step did, in lines. Between the fights the game tells it itself (client/engine.ts `narrate`); of a turn that ended it is told here step by step: his row, the night, theirs, and the morning.

import { list } from "../hold/say.ts";
import type { Ev, Fight, Man, Mtw, Shown } from "./game.ts";
import { cardName, everybody, letterOf } from "./names.ts";

/** What somebody has done, one after the other or, in a long evening, in all of it. `sets`: somebody else worked because of them. */
type Doing = { readonly id: number; times: number; readonly hours: Map<number, number>; readonly made: Map<string, number>; /** Calls. */ picked: number; cost: number; sets: boolean };
/** So many on one place have signed, and so many are left there. */
type Signed = { readonly place: number; n: number; left: number };
type Part = string | Doing | Signed;
type Told = { readonly head: string; readonly parts: Part[] };
/** With more than so many things in one evening it is told what each of them did in all of it. */
const FEW = 10;
const MADE = { emails: "emails", calls: "calls", push: "more hours each for whoever comes after", shrug: "shrug" } as const;

/** Whoever is in it at any moment, by their id: some come and go within one evening. */
function whoIn(g: Mtw, was: Fight, ev: readonly Ev[], fight: Fight): (id: number) => string {
  const all = new Map<number, Pick<Man, "id" | "who">>([...everybody(fight), ...everybody(was)].map((m) => [m.id, m]));
  for (const e of ev) for (const m of e.t === "arrive" || e.t === "join" || e.t === "poach" ? [e.man] : e.t === "letter" ? (e.with ?? []) : []) if (!all.has(m.id)) all.set(m.id, m);
  const many = new Map<string, number>();
  for (const m of all.values()) many.set(m.who, (many.get(m.who) ?? 0) + 1);
  return (id) => ((m) => (m === undefined ? "somebody" : many.get(m.who)! > 1 ? `${g.people.PEOPLE[m.who]!.name} ${letterOf(id)}` : g.people.amid(m.who)))(all.get(id));
}

/** What a turn's end did, or a card, or anything else in a fight. */
export function fightTold(g: Mtw, { was, ev, fight }: Shown): readonly string[] {
  if (was === null) return [];
  const name = whoIn(g, was, ev, fight), { count } = g.note, big = (x: string): string => x.charAt(0).toUpperCase() + x.slice(1), card = (uid: string): string => cardName(g, g.rules.cardOf(fight, uid));
  const ended = ev.some((e) => e.t === "evening"), all: Told[] = [{ head: "", parts: [] }];
  const aside = new Map<number, Map<string, number>>();
  const by = new Map<number, number>();
  let doing: Doing | null = null, round = 0, hours = 0, night = 0, held = 0, back = 0;
  /** Whom The One-Thing Man says no to, and how many hours it is by now. */
  const no = new Map<number, number>();
  // Of the whole day, as his seat says it: what he had refused before the evening is in it.
  let before = was.no === was.day ? Math.max(0, ...Object.values(was.heaps ?? {})) : 0;
  // What comes of a round of the night is told after its hours.
  const rounds: Part[] = [];
  const say = (x: Part): void => void (round > 0 ? rounds : all.at(-1)!.parts).push(x);
  const closes = (): void => { if (round > 0) all.at(-1)!.parts.push(`round ${round} +${count(night)} h`, ...rounds.splice(0)); (round = 0), (night = 0); };
  // `more`: what is told next came of it, as cans for everybody do, so that it is not said that nothing did.
  const flush = (more = false): void => {
    if (doing !== null && (doing.hours.size > 0 || doing.made.size > 0 || doing.picked > 0 || doing.cost > 0 || (doing.times > 0 && !more))) say(doing);
    doing = null;
  };
  // What somebody else writes while one is at it (a Receptionist, of what is meant for him) is told after the others: it had cut what that one did in two.
  const beside = (): void => { for (const [id, made] of aside) say({ id, times: 0, hours: new Map(), made, picked: 0, cost: 0, sets: false }); aside.clear(); };
  const at = (id: number): Doing => { if (doing?.id !== id) { flush(); doing = { id, times: 0, hours: new Map(), made: new Map(), picked: 0, cost: 0, sets: false }; } return doing!; };
  const head = (h: string): void => { flush(); beside(); all.push({ head: h, parts: [] }); };
  const what = (x: string): void => { flush(true); say(x); };
  const says = (x: Part): string => {
    if (typeof x === "string") return x;
    if ("place" in x) return `${name(x.place)}: ${x.n === 1 ? "one signs" : `${count(x.n)} sign`}, ×${x.left} left`;
    const did = [...(x.picked > 0 ? [`picks up ${count(x.picked)} ${x.picked === 1 ? "call" : "calls"}`] : []), ...[...x.hours].map(([to, n]) => `${count(n)} h to ${name(to)}`), ...[...x.made].map(([k, n]) => `${n > 0 ? "+" : "−"}${count(Math.abs(n))} ${MADE[k as keyof typeof MADE]}`), ...(x.cost > 0 ? [`−${count(x.cost)}`] : [])];
    return `${x.id === 0 ? "" : `${name(x.id)}${x.times > 1 ? ` works ${count(x.times)} times` : ""}: `}${did.length > 0 ? did.join(", ") : x.sets ? "work again" : "nothing comes of it"}`;
  };
  const denied = (): void => { for (const [id, n] of no) what(`NO to ${name(id)}, who handed over the most: ${count(n)} hours don't count`); no.clear(); };
  /** What a Rule Keeper takes for how often somebody has worked: told once, for each of them. */
  const fines = new Map<number, number>();
  let judge = 0, fine = false;
  const fined = (): void => { if (fines.size > 0) what(`${big(name(judge))}'s rule: −${count([...fines.values()].reduce((n, k) => n + k, 0))} patience, for working too often: ${list([...fines].map(([id, n]) => `${name(id)}${n > 1 ? ` ${count(n)} times` : ""}`))}`); fines.clear(); };
  for (const e of ev) {
    if (e.t === "theirs" || e.t === "morning") (denied(), fined());
    // Of a night it is told round by round what it came to, and who signed in it: twelve rounds of nine people would be a page.
    const late = round > 0;
    switch (e.t) {
      case "evening": head("Your row"); break;
      case "night": head("Overtime"); break;
      case "round": flush(); closes(); round = e.r; break;
      case "theirs": flush(); closes(); head("Theirs"); break;
      case "morning": head(`Day ${e.day}`); break;
      case "work":
        if (late) break;
        ((d: Doing | null) => { if (d !== null && d.id === e.why) d.sets = true; })(doing);
        at(e.id).times++;
        break;
      case "strike":
        if (e.side === 0) { add(by, e.by, e.n - e.held); hours += e.n - e.held; back += e.held; if (late) night += e.n - e.held; else add(at(e.by).hours, e.at, e.n - e.held); }
        else if (fine) fine = false;
        else { at(e.by).cost += e.n; held += e.held; }
        break;
      case "make": if (!late && e.n !== 0) add(doing !== null && (doing as Doing).id !== e.by ? (aside.get(e.by) ?? aside.set(e.by, new Map()).get(e.by)!) : at(e.by).made, e.what, e.n); break;
      case "picks": if (!late) at(e.by).picked += e.n; break;
      case "tired": if (e.n > 0) at(everybody(fight).find((m) => m.who === g.people.ME)?.id ?? 1).cost += e.n; else what(`${g.who.HERO}'s own work is forgotten, +${-e.n} patience`); break;
      case "signs": what(`${name(e.id)} signs`); break;
      case "join":
        if (e.from !== "street" && !late && !ended) break;
        flush();
        ((last) => { const signs = last.at(-1) === `${name(e.man.id)} signs`; if (signs) last.pop(); say(`${name(e.man.id)}${signs ? " signs and" : ""} sits down`); })(round > 0 ? rounds : all.at(-1)!.parts);
        break;
      case "home": what(`${name(e.id)} goes home`); break;
      case "many": flush(); say(e.signs === true ? { place: e.id, n: 1, left: e.many } : `${name(e.id)} ×${e.many}`); break;
      case "full": what(e.early === true ? `Tomorrow evening would fill the week without another card: ${name(e.id)} signs a day early` : `${name(e.id)}: the week is full`); break;
      case "no": ((n) => (no.clear(), no.set(e.id, n + e.n)))([...no.values()][0] ?? before); break;
      case "done": what(`${name(e.id)} is done for today`); break;
      // Another week of his begins with another no.
      case "anew": denied(); before = 0; what(`${name(e.id)}: next week, ${count(e.free)} h free, step ${e.step}`); break;
      case "closes": what(`${name(e.id)} is out of money: ${count(e.free)} h free again, step ${e.step}`); break;
      case "reopen": what(`${name(e.id)}: ${count(e.free)} h free again`); break;
      case "letter": what(`He's back! ${e.names} signed for ${name(e.id)}: ${count(e.free)} h${(e.with ?? []).length > 0 ? `, and with him ${list(e.with!.map((m) => `${name(m.id)}${g.rules.manyOf(m) > 1 ? ` ×${m.many}` : ""}`))}` : ""}`); break;
      case "poach": what(`Taken back: ${name(e.man.id)}`); break;
      case "chute": what(`Golden Parachute: ${name(e.id)} goes home in your place, and you have ${e.left} patience`); break;
      case "arrive": what(`${name(e.id)} comes down${e.top === true ? ": the boss" : ""}`); break;
      case "step": what(`${name(e.id)} on step ${e.step}`); break;
      case "sleep": what(`${name(e.id)} sleeps`); break;
      case "pair": what(`${name(e.b)} outdoes ${name(e.a)}`); break;
      case "cans": what(`${e.by === 0 ? "" : `${name(e.by)}: `}+${e.n} ${e.n === 1 ? "can" : "cans"} for everybody`); break;
      case "off": what(`${count(e.n)} h of ${e.by === 0 ? "the card" : name(e.by)} put off until tomorrow`); break;
      case "answer": what(`${e.gnome === true ? "the gnome answers" : "answered"}: ${g.survey.askedNow(was, { by: e.id, q: e.q, k: everybody(was).find((m) => m.id === e.id)?.step ?? 1 }, g.people.amid).words[e.a]}${((then) => (then === undefined ? "" : `. "${then}"`))(g.survey.questionOf(e.q).answers[e.a].then)}`); break;
      case "back": what(`Major revisions: ${card(e.uid)} comes back and does nothing`); break;
      case "returned": what(`${name(e.id)} is sent back, and does nothing`); break;
      case "horn": what("HOOOONK"); break;
      case "draw": what(`you draw ${card(e.uid)}`); break;
      case "stays": what(`${card(e.uid)} stays`); break;
      case "turned": what(`your row turns round: ${list(e.row.map(name))}`); break;
      case "kept": what(`${name(e.id)} is kept busy by ${name(e.by)}, and does nothing this evening`); break;
      case "guest": what(`${name(e.id)} is ${name(e.by)}'s guest all night, and sleeps tomorrow`); break;
      case "fine": (judge = e.by), (fine = true), fines.set(e.id, (fines.get(e.id) ?? 0) + 1); break;
      case "copied": ((q) => what(`${name(e.by)} makes a copy of your highest: ${name(e.id)}${(q?.step ?? 1) > 1 ? `, step ${q!.step}` : ""}${fight.lift.some((m) => m.id === e.id) ? ", who waits upstairs" : ""}`))(everybody(fight).find((m) => m.id === e.id)); break;
      case "seat": case "aim": case "sits": case "card": case "gift": case "pay": break;
    }
  }
  flush();
  closes();
  beside();
  denied();
  fined();
  const out = all.filter((x) => x.parts.length > 0).map(({ head: h, parts }) => `${h === "" ? "" : `${h}: `}${big(together((parts.length > FEW ? inAll(parts) : parts).map(says)))}.`);
  if (!ended) return out;
  const cost = was.patience - fight.patience;
  // Who did it: the numbers that run up over their heads while it plays.
  const most = [...by].filter(([, n]) => n > 0).sort((a, b) => b[1] - a[1]), who = most.length < 2 ? "" : ` (${most.slice(0, 5).map(([id, n]) => `${id === 0 ? "cards" : name(id)} ${count(n)}`).join(", ")}${most.length > 5 ? `, the others ${count(most.slice(5).reduce((n, x) => n + x[1], 0))}` : ""})`;
  return [...out, `In all: ${count(hours)} ${hours === 1 ? "hour" : "hours"} handed over${who}${back > 0 ? `, ${count(back)} they shrugged off` : ""}. Patience ${was.patience} › ${fight.patience}${cost > 0 && held > 0 ? `, and ${count(held)} shrugged off` : ""}.`, ...endsWith(g, fight)];
}
const add = <K,>(m: Map<K, number>, k: K, n: number): void => void m.set(k, (m.get(k) ?? 0) + n);
/** A long evening by who did what in all of it, in the order in which they began. Of a number that went up (×2, ×3) the last is told. */
function inAll(parts: readonly Part[]): readonly Part[] {
  const out = new Map<string, Part>();
  for (const x of parts) {
    const k = typeof x === "string" ? x.replace(/ ×\d+$/, " ×") : "place" in x ? `place ${x.place}` : `by ${x.id}`, had = out.get(k);
    if (typeof x === "string") out.set(k, x);
    else if ("place" in x) out.set(k, { ...x, n: x.n + (had === undefined ? 0 : (had as Signed).n) });
    else {
      const all: Doing = had === undefined ? { id: x.id, times: 0, hours: new Map(), made: new Map(), picked: 0, cost: 0, sets: false } : (had as Doing);
      (all.times += x.times), (all.picked += x.picked), (all.cost += x.cost), (all.sets ||= x.sets);
      for (const [to, n] of x.hours) add(all.hours, to, n);
      for (const [what, n] of x.made) add(all.made, what, n);
      out.set(k, all);
    }
  }
  return [...out.values()];
}
/** Draws of a morning, and steps, are one thing each. */
function together(parts: readonly string[]): string {
  const draws = parts.filter((x) => x.startsWith("you draw ")).map((x) => x.slice(9)), rest = parts.filter((x) => !x.startsWith("you draw "));
  const ups = new Map<string, string>();
  const some = rest.flatMap((x) => ((m) => (m === null ? [x] : ups.has(m[1]!) ? (ups.set(m[1]!, m[2]!), []) : (ups.set(m[1]!, m[2]!), [`@${m[1]}`])))(/^(.*) on step (\d+)$/.exec(x))).map((x) => (x.startsWith("@") && ups.has(x.slice(1)) ? `${x.slice(1)} goes to step ${ups.get(x.slice(1))}` : x));
  const asleep = some.filter((x) => x.endsWith(" sleeps")).map((x) => x.slice(0, -7)), told = asleep.length < 2 ? some : [...some.filter((x) => !x.endsWith(" sleeps")), `${list(asleep)} sleep`];
  return [...told, ...(draws.length === 0 ? [] : [`you draw ${draws.join(", ")}`])].join("; ");
}
/** The words over a fight that is over. */
function endsWith(g: Mtw, f: Fight): readonly string[] {
  if (f.over === null) return [];
  const [boss] = g.people.readWho(g.rules.buildingOf(f).top[0]);
  return [f.over === "won" ? `${g.people.inSentence(boss)} ${g.people.worksOf(boss)} for you now.` : g.words.ENDINGS.lost.title];
}
