// Each card, plain and upgraded, played in two set fights: what it says there, and every number that came out different.
// For reading, card against text.
//
//   node games/moult/players/cards.ts [cut arm ...] [--told]
//
// "shell": 20 Shell of 30, 2 Might, a cast of 20, one limb lost, 8 Shell and 3 health knocked off last turn; a Post about to
// hit for 10 and a Flail for 4 twice. "soft": the same the moment after a moult of 20, with an Idler in the Flail's place.
// The part after "later" is what is different once she has gone on to moult, gain 6 Shell, hit for 6 twice and end two turns,
// against the same with a blank card in its place.

import { cardTextAt, createLog, indexById, legalActions, newRun, observe, seed, startEncounter, step } from "../../../packages/core/src/index.ts";
import type { CardDef, CardId, CardUid, Game, GameState } from "../../../packages/core/src/index.ts";
import { narrate } from "../../../packages/protocol/src/index.ts";
import { card, hit, shell } from "../content/cards/kit.ts";
import { cards, leans } from "../content/cards/index.ts";
import { beast, fight, grows, move, strikes } from "../content/foes/kit.ts";
import { game as real } from "../content/index.ts";
import { viewOf } from "../mechanics/moult.ts";
import type { Fight } from "../mechanics/moult.ts";

const posts = [
  beast("post", "Post", { hp: 300, moves: [move("hit", "Hits", "bite", strikes(10))] }),
  beast("flail", "Flail", { hp: 300, moves: [move("hits", "Hits twice", "bite", strikes(4, 2))] }),
  beast("idler", "Idler", { hp: 300, lunge: move("lunge", "Goes for her", "bite", strikes(12)), moves: [move("grow", "Grows", null, grows(2))] }),
];
const fights = [fight(1, "t_shell", "Two", "normal", "post", "flail"), fight(1, "t_soft", "Two", "normal", "post", "idler")];
const blanks: CardDef[] = [
  card("blank", "Blank", "special", 0, () => [], ""), card("blank_attack", "Blank blow", "special", 0, () => [], "", { type: "attack" }),
  card("hits", "Hits", "special", 1, () => [hit(6)], "Deal #0 damage."), card("wears", "Wears", "special", 1, () => [shell(6)], "Gain #0 Shell."), card("filler", "Filler", "special", 1, () => [], ""),
];
const game: Game = { ...real, content: { ...real.content, cards: { ...real.content.cards, ...indexById(blanks) }, enemies: { ...real.content.enemies, ...indexById(posts) }, cases: { ...real.content.cases, ...indexById(fights) } } };

type At = "shell" | "soft";
/** What a card needs there beside the set fight. */
const ALSO: Readonly<Record<string, Partial<Fight>>> = { topple: { stand: { hp: 20, of: 20 } } };

const uidOf = (state: GameState, id: string): CardUid | null => {
  const { piles } = encOf(state)!;
  return piles.hand.map((h) => h.uid).find((u) => state.run.deck[u]!.card === id) ?? null;
};
const encOf = (state: GameState) => (state.screen.screen === "encounter" ? state.screen.enc : null);

function begin(id: string, upgraded: boolean, at: At): GameState {
  const words = [{ card: id as CardId, upgraded }, ...["wears", "hits", "hits", "plate", "arm"].map((c) => ({ card: c as CardId, upgraded: false })), ...Array.from({ length: 30 }, () => ({ card: "filler" as CardId, upgraded: false }))];
  const state = newRun(game, { seed: seed(3), difficulty: "hard", deck: words });
  state.run.hp = 60;
  state.run.relics = [];
  startEncounter({ game, state, log: createLog(false) }, { caseId: `t_${at}` as never, soured: false, street: null });
  const enc = encOf(state)!, { piles, player } = enc;
  const all = [...piles.hand.map((h) => h.uid), ...piles.window, ...piles.unseen].sort((a, b) => a - b);
  piles.hand = all.slice(0, 6).map((uid) => ({ uid, paired: false }));
  piles.window = [];
  piles.unseen = all.slice(6);
  player.energy = 9;
  player.block = at === "shell" ? 20 : 0;
  player.statuses.grit = 2;
  const shed = at === "soft" ? 20 : 0;
  Object.assign(enc.mech!["moult"]!, { holds: 30, cast: 20, lost: 1, lostFight: 1, knocked: 8, hurt: 3, shedNow: shed, shedLast: shed, shedMost: shed, shedFight: shed, moultsNow: shed > 0 ? 1 : 0, moults: shed > 0 ? 1 : 0, ...ALSO[id] });
  return state;
}

type Figures = Record<string, string | number>;
function figures(state: GameState): Figures {
  const obs = observe(game, state), enc = encOf(state);
  if (obs.screen.view !== "encounter" || enc === null) return { health: state.run.hp, screen: obs.screen.view };
  const v = viewOf(obs.screen as never)!, { statuses } = enc.player;
  const marks = (s: Readonly<Record<string, number>>): string => Object.entries({ exposed: "Cracked", shaken: "Numb", bleeding: "Leaking" }).flatMap(([k, name]) => ((s[k] ?? 0) > 0 ? [` ${name} ${s[k]}`] : [])).join("");
  return {
    health: state.run.hp, energy: enc.player.energy, Shell: v.shell, holds: v.holds, Might: statuses.grit, marks: marks(statuses).trim() || "none", hand: enc.piles.hand.length, limbs: v.limbs,
    cast: v.cast, standing: v.stand?.hp ?? 0, eyes: v.eyes, misses: v.slip, decoys: v.decoys, next: `${v.next.happens}x${v.next.hits}`, turn: enc.turn, coming: obs.screen.incoming.total,
    ...Object.fromEntries(obs.screen.enemies.map((e) => [e.name, `${e.hp}${marks(e.statuses)}`])),
  };
}
const changed = (a: Figures, b: Figures): string => {
  const keys = [...new Set([...Object.keys(a), ...Object.keys(b)])].filter((k) => a[k] !== b[k]);
  return keys.map((k) => `${k} ${a[k] ?? "-"}>${b[k] ?? "-"}`).join(", ") || "nothing";
};

const argv = process.argv.slice(2), told = argv.includes("--told"), only = argv.filter((a) => !a.startsWith("--"));
function act(state: GameState, want: (a: ReturnType<typeof legalActions>[number]["action"]) => boolean): { state: GameState; did: boolean } {
  const chosen = legalActions(game, state).find((l) => want(l.action));
  if (chosen === undefined) return { state, did: false };
  const before = observe(game, state);
  const done = step(game, state, chosen.action, { events: true });
  if (!done.ok) return { state, did: false };
  if (told) for (const line of narrate(done.events, before, observe(game, done.state))) console.log(`          ${line}`);
  return { state: done.state, did: true };
}
const playIt = (state: GameState, id: string) => {
  const uid = uidOf(state, id), first = encOf(state)?.enemies[0]?.uid;
  let done = act(state, (a) => a.t === "play" && a.card === uid && (a.target === null || a.target === first));
  // A choice of cards from the hand: the last two, and no more.
  for (let k = 0; k < 3 && encOf(done.state)?.pending; k++) {
    const options = legalActions(game, done.state), pick = k < 2 ? options.findLast((l) => l.action.t !== "doneChoosing") : options.find((l) => l.action.t === "doneChoosing");
    done = { ...act(done.state, (a) => JSON.stringify(a) === JSON.stringify((pick ?? options[0])?.action)), did: true };
  }
  return done;
};
const LATER = ["moult", "wears", "hits", "hits", "end", "end"];
/** What is done after a card that the usual rest would hide. */
const AFTER: Readonly<Record<string, readonly string[]>> = { grip: ["end", "end", "hits", "end"], holdit: ["end", "end"], nail: ["end", "end"], elbow: ["end", "hits"], rivets: ["wears", "plate", "end"], isthat: ["wears", "plate", "end"], holding: ["arm", "end", "end"], teneral: ["hits", "hits", "end"], takedoor: ["end", "end"], busy: ["wears", "end"], bigger: ["wears", "plate", "moult"], paper: ["moult", "wears", "moult"], set: ["wears", "end", "end"], tomorrow: ["end", "wears", "moult", "end"], legs: ["end"], slab: [], over: ["end"], miss: ["arm", "moult"], rivet: ["moult", "end"], shutin: ["hits", "end", "end"], twogrew: ["arm", "moult", "end"], front: ["end"], scab: ["end", "end"], letthem: ["end", "moult"], halfway: ["end", "hits"], drop: ["end"], skinoff: ["moult", "hits"], already: [], pay: ["hits", "hits"], stick: ["end", "end"], stool: ["end"], rap: ["again", "again", "end", "again"], chin: ["end", "end"], count: ["end", "end"], better: ["end", "end"], fifth: ["arm", "end", "moult", "end"], drag: ["end"], tight: ["hits", "moult", "hits"] };
function later(from: GameState, id: string, steps: readonly string[]): Figures[] {
  let state = from;
  return steps.map((s) => {
    state = (s === "moult" ? act(state, (a) => a.t === "mech") : s === "end" ? act(state, (a) => a.t === "endTurn") : playIt(state, s === "again" ? id : s)).state;
    return figures(state);
  });
}

for (const def of cards) {
  if (only.length > 0 && !only.includes(def.id)) continue;
  console.log(`\n${def.name} (${def.id}, ${def.type}, ${def.rarity}${leans[def.id] === undefined ? ", NO LEANS LINE" : `: ${leans[def.id]!.join(" ") || "any deck"}`})`);
  for (const upgraded of [false, true]) {
    console.log(`  ${upgraded ? "+" : " "} ${(upgraded && def.type !== "junk" ? def.upgraded : def.type !== "junk" ? def.base : { cost: "-" }).cost}: ${cardTextAt({ game, combat: null } as never, def, upgraded ? 1 : 0)}`);
    for (const at of ["shell", "soft"] as const) {
      const state = begin(def.id, upgraded, at), before = figures(state);
      const obs = observe(game, state);
      const shown = obs.screen.view === "encounter" ? obs.screen.hand.find((c) => c.uid === uidOf(state, def.id)) : undefined;
      const done = playIt(state, def.id);
      console.log(`      ${at.padEnd(5)} "${shown?.text}" ${done.did ? changed(before, figures(done.state)) : `CANNOT: ${shown?.playable === false ? JSON.stringify((shown as { why?: unknown }).why) : "?"}`}`);
      if (!done.did) continue;
      // The blank stands in for it from after the play: the same marks and numbers are set, so only what it left waiting tells.
      const blank = playIt(begin(def.type === "attack" ? "blank_attack" : "blank", false, at), def.type === "attack" ? "blank_attack" : "blank").state;
      const steps = AFTER[def.id] ?? LATER, with_ = later(done.state, def.id, steps), without = later(blank, def.id, steps);
      const base = changedSet(figures(blank), figures(done.state));
      const lines = with_.flatMap((f, i) => {
        const now = changedSet(without[i]!, f), was = i === 0 ? base : changedSet(without[i - 1]!, with_[i - 1]!);
        const fresh = Object.entries(now).filter(([k, d]) => was[k] !== d).map(([k, d]) => `${k} ${d}`).concat(Object.keys(was).filter((k) => !(k in now) && k !== "energy" && k !== "hand").map((k) => `${k} level again`));
        return fresh.length === 0 ? [] : [`${steps[i]}: ${fresh.join(", ")}`];
      });
      if (lines.length > 0) console.log(`            later ${lines.join(" | ")}`);
    }
  }
}
/** Each number that is not what it is with the blank: by how much, or what it is in place of. */
function changedSet(blank: Figures, mine: Figures): Record<string, string> {
  return Object.fromEntries([...new Set([...Object.keys(blank), ...Object.keys(mine)])].flatMap((k) => {
    const a = blank[k] ?? "-", b = mine[k] ?? "-";
    if (a === b) return [];
    const x = Number(String(a).split(" ")[0]), y = Number(String(b).split(" ")[0]);
    const rest = String(b).split(" ").slice(1).join(" ") === String(a).split(" ").slice(1).join(" ") ? "" : ` (${String(b).split(" ").slice(1).join(" ") || "no marks"})`;
    return [[k, Number.isNaN(x) || Number.isNaN(y) ? `${b} not ${a}` : `${y > x ? "+" : ""}${y - x}${rest}`]];
  }));
}

