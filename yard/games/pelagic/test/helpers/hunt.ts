// A made-up hunt beside the pack's own: a hunter whose turns a test writes out, and kin with the bodies and habits it
// needs. It is data in the fall's shapes, built as content/foes.ts builds the pack's, so `foesCheck` reads both.

import type { ActionDef, CaseDef, EnemyDef, EnemyState, EventBlock, Game, GameState, Json, LogEntry, Op } from "../../../../packages/core/src/index.ts";
import { actionId, caseId, enemyId, indexById } from "../../../../packages/core/src/index.ts";
import { cardDefOf } from "../../mechanics/fall/data.ts";
import { showMarks } from "../../mechanics/fall/foes.ts";
import { fallTuning } from "../../mechanics/fall/tuning.ts";
import { fallOf } from "../../mechanics/state.ts";
import type { FallCase, FallFoe, Foe, FoeEv, Follower, HitFlag, Keyword, Told, ToldOf } from "../../mechanics/types.ts";
import { FALL } from "../../mechanics/types.ts";
import { edit, endTurn, fallIn, fightOf, flat, read } from "./fight.ts";

/** The key of the made-up fight, for `fight` and `fightOf`. */
export const HUNT = "test_hunt";

const does = (ev: FoeEv, n: number): Op => ({ op: "mech", id: FALL, ev, n });
export const strike = (n: number, ...flags: HitFlag[]): Op => ({ op: "attack", amount: n, times: 1, ...(flags.length === 0 ? {} : { flags }) });
export const eat = (n: number): Op => does("eat", n);
export const grow = (n: number): Op => does("grow", n);
export const rake = (n: number): Op => does("rake", n);
export const wait: Op = does("wait", 0);

/** What a foe does in one turn. */
export type Turn = readonly Op[];
export type TestKin = { readonly power: number; readonly toughness: number; readonly moves?: readonly [Turn, ...Turn[]]; readonly threads?: number; readonly shell?: number };
export type TestHunt = {
  readonly health?: number;
  /** Its turns from turn 1, one each, until its frenzy; then the frenzy's, round and round. */
  readonly turns?: readonly Turn[];
  readonly frenzy?: readonly [Turn, ...Turn[]];
  readonly grows?: number;
  readonly dark?: true;
  readonly second?: FallFoe["second"];
  /** The food the fall opens on. */
  readonly fall?: number;
  /** The kinds of kin by name, and who comes on which turn. */
  readonly kin?: Readonly<Record<string, TestKin>>;
  readonly comes?: Readonly<Record<number, readonly string[]>>;
};

export const HUNTER = enemyId("test_hunter");
export const kinId = (name: string) => enemyId(`test_${name}`);

const action = (id: string, effect: Turn): ActionDef => ({ id: actionId(id), name: id, effect: [...effect], how: "bite" });
const eats = (t: Turn): boolean => t.some((op) => op.op === "mech" && op.ev === "eat");

function hunterOf(h: TestHunt): EnemyDef {
  const turns = (h.turns ?? [[wait]]).map((t, i) => action(`turn_${i + 1}`, t));
  const frenzy = (h.frenzy ?? [[wait]]).map((t, i) => action(`frenzy_${i + 1}`, t));
  const all = [...turns, ...frenzy];
  const dry = all.filter((a) => eats(a.effect) && a.effect.length > 1).map((a) => action(`${a.id}_dry`, a.effect.filter((op) => !eats([op]))));
  const data: FallFoe = {
    role: "hunter", family: "teeth", power: 0, stages: { hunts: 2, frenzies: turns.length + 1, grow: h.grows ?? 1 },
    ...(h.dark === undefined ? {} : { dark: h.dark }), ...(h.second === undefined ? {} : { second: h.second }),
  };
  const [first, ...more] = frenzy;
  return {
    id: HUNTER, name: "Test Hunter", acts: [1], role: "elite", hp: h.health ?? 200,
    pattern: { actions: [first!, ...more, ...turns, ...dry], opener: turns.map((a) => a.id), then: { kind: "cycle", order: [first!.id, ...more.map((a) => a.id)] }, swaps: [] },
    triggers: [], mech: { [FALL]: data as unknown as Json },
  };
}

function kinOf(name: string, k: TestKin): EnemyDef {
  const moves = (k.moves ?? [[wait]]).map((t, i) => action(`move_${i + 1}`, t));
  const [first, ...more] = moves;
  const data: FallFoe = { role: "kin", family: "flashes", power: k.power, ...(k.threads === undefined ? {} : { threads: k.threads }), ...(k.shell === undefined ? {} : { shell: k.shell }) };
  return {
    id: kinId(name), name: `Test ${name}`, acts: [1], role: "regular", hp: k.toughness,
    pattern: { actions: [first!, ...more, action("wait", [wait])], opener: [], then: { kind: "cycle", order: [first!.id, ...more.map((a) => a.id)] }, swaps: [] },
    triggers: [], mech: { [FALL]: data as unknown as Json },
  };
}

/** `base` with this hunt beside its own, and a draw of two cards a turn, so that what a row counts in her hand moves with no tuning of the game's. */
export function withHunt(base: Game, h: TestHunt): Game {
  const foes = [hunterOf(h), ...Object.entries(h.kin ?? {}).map(([name, k]) => kinOf(name, k))];
  const arrivals = Object.fromEntries(Object.entries(h.comes ?? {}).map(([turn, who]) => [turn, who.map((name) => kinId(name) as string)]));
  const own: FallCase = { arrivals, ...(h.fall === undefined ? {} : { fall: h.fall }) };
  const fight: CaseDef = {
    id: caseId(HUNT), name: "Test Hunt", mech: { [FALL]: own as unknown as Json }, act: 1, tier: "elite", street: false,
    place: { plate: "bg/case/test", mirror: false, ways: [] }, opening: null, people: [], enemies: [{ enemy: HUNTER, cast: null, ownStep: null }], waves: [],
    scene: { name: "Test", pattern: null }, beats: [], optional: null, rival: null, onClose: [], followUps: [],
  };
  const draw = { ...fallTuning(base).draw, perTurn: 2 };
  const tuning = { ...base.content.tuning, mech: { [FALL]: { ...fallTuning(base), draw } } };
  return { ...base, content: { ...base.content, tuning, enemies: { ...base.content.enemies, ...indexById(foes) }, cases: { ...base.content.cases, ...indexById([fight]) } } };
}

/** A follower card of a test's own: its body, its keywords and its lines (mechanics/fall/lines.ts). */
export type TestCard = { readonly power: number; readonly toughness: number; readonly keywords?: readonly Keyword[]; readonly rule?: readonly string[] };
export function withCards(base: Game, cards: Readonly<Record<string, TestCard>>): Game {
  const defs = Object.entries(cards).map(([key, c]) => {
    const face = { cost: { generic: 0, pips: {} }, body: { power: c.power, toughness: c.toughness }, keywords: c.keywords ?? [], rule: c.rule ?? [], text: "" };
    return cardDefOf(key, { name: `Test ${key}`, rarity: "common", data: { kind: "follower", colours: [], faces: [face, face], builds: [] } });
  });
  return { ...base, content: { ...base.content, cards: { ...base.content.cards, ...indexById(defs) } } };
}

/** One who stands on the made-up floor: a plain body, or a test card's (`key`: its words come with it). It has no card. */
export type Stand = { readonly power: number; readonly toughness: number } & Partial<Follower>;
export type Stage = {
  /** Her turn it is, 2 where nothing is said: the turns before it are passed with nobody on the floor. */
  readonly turn?: number;
  readonly floor?: readonly Stand[];
  readonly fall?: number;
  /** What the foes carry, by their place from the left: 0 is the hunter. */
  readonly foes?: Readonly<Record<number, Partial<Foe>>>;
  readonly deck?: readonly string[];
  readonly keepsakes?: readonly string[];
  readonly hp?: number;
};

/** The made-up fight at this turn of hers with this floor. The followers' ids are 1, 2, 3, in the order given. */
export function stage(game: Game, o: Stage = {}): GameState {
  let state = fightOf(game, HUNT, o.deck ?? Array.from({ length: 12 }, () => "source_glow"), { ...(o.keepsakes === undefined ? {} : { keepsakes: o.keepsakes }), ...(o.hp === undefined ? {} : { hp: o.hp }) });
  for (let turn = 1; turn < (o.turn ?? 2); turn++) state = endTurn(game, state).state;
  return edit(game, state, (es) => {
    const s = fallOf(es)!;
    if (o.fall !== undefined) s.fall = o.fall;
    for (const b of o.floor ?? [])
      s.followers.push({
        id: s.nextId++, joined: ++s.joins, card: null, key: "pup", tier: 0, growth: 0, damage: 0, pump: { power: 0, toughness: 0 }, isNew: false, tapped: false, quick: false, stood: 1,
        stung: 0, young: null, guests: [], held: [], num: 0, more: 0, clear: false, wake: false, until: null, ...b,
      });
    for (const [i, marks] of Object.entries(o.foes ?? {})) {
      const e = es.enc.enemies[Number(i)]!;
      const now = (s.foes[String(e.uid)] ??= { growth: 0, tapped: false, blocked: false, stung: 0, dazzled: 0 });
      Object.assign(now, marks);
      showMarks(es, s, e.uid);
    }
  });
}

/** What a step told, in order. */
export const toldIn = (events: readonly EventBlock[]): readonly Told[] =>
  flat(events as unknown as LogEntry[]).flatMap((e) => (e.e === "mech" && e.by === FALL ? [{ ...(e.about?.own as unknown as ToldOf), ev: e.ev as Told["ev"], n: e.n }] : []));

/** A foe by its place from the left (0 is the hunter), or null once it is gone. */
export const foeAt = (game: Game, s: GameState, i: number): EnemyState | null => read(game, s).enc.enemies[i] ?? null;
/** Who stands on her floor, by id. */
export const standing = (game: Game, s: GameState): readonly number[] => fallIn(game, s).followers.map((f) => f.id);
export const follower = (game: Game, s: GameState, id: number): Follower | undefined => fallIn(game, s).followers.find((f) => f.id === id);
