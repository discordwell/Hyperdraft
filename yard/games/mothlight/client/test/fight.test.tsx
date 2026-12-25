import { expect, it } from "vitest";
import { renderState } from "../../../../packages/shell/node/sweep.tsx";
import type { GameEvent, GameState } from "../../../../packages/core/src/index.ts";
import { cardLabel } from "../../../../packages/core/src/index.ts";
import type { ActionKey, Delivered } from "../../../../packages/shell/src/game.ts";
import { cuesOf } from "../../../../packages/shell/src/game.ts";
import { enc as inFight, fight as room, play, withEnergy } from "../../test/table.ts";
import { lanternOf, wickOf } from "../../mechanics/wick.ts";
import { cues } from "../beats.tsx";
import client from "../index.tsx";
import { onOne, signOf } from "../lantern.tsx";
import { afterAll, outcomeOf, wonBy } from "../outcome.tsx";
import { comesSaid, endingOf, energyAfter } from "../fight.tsx";
import { encounterOf, marksOf } from "../table.tsx";
import { KINDS, cardFace } from "../wiki.tsx";

const frames = client.frames.scripted();

function fight(id: string) {
  const state = frames.find(f => f.id === id)?.save as GameState;
  const obs = client.engine.observe(state);
  if (obs.screen.view !== "encounter") throw new Error(id);
  const html = renderState(client, state, [1024, 768]);
  return { state, html, obs, enc: obs.screen, facts: client.facts.truth(obs) };
}

function endTurn(state: GameState) {
  const result = client.engine.step(state, "endTurn:" as ActionKey);
  if (!result.ok) throw new Error(result.reason);
  const obs = client.engine.observe(result.state);
  if (obs.screen.view !== "encounter") throw new Error(obs.screen.view);
  return { obs, enc: obs.screen, html: renderState(client, result.state, [1024, 768]) };
}

// Regression (2026-12-22): a stop that asks something first gave two pages the name of their day, and no check of the built page ran.
it("gives each of its pages a name of its own", () => {
  const ids = frames.map((f) => f.id);
  expect(ids.filter((id, i) => ids.indexOf(id) !== i)).toEqual([]);
});

it("puts every choice on a button, with Done only when burning is optional", () => {
  for (const id of ["fight-choice", "fight-topdeck"]) {
    const { html, obs, enc } = fight(id);
    expect(html).toContain('data-words="prompt"');
    expect(html).not.toContain('data-control="end-turn"');
    expect(html.includes('data-control="done-choosing"')).toBe(id === "fight-choice");
    for (const { key } of obs.legal) expect(html).toContain(`data-action-key="${key}"`);
    expect(enc.hand.some(h => h.type === "junk")).toBe(true);
    expect(html).toMatch(/<button [^>]*data-action-key="chooseCard:5"/);
  }
  // Where a card is wide enough for its words, a rule's word on it explains itself.
  expect(renderState(client, play(room(["kiln", "kiln", "fold", "beam", "dust"]), "play:1"), [1728, 934])).toContain('data-keyword="Burn"');
});

it("counts a known top card and names it in draw order", () => {
  const { html, enc, facts } = fight("fight-draw");
  expect(enc.window).toHaveLength(1);
  expect(facts["draw"]).toBe(enc.unseenCount + 1);
  expect(html).toContain(`data-value-of="draw">${facts["draw"]}</span>`);
  expect(html).toContain(`data-tip-line="Draw next in this order — ${cardLabel(enc.window[0]!)}."`);
});

it("counts burned cards after choosing one and stopping early", () => {
  const { html, enc, facts } = fight("fight-exhausted");
  expect(enc.exhausted.some(c => c.type === "junk")).toBe(true);
  expect(facts["exhausted"]).toBe(enc.exhausted.length);
  expect(html).toContain(`data-value-of="exhausted">${enc.exhausted.length}</span>`);
  expect(html).toContain('data-control="end-turn"');
});

it("keeps the Power in play on a plaque of its own, and the queued energy visible, after play", () => {
  const { state, html, enc } = fight("fight-effects");
  expect(enc.habits).toHaveLength(1);
  const power = enc.habits[0]!;
  const plaque = `data-in-play="${power.card}" data-card-uid="${power.uid}" data-card-zone="habits"`;
  expect(html).toContain(plaque);
  // In the card's own words: a count's words here were the engine's ("When catch, burnTop and gain energy equal to burnt").
  expect(html).toContain(`aria-label="${cardLabel(power)}, in play: ${power.text.replace(" Gain 3 Flame now.", "")}"`);
  expect(html).toMatch(/aria-label="Next turn\. [^"]*energy/);
  const next = endTurn(state);
  expect(next.html).toContain(plaque);
  expect(next.html).not.toContain('aria-label="Next turn. ');
  expect(next.enc.energy).toBe(5);
});

it("a Power reads Power on its own face, with its rule behind the word", () => {
  const power = cardFace("moth_anchor")!;
  expect(power.kind).toBe("power");
  expect(KINDS[power.kind]).toBeTruthy();
});

it("lights a Power's plaque as it does something, and as often", () => {
  const { state, enc } = fight("fight-wick");
  const result = client.engine.step(state, "endTurn:" as ActionKey);
  if (!result.ok) throw new Error(result.reason);
  let local = client.slice.init();
  const lit: number[] = [];
  for (const cue of cuesOf(result.log)) {
    const next = client.slice.onCue!({ cue, beats: [] as const } as unknown as Delivered<GameEvent>, local);
    if (next.fired !== local.fired) lit.push(next.fired!.uid);
    local = next;
  }
  // Anchor Light gives its Block as the turn ends.
  expect(lit).toEqual([enc.habits.find((h) => h.card === "moth_anchor")!.uid]);
  expect(local.fired!.n).toBe(1);
});

it("forecasts Anchor Light's extra Block before the attack, then lights the Wick", () => {
  const { state, html, enc } = fight("fight-wick");
  expect(enc.energy).toBe(1);
  expect(enc.block).toBeLessThan(enc.incoming.total);
  expect(html).toContain("Wick lit");
  expect(html).toContain("No attack gets past your Block.");
  const next = endTurn(state);
  expect(next.obs.run.hp).toBe(state.run.hp);
  expect(next.enc.statuses.grit).toBe(enc.statuses.grit + 2);
});

it("shows Shadow's destination with the count of its intent", () => {
  const shadow = fight("encounter-moth_3_mast");
  expect(client.facts.figures!(shadow.obs)[1]?.intent?.chips).toContainEqual({ glyph: "junk", n: 1, times: 1 });
  expect(shadow.html).toContain('data-chip-glyph="junk" data-chip-n="1"');
  expect(shadow.html).toContain("puts 1 Shadow on top of your draw pile");
  expect(endTurn(shadow.state).enc.hand[0]?.name).toBe("Shadow");
});

it("a foe's rule stands on its plate with its number", () => {
  const { html, enc } = fight("encounter-moth_2_nave");
  expect(enc.enemies.map(e => e.name)).toEqual(["Beadle", "Barnacle"]);
  const chip = (of: string, mark: string) => html.match(/<[a-z]+ [^>]*>/g)!.find(t => t.includes(`data-status-of="${of}"`) && t.includes(`data-status="foe-${mark}"`));
  expect(chip("e1", "counts")).toContain('aria-label="Counts 5. ');
  expect(chip("e2", "crust")).toContain('aria-label="Crust 6. ');
});

it("a card can be taken back after a foe has turned its move for it", () => {
  const { state, obs, enc } = fight("encounter-moth_2_mast");
  const attack = obs.legal.find(l => l.action.t === "play" && l.action.target !== null)!;
  const r = client.engine.step(state, attack.key as unknown as ActionKey);
  if (!r.ok) throw new Error(r.reason);
  const now = client.engine.observe(r.state).screen;
  expect(now.view === "encounter" && now.enemies[0]!.intent!.name).not.toBe(enc.enemies[0]!.intent!.name);
  expect(client.engine.undoable(attack.action, r.log, state)).toBe(true);
});

it("tells of a card held over a foe exactly what playing it does, in every fight", () => {
  const starts = frames.filter(f => /^encounter-moth_\w+$/.test(f.id) && !f.id.includes("-blow"));
  expect(starts.length).toBeGreaterThan(40);
  for (const f of starts) {
    const state = f.save as GameState;
    const obs = client.engine.observe(state);
    if (obs.screen.view !== "encounter") throw new Error(f.id);
    for (const { key } of obs.legal.filter(l => l.action.t === "play")) {
      const said = outcomeOf(obs, key);
      const played = client.engine.step(state, key as unknown as ActionKey);
      if (!played.ok || said === null) throw new Error(`${f.id} ${key}`);
      const now = client.engine.observe(played.state);
      expect(said.you, `${f.id} ${key}`).toBe(obs.run.hp - now.run.hp);
      if (now.screen.view !== "encounter") continue;
      for (const e of obs.screen.enemies) {
        const left = now.screen.enemies.find(x => x.uid === e.uid);
        if (left !== undefined) expect(said.foes[e.uid]?.lost ?? 0, `${f.id} ${key} ${e.name}`).toBe(e.hp - left.hp);
        else expect(said.foes[e.uid]?.lost ?? 0, `${f.id} ${key} ${e.name}`).toBeGreaterThanOrEqual(e.hp);
        expect(said.foes[e.uid]?.falls ?? false).toBe(left === undefined);
        if (left !== undefined) expect(said.foes[e.uid]?.block ?? e.block, `${f.id} ${key} ${e.name}`).toBe(left.block);
        expect(said.next[e.uid]).toEqual(left?.intent);
      }
    }
  }
});

// From film, 2026-12-23: End turn went back to what it said before the card was held, for the half second the card took to land.
it("keeps saying on End turn what a card let go of leaves, while it is seen to land", () => {
  const state = room(["fold", "fold", "salt"]), was = client.engine.observe(state), is = client.engine.observe(play(state, "play:1"));
  const says = (m: object, goes: string[] = []) => endingOf(m as Parameters<typeof endingOf>[0], encounterOf((m as { shown: typeof was | null; obs: typeof was }).shown ?? is)!, goes);
  const held = says({ shown: null, obs: was }, ["play:1"]), lands = says({ shown: was, obs: is }), stands = says({ shown: null, obs: is });
  expect([held.would, lands.would, stands.would]).toEqual([true, false, false]);
  expect([lands.cost.short, stands.cost.short]).toEqual([held.cost.short, held.cost.short]);
  expect(says({ shown: was, obs: was }).cost.short).not.toBe(held.cost.short);
});

// Regression (from film, 2026-12-24): with First Light held over the only foe and "−10 falls" said there, End turn went on saying −18 health.
it("names no blow on End turn while the card held would fell the last foe", () => {
  const state = room(["salt", "salt"]), foe = inFight(state).enemies;
  foe.splice(1);
  foe[0]!.hp = 1;
  const obs = client.engine.observe(state), m = { shown: null, obs } as unknown as Parameters<typeof endingOf>[0], fells = obs.legal.filter((l) => l.action.t === "play").map((l) => l.key);
  const held = endingOf(m, encounterOf(obs)!, fells.slice(0, 1));
  expect([endingOf(m, encounterOf(obs)!, []).cost.short, held.cost.short, held.would, held.glows]).toEqual([expect.stringMatching(/^−\d+/), "You win", true, false]);
  // Let go of, its blow is still to be seen to land (from film, 2026-12-25: "−9 health" again, until the foe was gone).
  const lands = endingOf({ shown: obs, obs: client.engine.observe(play(state, fells[0]!)) } as unknown as Parameters<typeof endingOf>[0], encounterOf(obs)!, []);
  expect([lands.cost.short, lands.wins, lands.would]).toEqual(["You win", held.wins, false]);
});

// From film, 2026-12-23: with 7 health left a Cocoon was lifted, End turn said "−5 health", and the press on it ended the turn without the card: 11 health, and the run. The shell's `TurnEnds` lays the card back where this says that the words count one.
it("knows whether the words on End turn count a card still in hand", () => {
  const state = room(["fold", "fold", "salt"]), obs = client.engine.observe(state), m = { shown: null, obs } as unknown as Parameters<typeof endingOf>[0], enc = encounterOf(obs)!;
  expect([endingOf(m, enc, ["play:1"]).would, endingOf(m, enc, []).would]).toEqual([true, false]);
});

// A judge of the films, 2026-12-24: a held card did not say what it leaves of the energy.
it("says of a held card the energy the fight then has", () => {
  let said = 0;
  for (const state of [room(["salt", "fold", "wake", "comet", "dust", "spark"]), withEnergy(room(["fold", "wake", "salt"], { foes: [30, 9] }), 2)]) {
    const obs = client.engine.observe(state), was = encounterOf(obs)!, m = { obs, view: { encounter: { energy: was.energy } } } as unknown as Parameters<typeof energyAfter>[0];
    for (const h of was.hand) {
      const keys = obs.legal.flatMap((l) => (l.action.t === "play" && l.action.card === h.uid ? [l.key] : []));
      const then = keys.map((key) => { const r = client.engine.step(state, key as unknown as ActionKey); return r.ok && r.state.screen.screen === "encounter" ? r.state.screen.enc.player.energy : null; });
      const says = energyAfter(m, h.uid as unknown as number, keys);
      if (says === null) expect(then.every((n) => n === was.energy) || new Set(then).size > 1 || keys.length === 0, h.name).toBe(true);
      else { expect(then, h.name).toEqual(keys.map(() => says)); said++; }
    }
  }
  expect(said).toBeGreaterThan(5);
});

// From film, 2026-12-23: a Cocoon held over the sea showed nothing, and End turn still said what the turn would cost without it.
it("tells of a card held what it gives, and what the turn's end then comes to, in every fight", () => {
  const seen = { block: 0, status: 0, cheaper: 0, wick: 0 };
  const hands = { drop: room(["salt", "fold", "salt+", "fold+", "fold"]), last: withEnergy(room(["salt", "fold", "fold", "salt", "fold"], { foes: [30, 9], lit: 1 }), 2) };
  const all = [...frames.filter((x) => /^encounter-moth_\w+$/.test(x.id) && !x.id.includes("-blow")).map((f) => [f.id, f.save as GameState] as const), ...Object.entries(hands)];
  for (const [id, state] of all) {
    const obs = client.engine.observe(state), was = obs.screen;
    if (was.view !== "encounter") throw new Error(id);
    for (const { key } of obs.legal.filter((l) => l.action.t === "play")) {
      const said = outcomeOf(obs, key)!, then = afterAll(obs, [key]), now = client.engine.observe(play(state, key)), is = now.screen;
      if (is.view !== "encounter") { expect(then).toBeNull(); continue; }
      const more = (a: number, b: number) => (b > a ? b - a : undefined), of = (gets: typeof said.gets, glyph: string) => gets.find((x) => x.glyph === glyph)?.n;
      expect(of(said.gets, "guard"), `${id} ${key}`).toBe(more(was.block, is.block));
      expect(of(said.gets, "grit"), `${id} ${key}`).toBe(more(was.statuses.grit, is.statuses.grit));
      if (is.block > was.block) seen.block++;
      for (const e of is.enemies) for (const s of ["bleeding", "exposed"] as const) {
        const had = was.enemies.find((x) => x.uid === e.uid)?.statuses[s];
        if (had === undefined) continue;
        expect(of(said.foes[e.uid]?.gets ?? [], s), `${id} ${key} ${e.name} ${s}`).toBe(more(had, e.statuses[s]));
        if (e.statuses[s] > had) seen.status++;
      }
      const drew = is.hand.some((c) => !was.hand.some((x) => x.uid === c.uid));
      if (is.pending !== null) expect(then).toBeNull();
      else if (!drew) {
        expect(then?.turnEnd, `${id} ${key}`).toEqual(now.turnEnd);
        expect([then?.enc.energy, then?.hp]).toEqual([is.energy, now.run.hp]);
        if (now.turnEnd!.lost < obs.turnEnd!.lost) seen.cheaper++;
        if (is.energy === 1 && was.energy !== 1) seen.wick++;
      }
    }
  }
  for (const [what, n] of Object.entries(seen)) expect(n, what).toBeGreaterThan(0);
});

it("tells what is left of the Shipwright's planks, for a card of several hits, one that shields you too, and one that happens twice", () => {
  for (const key of ["driftwood", "stream", "mirror", "breakers", "fold", "glass"]) for (const twice of [false, true]) for (const had of [0, 3, 9, 40]) {
    const state = withEnergy(room([twice ? "twins" : "fold", key, "fold", "fold", "fold"], { room: "1_yard" }), 5);
    if (state.screen.screen !== "encounter") throw new Error("no fight");
    state.screen.enc.enemies[0]!.block = had;
    const ready = twice ? play(state, "play:1") : state, obs = client.engine.observe(ready);
    const go = obs.legal.find(l => l.key.startsWith("play:2"))!.key, now = client.engine.observe(play(ready, go));
    if (obs.screen.view !== "encounter" || now.screen.view !== "encounter") throw new Error(key);
    const [was, is] = [obs.screen.enemies[0]!, now.screen.enemies[0]!], said = outcomeOf(obs, go)!.foes[was.uid];
    expect([said?.lost ?? 0, said?.block ?? was.block], `${key} ${twice} ${had}`).toEqual([was.hp - is.hp, is.block]);
  }
});

it("tells of a card held over Grey Whiskers what it then does with the energy it leaves: of several hits, of one for every foe, and of one that happens twice", () => {
  // Slipstream is several hits; Ripples and a better Spark Shower hit every foe; Twin Stars has the next card happen twice.
  for (const [energy, ...turn] of [[6, "beam", "beam", "stream", "spark"], [4, "beam", "beam", "stream"], [4, "spark+", "ripples", "ripples", "spark+"], [3, "twins", "beam", "twins", "beam"], [5, "beam", "twins", "stream", "beam"]] as const) {
    let state = withEnergy(room([...turn, ...Array.from({ length: 12 }, () => "fold")], { room: "1_fog", foes: [2000] }), energy);
    const left = turn.flatMap((card, i) => {
      const obs = client.engine.observe(state), key = obs.legal.map((l) => l.key).find((k) => k === `play:${i + 1}` || k.startsWith(`play:${i + 1}:`));
      if (obs.screen.view !== "encounter" || key === undefined) throw new Error(`${i} ${card}`);
      const foe = obs.screen.enemies[0]!, said = outcomeOf(obs, key)?.foes[foe.uid]?.lost ?? 0;
      state = play(state, key);
      const now = client.engine.observe(state);
      if (now.screen.view !== "encounter") throw new Error("over");
      expect(said, `${turn.join(" ")}: ${i}`).toBe(foe.hp - now.screen.enemies[0]!.hp);
      return said > 0 ? [now.screen.energy] : [];
    });
    expect([Math.max(...left) >= 2, Math.min(...left) < 2], turn.join(" ")).toEqual([true, true]);
  }
});

it("tells of a card held over the Nautilus what it then does: half of one it has met, and in full of one that happens twice", () => {
  // Slipstream and Sparks are several hits each; Twin Stars has the next card happen twice.
  for (const turn of [["swoop", "twins", "stream", "stream", "swoop+"], ["spark", "spark", "twins", "beam", "beam"]]) {
    let state = withEnergy(room([...turn, ...Array.from({ length: 12 }, () => "fold")], { room: "3_chambers", foes: [2000], lit: 1 }), 20);
    const told = turn.flatMap((card, i) => {
      const obs = client.engine.observe(state), key = obs.legal.map((l) => l.key).find((k) => k === `play:${i + 1}` || k.startsWith(`play:${i + 1}:`));
      if (obs.screen.view !== "encounter" || key === undefined) throw new Error(card);
      const foe = obs.screen.enemies[0]!, said = outcomeOf(obs, key);
      state = play(state, key);
      const now = client.engine.observe(state);
      if (now.screen.view !== "encounter") throw new Error("over");
      const lost = said?.foes[foe.uid]?.lost ?? 0;
      expect(lost, `${i} ${card}`).toBe(foe.hp - now.screen.enemies[0]!.hp);
      expect(said?.next[foe.uid]).toEqual(now.screen.enemies[0]!.intent);
      return lost > 0 ? [lost] : [];
    });
    expect(told).toHaveLength(4);
  }
});

it("tells of a card held over each of the Two Choirs, and over the Abbot, what it then does: one hit, several, one that takes both, and one that happens twice", () => {
  const halves = new Set<string>();
  for (const first of ["e1", "e2"]) for (const foes of [[2000, 2000], [2000, 1], [1, 1]]) {
    let state = withEnergy(room(["wake", "stream", "breakers", "twins", "spark", "wake", "fold", "beam", "breakers", ...Array.from({ length: 8 }, () => "fold")], { room: "2_choirs", foes, lit: 1 }), 30);
    if (foes[1] === 1) { state = play(state, "play:1:e2"); if (foes[0] === 1) state = play(state, "play:2:e1"); state = play(state, "endTurn:"); }
    for (let n = 0; n < 8; n++) {
      const obs = client.engine.observe(state);
      if (obs.screen.view !== "encounter") throw new Error("over");
      const cards = obs.legal.map((l) => l.key).filter((k) => k.startsWith("play:"));
      for (const key of cards) {
        const said = outcomeOf(obs, key), now = client.engine.observe(play(state, key));
        if (now.screen.view !== "encounter") throw new Error("over");
        for (const e of obs.screen.enemies) {
          const left = now.screen.enemies.find((x) => x.uid === e.uid);
          expect(said?.foes[e.uid]?.lost ?? 0, `${key} ${e.name}`).toBe(e.hp - (left?.hp ?? 0));
          const held = marksOf(obs, e.uid).find((m) => m.id === "hushed" || m.id === "drawn");
          if (held !== undefined && (said?.foes[e.uid]?.lost ?? 0) > 0) halves.add(`${e.name} ${held.id}`);
        }
      }
      const next = cards.find((k) => !k.includes(":e") || k.endsWith(n % 3 === 0 ? first : first === "e1" ? "e2" : "e1")) ?? cards[0];
      if (next === undefined) break;
      state = play(state, next);
    }
  }
  expect([...halves].sort()).toEqual(["Brother Ebb hushed", "Brother Flow hushed", "The Abbot drawn"]);
});

/** Plays one card after another, each held over a foe first: what the page says it takes and leaves is what it then does. */
function heldThenPlayed(state: GameState, plays: readonly (readonly [card: string, at?: string])[]) {
  return plays.map(([card, at]) => {
    const obs = client.engine.observe(state);
    if (obs.screen.view !== "encounter") throw new Error("over");
    const { hand, enemies } = obs.screen, uid = hand.find((c) => c.name === card)?.uid, foe = enemies.find((e) => e.name === at)?.uid;
    const key = obs.legal.map((l) => l.key).find((k) => k === `play:${uid}` || k === `play:${uid}:e${foe}`);
    if (key === undefined) throw new Error(`${card} on ${at}: ${obs.legal.map((l) => l.key).join()}`);
    const said = outcomeOf(obs, key)!;
    state = play(state, key);
    const now = client.engine.observe(state).screen;
    if (now.view !== "encounter") throw new Error("over");
    for (const e of enemies) {
      const after = now.enemies.find((x) => x.uid === e.uid), its = `${card}: ${e.name} ${e.uid}`;
      expect(said.foes[e.uid]?.falls ?? false, its).toBe(after === undefined);
      if (after !== undefined) expect([said.foes[e.uid]?.lost ?? 0, said.foes[e.uid]?.block ?? e.block, said.next[e.uid]], its).toEqual([e.hp - after.hp, after.block, after.intent]);
    }
    return { state, lost: said.foes[foe ?? -1]?.lost ?? 0, foes: now.enemies.map((e) => e.name), hand: now.hand.map((c) => c.name) };
  });
}

it("tells of a card held over the Whale, and over its Heart, what it then does: several hits, one that hits all, one that happens twice", () => {
  const fill = Array.from({ length: 12 }, () => "fold");
  const at = (...cards: readonly string[]): GameState => withEnergy(room([...cards, ...fill], { room: "3_whale", lit: 1, hp: 900, foes: [] }), 30);
  const enemies = (state: GameState) => (state.screen as Extract<GameState["screen"], { screen: "encounter" }>).enc.enemies;
  // The second Driftwood of the two passes the line: what it held comes up, and its blow falls as the page said it would.
  const whale = at("jetty", "diver", "stream", "twins", "driftwood", "echo+", "stream");
  enemies(whale)[0]!.hp -= 80 - 44;
  const out = heldThenPlayed(whale, [["Slipstream", "The Eclipse's Whale"], ["Twin Stars"], ["Driftwood", "The Eclipse's Whale"], ["Echo Chamber"], ["Slipstream", "The Eclipse's Whale"]]);
  expect(out.map((x) => x.hand.includes("Breakwater"))).toEqual([false, false, true, true, true]);
  const over = out.at(-1)!.state;
  enemies(over)[0]!.hp = 1;
  expect(heldThenPlayed(over, [["Kingfisher", "The Eclipse's Whale"]])[0]!.foes).toEqual(["Rib", "Rib", "Rib", "The Swallowed Eclipse"]);

  // The first echo fells the Ribs: the Heart takes half of that one and of all before it, and the whole of what comes after.
  const outside = at("fold", "fold", "driftwood", "fold", "fold", "fold", "fold", "stream", "twins", "driftwood", "echo+", "stream");
  enemies(outside)[0]!.hp = 1;
  const inside = withEnergy(play(outside, "play:3:e1", "endTurn:"), 30);
  for (const e of enemies(inside).slice(0, 3)) Object.assign(e, { hp: 8, block: 0 });
  const played = heldThenPlayed(inside, [["Slipstream", "The Swallowed Eclipse"], ["Twin Stars"], ["Driftwood", "The Swallowed Eclipse"], ["Echo Chamber"], ["Slipstream", "The Swallowed Eclipse"]]);
  expect(played.map((x) => x.foes.length)).toEqual([4, 4, 4, 1, 1]);
  expect(played[4]!.lost).toBeGreaterThan(played[0]!.lost);
});

// Regression (filmed, 2026-12-23): under a dark lantern each newcomer brings a Flame, and with that said between them the
// Ribs and the Heart came in one after another while Pip stood alone in the dark.
it("brings in at one go all who come in together, with what they bring", () => {
  const outside = withEnergy(room(Array.from({ length: 12 }, () => "stream"), { room: "3_whale", lit: 0, hp: 900, foes: [] }), 30);
  (outside.screen as Extract<GameState["screen"], { screen: "encounter" }>).enc.enemies[0]!.hp = 1;
  const result = client.engine.step(outside, client.engine.observe(outside).legal.find((l) => l.key.endsWith(":e1"))!.key as unknown as ActionKey);
  if (!result.ok) throw new Error(result.reason);
  const at = { before: client.engine.observe(outside), obs: client.engine.observe(result.state), view: { encounter: null }, level: "full" } as unknown as Parameters<typeof cues.beats>[1];
  const told = cuesOf(result.log).map((cue) => ({ cue, beats: cues.beats(cue, at) }));
  const news = (what: "arrived" | "status") => told.filter(({ cue }) => cue.t === "event" && cue.event.e === what).map(({ beats }) => beats.map((b) => b.beat));
  expect(news("arrived").map((beats) => beats.filter((b) => b === "arrive"))).toEqual([["arrive", "arrive", "arrive", "arrive"], [], [], []]);
  expect(news("status")).toEqual([[], [], [], []]);
});

// Regression (a test player, 2026-12-22): Kingfisher gives its energy back for the last foe too, and the page says before the
// play what the lantern is left with.
it("says what the lantern is left with by the card that would win the fight", () => {
  const at = (energy: number) => withEnergy(room(["diver", "fold", "fold", "fold", "fold", "fold", "fold"], { room: "1_shore", foes: [5], lit: 2 }), energy);
  for (const energy of [1, 2]) {
    const state = at(energy), obs = client.engine.observe(state), key = "play:1:e1";
    const over = play(state, key).run;
    expect(outcomeOf(obs, key)?.won).toMatchObject({ lit: lanternOf(over).lit, last: lanternOf(over).last });
    expect(outcomeOf(obs, "play:2")?.won ?? null).toBeNull();
    const said = signOf(wickOf(obs.screen.view === "encounter" ? obs.screen : {}), wonBy([outcomeOf(obs, key)]), energy);
    expect([said.kept, said.turns, said.lines[0]!.sums[0]![0]]).toEqual(energy === 1 ? [true, false, "lantern"] : [false, false, "dark"]);
  }
  // First Light gives nothing back: on 2 it keeps the light a win now would lose, and the other way round on 1.
  for (const [energy, kept] of [[2, true], [1, false]] as const) {
    const obs = client.engine.observe(withEnergy(room(["beam", "fold", "fold", "fold", "fold", "fold"], { room: "1_shore", foes: [5], lit: 2 }), energy));
    const said = signOf(wickOf(obs.screen.view === "encounter" ? obs.screen : {}), wonBy([outcomeOf(obs, "play:1:e1")]), energy);
    expect([said?.kept, said?.turns]).toEqual([kept, true]);
  }
});

// A stranger, 2026-12-23: the two small lines about 1 energy, one for the turn and one for the win, were understood from their boxes only.
it("says in one place what 1 energy is worth, on every energy, and lights what it would do now", () => {
  const said = (energy: number, lit: number) => {
    const state = withEnergy(room(["beam", "fold", "fold", "fold", "fold", "fold"], { room: "1_shore", foes: [5], lit }), energy);
    state.run.hp -= 20;
    const obs = client.engine.observe(state);
    return onOne(wickOf(obs.screen.view === "encounter" ? obs.screen : {}), energy).map((l) => [l.sums.map(([sign, n]) => `${sign} ${n ?? ""}`.trim()).join(", "), l.now]);
  };
  expect([3, 1, 0].map((energy) => said(energy, 0))).toEqual([false, true, false].map((now) => [["turn, flame +2", now], ["win, flame +2", now]]));
  // 2026-12-23: with a line under it for what a win on any other energy heals, a stranger read "win with 1 and heal", and won two hard fights for it.
  expect(said(1, 2)).toEqual([["turn, flame +2", true], ["win, flame +4", true]]);
});

// Regression (a judge of films, 2026-12-23): Double Wick's "1 or 2" pushed the corner to the right, and End turn and its signs ran off the window's edge.
it("keeps End turn in the window with the longer count of Double Wick over it", () => {
  const html = renderState(client, room(["beam", "fold", "fold", "beam", "dust"], { relics: ["doublewick"] }), [1728, 934]);
  // The column stays as wide as End turn; the row over it hangs from the window's side and grows inward.
  expect(/<div [^>]*data-region="turn-column" style="[^"]*"/.exec(html)?.[0]).toMatch(/right:20px.*grid-template-columns:100%/);
  expect(html).toMatch(/justify-self:end;min-width:100%/);
  expect(html).toContain("1–2</b>");
});

it("replaces the cancelled attack with a pause above its foe", () => {
  const { html, enc, obs } = fight("fight-hesitate");
  expect(enc.enemies[0]?.intent?.hesitate).toBe(true);
  expect(client.facts.figures!(obs)[1]?.intent?.chips).toEqual([{ glyph: "hesitate", n: null, times: 1 }]);
  expect(html).toContain('data-chip-glyph="hesitate"');
  expect(html).not.toContain('data-chip-glyph="hit"');
});

it("explains that Exposed and Shaken stacks extend duration", () => {
  const { html } = fight("fight-statuses");
  expect(html).toMatch(/50% more damage[^"]*stacks extend/);
  expect(html).toMatch(/a third less damage[^"]*stacks extend/);
});

it("in the dark the first hand shows the place of the card it is short of, until a card is played", () => {
  const cards = Array.from({ length: 12 }, () => "fold");
  const shows = (state: GameState): boolean => renderState(client, state, [1728, 934]).includes('data-region="lost-to-dark"');
  const dark = room(cards, { room: "2_pier", lit: 0 });
  expect(shows(dark)).toBe(true);
  expect(shows(play(dark, "play:1"))).toBe(false);
  expect(shows(room(cards, { room: "2_pier", lit: 1 }))).toBe(false);
  expect(shows(room(cards, { room: "1_pier", lit: 0 }))).toBe(false);
});

// 2026-12-23: "1 Now" stood by the hand and said nothing of what. It is said in signs now, by the numbers of the card's own words.
it("says what is still to come in the signs of what it does", () => {
  const signs = (line: string) => comesSaid(line).sums.map(([sign, n]) => `${sign} ${n ?? ""}`.trim());
  expect(signs("Next turn, gain 2 energy and draw 1 card.")).toEqual(["later", "energy +2", "draw +1"]);
  expect(signs("Next turn: gain 7 Flame.")).toEqual(["later", "flame +7"]);
  expect(signs("Next turn, something else.")).toEqual(["later"]);
});
