// node dealt.ts YARD ROWS [top]: the runs of ROWS (made with --acts) gone through again by their own keys on the build YARD holds, and what took the foes' health: by card
// and artifact, in the last fight and in all fights before it. Damage is what really came off a foe's health. A card is credited where it is played; what lands as a turn begins,
// to the cards whose subagents or builds are due then, by what each was to deal; an artifact that goes off, to it; what Faults take, to Faults, with who put them there.
// Opus: of a card it made work twice, half is said beside, not taken from the card.
import { readFileSync } from "node:fs";
import { join } from "node:path";
import { pathToFileURL } from "node:url";
const [yard, rows, top = "10"] = process.argv.slice(2) as [string, string, string?];
const at = (p: string) => import(pathToFileURL(join(yard, p)).href);
const core = await at("packages/core/src/index.ts"), { game } = await at("games/santa/content/index.ts");
const ON_ALL = ["Nine Clocks", "Stapler", "Party Cracker"], LAYS = ["Cannot Reproduce", "Known Issue", "Fuzz It", "Cascading Failure"];
type Tally = { dealt: Map<string, number>; runs: Map<string, Set<number>>; put: Map<string, number>; twice: number; total: number; fights: number };
const fresh = (): Tally => ({ dealt: new Map(), runs: new Map(), put: new Map(), twice: 0, total: 0, fights: 0 });
const T: Record<string, Tally> = { "Krampus": fresh(), "every fight before him": fresh() };
const plus = (m: Map<string, number>, k: string, n: number): void => void m.set(k, (m.get(k) ?? 0) + n);
const amount = (o: any): number => (o.op === "damage" ? (typeof o.amount === "number" ? o.amount : o.amount.base) * (o.times ?? 1) : o.op === "mech" && o.ev === "weakest" ? o.n : 0);
for (const line of readFileSync(rows, "utf8").trim().split("\n")) {
  const r = JSON.parse(line);
  T["every fight before him"]!.fights += r.fights.filter((x: any) => x.act < 4).length; T["Krampus"]!.fights += r.fights.filter((x: any) => x.act === 4).length;
  let state = core.newRun(game, { seed: core.seed(r.seed), difficulty: r.difficulty });
  for (const key of r.acts.keys) {
    const act = core.legalAction(game, state, key);
    if (act === null) throw new Error(`${r.seed}: ${key} is not open`);
    const t = T[state.run.act === 4 ? "Krampus" : "every fight before him"]!, enc = state.screen.enc, limit = enc?.mech?.limit;
    const named = (uid: number): string => { const c = state.run.deck?.find?.((x: any) => x.uid === uid) ?? core.deckCards(state.run).find((x: any) => x.uid === uid); return c === undefined ? "a card" : game.content.cards[c.card].name; };
    const relic = (id: string): string => game.content.relics[id].name;
    // What is due as the next turn begins: subagents sent, and builds if the clock resets then.
    const due = enc === undefined ? [] : [
      ...enc.delayed.filter((d: any) => d.turn === enc.turn + 1).map((d: any) => ({ who: d.source.src === "relic" ? relic(d.source.relic) : d.source.card === undefined ? d.source.src : named(d.source.card), n: d.effect.reduce((s: number, o: any) => s + amount(o), 0) })),
      ...(limit?.left === 1 ? limit.deeds.builds.map((b: any) => ({ who: named(b.card), n: b.n })) : []),
    ].filter((d: any) => d.n > 0);
    const did = core.step(game, state, act.action, { events: true });
    if (!did.ok) throw new Error(`${r.seed}: ${key} is refused`);
    const give = (who: string, n: number): void => { if (n <= 0) return; plus(t.dealt, who, n); t.total += n; if (!t.runs.has(who)) t.runs.set(who, new Set()); t.runs.get(who)!.add(r.seed); };
    const walk = (es: readonly any[], card: string | null, turn: string | null): number => {
      let gone: string | null = null, left = 0, lands: string | null = null, sum = 0;
      for (const e of es) {
        if (e.children !== undefined) { sum += walk(e.children, e.block === "play" ? e.label : card, ["turnStart", "endTurn"].includes(e.block) ? e.block : turn); continue; }
        if (e.e === "triggered") gone = e.by.src === "relic" ? relic(e.by.relic) : e.by.card === undefined ? null : named(e.by.card), left = ON_ALL.includes(gone ?? "") ? (state.screen.enc ?? did.state.screen.enc)?.enemies.length ?? 1 : 0;
        // An artifact's hit goes to every foe once; what lands after that is no longer its.
        if (e.e === "hit") lands = left > 0 ? (left--, gone) : null;
        if (e.e === "status" && e.status === "bleeding" && e.delta > 0 && e.unit.unit === "enemy") plus(t.put, card !== null && LAYS.includes(card) ? card : card === null && gone === "Moth in the Logbook" ? gone : "Turn On Logging", e.delta);
        if (e.e !== "hp" || e.delta >= 0 || e.unit.unit !== "enemy") continue;
        const n = -e.delta; sum += n;
        const goes = lands;
        if (e.cause === "bleeding") give("Faults", n);
        else if (goes !== null) give(goes, n);
        else if (card !== null) give(card, n);
        else if (turn === "turnStart" && due.length > 0) { const all = due.reduce((s: number, d: any) => s + d.n, 0); for (const d of due) give(d.who, (n * d.n) / all); }
        else give(turn === "endTurn" ? "as a turn ends (Squash, Leave It Running, Throw It over the Wall)" : turn === "turnStart" ? (key.startsWith("travel") ? "Finished Jigsaw" : "as a turn begins, nothing due") : "on their turn", n);
      }
      return sum;
    };
    const dealt = walk(did.events, null, null), after = did.state.screen.enc?.mech?.limit;
    if (key.startsWith("play") && limit !== undefined && !limit.done.includes("reset:opus") && after?.done.includes("reset:opus")) t.twice += dealt / 2;
    state = did.state;
  }
}
for (const [w, t] of Object.entries(T)) {
  console.log(`== ${w}: ${t.fights} fights, ${Math.round(t.total)} damage${t.twice > 0 ? `; ${(100 * t.twice / t.total).toFixed(0)} of 100 came from Opus making a card work twice` : ""}`);
  for (const [k, n] of [...t.dealt].sort((a, b) => b[1] - a[1]).slice(0, Number(top))) console.log(`   ${(100 * n / t.total).toFixed(0).padStart(3)} of 100  ${k} (in ${t.runs.get(k)!.size} runs)`);
  if (t.put.size > 0) { const all = [...t.put.values()].reduce((a, b) => a + b, 0); console.log(`   Faults were put there by: ${[...t.put].sort((a, b) => b[1] - a[1]).slice(0, 6).map(([k, n]) => `${k} ${(100 * n / all).toFixed(0)}`).join(", ")} of 100`); }
}
