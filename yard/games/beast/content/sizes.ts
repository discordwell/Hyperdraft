// How big a thing is where it is not at home (2026-12-25; docs/yard/BRIEF.md 5.161). Each kind is written at one size, that of
// the act it was made for or of the Hard room it stands in. Two sorts of rooms hold one at another size: a small number of
// Act 1 met in the Offices or the Yard, and a famous one that got out of its Hard room, which the owner asked for as an
// ordinary foe ("scale for difficulty appropriate"). Its rule stays what it is, and so does its page in the wiki.
//
// Nerve, push and blow follow the ordinary things of the act: about half again Act 1's in the Offices and twice in the Yard,
// where Hard has up to four fifths more nerve still (content/hard.ts `HARD_NERVE`).

import type { ActNo, EnemySlot } from "../../../packages/core/src/index.ts";
import type { CaseData, RoomSize } from "../mechanics/types.ts";

/** By a kind's id, its size in the ordinary rooms of each act where that is not its own. */
const SIZES: Readonly<Record<string, Partial<Readonly<Record<ActNo, RoomSize>>>>> = {
  // 2026-12-25, the owner: "Peanut it's fine to have him stay the same stats and damage-wise. You will have bettter tools and maybe
  // dealing with him first is fine!"
  beast_scp_173: { 2: { asIs: true }, 3: { asIs: true } },
  // The others who got out.
  beast_scp_096: { 1: { nerve: 24, push: 8 }, 2: { nerve: 30, hard: 36, push: 7 }, 3: { nerve: 36, hard: 84, push: 14 } },
  beast_scp_1048: { 1: { nerve: 18, push: 6 }, 2: { nerve: 26, hard: 32, push: 9, blow: 1 }, 3: { nerve: 34, hard: 78, push: 12, blow: 3 } },
  beast_a2_scp_914: { 2: { nerve: 32, hard: 38, push: 8 }, 3: { nerve: 50, hard: 96, push: 14, blow: 2 } },
  beast_a2_scp_049: { 2: { nerve: 36, hard: 44, push: 11, blow: -3 }, 3: { nerve: 48, hard: 104, push: 15 } },
  beast_a2_scp_106: { 2: { nerve: 34, hard: 40, push: 7, blow: -5 }, 3: { nerve: 48, hard: 102, push: 14, blow: -2 } },
  beast_a3_scp_079: { 3: { nerve: 60, hard: 106, push: 13 } },
  beast_a3_scp_035: { 3: { nerve: 42, hard: 70, push: 12 } },
  beast_a3_scp_682: { 3: { nerve: 54, hard: 90, push: 14 } },
  // Act 1's small numbers, and who comes with them.
  beast_hut: { 2: { nerve: 12, push: 4, blow: 2 }, 3: { nerve: 16, hard: 28, push: 5, blow: 4 } },
  beast_gorilla: { 2: { nerve: 20, push: 6, blow: 2 }, 3: { nerve: 26, hard: 46, push: 8, blow: 4 } },
  beast_lizard: { 2: { nerve: 14, push: 3, blow: 2 }, 3: { nerve: 18, hard: 30, push: 4, blow: 4 } },
  beast_scout: { 2: { nerve: 12, push: 3, blow: 2 } },
  beast_shoes: { 2: { nerve: 13, push: 4, blow: 2 } },
  beast_bear: { 2: { nerve: 11, push: 4, blow: 1 }, 3: { nerve: 14, hard: 22, push: 5, blow: 3 } },
  beast_squonk: { 3: { nerve: 18, hard: 31, push: 8, blow: 4 } },
  beast_guard: { 3: { nerve: 24, hard: 42, push: 9, blow: 4 } },
  beast_a2_hider: { 3: { nerve: 25, hard: 43, push: 9, blow: 3 } },
  beast_a2_balloons: { 3: { nerve: 13, hard: 20, push: 3, blow: 2 } },
  beast_a2_patient: { 3: { nerve: 26, hard: 45, blow: 3 } },
  beast_a2_copy: { 3: { nerve: 22, hard: 38, blow: 3 } },
};

/** A room as far as its sizes go: its kind on the plan, whether it is one hand long, and who in it has a size for this room alone, by key. */
type Room = { readonly kind: string; readonly oneHand?: unknown; readonly sizes?: Readonly<Record<string, RoomSize>> };

/** How big a thing is in a room of an act; null where it is its kind's size. Who a Hard room is about is that everywhere but in its own room. */
export function sizeOf(act: ActNo, p: Room, key: string, enemy: string): RoomSize | null {
  return p.sizes?.[key] ?? (p.kind === "hard" ? null : (SIZES[enemy]?.[act] ?? null));
}

/** What its slot says of it, for the nerve core gives it as it comes in. */
export const slotSize = (size: RoomSize | null): Pick<EnemySlot, "hp" | "hardHp"> => (size?.nerve === undefined ? {} : { hp: size.nerve, ...(size.hard === undefined ? {} : { hardHp: size.hard }) });

/** The sizes of a room, for its case's data: `who`, everybody who may come into it, by key and by id. */
export function sizesOf(act: ActNo, p: Room, who: readonly (readonly [key: string, enemy: string])[]): Pick<CaseData, "sizes"> {
  const own = who.flatMap(([key, enemy]) => {
    const size = sizeOf(act, p, key, enemy);
    return size === null ? [] : [[enemy, size] as const];
  });
  return own.length === 0 ? {} : { sizes: Object.fromEntries(own) };
}

/** Every act a kind is met in at a size of its own, for its page (wiki/parts.ts). */
export const sizesBy = (enemy: string): readonly (readonly [ActNo, RoomSize])[] => ([1, 2, 3] as const).flatMap((act) => (SIZES[enemy]?.[act] === undefined ? [] : [[act, SIZES[enemy]![act]!] as const]));
