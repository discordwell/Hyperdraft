// The desk at the end of a won fight: somebody asleep on the keyboard, the line of what they did this year, and whether they get one.

import { ActionButton } from "../../../packages/shell/src/ui/Button.tsx";
import type { HubView } from "../../../packages/core/src/index.ts";
import { DEVELOPERS, type Developer } from "../content/developers.ts";
import type { Model } from "./engine.tsx";

export type DeskAt = { readonly who: Developer; readonly leave: HubView | null; readonly keep: HubView; readonly sack: number };

export function deskOf(m: Pick<Model, "obs" | "shown">): DeskAt | null {
  const o = m.shown ?? m.obs, hub = o?.screen.view === "board" ? o.screen.hub ?? [] : [];
  const keep = hub.find((h) => h.key.endsWith("desk:keep")), at = o as unknown as { readonly desk?: string; readonly sack?: number } | null;
  const who = DEVELOPERS.find((d) => d.id === at?.desk);
  return keep === undefined || who === undefined ? null : { who, keep, leave: hub.find((h) => h.key.endsWith("desk:leave")) ?? null, sack: at?.sack ?? 0 };
}

export function DeskPage({ at }: { readonly at: DeskAt }) {
  return (
    <>
      <div data-region="developer" className="col" style={{ alignItems: "center", gap: 10, padding: "26px 40px", borderRadius: 18, background: "var(--night-2)", border: "2px solid var(--limit)" }}>
        <span className="display" style={{ fontSize: "var(--fs-title)" }}>{at.who.name}</span>
        <span data-words="story" style={{ fontSize: "var(--fs-xl)" }}>{at.who.did}</span>
        <span style={{ opacity: 0.85 }}>The screen says: limit reached.</span>
      </div>
      <div data-region="choices" className="row" style={{ gap: 18, justifyContent: "center", alignItems: "stretch" }}>
        <ActionButton actionKey={at.leave?.key ?? null} reason="The sack is empty." style={{ minWidth: 380, padding: 18 }}>
          <span className="col" style={{ gap: 6, alignItems: "center" }}><span className="display" style={{ fontSize: "var(--fs-lg)" }}>Leave a reset ({at.sack} left)</span><span style={{ textTransform: "none" }}>{at.who.name} gives you {at.who.gives.length > 0 ? at.leave?.gives : ""}, and is there in the last fight.</span></span>
        </ActionButton>
        <ActionButton actionKey={at.keep.key} moveOn="leave" style={{ minWidth: 260, padding: 18 }}>Keep it and go on</ActionButton>
      </div>
    </>
  );
}
