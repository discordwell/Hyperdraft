// What a player who wins as soon as she can has of it: `node stay/base.ts ACT SHUFFLES [PARTS] [CARDS]`: a line a fight, then the means.
import { open, play, toWin, turnOf, lineS, alive, inFight, lost, barSize, notch } from "./lib.ts";
import { ACT1, ACT2, ACT3, boards3, runOf, FIGHTS_OF } from "./decks.ts";
const [, , act = "2", from = "0", to = "1", parts = "", cards = ""] = process.argv;
const A = Number(act), T = A === 1 ? ACT1 : A === 2 ? ACT2 : [...ACT3, ...boards3().slice(0, Number(process.env["B3"] ?? 6))];
const rows: any[] = [];
for (let i = Number(from); i < Number(to); i++) for (const t of T) for (const key of (process.env["FIGHTS"]?.split(",") ?? FIGHTS_OF[A]!)) {
  const run = runOf(t, { parts: parts === "" ? [] : parts.split(","), cards: cards === "" ? [] : cards.split(","), drop: ["notched_deck", "hat_on_the_ground", "long_ride_home", "stamp_of_approval", "finders_keepers"].filter((p) => !parts.split(",").includes(p)) });
  const s0: any = open(run, key, i);
  const c = { lands: 0, fellLands: 0, fells: 0, rises: 0, first: null as any, plays: 0, big: 0, w: null as any, seven: 0, twice: 0 };
  let before = 0;
  const t0 = Date.now();
  const r = play(s0, toWin, { m: 10, k: 5, ends: 3 }, (b, a, n) => {
    if (a.t === "play" && inFight(n) && (lineS(n)?.cards.length ?? 0) > (lineS(b)?.cards.length ?? 0)) c.plays++;
    const lb = lineS(b), up = alive(b).length, was = alive(b).reduce((x: number, e: any) => x + e.hp + e.block, 0);
    const landed = a.t === "endTurn" && /^land/.test((a as any).payload);
    if (landed) {
      c.lands++;
      const gone = up - (inFight(n) ? alive(n).filter((e: any) => alive(b).some((x: any) => x.uid === e.uid)).length : 0);
      if (gone > 0) c.fellLands++;
      c.fells += gone;
      const deals = Number(((n.run.mech["line"] as any)?.company?.before ?? 0)) || 0;
      if (lb.bar.spin >= 4) c.seven++;
      if (c.first === null) c.first = { turn: turnOf(b), bar: barSize(lb.bar), tricks: lb.cards.length };
      if (!inFight(n)) c.w = { bar: barSize(lb.bar), kinds: Object.values(lb.bar).filter((x: any) => x > 0).length, spin: lb.bar.spin, tricks: lb.cards.length };
    }
  });
  const over = (r.state.run.mech["line"] as any)?.over;
  rows.push({ d: t.name, key, i, turns: Number(/^T(\d+)/.exec(r.said.at(-1) ?? "T0")![1]), lost: lost(r.state), hp: r.state.run.hp - run.hp, coin: r.state.run.gold - run.gold, over, notch: notch(r.state), ...c, secs: (Date.now() - t0) / 1000 });
  if (process.env["SAY"]) console.log(r.said.join("\n"));
  console.log(JSON.stringify(rows.at(-1)));
}
const ok = rows.filter((r) => !r.lost), mean = (f: (r: any) => number) => (ok.reduce((x, r) => x + f(r), 0) / ok.length).toFixed(2);
console.log(`act ${A} parts ${parts} cards ${cards} MEND=${process.env["MEND"] ?? ""}: ${ok.length} of ${rows.length} won | turns ${mean((r) => r.turns)} hp ${mean((r) => r.hp)} coin ${mean((r) => r.coin)} over ${mean((r) => r.over ?? 0)} | landings ${mean((r) => r.lands)} that fell ${mean((r) => r.fellLands)} foes ${mean((r) => r.fells)} plays ${mean((r) => r.plays)} | at the win: bar ${mean((r) => r.w?.bar ?? 0)} kinds ${mean((r) => r.w?.kinds ?? 0)} spins ${mean((r) => r.w?.spin ?? 0)} | first landing: turn ${mean((r) => r.first?.turn ?? 0)} bar ${mean((r) => r.first?.bar ?? 0)} | 720 landings ${mean((r) => r.seven)} | points for good ${mean((r) => r.notch)}`);
