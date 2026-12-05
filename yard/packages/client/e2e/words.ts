// The word counter, for the specs `pnpm full` keeps: the page's own (src/shared/hooks/words.ts, `__yard.words()`), the
// one the graphics loop's checks count with.

import type { Page } from "@playwright/test";
import type { WordCount } from "../src/shared/hooks/words.ts";

export type { RunScreenKind, WordCount, WordKind } from "../src/shared/hooks/words.ts";
export { MAX_AT_REST, RUN_TARGETS, atRest, runTarget, runWords } from "../src/shared/hooks/words.ts";

export function countWords(page: Page): Promise<WordCount> {
  return page.evaluate(() => (window as unknown as { __yard: { words(): WordCount } }).__yard.words());
}
