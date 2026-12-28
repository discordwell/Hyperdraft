// One evening of a run that is built round one person, as a list of what was pressed: the fight of acts 3 and 4 with the greatest night
// that took some days to come to. For looking at whether each of those who are higher up has a run of their own.
//   node games/make-them-work/players/evening.ts --who chief --mates consultant,poster --cards conference,voicemail --never night,lawyer [--runs 40]

import { parseArgs } from "node:util";
import { game } from "../content/index.ts";
import { GROUP_NAMES, NAMES } from "../content/words.ts";
import { PEOPLE } from "../fight/people.ts";
import { type Fight, cardOf, step } from "../fight/rules.ts";
import { builtOn } from "./run.ts";

const { values: v } = parseArgs({ options: { who: { type: "string", default: "chief" }, mates: { type: "string", default: "" }, cards: { type: "string", default: "" }, never: { type: "string", default: "" }, runs: { type: "string", default: "40" }, from: { type: "string", default: "1" } } });
const round = { who: v.who, mates: v.mates.split(","), cards: v.cards.split(",") }, never = new Set(v.never.split(","));
type Told = { readonly worth: number; readonly lines: readonly string[] };
const run = game.rules, called = (id: string): string => PEOPLE[id]!.name, told: Told[] = [];
let won = 0;
for (let seed = Number(v.from); seed < Number(v.from) + Number(v.runs); seed++) {
  const player = builtOn(round, never)(seed);
  let s = run.newRun({ seed, difficulty: "hard" }), given = false, lines: string[] = [], days = 0, before = 0, nth = 0, great = 0;
  while (run.ended(s) === null) {
    if (!given && s.place.at === "chart" && s.asks.length === 0 && s.path.length === 1) ((given = true), (s = structuredClone(s)), (s.own.along = [v.who, ...s.own.along].slice(0, 3)));
    const key = player(s), f = s.place.at === "fight" && s.asks.length === 0 ? (s.place.fight as Fight) : null;
    if (f !== null) {
      if (f.day !== days) {
        if (f.day === 1) {
          const deck = new Map<string, number>();
          for (const c of s.deck) ((n) => deck.set(n, (deck.get(n) ?? 0) + 1))(`${NAMES[c.id]}${c.level > 0 ? "+" : ""}`);
          lines = [`Act ${s.act}, ${GROUP_NAMES[f.group]}, seed ${seed}. On the chairs: ${s.own.along.map(called).join(", ")}. The list: ${[...deck].map(([n, k]) => (k > 1 ? `${n} x${k}` : n)).join(", ")}.`];
          [before, nth, great] = [f.patience, 0, 0];
        }
        days = f.day;
        lines.push(`Day ${f.day}, patience ${f.patience}. Up there: ${f.room.map((m) => `${called(m.who)}${m.top === true ? " (the boss)" : ""} ${m.free} h`).join(", ")}. His row: ${f.crew.map((m) => `${called(m.who)}${m.step > 1 ? ` on step ${m.step}` : ""}${m.asleep ? ", asleep" : ""}`).join(", ")}.`);
      }
      const { state, events } = step(f, key.slice(2)), [what, uid, a, b] = key.slice(2).split(":"), at = (id: string | undefined): string => ((m) => (m === undefined ? "" : ` on the ${called(m.who)}`))([...f.crew, ...f.room, ...f.lift].find((m) => String(m.id) === id));
      const hours = events.reduce((n, e) => n + (e.t === "strike" && e.side === 0 ? e.n : 0), 0), signs = events.flatMap((e) => (e.t === "signs" ? [called([...f.room, ...f.lift, ...state.crew].find((m) => m.id === e.id)?.who ?? "intern")] : [])), rounds = events.filter((e) => e.t === "round").length;
      const by = new Map<string, number>();
      for (const e of events) if (e.t === "strike" && e.side === 0) ((n) => by.set(n, (by.get(n) ?? 0) + e.n))(called([...state.crew, ...f.crew, ...f.room].find((m) => m.id === e.by)?.who ?? "doug"));
      const most = [...by].sort((x, y) => y[1] - x[1]).slice(0, 3).map(([n, k]) => `${n} ${k}`).join(", ");
      const set = new Map<string, number>();
      for (const e of events) if (e.t === "work" && e.side === 0 && e.why > 0) ((n) => set.set(n, (set.get(n) ?? 0) + 1))(called([...state.crew, ...f.crew, ...f.room].find((m) => m.id === e.why)?.who ?? "doug"));
      const sets = [...set].sort((x, y) => y[1] - x[1]).slice(0, 2).map(([n, k]) => `the ${n} made others work ${k} times`).join(", ");
      lines.push(`  ${what === "play" ? `${NAMES[cardOf(f, uid!).id]}${cardOf(f, uid!).level > 0 ? "+" : ""}${at(a)}${at(b)}` : what === "ot" ? "OVERTIME" : what === "end" ? "END TURN" : `presses${at(uid)}${what === "sit" ? " Doug, who sits down" : ""}`}${hours > 0 ? `: ${hours} hours${rounds > 0 ? ` in ${rounds} rounds` : ""} (${most}${sets === "" ? "" : `; ${sets}`})` : ""}${signs.length > 0 ? `. Sign: ${signs.join(", ")}` : ""}`);
      if (hours > great) great = hours;
      if (what === "play") nth++;
      if (state.over === "won") {
        lines.push(`Won on day ${f.day}, ${before - state.patience} patience lost.`);
        const own = Math.max((by.get(called(v.who)) ?? 0) / Math.max(1, hours), (set.get(called(v.who)) ?? 0) / Math.max(1, events.filter((e) => e.t === "work" && e.side === 0).length));
        if (s.act >= 3) told.push({ worth: Math.min(great, 6000) * (f.day >= 2 && f.day <= 5 ? 1 : 0.2) * Math.min(1, nth / 6) * (0.2 + own), lines });
      }
      if (state.over !== null) days = 0;
    }
    const r = run.step(s, key);
    if (!r.ok) throw new Error(r.why);
    s = r.state;
  }
  if (run.ended(s) === "won") won++;
}
console.log(`${called(v.who)}: ${told.length} fights won in acts 3 and 4, ${won} of ${v.runs} runs won.\n${told.sort((a, b) => b.worth - a.worth).slice(0, 1).map((t) => t.lines.join("\n")).join("\n\n")}`);
