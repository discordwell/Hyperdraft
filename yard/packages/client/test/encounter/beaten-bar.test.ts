// Regression (a film of a boss going down, 2026-12-24): as the fight ended the bar of the last man flew up past his chest
// with the chips over his head. It goes out where it stands, so its layer is no part of what slides off the table.

import { expect, it } from "vitest";
import { assets, render, s1 } from "./helpers.ts";

it("keeps the bars of the beaten out of everything that slides off the table as the fight ends", async () => {
  await assets();
  const markup = render(s1().store);
  const open: boolean[] = [];
  let checked = 0;
  for (const [tag] of markup.matchAll(/<div[^>]*>|<\/div>/g)) {
    if (tag === "</div>") open.pop();
    else open.push(tag.includes('class="enc-leaves"'));
    if (!tag.includes('data-bars="beaten"')) continue;
    checked++;
    expect(open).not.toContain(true);
  }
  expect(checked).toBe(1);
});
