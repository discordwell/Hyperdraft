// The text session tells what the page tells (docs/yard/players: "nothing more than the page tells, and nothing less").
// Each case is one that test players on Hard were misled by, on the real game.

import { describe, expect, it } from "vitest";
import type { ActNo, ActionKey, CaseId, Game, GameEvent, GameState, LogEntry, RelicId } from "@yard/core";
import { LAST_STOP, bossCase, createLog, encSim, legalAction, legalActions, modulesOf, newRun, observe, publicSample, rulesOf, seed, startEncounter, step } from "@yard/core";
import { readManifest } from "../../core/node/manifest.ts";
import type { Fight } from "@yard/protocol";
import { actionNames, aheadOf, narrate, parseCommand, tell } from "@yard/protocol";
import { game as lastTrain } from "../../../games/last-train/content/index.ts";
import { STRENGTH } from "../../../games/last-train/content/foes.ts";
import { asNow, foeTraitsSay } from "../../../games/last-train/mechanics/train/foe-words/table.ts";
import { ctxOf, trainIn } from "../../../games/last-train/mechanics/train/port.ts";
import { terms as trainTerms } from "../../../games/last-train/wiki/terms.ts";
import { game as moult } from "../../../games/moult/content/index.ts";
import { terms } from "../../../games/moult/wiki/terms.ts";
import { noir as harrow } from "@yard/content-noir";
import { terms as harrowTerms } from "../../../games/four-dollars/wiki/terms.ts";
import { game as pelagic } from "../../../games/pelagic/content/index.ts";
import { terms as pelagicTerms } from "../../../games/pelagic/wiki/terms.ts";
import { game as beast } from "../../../games/beast/content/index.ts";
import { terms as beastTerms } from "../../../games/beast/wiki/terms.ts";
import { game as santa } from "../../../games/santa/content/index.ts";
import type { Entries } from "../../wiki/src/entries.ts";
import { noEntries } from "../../wiki/src/entries.ts";
import { NOTHING_SHOWN, foeBookOf, pageNow, pageWords, sessionScreen, splitCommands, wikiOf } from "../src/index.ts";

const page = pageWords(moult, "Moult", { terms });

function opens(game: Game, id: string, act: ActNo, relics: readonly string[] = []): GameState {
  const state = newRun(game, { seed: seed(9000001), difficulty: "hard" });
  Object.assign(state.run, { act, hp: 9000, maxHp: 9000, relics: [...state.run.relics, ...(relics as RelicId[])] });
  startEncounter({ game, state, log: createLog(false) }, { caseId: id as CaseId, soured: false, street: null });
  return state;
}

function endTurn(game: Game, state: GameState): GameState {
  const end = legalActions(game, state).find((l) => l.action.t === "endTurn")!, r = step(game, state, end.action);
  if (!r.ok) throw new Error("the turn did not end");
  return r.state;
}

/** Each sentence, name and number of a page's data, with where it stands: ".at.foes.name". */
function* leaves(x: unknown, at = ""): Generator<readonly [at: string, said: string]> {
  if (typeof x === "object" && x !== null) for (const [k, y] of Object.entries(x)) yield* leaves(y, Array.isArray(x) ? at : `${at}.${k}`);
  else if (typeof x !== "boolean") yield [at, String(x)];
}
/** What a program needs and a reader does not, and what the text says once for several: a card's acts in one line, who comes in by the page's own sentence. */
const NOT_IN_TEXT = /^\.(version|form|calls\..*|acts\.says|at\.extras\.(says|gives)|at\.comes\.says)$|\.(id|act|place|is|state)$/;

const eventsOf = (log: readonly LogEntry[]): GameEvent[] => log.flatMap((x) => ("block" in x ? eventsOf(x.children) : [x]));

const foesOf = (state: GameState) => ((v) => (v.view === "encounter" ? v.enemies : []))(observe(moult, state).screen);

// BRIEF 5.182 (2026-12-26): the player lays the hand, and Butler's Hand Bell keeps its first card.
describe("the hand in one's own order, told as text", () => {
  const book = pageWords(beast, "Everybody Back In", { terms: beastTerms }), told = (state: GameState, shown = NOTHING_SHOWN) => sessionScreen(beast, state, 0, shown, { page: book });
  it("says once how a card is laid first, in a command that keeps that card", () => {
    const state = opens(beast, "beast_drains", 1, ["beast_sticky_note"]), first = told(state), said = /"([^"]+ first)" lays that card first/.exec(first.text)?.[1];
    if (said === undefined) throw new Error("no line on the order of the hand");
    const parsed = parseCommand(said, actionNames(observe(beast, state)), observe(beast, state), beast);
    if (!parsed.ok || parsed.legal.action.t !== "endTurn") throw new Error(`${said} is not an end of the turn`);
    const went = step(beast, state, parsed.legal.action), kept = parsed.legal.action.hand?.[0];
    if (!went.ok || went.state.screen.screen !== "encounter") throw new Error("the fight did not go on");
    expect(went.state.screen.enc.piles.hand[0]?.uid).toBe(kept);
    expect(told(state, first.shown).text).not.toContain("lays that card first");
  });
  it("says nothing of it where nothing goes by the order", () => {
    expect(told(opens(beast, "beast_drains", 1)).text).not.toContain("lays that card first");
  });
});

// 2026-12-25: three of three lost Moult to Loy and had read none of this before it happened: what he does in the next
// shell, how far off his great blow is, and that every foe gains Might once a fight drags on.
describe("the last fight of Moult", () => {
  it("tells the rules of the shell Loy gets into next while he wears the one before it, once, and none that is not so now", () => {
    const state = opens(moult, "a3_loy", 3), first = sessionScreen(moult, state, 0, NOTHING_SHOWN, { page });
    const loy = foesOf(state)[0]!, view = observe(moult, state).screen as unknown as { mech: { moult: { beasts: { loy: { next: string; rules?: readonly { says: string }[] } } } } };
    const next = moult.content.enemies[view.mech.moult.beasts.loy.next as keyof typeof moult.content.enemies]!;
    const line = first.text.split("\n").find((l) => l.startsWith(`  ${next.name}, still to come`))!;
    const said = (id: string): string => next.traits!.find((t) => t.id === id)!.says.replace(/\.$/, "");
    expect(line).toContain(said("strikesFirst"));
    // How many of his hits are sure to land hangs on Hard, and his sign has it right.
    expect(loy.traits!.some((t) => t.id === "knows")).toBe(true);
    expect(line).not.toContain(said("knows"));
    // Where the fight's view has those rules as they will stand on him, with its own numbers, they are the ones told.
    for (const { says } of view.mech.moult.beasts.loy.rules ?? []) if (!loy.traits!.some((t) => t.says === says)) expect(line).toContain(says.replace(/\.$/, ""));
    expect(sessionScreen(moult, state, 0, first.shown, { page }).text).not.toContain(line);
  });

  it("says in how many turns the squire's great blow comes, one fewer each turn", () => {
    const state = opens(moult, "a3_loy_squire", 3), blow = foesOf(state)[0]!.traits!.find((t) => "turns" in t) as unknown as { name: string; turns: number };
    const text = (s: GameState): string => sessionScreen(moult, s, 0, NOTHING_SHOWN, { page }).text;
    expect(text(state)).toContain(`${blow.name}, in ${blow.turns} turns (`);
    expect(text(endTurn(moult, state))).toContain(`${blow.name}, in ${blow.turns - 1} turns (`);
  });

  it("tells the rule of a fight that drags on before the first Might of it is there", () => {
    const rule = modulesOf(moult).flatMap((m) => rulesOf(moult, m)).find((r) => r.id === "moult.drags")!.text;
    let state = opens(moult, "a3_vinegar", 3);
    const now = () => observe(moult, state).screen as unknown as { turn: number; mech: { moult: { beasts: { drags: Record<string, { from: number }> } } } };
    const text = (): string => sessionScreen(moult, state, 0, NOTHING_SHOWN, { page }).text;
    expect(text()).not.toContain(rule);
    for (let k = 0; k < 9 && !text().includes(rule); k++) state = endTurn(moult, state);
    expect(now().turn).toBeLessThan(Object.values(now().mech.moult.beasts.drags)[0]!.from);
  });
});

// 2026-12-25: two of three lost Last Train to what its page has on a foe's plate and on its health bar, and no line told: the
// dark moon in which nothing hurts the Devil, the Strength that passes Block, the Vulture that moves before it falls.
describe("what a foe of Last Train has of its own", async () => {
  const page = { ...pageWords(lastTrain, "Last Train", { terms: trainTerms }), foes: await foeBookOf(readManifest("last-train")) };
  const text = (state: GameState, shown = NOTHING_SHOWN) => sessionScreen(lastTrain, state, 0, shown, { page });

  it("is told as each fight of the game opens, a foe made later too", () => {
    // The numbers are the fight's, and a foe that names another is told with that one's name.
    const plain = (x: string): string => x.replace(/\d+/g, "N").replace(/\n/g, " ");
    const missing: string[] = [];
    let told = 0;
    for (const def of Object.values(lastTrain.content.cases)) {
      const state = opens(lastTrain, def.id, def.act), screen = plain(text(state).text), view = observe(lastTrain, state).screen;
      const es = encSim({ game: lastTrain, state, log: createLog(false) }), ctx = ctxOf(es, trainIn(es)!);
      for (const e of view.view === "encounter" ? view.enemies : []) {
        const own = asNow(ctx, e.enemy, e.uid);
        for (const says of own === null ? [] : foeTraitsSay(own, () => "@").map(plain)) {
          told += 1;
          if (!says.split(/@|(?<=[.!?]) (?=[A-Z])/).every((part) => screen.includes(part.trim()))) missing.push(`${def.id}, ${e.name}: ${says}`);
        }
      }
    }
    expect(missing).toEqual([]);
    expect(told).toBeGreaterThan(0);
  });

  it("comes with what a hit does to a carriage, from the first turn of a fight in which one is hit later", () => {
    const state = opens(lastTrain, "a1_heelers", 1), view = observe(lastTrain, state).screen, told = text(state).text;
    const now = view.view === "encounter" ? view.enemies.flatMap((e) => e.intent?.parts ?? []) : [];
    expect(JSON.stringify(now)).not.toContain('"car:');
    expect(told).toContain("(on your back carriage)");
    expect(told).toContain(modulesOf(lastTrain).flatMap((m) => rulesOf(lastTrain, m)).find((r) => r.id === "train.car-hit")!.text);
  });

  it("is on the screen every turn where it changes from turn to turn, and else told once", () => {
    let state = opens(lastTrain, "a3_devil_moon", 3), seen = text(state);
    const under = (x: string): string => x.split("\n")[x.split("\n").findIndex((l) => /^ {2}The Devil Himself: health/.test(l)) + 1]!;
    const lasting = seen.text.split("\n").find((l) => /^ {2}The Devil Himself: (?!health)/.test(l))!;
    const lights = [under(seen.text)];
    for (let k = 0; k < 3; k++) {
      state = endTurn(lastTrain, state);
      seen = text(state, seen.shown);
      lights.push(under(seen.text));
      expect(seen.text).not.toContain(lasting);
    }
    // Dark, half, full, and dark again.
    expect(new Set(lights.slice(0, 3)).size).toBe(3);
    expect(lights[3]).toBe(lights[0]);
  });

  it("goes with how a card is coupled in the middle of a turn and taken back, in words that are taken as they stand", () => {
    let state = opens(lastTrain, "a1_drive", 1);
    const typed = [...text(state).text.split("\n").find((l) => l.includes("Type it so at any time in your turn"))!.matchAll(/"([^"]+)"/g)].map((m) => m[1]!);
    const hand = (): number => ((v) => (v.view === "encounter" ? v.hand.length : 0))(observe(lastTrain, state).screen);
    const held = [hand()];
    for (const words of typed) {
      const obs = observe(lastTrain, state), said = parseCommand(words, actionNames(obs), obs, lastTrain);
      if (!said.ok) throw new Error(said.error);
      const r = step(lastTrain, state, said.legal.action);
      if (!r.ok) throw new Error(`${words} was not taken`);
      state = r.state;
      held.push(hand());
    }
    expect(held).toEqual([held[0], held[0]! - 1, held[0]]);
  });
});

// 2026-12-26, four readers of Last Train: one bought a fitting that counts the colours on the train, and no card said its colour
// before it was coupled; then it was called "azure", which the word list calls blue.
it("a card of Last Train says its colour in the hand, in the deck and on the train, as the word list names it", () => {
  const colour = trainTerms.terms.find((t) => t.name === "colour")!.short, page = pageWords(lastTrain, "Last Train", { terms: trainTerms });
  const all = (state: GameState): string => sessionScreen(lastTrain, state, 0, NOTHING_SHOWN, { page, all: true }).text;
  const state = opens(lastTrain, "a1_drive", 1);
  const lines = all(state).split("\n").filter((l) => /^ +(Headbutt|Brace)\b.*: Play:/.test(l)), said = lines.map((l) => /, (\w+)(?=: Play:)/.exec(l)?.[1]);
  expect(new Set(said)).toEqual(new Set(["blue", "white"]));
  for (const c of new Set(said)) expect(colour).toContain(c);
  const obs = observe(lastTrain, state), lay = parseCommand(`Couple ${/^ +(\w+ #\d+)/.exec(lines[0]!)![1]!} on carriage 1`, actionNames(obs), obs, lastTrain);
  const r = lay.ok ? step(lastTrain, state, lay.legal.action) : lay;
  if (!r.ok) throw new Error("the card was not coupled");
  expect(all(r.state)).toMatch(/Carriage 1: (Headbutt \(blue\)|Brace \(white\))/);
});

// 2026-12-26, the page beside the text: a carriage works as the turn ends and again as the next one starts, and the text told
// the first alone, of an end that wins the fight. And of a foe the turn's end fells, the move stood as it is written: 9 damage
// where he would hit for 23, which is what whoever lets him live reckons with.
// 2026-12-26, a reader's own act of Last Train: at the station before the act's boss, where one heals or makes a card better,
// nothing said that all the health lost comes back as the act ends.
it("what an act's end gives back is told on a run's first screen, and again where the act's last fight comes next", () => {
  const state = newRun(lastTrain, { seed: seed(3), difficulty: "regular" }), first = sessionScreen(lastTrain, state, 0, NOTHING_SHOWN), again = () => sessionScreen(lastTrain, state, 0, first.shown).page.tells ?? [];
  expect(again()).toEqual([]);
  const { stops, paths } = observe(lastTrain, state).run.map!, last = stops.find((s) => s.kind === LAST_STOP)!;
  Object.assign(state.run.map!, { at: paths.find(([, to]) => to === last.id)![0] });
  expect(again()).toHaveLength(1);
  expect(first.page.tells).toContain(again()[0]);
});

describe("what is told of a turn of Last Train before it ends", () => {
  const page = pageWords(lastTrain, "Last Train", { terms: trainTerms });
  const seen = (state: GameState) => sessionScreen(lastTrain, state, 0, NOTHING_SHOWN, { page, all: true }).page;
  const foes = (state: GameState) => (state.screen as unknown as { enc: { enemies: { uid: number; hp: number; statuses: Record<string, number> }[] } }).enc.enemies;
  /** The turn's end that couples the most, played. */
  const couples = (state: GameState): GameState => {
    const ends = legalActions(lastTrain, state).filter((l) => l.action.t === "endTurn"), r = step(lastTrain, state, ends.at(-1)!.action);
    if (!r.ok) throw new Error("the turn did not end");
    return r.state;
  };

  it("is what stands when the player next acts", () => {
    let state = opens(lastTrain, "a1_rustlers", 1), twice = 0;
    for (let turn = 0; turn < 4 && state.screen.screen === "encounter"; turn++) {
      const { acts } = seen(state);
      for (const [k, { action }] of legalActions(lastTrain, state).entries()) {
        const left = acts[k]!.leaves;
        if (left === undefined) continue;
        const r = step(lastTrain, state, action), after = r.ok && r.state.screen.screen === "encounter" ? r.state : null;
        expect(left.won === true).toBe(after === null);
        if (after === null) continue;
        for (const f of left.foes) {
          const stands = foes(after).find((e) => e.uid === f.id);
          expect(stands?.hp ?? 0).toBe(f.falls === undefined ? f.health : 0);
          twice += (foes(state).find((e) => e.uid === f.id)?.hp ?? 0) > (stands?.hp ?? 0) ? 1 : 0;
        }
        if (left.you.orLess !== true) expect(after.run.hp).toBe(left.you.health);
      }
      state = couples(state);
    }
    expect(twice).toBeGreaterThan(0);
  });

  it("has the blow of one whom the turn's end fells as hard as he would hit", () => {
    const start = opens(lastTrain, "a1_rustlers", 1), { at } = seen(start), hand = at.place === "fight" ? at.hand : [];
    const blows = hand.flatMap((c) => {
      const obs = observe(lastTrain, start), said = parseCommand(`Couple ${c.name} #${c.id} on carriage 1`, actionNames(obs), obs, lastTrain);
      const r = said.ok ? step(lastTrain, start, said.legal.action) : null;
      if (r?.ok !== true) return [];
      const him = foes(r.state)[0]!, move = (hp: number) => {
        Object.assign(him, { hp, statuses: { ...him.statuses, [STRENGTH]: 14 } });
        const now = seen(r.state).at;
        return now.place === "fight" ? now.foes.find((f) => f.id === him.uid)!.move : null;
      };
      const [struck, meant] = [move(1), move(500)];
      return struck?.is === "idle" && meant?.is === "meant" ? [[struck.says, meant.says] as const] : [];
    });
    expect(blows.length).toBeGreaterThan(0);
    for (const [struck, meant] of blows) expect(/\d+ damage/.exec(struck!)?.[0]).toBe(/\d+ damage/.exec(meant!)![0]);
  });

  // 2026-12-26: a foe's card on the page has a row of signs for the moves after this one, and the text named none of them.
  it("has the moves a foe makes after this one as they stand once their turn has come", () => {
    // What these hit for then hangs on what she leaves them: bottles, Cinders, the cards she keeps. And the Drovers hide it.
    const open = ["a1_show", "a2_furnace", "a3_devil_moon", "a3_drovers"];
    const other: string[] = [];
    let told = 0;
    const foesOf = (state: GameState) => ((at) => (at.place === "fight" ? at.foes : []))(seen(state).at);
    for (const def of Object.values(lastTrain.content.cases).filter((c) => !open.includes(c.id))) {
      const state = opens(lastTrain, def.id, def.act), later = foesOf(endTurn(lastTrain, state));
      for (const f of foesOf(state)) {
        const said = f.notes?.map((n) => /^After that, (.*?)(?:; then .*)?\.$/.exec(n)?.[1]).find((x) => x !== undefined), move = later.find((l) => l.id === f.id)?.move;
        if (said === undefined || move?.is !== "meant") continue;
        told++;
        if (said.toLowerCase() !== move.says.toLowerCase()) other.push(`${def.id}, ${f.name}: told "${said}", came "${move.says}"`);
      }
    }
    expect(other).toEqual([]);
    expect(told).toBeGreaterThan(40);
  });

  it("has who waits at the end of the line, and how the foes of a stop ahead fight", () => {
    const state = newRun(lastTrain, { seed: seed(9000001), difficulty: "hard" }), { text } = sessionScreen(lastTrain, state, 0, NOTHING_SHOWN, { page });
    expect(text).toContain(`${lastTrain.content.cases[bossCase(lastTrain, state.run)!]!.name} waits there.`);
    expect(text).toMatch(/Foes (ahead|alongside|aboard): [a-z]/);
  });
});

// 2026-12-25: "Notice Man is hit for 5 and it takes 5" with 1 health left, and "1 taken by your carriage" of a hit that a
// fitting had softened, on a train with no carriage on it.
describe("a hit", () => {
  const hits = (from: GameState, action: Parameters<typeof step>[2]) => {
    const r = step(lastTrain, from, action);
    if (!r.ok) throw new Error("it was not taken");
    return { state: r.state, lines: narrate(r.events, observe(lastTrain, from), observe(lastTrain, r.state)) };
  };

  it("takes no more of a foe than it had left", () => {
    const state = opens(lastTrain, "a1_rustlers", 1), foe = (state.screen as unknown as { enc: { enemies: { hp: number; block: number }[] } }).enc.enemies[0]!;
    Object.assign(foe, { hp: 1, block: 0 });
    const { screen } = observe(lastTrain, state), card = screen.view === "encounter" ? screen.hand.find((c) => c.name === "Headbutt")!.uid : null;
    const line = hits(state, legalActions(lastTrain, state).find((l) => l.action.t === "play" && l.action.card === card)!.action).lines.find((l) => / is hit for /.test(l))!;
    expect(line).toContain("takes the 1 it had left");
  });

  it("is taken by a carriage only where one was struck", () => {
    const shares = (relics: string[], couples: boolean): string[] => {
      let state = opens(lastTrain, "a1_drive", 1, relics);
      const out: string[] = [];
      for (let k = 0; k < 4; k++) {
        const ends = legalActions(lastTrain, state).filter((l) => l.action.t === "endTurn");
        const next = hits(state, (couples ? ends.at(-1)! : ends[0]!).action);
        out.push(...next.lines.filter((l) => / hits for /.test(l)));
        state = next.state;
      }
      return out;
    };
    const word = lastTrain.words!.takenAfterBlock!;
    const soft = shares(["big_stack"], false);
    expect(soft.some((l) => l.includes(" taken off"))).toBe(true);
    expect(soft.filter((l) => l.includes(word))).toEqual([]);
    expect(shares([], true).some((l) => l.includes(word))).toBe(true);
  });
});

// 2026-12-26, somebody who held what `try` said on nine games against what then happened: "Nothing would change." stood under the
// sight, which decides whom every carriage hits; a hit on Heisenbug said that felling it no longer wins; the act that wins a fight
// was said to turn on cards nobody has seen, for what the fight pays is rolled; an end of the turn told how the next one would end.
describe("what trying an act says", () => {
  const tried = (game: Game, state: GameState, like: RegExp) => {
    const obs = observe(game, state), at = pageNow(game, null);
    return actionNames(obs).filter((n) => like.test(n.name)).map(({ name, legal: { action } }) => {
      const lines = aheadOf(game, state, obs, action, at), r = step(game, state, action);
      if ("refused" in lines || !r.ok) throw new Error(`${name} was not taken`);
      return { name, lines, was: at(state, obs).at, is: at(r.state, observe(game, r.state)).at };
    });
  };

  it("has whom the train hits then, where the sight is moved", () => {
    const sights = tried(lastTrain, opens(lastTrain, "a1_rustlers", 1), /^Set the sight on /);
    expect(sights.length).toBeGreaterThan(0);
    for (const { name, lines } of sights) expect(lines.some((l) => l.startsWith(`${name.slice("Set the sight on ".length)}: `)), name).toBe(true);
  });

  // Hard's own card does nothing and is played to be rid of it (BRIEF 5.202, 2026-12-26).
  it("has the card go where that is all it does", () => {
    let state = opens(beast, "beast_drains", 1);
    while (!actionNames(observe(beast, state)).some((n) => n.name.startsWith("play Buffering"))) state = endTurn(beast, state);
    const all = tried(beast, state, /^play Buffering/);
    expect(all.map((a) => a.lines)).toEqual([["The card is gone until the fight ends, and nothing else would change."]]);
  });

  it("has the same way to win while a foe can't be hit again this turn", () => {
    const [hit] = tried(santa, opens(santa, "web", 2), / -> Heisenbug/);
    const goal = (x: Fight | { place: string }) => ("goal" in x ? x.goal : undefined);
    expect(goal(hit!.was)).toBeDefined();
    expect(goal(hit!.is)).toEqual(goal(hit!.was));
  });

  it("casts no doubt on an act that wins the fight", () => {
    const state = opens(moult, "a1_watchman", 1), [foe] = (state.screen as unknown as { enc: { enemies: [{ hp: number }] } }).enc.enemies;
    foe.hp = 1;
    const wins = tried(moult, state, / -> /).filter(({ is }) => is.place !== "fight");
    expect(wins.length).toBeGreaterThan(0);
    for (const { name, lines } of wins) expect(lines.filter((l) => l.includes("cards you have not seen")), name).toEqual([]);
  });

  it("tells of an end of the turn what it brings, and not how the next one would end", () => {
    // Once some of hers are out, the turn can end in more than one way.
    let state = opens(pelagic, "a1_tiger", 1), ends = tried(pelagic, state, /^End turn/);
    for (let i = 0; i < 12 && ends.length < 6; i++) {
      const legal = legalActions(pelagic, state), r = step(pelagic, state, (legal.find((l) => l.action.t !== "endTurn") ?? legal[0]!).action);
      if (r.ok) [state, ends] = [r.state, tried(pelagic, r.state, /^End turn/)];
    }
    expect(ends.length).toBeGreaterThan(1);
    for (const { name, lines } of ends) expect(lines.filter((l) => l.startsWith("If you end the turn")), name).toEqual([]);
  });
});

/** Ways of a fight like those listed: two ends of the turn in one, or the cards of an answer the other way round. */
function* likeThese(keys: readonly string[]): Generator<string> {
  const ends = keys.filter((k) => /^endTurn:./.test(k)).slice(0, 6).map((k) => k.slice("endTurn:".length));
  for (const a of ends) for (const b of ends) yield `endTurn:${a},${b}`;
  for (const k of keys.filter((x) => /^scryPlace:.*,/.test(x))) yield `scryPlace:${k.slice("scryPlace:".length).split(",").reverse().join(",")}`;
}

// 2026-12-25, readers of seven games on Hard: a listed action typed as it stands was cut in two at its ";" or refused, and
// flags, pictures and rules stood on the screen by their ids and numbers ("When it fills, set *nell_walked_down*"), a blow at
// Site Security 3 was told as one at Site Security 2, and an answer gave a card by its name alone.
describe("a run played by chance", () => {
  const STEPS = 100, WHOLE = 10;
  for (const [name, game, own] of [["Harrow", harrow, harrowTerms], ["Pelagic", pelagic, pelagicTerms], ["Everybody Back In", beast, beastTerms]] as const)
    it(`${name}: every action is taken as it is listed, and the screens name what stands there, once and in words`, () => {
      const page = pageWords(game, name, { terms: own }), wrong = new Set<string>(), told = new Set<string>();
      let state = newRun(game, { seed: seed(9100003), difficulty: "hard" }), shown = NOTHING_SHOWN, above: string[] = [], x = 7919, act = 0;
      Object.assign(state.run, { hp: 9000, maxHp: 9000 });
      for (let i = 0; i < STEPS; i++) {
        const obs = observe(game, state), named = actionNames(obs), screen = sessionScreen(game, state, i, shown, { page, above });
        shown = screen.shown;
        for (const l of [...above, ...screen.text.split("\n")]) if (/\*[a-z0-9_]+\*|\(rules? \d|, rule \d|\b[a-z]+_[a-z_]+\b|\[[a-z]+\//.test(l)) wrong.add(`an id: ${l}`);
        // What an answer gives, and is not hers yet, is told with what it does.
        const hub = "hub" in obs.screen ? (obs.screen.hub ?? []).flatMap((h) => h.gives ?? []).join(" ") : "", hers = new Set(obs.run.deck.map((c) => c.name));
        for (const c of Object.values(game.content.cards)) if (new RegExp(`(?<!\\w)${c.name.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}(?!\\w)`).test(hub) && !hers.has(c.name) && !screen.text.split("\n").some((l) => l.startsWith(`  ${c.name}`))) wrong.add(`given by name alone: ${c.name}`);
        // What matters again in a later act is told again there.
        if (obs.run.act !== act) told.clear();
        act = obs.run.act;
        for (const l of screen.text.split("\nNew words ")[1]?.split("\n").slice(1) ?? []) {
          if (told.has(l)) wrong.add(`told twice: ${l}`);
          told.add(l);
        }
        // By its words and by its id, each one command: half of an id is another act, and was done in its place (Pelagic's inks).
        for (const [k, n] of named.entries()) {
          for (const typed of [n.name, screen.page.acts[k]!.id]) {
            const [command, ...cut] = splitCommands(typed), said = parseCommand(command!, named, obs, game);
            if (cut.length > 0 || !said.ok || JSON.stringify(said.legal.action) !== JSON.stringify(n.legal.action)) wrong.add(`not taken: ${typed}`);
          }
        }
        // A check of the data, 2026-12-25: a hit had another number than its sentence, cards that cost mana were called free, and
        // the acts were said to be all there are where a fight takes more.
        if (screen.page.at.place === "fight") {
          const { foes, hand, free } = screen.page.at, keys: readonly string[] = named.map((n) => n.legal.key);
          for (const { move } of foes) {
            if (move.is !== "meant") continue;
            const { says, hits = [] } = move, numbers = (says.match(/\d+/g) ?? []).map(Number);
            for (const h of hits) if (h.least !== true && !numbers.includes(h.damage)) wrong.add(`a hit of ${h.damage}: ${says}`);
          }
          for (const c of hand) if (free === true && c.cost !== undefined) wrong.add(`called free: ${c.name}, ${c.cost}`);
          for (const key of likeThese(keys)) if (screen.page.more === undefined && !keys.includes(key) && legalAction(game, state, key as ActionKey) !== null) wrong.add(`taken and told nowhere: ${key}`);
        }
        // BRIEF 5.174, 2026-12-25: the page as data holds nothing that the text lacks, and nothing that is hidden: it is the same with
        // the piles, the moves and the stops to come dealt otherwise.
        if (i % WHOLE === 0) {
          const whole = (s: GameState) => sessionScreen(game, s, i, NOTHING_SHOWN, { page, all: true }).page, data = whole(state), text = tell(data).replace(/\s+/g, " ");
          for (const [at, said] of leaves(data)) if (!NOT_IN_TEXT.test(at) && !text.includes(said.replace(/\s+/g, " ").replace(/\.$/, ""))) wrong.add(`in the data alone: ${at}: ${said}`);
          if (JSON.stringify(whole(publicSample(game, state, seed(x)))) !== JSON.stringify(data)) wrong.add(`tells what is hidden: step ${i}`);
        }
        x = (x * 48271) % 2147483647;
        const { action } = named[x % named.length]!.legal, r = step(game, state, action);
        if (!r.ok) throw new Error("a listed action was not taken");
        // Careful runs of Santa Claude, 2026-12-25: `try` said "Nothing would change." of some fifteen cards that change every
        // later blow, send somebody away or set an alarm, and nothing of a blow to come that a play took from 12 to 9.
        if (action.t !== "endTurn" && screen.page.at.place === "fight" && r.state.screen.screen === "encounter") {
          const at = pageNow(game, page), would = aheadOf(game, state, obs, action, at), other = step(game, publicSample(game, state, seed(x)), action);
          const [was, ...after] = [state, r.state, ...(other.ok ? [other.state] : [])].map((s) => at(s, observe(game, s)).at) as Fight[];
          const same = (of: (f: Fight) => unknown): boolean => after.some((f) => JSON.stringify(of(f)) === JSON.stringify(of(was!))) || new Set(after.map((f) => JSON.stringify(of(f)))).size > 1;
          if (Array.isArray(would) && would.some((l) => /nothing (?:else )?would change\.$/i.test(l)) && !same(({ foes, incoming, you, own }) => [foes, incoming, you.block, you.statuses, own])) wrong.add(`said to change nothing: ${named[x % named.length]!.name}`);
          const hits = (f: Fight): number | undefined => (f.incoming !== undefined && "past" in f.incoming ? f.incoming.past : undefined);
          if (Array.isArray(would) && !same(hits) && !would.some((l) => new RegExp(`\\b${hits(after[0]!) || "(?:0|nothing)"}\\b`).test(l))) wrong.add(`the blow to come not told: ${named[x % named.length]!.name}`);
        }
        above = narrate(r.events, obs, observe(game, r.state), { content: game.content, asListed: true });
        // A module counts the foes of a name in its own way; the list and the commands go by the foe.
        for (const e of eventsOf(r.events)) {
          const uid = e.e === "mech" ? e.about?.foe : undefined, told = e.e === "mech" ? (e.told ?? "") : "";
          const name = obs.screen.view === "encounter" ? obs.screen.enemies.find((f) => f.uid === uid)?.name : undefined;
          const number = name !== undefined && told.startsWith(`${name} `) ? /^\d+(?= )/.exec(told.slice(name.length + 1))?.[0] : undefined;
          if (number !== undefined && Number(number) !== uid && above.includes(told)) wrong.add(`the number of another than ${uid}: ${told}`);
        }
        state = r.state;
      }
      expect([...wrong]).toEqual([]);
    });
});

// 2026-12-25, a check of the data: the wiki told a run in its first act of the last fight, which the page keeps to itself until
// it has been met, and gave no sign that it does.
describe("a foe that the wiki's page keeps unsaid", () => {
  const foe = { id: "loy", name: "Perkin Loy", act: 3, health: { regular: "200" }, rule: "He knows your next shell.", fights: [], waits: { act: 3, met: ["loy"], unsaid: true } };
  const e = { ...noEntries({ id: "moult", title: "Moult" }), foes: [foe], asks: [{ q: "Who is the last foe?", a: "Perkin Loy.", on: "e:loy" }] } as unknown as Entries;
  const asks = (line: string, met: readonly string[], anyway = false): string => JSON.stringify(wikiOf(e, line, { hard: false, reached: { act: 3, met: new Set(met) }, anyway }));

  it("is told once it has been met or when it is asked for all the same, and before that there is a sign of it alone", () => {
    for (const line of ["perkin loy", "last foe"]) {
      expect(asks(line, [])).toMatch(/--anyway/);
      expect(asks(line, [])).not.toMatch(/Loy|shell/);
      for (const told of [asks(line, ["loy"]), asks(line, [], true)]) {
        expect(told).toContain("Loy");
        expect(told).not.toContain("--anyway");
      }
    }
  });
});
