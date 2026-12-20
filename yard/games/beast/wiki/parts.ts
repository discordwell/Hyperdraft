// What the Beast's pages show that the cage keeps in its own data, in the game's words (packages/wiki/src/own.ts
// `OwnPart`): a fight's bonus step, what its cells pay, who hides in it, what its calls bring in and the front gate's
// queue; a thing's push, class, hiding and count; and the run between fights for the manual, with the starter deck.
// Every figure is read from the pack: the economy, the map's kinds, the cage's step pay and each thing's cage data.

import type { CaseDef, EnemyDef, Game, RunState } from "../../../packages/core/src/index.ts";
import type { OwnPart } from "../../../packages/wiki/src/own.ts";
import { caseDataOf, hidersIn, thingDataOf } from "../mechanics/cage/data.ts";
import { paysWords, stepOf } from "../mechanics/cage/steps.ts";
import { CAGE } from "../mechanics/types.ts";

const cap = (s: string): string => s.charAt(0).toUpperCase() + s.slice(1);
const and = (xs: readonly string[]): string => (xs.length <= 1 ? (xs[0] ?? "") : `${xs.slice(0, -1).join(", ")} and ${xs[xs.length - 1]}`);
const pct = (bps: number): string => `${bps / 100}%`;

const enemyOf = (game: Game, id: string): EnemyDef | undefined => game.content.enemies[id as keyof typeof game.content.enemies];
const caseOf = (game: Game, id: string): CaseDef | undefined => game.content.cases[id as keyof typeof game.content.cases];
/** A thing as a sentence names it: "the Office Chair", but "The Counting Man" and a Hard fight's or boss's own name as named. */
const thingSaid = (game: Game, id: string): string => {
  const e = enemyOf(game, id);
  const name = e?.name ?? id;
  return /^The /.test(name) || e?.role === "elite" || e?.role === "boss" ? name : `the ${name}`;
};

/** The ids of every thing a case's room holds: its first wave's, every later wave's, and what its calls bring in. */
function roomOf(game: Game, c: CaseDef): string[] {
  return [...new Set([...c.enemies, ...c.waves.flatMap((w) => [...w.enemies])].map((s) => s.enemy as string).concat(caseDataOf(game, c.id).calls ?? []))];
}

/** What a step pays, as its line on the fight's screen says it, before the fight (a tip's card where none is left is said too). */
function stepPays(game: Game, pays: "heal" | "gold" | "card" | "tip"): string {
  if (pays === "tip") return "a tip: the map names the Fight nearest ahead, or one more card to pick where no Fight is left ahead";
  return paysWords(game, { maxHp: game.content.economy.maxHp } as RunState, pays);
}

/** The calls of a room: each move of its things that calls one in, and whom it brings, once a fight each. */
function callsIn(game: Game, c: CaseDef): string[] {
  const calls = caseDataOf(game, c.id).calls ?? [];
  if (calls.length === 0) return [];
  const out: string[] = [];
  for (const id of [...new Set(c.enemies.map((s) => s.enemy as string))]) {
    const e = enemyOf(game, id);
    if (e === undefined) continue;
    for (const a of e.pattern.actions) {
      const brings = a.effect.flatMap((op) => (op.op === "mech" && op.id === CAGE && op.ev === "call" && typeof op.n === "number" ? [calls[op.n]] : [])).filter((x): x is string => x !== undefined);
      if (brings.length > 0) out.push(`${cap(thingSaid(game, id))}'s “${a.name}” calls in ${and(brings.map((b) => `a ${enemyOf(game, b)?.name ?? b}`))}.`);
    }
  }
  return out.length === 0 ? [] : [...out, "Each call brings its thing in once a fight."];
}

/** A fight's own parts: its bonus step, what its cells pay, who hides there, what its calls bring in, the front gate's queue. */
export function caseParts(game: Game, caseId: string): OwnPart[] {
  const c = caseOf(game, caseId);
  if (c === undefined) return [];
  const out: OwnPart[] = [];
  const step = stepOf(game, caseId);
  if (step !== null) {
    const how = step.judge.judge === "or-prize" ? `You may take it as the fight is won, in place of the fight's prize money: ${stepPays(game, step.pays)}.` : `It pays ${stepPays(game, step.pays)} as the fight is won, if the fight shows it.`;
    out.push({ title: "Bonus", lines: [`${step.name}: ${step.does}`, how] });
  }
  if (c.tier !== "boss" || c.act < Math.max(...game.content.acts.map((a) => a.act))) {
    out.push({ title: "Prize money", lines: ["As the fight is won, each cell pays prize money by the square of its head count."] });
  }
  const room: string[] = [];
  const hiders = [...hidersIn(game, caseId)];
  if (hiders.length > 0) room.push(`${cap(and(hiders.map((h) => thingSaid(game, h))))} ${hiders.length === 1 ? "hides" : "hide"} here: its intent shows once a card is aimed at it.`);
  room.push(...callsIn(game, c));
  if (caseDataOf(game, caseId).queue === true) {
    room.push("Every Hard fight you went past this run, in any act, sends its first thing here. Each waits its turn at the gate, at its own act's size, and every one of them is fought.");
  }
  if (room.length > 0) out.push({ title: "In the room", lines: room });
  return out;
}

/** The fights a thing hides in, where its own data does not make it hide everywhere. */
function hidesIn(game: Game, id: string): string[] {
  return Object.values(game.content.cases)
    .filter((c) => roomOf(game, c).includes(id) && hidersIn(game, c.id).has(id))
    .map((c) => c.name);
}

/** A thing's own part: how hard it pushes in the cage, its class, whether it hides, and its count. */
export function enemyParts(game: Game, enemyId: string): OwnPart[] {
  const t = thingDataOf(game, enemyId);
  if (t === null) return [];
  const lines = [`In the cage it pushes the bars with ${t.push}. Its class is ${cap(t.cls)}.`];
  if (t.hides === true) lines.push("It hides: its intent shows once a card is aimed at it.");
  else {
    const rooms = hidesIn(game, enemyId);
    if (rooms.length > 0) lines.push(`It hides in ${and(rooms)}: there its intent shows once a card is aimed at it.`);
  }
  if (t.counts !== undefined) lines.push(`It counts: after each of its moves its count rises by ${t.counts}, and each of its hits lands harder by its count.`);
  return [{ title: "In the cage", lines }];
}

/** The run between fights, as the manual tells it: the map's stops and what each gives, Nan's opening, and the starter deck. */
export function runParts(game: Game): OwnPart[] {
  const eco = game.content.economy;
  const kinds = Object.values(game.content.map?.kinds ?? {});
  const store = kinds.find((k) => k.does.does === "prize");
  const storeSays = store !== undefined && store.does.does === "prize" ? `A ${store.word} stop holds no fight: it offers a choice of ${store.does.relics ?? 0} trophies, and you take one or leave both.` : null;
  const first = game.content.firstChoice;
  const nan = first === undefined ? null : `After your first fight, Nan offers ${first.drawRelics ?? first.relics.length} of her ${first.relics.length} trophies, drawn at random. Take one, or leave them.`;
  const starter = game.content.starterDeck;
  const counts = new Map<string, number>();
  for (const id of starter) counts.set(id, (counts.get(id) ?? 0) + 1);
  const named = [...counts].map(([id, n]) => `${n} ${game.content.cards[id as keyof typeof game.content.cards]?.name ?? id}`);
  const junk = game.content.cards[game.content.hardJunk as keyof typeof game.content.cards]?.name;
  const rarities = Object.keys(eco.offerOdds.normal);
  return [
    {
      title: "The map",
      lines: [
        "Each act is a map of rows. You choose one stop a row, along the paths between them, and you see every stop's kind before you choose it. The act's boss stands at the end, where every path meets.",
        "A Fight or Hard fight stop holds a fight; every Unknown stop holds a fight too.",
        ...(storeSays === null ? [] : [storeSays]),
        `A Rest stop gives one of two: rest, and heal ${pct(eco.restHeal)} of your maximum health, rounded down, no more than you are missing; or Read, and make ${eco.studyUpgrades} of your cards better.`,
        `At a Shop stop Nan sells ${eco.fence.cards} cards and ${eco.fence.relics} trophies. A common card costs ${eco.cardPrice.common} prize money, an uncommon ${eco.cardPrice.uncommon} and a rare ${eco.cardPrice.rare}. A common trophy costs ${eco.relicPrice.common}, an uncommon ${eco.relicPrice.uncommon} and a rare ${eco.relicPrice.rare}. She takes a card out of your deck for ${eco.removal.base} prize money, and ${eco.removal.step} more for each card she has taken before.`,
        ...(nan === null ? [] : [nan]),
        `Between the acts you heal ${pct(eco.bossHealMissing.regular)} of the health you are missing (on Hard ${pct(eco.bossHealMissing.hard)}).`,
      ],
    },
    {
      title: "The starter deck",
      lines: [
        `You start with ${starter.length} cards: ${and(named)}.${junk === undefined ? "" : ` On Hard the deck also holds ${junk}.`}`,
        `These are starter cards. No fight, Stores or Shop offers a starter card: they offer ${and(rarities)} cards. Read makes a starter card better as it does any other.`,
        "Nan takes a starter card out of your deck as she takes any other, but never the last Put Up Bars, Duck or Hello, Everybody!.",
      ],
    },
    {
      title: "Hard",
      // Rounded up as core/run/difficulty.ts does (mulBpsCeil): 29 nerve is 32 on Hard. W1 r1, looker-rules.
      lines: [`On Hard, Hard fights and bosses have ${pct(eco.hard.eliteBossHp)} of their nerve, rounded up${junk === undefined ? "" : `, and your deck holds ${junk}, which Nan never takes out`}.`],
    },
  ];
}
