// What the page foretells is what happens, in every room of the game: each is played twice at random, once with nothing but Cuts and
// Plates on Hard, and once with cards and relics of any kind. What is held at every step, with the day it was once not so (December 2026):
//
//   a foe shows a move it has, and the page can look at it (23: it died at the next look)
//   what a foe says it does at a moult is what it does (24: a Blackbeetle came though its words said "while it is not attacking")
//   the button's Might is what a moult gives (23: it said 2 and gave 4, said 7 and gave 6), and its Shell too (27: 12, and 20 came)
//   what End turn says it costs, and the Shell she wakes with, is so (23: said 14, lost 19 with a grub drawn; one claw of two is empty), and whether it wins (27: it said nothing then)
//   what stands over the foes' heads is what hits her (23: the Tongue said 42 and 82 came)
//   what a foe is said to do if she ends the turn the other way is what it shows once she stands so (26: Annis Thrupp's Wedge said 9 and 11 came)
//   the move a foe is said to make next turn is the one it shows then (27: a Chucker-out's Claw, and it kicked; a Courser's run, and it stopped to look)
//   ... and so are its hits, and those it comes with at a moult (28: a Doorhead kept waiting was said to butt for 11, and butted for 22)
//   the last page names the blow she died of, as hard as it was (23: it gave what was left of her health)
//   the page's count of a foe's health is the engine's (23: the Queue's next suit and Loy in her cast changed it without a word)
//   nothing is read out by its name in the code (24: "Moult: by:follows 0.")
//   a copy with all that is hidden dealt again shows the same foes (24: the Tongue drew its orders anew each time it was asked)
//   the fight a step starts from is left as it was (23: a list shared by the two was changed under the real fight's feet)

import { expect, it } from "vitest";
import type { EventBlock, GameEvent, GameState } from "../../../packages/core/src/index.ts";
import { createLog, enemyDef, foldEvents, legalActions, newRun, observe, projectView, seed, startEncounter, statusTableOf, step } from "../../../packages/core/src/index.ts";
import { narrate } from "../../../packages/protocol/src/index.ts";
import { publicModel } from "../../../packages/sim/src/index.ts";
import { game } from "../content/index.ts";
import { beastsIn } from "../mechanics/beasts.ts";
import type { NextBlow } from "../mechanics/beasts/own.ts";
import type { MoultView } from "../mechanics/moult.ts";
import { endCost } from "../mechanics/ends.ts";
import { tallyOf } from "../mechanics/tally.ts";
import { inFight, might, moult, shell } from "./helpers/fight.ts";

const { cards, relics, cases } = game.content, CARDS = Object.values(cards).filter((c) => ["attack", "skill", "habit"].includes(c.type)).map((c) => c.id), RELICS = Object.keys(relics);
/** With these there she cannot know all: which of two claws is empty, and where in her cards a grub lies. Nor whom a beetle kicks that loses its head as her turn ends. */
const CLAWS = "chucker_out", GRUBS = "sabre_wasp";
const SHELL_THEN: ReadonlySet<string> = new Set(["Throws you", "Fist, bang"]);
const flat = (blocks: readonly EventBlock[]): GameEvent[] => blocks.flatMap((b) => b.children.flatMap((c) => ("children" in c ? flat([c]) : [c])));
const hitsOf = (blocks: readonly EventBlock[]) => flat(blocks).flatMap((e) => (e.e === "hit" && e.target.unit === "player" && e.attack ? [e] : []));
const foesOn = (o: ReturnType<typeof observe>) => (o.screen.view === "encounter" ? o.screen.enemies : []);

const hitsShown = (of: ReturnType<typeof foesOn>[number]["intent"] | undefined) => (of?.parts ?? []).flatMap((p) => (p.part === "hit" ? [[p.perHit, p.hits]] : []));

/** Plays this room for so many steps, and says what was not as it was foretold. */
function walk(room: string, nth: number, plain: boolean, steps: number): string[] {
  let x = (nth + 1) * 7919;
  const rnd = (n: number): number => { x = (x * 1103515245 + 12345) & 0x7fffffff; return Math.floor((x / 0x80000000) * n); }, wrong = new Set<string>();
  const deck = Array.from({ length: plain ? 12 : 16 }, (_, i) => (plain ? { card: i % 3 === 0 ? "cut" : "plate", upgraded: false } : { card: CARDS[rnd(CARDS.length)]!, upgraded: rnd(2) === 1 }));
  let state: GameState = newRun(game, { seed: seed(nth + 1), difficulty: plain || nth % 2 === 1 ? "hard" : "regular", deck, relics: plain ? [] : [...new Set([0, 1, 2, 3].map(() => RELICS[rnd(RELICS.length)]!))] } as never);
  Object.assign(state.run, { act: cases[room as never]!.act, hp: 900, maxHp: 900 });
  startEncounter({ game, state, log: createLog(false) }, { caseId: room as never, soured: false, street: null });
  const met = new Set<string>();
  for (let i = 0, now = observe(game, state); i < steps && state.screen.screen === "encounter"; i++) {
    const { enc } = state.screen, foes = foesOn(now), her = (now.screen as unknown as { mech: { moult: MoultView } }).mech.moult;
    const off = (what: string, told: unknown, came: unknown): void => { if (JSON.stringify(told) !== JSON.stringify(came)) wrong.add(`${room}, turn ${enc.turn}, ${what}: told ${JSON.stringify(told)}, came ${JSON.stringify(came)}`); };
    for (const e of enc.enemies) met.add(e.enemy);
    for (const e of enc.enemies) if (e.intent !== null && !enemyDef(game.content, e.enemy).pattern.actions.some((a) => a.id === e.intent!.action)) off(`${e.enemy} has no such move`, e.intent.action, null);
    if (now.legal.some((l) => l.key === "mech:moult:moult")) {
      const out = moult(state);
      if (inFight(out)) off("the button", her.moult.might, might(out) - might(state));
      if (inFight(out)) off("the Shell after it", her.moult.after, shell(out));
      for (const e of foes) {
        const after = foesOn(observe(game, out)).find((f) => f.uid === e.uid && f.enemy === e.enemy), tells = /comes for you instead: .*?, (\d+)(?:, (\d+) times|, (twice))?/.exec(e.traits?.find((t) => t.id === "smells_moult")?.says ?? "");
        if (tells !== null && after?.intent?.action === "lunge" && after.intent.nothing === null && JSON.stringify(after.statuses) === JSON.stringify(e.statuses)) off(`${e.enemy} at a moult`, [Number(tells[1]), Number(tells[2] ?? (tells[3] === undefined ? 1 : 2))], hitsShown(after.intent)[0]);
      }
      if (plain && i % 4 === 0) for (const e of foes) {
        const after = foesOn(observe(game, out)).find((f) => f.uid === e.uid);
        if (after !== undefined) off(`${e.enemy} smells a moult`, e.traits?.find((t) => t.id === "smells_moult")?.says.includes("If you moult this turn") === true, after.intent?.action === "lunge" && e.intent?.action !== "lunge");
      }
    }
    if (plain && enc.phase === "player" && i % 4 === 0) off("a copy dealt again", foes.map((e) => [e.uid, e.hp, e.intent, e.traits]), foesOn(observe(game, publicModel(game, state).sample(1))).map((e) => [e.uid, e.hp, e.intent, e.traits]));

    const ways = now.legal.filter((l) => l.action.t !== "endTurn"), ends = now.legal.find((l) => l.action.t === "endTurn"), ending = ends !== undefined && (ways.length === 0 || i % 4 === 3);
    const { action } = ending ? ends : ways[rnd(ways.length)]!, was = JSON.stringify(state), said = ending ? endCost(game, state)! : null, went = step(game, state, action);
    if (!went.ok) { wrong.add(`${room}: refused ${JSON.stringify(action)}`); break; }
    off("the fight it started from", was === JSON.stringify(state), true);
    if (said !== null && said.dies !== "yes" && !met.has(CLAWS) && !flat(went.events).some((e) => e.e === "mech" && e.ev === "headless")) off("End turn wins", said.won === true, !inFight(went.state));
    if (said !== null && said.dies === null && inFight(went.state)) {
      const lost = state.run.hp - went.state.run.hp, wakes = (went.state.screen as typeof state.screen).enc.player.block, sure = !met.has(CLAWS) && !met.has(GRUBS) && !flat(went.events).some((e) => e.e === "mech" && e.ev === "headless"), { least, most, shell } = said;
      if (lost < least || lost > most || (sure && (least !== most || shell?.least !== wakes || shell.most !== wakes))) off("End turn", said, { lost, wakes });
      if (plain && !met.has(CLAWS) && now.screen.view === "encounter" && now.screen.incoming !== null) off("over their heads", now.screen.incoming.total + (now.screen.incoming.early?.total ?? 0), hitsOf(went.events).reduce((n, e) => n + e.amount, 0));
      if (lost > 3) {
        const low = structuredClone(state);
        low.run.hp = 3;
        const died = step(game, low, action), last = died.ok ? hitsOf(died.events).at(-1) : undefined, by = died.ok ? tallyOf(died.state.run)?.by?.blow : undefined;
        if (died.ok && died.state.screen.screen === "over" && by !== undefined && last !== undefined) off("the blow she died of", [by.n, by.shell], [last.amount, last.absorbed]);
      }
    }
    const count = foldEvents(projectView(state), went.events, statusTableOf(game)).encounter?.enemies, real = projectView(went.state).encounter?.enemies, on = (all: NonNullable<typeof real>) => all.map((e) => [e.uid, e.hp, e.block]);
    if (count !== undefined && real !== undefined) off(`the count after ${action.t}`, on(count), on(real));
    const next = observe(game, went.state);
    // One that smells a moult as her turn ends, loses its head, or strikes and has nothing in the claw does something else, and nobody can know it.
    if (ending && !flat(went.events).some((e) => e.e === "mech" && ["smelt", "headless", "sham"].includes(e.ev))) for (const e of foes) {
      const says = e.traits?.find((t) => t.id === "next") as Partial<NextBlow> | undefined, told = says?.what, shows = foesOn(next).find((f) => f.uid === e.uid && f.enemy === e.enemy)?.intent, came = shows?.name;
      // Loy's falling shell stands there in other words than the move has.
      if (came !== undefined && enemyDef(game.content, e.enemy).pattern.actions.some((a) => a.name === told)) {
        off(`${e.enemy} next turn`, told, came);
        // What her nippers take off it, and what another foe leaves her Cracked with, comes after she was told. A throw and a bang go by the Shell she wears then.
        if (says?.hits !== undefined && shows?.nothing === null && !SHELL_THEN.has(told!) && !flat(went.events).some((v) => (v.e === "mech" && v.ev === "pinch") || (v.e === "status" && v.unit.unit === "player" && v.delta > 0))) off(`${e.enemy} next turn, hit by hit`, says.hits.map((h) => [h.n, h.times]), hitsShown(shows));
      }
    }
    for (const line of narrate(went.events, now, next)) if (/^moult: /i.test(line)) wrong.add(`${room}: read out: ${line}`);
    const other = plain && now.screen.view === "encounter" ? (beastsIn(now.screen)?.otherwise ?? null) : null;
    // How much Shell it pulls off her hangs on how much she has on by then: only its blows are held to the word.
    const blow = other === null || next.screen.view !== "encounter" || next.screen.turn !== enc.turn || other.soft !== (next.screen.block === 0) ? null : (next.screen.enemies.find((f) => f.uid === other.foe && f.intent?.parts.some((p) => p.part === "hit"))?.intent ?? null);
    if (blow !== null) off("ending the turn the other way", other!.says.replace(/ \(lands as \d+\)$/, ""), blow.text);
    [state, now] = [went.state, next];
    // From the middle on the foes are so low that they fall, climb, get up and change.
    if (i >= steps / 2 && i % 4 === 3 && state.screen.screen === "encounter") { for (const e of state.screen.enc.enemies) e.hp = Math.min(e.hp, 14); now = observe(game, state); }
  }
  return [...wrong];
}

it.each([["Cuts and Plates", true], ["anything", false]] as const)("in every room, with %s", (_, plain) => {
  expect(Object.keys(cases).flatMap((room, nth) => walk(room, nth, plain, 28))).toEqual([]);
});
