// Around the Block (fights.md 71): after every third turn the street is as it was when you came in: your health and
// theirs, your deck, your Habits, your Drunk. Only the case remembers, and they do: each time round they have more Grit,
// and every lead on the board is a day older. A case closed gives him that health as well, so nobody stays for the next
// lap (docs/yard/four-dollars/staying.md).

import type { ActionId, EncSim, EnemyUid, GameEvent, StatusId, Statuses, UnitRef } from "@yard/core";
import { STATUSES, addBlock, changeStacks, formDrawPile, leadDef, loseBlock, lying, stand } from "@yard/core";
import { keep, roomOf, saysLeft } from "../rule.ts";
import type { RoomRule } from "../rule.ts";

/** The case's numbers: turns in a lap, and the Grit each of them has more every time round. */
type Numbers = { readonly turns: number; readonly grit: number };
const numbers = (es: EncSim): Numbers => roomOf(es).rule as unknown as Numbers;

/** The street as you came in, and how often it has started over. */
type Street = {
  readonly hp: number;
  readonly block: number;
  readonly drunk: number;
  readonly statuses: Statuses;
  readonly spends: number;
  readonly foes: readonly { readonly uid: EnemyUid; readonly hp: number; readonly shows: ActionId | null; readonly taken: number }[];
  readonly laps: number;
};

/** What a day off every lead costs, in health. */
const A_DAY = 5;

function put(es: EncSim, unit: UnitRef, had: Statuses, now: Statuses, more: Partial<Record<StatusId, number>> = {}): void {
  for (const s of STATUSES) changeStacks(es, unit, s, had[s] + (more[s] ?? 0) - now[s]);
}

function startOver(es: EncSim, was: Street): void {
  const { enc, run, log } = es;
  const laps = was.laps + 1;
  const me: UnitRef = { unit: "player" };
  const back = (unit: UnitRef, from: number, to: number): void => {
    if (to !== from) log.emit({ e: "hp", unit, delta: to - from, after: to, cause: to < from ? "damage" : "heal" } satisfies GameEvent);
  };
  back(me, run.hp, was.hp);
  run.hp = was.hp;
  put(es, me, was.statuses, enc.player.statuses);
  loseBlock(es, me, enc.player.block);
  addBlock(es, me, was.block);
  if (enc.player.drunk !== was.drunk) log.emit({ e: "drunk", delta: was.drunk - enc.player.drunk, after: was.drunk });
  enc.player.drunk = was.drunk;
  enc.encounterSpendDelta = was.spends;
  enc.delayed = [];
  delete enc.late;
  Object.assign(enc.piles, { hand: [], discard: [], exhausted: [], habits: [] });
  formDrawPile(es);
  delete enc.habitsTwice;
  for (const d of [...lying(es)]) stand(es, d, d.enemy.maxHp);
  for (const f of was.foes) {
    // Somebody taken out of the fight for good was never there.
    const e = enc.enemies.find((x) => x.uid === f.uid);
    if (e === undefined) continue;
    const unit: UnitRef = { unit: "enemy", uid: e.uid };
    back(unit, e.hp, f.hp);
    e.hp = f.hp;
    loseBlock(es, unit, e.block);
    put(es, unit, { exposed: 0, shaken: 0, bleeding: 0, grit: 0 }, e.statuses, { grit: laps * numbers(es).grit });
    e.cursor = { ...e.cursor, taken: f.taken };
    e.intent = f.shows === null ? null : { action: f.shows, hesitate: false };
    e.justIn = true;
    if (f.shows !== null) log.emit({ e: "intent", actor: e.uid, action: f.shows, hesitate: false });
  }
  for (const l of run.leads) if (leadDef(es.game.content, l.lead).kind !== "midpoint") l.lastDay -= 1;
  keep(es, { ...was, laps });
}

const street = (s: unknown): Street | null => s as Street | null;

/** The health he has lost since he came in: the lap gives it back, and so does the case as it closes. */
const lost = (es: EncSim, was: Street | null): number => (was === null ? 0 : Math.max(0, was.hp - es.run.hp));

export const lapsRule: RoomRule = {
  id: "laps",
  hooks: {
    turnStart: (es, s) => {
      const was = street(s);
      const { enc, run } = es;
      if (was !== null) {
        if ((enc.turn - 1) % numbers(es).turns === 0) startOver(es, was);
        return;
      }
      keep(es, {
        hp: run.hp, block: enc.player.block, drunk: enc.player.drunk, statuses: { ...enc.player.statuses }, spends: enc.encounterSpendDelta,
        foes: enc.enemies.map((e) => ({ uid: e.uid, hp: e.hp, shows: e.intent?.action ?? null, taken: e.cursor.taken })), laps: 0,
      });
    },
  },
  counter: (es, s) => lost(es, street(s)),
  carries: true,
  value: (es, s) => lost(es, street(s)) - A_DAY * (street(s)?.laps ?? 0),
  observe: (es, s) => {
    const of = numbers(es).turns;
    const n = of - ((es.enc.turn - 1) % of);
    return { left: { n, of, says: `${n === 1 ? "This is the last turn" : `${n} turns, this one counted,`} before the street starts over` }, laps: street(s)?.laps ?? 0, leaves: es.run.hp + lost(es, street(s)) };
  },
  narrate: (now) => {
    const { laps } = now as { readonly laps: number };
    return [...saysLeft(now), ...(laps === 0 ? [] : [`It has started over ${laps === 1 ? "once" : `${laps} times`}: every lead is ${laps === 1 ? "a day" : `${laps} days`} older.`])];
  },
};
