// The variant a run plays, as the page names it (BUILD.md V1; the named tunings, BRIEF 5.11: "let me play both the
// loose and the extra loose ones"): one word on the run bar and in the page's title, the variant's own title, and only
// for a variant other than the game's default; the page's title names the build's commit too, so a screenshot says
// which build it is.

import type { Game, RunView, TuningName } from "@yard/core";
import { variantsOf } from "@yard/core";

/** The variant's name, title and default flag as RunView.tuning gives them. */
export type VariantShown = NonNullable<RunView["tuning"]>;

/** The variant `name` of `game` as the run bar shows it, or null for a game with no variants or a name it lacks. */
export function variantShown(game: Game, name: TuningName | null): VariantShown | null {
  const v = variantsOf(game).find((x) => x.name === name);
  return v === undefined ? null : { name: v.name, title: v.title, isDefault: v.isDefault };
}

/** The page's title: the game's name, a variant other than the default by its title, and the build's commit. */
export function pageTitle(name: string, variant: VariantShown | null, commit: string | null): string {
  return [name, ...(variant === null || variant.isDefault ? [] : [variant.title]), ...(commit === null || commit === "" ? [] : [commit])].join(" · ");
}

/**
 * The build's commit, "-dirty" when built with changes; null when unknown. The page itself says it (vite.config.ts
 * `saysItsCommit`): in a script it would make that file new with every build.
 */
export const BUILD_COMMIT: string | null = typeof document === "undefined" ? null : document.querySelector<HTMLMetaElement>("meta[name=build]")?.content || null;
