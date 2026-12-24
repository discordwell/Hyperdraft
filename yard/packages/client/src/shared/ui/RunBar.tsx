// What the bar that lay over every page left behind: the days of an act, the swell of what takes a landing, the mark of a run
// played by another variant, and the health filling between two acts. What the bar said, his own things say (His.tsx).

import { useEffect, useLayoutEffect, useRef, useState } from "react";
import type { Landing } from "../app/air.ts";
import { leaves, onLanding } from "../app/air.ts";
import { useSnap, useStore } from "../app/context.tsx";
import { paced } from "../app/pace.ts";
import { variantsOf } from "@yard/core";
import { PHONE, useForm } from "../layout/phone.ts";
import { Sym } from "./Sym.tsx";
import { useTip } from "./Tip.tsx";

export const DAYS_PER_ACT = 12;

/** What takes a landing on the bar swells with each. */
export function useSwell(at: Landing | undefined): { readonly ref: (el: HTMLElement | null) => void } {
  const el = useRef<HTMLElement | null>(null);
  useEffect(
    () =>
      at === undefined
        ? undefined
        : onLanding((to) => {
            if (to === at && paced(1) > 0) el.current?.animate([{ scale: "1.2" }, { scale: "1" }], { duration: paced(180), easing: "ease-out" });
          }),
    [at],
  );
  return { ref: (x) => void (el.current = x) };
}

/**
 * The variant the run plays, when it is not the game's default (BUILD.md V1; owner 2026-12-06, BRIEF 5.11: "let me play
 * both the loose and the extra loose ones"): its title under his leaf. The tooltip names the build's commit. A witness's telling is no variant: it
 * is their photograph on the leaf (`TellerPhoto`).
 */
export function VariantMark(props: { readonly fight?: boolean }) {
  const store = useStore();
  const snap = useSnap();
  const v = (snap.shown ?? snap.obs)?.run.tuning ?? null;
  const about = v === null ? undefined : variantsOf(store.pageGame).find((x) => x.name === v.name)?.about;
  const tip = useTip({ page: null, title: v?.title ?? "", line: `${about ?? ""}` });
  const phone = useForm() === "phone";
  if (v === null || v.isDefault || v.deal !== undefined) return null;
  return (
    <span {...tip} className="spot" data-variant={v.name} role="img" aria-label={v.title} style={{ display: "inline-flex", alignItems: "center", gap: 4, whiteSpace: "nowrap", ...(phone ? { minHeight: PHONE.tap } : {}) }}>
      {props.fight === true ? <Sym name="plus" size={16} /> : v.title.toUpperCase()}
    </span>
  );
}

/** A heal shown on the bar (rule 186's heal between acts): HP from `from` to `to` of `max`, filling over `ms`. */
export type BarHeal = { readonly from: number; readonly to: number; readonly max: number; readonly ms: number };

/**
 * The HP bar filling (rule 186; story v3 7: "the heal between acts, shown as the HP bar filling with no words"): the
 * heart, a bar from what was left to what the heal gives, and the number counting up with it. `large`: over a picture.
 */
export function HealBar(props: { readonly heal: BarHeal; readonly large?: boolean }) {
  const large = props.large === true;
  const store = useStore();
  const h = props.heal;
  const [hp, setHp] = useState(h.ms === 0 ? h.to : h.from);
  // Before the page is drawn, or the slip in the corner has the whole of it for a frame.
  useLayoutEffect(() => {
    if (h.ms === 0) {
      setHp(h.to);
      return;
    }
    const clock = store.clock;
    const t0 = clock.now();
    const lands = leaves("heart", h.to - h.from);
    let live = true, at = h.from;
    clock.loop(() => {
      if (!live) return false;
      const f = Math.min(1, (clock.now() - t0) / h.ms);
      const now = Math.round(h.from + (h.to - h.from) * f);
      lands(now - at);
      setHp((at = now));
      return f < 1;
    });
    return () => {
      live = false;
      lands();
    };
  }, [store, h.from, h.to, h.ms]);
  const share = (n: number) => `${(100 * Math.max(0, Math.min(n, h.max))) / Math.max(1, h.max)}%`;
  return (
    // The track gives up width before anything on the bar wraps. Regression (Her Mark 4a's look, finding 8): at 1024 with
    // five relics its fixed 220 px wrapped the act's name ("ACT 2 BLACK / WATER") and the days (10 + 2).
    <span data-heal-bar="true" data-hp={hp} data-hp-to={h.to} role="img" aria-label={`HP ${hp} of ${h.max}`} className={large ? "heal-large display" : undefined} style={{ display: "inline-flex", alignItems: "center", gap: large ? 14 : 8, flex: "0 1 auto", minWidth: 0, whiteSpace: "nowrap" }}>
      <Sym name="heart" size={large ? 34 : 18} />
      <span style={{ position: "relative", flex: large ? "0 1 460px" : "0 1 220px", minWidth: 48, height: large ? 26 : 14, border: "var(--stroke-hair) solid var(--paper)", background: "var(--ink)" }}>
        <span data-heal-from="true" style={{ position: "absolute", left: 0, top: 0, bottom: 0, width: share(h.from), background: "var(--paper)", opacity: 0.55 }} />
        <span data-heal-fill="true" style={{ position: "absolute", left: 0, top: 0, bottom: 0, width: share(hp), background: "var(--spot)" }} />
      </span>
      <span className="num">
        {hp}/{h.max}
      </span>
    </span>
  );
}
