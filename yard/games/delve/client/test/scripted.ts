// The scripted frames (../facts.tsx `script`) for a page test, made once in a run of the tests (packages/tmp/src/once.ts). facts.test.tsx
// makes its own: it holds the script itself, and that each save read back from JSON shows the same page.

import { script as make } from "../facts.tsx";
import { once } from "../../../../packages/tmp/src/once.ts";

export const script = (variant: string | null): ReturnType<typeof make> => once(`frames-${variant ?? "default"}`, () => make(variant));
