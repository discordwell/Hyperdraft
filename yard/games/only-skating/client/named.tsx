// A sign's name under it: what each foe will do besides his hit, over his head, and what RIDE ON's price is made of. They
// stand while Names is on (Settings), and in the lesson, where every sign is met for the first time.
// Regression (somebody new to it, 2026-12-24): in the lesson the minus and the coins over a soldier, and the 2 beside the
// little man under RIDE ON, were guessed at; Names was off, and wrote neither when it was on.

import type { CSSProperties, ReactNode } from "react";
import { useSnap, useStore } from "../../../packages/shell/src/app/context.tsx";
import { letters, u } from "./unit.ts";

export function useNamed(): boolean {
  const labels = useSnap().shell.settings.labels;
  return useStore().lesson() !== null || labels;
}

/** Dark round a name, which has no ground of its own. */
const EDGED = "0 0 3px var(--ink), 0 0 3px var(--ink), 0 1px 2px var(--ink)";
const NAME: CSSProperties = { fontFamily: "var(--font-body)", fontWeight: 600, letterSpacing: 0, lineHeight: 1, color: "var(--game-bone)", textShadow: EDGED, textAlign: "center", pointerEvents: "none" };

/** A sign with its name under it, `px` high its letters; the sign alone where `name` is null. The name takes no room: a row of signs stands as it does without. */
export function Named(props: { readonly name: string | null; readonly px: number; readonly children: ReactNode }) {
  if (props.name === null) return props.children;
  return (
    <span style={{ position: "relative", display: "inline-flex", flex: "none" }}>
      {props.children}
      <span aria-hidden="true" data-name-of-sign="" style={{ ...NAME, position: "absolute", top: "100%", left: "50%", translate: "-50% 0", marginTop: u(3), width: "max-content", maxWidth: `calc(100% + ${u(8)})`, fontSize: letters(props.px), textWrap: "balance" }}>{props.name}</span>
    </span>
  );
}
/** The same in a row whose signs make room for it. */
export const NamedIn = (props: { readonly name: string | null; readonly px: number; readonly children: ReactNode }) =>
  props.name === null ? props.children : (
    <span style={{ display: "inline-flex", flexDirection: "column", alignItems: "center" }}>
      {props.children}
      <span aria-hidden="true" data-name-of-sign="" style={{ ...NAME, fontSize: letters(props.px), whiteSpace: "nowrap" }}>{props.name}</span>
    </span>
  );
