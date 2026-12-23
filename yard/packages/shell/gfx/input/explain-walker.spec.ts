// The explanation walker's own reading (gfx/explain.ts `rightClickHolds`), on a hand-made page that keeps the rules: a
// right click on a word holds its explanation, a press inside the held explanation is the chain's (a click there opens
// the wiki, rule 4), and a press anywhere else closes the chain and is swallowed (rule 5). The held explanation is drawn
// over the place where nothing is that the walk finds before anything is open. Regression (harness-words, 2026-12-20):
// the walk clicked that place with the explanation open, so it clicked inside it, opened the wiki, and called a page
// that keeps the rules one whose click outside left the chain open and did more than close it (bench-wiki's intro and
// reward, by the mouse and by a finger).

import { expect, test } from "@playwright/test";
import { emptyPoint, faultLines, hoverShows, nestedToWiki, pointOf, rightClickHolds, spotsOf } from "../explain.ts";
import { type Took, clearPoint, heldUpgrades, wikiAndBack } from "../explain-finger.ts";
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
    <div data-region="title"><img alt="The Scaffold" width="200" height="80" src="data:image/gif;base64,R0lGODlhAQABAIAAAAAAAP///yH5BAEAAAAALAAAAAABAAEAAAIBRAA7"></div>
    <div data-region="plate"><span style="display:inline-flex"><svg data-glyph="chip" width="20" height="20"><circle cx="10" cy="10" r="8"/></svg>3</span></div>
  </body>`);
  expect((await page.evaluate(collectMarks)).unmarked).toEqual([
    { what: "image", name: "Healed 15", region: "rest" },
    { what: "image", name: "The Scaffold", region: "title" },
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

// What keeps a spot out of reach at rest, and whether it is in sight there (marks.ts `SpotSeen.under`, `clear`): a layer
// that draws nothing over it and takes the pointer leaves it in sight and out of every pointer's reach. Regression
// (harness-words verify r3, its plant H9): Bench Bell under a clear layer on every frame was walked by no way, and no
// check said so.
test("a spot under a layer that draws nothing is said in sight there, one under a picture or past the window is not", async ({ page }) => {
  await page.setContent(`<!doctype html><body style="margin:0">
    <span data-thing="r:bell" style="position:absolute;left:40px;top:40px;width:90px;height:28px;background:#c93">Bell</span>
    <span data-thing="r:horn" style="position:absolute;left:300px;top:40px;width:90px;height:28px;background:#c93">Horn</span>
    <span data-thing="r:gong" style="position:absolute;left:40px;top:2000px;width:90px;height:28px">Gong</span>
    <span data-thing="r:drum" style="position:absolute;left:600px;top:40px;width:90px;height:28px">Drum <b data-term="block">Block</b></span>
    <div data-region="veil" style="position:absolute;left:0;top:0;width:250px;height:120px"><p style="margin:100px 0 0 0;background:#fff">below</p></div>
    <div data-region="scene" style="position:absolute;left:260px;top:0;width:200px;height:120px;background:#000"></div>
  </body>`);
  const spots = (await page.evaluate(collectMarks)).spots.filter((s) => s.kind === "thing");
  expect(spots.map((s) => [s.key, s.hid === true, s.under ?? null, s.clear === true])).toEqual([
    ["thing:r:bell", true, 'div[data-region="veil"]', true],
    ["thing:r:horn", true, 'div[data-region="scene"]', false],
    ["thing:r:gong", true, "the window's edge", false],
    ["thing:r:drum", false, null, false],
  ]);
});

// The hover's wait (explain.ts `hover`) ends as the explanation shows; it must still be there a while after, the mouse
// resting where it was (`STAY_MS`). Regression (harness-words verify r3, its plant H12): from e2fcae961 the hover waited
// only for the explanation to show, so a tooltip that closed by itself 100 ms after it opened passed.
test("a hover's explanation that closes by itself under the resting mouse is a fault, and one that stays is not", async ({ page }) => {
  await page.setContent(`<!doctype html><body style="margin:0">
    <p style="position:absolute;left:40px;top:40px;margin:0">Keep <span data-term="steady">Steady</span> and <span data-term="flicker">Flicker</span> apart.</p>
    <script>
      window.__yard = { revision: () => 0, settled: async () => {} };
      const close = () => document.querySelectorAll("[data-explain]").forEach((e) => e.remove());
      for (const w of document.querySelectorAll("[data-term]")) {
        w.addEventListener("pointerenter", () => {
          close();
          document.body.insertAdjacentHTML("beforeend", '<div data-explain="1" data-tip-open="' + w.textContent + '" style="position:fixed;left:400px;top:300px;width:200px">' + w.textContent + ' explained.</div>');
          if (w.textContent === "Flicker") setTimeout(close, 100);
        });
        w.addEventListener("pointerleave", close);
      }
      document.addEventListener("keydown", (e) => { if (e.key === "Escape") close(); });
    </script>
  </body>`);
  expect(faultLines(await hoverShows(page, { kinds: ["word"] }))).toEqual(['rule 1: word "Flicker": its explanation showed and closed by itself within 400 ms, the mouse still resting on it']);
});

// Going in on a desk (explain.ts `nestedToWiki`): a word's explanation opens beside the one it stands in, and that one
// stays in sight. Regression (harness-words verify r3, its plant N4): level 1 hidden as level 2 opened passed, as only
// whether the two boxes met was read.
test("a level hidden as the one inside it opens beside it is a fault on a desk", async ({ page }) => {
  const held = (hide: boolean) => `<!doctype html><body style="margin:0">
    <p style="position:absolute;left:40px;top:40px;margin:0"><span data-thing="r:bell">Bell</span></p>
    <script>
      window.__yard = { revision: () => 0, settled: async () => {} };
      const close = () => document.querySelectorAll("[data-explain]").forEach((e) => e.remove());
      document.addEventListener("contextmenu", (e) => {
        if (e.target.closest("[data-thing]") === null) return;
        e.preventDefault();
        close();
        document.body.insertAdjacentHTML("beforeend", '<div data-explain="1" data-pinned="true" data-tip-open="Bell" style="position:fixed;left:300px;top:100px;width:250px;height:150px;background:#eee"><div class="display">Bell</div>Ring it: gain <span data-in-word data-in-page="t:block">Block</span>.</div>');
        const word = document.querySelector("[data-in-word]");
        word.addEventListener("pointerenter", () => setTimeout(() => {
          if (document.querySelector('[data-explain="2"]') !== null) return;
          document.body.insertAdjacentHTML("beforeend", '<div data-explain="2" data-tip-open="Block" style="position:fixed;left:600px;top:100px;width:200px;height:100px;background:#ddd">Block stops damage.</div>');
          if (${hide}) document.querySelector('[data-explain="1"]').style.visibility = "hidden";
        }, 50));
      });
      document.addEventListener("keydown", (e) => { if (e.key === "Escape") close(); });
    </script>
  </body>`;
  await page.setContent(held(true));
  expect(faultLines(await nestedToWiki(page))).toEqual(['rule 3: thing "Bell": level 1 went out of sight as level 2 opened beside it']);
  await page.setContent(held(false));
  expect(faultLines(await nestedToWiki(page))).toEqual([]);
});

// ---- what round 4 of the word checks' verifier found them saying of pages that were right (2026-12-22) ----------------

// A cover draws where a part of it does (a panel of its own that lets the pointer by, its ::before), and a page put aside
// under a layer of the shell's (`inert`) comes back as the layer goes: none of the three is a clear cover. Regression: a
// scene over beast's fight left its trophies "in sight, and no pointer reaches them", and the mend it asked for would have
// let a click through the scene.
test("a spot under a layer whose part draws there, or on a page put aside, is not in sight and unreached", async ({ page }) => {
  await page.setContent(`<!doctype html><head><style>[data-region=fold]::before { content: ""; position: absolute; inset: 0; background: #222; }</style></head><body style="margin:0">
    <span data-thing="r:bell" style="position:absolute;left:40px;top:40px;width:90px;height:28px;background:#c93">Bell</span>
    <span data-thing="r:horn" style="position:absolute;left:300px;top:40px;width:90px;height:28px;background:#c93">Horn</span>
    <div inert><span data-thing="r:gong" style="position:absolute;left:560px;top:40px;width:90px;height:28px;background:#c93">Gong</span></div>
    <div data-region="drawer" style="position:absolute;left:0;top:0;width:250px;height:120px"><div style="position:absolute;inset:0;background:#000;pointer-events:none"></div></div>
    <div data-region="fold" style="position:absolute;left:260px;top:0;width:200px;height:120px"></div>
    <div data-region="scene-over" style="position:absolute;left:520px;top:0;width:200px;height:120px"></div>
  </body>`);
  const spots = (await page.evaluate(collectMarks)).spots.filter((s) => s.kind === "thing");
  expect(spots.map((s) => [s.key, s.hid === true, s.clear === true])).toEqual([
    ["thing:r:bell", true, false],
    ["thing:r:horn", true, false],
    ["thing:r:gong", true, false],
  ]);
});

// A chip whose title names a term whole has that term's page, with no mark of its own (ui/Tip.tsx `pageOfOpen`), and says
// so once it is held. Regression: delve's Rise and beast's Used up opened their pages at a click, and were faulted for it.
test("a chip whose explanation says its page may open it, and one with no page may not", async ({ page }) => {
  await page.setContent(`<!doctype html><body style="margin:0">
    <span data-tip="Rise" style="position:absolute;left:40px;top:40px;width:90px;height:28px">Rise</span>
    <span data-tip="Shaken" style="position:absolute;left:200px;top:40px;width:90px;height:28px">Shaken</span>
    <script>
      window.__yard = { revision: () => 0, settled: async () => {} };
      window.fetch = async () => ({ ok: true, json: async () => ({ pages: [{ id: "t:rise" }] }) });
      const close = () => document.querySelectorAll("[data-explain], [data-region=wiki]").forEach((e) => e.remove());
      const show = (name, held) => {
        close();
        document.body.insertAdjacentHTML("beforeend", '<div data-explain="1" data-tip-open="' + name + '"' + (held ? ' data-pinned="true"' : "") + (held && name === "Rise" ? ' data-explain-page="t:rise"' : "") + ' style="position:fixed;left:400px;top:300px;width:200px;height:80px">' + name + " explained.</div>");
      };
      for (const w of document.querySelectorAll("[data-tip]")) {
        const name = w.getAttribute("data-tip");
        w.addEventListener("pointerenter", () => show(name, false));
        w.addEventListener("pointerleave", () => document.querySelector("[data-explain]")?.remove());
        w.addEventListener("contextmenu", (e) => { e.preventDefault(); show(name, true); });
        // Both open the wiki at a click: Rise its own page, Shaken one it has not.
        w.addEventListener("click", () => { close(); document.body.insertAdjacentHTML("beforeend", '<div data-region="wiki"><div data-wiki-page="t:rise">Rise</div></div>'); });
      }
      document.addEventListener("keydown", (e) => { if (e.key === "Escape") close(); });
    </script>
  </body>`);
  expect(faultLines(await hoverShows(page, { kinds: ["tip"] }))).toEqual(['rule 6: tip "Shaken": a click on a thing with no page opened the wiki']);
});

// One of several symbols in a thing's anchor is a part of what it says, as in an anchor of words (marks.ts `anchorOf`).
// Regression: delve's chip "This Work wakes something", a noise and an arrival on the way to Work's page, was read as two
// more drawings of Work.
test("two symbols in one thing's chip are parts of what it says, and one alone is the thing's", async ({ page }) => {
  const glyph = (g: string, shape: string) => `<svg data-glyph="${g}" width="20" height="20">${shape}</svg>`;
  await page.setContent(`<!doctype html><body style="margin:0">
    <span data-thing="t:work" data-tip="This Work wakes something" style="display:inline-flex">${glyph("noise", '<circle cx="10" cy="10" r="8"/>')}${glyph("arrive", '<rect width="16" height="16"/>')}2</span>
    <span data-thing="t:work" data-tip="Work" style="display:inline-flex">${glyph("work", '<path d="M0 0L9 9"/>')}</span>
  </body>`);
  expect((await page.evaluate(collectMarks)).symbols.map((s) => [s.name, s.anchor])).toEqual([
    ["noise", { by: "part", title: "This Work wakes something" }],
    ["arrive", { by: "part", title: "This Work wakes something" }],
    ["work", { by: "thing", page: "t:work" }],
  ]);
});

// A line of the story marks no term (the kit, 2026-12-22): a caption's and a scene's sentences are not read for one.
test("a caption's and a scene's lines are not read for terms, and a rule beside them is", async ({ page }) => {
  await page.setContent(`<!doctype html><body style="margin:0">
    <p data-words="line">A brand-new fire door.</p>
    <p data-words="story">He was in his cell for eleven years.</p>
    <p data-words="rules">Bolt the door.</p>
  </body>`);
  expect((await page.evaluate(collectMarks)).sentences.map((s) => s.text)).toEqual(["Bolt the door."]);
});

test.describe("on a phone, by a finger", () => {
  test.use({ viewport: { width: 844, height: 390 }, hasTouch: true });

  // A held explanation taller than the phone scrolls, its Wiki control under the window's edge; a finger brings it into
  // the window. Regression: the walk tapped the place it stood at, outside the window, and called 48 of delve's pages
  // unreached. One whose foot no scroll brings back (it does not scroll) is still unreached.
  const tall = (scrolls: boolean) => `<!doctype html><head><meta name="viewport" content="width=device-width, initial-scale=1"></head><body style="margin:0">
    <div data-region="app"><span data-thing="r:adze" data-tip="Adze" style="position:absolute;left:40px;top:150px;width:90px;height:44px;background:#c93">Adze</span></div>
    <script>
      let rev = 0;
      window.__yard = { revision: () => rev, here: () => "fight", settled: async () => {} };
      const close = () => document.querySelectorAll("[data-explain], [data-region=wiki]").forEach((e) => e.remove());
      document.querySelector("[data-thing]").addEventListener("click", () => {
        close();
        document.body.insertAdjacentHTML("beforeend", '<div data-explain="1" data-pinned="true" data-tip-open="Adze" data-explain-page="r:adze" style="position:fixed;left:300px;top:12px;width:300px;${scrolls ? "max-height:366px;overflow-y:auto" : "height:515px"};background:#eee"><div style="height:470px">Adze.</div><button data-tip-wiki style="width:120px;height:44px">Wiki</button></div>');
        document.querySelector("[data-tip-wiki]").addEventListener("click", () => {
          close();
          document.body.insertAdjacentHTML("beforeend", '<div data-region="wiki" style="position:fixed;inset:20px;background:#fff"><div data-wiki-page="r:adze">Adze</div><button data-wiki-close style="width:60px;height:44px">Close</button></div>');
          document.querySelector("[data-wiki-close]").addEventListener("click", close);
        });
      });
      document.addEventListener("keydown", (e) => { if (e.key === "Escape") close(); });
    </script>
  </body>`;
  for (const scrolls of [true, false])
    test(`the Wiki control at the foot of a tall explanation is ${scrolls ? "reached where it scrolls" : "out of reach where it does not"}`, async ({ page, browserName }) => {
      await page.setContent(tall(scrolls));
      const took: Took[] = [];
      await wikiAndBack(page, { kind: "finger", browser: browserName }, await spotsOf(page, "thing", 5), new Set(["r:adze"]), (t) => took.push(t));
      expect(took.flatMap((t) => t.faults.map((f) => f.code))).toEqual(scrolls ? [] : ["screen.wiki-unreached"]);
    });

  // A card's tier is what its face says (`data-tier`). Regression: delve's cards start a tier up, and each of its 58 was
  // held to its pack a tier too low.
  test("a card offered is read with the tier its face says", async ({ page, browserName }) => {
    await page.setContent(`<!doctype html><head><meta name="viewport" content="width=device-width, initial-scale=1"></head><body style="margin:0">
      <div data-card="Wall" data-pick="" data-thing="c:wall" data-tier="1" style="position:absolute;left:40px;top:40px;width:150px;height:210px;background:#ddd">Wall</div>
      <script>
        document.querySelector("[data-card]").addEventListener("pointerdown", () => setTimeout(() => document.body.insertAdjacentHTML("beforeend", '<div data-explain="1" data-pinned="true" data-tip-open="Wall" style="position:fixed;left:300px;top:12px;width:300px;height:200px"><div data-explain-card="Wall"></div><div data-upgrade><div data-card="Wall">Wall</div></div></div>'), 100));
      </script>
    </body>`);
    const [card] = await spotsOf(page, "pick", 5);
    const got = await heldUpgrades(page, { kind: "finger", browser: browserName }, card!);
    expect([got.drawn?.card.tier, got.drawn?.faces.length]).toEqual([1, 1]);
  });
});
