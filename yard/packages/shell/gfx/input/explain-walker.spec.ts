// The reading of a page's explanations (gfx/explain.ts), on a small page that keeps the rules of the kit's grammar and on the
// same page with one of them broken. Every game's own pages are read so by explain.spec.ts and the facts step.

import { expect, test } from "@playwright/test";
import { faultLines, hoverShows, nestedToWiki, rightClickHolds } from "../explain.ts";

/** `flickers`: words shown by the mouse at rest go by themselves. `hides`: the first go as those inside them open. `acts`: a click beside them also does what it lands on. */
type Fault = "flickers" | "hides" | "acts";
const html = (fault: Fault | null) => `<!doctype html><body style="margin:0;font:16px sans-serif">
  <p style="position:absolute;left:40px;top:40px;margin:0">Ring the <span data-term="bell" data-tip="Bell">Bell</span> each turn.</p>
  <script>
    const fault = ${JSON.stringify(fault)}, at = (n) => document.querySelector('[data-explain="' + n + '"]'), show = (html) => document.body.insertAdjacentHTML("beforeend", html);
    const shut = () => document.querySelectorAll("[data-explain], [data-region=wiki]").forEach((e) => e.remove());
    let rev = 0;
    window.__yard = { revision: () => rev, settled: async () => {} };
    const first = (held) => {
      shut();
      show('<div data-explain="1" data-pinned="' + held + '" data-tip-open="Bell" style="position:fixed;left:250px;top:150px;width:300px;height:200px;background:#eee;outline:2px solid #000">' + (held ? "<span data-held-mark>held</span> " : "") + 'Bell. Ring it: gain <span data-in-word data-in-page="t:block">Block</span>.</div>');
      document.querySelector("[data-in-word]").addEventListener("pointerenter", () => setTimeout(() => {
        if (at(2) !== null) return;
        show('<div data-explain="2" data-tip-open="Block" style="position:fixed;left:600px;top:150px;width:200px;height:100px;background:#ddd">Block stops damage.</div>');
        if (fault === "hides") at(1).style.visibility = "hidden";
      }, 50));
    };
    const word = document.querySelector("[data-term]");
    word.addEventListener("pointerenter", () => { if (at(1) === null) { first(false); if (fault === "flickers") setTimeout(shut, 250); } });
    word.addEventListener("pointerleave", () => { if (at(1)?.dataset.pinned === "false") shut(); });
    document.addEventListener("contextmenu", (e) => { if (e.target === word) { e.preventDefault(); first(true); } });
    document.addEventListener("click", (e) => { if (e.target !== word) rev++; });
    document.addEventListener("pointerdown", (e) => {
      if (at(1)?.dataset.pinned !== "true" || e.target.closest("[data-explain]") !== null) return;
      shut();
      if (e.button !== 2 && fault !== "acts") window.addEventListener("click", (c) => c.stopPropagation(), { capture: true, once: true });
    }, true);
    document.addEventListener("click", (e) => {
      if (e.target.closest("[data-explain]") === null) return;
      e.stopPropagation();
      shut();
      show('<div data-region="wiki"><div data-wiki-page="t:block">Block</div></div>');
    }, true);
    document.addEventListener("keydown", (e) => { if (e.key === "Escape") shut(); });
  </script>
</body>`;

test("a page that keeps the rules has nothing said of it, and a broken one is named by its rule", async ({ page }) => {
  await page.setViewportSize({ width: 1000, height: 700 });
  const read = async (fault: Fault | null) => {
    // A page of its own each time: a script set into the last one stands beside that one's.
    await page.goto("about:blank");
    await page.setContent(html(fault));
    return [...(await hoverShows(page, { kinds: ["word"] })), ...(await rightClickHolds(page)), ...(await nestedToWiki(page))];
  };
  expect(faultLines(await read(null))).toEqual([]);
  // Each of the three passed once, in the kit's own checks (2026-12-20, 21): words that went by themselves as soon as they
  // had opened, a level out of sight as the next opened, and a click outside that moved the run on.
  expect(faultLines(await read("flickers")).join()).toMatch(/rule 1: word "Bell": its explanation showed and closed by itself/);
  expect(faultLines(await read("hides")).join()).toMatch(/rule 3: word "Bell": level 1 went out of sight/);
  expect(faultLines(await read("acts")).join()).toMatch(/rule 5: .*did more than close/);
});
