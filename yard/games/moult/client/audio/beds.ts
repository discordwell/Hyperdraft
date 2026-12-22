// Which loops lie under which page, and how the music follows a fight: by a part coming in or going out, each in step
// with the wood under it, never by another piece.
//
// What she wears is what plays. In her shell, the strings; from 8 on, knuckles; from 20 on, the whole of it struck low.
// Out of it, her breath and somebody else's horns. Under half her health a short bow rubs; nearly dead, there is one
// high note and a nail. A boss has his own part, and once he is under half his health he has less patience.

import type { BedAt, ObsOf } from "../../../../packages/shell/src/game.ts";
import type { PageKind } from "../../../../packages/shell/src/page.ts";
import { game } from "../../content/index.ts";
import type { Shape } from "../engine.tsx";
import type { Drawn } from "./desk.ts";
import { HANGER } from "./hanger.ts";

const made = { ...HANGER };
export type BedName = keyof typeof made;
export const BEDS: Readonly<Record<BedName, Drawn>> = made;

/** The bosses that have a part of their own, by foe id. */
const FIGURES = ["stag", "wallfish", "hornet"] as const satisfies readonly BedName[];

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
  readonly won: boolean;
};
// The shell hands on one number (BedAt.part).
const pack = (n: Now): number => n.worn + 4 * (n.hurt + 3 * (Number(n.hard) + 2 * (Number(n.late) + 2 * (Number(n.won) + 2 * n.boss))));
function unpack(p: number): Now {
  const digit = (of: number): number => {
    const d = p % of;
    p = Math.floor(p / of);
    return d;
  };
  return { worn: digit(4) as Now["worn"], hurt: digit(3) as Now["hurt"], hard: digit(2) === 1, late: digit(2) === 1, won: digit(2) === 1, boss: p };
}

const figureOf = (enemy: string): number => (FIGURES as readonly string[]).indexOf(enemy) + 1;
const roleOf = (enemy: string): string | undefined => (game.content.enemies as Readonly<Record<string, { readonly role: string } | undefined>>)[enemy]?.role;
/** Who waits at the end of the act's road, by the name on the map. */
function ahead(obs: ObsOf<Shape>): number {
  const name = obs.run.map?.stops.at(-1)?.name;
  const fight = name === undefined ? undefined : Object.values(game.content.cases).find((c) => c.name === name);
  return fight === undefined ? 0 : figureOf(fight.enemies[0]?.enemy ?? "");
}

export function at(obs: ObsOf<Shape>): BedAt {
  const s = obs.screen;
  const share = obs.run.hp / Math.max(1, obs.run.maxHp);
  const hurt = share > 0.5 ? 0 : share > 0.22 ? 1 : 2;
  if (s.view !== "encounter") return { act: obs.run.act, boss: false, part: pack({ worn: 0, hurt, hard: false, late: false, won: s.view === "over" && s.result === "won", boss: ahead(obs) }) };
  const boss = s.enemies.find((e) => roleOf(e.enemy) === "boss");
  return {
    act: obs.run.act, boss: boss !== undefined,
    part: pack({
      worn: s.block <= 0 ? 0 : s.block < 8 ? 1 : s.block < 20 ? 2 : 3, hurt, won: false,
      hard: s.enemies.some((e) => roleOf(e.enemy) === "elite"), late: boss !== undefined && boss.hp * 2 <= boss.maxHp, boss: boss === undefined ? ahead(obs) : figureOf(boss.enemy),
    }),
  };
}

const when = (yes: boolean, ...beds: readonly BedName[]): readonly BedName[] => (yes ? beds : []);

export function bed(page: PageKind, { part = 0, boss }: BedAt): readonly BedName[] {
  const now = unpack(part);
  if (page === "title" || page === "newRun" || (page === "ending" && now.won)) return ["wood", "hers"];
  if (page === "run") return ["wood", "timbers", "calls"];
  if (page !== "fight") return ["wood", "timbers"];
  const own = boss ? FIGURES[now.boss - 1] : undefined;
  const last = now.hurt === 2;
  return [
    "wood",
    ...(own === undefined ? when(!last, ...when(now.hard, "chase"), ...when(!now.hard && (now.worn === 0 || now.hurt === 0), "calls")) : [own, ...when(now.late, "late")]),
    ...when(now.worn === 0, "breath"),
    ...(last ? (["thin"] as const) : [...when(now.worn > 0, "gut"), ...when(now.worn > 1, "knuckles"), ...when(now.worn > 2, "carapace"), ...when(now.hurt === 1, "rub")]),
  ];
}

/** What the act will want, soonest first: drawn while she is on the road. */
export function soon(_: PageKind, { act, part = 0 }: BedAt): readonly BedName[] {
  if (act === null) return [];
  const own = FIGURES[unpack(part).boss - 1];
  return ["wood", "gut", "knuckles", "breath", "calls", "carapace", "rub", "timbers", "chase", "thin", ...(own === undefined ? [] : [own]), "late"];
}
