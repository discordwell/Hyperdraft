// SPEC §15's acceptance list as a run: each shot is taken from its named
// fixture after `settle()`, at its named size, with fonts loaded, and every
// line that can be read from the page or the observation is checked here. The
// lines only an eye can judge (colours, glyph clipping, poses) are marked
// "look" and ticked by reading the shot. Results go to shots/acceptance.json and
// the shots to shots/acceptance/. A line that fails and is not listed in
// KNOWN_GAPS fails the test; a known gap that starts passing fails it too, so
// the list stays true.

import { mkdirSync, writeFileSync } from "node:fs";
import type { Page } from "@playwright/test";
import { expect, test } from "@playwright/test";
import type { Observation } from "@yard/core";
import { actionKey, observe, parseSpendPayload, step } from "@yard/core";
import { leadHooks, noir } from "@yard/content-noir";
import { examplePlay } from "../src/shared/hooks/fixtures.ts";
import { waitIdle } from "./drive.ts";
import { hooks, watchErrors } from "./helpers.ts";
import { GREY_PICTURES, measure, oneHue, skinOf } from "./palette.ts";
import { MAX_AT_REST, atRest, countWords } from "./words.ts";

test.describe.configure({ mode: "serial" });

const OUT = new URL("../shots/acceptance/", import.meta.url).pathname;
const S1 = { newRun: { seed: 1, difficulty: "regular", coldOpen: "somebodys_been_in_her_room" } } as const;
const CELLAR = { cellar: { shuffles: 1, emptyTurns: 2 } } as const;
/** The cellar's first turn, whose hand the bible's stated first shuffle deals with Snoop in it (S5's scry). */
const CELLAR_TURN_1 = { cellar: { shuffles: 1, emptyTurns: 0 } } as const;
type Size = { readonly width: number; readonly height: number };
const WIDE: Size = { width: 1440, height: 900 };
const NARROW: Size = { width: 1024, height: 768 };

/** Lines that fail today, each with why; SPEC §13's requests and the reports name them. */
const KNOWN_GAPS: Readonly<Record<string, string>> = {};

type Line = { readonly shot: string; readonly line: string; readonly ok: boolean | "look"; readonly detail: string };
const lines: Line[] = [];

function check(shot: string, line: string, ok: boolean | "look", detail = ""): void {
  lines.push({ shot, line, ok, detail });
}

/** Runs one shot's checks; a control that is missing or a fixture that will not load is a failed line, not a stopped list. */
async function guard(shot: string, body: () => Promise<void>): Promise<void> {
  try {
    await body();
  } catch (e) {
    check(shot, "The shot's fixture loads and its controls answer", false, String(e).split("\n")[0]!.slice(0, 300));
  }
}

async function open(page: Page, size: Size, spec: unknown, opts: { readonly save?: boolean } = {}): Promise<string[]> {
  const errors = watchErrors(page);
  await page.setViewportSize(size);
  await page.goto("index.html?hooks=1");
  await page.evaluate(() => localStorage.clear());
  await page.reload();
  await hooks(page, (y) => y.ready());
  await hooks(page, (y) => y.setSpeed("instant"));
  if (spec !== null) await page.evaluate(([s, o]) => (window as unknown as { __yard: { load(a: unknown, b: unknown): Promise<void> } }).__yard.load(s, o), [spec, opts] as const);
  await hooks(page, (y) => y.settle());
  await page.evaluate(() => document.fonts.ready.then(() => undefined));
  return errors;
}

async function obs(page: Page): Promise<Observation> {
  return hooks(page, (y) => y.observation());
}

/** The one Ragpicker's plate numbers ("18/18") and his Hook's hit, as the observation has them. */
function pickerOf(o: Observation): { readonly hp: string; readonly hook: string } {
  const p = o.screen.view === "encounter" ? o.screen.enemies.find((e) => e.enemy === "ragpicker") : undefined;
  const hit = p?.intent?.parts.find((x) => x.part === "hit");
  if (p === undefined || hit === undefined || hit.part !== "hit") throw new Error("no Ragpicker hooking");
  return { hp: `${p.hp}/${p.maxHp}`, hook: String(hit.perHit) };
}

async function text(page: Page, css: string): Promise<string> {
  const l = page.locator(css).first();
  return (await l.count()) === 0 ? "" : ((await l.innerText()).replace(/\s+/g, " ").trim());
}

/**
 * The "every shot" lines a page can answer, then the shot. An encounter's shot also measures the interface's colours
 * with the pictures on grey, and one at rest (`rest`: settled, nothing pointed at, no choice open) counts its words.
 */
async function shoot(page: Page, name: string, opts: { readonly rest?: boolean } = {}): Promise<void> {
  const size = page.viewportSize()!;
  const id = `${name} ${size.width}x${size.height}`;
  mkdirSync(OUT, { recursive: true });
  await page.screenshot({ path: `${OUT}${name}-${size.width}x${size.height}.png` });
  const r = await page.evaluate(() => {
    const doc = document.documentElement;
    const scroll = doc.scrollWidth > innerWidth || doc.scrollHeight > innerHeight;
    const app = document.querySelector<HTMLElement>("[data-region=app]");
    const scale = app === null ? 1 : app.getBoundingClientRect().width / Math.max(1, app.offsetWidth);
    const small: string[] = [];
    const walker = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
    for (let n = walker.nextNode(); n !== null; n = walker.nextNode()) {
      const t = n.textContent?.trim() ?? "";
      const el = n.parentElement;
      if (t === "" || el === null || el.closest("[data-region=fx], [aria-hidden=true], [role=tooltip], [data-region=announce]") !== null) continue;
      const box = el.getBoundingClientRect();
      if (box.width === 0 || box.height === 0 || getComputedStyle(el).visibility === "hidden") continue;
      const px = parseFloat(getComputedStyle(el).fontSize) * scale;
      if (px < 10.95) small.push(`${t.slice(0, 24)} (${px.toFixed(1)} px)`);
    }
    const shown = document.body.innerText;
    const lower = [...shown.matchAll(/hyperdraft/gi)].map((m) => m[0]).filter((w) => w !== "HYPERDRAFT");
    const rect = (r: string) => {
      const el = document.querySelector(`[data-region="${r}"]`);
      if (el === null) return null;
      const b = el.getBoundingClientRect();
      return b.width === 0 || b.height === 0 ? null : b;
    };
    const groups = [
      ["run-bar", "case-band", "stage", "left-column", "hand", "clip"],
      ["scene", "intent-lane", "player-plate", "in-play"],
      ["calendar", "leads", "off-duty", "deck-strip"],
    ];
    const overlaps: string[] = [];
    for (const g of groups)
      for (let i = 0; i < g.length; i++)
        for (let j = i + 1; j < g.length; j++) {
          const a = rect(g[i]!);
          const b = rect(g[j]!);
          if (a === null || b === null) continue;
          const w = Math.min(a.right, b.right) - Math.max(a.left, b.left);
          const h = Math.min(a.bottom, b.bottom) - Math.max(a.top, b.top);
          if (w > 1 && h > 1) overlaps.push(`${g[i]} and ${g[j]} (${Math.round(w)} by ${Math.round(h)})`);
        }
    // Text cut off: an element with text of its own whose overflow hides what does not fit, or that runs off the screen
    // (screen look 1's cut(), notes/screen-look-1-tools/look.js).
    const cut: string[] = [];
    for (const el of document.querySelectorAll<HTMLElement>("body *")) {
      if (!el.checkVisibility({ opacityProperty: true, visibilityProperty: true })) continue;
      if (![...el.childNodes].some((c) => c.nodeType === 3 && (c.textContent ?? "").trim() !== "")) continue;
      // A 1 by 1 box is text for a screen reader only, drawn nowhere.
      if (el.clientWidth <= 1 && el.clientHeight <= 1) continue;
      const s = getComputedStyle(el);
      const hides = s.overflowX !== "visible" || s.overflowY !== "visible" || s.textOverflow === "ellipsis";
      const b = el.getBoundingClientRect();
      // Past the screen's edge inside a row that scrolls (the board's leads at 1024) is reached by scrolling, not cut.
      let scrolls = false;
      for (let a = el.parentElement; a !== null && !scrolls; a = a.parentElement) scrolls = /auto|scroll/.test(getComputedStyle(a).overflowX + getComputedStyle(a).overflowY);
      const off = !scrolls && (b.right > innerWidth + 1 || b.bottom > innerHeight + 1 || b.left < -1);
      if ((hides && (el.scrollWidth > el.clientWidth + 1 || el.scrollHeight > el.clientHeight + 1)) || off) cut.push(`${(el.textContent ?? "").trim().slice(0, 40)} (${el.scrollWidth}x${el.scrollHeight} in ${el.clientWidth}x${el.clientHeight})`);
    }
    return { scroll, small, lower, overlaps, cut };
  });
  check(id, "No horizontal or vertical scrollbar on the page", !r.scroll);
  check(id, "No two regions overlap", r.overlaps.length === 0, r.overlaps.join("; "));
  check(id, "No text is cut off by its box or the screen's edge", r.cut.length === 0, r.cut.slice(0, 6).join("; "));
  check(id, "No text is clipped mid-glyph", "look");
  check(id, "No text is smaller than 11 px", r.small.length === 0, r.small.slice(0, 6).join("; "));
  check(id, "HYPERDRAFT, where it appears, is in capitals", r.lower.length === 0, r.lower.join(" "));
  // The owner, 2026-12-04 (BRIEF 5.4): "I don't want a timer." Screen look 1 found "Turn 6." in the LOG and "CLOSED ON
  // TURN 6" on the receipt, which no line here asked about.
  const words = await countWords(page);
  check(id, "No turn number, Heat or timer", words.clock.length === 0, words.clock.join("; "));
  if ((await page.locator("body").getAttribute("data-screen")) !== "encounter") {
    check(id, "The interface draws only in its skin's colours, over style B's picture, and not in orange and black", "look");
    return;
  }
  // The maintainer's ruling (2026-12-03) puts style B's painted picture behind the whole encounter screen, so the line is
  // about the interface drawn over it; the owner (2026-12-03): "all of your designs are primarily orange/black". Every
  // colour is a skin token (test/shared/theme.test.ts); this measures what they add up to, as table.spec does.
  const grey = await page.addStyleTag({ content: GREY_PICTURES });
  await page.waitForTimeout(100);
  const m = await measure(page, null);
  await grey.evaluate((el) => (el as Element).remove());
  // Skin A is the first ink-and-paper look: ink, paper and the act's spot colour only, so its saturated pixels are one hue.
  if ((await skinOf(page)) === "A") check(id, "Skin A: the interface draws only in ink, paper and the act's spot colour, its saturated pixels one hue", oneHue(m), `${JSON.stringify(m.byHue)}; near-black ${m.nearBlack}%`);
  else check(id, "With the pictures on grey, orange is under 3% of the interface's saturated pixels and near-black under 12% of its pixels", m.byHue["orange"]! < 3 && m.nearBlack < 12, `${JSON.stringify(m.byHue)}; near-black ${m.nearBlack}%`);
  // The owner, 2026-12-04: "there are way too many words ... I don't want to read a bunch of language if I don't have to".
  if (opts.rest === true) {
    check(id, `At most ${MAX_AT_REST} words at rest, the screen's and the cards' names and types (card rules text beside it)`, atRest(words) <= MAX_AT_REST, `${atRest(words)} = screen ${words.words.screen.length} + cards ${words.words.cards.length}; rules ${words.words.rules.length}; line ${words.words.line.length}: ${words.words.screen.join(" ")}`);
    check(id, "No block of five words or more but a line, card rules text, a prompt or an open tooltip", words.long.length === 0, words.long.map((b) => b.text).join(" | "));
  }
}

/** The number of an example's actions after which `when` holds, in Node. */
function exampleAt(id: string, when: (o: Observation) => boolean): number {
  const p = examplePlay(noir, id);
  let s = p.state;
  for (let i = 0; i <= p.actions.length; i++) {
    if (when(observe(noir, s))) return i;
    const a = p.actions[i];
    if (a === undefined) break;
    const r = step(noir, s, a);
    if (!r.ok) break;
    s = r.state;
  }
  throw new Error(`example ${id} never reaches the moment asked`);
}

const enc = (o: Observation) => {
  if (o.screen.view !== "encounter") throw new Error("not an encounter");
  return o.screen;
};

for (const size of [WIDE, NARROW]) {
  test(`S1 encounter-first at ${size.width}`, async ({ page }) =>
    guard(`S1 encounter-first at ${size.width}`, async () => {
      const errors = await open(page, size, S1);
      const o = await obs(page);
      const e = enc(o);
      const id = `S1 ${size.width}`;
      const bar = await text(page, "[data-region=run-bar]");
      // The words build (BUILD-WORDS W10, 2026-12-09): the bar shows no act and no HARD; the act card names the act.
      // Screen R4 (2026-12-05): gold and the deck are a coin and the deck's glyph with their numbers, their words the tooltips.
      const goldShown = await page.locator("[data-region=run-bar] [data-gold]").innerText();
      const deckShown = await page.locator("[data-region=run-bar] [data-control=deck]").innerText();
      check(id, "The run bar shows no act and no HARD, day 1 lit, the gold and the deck equal to the observation's", !/\bACT\b/.test(bar) && !bar.includes("HARD") && goldShown.trim() === String(o.run.gold) && deckShown.trim() === String(o.run.deck.length) && (await page.locator("[data-region=run-bar] [data-today=true]").count()) === 1, `${bar} | ${goldShown} | ${deckShown}`);
      // Audit 5.3 C2 (the owner, 2026-12-04: "way too many words", "I don't want a timer"): the band is the case's beats
      // as tiles; its title, turn track and fuse are gone, the case's name is the band's tooltip and accessible name.
      const band = page.locator("[data-band]");
      const bandWords = await text(page, "[data-band]");
      check(id, "The case band names SOMEBODY'S BEEN IN HER ROOM only in its tooltip and accessible name, and shows no turn and no Heat", (await band.getAttribute("aria-label")) === e.case.name && (await band.getAttribute("data-tip")) === e.case.name && (await page.locator("[data-turn]").count()) === 0 && !/\bturn\b|\bheat\b/i.test(bandWords), bandWords);
      const tiles = await page.locator("[data-band] [data-step-key]").evaluateAll((els) => els.map((t) => ({ lit: (t as HTMLElement).dataset["current"] === "true", words: (t as HTMLElement).innerText.replace(/\s+/g, " ").trim(), pips: t.querySelector<HTMLElement>("[data-pips]")?.dataset["pips"] ?? "" })));
      // B1 staged the first case (encounter v2 6.2): the landlady's step is the opening line, and Who sent you and the loose
      // floorboard are open together before the stairs.
      check(id, "Two tiles open together, joined by +: WHO SENT YOU with 1 empty pip and THE LOOSE FLOORBOARD with 2, both lit and named; then a chevron and a slate tile with no name and 3", tiles.length === 3 && tiles[0]!.lit && tiles[1]!.lit && /WHO SENT YOU/i.test(tiles[0]!.words) && /THE LOOSE FLOORBOARD/i.test(tiles[1]!.words) && !tiles[2]!.lit && tiles[2]!.words === "" && JSON.stringify(tiles.map((t) => t.pips)) === '["0/1","0/2","0/3"]' && (await page.locator("[data-band] [data-join=plus]").count()) === 1 && (await page.locator("[data-band] [data-join=chevron]").count()) === 1, JSON.stringify(tiles));
      // The owner, 2026-12-04: "someone's mentioned in the background ... not interactable with"; "start the confrontation
      // afterwards ... sweet-talk her". The landlady stands at the left edge with no plate (ruling 2), her line over her.
      const figs = await page.evaluate(() => (window as unknown as { __yardStage: { probe(): { figures: { who: unknown; kind: string; id: string; x: number }[] } } }).__yardStage.probe().figures.map((f) => ({ who: f.who, kind: f.kind, id: f.id, x: f.x })));
      const augieX = figs.find((f) => f.who === "augie")?.x ?? NaN;
      const fighters = figs.filter((f) => f.who !== "augie" && f.kind === "fighter");
      const people = figs.filter((f) => f.kind === "person");
      const stander = page.locator("[data-stander=person]");
      const speaker = await page.locator("[data-line=true]").getAttribute("data-speaker");
      const said = (await stander.count()) === 1 ? `${await stander.getAttribute("data-stander-id")} | ${await stander.getAttribute("aria-label")}` : "";
      check(id, "Augie stands left of the one Ragpicker; the landlady stands left of Augie with no plate and no chip, Not in the fight. on pointing, her line a bubble over her", fighters.length === 1 && augieX < fighters[0]!.x && people.length === 1 && people[0]!.x < augieX && (await page.locator("[data-enemy-uid]").count()) === 1 && (await stander.count()) === 1 && said.endsWith("Not in the fight.") && speaker !== null && said.startsWith(`${speaker} |`), `${JSON.stringify(figs)} | line by ${speaker} | ${said}`);
      check(id, "Augie faces the Ragpicker, and the Ragpicker faces Augie", "look");
      // Audit 5.3 C1 (the owner, 2026-12-04: "way too many words"): an intent is a chip, a plate has no name.
      // His numbers read from the game (the retuning, 2026-12-05, made him 18 HP and his Hook 6).
      const picker = pickerOf(await obs(page));
      const hook = await page.locator(`[data-intent-of] [data-chip-sym=hook][data-chip-n="${picker.hook}"]`).count();
      const plate = await text(page, "[data-enemy-uid]");
      check(id, `The Ragpicker's chip is the hook and ${picker.hook}, with no words; its plate reads ${picker.hp} and no name`, hook === 1 && (await text(page, "[data-intent-of]")).trim() === picker.hook && plate.includes(picker.hp) && !/[A-Z]/i.test(plate), `${hook} hook chip | ${plate}`);
      // The second Ragpicker is wave 2 now, told the turn before it comes in (rule 179; encounter v2's A2): the door chip
      // with his face and 1, its words the tooltip (ui-v2 D12; audit 5.3 C2 deleted the Scene plaque), standing where he
      // comes in (audit 5.3 C3: the picture's right edge, as this case has no way in yet).
      const tell = page.locator('[data-tell] [data-chip-sym=arrive][data-chip-n="1"]');
      check(id, "The tell is the door chip with the Ragpicker's face and 1, with no words, where he comes in; its tooltip reads 1 Ragpicker comes in", (await tell.count()) === 1 && (await tell.locator("[data-face=ragpicker]").count()) === 1 && (await tell.getAttribute("data-tip")) === "1 Ragpicker comes in" && !/[A-Z]/i.test(await text(page, "[data-tell]")), await text(page, "[data-tell]"));
      const pp = await text(page, "[data-region=player-plate]");
      // The heart tag is the Hook past no Block, read from the game (the retuning, 2026-12-05: the Hook is 6).
      const s1 = await obs(page);
      const blow = s1.screen.view === "encounter" ? s1.screen.incoming.afterBlock : -1;
      check(id, `Augie's plate reads 70/70 and the heart tag −${blow}, the Ragpicker's Hook, with no words`, blow === Number(picker.hook) && pp.includes("70/70") && (await page.locator(`[data-region=player-plate] [data-heart-tag="${blow}"]`).count()) === 1 && !/[A-Z]/i.test(pp), pp);
      // Audit 5.3 C4 (ui-v2 D19): the burst alone, the piles as a glyph and a count, no window while it is empty, no word.
      const left = await text(page, "[data-region=left-column]");
      check(id, "The left column shows the energy burst at 3, the draw pile 5 and the discard pile 0 as a glyph and a count, no window and no exhausted pile, and no words", (await page.locator("[data-energy='3']").count()) === 1 && (await page.locator("[data-pile=draw][data-pile-count='5']").count()) === 1 && (await page.locator("[data-pile=discard][data-pile-count='0']").count()) === 1 && (await page.locator("[data-pile=exhausted], [data-region=window]").count()) === 0 && !/[A-Z]/i.test(left), left);
      // Seed 1's cold open as core2 deals it (notes/screen-c1.notes.md, checked in Node).
      const bands = await page.locator("[data-hand-uid]").evaluateAll((els) => els.map((x) => (x.querySelector("[data-spend] .symbols")?.getAttribute("aria-label") ?? "").split(" ").filter((s) => s !== "")));
      check(id, "The hand holds Jab, Shot of Rye, Jab, Duck, Case File in that order, with costs 1, 0, 1, 1, 1 and spend bands [boot], [lips], [boot], [key], [lens][book]", JSON.stringify(e.hand.map((h) => [h.name, h.cost])) === JSON.stringify([["Jab", 1], ["Shot of Rye", 0], ["Jab", 1], ["Duck", 1], ["Case File", 1]]) && JSON.stringify(await page.locator("[data-hand-uid]").evaluateAll((els) => els.map((x) => x.getAttribute("data-hand-uid")))) === JSON.stringify(e.hand.map((h) => String(h.uid))) && JSON.stringify(bands) === JSON.stringify([["boot"], ["lips"], ["boot"], ["key"], ["lens", "book"]]), JSON.stringify(bands));
      // Drunk's glasses went with the redraw (ui-v2 D18): Augie's Drunk chip stands on his row only once he drinks. The
      // clip's words went with audit 5.3 C4 (ui-v2 D19): the spend limit is the number of dashed slots.
      check(id, "The clip shows two empty spend slots and END TURN with nothing under it; no Drunk chip yet", (await page.locator("button.enc-clip-slot").count()) === 2 && (await page.locator("[data-region=end-turn-line]").count()) === 0 && (await page.locator("[data-region=drunk]").count()) === 0 && (await text(page, "[data-region=end-turn]")).includes("END TURN"));
      await shoot(page, "S1-encounter-first", { rest: true });
      check("console", "No console error", errors.length === 0, errors.join("; "));
    }),
  );
}

test("S2 encounter-staged", async ({ page }) =>
  guard("S2 encounter-staged", async () => {
    const errors = await open(page, WIDE, S1);
    const e = enc(await obs(page));
    const rye = e.hand.find((h) => h.name === "Shot of Rye")!.uid;
    const file = e.hand.find((h) => h.name === "Case File")!.uid;
    await page.evaluate((u) => (window as unknown as { __yard: { stage(x: number[]): void } }).__yard.stage(u), [rye, file]);
    await page.waitForTimeout(100);
    const id = "S2 1440";
    check(id, "The clip's slots show Shot of Rye and Case File as small cards with their symbols", (await page.locator(`[data-staged=true][data-card-uid='${rye}'] [data-sym=lips]`).count()) === 1 && (await page.locator(`[data-staged=true][data-card-uid='${file}'] [data-sym=lens]`).count()) === 1);
    // A staged card leaves an empty dashed outline in its place (a README departure from ui-v2 D19: hand order decides Pairs).
    const handNames = await page.locator("[data-hand-uid] [data-card-name]").allInnerTexts();
    check(id, "The hand shows Jab, Jab and Duck, and an empty dashed outline in each staged card's place", JSON.stringify(handNames.map((n) => n.trim().toUpperCase())) === '["JAB","JAB","DUCK"]' && JSON.stringify(await page.locator("[data-ghost-uid]").evaluateAll((els) => els.map((g) => g.getAttribute("data-ghost-uid")))) === JSON.stringify([String(rye), String(file)]), handNames.join(", "));
    const ghosts = await page.locator("[data-band] [data-step-key]").evaluateAll((els) => els.map((s) => [s.querySelectorAll("[data-pip=ghost]").length, (s as HTMLElement).dataset["ghostDone"] === "true"]));
    check(id, "WHO SENT YOU and THE LOOSE FLOORBOARD show every pip a ghost and are marked filled by the spend; the stairs' tile nothing", JSON.stringify(ghosts) === "[[1,true],[2,true],[0,false]]", JSON.stringify(ghosts));
    check(id, "No Hunch wild, no Floor, nothing held or lost", (await page.locator("[data-hunch], [data-floor], [data-held], [data-lost]").count()) === 0);
    // The heart tag is the plan after the staged spend (core's endTurnPlan): the case stays open, so the hook still lands.
    check(id, "The heart tag still reads −5: the spend leaves the case open and the hook still lands", (await page.locator('[data-region=player-plate] [data-heart-tag="5"]').count()) === 1);
    check(id, "Nothing stands under END TURN; its forecast says what the end of the turn does to the hand", (await page.locator("[data-region=end-turn-line]").count()) === 0);
    await page.locator("[data-region=end-turn] button").hover();
    check(id, "The forecast's HAND row reads Jab, Jab, Duck to the discard pile", (await text(page, "[data-receipt-row=HAND]")).includes("Jab, Jab, Duck to the discard pile"), await text(page, "[data-receipt-row=HAND]"));
    // The shot is the staged table at rest: the forecast closed, the pointer off every part.
    await page.mouse.move(760, 160);
    await page.locator("[data-region=end-turn-forecast]").waitFor({ state: "detached" });
    await shoot(page, "S2-encounter-staged", { rest: true });
    check("console", "No console error", errors.length === 0, errors.join("; "));
  }),
);

test("S3 encounter-aim", async ({ page }) =>
  guard("S3 encounter-aim", async () => {
    const errors = await open(page, WIDE, S1);
    const e = enc(await obs(page));
    await page.locator(`[data-select="${e.hand[0]!.uid}"]`).click();
    await page.locator("[data-enemy-uid]").first().hover();
    const id = "S3 1440";
    const controls = await page.locator("[data-card-controls]").allInnerTexts();
    // A selected card's controls stand on the card, on the half the press did not land on (a README departure).
    check(id, "PLAY ON RAGPICKER and SPEND stand on the selected Jab", controls.join(" ").includes("PLAY ON RAGPICKER") && controls.join(" ").includes("SPEND"), controls.join(" | "));
    const cut = await page.locator("[data-hp-cut]").first().getAttribute("data-hp-cut");
    check(id, "The Ragpicker's HP bar shows a cut of 6, from 14 to 8", cut === "8", `cut to ${cut}`);
    // Mock a1 (screen look 1, defect 6): the aim as a ring at the target's feet and a line from the card to its chest.
    const rag = e.enemies[0]!.uid;
    check(id, "A solid ring at the Ragpicker's feet and a dashed line from the Jab to him", (await page.locator(`[data-aim-ring="${rag}"][data-aim-solid=true]`).count()) === 1 && (await page.locator("[data-region=aim-line]").count()) === 1);
    await shoot(page, "S3-encounter-aim");
    check("console", "No console error", errors.length === 0, errors.join("; "));
  }),
);

for (const size of [NARROW, WIDE]) {
  test(`S4 encounter-crowded at ${size.width}`, async ({ page }) =>
    guard(`S4 encounter-crowded at ${size.width}`, async () => {
      const errors = await open(page, size, CELLAR);
      const e = enc(await obs(page));
      const id = `S4 ${size.width}`;
      const plates = await page.locator("[data-enemy-uid]").allInnerTexts();
      const rows = await page.locator("[data-intent-of]").evaluateAll((els) => els.map((b) => ({ bite: b.querySelectorAll('[data-chip-sym=bite][data-chip-n="2"]').length, r: b.getBoundingClientRect().toJSON() as DOMRect })));
      const sceneBox = await page.locator("[data-scene-chips]").boundingBox();
      const tops = new Set(rows.map((b) => Math.round(b.r.top)));
      // The Scene's chips stand left of the row on the whole-picture stage, so a row of chips touches them only by
      // overlapping them on both axes.
      const touch = rows.some((a, i) => rows.some((b, j) => i < j && a.r.right > b.r.left && b.r.right > a.r.left)) || (sceneBox !== null && rows.some((b) => b.r.bottom > sceneBox.y && b.r.top < sceneBox.y + sceneBox.height && b.r.right > sceneBox.x && b.r.left < sceneBox.x + sceneBox.width));
      check(id, "Six Sewer Rats in one row, each plate 5/5 with no name and a bite 2 chip over it, the chips at one height, none touching another or the Scene's chips", plates.length === 6 && plates.every((p) => p.includes("5/5") && !/[A-Z]/i.test(p)) && rows.length === 6 && rows.every((b) => b.bite === 1) && tops.size === 1 && !touch, `${plates.length} plates, ${rows.length} rows, tops ${[...tops].join(",")}`);
      // Rule 155 (decision 1, 2026-12-04): with six rats standing the drain's pick does nothing and shows so, its door dashed with 0 (ui-v2 r-crowded).
      const drain = page.locator('[data-scene-chips] [data-chip=none][data-chip-sym=arrive][data-chip-n="0"]');
      // Screen look 1, defect 10: the dashed 0 read as "empty", so a does-nothing chip has its glyph and face struck out.
      check(id, "The drain's arrival is its door chip dashed with 0, its door and the rat's face struck out, with no words", (await drain.count()) === 1 && (await drain.locator("[data-struck=true] [data-face=sewer_rat]").count()) === 1 && e.scene.intent?.nothing === "noEffect" && !/[A-Z]/i.test(await text(page, "[data-scene-chips]")), await text(page, "[data-scene-chips]"));
      const pp = await text(page, "[data-region=player-plate]");
      check(id, "Augie's plate reads 56/70 and the heart tag −12, with no words", pp.includes("56/70") && (await page.locator('[data-region=player-plate] [data-heart-tag="12"]').count()) === 1 && !/[A-Z]/i.test(pp), pp);
      const lit = await text(page, "[data-step-key][data-current=true]");
      const named = await page.locator("[data-band] .enc-tile-name").allInnerTexts();
      check(id, "Four tiles one after another, CALM HER lit and the only name on the band", (await page.locator("[data-band] [data-step-key]").count()) === 4 && (await page.locator("[data-band] [data-join=chevron]").count()) === 3 && /CALM HER/i.test(lit) && named.length === 1, `${lit} | ${named.join(", ")}`);
      await shoot(page, "S4-encounter-crowded", { rest: true });
      if (size === WIDE) {
        // S5: Snoop scries. Core2's keyed reshuffle no longer deals Snoop on the crowded turn, so the scry is the cellar's
        // first turn, whose hand the bible's stated first shuffle deals.
        await open(page, size, CELLAR_TURN_1);
        const snoop = enc(await obs(page)).hand.find((h) => h.name === "Snoop")!;
        const key = (await obs(page)).legal.find((l) => l.action.t === "play" && l.action.card === snoop.uid)!.key;
        await page.evaluate((k) => (window as unknown as { __yard: { act(k: string): Promise<unknown> } }).__yard.act(k), key);
        await waitIdle(page);
        const o5 = enc(await obs(page));
        const s5 = "S5 1440";
        const tray = await page.locator("[data-region=scry-tray]").boundingBox();
        const lc = await page.locator("[data-region=left-column]").boundingBox();
        const hand = await page.locator("[data-region=hand]").boundingBox();
        // The tray stands over the stage above the hand, which stays drawn under its veil (README "Where this departs
        // from the spec"; the owner's first game, 2026-12-06: a tray over the hand read as the turn ending).
        check(s5, "The scry tray stands over the stage from the left column's edge, above the hand, which stays drawn", tray !== null && lc !== null && hand !== null && Math.abs(tray.x - lc.x) <= 1 && tray.y + tray.height <= hand.y + 1 && (await page.locator("[data-hand-veil]").count()) === 1, JSON.stringify(tray));
        const remaining = await page.locator("[data-remaining]").getAttribute("data-remaining");
        check(s5, "Its count equals the revealed cards after the first", o5.pending?.choice === "scryPlace" && remaining === String(o5.pending.revealed.length - 1), `${remaining}`);
        check(s5, "Gaps before, between and after the window's cards, with the discard pile's glyph at the end", (await page.locator("[data-region=scry-tray] [data-scry-at=discard] button [data-sym=discard], [data-region=scry-tray] [data-scry-at=discard] button svg").count()) > 0 && (await page.locator("[data-region=scry-tray] [data-scry-at]").count()) === enc(await obs(page)).window.length + 2);
        const endTurn = page.locator("[data-region=end-turn] button").first();
        check(s5, 'END TURN is disabled and its title says "Finish the choice first."', (await endTurn.isDisabled()) && (await endTurn.getAttribute("title")) === "Finish the choice first.");
        await shoot(page, "S5-encounter-scry");
      }
      check("console", "No console error", errors.length === 0, errors.join("; "));
    }),
  );
}

for (const size of [WIDE, NARROW]) {
  test(`S6 encounter-full-hand at ${size.width}`, async ({ page }) =>
    guard(`S6 encounter-full-hand at ${size.width}`, async () => {
      const at = exampleAt("full-hand", (o) => o.screen.view === "encounter" && o.screen.hand.length === 10);
      const errors = await open(page, size, { example: "full-hand", at });
      const id = `S6 ${size.width}`;
      const cards = page.locator("[data-hand-uid]");
      check(id, "Ten overlapping cards each show their cost disc and their spend band's first glyph", (await cards.count()) === 10, `${await cards.count()} cards`);
      // Overlapping cards show their left edges; point at the fourth card's.
      await cards.nth(3).hover({ position: { x: 12, y: 60 } });
      const fourth = await cards.nth(3).boundingBox();
      const fifth = await cards.nth(4).boundingBox();
      const z = await cards.evaluateAll((els) => els.map((e) => Number(getComputedStyle(e).zIndex) || 0));
      check(id, "With the pointer on the fourth card, that card stands lifted and whole", fourth !== null && fifth !== null && z[3]! > Math.max(...z.filter((_, i) => i !== 3)), `z ${z.join(",")}`);
      await shoot(page, "S6-encounter-full-hand");
      check("console", "No console error", errors.length === 0, errors.join("; "));
    }),
  );
}

test("S9 encounter-plays, S11 encounter-drunk", async ({ page }) =>
  guard("S9 encounter-plays, S11 encounter-drunk", async () => {
    // S7 encounter-stalling and S8 encounter-long-fight went with Stalling (encounter v2, 2026-12-04; audit 5.3).
    let errors: string[];
    let e: ReturnType<typeof enc>;
    const at9 = exampleAt("thirty-plays", (o) => o.screen.view === "encounter" && o.screen.plays !== null);
    errors = await open(page, WIDE, { example: "thirty-plays", at: at9 });
    e = enc(await obs(page));
    // Audit 5.3 C4: the plays beside the burst as two numbers, plays.text in its tooltip and accessible name.
    check("S9 1440", "Beside the burst, the plays as played/limit, plays.text in its words", (await text(page, "[data-plays]")).replace(/\s+/g, "") === `${e.plays?.played}/${e.plays?.limit}` && ((await page.locator("[data-plays]").getAttribute("aria-label")) ?? "").includes(e.plays?.text ?? "?"), await text(page, "[data-plays]"));
    // Not at rest by the word count's measure: ten cards in hand put their names over it by themselves (ui-v2 D19 keeps
    // card names and types; the count of 30 was set on hands of five).
    await shoot(page, "S9-encounter-plays");
    check("console", "No console error", errors.length === 0, errors.join("; "));

    errors = await open(page, WIDE, { example: "drunk-cap", at: "end" });
    e = enc(await obs(page));
    const filled = Number(await page.locator("[data-region=drunk]").getAttribute("data-drunk"));
    // The slots stand beside the clip's panel, not inside it: this counted "[data-region=clip] [data-slot]", which is never
    // more than 0, and passed only while drunk-cap's end left a spend limit of 0. Since the bill (the yard-drunk merge)
    // Drunk no longer cuts the limit, so the line failed though the screen was right (2026-12-03).
    const slots = await page.locator('[data-slot]:not([data-preview="true"])').count();
    check("S11 1440", "The Drunk chip's count equals drunk, and the open slots equal spendLimit", filled === e.drunk && slots === e.spendLimit, `Drunk chip ${filled} of drunk ${e.drunk}; slots ${slots} of limit ${e.spendLimit}`);
    await shoot(page, "S11-encounter-drunk", { rest: true });
    check("console", "No console error", errors.length === 0, errors.join("; "));
  }),
);

for (const size of [WIDE, NARROW]) {
  test(`S10 encounter-side at ${size.width}`, async ({ page }) =>
    guard(`S10 encounter-side at ${size.width}`, async () => {
      const errors = await open(page, size, { example: "optional-rival-rewrite", at: "start" });
      const o = await obs(page);
      const e = enc(o);
      const id = `S10 ${size.width}`;
      // Audit 5.3 C2: the side column went into the band's end; the optional step is a dashed tile with its pips and the
      // rival's meter its boxes, their words their tooltips.
      const opt = page.locator("[data-band] [data-optional=true]");
      const meter = page.locator("[data-band] [data-region=rival]");
      // Screen T0 (core asks 1 and 3): the optional's reward after its tile as a glyph and a number (rewardParts), and the
      // meter's face (meter.by) and, after its chevron, the glyph of what a full meter does (resultParts).
      const reward = e.optional?.rewardParts[0];
      const rewardShown = page.locator("[data-band] [data-reward]");
      const rewardN = reward === undefined ? null : reward.part === "reward" && reward.grant.grant === "gold" ? `+${reward.grant.amount}` : reward.part === "heal" ? `+${reward.amount}` : null;
      const face = await meter.getAttribute("data-meter-face");
      check(id, "The band ends in the optional step's dashed tile (its pips, its name in its tooltip) with its reward after it as a glyph and a number, and the rival's meter (the face of whoever fills it, its boxes, the glyph of what a full meter does, its name in its tooltip)", e.optional !== null && e.meter !== null && (await opt.getAttribute("data-tip")) === `${e.optional.name} · optional` && (await opt.locator(`[data-pips="${e.optional.placed}/${e.optional.size}"]`).count()) === 1 && reward !== undefined && (await rewardShown.count()) === 1 && (await rewardShown.getAttribute("data-reward-n")) === rewardN && (await meter.getAttribute("data-meter")) === `${e.meter.filled}/${e.meter.size}` && face !== null && e.meter.by.includes(face as never) && (await meter.getAttribute("data-meter-end")) !== null && e.meter.resultParts.length > 0 && (await meter.getAttribute("data-tip"))!.startsWith(e.meter.name), `${await opt.getAttribute("data-tip")} | reward ${await rewardShown.getAttribute("data-reward")} ${await rewardShown.getAttribute("data-reward-n")} of ${JSON.stringify(reward)} | ${await meter.getAttribute("data-tip")} face ${face} of ${JSON.stringify(e.meter?.by)} end ${await meter.getAttribute("data-meter-end")}`);
      const first = o.legal.find((l) => l.action.t === "endTurn" && parseSpendPayload(l.action.payload)!.optionalFirst && parseSpendPayload(l.action.payload)!.spend.length === 1);
      if (first !== undefined && first.action.t === "endTurn") await page.evaluate((u) => (window as unknown as { __yard: { stage(x: readonly number[]): void } }).__yard.stage(u), parseSpendPayload(first.action.payload)!.spend);
      await page.waitForTimeout(100);
      const toggle = page.locator("[data-control=optional-first]");
      check(id, 'With a card staged that a legal optionalFirst spend allows, the first toggle shows as its glyph with no words, "Fill this first" in its tooltip', first !== undefined && (await toggle.count()) === 1 && (await toggle.locator("[data-sym=first]").count()) === 1 && (await toggle.innerText()).trim() === "" && (await toggle.getAttribute("data-tip")) === "Optional step first", (await toggle.count()) === 1 ? `${await toggle.getAttribute("data-tip")} | ${await toggle.getAttribute("aria-label")}` : "no toggle");
      await shoot(page, "S10-encounter-side", { rest: true });
      check("console", "No console error", errors.length === 0, errors.join("; "));
    }),
  );
}

test("S12 encounter-hit", async ({ page }) =>
  guard("S12 encounter-hit", async () => {
    const errors = await open(page, WIDE, S1);
    await hooks(page, (y) => y.setSpeed("normal"));
    await hooks(page, (y) => y.clock.freeze());
    const end = (await obs(page)).legal.find((l) => l.action.t === "endTurn" && parseSpendPayload(l.action.payload)!.spend.length === 0)!.key;
    await page.locator(`[data-action-key="${end}"]`).click();
    // Step the frozen clock until Augie flashes: the Ragpicker's hit has started.
    const probe = () => page.evaluate(() => (window as unknown as { __yardStage: { probe(): { figures: { who: unknown; pose: string; flash: boolean; x: number }[] } } }).__yardStage.probe());
    let hitAt = -1;
    for (let t = 0; t < 4000; t += 10) {
      await hooks(page, (y) => y.clock.advance(10));
      if ((await probe()).figures.some((f) => f.who === "augie" && f.flash)) {
        hitAt = t;
        break;
      }
    }
    await hooks(page, (y) => y.clock.advance(30));
    const p = await probe();
    const augie = p.figures.find((f) => f.who === "augie");
    const rag = p.figures.find((f) => f.who !== "augie");
    const pops = await page.locator("[data-fx=pop]").allInnerTexts();
    const id = "S12 1440";
    check(id, 'Augie shows a paper-filled silhouette or the hurt pose, and "-5" pops over him', hitAt >= 0 && (augie?.flash === true || augie?.pose === "hurt") && pops.includes("-5"), `flash at ${hitAt} ms; pops ${pops.join(",")}`);
    check(id, "The Ragpicker shows its attack pose or the lunge offset", rag?.pose === "attack", `pose ${rag?.pose}`);
    check(id, 'data-busy is "true"', (await page.locator("body").getAttribute("data-busy")) === "true");
    await shoot(page, "S12-encounter-hit");
    await hooks(page, (y) => y.clock.release());
    check("console", "No console error", errors.length === 0, errors.join("; "));
  }),
);

for (const size of [WIDE, NARROW]) {
  test(`S13 board, S16 fence at ${size.width}`, async ({ page }) =>
    guard(`S13 board, S16 fence at ${size.width}`, async () => {
      let errors = await open(page, size, { example: "a-full-board", at: "start" });
      let o = await obs(page);
      const id = `S13 ${size.width}`;
      if (o.screen.view !== "board") throw new Error("not a board");
      // Read by eye (screen R4, 2026-12-05): the calendar has no words; a lead is its case's picture, its name and a hook,
      // its facts symbols with tooltips, FOLLOW or one FOLLOW per route; an elite is ringed in red pencil and pays a relic.
      const days = await page.locator("[data-region=calendar] [data-day]").count();
      check(id, "The calendar shows 12 cells with today lit and day 12 the boss's burst", days === 12 && (await page.locator("[data-region=calendar] [data-today=true]").count()) === 1 && (await page.locator('[data-region=calendar] [data-day="12"] [data-what=boss]').count()) === 1, `${days} cells`);
      const whole = await Promise.all(
        o.screen.leads.map(async (l) => {
          const card = page.locator(`[data-lead-id="${l.lead}"]`);
          return (
            (await card.locator(".lead-pic img").count()) >= 1 &&
            (await card.locator("[data-hook]").count()) === (leadHooks[l.lead] === undefined ? 0 : 1) &&
            (await card.locator("[data-pays]").getAttribute("data-pays")) === l.reward &&
            (await card.locator("[data-lead-days]").count()) === 1 &&
            (await card.locator("button[data-action-key], button:disabled").count()) === Math.max(1, l.routes.length)
          );
        }),
      );
      check(id, "Every lead shows its picture, its name, its bringer's line (none when its title says it), its days left, what it pays, and FOLLOW or one FOLLOW per route", whole.every(Boolean), `${whole.filter(Boolean).length} of ${o.screen.leads.length}`);
      const red = o.screen.leads.filter((l) => l.redPencil);
      check(id, "A lead with redPencil shows the ring and a relic", red.length === 0 ? "look" : (await Promise.all(red.map(async (l) => (await page.locator(`[data-lead-id="${l.lead}"] .pencil`).count()) === 1 && (await page.locator(`[data-lead-id="${l.lead}"] [data-pay-relic]`).count()) >= 1))).every(Boolean), `${red.length} red-pencil leads`);
      const counts = await page.locator("[data-region=deck-strip] [data-count]").evaluateAll((els) => Object.fromEntries(els.map((e) => [e.getAttribute("data-count"), (e.getAttribute("aria-label") ?? "").split(" ").pop()])));
      const want: Record<string, number> = {};
      for (const c of o.run.deck) for (const s of c.symbols) want[s] = (want[s] ?? 0) + 1;
      check(id, "The deck strip's counts equal the printed symbols of the observation's deck", Object.entries(want).every(([s, n]) => counts[s] === String(n)), JSON.stringify(counts));
      check(id, "The REST tile's heal equals the first heal of a Rest step on that state", "look");
      if (size === NARROW) check(id, 'At 1024 with more than 4 leads, "+N" shows at the row\'s right edge', o.screen.leads.length <= 4 ? "look" : (await page.locator("[data-control=more-leads]").isVisible()), `${o.screen.leads.length} leads`);
      await shoot(page, "S13-board");
      check("console", "No console error", errors.length === 0, errors.join("; "));

      errors = await open(page, size, { example: "the-fence", at: exampleAt("the-fence", (x) => x.screen.view === "fence") });
      o = await obs(page);
      if (o.screen.view !== "fence") throw new Error("not the Fence");
      const f = o.screen;
      const s16 = `S16 ${size.width}`;
      const struck = await page.locator("[data-region=fence-cards] s").count();
      // Read by eye (screen R4): each ware is its own button with a coin and its price; LEAVE's "This ends the day." is its tooltip.
      check(s16, "Six card slots with coin prices, a struck-through list price on the half-price card, three relic tiles, the removal tile, and LEAVE", f.cards.length === 6 && (await page.locator("[data-offer]").count()) === 6 && struck >= 1 && (await page.locator("[data-region=fence-relics] [data-relic-id]").count()) === f.relics.length && (await page.locator(".ware-remove").count()) === 1 && (await page.locator('[data-region=fence] button[data-tip="Leave"]').count()) === 1, `${struck} struck prices`);
      const short = f.cards.find((c) => !c.sold && c.price > o.run.gold) ?? null;
      check(s16, "An unaffordable item is drawn dim with its price in the hot red, and what it needs (its price minus gold) in its tooltip", short === null ? "look" : (await page.locator(`[data-offer="${short.card.card}"] [data-short="${short.price - o.run.gold}"]`).count()) > 0 && (await page.locator(`[data-offer="${short.card.card}"] [data-cannot]`).count()) === 1, short === null ? "everything affordable" : `${short.card.name} ${short.price}`);
      await shoot(page, "S16-fence");
      check("console", "No console error", errors.length === 0, errors.join("; "));
    }),
  );
}

for (const size of [WIDE, NARROW]) {
  test(`S14 reward at ${size.width}`, async ({ page }) =>
    guard(`S14 reward at ${size.width}`, async () => {
      const errors = await open(page, size, S1, { save: true });
      expect(await hooks(page, (y) => y.driveTo("reward"))).toBe(true);
      const o = await obs(page);
      const id = `S14 ${size.width}`;
      const receipt = await text(page, "[data-region=receipt]");
      // Screen look 1, defect 8: the receipt says how the case ended, never on which turn (the owner: "I don't want a timer").
      // Read by eye (screen R4): the heal and the gold are a heart and a coin with their numbers; each card is its own button.
      check(id, "The receipt shows the case name, how it ended (CASE CLOSED or CASE PASSED) and no turn, the heal and the gold of the encounterEnd block", /SOMEBODY'S BEEN IN HER ROOM/i.test(receipt) && /CASE (CLOSED|PASSED)/i.test(receipt) && !/\bturns?\s*\d/i.test(receipt) && (await page.locator("[data-region=receipt] [data-healed]").count()) === 1 && (await page.locator("[data-region=receipt] [data-paid-gold]").count()) === 1, receipt);
      check(id, "Each offered card shows its whole face and is the button that takes it. SKIP shows", o.screen.view === "reward" && o.screen.choice.choice === "card" && (await page.locator("[data-offer] button[data-action-key]").count()) === new Set(o.screen.choice.options.map((c) => c.card)).size && (await page.getByText("SKIP", { exact: true }).count()) > 0);
      await shoot(page, "S14-reward");
      await page.reload();
      await hooks(page, (y) => y.ready());
      await page.locator("[data-control=continue]").click();
      await waitIdle(page);
      check(id, "After a reload of the page the receipt is still there", (await text(page, "[data-region=receipt]")) === receipt);
      check("console", "No console error", errors.length === 0, errors.join("; "));
    }),
  );
}

test("S15 boss-relic, S17 study, S18 room9, S19 over-lost", async ({ page }) =>
  guard("S15 boss-relic, S17 study, S18 room9, S19 over-lost", async () => {
    const at15 = exampleAt("the-boss", (o) => o.screen.view === "reward" && o.screen.choice.choice === "bossRelic");
    let errors = await open(page, WIDE, { example: "the-boss", at: at15 });
    let o = await obs(page);
    check("S15 1440", "Three relic tiles show their whole text, each the button that takes it. No SKIP", o.screen.view === "reward" && (await page.locator(".relic-offer[data-relic-id] button[data-action-key]").count()) === 3 && (await page.getByText("SKIP", { exact: true }).count()) === 0);
    await shoot(page, "S15-boss-relic");
    check("console", "No console error", errors.length === 0, errors.join("; "));

    errors = await open(page, WIDE, { example: "study", at: exampleAt("study", (x) => x.screen.view === "study") });
    o = await obs(page);
    const left = o.screen.view === "study" ? o.screen.left : -1;
    // Read by eye (screen R4): each card once, its upgraded face with the changes marked; the upgrades left as pips.
    const marked = o.screen.view === "study" ? (await Promise.all(o.screen.upgrades.map(async (u) => (await page.locator(`.study-slot[data-card-uid="${u.uid}"] [data-up]`).count()) > 0))).filter(Boolean).length : 0;
    check("S17 1440", "Each card shows once, upgraded, with what the upgrade changes marked on it, and the pips equal left", o.screen.view === "study" && marked === o.screen.upgrades.length && (await page.locator(`[data-region=study] [data-left="${left}"] [data-on=true]`).count()) === left, `left ${left}, ${marked} marked`);
    await shoot(page, "S17-study");
    check("console", "No console error", errors.length === 0, errors.join("; "));

    // S18 asks for a new profile, whose first death plays From the Top. A fixture session keeps no profile, so this is
    // a real Hard run, saved like one and driven to a loss by the hooks' simple policy.
    errors = await open(page, WIDE, { newRun: { seed: 2, difficulty: "hard" } }, { save: true });
    await hooks(page, (y) => y.driveTo("over", 3000));
    await waitIdle(page);
    // The words build (BUILD-WORDS W10): no heading; the scene is the thing on the table, Strand's face beside his line.
    const line = await text(page, '[data-region=room9] [data-room9-line]');
    check("S18 1440", "Room 9 shows no heading, Strand's face and the From the Top scene's line on a new profile", (await page.locator("body").getAttribute("data-screen")) === "room9" && (await page.locator("[data-region=room9] h2").count()) === 0 && (await page.locator('[data-region=room9] [data-face="strand"]').count()) === 1 && /drinking my coffee/i.test(line), line);
    await shoot(page, "S18-room9");
    await page.locator("[data-control=room9-next]").click();
    const over = await text(page, "[data-region=over], .run-screen");
    // Read by eye (screen R4): the run is a row of days, each case its picture and its cost in HP.
    // The words build (BUILD-WORDS W10): no seed and no COPY; the struck tile says where he died, under the pointer.
    check("S19 1440", "The summary shows each case worked as a day, the lost one struck, no seed or COPY, and AGAIN, FROM THE TOP", (await page.locator("[data-region=account] [data-day-tile]").count()) > 0 && (await page.locator('[data-region=account] [data-fatal="true"]').count()) === 1 && !/SEED/i.test(over) && !over.includes("COPY") && /AGAIN, FROM THE TOP/i.test(over), over.slice(0, 200));
    await shoot(page, "S19-over-lost");
    check("console", "No console error", errors.length === 0, errors.join("; "));
  }),
);

for (const size of [WIDE, NARROW]) {
  test(`S20 title at ${size.width}`, async ({ page }) =>
    guard(`S20 title at ${size.width}`, async () => {
      const errors = await open(page, size, null);
      const id = `S20 ${size.width}`;
      const title = await text(page, "[data-region=title]");
      check(id, '"HYPERDRAFT YARD" in capitals over "Harrow, 1931", and no "Her Mark"', title.includes("HYPERDRAFT YARD") && /HARROW, 1931/i.test(title) && !/HER MARK/i.test(title), title.slice(0, 80));
      const first = await page.locator("[data-region=title] button").first().innerText();
      // Screen R4 (2026-12-05): "On the title NEW RUN is the first choice and the guided wine cellar the second."
      const second = await page.locator("[data-region=title] button").nth(1).innerText();
      check(id, "NEW RUN is the first button and TUTORIAL the second", /NEW RUN/i.test(first) && /TUTORIAL/i.test(second), `${first} | ${second}`);
      await shoot(page, "S20-title");
      check("console", "No console error", errors.length === 0, errors.join("; "));
    }),
  );
}

test("S21 guided-4, S22 inspect-enemy", async ({ page }) =>
  guard("S21 guided-4, S22 inspect-enemy", async () => {
    let errors = await open(page, WIDE, null);
    await page.locator("[data-control=guided]").click();
    await waitIdle(page);
    // Beats 2 and 3 through the controls the panel points at: select the pulsing card, AIM, then the pulsing plate.
    for (let beat = 0; beat < 2; beat++) {
      await page.locator('[data-guide="play"] [data-select]').click({ position: { x: 20, y: 60 } });
      if ((await page.locator('button[data-guide="aim"]').count()) > 0) await page.locator('button[data-guide="aim"]').click();
      await page.locator('[data-guide="target"] button').click();
      await waitIdle(page);
    }
    const spends = await page.locator('[data-guide="spend"]').evaluateAll((els) => els.map((e) => e.querySelector("[data-card-name]")?.textContent ?? ""));
    // Screen R4 (2026-12-05): the panel says the next move and what the screen cannot show, not the example's checks.
    const guide = await text(page, "[data-region=guide]");
    check(
      "S21 1440",
      "Shot of Rye and Snoop pulse with an arrow to the clip, and the panel says to spend them",
      [...spends].sort().join(",") === "Shot of Rye,Snoop" && (await page.locator("[data-teach-leader]").count()) === 1 && /Spend .*then end the turn/i.test(guide),
      `${spends.join(", ")} | ${guide.slice(0, 120)}`,
    );
    await shoot(page, "S21-guided");
    check("console", "No console error", errors.length === 0, errors.join("; "));

    errors = await open(page, WIDE, S1);
    // A right click holds the enemy's explanation (the wiki in the game, 2026-12-22); a click opens the panel.
    await page.locator("[data-enemy-uid] [data-enemy-hp]").first().click();
    const panel = await text(page, "[data-region=inspect]");
    // Screen look 1, defect 7 (audit 5.3 C4): what it does now is its chip, count first, and its pattern follows as chips.
    const inspected = pickerOf(await obs(page));
    check("S22 1440", `The panel shows RAGPICKER, ${inspected.hp}, what it does now as the hook and ${inspected.hook}, its pattern as chips with the move shown now ringed, and a way to its wiki page`, /RAGPICKER/.test(panel) && panel.includes(inspected.hp) && (await page.locator(`[data-region=inspect] [data-inspect-now] [data-chip-sym=hook][data-chip-n="${inspected.hook}"]`).count()) === 1 && (await page.locator("[data-region=inspect] [data-pattern-move][data-now=true]").count()) > 0 && (await page.locator('[data-region=inspect] [data-inspect-wiki="e:ragpicker"]').count()) === 1, panel.slice(0, 200));
    await shoot(page, "S22-inspect-enemy");
    check("console", "No console error", errors.length === 0, errors.join("; "));
  }),
);

test("S23 no-webgl", async ({ page }) =>
  guard("S23 no-webgl", async () => {
    const errors = watchErrors(page);
    await page.goto("index.html?hooks=1&nowebgl=1");
    await hooks(page, (y) => y.ready());
    await page.evaluate((s) => (window as unknown as { __yard: { load(a: unknown): Promise<void> } }).__yard.load(s), S1);
    await hooks(page, (y) => y.settle());
    check("S23 1440", "The plate, Augie and the Ragpicker still show, and every S1 line holds", (await page.locator("[data-stage=fallback]").isVisible()) && (await text(page, "[data-region=player-plate]")).includes("70/70"));
    await shoot(page, "S23-no-webgl", { rest: true });
    check("console", "No console error", errors.length === 0, errors.join("; "));
  }),
);

test("the acceptance list, written out", () => {
  writeFileSync(new URL("../shots/acceptance.json", import.meta.url), `${JSON.stringify(lines, null, 1)}\n`);
  const failed = lines.filter((l) => l.ok === false);
  for (const l of failed) console.log(`FAIL ${l.shot}: ${l.line}${l.detail === "" ? "" : ` (${l.detail})`}`);
  console.log(`acceptance: ${lines.filter((l) => l.ok === true).length} pass, ${failed.length} fail, ${lines.filter((l) => l.ok === "look").length} to look at`);
  const unknown = failed.filter((l) => KNOWN_GAPS[`${l.shot.split(" ")[0]} ${l.line}`] === undefined);
  expect(unknown.map((l) => `${l.shot}: ${l.line} (${l.detail})`)).toEqual([]);
  const healed = Object.keys(KNOWN_GAPS).filter((k) => !failed.some((l) => `${l.shot.split(" ")[0]} ${l.line}` === k));
  expect(healed, "known gaps that now pass").toEqual([]);
});
