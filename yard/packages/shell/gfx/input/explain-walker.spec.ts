// The explanation walker's own reading (gfx/explain.ts `rightClickHolds`), on a hand-made page that keeps the rules: a
// right click on a word holds its explanation, a press inside the held explanation is the chain's (a click there opens
// the wiki, rule 4), and a press anywhere else closes the chain and is swallowed (rule 5). The held explanation is drawn
// over the place where nothing is that the walk finds before anything is open. Regression (harness-words, 2026-12-20):
// the walk clicked that place with the explanation open, so it clicked inside it, opened the wiki, and called a page
// that keeps the rules one whose click outside left the chain open and did more than close it (bench-wiki's intro and
// reward, by the mouse and by a finger).

import { expect, test } from "@playwright/test";
import { emptyPoint, faultLines, hoverShows, pointOf, rightClickHolds, spotsOf } from "../explain.ts";
import { clearPoint } from "../explain-finger.ts";
import { type MarksRead, collectMarks } from "../marks.ts";

test.use({ viewport: { width: 1000, height: 700 } });

/** The page; `swallow` false: the press that closes the chain also reaches what it lands on (a page that breaks rule 5). */
const pageWith = (swallow: boolean) => `<!doctype html><head><meta name="viewport" content="width=device-width, initial-scale=1"></head><body style="margin:0;font:16px sans-serif">
  <p style="position:absolute;left:40px;top:40px;margin:0">Play to gain <span data-term="block" data-tip="Block">Block</span> each turn.</p>
  <script>
    let rev = 0;
    window.__yard = { revision: () => rev, settled: async () => {} };
    const chainOpen = () => document.querySelector("[data-explain]") !== null;
    // A click that reaches the page acts: the run moves on.
    document.addEventListener("click", () => rev++);
    document.addEventListener("contextmenu", (e) => {
      const word = e.target.closest("[data-term]");
      if (word === null) return;
      e.preventDefault();
      document.querySelector("[data-explain]")?.remove();
      // Drawn over the middle of the page, where the walk finds nothing before it opens.
      document.body.insertAdjacentHTML("beforeend", '<div data-explain="1" data-pinned="true" data-tip-open="Block" style="position:fixed;left:250px;top:150px;width:300px;height:200px;background:#eee;outline:2px solid #000"><span data-held-mark>held</span> Block stops damage.</div>');
    });
    document.addEventListener("pointerdown", (e) => {
      if (!chainOpen()) return;
      if (e.target.closest("[data-explain]") !== null) return;
      document.querySelector("[data-explain]").remove();
      if (e.button === 2 || !${swallow}) return;
      e.preventDefault();
      e.stopPropagation();
      window.addEventListener("click", (c) => c.stopPropagation(), { capture: true, once: true });
    }, true);
    document.addEventListener("click", (e) => {
      const box = e.target.closest("[data-explain]");
      if (box === null) return;
      e.stopPropagation();
      box.remove();
      document.body.insertAdjacentHTML("beforeend", '<div data-region="wiki"><div data-wiki-page="t:block">Block</div></div>');
    }, true);
    document.addEventListener("keydown", (e) => {
      if (e.key !== "Escape") return;
      document.querySelector("[data-explain]")?.remove();
      document.querySelector("[data-region=wiki]")?.remove();
    });
  </script>
</body>`;

test("a click outside a held explanation drawn over the place found before it opened closes it and does nothing else", async ({ page }) => {
  await page.setContent(pageWith(true));
  const before = await emptyPoint(page);
  // The page as built: the place the walk rests on before anything opens is under the explanation once it is held.
  expect(before !== null && before.x >= 250 && before.x <= 550 && before.y >= 150 && before.y <= 350).toBe(true);
  expect(faultLines(await rightClickHolds(page))).toEqual([]);
  expect(await page.evaluate(() => (window as unknown as { __yard: { revision(): number } }).__yard.revision())).toBe(0);
});

test("a click outside that also acts is still a fault", async ({ page }) => {
  await page.setContent(pageWith(false));
  expect(faultLines(await rightClickHolds(page)).some((l) => /did more than close/.test(l))).toBe(true);
});

// A finger's tap where nothing is (explain-finger.ts `clearPoint`): Chromium moves a touch to what responds near it, so
// the place is held clear of every explanation, anchor and control by a margin each way. Regression (harness-words,
// 2026-12-20): on bench-aim's reward at the touch desk the tap fell 5 px past the held explanation's edge, Chromium put it
// in the explanation, and the walk read a tap outside that left the chain open.
test("a finger's place where nothing is stands clear of a held explanation by its margin", async ({ page }) => {
  // And clear of a word smaller than the margin, standing where the first place tried would hold it between its corners.
  await page.setContent(`<!doctype html><body style="margin:0"><div data-explain="1" style="position:fixed;left:250px;top:150px;width:300px;height:400px;background:#eee"><button>Wiki</button></div><span data-term="block" style="position:fixed;display:block;left:40px;top:215px;width:30px;height:10px;background:#9c9"></span></body>`);
  const at = await clearPoint(page, 24);
  expect(at).not.toBeNull();
  const off = Math.max(250 - at!.x, at!.x - 550, 150 - at!.y, at!.y - 550);
  expect(off).toBeGreaterThanOrEqual(24);
  expect(Math.max(40 - at!.x, at!.x - 70, 215 - at!.y, at!.y - 225)).toBeGreaterThanOrEqual(24);
  expect(await emptyPoint(page)).not.toBeNull();
});

// A card's own place (explain.ts `pointOf`): where the card is, and no anchor in it that explains itself, by a margin.
// Regression (harness-words, 2026-12-21): on bench-aim's shop at the touch desk the window's centre stood 8 px from the
// card's kind word, Chromium moved a finger's hold into it, and the hold held the kind's explanation, not the card's.
test("a card offered is pressed on its own place, clear of the kind glyph in its window", async ({ page }) => {
  await page.setContent(`<!doctype html><body style="margin:0">
    <div data-card="Strike" data-pick="" data-thing="c:strike" style="position:absolute;left:100px;top:100px;width:150px;height:210px;background:#ddd">
      <div style="height:20px">Strike</div>
      <div class="card-window" style="position:relative;height:100px;background:#bbb">
        <span data-tip="attack" style="position:absolute;left:45px;top:20px;width:60px;height:60px;background:#933"></span>
      </div>
      <div>Deal 6 <span data-term="hit" data-tip="Hit">hit</span>.</div>
    </div>
  </body>`);
  const at = await pointOf(page, { kind: "pick", i: 0, name: "Strike", page: "c:strike", alone: false });
  expect(at).not.toBeNull();
  const badge = { left: 145, top: 140, right: 205, bottom: 200 };
  expect(Math.max(badge.left - at!.x, at!.x - badge.right, badge.top - at!.y, at!.y - badge.bottom)).toBeGreaterThanOrEqual(16);
  expect(await page.evaluate((p) => document.elementFromPoint(p.x, p.y)?.closest("[data-pick]") !== null && document.elementFromPoint(p.x, p.y)?.closest("[data-tip], [data-term]") === null, at!)).toBe(true);
});

// The census (marks.ts `collectMarks`): a glyph in a named picture is the picture's part, and a named picture is a
// picture, however drawn. Regression (harness-words, 2026-12-20): the scaffold's rest, a `role=img` "Healed 15" round its
// glyph and its number, was counted twice, as two glyphs.
test("the census counts a named picture once, as a picture, and not the glyph inside it", async ({ page }) => {
  await page.setContent(`<!doctype html><body style="margin:0">
    <div data-region="rest"><span role="img" aria-label="Healed 15" style="display:inline-flex"><svg data-glyph="rest" width="64" height="64"><rect width="64" height="64"/></svg><span>+15</span></span></div>
    <div data-region="title"><img alt="Last Train" width="200" height="80" src="data:image/gif;base64,R0lGODlhAQABAIAAAAAAAP///yH5BAEAAAAALAAAAAABAAEAAAIBRAA7"></div>
    <div data-region="plate"><span style="display:inline-flex"><svg data-glyph="chip" width="20" height="20"><circle cx="10" cy="10" r="8"/></svg>3</span></div>
  </body>`);
  expect((await page.evaluate(collectMarks)).unmarked).toEqual([
    { what: "image", name: "Healed 15", region: "rest" },
    { what: "image", name: "Last Train", region: "title" },
    { what: "glyph", name: "chip", region: "plate" },
  ]);
});

// A glyph beside words in its own row is the icon of those words; one beside a number in a bar whose other items say
// words is not. Regression (harness-words, 2026-12-21): only-skating's, beast's and last-train's map keys, each kind's
// glyph beside its word, were counted glyph by glyph as things that say nothing.
test("the census reads a glyph beside words in its own row as their icon, and counts one beside a number or in a block", async ({ page }) => {
  await page.setContent(`<!doctype html><body style="margin:0">
    <div data-region="map-key"><span style="display:inline-flex;align-items:center"><svg data-glyph="hit" width="20" height="20"><circle cx="10" cy="10" r="8"/></svg><svg data-glyph="face-nuns" width="20" height="20"><rect width="16" height="16"/></svg><span>Fight</span></span></div>
    <div data-region="plate"><span style="display:inline-flex"><svg data-glyph="poison" width="20" height="20"><circle cx="10" cy="10" r="8"/></svg>3</span></div>
    <div data-region="rest" style="height:300px"><svg data-glyph="rest" width="64" height="64"><rect width="64" height="64"/></svg><p>You rest by the fire and heal.</p></div>
    <div data-region="chart-key" style="display:flex;flex-direction:column;height:200px"><span style="display:flex;align-items:center;height:22px"><span style="display:inline-flex"><svg data-glyph="water" width="18" height="18"><circle cx="9" cy="9" r="7"/></svg></span><span>A water stop</span></span></div>
    <div data-region="run-bar" style="display:flex;align-items:center;height:40px;gap:8px"><span style="display:inline-flex"><svg data-glyph="watching" width="18" height="18"><circle cx="9" cy="9" r="7"/></svg>214</span><span>Day 3</span><span style="display:inline-flex"><svg data-glyph="gold" width="18" height="18"><rect width="14" height="14"/></svg>99</span></div>
  </body>`);
  expect((await page.evaluate(collectMarks)).unmarked).toEqual([
    { what: "glyph", name: "poison", region: "plate" },
    { what: "glyph", name: "rest", region: "rest" },
    { what: "glyph", name: "watching", region: "run-bar" },
    { what: "glyph", name: "gold", region: "run-bar" },
  ]);
});

// The words inside what is open over the page (marks.ts `collectMarks` "open", which explain-finger.ts `openWords` reads
// while a walk holds an explanation or the wiki open): each sentence there, with what it explains, and none at rest.
// Regression (harness-words, 2026-12-21): the words were read on the pages at rest alone, so a term drawn plain inside an
// explanation, and marked at rest, passed keyword-marked.
test("the words inside an open explanation and wiki page are read with what each explains, and none at rest", async ({ page }) => {
  await page.setContent(`<!doctype html><body style="margin:0">
    <p>Play to gain <span data-term="block" data-tip="Block">Block</span>.</p>
    <div data-explain="1" data-tip-open="Bell" style="position:fixed;left:300px;top:100px;width:300px">Ring it: gain 3 Block.</div>
    <div data-region="wiki" style="position:fixed;left:300px;top:300px;width:300px"><div data-wiki-page="r:bell"><h2>Bell</h2><p>Gain <button data-wiki-link="t:block">Block</button> each turn.</p></div></div>
  </body>`);
  const m = (await page.evaluate(collectMarks, "open")) as MarksRead;
  expect(m.sentences).toEqual([
    { text: "Ring it: gain 3 Block.", marks: [], within: null, region: null, open: "explanation", explains: "Bell" },
    { text: "Bell", marks: [], within: "r:bell", region: "wiki", open: "wiki", explains: "Bell" },
    { text: "Gain Block each turn.", marks: [{ from: 5, to: 10, term: "block" }], within: "r:bell", region: "wiki", open: "wiki", explains: "Bell" },
  ]);
});

// An anchor of words that carries no mark (a status chip's `data-tip` alone) is a spot of its own kind, `tip`, which the
// census keys and a hover walks: resting the mouse on it must show its words. Regression (harness-words, 2026-12-21): the
// census counted such a chip and no walk rested on it, so a chip whose tooltip showed nothing passed.
test("a status chip of words with no mark is a tip the census keys and a hover walks, and one that shows nothing is a fault", async ({ page }) => {
  await page.setContent(`<!doctype html><body style="margin:0">
    <div data-region="plate" style="position:absolute;left:40px;top:40px;display:flex;gap:40px">
      <span data-tip="Shaken" style="display:inline-block;width:90px;height:28px">Shaken 2</span>
      <span data-tip="Calm" data-live style="display:inline-block;width:90px;height:28px">Calm</span>
      <span data-term-of="block" data-tip="Block 3" style="display:inline-block;width:90px;height:28px">3</span>
      <button data-tip="End the turn" style="width:90px;height:28px">End</button>
    </div>
    <script>
      window.__yard = { revision: () => 0, settled: async () => {} };
      const live = document.querySelector("[data-live]");
      const close = () => document.querySelector("[data-explain]")?.remove();
      live.addEventListener("pointerenter", () => {
        close();
        document.body.insertAdjacentHTML("beforeend", '<div data-explain="1" data-tip-open="Calm" style="position:fixed;left:400px;top:300px;width:200px">Calm: nothing frightens you.</div>');
      });
      live.addEventListener("pointerleave", close);
      document.addEventListener("keydown", (e) => { if (e.key === "Escape") close(); });
    </script>
  </body>`);
  const census = await page.evaluate(collectMarks);
  expect(census.spots.filter((s) => s.kind === "tip").map((s) => s.key)).toEqual(["tip:Shaken", "tip:Calm"]);
  const walked: string[] = [];
  const faults = await hoverShows(page, { kinds: ["tip"], walked: (s) => walked.push(`${s.kind} ${s.name}`) });
  expect(walked).toEqual(["tip Shaken", "tip Calm"]);
  expect(faultLines(faults)).toEqual(['rule 1: tip "Shaken": resting the mouse on it showed no explanation']);
});

// The census's spots say which are out of reach at rest, as `spotsOf` takes one: its centre out of the window, or under
// something else there. Regression (harness-words verify r2, on beast): the anchors under a scene's picture and the rest's
// Go on were spots like any, so the frame drawing them claimed them, and the frames with them in reach were not walked.
test("a spot under something else or out of the window is said out of reach, and one of its key in reach wins", async ({ page }) => {
  await page.setContent(`<!doctype html><body style="margin:0">
    <span data-tip="Forfeit owed" style="position:absolute;left:40px;top:40px;width:90px;height:28px">7</span>
    <span data-tip="Hype 3" style="position:absolute;left:300px;top:40px;width:90px;height:28px">Hype 3</span>
    <span data-tip="Far" style="position:absolute;left:40px;top:2000px;width:90px;height:28px">Far</span>
    <span data-tip="Hype 4" style="position:absolute;left:300px;top:200px;width:90px;height:28px">Hype 4</span>
    <div data-region="scene-picture" style="position:absolute;left:0;top:0;width:400px;height:120px;background:#000"></div>
  </body>`);
  const census = await page.evaluate(collectMarks);
  expect(census.spots.filter((s) => s.kind === "tip").map((s) => `${s.key}${s.hid === true ? " (out of reach)" : ""}`)).toEqual(["tip:Forfeit owed (out of reach)", "tip:Hype #", "tip:Far (out of reach)"]);
  expect(census.spots.find((s) => s.key === "tip:Hype #")?.name).toBe("Hype 4");
  expect((await spotsOf(page, "tip", 10)).map((s) => s.name)).toEqual(["Hype 4"]);
});

// A card offered drawn upgraded is its own spot (explain.ts `spotKey`, run in the page by `spotsOf` and the census): its
// held explanation may say it has no further upgrade. Regression (harness-words, 2026-12-21): the study's top-tier Strike+
// and Guard+ were keyed as the reward's Strike and Guard, so the mouse never held them for their upgrades.
test("a card offered drawn upgraded is a spot apart from the same card drawn plain", async ({ page }) => {
  await page.setContent(`<!doctype html><body style="margin:0;display:flex;gap:40px;padding:40px">
    <div data-card="Strike" data-pick="" data-thing="c:strike" style="width:150px;height:210px;background:#ddd">Strike</div>
    <div data-card="Strike+" data-pick="" data-thing="c:strike" data-upgraded="true" style="width:150px;height:210px;background:#ddd">Strike+</div>
  </body>`);
  expect((await page.evaluate(collectMarks)).spots.filter((s) => s.kind === "pick").map((s) => s.key)).toEqual(["pick:c:strike", "pick:c:strike+"]);
  const left = await spotsOf(page, "pick", 6, new Set(["pick:c:strike"]));
  expect(left.map((s) => [s.name, s.upgraded === true])).toEqual([["Strike+", true]]);
});
