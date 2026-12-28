// Whoever comes for him in a body out of a painting (skin/figures/foes/*.glb, made light by the shell's bin/lighten.ts): the
// people of the Foundation and its task forces, and those of the big SCPs that stand as a man does. Each stands on the trained man of man.ts, posed as ever and unseen, and the
// file's bones go where that one's pieces are (worn.ts). Until his file is here his picture stands there (foe-still.ts).
//
// No loader of files in it, so whoever builds one can ask at no cost what is here by now (foe-files.ts fetches). A kind with
// no file in the build is drawn in code, as it was before.

import type * as THREE from "three";
import type { Figure } from "../../../../../packages/shell/src/cinema/figure/read.ts";
import type { Stance } from "../foe-acts.ts";
import type { Man } from "../man.ts";
import type { Coat } from "./coats.ts";

/** How a file stands on the man of man.ts. */
export type Fits = {
  /** How many of the file's metres are a hundredth of a man's height. */
  readonly unit: number;
  /** How far the file has to be turned to the left to stand as the man does, degrees. */
  readonly front?: number;
  /** How many people are in the file, each a mesh `man1`, `man2` of his own beside the one all of them share (prisoners.ts says which one he is). */
  readonly men?: number;
  /** He has both hands on a long pole: one that cannot reach its place slides along it. */
  readonly slides?: true;
  /** What he holds, by how far along it from the bone `weapon` and how broad it is there, both in his heights: none of these places goes under the floor. */
  readonly ends?: readonly (readonly [along: number, broad: number])[];
  /** How much of the cool light along everybody's edge (worn.ts `skins`) is on it, 1 all of it: in many deep folds it drew a line along each. */
  readonly edge?: number;
  /** What its painted colours are turned to in the fights' own light (coats.ts): the chalk of SCP-096, and the tar and the ash of SCP-106. */
  readonly coat?: Coat;
  /** How it stands in the picture that is there until its body is (foe-still.ts), where no fight begins with it as it was built. */
  readonly shown?: Stance;
};

/** Who has one, by his figure's kind (cast.ts `FIGURES`; names.ts `FIRST_NAMES` for the first few) and his file's name. */
export const FOES = {
  moth: { unit: 0.01848, men: 3 },
  chair: { unit: 0.018 },
  guard: { unit: 0.018, front: 6, slides: true, ends: [[-0.644, 0.02], [0.861, 0.02], [0.739, 0.11]] },
  hands: { unit: 0.017908 },
  third_chair: { unit: 0.018061 },
  captain: { unit: 0.018114 },
  a2_security: { unit: 0.018012 },
  // Ruth, whom nobody fights (ruth.ts): smaller than a man, and she has a face and fingers of her own (body/ruth.ts).
  ruth: { unit: 0.0165, shown: "behind" },
  // The big ones (2026-12-24): each rests as its own builder says (big/), with measures of its own.
  scp_096: { unit: 0.018, shown: "sobs", coat: "chalk" },
  director: { unit: 0.018101, edge: 0.4 },
  a2_scp_106: { unit: 0.018, coat: "tar" },
  a3_gate_one: { unit: 0.018 },
  a3_scp_035: { unit: 0.018, coat: "husk" },
} as const satisfies Readonly<Record<string, Fits>>;
export type FoeId = keyof typeof FOES;
const KINDS: Readonly<Record<string, FoeId>> = { hall_moth: "moth", office_chair: "chair", office_guard: "guard", drain_hands: "hands", a3_ruth: "ruth", a3_enter: "ruth", villain: "a3_gate_one", a3_gate_guard: "a3_scp_035" };
/** The file a kind of figure stands in, or null for one that has none. */
export const foeOf = (kind: string): FoeId | null => KINDS[kind] ?? (Object.hasOwn(FOES, kind) ? (kind as FoeId) : null);

/** What stands in the drawn one's place and goes by his joints: the body out of the file (worn.ts), or his picture (foe-still.ts). */
export type Worn = {
  /** Puts it where the man stands by now; `time` is what hangs on it swings by, `leans` how far he is into a blow. */
  readonly stands: (time: number, leans: number) => void;
  /** How far a blow has him as white as paper, 0 to 1. */
  readonly pales: (much: number) => void;
  /** For a photograph: how far it is gone from the picture, 0 to 1, and how much larger than it came it is by now, 1 as it came. */
  readonly shows?: (gone: number, grown: number) => void;
  /** For a photograph with a lever in its hand: how many teeth it is down. */
  /** How far it is drawn back for its blow, 0 to 1, and thrown forward in it, under 0. */
  winds?(much: number): void;
  readonly drops?: (teeth: number) => void;
  /** For a photograph with a hole in it: how far each door seen through it is open, 0 to 1, the nearest first. */
  readonly opens?: (doors: readonly number[]) => void;
};
export type Wears = (him: Man, figure: Figure, fits: Fits, who: number) => Worn;
/** What a figure that waits for its file is built with, for the stage to know when it can be built anew (the shell's `Cast.stale`, `Cast.comes`). */
export type Waits = { readonly stale: () => boolean; readonly comes?: Promise<unknown> };

type Here = { readonly figure: Figure; readonly wears: Wears };
const here = new Map<FoeId, Here>(), there = new Set<FoeId>();
const told = new Set<() => void>();
let wants: (id: FoeId) => void = () => {};
/** Which of them the build has files of, and who fetches one that somebody stands without. */
export function foesComing(ids: Iterable<FoeId>, want: (id: FoeId) => void): void {
  for (const id of ids) there.add(id);
  wants = want;
}
export const hasFoe = (id: FoeId): boolean => there.has(id);
export const foeNow = (id: FoeId): Here | null => here.get(id) ?? null;
/** His body, once it is here, or finer; null takes it away again (a test). */
export function foeIs(id: FoeId, it: Here | null): void {
  if (it === null) (here.delete(id), there.delete(id));
  else (here.set(id, it), there.add(id));
  for (const tell of [...told]) tell();
}
export function onFoes(tell: () => void): () => void {
  told.add(tell);
  return () => void told.delete(tell);
}

/** How long whoever takes a picture of somebody waits for his body, ms: then it is taken as he stands. */
const PICTURE_WAITS = 20_000;
/** Asks for the body of one who stands without it, and tells what that waits for. */
export function waitsFor(id: FoeId): Waits {
  const was = foeNow(id), stale = (): boolean => foeNow(id) !== was;
  if (was !== null) return { stale };
  wants(id);
  return {
    stale,
    comes: new Promise((done) => {
      const stop = onFoes(() => { if (foeNow(id) !== null) end(); }), late = setTimeout(() => end(), PICTURE_WAITS);
      const end = (): void => { stop(); clearTimeout(late); done(null); };
    }),
  };
}

/** Pieces of the drawn one that are seen beside his body, for no file has them: the pages that fly from the Researcher, and the cards in the Red Right Hand's net, which hang on bones of its (`bone`). */
const OWN = "seenBesideTheBody";
export const seenBeside = <T extends THREE.Object3D>(piece: T, bone: string | null = null): T => { piece.userData[OWN] = { bone }; return piece; };
/** The bone such a piece hangs on, or null. */
export const ridesOn = (piece: THREE.Object3D): string | null => (piece.userData[OWN] as { readonly bone: string | null } | undefined)?.bone ?? null;
/** Has nothing of the drawn one seen but those. */
export function unseen(from: THREE.Object3D): void {
  if (from.userData[OWN] !== undefined) return;
  if ((from as THREE.Mesh).isMesh === true) from.visible = false;
  for (const child of from.children) unseen(child);
}
