// The page a run is planned on, in the frame: a page of its own beside the game's (packages/wiki/src/plan/).

import { usePlanText } from "./plan-text.ts";

/**
 * The plan lies on the wiki's own ground, so it is read in the wiki's own letters: each of its colours
 * (packages/wiki/src/plan/look.ts) with the wiki's for the same. A game that dresses it for the wiki by itself has the last
 * word: `:root.pl-in` in its plan's `css`. Regression (2026-12-24, one game's lead): it took the ground alone, and a plan
 * with pale letters had them on pale paper.
 */
const PLAN_INKS = { paper: "leaf", panel: "raise", ink: "ink", soft: "ink-2", line: "line", hard: "bad", bar: "hot" } as const;
/** `ink`: what the wiki's own `--w-<name>` is where the plan stands. */
export const planSheet = (ink: (name: string) => string): string => `:root { ${Object.entries(PLAN_INKS).map(([of, by]) => `--pl-${of}: ${ink(by)};`).join(" ")} }`;

export function Plan() {
  const grow = usePlanText();
  return (
    <div className="wk-planned">
      <iframe
        data-wiki-page="plan"
        title="Plan a run"
        src="plan.html?in"
        onLoad={(e) => {
          const at = getComputedStyle(e.currentTarget), doc = e.currentTarget.contentDocument, sheet = doc?.createElement("style");
          if (sheet === undefined) return;
          sheet.textContent = planSheet((name) => at.getPropertyValue(`--w-${name}`));
          doc!.head.append(sheet);
          grow(e.currentTarget);
        }}
      />
    </div>
  );
}
