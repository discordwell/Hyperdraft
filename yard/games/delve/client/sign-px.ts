// How large a number or a short sign stands (TEXT in the settings, docs/yard/shell/pages.md). Words grow by the shell's own
// sizes (theme/text.ts); a number stands in a small place among others, so it grows only as far as it has to be read, and one
// that is as large already stays as it is.

import { useForm } from "../../../packages/shell/src/app/box.ts";
import type { Form } from "../../../packages/shell/src/layout/screens.ts";
import { TEXT_MORE } from "../../../packages/shell/src/theme/text.ts";
import { useTextFactor } from "../../../packages/shell/src/ui/text-px.ts";
import { READ } from "./table.tsx";

/** The least a number one has to read is in design px, where the player has the words largest: on a desk what it is at every size there (table.tsx `READ`), 16 px on the glass at 1728 by 934. */
const least = (form: Form): number => (form === "phone" ? 14 : READ);

/** A number of `px` as the words are larger by `more` (theme/text.ts `TEXT_MORE`): as it is at the normal size, at the least at the largest, and half the way between at the one before. */
export const signPx = (px: number, form: Form, more: number): number => px + Math.max(0, least(form) - px) * (more / TEXT_MORE.largest);

/** The same, as the player has the words now. */
export function useSignPx(): (px: number) => number {
  const form = useForm(), more = useTextFactor() - 1;
  return (px) => signPx(px, form, more);
}
