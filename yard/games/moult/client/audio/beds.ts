// Which loops lie under which page, and how the music follows a fight: by a part coming in or going out, each in step
// with the ground under it, never by another piece.
//
// What she wears is what plays. In her shell, one part; from 8 on, another; from 20 on, all three, struck low. Out of
// it, her breath and somebody else's music far off. Under half her health a short bow rubs; nearly dead, there is one
// high note and a nail. A boss has his own part, and once he is under half his health he has less patience. Each act
// has its own instruments for all of it (hanger.ts, hasp.ts, king.ts). Perkin Loy has as many parts as shells, and each
// has less in it than the one before.

import type { BedAt, ObsOf } from "../../../../packages/shell/src/game.ts";
import type { PageKind } from "../../../../packages/shell/src/page.ts";
import { game } from "../../content/index.ts";
import type { Shape } from "../engine.tsx";
import { BEAT, type Drawn } from "./desk.ts";
import { HANGER } from "./hanger.ts";
import { HASP } from "./hasp.ts";
import { KING } from "./king.ts";

const made = { ...HANGER, ...HASP, ...KING };
export type BedName = keyof typeof made;
/** Whose first stroke is to be heard: they begin on the ground's next beat. Every other part joins where the ground stands. */
const ENTER: readonly BedName[] = ["chase", "ratchet", "galliard", "stag", "wallfish", "hornet", "dor", "forty", "nine", "robber", "victualler", "upholsterer", "porter", "tongue", "dowager", "nineteen", "loy", "hauled", "lodged", "dressed", "bolting", "home", "lost"];
export const BEDS: Readonly<Record<BedName, Drawn>> = { ...made, ...Object.fromEntries(ENTER.map((id) => [id, { ...made[id], enters: BEAT }])) };

/** The parts of an act's music, by what brings each in. */
type Parts = {
  /** Always there; now and then over it; a long way off. */
  readonly ground: BedName; readonly sparse: BedName; readonly far: BedName;
  /** What her shell sounds: with anything on, from 8, from 20. */
  readonly worn: readonly [BedName, BedName, BedName];
  readonly soft: BedName; readonly hurt: BedName; readonly dying: BedName;
  readonly hard: BedName; readonly late: BedName;
};
const ACTS: Readonly<Record<1 | 2 | 3, Parts>> = {
  1: { ground: "wood", sparse: "timbers", far: "calls", worn: ["gut", "knuckles", "carapace"], soft: "breath", hurt: "rub", dying: "thin", hard: "chase", late: "late" },
  2: { ground: "house", sparse: "doors", far: "next", worn: ["regal", "panels", "stairs"], soft: "breath2", hurt: "rub2", dying: "thin2", hard: "ratchet", late: "late2" },
  3: { ground: "king", sparse: "strain", far: "court", worn: ["violone", "tabor", "answer"], soft: "breath3", hurt: "rub3", dying: "thin3", hard: "galliard", late: "late3" },
};
const partsOf = (act: number | null): Parts => ACTS[act === 2 || act === 3 ? act : 1];
/** The bosses, by foe id, and the part each has of his own. */
const FIGURES = [["stag", "stag"], ["wallfish", "wallfish"], ["hornet", "hornet"], ["dor", "dor"], ["forty_legs", "forty"], ["number_nine", "nine"], ["robber", "robber"], ["victualler", "victualler"], ["upholsterer", "upholsterer"], ["porter", "porter"], ["kings_tongue", "tongue"], ["dowager", "dowager"], ["king_at_nineteen", "nineteen"], ["loy", "loy"]] as const satisfies readonly (readonly [string, BedName])[];
/** Over Forty-legs' part: a layer from five pairs of legs on, and one more from ten. */
const LEGS = [[5, "forty9"], [10, "forty15"]] as const satisfies readonly (readonly [number, BedName])[];
const whole = (part: BedName, legs: number): readonly BedName[] => (part === "forty" ? [part, ...LEGS.slice(0, legs).map(([, id]) => id)] : [part]);

/** What Loy is in, by what is heard: the King's; a beast's (its own part, and he over it); hers; her cast; nothing, and running; nothing, and sitting there. */
const LOY = [["loy_king", ["hauled"]], ["loy_number_nine", ["nine", "lodged"]], ["loy_robber", ["robber", "lodged"]], ["loy_victualler", ["victualler", "lodged"]], ["loy_stag", ["stag", "lodged"]], ["loy_wallfish", ["wallfish", "lodged"]], ["loy_hornet", ["hornet", "lodged"]], ["loy_dor", ["dor", "lodged"]], ["loy_forty_legs", ["forty", "lodged"]], ["loy_upholsterer", ["upholsterer", "lodged"]], ["loy_porter", ["porter", "lodged"]], ["loy_her", ["dressed"]], ["loy_you", ["dressed"]], ["loy_squire", ["lodged"]], ["loy_dressed", ["dressed"]], ["loy_cast", ["lodged"]], ["loy_open", ["bolting"]], ["loy", []]] as const satisfies readonly (readonly [string, readonly BedName[]])[];

/** Where a fight stands, as the music reads it. */
type Now = {
  /** 0 with nothing on; then by how much she wears. */
  readonly worn: 0 | 1 | 2 | 3;
  /** 0 well, 1 under half her health, 2 nearly dead. */
  readonly hurt: 0 | 1 | 2;
  readonly hard: boolean;
  /** The boss of the fight, or on the road the one at the end of it: its place in FIGURES and one, or 0. */
  readonly boss: number;
  /** He is under half his health. */
  readonly late: boolean;
  /** How many of the LEGS it still stands on. */
  readonly legs: 0 | 1 | 2;
  readonly won: boolean;
  /** Pictures are being told: who has what she broke. */
  readonly told: boolean;
  /** The last fight, by what he is in: its place in LOY and one, or 0. */
  readonly loy: number;
};
// The shell hands on one number (BedAt.part).
const pack = (n: Now): number => n.worn + 4 * (n.hurt + 3 * (n.legs + 3 * (Number(n.hard) + 2 * (Number(n.late) + 2 * (Number(n.won) + 2 * (Number(n.told) + 2 * (n.loy + (LOY.length + 1) * n.boss)))))));
function unpack(p: number): Now {
  const digit = (of: number): number => {
    const d = p % of;
    p = Math.floor(p / of);
    return d;
  };
  return { worn: digit(4) as Now["worn"], hurt: digit(3) as Now["hurt"], legs: digit(3) as Now["legs"], hard: digit(2) === 1, late: digit(2) === 1, won: digit(2) === 1, told: digit(2) === 1, loy: digit(LOY.length + 1), boss: p };
}

const figureOf = (enemy: string): number => FIGURES.findIndex(([id]) => enemy === id || enemy.startsWith(`${id}_`)) + 1;
const roleOf = (enemy: string): string | undefined => (game.content.enemies as Readonly<Record<string, { readonly role: string } | undefined>>)[enemy]?.role;
/** Who waits at the end of the act's road, by the name on the map. */
function ahead(obs: ObsOf<Shape>): number {
  const name = obs.run.map?.stops.at(-1)?.name;
  const fight = name === undefined ? undefined : Object.values(game.content.cases).find((c) => c.name === name);
  return fight === undefined ? 0 : figureOf(fight.enemies[0]?.enemy ?? "");
}

/** The pictures she has gone on from, by their act and names: a run keeps its scenes till its next step, and what lies there then is the act's map, or its last page. */
let gone = "";
const scenesOf = (obs: ObsOf<Shape> | null): string => (obs?.screen.view === "over" ? obs.screen.ending.map((p) => `end ${p.panel}`) : (obs?.run.map?.scenes ?? []).map((s) => `${obs!.run.act} ${s.id}`)).join();
export function toldOut(obs: ObsOf<Shape> | null): void { gone = scenesOf(obs); }

export function at(obs: ObsOf<Shape>): BedAt {
  if (scenesOf(obs) === "") gone = "";
  const s = obs.screen;
  const share = obs.run.hp / Math.max(1, obs.run.maxHp);
  const hurt = share > 0.5 ? 0 : share > 0.22 ? 1 : 2;
  if (s.view !== "encounter") return { act: obs.run.act, boss: false, part: pack({ worn: 0, hurt, legs: 0, hard: false, late: false, won: s.view === "over" && s.result === "won", told: scenesOf(obs) !== "" && scenesOf(obs) !== gone, loy: 0, boss: ahead(obs) }) };
  // Whoever has a part of his own is heard as a boss is, wherever he stands.
  const boss = s.enemies.find((e) => figureOf(e.enemy) > 0), pairs = boss?.traits?.find((t) => t.id === "pairsLeft")?.n ?? 0;
  return {
    act: obs.run.act, boss: boss !== undefined,
    part: pack({
      worn: s.block <= 0 ? 0 : s.block < 8 ? 1 : s.block < 20 ? 2 : 3, hurt, legs: LEGS.filter(([from]) => pairs >= from).length as Now["legs"], won: false, told: false, loy: LOY.findIndex(([id]) => id === boss?.enemy) + 1,
      // A boss with no part of his own yet is heard as a hard fight is.
      hard: s.enemies.some((e) => roleOf(e.enemy) === "elite" || (roleOf(e.enemy) === "boss" && figureOf(e.enemy) === 0)), late: boss !== undefined && boss.hp * 2 <= boss.maxHp, boss: boss === undefined ? ahead(obs) : figureOf(boss.enemy),
    }),
  };
}

const when = (yes: boolean, ...beds: readonly BedName[]): readonly BedName[] => (yes ? beds : []);

export function bed(page: PageKind, { act, part = 0, boss }: BedAt): readonly BedName[] {
  const now = unpack(part);
  if (page === "title" || page === "newRun") return ["wood", "hers"];
  // A run won short of the King ends on the road to him, with Loy behind it. One that is lost ends where it was lost.
  // Its own music comes with the leaf of its last page: while the King climbs out, there is only his ground.
  if (page === "ending" && now.won) return act !== 3 ? ["king", "loy"] : now.told ? ["king"] : ["wood", "home"];
  const p = partsOf(act);
  if (page === "ending") return [p.ground, "lost"];
  if (page === "rest") return [p.ground, "fire"];
  if (page !== "fight") return now.told ? [p.ground, "loy"] : page === "run" ? [p.ground, p.sparse, p.far] : [p.ground, p.sparse];
  const his = LOY[now.loy - 1];
  if (his?.[0] === "loy") return ["sits"];
  // Her own part stays under his, so that she still hears what she wears; but not the drum, which is quicker than he is.
  if (his !== undefined) return [p.ground, ...his[1].flatMap((id) => whole(id, now.legs)), now.hurt === 2 ? p.dying : now.worn === 0 ? p.soft : p.worn[0]];
  const own = boss ? FIGURES[now.boss - 1]?.[1] : undefined;
  const last = now.hurt === 2;
  // Beside a boss her knocking stops: his part has its own steps, and is to be known by them at once. Forty-legs at the end of its
  // health has not less patience but fewer legs, and nothing else may tick where they are missing.
  return [
    p.ground,
    ...(own === undefined ? when(!last, ...when(now.hard, p.hard), ...when(!now.hard && (now.worn === 0 || now.hurt === 0), p.far)) : [...whole(own, now.legs), ...when(now.late && own !== "forty", p.late)]),
    ...when(now.worn === 0, p.soft),
    ...(last ? [p.dying] : [...when(now.worn > 0, p.worn[0]), ...when(now.worn > 1 && own === undefined, p.worn[1]), ...when(now.worn > 2, p.worn[2]), ...when(now.hurt === 1, p.hurt)]),
  ];
}

/** What the act will want, soonest first: drawn while she is on the road, and the next act's ground before its first page. */
export function soon(_: PageKind, { act, part = 0 }: BedAt): readonly BedName[] {
  if (act === null) return [];
  const p = partsOf(act), now = unpack(part), own = FIGURES[now.boss - 1]?.[1];
  if (now.won) return act === 3 ? ["wood", "home"] : [];
  // Before him and with him: what he is in next is not known here, so what is his in any case.
  if (own === "loy") return ["hauled", "bolting", "lodged", "dressed", "sits", p.worn[0], p.soft, p.dying, "home"];
  return [p.ground, p.worn[0], p.worn[1], p.soft, p.far, p.worn[2], p.hurt, p.sparse, p.hard, p.dying, ...(own === undefined ? [] : whole(own, LEGS.length)), p.late, ...(act === 3 ? [] : [partsOf(act + 1).ground])];
}
