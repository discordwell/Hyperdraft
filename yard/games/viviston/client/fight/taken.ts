// The wrecks she takes home from a fight, for the pages after it: the very pieces that lay in her hands.

import { shown } from "./hulls.ts";

type Piece = { readonly kind: string; readonly id: string };
let taken: readonly Piece[] = [];
const pictures = new Map<string, string>();
/** On a page, in its pixels; the picture is twice as large. */
export const WIDE = 176, HIGH = 0.7;
const keyOf = (p: Piece): string => `${p.kind}:${p.id}`;

/** A fight is won, and these go home with her, in this order. Their pictures are made while they do. */
export function takes(all: readonly Piece[]): void { taken = all; void (async () => { for (const p of all) await drawn(p); })().catch(() => undefined); }
/** The nth wreck on a page that knows only what ship it was; after a reload, some piece of such a ship. */
export const pieceOf = (kind: string, n: number): Piece => { const own = taken[n - 1]; return own?.kind === kind ? own : taken.find((p) => p.kind === kind) ?? { kind, id: `k${n}` }; };
/** Its picture, if there is one yet. */
export const ready = (p: Piece): string | null => pictures.get(keyOf(p)) ?? null;
export async function drawn(p: Piece): Promise<string> { const url = ready(p) ?? await shown(p.kind, p.id, WIDE * 2, WIDE * HIGH * 2); pictures.set(keyOf(p), url); return url; }
