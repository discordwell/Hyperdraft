// The run bar on the desk (the page's builder, 2026-12-22): one row, and what gives way in it while it is wider than the
// window. The phone's bar reckons its own (phone/bar.tsx `phoneBar`), in the same way.
// Regression (the kit's lead, 2026-12-22): at 1024 by 768 the deck's "17/25" was cut by the doors beside it, and the
// settings' button hung off the window's right edge: the row held more than its width, its buttons were squeezed under
// their own counts, and only the trophies gave way.

import type { CSSProperties, ReactNode } from "react";
import type { Observation } from "../../../packages/core/src/index.ts";
import { useSnap, useStore } from "../../../packages/shell/src/app/context.tsx";
import type { BarDress } from "../../../packages/shell/src/game.ts";
import { RunBar } from "../../../packages/shell/src/ui/RunBar.tsx";
import { gameAt } from "./acts.ts";
import type { Dress } from "./dress.tsx";
import { CHAPTER_NARROW, placeOf } from "./dress.tsx";

/**
 * What gives way, in order: the gaps between the items; the bell's one word (its number stays, its hover says it); the
 * trophies' pictures into their one chip; then the video's dress, which changes nothing in a run: the place's name (the
 * map's own title says it), the likes, who is watching, the bell, his face; last a deal's name, whose mark stays.
 * Health, prize money, the deck, every count of the run and every button always stand.
 */
export const FOLDS = ["close", "word", "trophies", "chapter", "liked", "watching", "subscribed", "face", "deal"] as const;
export type Fold = (typeof FOLDS)[number];

/** A thing in the row: its width, and the fold that narrows it (`to`) or takes it out (`to` null). */
export type BarPart = { readonly name: string; readonly w: number; readonly fold?: { readonly by: Fold; readonly to: number | null } };

/** The row's padding at each side, and its gaps, whole and folded. */
const SIDE = 12;
const GAP = 14;
const CLOSE_GAP = 8;

/**
 * How wide the bar's words stand, at most, in design px: its display face at 16 px in capitals, by the widest face of
 * the stack (Arial's; DIN Alternate is narrower), the tracking in it.
 */
const wordsWide = (s: string): number => [...s].reduce((a, c) => a + (c === " " ? 5 : /[\p{L}&]/u.test(c) ? 12 : 9.5), 0);

const GLYPH = 18 + 5;
/** A bar's button is never narrower than a control (the shell's `tapMin`), and pads its content. */
const button = (name: string, content: number): BarPart => ({ name, w: Math.max(44, content + 16) });
const count = (name: string, text: string): BarPart => ({ name, w: GLYPH + wordsWide(text) });

/** What a page's bar holds now. */
export type DeskNeeds = {
  readonly dress: BarDress | null;
  /** The chapter's words, or null for a bar with no middle. */
  readonly chapter: string | null;
  /** Each count drawn, as its text: health, prize money, the cells, the rooms walked past, a forfeit owed, bars ahead. */
  readonly counts: readonly string[];
  readonly deck: string;
  readonly trophies: number;
  readonly map: boolean;
  /** The run's deal by name (a tuning's, which only a build in tuning plays, reckoned the same), or null for a plain run. */
  readonly variant: string | null;
  /** The browser will not keep the save, which the bar says. */
  readonly unsaved: boolean;
};

/** The words of the unsaved line stand in two rows of this width. */
const UNSAVED_W = 190;
/** A deal's mark, and a trophy's picture. */
const DEAL = 24;
const TROPHY = 24;
const TROPHY_GAP = 4;

export function deskParts(need: DeskNeeds): readonly BarPart[] {
  const items = need.dress?.items ?? [];
  return [
    ...(need.dress?.face === undefined ? [] : [{ name: "face", w: 28, fold: { by: "face", to: null } } as const]),
    ...need.counts.map((c, i) => count(`count-${i}`, c)),
    ...(need.variant === null ? [] : [{ name: "variant", w: DEAL + 8 + wordsWide(need.variant), fold: { by: "deal", to: DEAL } } as const]),
    ...(need.chapter === null ? [] : [{ name: "chapter", w: wordsWide(need.chapter), fold: { by: "chapter", to: null } } as const]),
    ...items.map((it): BarPart => {
      const bare = GLYPH + wordsWide(`${it.n}`) + 5;
      if (it.word !== "") return { name: it.glyph, w: bare + wordsWide(it.word), fold: { by: "word", to: bare } };
      return { name: it.glyph, w: bare, fold: { by: it.glyph as Fold, to: null } };
    }),
    ...(need.trophies === 0 ? [] : [{ name: "trophies", w: need.trophies * (TROPHY + TROPHY_GAP) - TROPHY_GAP, fold: { by: "trophies", to: TROPHY } } as const]),
    button("deck", GLYPH + wordsWide(need.deck)),
    ...(need.map ? [button("map", 18)] : []),
    button("rules", 12),
    button("settings", 12),
    ...(need.unsaved ? [{ name: "unsaved", w: UNSAVED_W }] : []),
  ];
}

/** The row's width with these folds made. */
export function rowWide(parts: readonly BarPart[], made: ReadonlySet<Fold>): number {
  const drawn = parts.map((p) => (p.fold !== undefined && made.has(p.fold.by) ? p.fold.to : p.w)).filter((w) => w !== null);
  return 2 * SIDE + drawn.reduce((a, w) => a + w, 0) + (drawn.length - 1) * (made.has("close") ? CLOSE_GAP : GAP);
}

/** The folds a bar `w` wide makes, in `FOLDS`' order, until its row stands inside it. */
export function deskBar(w: number, parts: readonly BarPart[]): ReadonlySet<Fold> {
  const made = new Set<Fold>();
  for (const f of FOLDS) {
    if (rowWide(parts, made) <= w) break;
    made.add(f);
  }
  return made;
}

/**
 * The gap between a bar's items: whole, or closed as far as the row needs where that alone fits it, so it closes as the
 * window does; and closed once something else gives way. Regression (the kit's lead, 2026-12-22): every gap closed by 6
 * px at one width, and what stands at the bar's right jumped by 14 px while a window was resized.
 */
export function gapOf(w: number, parts: readonly BarPart[], made: ReadonlySet<Fold>): number {
  if (!made.has("close")) return GAP;
  if (made.size > 1) return CLOSE_GAP;
  return Math.max(CLOSE_GAP, GAP - (rowWide(parts, new Set()) - w) / (parts.length - 1));
}

/** The dress with what its folds take out of it. */
function folded(dress: BarDress, made: ReadonlySet<Fold>): BarDress {
  const { face, ...rest } = dress;
  const items = dress.items.filter((it) => !made.has(it.glyph as Fold)).map((it) => (made.has("word") ? { ...it, word: "" } : it));
  return { ...rest, items, ...(face === undefined || made.has("face") ? {} : { face }) };
}

/**
 * The bar of a page of the run, on the desk: what the page puts on its left and right, under the video's dress, folded
 * to the row. The page says what it drew (`counts`, `deck`), so the row is reckoned from the same numbers.
 */
export function DeskBar(props: { readonly o: Observation; readonly dress: Dress | null; readonly act: number | undefined; readonly w: number; readonly counts: readonly (string | number | null)[]; readonly deck: string; readonly left: ReactNode; readonly right: ReactNode; readonly style: CSSProperties }) {
  const { o, dress } = props;
  const act = props.act ?? o.run.act;
  const store = useStore();
  const unsaved = useSnap().shell.saveError !== null;
  const tuning = o.run.tuning?.name ?? null;
  const plain = store.game.engine.variants.find((v) => v.name === tuning);
  const bar = dress === null ? null : dress.bar(o);
  const place = placeOf(act, gameAt(o));
  const parts = deskParts({
      dress: bar,
      chapter: dress?.middle === undefined ? null : props.w > CHAPTER_NARROW ? `Act ${act}: ${place}` : place,
      counts: props.counts.filter((c) => c !== null).map(String),
      deck: props.deck,
      trophies: o.run.relics.length,
      map: o.run.map !== undefined,
      variant: store.deal()?.name ?? (plain === undefined || plain.isDefault ? null : plain.title),
      unsaved,
    });
  const made = deskBar(props.w, parts);
  return (
    <RunBar
      style={props.style}
      gap={gapOf(props.w, parts, made)}
      {...(bar === null ? {} : { dress: folded(bar, made), middle: made.has("chapter") ? undefined : dress?.middle?.(o, act) })}
      left={props.left}
      right={props.right}
      variant={tuning}
      dealNamed={!made.has("deal")}
    />
  );
}
