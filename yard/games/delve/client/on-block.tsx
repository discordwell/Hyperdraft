// What lies on a block of her row has one place there and one kind of sign (2026-12-24, as asked): the ice, the sand, a foe's
// stone, the marks her tools have left, a drilled hole and the flaw of this turn. A sign is a small block in that thing's own
// ink with its number on it, and several on one block stand joined. The place is the block's left shoulder, as the ore's is
// its right one; with a card or a thing on the block, and always on a phone, it is the left end of the row of marks over it.
// What will lie there once the Work as laid is done stands in the same place with a broken rim, as all does that is not yet.
// The block's own picture shows the same thing without its number (skin/rooms.ts `courseStone`).

import type { CSSProperties } from "react";
import { useSnap } from "../../../packages/shell/src/app/context.tsx";
import { Glyph } from "../../../packages/shell/src/ui/Glyph.tsx";
import type { TipWords } from "../../../packages/shell/src/ui/Tip.tsx";
import { useTip } from "../../../packages/shell/src/ui/Tip.tsx";
import type { OnBlock } from "../mechanics/course/words.ts";
import { levels } from "../mechanics/course/words.ts";
import { STONE_LINE } from "../mechanics/course/foes/said.ts";
import type { BlockLook, GlyphName } from "./shape.tsx";
import { INK, tone } from "./skin.tsx";
import type { Listed } from "./phone/hand.tsx";

export type LiesKind = "ice" | "stone" | "flaw" | "hole" | "marks" | "sand";
/** One thing that lies on a block. `n`: its number, null for one that has none. `now`: absent for one that is yet to come. `then`: what it comes to once the Work is done, where that is another. */
export type Lying = { readonly kind: LiesKind; readonly now?: { readonly n: number | null }; readonly then?: { readonly n: number | null } };

const some = (n: number | undefined): { readonly n: number } | undefined => (n === undefined ? undefined : { n });

type Kind = {
  readonly has: (b: OnBlock) => { readonly n: number | null } | undefined;
  readonly glyph: GlyphName;
  /** The sign's face, what is on it, and the ink of both where it is not there yet. */
  readonly face: string;
  readonly ink: string;
  readonly later: string;
  readonly title: string;
  /** What it does there now, `covered` with a card or a thing on the block; and what it will do. */
  readonly line: (n: number | null, covered: boolean) => string;
  readonly then: (n: number | null) => string;
  readonly plus?: true;
};

/** What a frozen block gives as it thaws (Freeze and Thaw). */
const thaws = (n: number | null): string => (n === null ? "It thaws when the turn ends." : `As it thaws, it gives every foe ${n} Cracks.`);
export const frozenLine = (n: number | null = null): string => `Nothing can be laid here this turn. ${thaws(n)}`;

const KINDS: { readonly [K in LiesKind]: Kind } = {
  ice: {
    has: (b) => (b.rime ? { n: b.thaws ?? null } : undefined),
    glyph: "ice", face: INK.ice, ink: INK.coal, later: INK.ice, title: "Frozen",
    line: (n) => frozenLine(n),
    then: (n) => `This block freezes, so nothing can be laid here next turn. ${thaws(n)}`,
  },
  stone: { has: (b) => (b.stone === true ? { n: null } : undefined), glyph: "boulder", face: INK.basalt, ink: INK.paper, later: INK.stone, title: "A stone", line: () => STONE_LINE, then: () => STONE_LINE },
  // A flaw and no light, as asked, 2026-12-24: a light is a thing of its own in this game.
  flaw: {
    has: (b) => (b.shines === undefined ? undefined : { n: b.shines > 1 ? b.shines : null }),
    glyph: "flaw", face: INK.rime, ink: INK.coal, later: INK.rime, title: "A flaw",
    line: (n) => `${n === null ? "The first hit from this block gives" : `The first ${n} hits from this block give`} as many Cracks as the health taken, and the flaw is gone. Until then another block shows it each turn.`,
    then: () => "This block shows a flaw next turn.",
  },
  hole: {
    has: (b) => some(b.hole),
    glyph: "drilled", face: INK.hit, ink: INK.coal, later: INK.hit, title: "Drilled",
    line: (n) => `Each hit from this block also gives ${n} Cracks, all fight.`,
    then: (n) => `From then on, each hit from this block also gives ${n} Cracks.`,
  },
  marks: {
    has: (b) => some(b.marks),
    glyph: "marked", face: INK.iron, ink: INK.coal, later: INK.iron, title: "Smith's marks", plus: true,
    line: (n) => `A tool laid here gains ${levels(n ?? 0)}, all fight.`,
    then: (n) => `The tool here leaves its mark, so a tool laid here gains ${levels(n ?? 0)}.`,
  },
  sand: {
    has: (b) => some(b.sand),
    glyph: "sand", face: INK.ash, ink: INK.coal, later: INK.ash, title: "Sanded", plus: true,
    line: (n) => `The card laid here this turn gains ${levels(n ?? 0)}. A wide card over two sanded blocks gains once.`,
    then: (n) => `This block is sanded: the card laid here next turn gains ${levels(n ?? 0)}.`,
  },
};
/** In the order they stand on one block: what keeps a card off it first. */
const ORDER = Object.keys(KINDS) as readonly LiesKind[];

/** What lies on the block, with what the Work as laid makes of it (`after`, where there is one to come). */
export function lyingOn(b: OnBlock, after?: OnBlock): readonly Lying[] {
  return ORDER.flatMap((kind): readonly Lying[] => {
    const now = KINDS[kind].has(b), later = after === undefined ? undefined : KINDS[kind].has(after);
    const then = later === undefined || later.n === now?.n ? undefined : later;
    return now === undefined && then === undefined ? [] : [{ kind, ...(now === undefined ? {} : { now }), ...(then === undefined ? {} : { then }) }];
  });
}

const SIZE = { desk: { h: 26, glyph: 18, px: 18, pad: 4, gap: 2, top: 4 }, phone: { h: 18, glyph: 13, px: 13, pad: 2, gap: 1, top: 2 } } as const;
const saysOf = (kind: LiesKind, n: number | null): string => (n === null ? "" : `${KINDS[kind].plus === true ? "+" : ""}${n}`);
/** What stands in each tile of a sign: its glyph once, and a number that changes with the arrow every number to come has. `bare`: the glyphs alone. */
const tilesOf = (x: Lying, bare: boolean): readonly { readonly says: string; readonly glyph: boolean; readonly later: boolean }[] => [
  ...(x.now === undefined ? [] : [{ says: bare ? "" : saysOf(x.kind, x.now.n), glyph: true, later: false }]),
  ...(x.then === undefined || (bare && x.now !== undefined) ? [] : [{ says: bare ? "" : `${x.now === undefined ? "" : "→"}${saysOf(x.kind, x.then.n)}`, glyph: x.now === undefined, later: true }]),
];

/** Several on a phone's block that find no room over it with numbers a finger's page can be read at stand there without them: a tap on the block lists them with theirs. `most`: the widest they may stand at full size. */
export const bareOver = (on: readonly Lying[], most: number): boolean => on.length > 1 && lyingWidth(on, true) > most;

/** How wide the signs of a block stand together. */
export function lyingWidth(on: readonly Lying[], phone: boolean, bare = false): number {
  const s = SIZE[phone ? "phone" : "desk"], rim = phone ? 1 : 2;
  const tiles = on.flatMap((x) => tilesOf(x, bare)).map((t) => 2 * (rim + s.pad) + (t.glyph ? s.glyph : 0) + (t.says === "" ? 0 : (t.glyph ? s.gap : 0) + t.says.length * 0.62 * s.px));
  return tiles.reduce((a, b) => a + b, 0) - Math.max(0, tiles.length - 1) * rim;
}

const wordsOf = (x: Lying, covered: boolean): TipWords => {
  const k = KINDS[x.kind];
  if (x.now === undefined) return { title: "Once the cards activate", line: k.then(x.then!.n) };
  return { title: k.title, line: [k.line(x.now.n, covered), ...(x.then === undefined ? [] : [k.then(x.then.n)])].join(" ") };
};

/** What lies on a block, a row each, for the words of what holds them. A stone's are a foe's sign's (signs.tsx `lies`), which every block lists. */
export const lyingListed = (on: readonly Lying[], covered: boolean): readonly Listed[] =>
  on.filter((x) => x.kind !== "stone").map((x) => {
    const n = (x.now ?? x.then)!.n;
    return { glyph: KINDS[x.kind].glyph, ...(n === null ? {} : { n }), ...wordsOf(x, covered) };
  });

const rim = (kind: "solid" | "dashed", ink: string): string => `var(--rim) ${kind} ${ink}`;

function Sign(props: { readonly x: Lying; readonly first: boolean; readonly covered: boolean; readonly phone: boolean; readonly bare: boolean }) {
  const { x, phone } = props, k = KINDS[x.kind], s = SIZE[phone ? "phone" : "desk"];
  const words = wordsOf(x, props.covered), tip = useTip(words, { focusable: false });
  const tiles = tilesOf(x, props.bare);
  return (
    <span {...(phone ? {} : tip)} data-lies={x.kind} data-lies-n={x.now?.n ?? undefined} data-lies-then={x.then === undefined ? undefined : (x.then.n ?? "")} role="img" aria-label={`${words.title}. ${words.line}`} style={{ display: "inline-flex", ...(props.first ? {} : { marginLeft: "calc(-1 * var(--rim))" }) }}>
      {tiles.map((t, i) => (
        <span key={i} className="display" style={{ display: "inline-flex", flexShrink: 0, alignItems: "center", justifyContent: "center", gap: s.gap, boxSizing: "border-box", height: s.h, padding: `${s.top / 2}px ${s.pad}px 0`, fontSize: s.px, lineHeight: 1, whiteSpace: "nowrap", ...(i === 0 ? {} : { marginLeft: "calc(-1 * var(--rim))" }), ...(t.later ? { background: "var(--plate)", color: k.later, border: rim("dashed", k.later) } : { background: k.face, color: k.ink, border: rim("solid", INK.coal), boxShadow: `inset 0 ${s.top}px 0 ${tone(k.face, 5)}` }) }}>
          {t.glyph && <Glyph name={k.glyph} size={s.glyph} />}
          {t.says !== "" && <span>{t.says}</span>}
        </span>
      ))}
    </span>
  );
}

/** Where they stand on a bare block of a desk, from its cell's top left: over anything a foe has there. What finds no room beside the others stands on top of them. */
const atShoulder = (faceTop: number, room: number): CSSProperties => ({ position: "absolute", left: 0, bottom: `calc(100% - ${faceTop - 4}px)`, maxWidth: room, flexWrap: "wrap-reverse", zIndex: 4 });

/** The signs of what lies on block `at`, joined; `shoulder` where they stand on the block itself, and else in the row of marks over it. On a phone they take no press: the block under them lists them. */
export function OnBlockSigns(props: { readonly at: number; readonly on: readonly Lying[]; readonly covered: boolean; readonly phone: boolean; readonly bare?: boolean; readonly shoulder?: { readonly face: number; readonly room: number } }) {
  const names = useSnap().shell.settings.labels && !props.phone;
  return (
    <span data-on-block={props.at} aria-hidden={props.phone || undefined} style={{ display: "inline-flex", position: "relative", flexShrink: 0, pointerEvents: props.phone ? "none" : "auto", ...(props.shoulder === undefined ? {} : atShoulder(props.shoulder.face, props.shoulder.room)) }}>
      {props.on.map((x, i) => <Sign key={x.kind} x={x} first={i === 0} covered={props.covered} phone={props.phone} bare={props.bare === true} />)}
      {names && <span className="small" data-label-of="on-block" style={{ position: "absolute", left: 0, top: "100%", whiteSpace: "nowrap" }}>{props.on.map((x) => KINDS[x.kind].title).join(", ")}</span>}
    </span>
  );
}

/** What of it the block's own picture shows (skin/rooms.ts); the ice is drawn by itself, and a stone is a thing of its own on the block (foe-things.tsx). */
export const lookOn = (b: OnBlock): Pick<BlockLook, "on"> => {
  const on = { ...(b.sand === undefined ? {} : { sand: true as const }), ...(b.marks === undefined ? {} : { marks: b.marks }), ...(b.hole === undefined ? {} : { hole: true as const }), ...(b.shines === undefined ? {} : { flaw: true as const }) };
  return Object.keys(on).length === 0 ? {} : { on };
};
