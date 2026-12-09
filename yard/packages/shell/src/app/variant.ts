// The variant a run plays, as the page names it (BUILD.md V1; the named tunings, BRIEF 5.11: "let me play both the
// loose and the extra loose ones"): the variant's own title in the page's title, and only for a variant other than the
// game's default; the page's title names the build's commit too, so a screenshot says which build it is.

import type { Variant } from "../game.ts";

/** The page's title: the game's name, a variant other than the default by its title, and the build's commit. */
export function pageTitle(name: string, variant: Variant | null, commit: string | null): string {
  return [name, ...(variant === null || variant.isDefault ? [] : [variant.title]), ...(commit === null || commit === "" ? [] : [commit])].join(" · ");
}

/** The build's commit as vite.config.ts stamps it, "-dirty" when built with changes; null when unknown. */
export const BUILD_COMMIT: string | null = (import.meta.env["VITE_YARD_COMMIT"] as string | null | undefined) ?? null;
