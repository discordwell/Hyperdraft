// A person's name under their face, the first time a profile meets them, and not again (BUILD-WORDS W9, 2026-12-09):
// on a plate, under a figure standing in the picture, and on a lead card's corner. A face beside every line carries who
// is speaking (VOICE.md rule 1); the name is said once so the face can carry it after. A name is shown only where it is
// a name ("Abe Sorkin", "Old Tuesday"), never a role ("The landlady"), which the picture already says.

import type { CSSProperties, ReactNode } from "react";
import { useEffect, useState } from "react";
import { useSnap, useStore } from "../app/context.tsx";
import { asText } from "../theme/text.ts";

/** Whether a person's name is a name, not what they are ("The desk sergeant", "a footman"). */
export function isProperName(name: string): boolean {
  return !/^(the|a|an)\s/i.test(name.trim());
}

/**
 * Whether `who`'s name shows here: true the first time this profile meets them, for as long as the screen that met them
 * stays up, and false on every later meeting. The profile is read once as the screen opens, so marking the name seen
 * (which this does) does not take it away again while it is read.
 */
export function useNamedOnce(who: string | null): boolean {
  const store = useStore();
  const snap = useSnap();
  const [seen] = useState(() => new Set(snap.profile.named));
  const first = who !== null && !seen.has(who);
  useEffect(() => {
    if (first && who !== null) store.markNamed(who);
  }, [first, who, store]);
  return first;
}

/** The name as it shows: a small paper label in the display face. */
export function NameLabel(props: { readonly who: string; readonly name: string; /** The wiki page of whoever stands over it: in the wiki the label is a part of them. */ readonly page?: string; readonly size?: number; readonly style?: CSSProperties }) {
  return (
    <span
      className="name-under display"
      data-name-under={props.who}
      data-thing={props.page}
      style={{ fontSize: asText(props.size ?? 13), lineHeight: 1.1, letterSpacing: "var(--track-display)", whiteSpace: "nowrap", padding: "1px 6px", background: "var(--paper)", color: "var(--on-paper)", textShadow: "none", boxShadow: "var(--shadow-hard)", pointerEvents: "none", ...props.style }}
    >
      {props.name}
    </span>
  );
}

/** A face with its name under it on the first meeting (`who` a person or bust id, `name` as the story calls them). */
export function NameUnder(props: { readonly who: string; readonly name: string; readonly size?: number; readonly children: ReactNode }) {
  const first = useNamedOnce(isProperName(props.name) ? props.who : null);
  return (
    <span style={{ display: "inline-flex", flexDirection: "column", alignItems: "center", gap: 2 }}>
      {props.children}
      {first && <NameLabel who={props.who} name={props.name} {...(props.size === undefined ? {} : { size: props.size })} />}
    </span>
  );
}
