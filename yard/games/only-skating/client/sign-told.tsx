// A small sign under RIDE ON is said in words the first time it stands there and never again: on the stage's floor beside
// Scuff, as long as nobody presses anything. What a ride keeps, that she has no Grip and falls for it, that they close in, that her next turn
// begins with less energy. Regression (played by thumb, 2026-12-25): beside the sign it lay over her last card's name and signs.
// What the browser keeps of it (played.ts does as much for how a card is played) is which of them were read. In the
// tutorial Scuff speaks, and names stand under the signs (named.tsx).
// Regression (somebody's first won run, 2026-12-24): Grip was understood at the second boss of the first act.

import { useEffect, useRef, useState } from "react";
import { useStore } from "../../../packages/shell/src/app/context.tsx";
import { Glyph } from "../../../packages/shell/src/ui/Glyph.tsx";
import type { BillPart } from "./bill.ts";
import { fallLine, partLine } from "./bill-words.ts";
import { useLiesOnChalk } from "./chalked.ts";
import { COSTS } from "./skin/palette.ts";
import { letters, u } from "./unit.ts";

const KEY = "yard.only-skating.signs-told";
/** The signs that are told so, the one that costs her most first: one at a time. A fall tells of the energy it takes. */
const TOLD = ["again", "keeps", "falls", "closes", "energy"] as const;
type Told = (typeof TOLD)[number];
const SIGN: Readonly<Record<Told, string>> = { again: "stale", keeps: "ride", falls: "grip", closes: "closing", energy: "energy" };

function read(): readonly string[] {
  try {
    const x: unknown = JSON.parse(localStorage.getItem(KEY) ?? "[]");
    return Array.isArray(x) ? x.filter((s) => typeof s === "string") : [];
  } catch {
    return [];
  }
}
let told: readonly string[] | null = null;
const knows = (w: Told): boolean => (told ??= read()).includes(w);
function reads(all: readonly Told[]): void {
  told = [...new Set([...(told ?? read()), ...all])];
  try {
    localStorage.setItem(KEY, JSON.stringify(told));
  } catch {
    // No storage: it is told again next time.
  }
}
/** The next of them to be told, or null. `noGrip`: it is for want of any Grip that she would fall. */
function toTell(parts: readonly BillPart[], noGrip: boolean, keeps: boolean, again: boolean, known: (w: Told) => boolean = knows): Told | null {
  // What a ride is for, before what it costs. Regression (a stranger's whole run, 2027-01-01): one ride in nineteen fights, since nothing on the page said what it keeps.
  if (again && !known("again")) return "again";
  if (keeps && !known("keeps")) return "keeps";
  const falls = parts.some((p) => p.why === "falls");
  return TOLD.find((w) => w !== "keeps" && w !== "again" && parts.some((p) => p.why === w) && !known(w) && (w === "falls" ? noGrip : w === "closes" || !falls)) ?? null;
}
const lower = (s: string): string => s.charAt(0).toLowerCase() + s.slice(1);
/** What is said of it: one sentence, or two. */
const toldLine = (w: Told, parts: readonly BillPart[], keeps: string, goes: string | null, again: string | null): string => (w === "again" ? again! : w === "keeps" ? `Ride on, and they have their turn, but ${goes === null ? "your line stays." : lower(goes)} It hits for ${keeps} next turn, with your next tricks on top.` : w === "falls" ? fallLine(parts) : partLine(parts.find((p) => p.why === w)!));

/** So long it has stood there before a press says that it was read, in ms. */
const READ_MS = 1500;
const LOOK = { desk: { w: 360, f: 18, sign: 30, pad: "9px 14px 10px 10px", gap: 9 }, phone: { w: 240, f: 12.5, sign: 19, pad: "5px 9px 6px 6px", gap: 6 } } as const;
/** The floor beside Scuff: from where, how wide, and its foot. */
export type Floor = { readonly x: number; readonly w: number; readonly foot: number };

/** `parts`: what a ride costs her now, null while it says nothing. */
export function SignTold(props: { readonly form: "desk" | "phone"; readonly on: Floor; readonly parts: readonly BillPart[] | null; readonly noGrip: boolean; /** What her line comes to next turn if she rides, as it is written; null while that is not on the tail. */ readonly keeps: string | null; /** What a ride takes off it (`End.rides.decays`). */ readonly goes: string | null; /** A card of her hand that she has played already, in words (again.ts). */ readonly again: string | null }) {
  const store = useStore(), { on } = props, z = LOOK[props.form], [, again] = useState(0);
  const parts = props.parts ?? [], now = store.lesson() === null ? toTell(parts, props.noGrip, props.keeps !== null, props.again !== null) : null;
  useEffect(() => {
    if (now === null) return;
    const since = performance.now(), over = new AbortController();
    const press = (): void => {
      if (performance.now() - since < READ_MS) return;
      reads(now === "falls" && parts.some((p) => p.why === "energy") ? ["falls", "energy"] : [now]);
      again((n) => n + 1);
    };
    for (const type of ["pointerdown", "keydown"] as const) window.addEventListener(type, press, { capture: true, passive: true, signal: over.signal });
    return () => over.abort();
    // Which sign it is says all of what is listened for.
  }, [now]);
  const el = useRef<HTMLSpanElement>(null);
  useLiesOnChalk("told", el);
  if (now === null) return null;
  return (
    <span ref={el} data-sign-told={now} role="status" style={{ position: "absolute", left: on.x, top: on.foot, translate: "0 -100%", width: "max-content", maxWidth: `min(${on.w}px, ${u(z.w)})`, boxSizing: "border-box", display: "flex", alignItems: "center", gap: u(z.gap), padding: z.pad.replace(/([\d.]+)px/g, (_, n: string) => u(Number(n))), background: COSTS.sheet, color: COSTS.ink, fontFamily: "var(--font-body)", fontWeight: 600, fontSize: letters(z.f), lineHeight: 1.18, textWrap: "pretty", pointerEvents: "none", zIndex: "calc(var(--z-live) + 3)" }}>
      <span style={{ flex: "none", display: "inline-flex", flexDirection: "column", alignItems: "center", padding: u(3), background: COSTS.ink, color: COSTS.bone, fontFamily: "var(--font-display)", fontSize: u(z.sign * 0.8), lineHeight: 1 }}>
        <Glyph name={SIGN[now]} style={{ width: u(z.sign), height: u(z.sign) }} />
        {now === "falls" && 0}
      </span>
      <span>{toldLine(now, parts, props.keeps ?? "", props.goes, props.again)}</span>
    </span>
  );
}
