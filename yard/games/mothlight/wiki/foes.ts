// The pages of the foes whose next move hangs on what you do (../mechanics/foes.ts: `answers`, `cornered`, `asleep`,
// `dial`). No order of moves holds for one, so its page says its rule in its own words, with the moves the rule names,
// in place of the order the wiki reads from a pattern (packages/wiki/src/own.ts `OwnPart.place`).

import type { ActionId, CaseDef, CaseId, EnemyDef, EnemyId } from "../../../packages/core/src/index.ts";
import { actionText, enemyDef, enemyMaxHp, withVoice } from "../../../packages/core/src/index.ts";
import { hardMove } from "../../../packages/wiki/src/behaviour.ts";
import type { OwnPart } from "../../../packages/wiki/src/own.ts";
import { moveDoes } from "../../../packages/wiki/src/said.ts";
import { game } from "../content/index.ts";
import type { Room, Trait } from "../mechanics/foes.ts";
import { bareWords } from "../mechanics/foes.ts";

const nth = (i: number): string => ["first", "second", "third", "fourth"][i]!;

/** The lines on a foe's moves, or none for one whose moves go round in order whatever you do. */
function movesOf(foe: EnemyDef): string[] {
  const traits = (foe.mech?.["foes"] as unknown as readonly Trait[] | undefined) ?? [];
  if (foe.pattern.then.kind !== "cycle") return [];
  const { order } = foe.pattern.then;
  const move = (id: ActionId) => foe.pattern.actions.find((a) => a.id === id)!;
  const name = (id: ActionId): string => move(id).name;
  /** What moves do, a line each: each said once, though two turns may share it. */
  const does = (ids: readonly ActionId[]): string[] => [...new Set(ids.map((id) => {
    const m = move(id);
    const hard = hardMove(game, m)?.intent ?? null;
    return `${m.name}: ${moveDoes(m.name, actionText(withVoice({ game, combat: null }, "it"), m, "enemy"))}.${hard === null ? "" : ` On Hard: ${moveDoes(m.name, hard)}.`}`;
  }))];
  const names = order.map(name);
  const round = `${names.join(", then ")}, then round again`;
  for (const t of traits) {
    if (t.is === "answers") {
      return [
        "The last card you played this turn chooses its move, and the move over its head changes as you play.",
        ...order.map((id, i) => `On its ${nth(i)} turn: ${name(t.attack[id]!)} if that card was an attack, ${name(id)} if it was not, or if you played none.`),
        "Then round again.",
        ...does([...order, ...order.map((id) => t.attack[id]!)]),
      ];
    }
    if (t.is === "cornered") {
      return [
        `Above half its health its moves go in order: ${round}.`,
        ...does(order),
        "At half its health or less it keeps the same order, and each blow lands twice:",
        ...does(order.map((id) => t.twice[id]!)),
      ];
    }
    if (t.is === "asleep") {
      return [
        `${name(t.action)}: sleeps and does nothing. A hit wakes it, and so does a turn that starts with no other foe left. Bleeding doesn't.`,
        "Woken in your turn, it moves as that turn ends.",
        `Its turns count while it sleeps: ${names.map((n, i) => `${n} on its ${nth(i)}${i === 0 ? " turn" : ""}`).join(", ")}, then round again.`,
        ...does(order),
      ];
    }
    if (t.is === "dial") {
      return [
        `Its moves stand in a ring: ${round}.`,
        `Your first turn starts on ${names[0]}, your next on ${names[1]}, and so on round the ring.`,
        "Each card you play turns it to the next move in the ring. It makes the one it shows when you end your turn.",
        ...does(order),
      ];
    }
  }
  return [];
}

const thenOf = (room: Room): readonly (readonly EnemyId[])[] => (room.then ?? []).map((r) => ("held" in r ? [...r.held, ...r.spent] : r));

/** Who comes into a fight once those who stand in it have fallen. */
export function caseParts(id: string): readonly OwnPart[] {
  const fight = game.content.cases[id as CaseId], waves = thenOf((fight?.mech?.["foes"] as unknown as Room | undefined) ?? { dark: 0 });
  if (fight === undefined) return [];
  const later = growsLater(fight);
  if (waves.length === 0) return later;
  const health = (foe: EnemyId): string => {
    const [regular, hard] = (["regular", "hard"] as const).map((difficulty) => enemyMaxHp(game, { difficulty, day: 1 }, enemyDef(game.content, foe), fight));
    return `${regular} health, ${hard} on Hard`;
  };
  const lines = waves.map((wave) => {
    const said = [...new Set(wave)].map((foe) => {
      const n = wave.filter((x) => x === foe).length, more = fight.enemies.some((e) => e.enemy === foe), { name } = enemyDef(game.content, foe);
      return n === 1 ? `${more ? "another" : "the"} ${name.replace(/^The /, "")} (${health(foe)})` : `${n} ${more ? "more " : ""}${name}s (each ${health(foe)})`;
    });
    const many = wave.length > 1;
    return `Once every foe here has fallen, ${said.join(" and ")} ${many ? "come" : "comes"}${fight.tier === "normal" ? ` with Block for three quarters of ${many ? "their" : "its"} health, or with none if ${bareWords((fight.mech?.["foes"] as unknown as Room).bare)}` : ""}. ${fight.tier === "normal" ? `You can strike ${many ? "them" : "it"} at once, and ${many ? "they make" : "it makes"} no move that turn` : `Only Bleeding hurts ${many ? "them" : "it"} until your next hand, and ${many ? "they strike" : "it strikes"} at once if the last of them fell on your turn`}.`;
  });
  return [{ title: "More to come", lines }, ...later];
}

/** How much tougher a fight is late in its act (content/coasts.ts `LATE`). */
function growsLater({ grows }: CaseDef): readonly OwnPart[] {
  const more = grows === undefined ? 0 : Math.round((100 * grows.healthBps[1]) / grows.healthBps[0]) - 100;
  return more === 0 ? [] : [{ title: "Late in the act", lines: [`From the act's ${ordinal(grows!.days[0])} stop to its ${ordinal(grows!.days[1])} its foes grow. From there on they have ${more}% more health.`] }];
}
const ordinal = (n: number): string => `${n}${["th", "st", "nd", "rd"][n] ?? "th"}`;

export function enemyParts(id: string): readonly OwnPart[] {
  const foe = (game.content.enemies as Readonly<Record<string, EnemyDef | undefined>>)[id];
  const lines = foe === undefined ? [] : movesOf(foe);
  // In a room's first wave or a later one, alone or beside another.
  const dark = (alone: boolean) => Object.values(game.content.cases).flatMap((c) => {
    const room = c.mech?.["foes"] as unknown as Room | undefined;
    return room === undefined ? [] : [c.enemies.map((e) => e.enemy), ...thenOf(room)].filter((wave) => wave.some((e) => e === id) && (wave.length === 1) === alone).map(() => room.dark);
  });
  const [one, more] = [dark(true), dark(false)].map((ns) => (ns.length === 0 ? undefined : Math.max(...ns)));
  const starts = one === undefined || more === undefined || one === more ? `it starts with ${one ?? more} Flame.` : `it starts with ${more} Flame, or ${one} where no other foe stands with it.`;
  return [
    ...(lines.length === 0 ? [] : [{ title: "What it does", lines, place: "moves" } as const]),
    ...(one === undefined && more === undefined ? [] : [{ title: "In the dark", lines: [`While your lantern is dark, ${starts}`] }]),
  ];
}
