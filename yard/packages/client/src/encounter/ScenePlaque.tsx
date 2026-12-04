// The Scene plaque (SPEC §4.2 `scene`): the Scene's name, and its intent's
// words when it has one (or the do-nothing action it would act with, rule 155),
// then the tell of a wave due next turn (rule 179, encounter v2's A2): its
// words until the redrawn screen draws the door with faces. Its Stalling line
// went with Stalling (encounter v2, 2026-12-04).

import type { EncounterModel } from "./model.ts";
import { at } from "./place.ts";
import { useSnap } from "../shared/app/context.tsx";
import { useFontsIn } from "../shared/ui/fonts.ts";
import { useLayoutEffect, useRef, useState } from "react";

export function ScenePlaque(props: { readonly m: EncounterModel }) {
  const snap = useSnap();
  const { enc, layout } = props.m;
  const intent = snap.intents.has("scene") ? snap.intents.get("scene")! : enc.scene.intent;
  // The plaque is as tall as what it says, up to the layout's room for its name and two lines of intent; past that
  // its words step down a size at a time. Regression (2026-12-03, VERIFY-client-b defect 3): at 1440
  // and 1024 a fixed one-line plaque cut "The runner: 1 Pickpocket arrives and / Advance 1" through the rival's advance.
  const narrow = layout.scene.w < 290;
  const sizes = narrow ? NARROW : WIDE;
  const ref = useRef<HTMLDivElement>(null);
  const fonts = useFontsIn();
  const tell = enc.scene.tell;
  const key = `${enc.scene.name}|${intent?.text ?? ""}|${tell?.text ?? ""}|${layout.scene.w}x${layout.scene.h}|${fonts}`;
  const [fit, setFit] = useState({ key: "", at: 0 });
  const step = fit.key === key ? fit.at : 0;
  useLayoutEffect(() => {
    const el = ref.current;
    if (el === null) return;
    if (fit.key !== key) setFit({ key, at: 0 });
    else if (el.scrollHeight > el.clientHeight + 1 && step < sizes.length - 1) setFit({ key, at: step + 1 });
  });
  const size = sizes[step]!;
  return (
    <div ref={ref} data-region="scene" data-fit={step} className="paper" style={at(layout.scene, { height: "auto", maxHeight: layout.scene.h, padding: "4px 8px", border: "var(--stroke) solid var(--ink)", zIndex: "var(--z-live)", boxShadow: "var(--shadow-hard)", overflow: "hidden" })}>
      <div className="display" style={{ fontSize: size.name, lineHeight: 1.1 }}>
        {enc.scene.name}
      </div>
      {intent === null ? null : intent.nothing === null ? (
        <div style={{ fontSize: size.text, lineHeight: 1.2 }}>{intent.text}</div>
      ) : (
        // Rule 155: an action that would do nothing now.
        <div data-idle="true" style={{ fontSize: `min(var(--fs-xs), ${size.text})` }}>
          {intent.text}
        </div>
      )}
      {tell !== null ? (
        <div data-tell="true" style={{ fontSize: size.text, lineHeight: 1.2 }}>
          {tell.text}
        </div>
      ) : null}
    </div>
  );
}

/** The plaque's sizes, largest first: its name's and its lines'. */
const WIDE = [
  { name: "var(--fs-lg)", text: "var(--fs-md)" },
  { name: "var(--fs-md)", text: "var(--fs-sm)" },
  { name: "var(--fs-md)", text: "var(--fs-xs)" },
  { name: "var(--fs-sm)", text: "11px" },
] as const;
const NARROW = [
  { name: "var(--fs-md)", text: "var(--fs-xs)" },
  { name: "var(--fs-sm)", text: "11px" },
  { name: "var(--fs-sm)", text: "10px" },
] as const;
