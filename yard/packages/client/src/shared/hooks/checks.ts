// The graphics loop's checks (loops/README.md, `pnpm gfx`): what the browser specs used to hold a state to after
// playing to it, run in the page on a state loaded from a frame. Each check reads the page as drawn (the DOM's boxes,
// the stage's probe) against the observation, and returns its problems as sentences; none is a pass. Each names the
// spec test it came from (notes/loops-gfx.notes.md lists where every test went).
//
// Loaded on demand by `__yard.check()` (test-hooks.ts), so a player's page never fetches it.

import { PAINTED_IN, WAITING_FIGURES } from "../../assets/cast.ts";
import type { EncounterView, Mark, Observation } from "@yard/core";
import type { Snapshot, Store } from "../app/store.ts";
import { artStatus, assetErrors, catalogRow, rainsOn } from "../assets/resolve.ts";
import { triangleMeetsRect } from "../layout/screens.ts";
import type { ErrorMark } from "./test-hooks.ts";
import { consoleErrors } from "./test-hooks.ts";
import type { RunScreenKind, WordCount } from "./words.ts";
import { MAX_AT_REST, atRest, countWords, runTarget, runWords } from "./words.ts";
import { CUTSCENE_REGIONS } from "../facts.ts";
import type { StageProbe } from "../../stage/app.ts";
import { STAGE_CAPS } from "../../stage/resolution.ts";
import { figureIn } from "../assets/figure-in.ts";
import { parseSpendPayload } from "@yard/core";

type Box = { readonly x: number; readonly y: number; readonly w: number; readonly h: number };
type Figure = StageProbe["figures"][number];

/** What one check found: its name and its problems. */
export type CheckResult = { readonly check: string; readonly problems: readonly string[] };

export type CheckReport = {
  /** The screen the page shows (`body[data-screen]`). */
  readonly screen: string;
  readonly results: readonly CheckResult[];
  /** The words counted, for the report. */
  readonly words: { readonly atRest: number; readonly screen: number; readonly cards: number; readonly rules: number; readonly line: number };
};

export type CheckOpts = {
  /** Hold the heart tag to the health the observation says an empty end of turn takes (rule 154). */
  readonly heart?: boolean;
  /** Stage the largest legal spend and hold the band's ghost pips to where the session's plan lands it. */
  readonly ghosts?: boolean;
  /** Stage every legal spend in turn and hold the line, its tail and what stands off the fight line to each. */
  readonly staged?: boolean;
  /** False to leave the words uncounted (a drawer open over the title is read by its own rules, not the title's). */
  readonly words?: boolean;
};

const cross = (a: Box, b: Box): boolean => a.x < b.x + b.w && b.x < a.x + a.w && a.y < b.y + b.h && b.y < a.y + a.h;
/** Two boxes overlap by more than `slack` pixels each way. */
const meets = (a: Box, b: Box, slack: number): boolean => a.x < b.x + b.w - slack && b.x < a.x + a.w - slack && a.y < b.y + b.h - slack && b.y < a.y + a.h - slack;
const markX = (m: Mark): number => (typeof m === "number" ? m : m.x);
const markLift = (m: Mark): number => (typeof m === "number" ? 0 : m.lift);
const frame = (): Promise<void> => new Promise((r) => requestAnimationFrame(() => r()));

/** The app box: its offset on the page and its scale (the app is drawn at its design size and scaled to the window). */
function appBox(): { readonly x: number; readonly y: number; readonly k: number; readonly w: number; readonly h: number } | null {
  const el = document.querySelector<HTMLElement>("[data-region=app]");
  if (el === null) return null;
  const r = el.getBoundingClientRect();
  return { x: r.x, y: r.y, k: r.width / el.offsetWidth, w: el.offsetWidth, h: el.offsetHeight };
}

/** An element's box in the design box's pixels (the stage's canvas pixels). */
function box(el: Element): Box {
  const a = appBox()!;
  const r = el.getBoundingClientRect();
  return { x: (r.x - a.x) / a.k, y: (r.y - a.y) / a.k, w: r.width / a.k, h: r.height / a.k };
}

/** A box with everything drawn out of it (a by-then mark over a number's corner, a rider). */
function wholeBox(el: Element): Box {
  const rs = [el, ...el.querySelectorAll("*")].map(box).filter((r) => r.w > 0 && r.h > 0);
  const x0 = Math.min(...rs.map((r) => r.x));
  const y0 = Math.min(...rs.map((r) => r.y));
  return { x: x0, y: y0, w: Math.max(...rs.map((r) => r.x + r.w)) - x0, h: Math.max(...rs.map((r) => r.y + r.h)) - y0 };
}

const shown = (el: Element): boolean => getComputedStyle(el).visibility !== "hidden" && (el as HTMLElement).checkVisibility?.({ visibilityProperty: true, opacityProperty: true }) !== false;
const all = (sel: string): Element[] => [...document.querySelectorAll(sel)].filter(shown);

function probe(): StageProbe | null {
  return (globalThis as { __yardStage?: { probe(): StageProbe } }).__yardStage?.probe() ?? null;
}

/**
 * The stage's canvas holds as many pixels as it covers on the screen, up to what the art holds (stage/resolution.ts):
 * one drawn for another window size is stretched over its box (screen look 5, defect 3: 22 photographs drew the stage
 * about 1.25 times too large and passed).
 */
function canvasSize(): string[] {
  const c = document.querySelector<HTMLCanvasElement>("[data-region=backdrop] canvas");
  if (c === null) return [];
  const r = c.getBoundingClientRect();
  // The phone form caps lower (resolution.ts); the app's root says which form drew it.
  const cap = STAGE_CAPS[document.querySelector("[data-region=app]")?.getAttribute("data-form") === "phone" ? "phone" : "desk"].pixi;
  const w = Math.min(r.width * devicePixelRatio, c.clientWidth * cap);
  const h = Math.min(r.height * devicePixelRatio, c.clientHeight * cap);
  return Math.abs(c.width - w) > 1.5 || Math.abs(c.height - h) > 1.5 ? [`the stage is drawn at ${c.width} by ${c.height} into ${Math.round(w)} by ${Math.round(h)} pixels`] : [];
}

/** Whether a point lies inside a polygon: even-odd. */
const inside = (poly: readonly { readonly x: number; readonly y: number }[], p: { readonly x: number; readonly y: number }): boolean =>
  poly.reduce((acc, a, i) => {
    const b = poly[(i + 1) % poly.length]!;
    return a.y > p.y !== b.y > p.y && p.x < a.x + ((p.y - a.y) / (b.y - a.y)) * (b.x - a.x) ? !acc : acc;
  }, false);

// ---------------------------------------------------------------------------
// Every screen

/** Console errors, uncaught errors and art keys that failed since the frame loaded (every spec's `expect(errors).toEqual([])`). */
function errors(store: Store, since: ErrorMark): string[] {
  return [...consoleErrors.slice(since.console), ...store.errors.slice(since.store), ...store.timeline.errors.slice(since.timeline), ...assetErrors.slice(since.asset)];
}

/** Every control on the screen stands inside the window (faces.spec's Fence at 1280; seams' controls). */
function offScreen(): string[] {
  const out: string[] = [];
  for (const el of all("button, [data-control], a[href]")) {
    const r = el.getBoundingClientRect();
    if (r.width === 0 || r.height === 0 || el.closest("[data-gallery], [data-scroll]") !== null) continue;
    let scroller = false;
    for (let e = el.parentElement; e !== null; e = e.parentElement) {
      const s = getComputedStyle(e);
      if (/(auto|scroll)/.test(s.overflowX + s.overflowY)) scroller = true;
    }
    if (scroller) continue;
    if (r.left < -1 || r.top < -1 || r.right > innerWidth + 1 || r.bottom > innerHeight + 1) out.push(`"${(el.textContent ?? el.getAttribute("aria-label") ?? "").trim().slice(0, 30)}" stands off the window (${Math.round(r.left)},${Math.round(r.top)} to ${Math.round(r.right)},${Math.round(r.bottom)})`);
  }
  return out;
}

/**
 * The controls that move the game on (`data-move-on`: END TURN, a scry's or a hand choice's DONE, SKIP, a relic, LEAVE,
 * Study's DONE, FOLLOW, the map's and the file's way back, the office door (the wall's map while somebody sells at the door), a passage's page, a day off's BACK and
 * REST, the summary's AGAIN and TITLE, Room 9's GO ON) stand whole inside the window and nothing covers them: their
 * middle and four points near their corners are theirs. Only those a press would send count: an enabled one, not
 * under a screen drawn over it (`inert`), and none while a press-anywhere card covers the screen (an act's card, a
 * beat's panel, a case's card, the opening). The owner, 2026-12-06 (BRIEF 5.12): "The side button to move on
 * sometimes was clipped."
 */
export function moveOn(): string[] {
  // A card or a cutscene over the screen takes a press anywhere (rule 186's beats among them: a cutscene, the heal).
  if (document.querySelector('[data-region="act-card"], [data-region="beat-panel"], [data-region="prologue"], [data-region="cutscene"], [data-region="heal"]') !== null) return [];
  const out: string[] = [];
  const shown = all("[data-move-on]").filter((el) => !(el as HTMLButtonElement).disabled && el.closest("[inert]") === null && (el as HTMLElement).checkVisibility({ visibilityProperty: true }));
  for (const el of shown) {
    const name = el.getAttribute("data-move-on");
    const r = el.getBoundingClientRect();
    if (r.width < 1 || r.height < 1) continue;
    if (r.left < -0.5 || r.top < -0.5 || r.right > innerWidth + 0.5 || r.bottom > innerHeight + 0.5) {
      out.push(`${name} stands outside the window (${Math.round(r.left)},${Math.round(r.top)} to ${Math.round(r.right)},${Math.round(r.bottom)} in ${innerWidth} by ${innerHeight})`);
      continue;
    }
    for (const [fx, fy] of [[0.5, 0.5], [0.08, 0.15], [0.92, 0.15], [0.08, 0.85], [0.92, 0.85]] as const) {
      const hit = document.elementFromPoint(r.left + r.width * fx, r.top + r.height * fy);
      if (hit !== null && (el.contains(hit) || hit.contains(el))) continue;
      const by = hit === null ? "nothing (cut by its box)" : `<${hit.tagName.toLowerCase()}${hit.closest("[data-region]") === null ? "" : ` in ${hit.closest("[data-region]")!.getAttribute("data-region")}`}>`;
      out.push(`${name} is covered at ${Math.round(fx * 100)}%,${Math.round(fy * 100)}% by ${by}`);
      break;
    }
  }
  return out;
}

/**
 * Words cut: a card's text, a plate, a tooltip or a lead whose words run past its own box (verify-b's `clipped`,
 * helpers' leadsCut).
 */
function cut(): string[] {
  const out: string[] = [];
  for (const el of all("[data-enemy-uid], .enc-text, [role=tooltip]")) if (el.scrollHeight > el.clientHeight + 1) out.push(`"${(el as HTMLElement).innerText.slice(0, 40)}" runs past its box (${el.scrollHeight} > ${el.clientHeight})`);
  // A card's name on its face (seams.spec's Fence, faces.spec's gallery): cut when it runs past its bar.
  for (const el of all("[data-card-name]")) if (el.scrollWidth > el.clientWidth + 1 || el.scrollHeight > el.clientHeight + 1) out.push(`the card name "${(el as HTMLElement).innerText.slice(0, 30)}" is cut`);
  for (const c of all("[data-lead]")) {
    const body = c.querySelector<HTMLElement>(".lead-body");
    if (body === null) continue;
    const b = body.getBoundingClientRect();
    const past = [...c.querySelectorAll<HTMLElement>(".lead-title, .lead-hook, .lead-facts, .lead-go")].some((e) => {
      const r = e.getBoundingClientRect();
      return r.bottom > b.bottom + 1 || r.right > b.right + 1 || r.left < b.left - 1;
    });
    if (past || body.scrollHeight > body.clientHeight + 2) out.push(`the lead ${c.getAttribute("data-lead")} does not fit its card`);
  }
  return out;
}

/** A colour as the page computes it, so a token and a drawn stroke compare. */
function computed(colour: string): string {
  const probe = document.createElement("span");
  probe.style.color = colour;
  document.body.appendChild(probe);
  const c = getComputedStyle(probe).color;
  probe.remove();
  return c;
}

/**
 * Every card face carries its card's rarity (the owner, 2026-12-06, BRIEF 5.14: "Also card rarity should have a visual
 * indication. Some sort of visual indication"; shared/ui/card/rarity.tsx): its `data-rarity` is content's; an uncommon's
 * or a rare's face carries that rarity's corner, drawn and inside the face, and its frame in that rarity's ink; any
 * other carries no corner and the card's own frame. A face is the hand's and every run screen's card (`.enc-card`),
 * the compact face of the drawers, Study and the Fence's removal (`.face`), a window chip (`[data-window-index]`) and a
 * Habit's plaque in play (`[data-habit-plaque]`, the tidy look, 2026-12-06).
 */
export function rarity(store: Store): string[] {
  const out: string[] = [];
  const content = store.game.content;
  const ink = { uncommon: computed("var(--rarity-uncommon-frame)"), rare: computed("var(--rarity-rare-frame)"), none: computed("var(--card-frame)") };
  for (const face of all(".enc-card[data-card], .face[data-card], [data-window-index][data-card], [data-habit-plaque][data-card]")) {
    const card = face.getAttribute("data-card")!;
    const want = content.cards[card as keyof typeof content.cards]?.rarity ?? "special";
    const name = `${card} (${want})`;
    if (face.getAttribute("data-rarity") !== want) out.push(`${name} is drawn as ${face.getAttribute("data-rarity") ?? "no rarity"}`);
    const marks = [...face.querySelectorAll("[data-rarity-mark]")];
    const marked = want === "uncommon" || want === "rare" ? want : null;
    const frame = face.matches(".enc-card") ? face.querySelector(":scope > svg > path") : face;
    // A Habit's plaque in play (InPlayRail.tsx) wears its rarity on its sides, its top the Habit's double rule; a plain
    // one has no sides to check.
    const plaque = face.matches("[data-habit-plaque]");
    const drawn = frame === null || (plaque && marked === null) ? null : face.matches(".enc-card") ? getComputedStyle(frame).stroke : plaque ? getComputedStyle(frame).borderLeftColor : getComputedStyle(frame).borderTopColor;
    if (drawn !== null && drawn !== ink[marked ?? "none"]) out.push(`${name}'s frame is ${drawn}, not ${marked ?? "the card's own"} ink ${ink[marked ?? "none"]}`);
    if (marked === null) {
      if (marks.length > 0) out.push(`${name} carries a ${marks[0]!.getAttribute("data-rarity-mark")} corner`);
      continue;
    }
    if (marks.length !== 1 || marks[0]!.getAttribute("data-rarity-mark") !== marked) {
      out.push(`${name} carries ${marks.length === 0 ? "no corner" : marks.map((m) => m.getAttribute("data-rarity-mark")).join(", ")}`);
      continue;
    }
    const f = face.getBoundingClientRect();
    const m = marks[0]!.getBoundingClientRect();
    if (m.width < 6 || m.height < 6) out.push(`${name}'s corner is not drawn (${Math.round(m.width)} by ${Math.round(m.height)})`);
    else if (m.left < f.left - 1 || m.right > f.right + 1 || m.top < f.top - 1 || m.bottom > f.bottom + 1) out.push(`${name}'s corner stands outside its face`);
  }
  return out;
}

/** The relative luminance of an sRGB colour (WCAG 2). */
function luminance(r: number, g: number, b: number): number {
  const lin = (v: number) => {
    const c = v / 255;
    return c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
  };
  return 0.2126 * lin(r) + 0.7152 * lin(g) + 0.0722 * lin(b);
}

const ratio = (a: number, b: number) => (Math.max(a, b) + 0.05) / (Math.min(a, b) + 0.05);

/**
 * Text against what is drawn behind it, read off the page's own photograph (`png`, base64, at the page's size): for
 * every visible run of text, its colour against the paint around its letters (the median of its box's pixels that are
 * not the text's own colour), at least 3 to 1, WCAG's floor for large text (the theme's tokens hold body text to 4.5:
 * test/shared/contrast.test.ts). A card's words on its paper, a chip's number on its chip, a label over a picture.
 */
export async function textContrast(png: string): Promise<string[]> {
  const img = new Image();
  img.src = `data:image/png;base64,${png}`;
  await img.decode();
  const c = document.createElement("canvas");
  c.width = img.width;
  c.height = img.height;
  const g = c.getContext("2d", { willReadFrequently: true })!;
  g.drawImage(img, 0, 0);
  const k = img.width / innerWidth;
  const out = new Set<string>();
  const seen = new Set<Element>();
  const walker = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
  for (let n = walker.nextNode(); n !== null; n = walker.nextNode()) {
    const el = n.parentElement;
    const text = (n.textContent ?? "").trim();
    if (el === null || seen.has(el) || !/[\p{L}\d]/u.test(text) || el.closest("script, style") !== null || !shown(el)) continue;
    seen.add(el);
    const s = getComputedStyle(el);
    // An SVG text is painted in its fill, and one outlined under its fill (paint-order stroke) stands on its outline:
    // the energy burst's red numeral on its paper outline, which its inherited colour against the burst's yellow
    // measured at 2.38 to 1 for a lone "1" (the owner's first game, 2026-12-06, when the scry tray stopped covering it).
    const svg = el instanceof SVGElement;
    const m = (svg ? s.fill : s.color).match(/[\d.]+/g)?.map(Number);
    if (m === undefined || (m[3] ?? 1) < 0.99) continue;
    const lt = luminance(m[0]!, m[1]!, m[2]!);
    const outline = svg && s.paintOrder.startsWith("stroke") && parseFloat(s.strokeWidth) > 0 ? s.stroke.match(/^rgb\(([\d.]+), ([\d.]+), ([\d.]+)\)$/)?.slice(1).map(Number) : undefined;
    if (outline !== undefined) {
      const q = ratio(lt, luminance(outline[0]!, outline[1]!, outline[2]!));
      if (q < 3) out.add(`"${text.slice(0, 24)}" at ${q.toFixed(2)} to 1 against its outline`);
      continue;
    }
    const range = document.createRange();
    range.selectNodeContents(n);
    for (const r of range.getClientRects()) {
      // Text another element stands over (the hand under the scry tray) is not seen, so it has no contrast to hold.
      const hit = document.elementFromPoint((r.left + r.right) / 2, (r.top + r.bottom) / 2);
      if (hit === null || !(el.contains(hit) || hit.contains(el))) continue;
      const x0 = Math.max(0, Math.floor(r.left * k));
      const y0 = Math.max(0, Math.floor(r.top * k));
      const w = Math.min(img.width, Math.ceil(r.right * k)) - x0;
      const h = Math.min(img.height, Math.ceil(r.bottom * k)) - y0;
      if (w < 3 || h < 3) continue;
      const d = g.getImageData(x0, y0, w, h).data;
      const around: number[] = [];
      for (let i = 0; i < d.length; i += 4) {
        const l = luminance(d[i]!, d[i + 1]!, d[i + 2]!);
        if (ratio(l, lt) > 1.25) around.push(l);
      }
      // Nothing in the box but the text's own colour: the text stands on paint of its colour.
      const bg = around.length < (w * h) / 4 ? lt : around.sort((a, b) => a - b)[Math.floor(around.length / 2)]!;
      const q = ratio(lt, bg);
      // A cost the player cannot pay is dimmed on purpose: the dimming is its meaning, and its digit is held to 2.5
      // (screen look 5, known finding 2, 2026-12-05).
      const floor = el.closest("[data-playable=false]") !== null ? 2.5 : 3;
      if (q < floor) out.add(`"${text.slice(0, 24)}" at ${q.toFixed(2)} to 1 against what is behind it`);
      break;
    }
  }
  return [...out];
}

// ---------------------------------------------------------------------------
// The fight screen

/** The picture behind the whole screen (stage.spec): the box's width, at most 12% of its top cut, its foot on the screen. */
function picture(p: StageProbe, e: EncounterView, real: ReadonlySet<string>): string[] {
  const out: string[] = [];
  const a = appBox()!;
  const plate = p.plate;
  if (plate === null) return ["the stage drew no picture"];
  if (plate.x < -1 || plate.x + plate.w > a.w + 1 || plate.w < a.w - 2) out.push(`the picture (${plate.x} to ${plate.x + plate.w}) is not the box's width ${a.w}`);
  if (-plate.y / plate.h > 0.12 + 0.5 / plate.h) out.push(`the picture's top cut ${(-plate.y / plate.h).toFixed(3)} > 0.12`);
  if (plate.y + plate.h > a.h + 1) out.push("the picture's foot is below the screen");
  if (plate.mirror !== e.stage.place.mirror) out.push(`the picture is ${plate.mirror ? "" : "not "}the reverse shot; the stage says ${e.stage.place.mirror}`);
  if (plate.key !== e.stage.place.plate && !plate.key.startsWith("bg/act/")) out.push(`the picture is ${plate.key}, the stage says ${e.stage.place.plate}`);
  // A build with real case pictures has every one the stage names: a missing one is drawn in code or as the act's under
  // the same key, which no other check reads (loops-verify, 2026-12-05). A stand-in build has none at all.
  const named = e.stage.place.plate;
  // A plate content names that is another's picture (Ashworth's gate is the Act 3 painting, catalog.ts PLATE_ALIAS) has its parent's.
  const shown = [named, catalogRow(named)?.parent ?? named].map((k) => k.replaceAll("/", "."));
  if (named.startsWith("bg/case/") && [...real].some((k) => k.startsWith("bg.case.")) && !shown.some((k) => real.has(k))) out.push(`the art has no picture ${named}, which the stage names`);
  // Acts 2 and 3 (look.ts): every overlay a way names is laid in its opening, and a reused plate in a later act is graded.
  const look = p.look;
  for (const w of e.stage.place.ways) if (w.overlay !== undefined && (look === undefined || !look.overlays.includes(w.overlay.replace(".", "/")))) out.push(`the way ${w.id} names the overlay ${w.overlay}, which is not drawn`);
  const row = catalogRow(plate.key);
  const act = Number(document.querySelector("[data-act]")?.getAttribute("data-act") ?? NaN);
  if (look !== undefined && Number.isFinite(act) && act >= 2 && row !== null && row.act !== act && !look.graded) out.push(`${plate.key} is an earlier act's picture and is not graded for Act ${act}`);
  const rains = rainsOn(plate.key);
  if (p.raining !== rains) out.push(`it ${p.raining ? "rains" : "does not rain"} on ${plate.key}; the manifest says ${rains}`);
  return out;
}

/** The y a spot stands a figure's feet at on the plate (layout/stand.ts): the fight line raised by its lift, a step upstage for a bystander or a waiting figure. */
const feetAt = (plate: NonNullable<StageProbe["plate"]>, m: Mark, upstage: boolean) => plate.y + (0.82 - markLift(m) - (upstage ? 0.15 * 0.42 : 0)) * plate.h;

/**
 * Everyone where the observation stands them (stage-v2 "every figure's feet on its spot", cases.spec): the fighters'
 * feet on the 82% line, Augie at his step's spot in its pose (facing left where the step does and the art has it),
 * the bystanders and the waiting figures on their spots, a waiting figure dark and lit only with its tell.
 */
function figures(p: StageProbe, e: EncounterView, real: (file: string) => boolean): string[] {
  const out: string[] = [];
  const plate = p.plate;
  if (plate === null) return [];
  for (const f of p.figures) {
    if (f.kind !== "fighter" || f.who === "augie" || f.leaving) continue;
    if (Math.abs(f.y - (plate.y + 0.82 * plate.h)) > 1) out.push(`${f.id}'s feet at ${f.y}, not on the 82% line ${Math.round(plate.y + 0.82 * plate.h)}`);
  }
  const augie = p.figures.find((f) => f.who === "augie");
  if (augie === undefined) return [...out, "no Augie on the stage"];
  const at = e.stage.augie.at;
  if (Math.abs(augie.x - (plate.x + markX(at) * plate.w)) > 1) out.push(`Augie at x ${augie.x}, not his step's spot ${Math.round(plate.x + markX(at) * plate.w)}`);
  if (Math.abs(augie.y - feetAt(plate, at, false)) > 1.5) out.push(`Augie's feet at ${augie.y}, not ${Math.round(feetAt(plate, at, false))}`);
  const pose = e.stage.augie.faces === "left" && real(`char.augie.${e.stage.augie.pose}.left`) ? `${e.stage.augie.pose}.left` : e.stage.augie.pose;
  if (augie.pose !== pose) out.push(`Augie stands in ${augie.pose}; his step's pose is ${pose}`);
  const people = p.figures.filter((f) => f.kind === "person");
  // Who the stage draws: each person's own figure or the one it names (Dot in the League's coat), none painted into the plate.
  const staged = e.stage.people.filter((x) => !PAINTED_IN.includes(x.who));
  const drawnId = (x: (typeof staged)[number]) => figureIn(e.case.id, x);
  if (people.map((f) => f.id).join() !== staged.map(drawnId).join()) out.push(`the bystanders drawn (${people.map((f) => f.id).join(", ")}) are not the stage's (${staged.map(drawnId).join(", ")})`);
  else
    staged.forEach((x, i) => {
      const f = people[i]!;
      if (f.clip !== null) return;
      if (Math.abs(f.x - (plate.x + markX(x.at) * plate.w)) > 1.5) out.push(`${x.who} at x ${f.x}, not her spot ${Math.round(plate.x + markX(x.at) * plate.w)}`);
      if (Math.abs(f.y - feetAt(plate, x.at, true)) > 1.5) out.push(`${x.who}'s feet at ${f.y}, not upstage at ${Math.round(feetAt(plate, x.at, true))}`);
    });
  const waiting = p.figures.filter((f) => f.kind === "waiting" && String(f.who).startsWith("w:"));
  // A cast enemy painted waiting as a person stands as that painting where it is on disk (cast.ts WAITING_FIGURES: the
  // Forty-First on `person.forty_first`; Her Mark 4c, W13), else as its kind.
  const waitsAs = (w: (typeof e.stage.waiting)[number]): string => {
    const fig = w.cast === null ? undefined : WAITING_FIGURES[w.cast]?.figure;
    return fig !== undefined && real(`person.${fig}`) ? fig : w.enemy;
  };
  if (waiting.map((f) => f.id).sort().join() !== e.stage.waiting.map(waitsAs).sort().join()) out.push(`the waiting figures drawn (${waiting.map((f) => f.id).join(", ")}) are not the stage's (${e.stage.waiting.map(waitsAs).join(", ")})`);
  for (const w of waiting) {
    const st = e.stage.waiting.find((x) => x.enemy === w.id);
    if (st === undefined) continue;
    if (w.clip !== null) {
      if (!inside(w.clip, { x: w.x, y: w.top + 0.1 * (w.y - w.top) })) out.push(`${w.id}'s head is not in its opening`);
    } else if (Math.abs(w.y - feetAt(plate, st.at, true)) > 1.5 && Math.abs(w.y - feetAt(plate, 0, true)) > 1.5) out.push(`${w.id} waits at ${w.y}, neither on its spot ${Math.round(feetAt(plate, st.at, true))} nor a step upstage of the fight line, clear of it`);
    if (w.value >= 0.3) out.push(`${w.id} waits lit (${w.value})`);
    if (w.rim !== (st.due ? 1 : 0)) out.push(`${w.id}'s rim is ${w.rim}; its tell is ${st.due ? "" : "not "}due`);
  }
  // Who a tell says comes stands in the picture, waiting or told (screen look 5, defect 4: 17 of 36 told waves were a
  // chip of faces over nobody).
  const tell = e.scene.tell;
  if (tell !== null && !p.figures.some((f) => f.kind === "waiting" && new RegExp(`^[wt]:${tell.wave}:`).test(String(f.who)))) out.push(`the tell of wave ${tell.wave} stands over nobody: who it says comes is not in the picture`);
  // A wave to come stands whole in the picture, unless an opening clips it (trunk check B, defect 2, 2026-12-07: the
  // Glass Plates' third told figure stood past the screen's right edge). Its body, a little inside scene.ts's half
  // width, as drawn now.
  for (const f of p.figures) {
    if (f.kind !== "waiting" || f.clip !== null || f.leaving) continue;
    const half = 0.18 * (f.y - f.top);
    if (f.x - half < plate.x - 1) out.push(`${f.id} waits past the picture's left edge (feet at x ${Math.round(f.x)})`);
    else if (f.x + half > plate.x + plate.w + 1) out.push(`${f.id} waits past the picture's right edge (feet at x ${Math.round(f.x)} of ${Math.round(plate.x + plate.w)})`);
  }
  return out;
}

/** A figure's face: the middle of the top 15% of its box (stage-v2), or where its opening shows it. */
function faceOf(f: Figure): Box | null {
  if (f.box === null) return null;
  const tall = f.y - f.top;
  if (f.face !== null) return { x: f.face.x - 0.12 * tall, y: f.face.y - 0.1 * tall, w: 0.24 * tall, h: 0.2 * tall };
  return { x: f.box.x + 0.25 * f.box.w, y: f.box.y, w: 0.5 * f.box.w, h: 0.15 * f.box.h };
}

/** A grid of points over a box. */
function grid(b: Box, n = 7): { x: number; y: number }[] {
  const out: { x: number; y: number }[] = [];
  for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) out.push({ x: b.x + ((i + 0.5) / n) * b.w, y: b.y + ((j + 0.5) / n) * b.h });
  return out;
}

/**
 * No face covered (stage-v2 "no face covered", verify-b "no intent chip covers a face"): of the head's own painted
 * points (its face box's points the figure paints), not a quarter under a figure in front of it (but for the enemies'
 * own row, which rowFit fits, and a waiting wave's own members, which stand together), and not a tenth under a chip, a
 * chip row, a plate, the tell, the line or the band. The face box is the middle of the top 15% of the figure (stage-v2),
 * or where its opening shows it; read against the paint, not the boxes, so a coat's corner beside a face is no cover.
 */
function faces(p: StageProbe): string[] {
  const out: string[] = [];
  const stage = (globalThis as { __yardStage?: { covers(pts: readonly { x: number; y: number }[]): Record<string, readonly boolean[]> } }).__yardStage;
  if (stage === undefined) return [];
  const over = all("[data-intent-of], [data-scene-chips], [data-tell], [data-enemy-uid], [data-region=player-plate], [data-line], [data-band], [data-chip-sym]").map((el) => ({
    what: el.hasAttribute("data-tell") ? "the tell" : el.hasAttribute("data-line") ? "the line" : el.hasAttribute("data-band") ? "the band" : el.hasAttribute("data-enemy-uid") ? `plate ${el.getAttribute("data-enemy-uid")}` : el.hasAttribute("data-chip-sym") ? `a ${el.getAttribute("data-chip-sym")} chip` : (el.getAttribute("data-region") ?? `the chips of ${el.getAttribute("data-intent-of") ?? "the room"}`),
    r: box(el),
  }));
  const waiting = (f: Figure) => f.kind === "waiting";
  for (const f of p.figures) {
    const face = faceOf(f);
    if (face === null || f.leaving) continue;
    const pts = grid(face);
    const paint = stage.covers(pts);
    const head = pts.flatMap((q, i) => (paint[String(f.who)]?.[i] === true ? [i] : []));
    if (head.length < 4) continue;
    for (const g of p.figures) {
      if (g === f || g.box === null || g.leaving || g.y <= f.y || (f.kind === "fighter" && g.kind === "fighter" && f.who !== "augie" && g.who !== "augie") || (waiting(f) && waiting(g))) continue;
      const under = head.filter((i) => paint[String(g.who)]?.[i] === true).length / head.length;
      if (under >= 0.25) out.push(`${String(g.who)} covers ${Math.round(under * 100)}% of ${String(f.who)}'s face`);
    }
    for (const o of over) {
      const under = head.filter((i) => cross({ x: pts[i]!.x, y: pts[i]!.y, w: 0, h: 0 }, { x: o.r.x - 0.5, y: o.r.y - 0.5, w: o.r.w + 1, h: o.r.h + 1 })).length / head.length;
      if (under >= 0.1) out.push(`${o.what} covers ${Math.round(under * 100)}% of ${f.id}'s face`);
    }
  }
  return out;
}

/**
 * The chip rows (stage-v2 "a crowded row", verify-b "every enemy's intent chips stand over its head", chips.spec): a
 * row for every enemy, over its own enemy's head and nearer it than any other; rows, plates, Augie's plate and the line
 * touch nothing of each other; the heart tag stands 16 px clear of the first enemy's HP; the line's tail ends at its
 * speaker's face and not on its speaker's chips; every hit drawn is a hit of the enemy's intent.
 */
function rows(p: StageProbe, e: EncounterView): string[] {
  const out: string[] = [];
  const figs = p.figures.filter((f) => f.box !== null && !f.leaving);
  const chipRows = all("[data-intent-of]:not([data-arrival-of])").map((el) => ({ uid: Number(el.getAttribute("data-intent-of")), el, r: box(el) }));
  const intents = e.enemies.filter((x) => x.intent !== null || e.intentsHidden);
  if (!e.intentsHidden && chipRows.length !== intents.length) out.push(`${chipRows.length} chip rows for ${intents.length} enemies with an intent`);
  for (const r of chipRows) {
    const f = figs.find((x) => x.who === r.uid);
    if (f === undefined) continue;
    if (!(r.r.x <= f.x && f.x <= r.r.x + r.r.w)) out.push(`enemy ${r.uid}'s chips (${Math.round(r.r.x)} to ${Math.round(r.r.x + r.r.w)}) are not over its feet at ${f.x}`);
    if (r.r.y + r.r.h > f.box!.y + 2) out.push(`enemy ${r.uid}'s chips stand below the top of its head`);
    const mid = r.r.x + r.r.w / 2;
    for (const g of figs) if (g.who !== r.uid && g.kind === "fighter" && g.who !== "augie" && Math.abs(g.x - mid) < Math.abs(f.x - mid)) out.push(`enemy ${r.uid}'s chips stand nearer ${String(g.who)} than it`);
    // chips.spec: every hit the enemy's intent shows, drawn on its row as per-hit by hits.
    const enemy = e.enemies.find((x) => x.uid === r.uid);
    // Rule 54: one just in leads his row with the just-in mark, his move the turn after's; no other row does (trunk check
    // A, 2026-12-07, defect 1: his move was drawn as this turn's hit).
    const marked = r.el.querySelector("[data-just-in-mark]") !== null && r.el.getAttribute("data-just-in") === "true";
    if (enemy !== undefined && marked !== enemy.justIn) out.push(`enemy ${r.uid} is ${enemy.justIn ? "" : "not "}just in and its chips ${marked ? "say" : "do not say"} so`);
    if (enemy?.intent !== null && enemy?.intent !== undefined) {
      // Cards of yours in his hands are one number for them all.
      const cards = enemy.intent.parts.flatMap((q) => (q.part === "hit" && q.card !== undefined && q.hits > 0 ? [q.perHit * q.hits] : []));
      const hits = [...enemy.intent.parts.flatMap((q) => (q.part === "hit" && q.card === undefined && q.hits > 0 ? [`${q.perHit}x${q.hits}`] : [])), ...(cards.length === 0 ? [] : [`${cards.reduce((a, b) => a + b, 0)}x1`])];
      // A move that does nothing draws its hit with its true 0 (rule 155), as the intent's hit of no hits, which the line
      // above leaves out too (the trunk, 2026-12-07: a Debtor that falls to Bleeding before he acts).
      const drawn = [...r.el.querySelectorAll<HTMLElement>("[data-chip-hit]")].filter((c) => c.dataset["chipHits"] !== "0").map((c) => `${c.dataset["chipHit"]}x${c.dataset["chipHits"] ?? 1}`);
      if (hits.join() !== drawn.join()) out.push(`enemy ${r.uid}'s hits drawn ${drawn.join(" ")}; its intent says ${hits.join(" ")}`);
    }
  }
  const plates = all("[data-enemy-uid]").map((el) => ({ uid: Number(el.getAttribute("data-enemy-uid")), r: box(el), hp: box(el.querySelector("[data-enemy-hp]") ?? el) }));
  const player = all("[data-region=player-plate]").map(box)[0];
  const line = all("[data-line]")[0];
  const flat = [...chipRows.map((r) => ({ what: `the chips of ${r.uid}`, r: r.r })), ...plates.map((x) => ({ what: `plate ${x.uid}`, r: x.r })), ...(player === undefined ? [] : [{ what: "Augie's plate", r: player }]), ...(line === undefined ? [] : [{ what: "the line", r: box(line) }])];
  for (let i = 0; i < flat.length; i++) for (let j = i + 1; j < flat.length; j++) if (cross(flat[i]!.r, flat[j]!.r)) out.push(`${flat[i]!.what} touches ${flat[j]!.what}`);
  const heart = all("[data-heart-tag]").map(box)[0];
  if (heart !== undefined) {
    const first = plates.map((x) => x.hp).sort((a, b) => a.x - b.x)[0];
    if (first !== undefined && first.x > heart.x && first.x - (heart.x + heart.w) < 16) out.push(`the heart tag ends ${Math.round(first.x - (heart.x + heart.w))} px from the first enemy's HP`);
  }
  if (line !== undefined) {
    const to = (line.getAttribute("data-tail-to") ?? "").split(",").map(Number);
    const speaker = line.getAttribute("data-speaker");
    const sp = figs.find((f) => (speaker === "augie" ? f.who === "augie" : f.id === speaker));
    if (to.length === 2 && sp !== undefined) {
      const b = sp.box!;
      const [tx, ty] = to as [number, number];
      // At the face: within the head's top 30%, or on the hat's crown (the School's line points down at his hat, 2 px over it).
      if (!(tx >= b.x && tx <= b.x + b.w && ty >= b.y - 4 && ty <= b.y + 0.3 * b.h)) out.push(`the line's tail ends at ${Math.round(tx)},${Math.round(ty)}, not at ${speaker}'s face`);
      const own = chipRows.find((r) => figs.find((f) => f.who === r.uid)?.id === speaker);
      if (own !== undefined && cross({ x: tx - 2, y: ty - 2, w: 4, h: 4 }, own.r)) out.push("the line's tail ends on its speaker's own chips");
    }
  }
  return out;
}

/** A by-then mark crosses neither its number nor a rider, is not drawn as a rider is, and stands 18 px tall (stage-v2, verify-b). */
function marks(): string[] {
  const out: string[] = [];
  const rider = document.querySelector("[data-rider] [data-status-chip]");
  const riderLook = rider === null ? null : { border: getComputedStyle(rider).borderStyle, background: getComputedStyle(rider).backgroundColor };
  for (const m of all("[data-by-then]")) {
    const chip = m.closest("[data-chip]");
    if (chip === null || chip.parentElement === null) continue;
    const number = m.parentElement!.closest("[data-chip-number]") ?? m.parentElement!;
    const text = [...number.childNodes].find((n) => n.nodeType === Node.TEXT_NODE);
    const mk = box(m);
    if (text !== undefined) {
      const range = document.createRange();
      range.selectNodeContents(text);
      const a = appBox()!;
      const d = range.getBoundingClientRect();
      if (meets(mk, { x: (d.x - a.x) / a.k, y: (d.y - a.y) / a.k, w: d.width / a.k, h: d.height / a.k }, 0.5)) out.push("a by-then mark crosses its number");
    }
    if ([...chip.parentElement.querySelectorAll("[data-rider]")].some((x) => meets(mk, box(x), 0.5))) out.push("a by-then mark crosses a rider");
    const st = getComputedStyle(m);
    if (riderLook !== null && st.borderStyle === riderLook.border && st.backgroundColor === riderLook.background) out.push("a by-then mark is drawn as a rider is");
    if (mk.h < 18 - 0.01) out.push(`a by-then mark is ${mk.h.toFixed(1)} px tall`);
  }
  return out;
}

/**
 * The room's chips (stage-v2, room.spec): in no enemy's chip column and not over an enemy's chips at their height, their
 * tail ending at the hazard's spot; a room with an intent draws its chips.
 */
function room(p: StageProbe, e: EncounterView): string[] {
  const out: string[] = [];
  const el = all("[data-scene-chips]")[0];
  if (e.scene.intent !== null && e.scene.at !== null && el === undefined) return ["the room has an intent and draws no chips"];
  if (el === undefined) return [];
  const r = box(el);
  const mid = r.x + r.w / 2;
  for (const row of all("[data-intent-of]:not([data-arrival-of])").map(box)) {
    if (mid > row.x && mid < row.x + row.w) out.push(`the room's chips (${Math.round(r.x)} to ${Math.round(r.x + r.w)}) stand in an enemy's column (${Math.round(row.x)} to ${Math.round(row.x + row.w)})`);
    else if (row.x < r.x + r.w && r.x < row.x + row.w && !(r.y + r.h <= row.y)) out.push("the room's chips reach over an enemy's chips at their height");
  }
  const tail = document.querySelector("[data-room-tail]")?.getAttribute("data-room-tail");
  if (tail != null && p.plate !== null && e.scene.at !== null) {
    const tx = Number(tail.split(",")[0]);
    if (Math.abs(tx - (p.plate.x + markX(e.scene.at) * p.plate.w)) >= 3) out.push(`the room's tail ends at ${Math.round(tx)}, not at the hazard ${Math.round(p.plate.x + markX(e.scene.at) * p.plate.w)}`);
  }
  return out;
}

/** What stands off the fight line (a tell, a hazard's chips, an arrival's) stands in no fighter's chip column and on no other such row (stage-v2). */
function offLine(): string[] {
  const out: string[] = [];
  const fighters = all("[data-intent-of]:not([data-arrival-of])").map(box);
  const ways = all("[data-tell], [data-scene-at=hazard], [data-arrival-of]").map((el) => ({ r: box(el), what: el.getAttribute("data-tell") ?? el.getAttribute("data-arrival-of") ?? el.getAttribute("aria-label") ?? "a hazard's chips" }));
  for (const w of ways) {
    const mid = w.r.x + w.r.w / 2;
    for (const f of fighters) {
      if (mid > f.x && mid < f.x + f.w) out.push(`"${w.what}" stands in a fighter's column (${Math.round(f.x)} to ${Math.round(f.x + f.w)})`);
      else if (f.x < w.r.x + w.r.w && w.r.x < f.x + f.w && w.r.y + w.r.h > f.y + 1) out.push(`"${w.what}" reaches over a fighter's chips at their height`);
    }
  }
  ways.forEach((a, i) => {
    for (const b of ways.slice(i + 1)) if (meets(a.r, b.r, 1)) out.push(`"${a.what}" and "${b.what}" touch`);
  });
  return out;
}

/**
 * Augie and the enemies' row stand apart as drawn (stage-v2: no paint of his in any pose on a fighter's, read where
 * their boxes meet); a rat knee-high to him where he stands on the fight line (stage-v2); the big enemies loom against
 * a row at its own size (verify-b).
 */
function sizes(p: StageProbe, width: number): string[] {
  const out: string[] = [];
  const augie = p.figures.find((f) => f.who === "augie");
  if (augie === undefined || augie.box === null || p.plate === null) return [];
  const stage = (globalThis as { __yardStage?: { covers(pts: readonly { x: number; y: number }[]): Record<string, readonly boolean[]> } }).__yardStage;
  const tall = (f: Figure) => f.y - f.top;
  const onLine = Math.abs(augie.y - (p.plate.y + 0.82 * p.plate.h)) <= 1.5;
  for (const f of p.figures) {
    if (f.kind !== "fighter" || f.who === "augie" || f.leaving || f.box === null) continue;
    const a = augie.box;
    const b = f.box;
    const x0 = Math.max(a.x, b.x);
    const y0 = Math.max(a.y, b.y);
    const x1 = Math.min(a.x + a.w, b.x + b.w);
    const y1 = Math.min(a.y + a.h, b.y + b.h);
    if (x1 > x0 && y1 > y0 && stage !== undefined) {
      const pts = grid({ x: x0, y: y0, w: x1 - x0, h: y1 - y0 }, 12);
      const paint = stage.covers(pts);
      if (pts.some((_, i) => paint["augie"]?.[i] === true && paint[String(f.who)]?.[i] === true)) out.push(`Augie (${augie.pose}) and ${f.id} paint over each other`);
    }
    if (onLine && f.id === "sewer_rat" && tall(f) / tall(augie) > 0.28) out.push(`a rat stands ${(tall(f) / tall(augie)).toFixed(2)} of Augie`);
    // A row the stage fits to the screen (rowFit) shrinks everyone in it: a big enemy looms against a row at its own size.
    const loom = p.rowK < 0.999 ? null : f.id === "big_sal" ? 1.15 : f.id === "peacoat" ? (width <= 1024 ? 1.45 : 1.3) : null;
    if (loom !== null && tall(f) / tall(augie) < loom) out.push(`${f.id} stands ${(tall(f) / tall(augie)).toFixed(3)} of Augie, under ${loom}`);
  }
  return out;
}

/** The plates hold their chips and words (verify-b), and no Paired card's words run under its tab (verify-b). */
function plates(): string[] {
  const out: string[] = [];
  for (const plate of all("[data-enemy-uid]")) {
    const b = plate.getBoundingClientRect();
    for (const chip of plate.querySelectorAll("[data-status], [data-enemy-block]")) if (chip.getBoundingClientRect().bottom > b.bottom + 0.5) out.push(`a chip of plate ${plate.getAttribute("data-enemy-uid")} hangs out of it`);
  }
  for (const c of all(".enc-card[data-paired=true]")) {
    const tab = c.querySelector("[data-paired-tab]")?.getBoundingClientRect();
    const text = c.querySelector(".enc-text");
    if (tab === undefined || text === null) continue;
    const range = document.createRange();
    range.selectNodeContents(text);
    if ([...range.getClientRects()].some((r) => r.width > 0 && r.right > tab.left && r.left < tab.right && r.bottom > tab.top && r.top < tab.bottom)) out.push("a Paired card's words run under its tab");
  }
  return out;
}

/** The band's lit tiles are the open beat's steps, in one tray, and the locked beats' steps wait (band.spec). */
function band(e: EncounterView): string[] {
  const out: string[] = [];
  const tiles = [...document.querySelectorAll<HTMLElement>("[data-band] [data-step-key]")].filter((t) => t.dataset["optional"] !== "true");
  if (tiles.length === 0) return [];
  const open = e.beats.find((b) => b.state === "open");
  const lit = tiles.filter((t) => t.dataset["current"] === "true");
  // A filled step of the open beat is done, not lit (encounter/band.ts).
  const want = open?.steps.filter((s) => !s.filled).map((s) => s.key) ?? [];
  if (open !== undefined && lit.map((t) => t.dataset["stepKey"]).join() !== want.join()) out.push(`the lit tiles (${lit.map((t) => t.dataset["stepKey"]).join(", ")}) are not the open beat's unfilled steps (${want.join(", ")})`);
  if (lit.length > 1 && !lit.every((t) => t.closest("[data-tray]") !== null)) out.push("the open steps are not in one tray");
  const locked = e.beats.filter((b) => b.state === "locked").flatMap((b) => b.steps.map((s) => s.key));
  const waiting = tiles.filter((t) => t.dataset["current"] !== "true" && t.dataset["filled"] !== "true").map((t) => t.dataset["stepKey"]);
  for (const k of locked) if (!waiting.includes(k)) out.push(`the locked step ${k} is not drawn waiting`);
  return out;
}

/** Every symbol and number on the fight screen 12 px or more at 1024 by 768 (table.spec); what a spend holds or loses at 16 (table.spec). */
function small(): string[] {
  const out: string[] = [];
  const root = document.querySelector<HTMLElement>("[data-region=encounter]");
  if (root === null) return [];
  const scale = root.getBoundingClientRect().width / root.offsetWidth;
  for (const el of root.querySelectorAll("svg[data-sym], svg[data-pip]")) {
    if (!(el as SVGElement).checkVisibility({ visibilityProperty: true })) continue;
    const r = el.getBoundingClientRect();
    if (r.width > 0 && Math.min(r.width, r.height) < 12 * scale - 0.01) out.push(`${el.getAttribute("data-sym") ?? `pip ${el.getAttribute("data-pip")}`} ${r.width.toFixed(1)} px`);
  }
  const walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT);
  for (let n = walker.nextNode(); n !== null; n = walker.nextNode()) {
    const t = (n.textContent ?? "").trim();
    const el = n.parentElement;
    if (!/\d/.test(t) || el === null || !el.checkVisibility({ visibilityProperty: true }) || el.closest("[data-words=rules], .keycap, [data-region=end-turn-forecast]") !== null) continue;
    const fs = Number.parseFloat(getComputedStyle(el).fontSize) * scale;
    if (fs < 12 * scale - 0.01) out.push(`"${t}" ${fs.toFixed(1)} px`);
  }
  for (const part of all("[data-lost], [data-held]")) {
    // A computed colour with a fourth number of 0 is no fill.
    if ((getComputedStyle(part).backgroundColor.match(/[\d.]+/g) ?? [])[3] === "0") out.push("a held or lost part has no fill");
    for (const s of part.querySelectorAll("[data-pool-symbol]")) {
      if (s.getBoundingClientRect().height < 16 - 0.01) out.push(`a held or lost symbol is ${s.getBoundingClientRect().height.toFixed(1)} px`);
      if (getComputedStyle(s).opacity !== "1") out.push("a held or lost symbol is faded");
    }
  }
  return [...new Set(out)];
}

/** Augie's plate's rows fit it (faces.spec at 1280). */
function playerPlate(): string[] {
  const el = document.querySelector<HTMLElement>("[data-region=player-plate]");
  return el !== null && el.scrollHeight > el.clientHeight + 1 ? [`Augie's plate's rows run past it (${el.scrollHeight} > ${el.clientHeight})`] : [];
}

/**
 * The heart tag says the health the observation's Incoming says an empty end of turn takes (chips.spec). That it takes so
 * much is the gameplay loop's to hold (protocol/test/truth: forecast, properties), never re-played here.
 */
function heart(e: EncounterView): string[] {
  if (e.pending !== null || e.incoming.unknown.length > 0) return [];
  const tag = document.querySelector("[data-region=player-plate] [data-heart-tag]");
  const shown = tag === null ? 0 : Number(tag.getAttribute("data-heart-tag"));
  const lost = Math.max(0, e.incoming.lost);
  return shown === lost ? [] : [`the heart tag says ${shown}; the observation says ending the turn takes ${lost}`];
}

/** The band's tiles: each step's pips placed, ghosts and count. */
function tiles(): { key: string; optional: boolean; placed: number; count: number; ghost: number }[] {
  return [...document.querySelectorAll<HTMLElement>("[data-band] [data-step-key]")].map((t) => {
    const pips = t.querySelector<HTMLElement>("[data-pips]");
    const [placed, count] = (pips?.dataset["pips"] ?? "0/0").split("/").map(Number);
    return { key: t.dataset["stepKey"]!, optional: t.dataset["optional"] === "true", placed: placed!, count: count!, ghost: Number(pips?.dataset["ghost"] ?? 0) };
  });
}

/**
 * A pending choice reads as a choice, never as the turn ending (the owner's first game, 2026-12-06: Snoop's scry tray
 * covered the hand, its places had no words, and END TURN drew its off cloth: "One energy cost and then my turn is
 * over."). Every hand card is still drawn (the point inside its left edge is the card, or the veil that dims it); the
 * choice says what it is (a shown `[data-choice-prompt]` with a title and a line of four words or more); every legal
 * choice action is a shown button with a word on it, not only a glyph; and END TURN is not the off cloth and has a
 * tooltip saying why it waits.
 */
function choice(e: EncounterView, obs: Observation): string[] {
  if (e.pending === null) return [];
  const out: string[] = [];
  for (const h of e.hand) {
    const el = document.querySelector(`[data-hand-uid="${h.uid}"], [data-ghost-uid="${h.uid}"]`);
    if (el === null || !el.checkVisibility({ visibilityProperty: true })) {
      out.push(`hand card ${h.name} is not drawn during the ${e.pending.choice} choice`);
      continue;
    }
    const r = el.getBoundingClientRect();
    const hit = document.elementFromPoint(r.left + Math.min(12, r.width / 4), r.top + r.height / 2);
    if (hit === null || (hit.closest("[data-hand-veil]") === null && !el.contains(hit))) out.push(`hand card ${h.name} is covered during the ${e.pending.choice} choice${hit === null ? "" : ` (by <${hit.tagName.toLowerCase()}${hit.closest("[data-region]") === null ? "" : ` in ${hit.closest("[data-region]")!.getAttribute("data-region")}`}>)`}`);
  }
  const prompt = [...document.querySelectorAll<HTMLElement>("[data-choice-prompt]")].find((p) => p.checkVisibility({ visibilityProperty: true }));
  const words = (el: Element | null | undefined) => (el?.getAttribute("aria-label") ?? el?.textContent ?? "").split(/\s+/).filter((w) => /\p{L}/u.test(w)).length;
  if (prompt === undefined) out.push(`the ${e.pending.choice} choice shows no prompt`);
  else if (words(prompt.querySelector("[data-choice-title]")) === 0 || words(prompt.querySelector("[data-choice-line]")) < 4) out.push(`the ${e.pending.choice} choice's prompt has no title or no plain line: "${prompt.textContent}"`);
  // A hand choice's banner stands over no plate: its HP, its harm chip and its statuses stay read (the tidy look,
  // 2026-12-06: at 1440 it covered Augie's ♥ −6 and the first enemy's HP).
  const banner = document.querySelector("[data-region=choice-banner]")?.getBoundingClientRect();
  if (banner !== undefined) {
    for (const plate of document.querySelectorAll("[data-region=player-plate], [data-enemy-uid]")) {
      for (const part of [plate, ...plate.querySelectorAll("*")]) {
        const r = part.getBoundingClientRect();
        if (r.width === 0 || r.height === 0 || !(r.left < banner.right - 1 && banner.left < r.right - 1 && r.top < banner.bottom - 1 && banner.top < r.bottom - 1)) continue;
        out.push(`the choice banner stands over ${plate.matches("[data-enemy-uid]") ? `enemy ${plate.getAttribute("data-enemy-uid")}'s plate` : "Augie's plate"}`);
        break;
      }
    }
  }
  const buttons = [...document.querySelectorAll<HTMLElement>("button[data-action-key]")];
  if (e.pending.choice === "scryPlace") out.push(...scryPanel(e.pending, buttons));
  for (const l of obs.legal) {
    if (l.action.t !== "chooseCard" && l.action.t !== "doneChoosing") continue;
    // A card that goes on the case at once is raised first, and let go on a place: its button comes with that.
    if (l.action.t === "chooseCard" && e.pending.choice !== "scryPlace" && e.pending.cards !== undefined) continue;
    const b = buttons.find((x) => x.dataset["actionKey"] === l.key);
    if (b === undefined || !b.checkVisibility({ visibilityProperty: true })) {
      out.push(`no button shown for ${l.key}`);
      continue;
    }
    const shown = b.cloneNode(true) as HTMLElement;
    for (const x of shown.querySelectorAll(".sr-only, .keycap")) x.remove();
    if (words(shown) === 0) out.push(`the button for ${l.key} shows no word`);
  }
  const end = document.querySelector("[data-region=end-turn]");
  if (end !== null) {
    if (end.querySelector("[data-pennant=off]") !== null) out.push("END TURN is drawn as the off cloth during a choice");
    // Not pressable, so not drawn as if it were (tidy, 2026-12-06: it stood at full strength).
    const b = end.querySelector<HTMLElement>("button");
    if (b !== null && Number(getComputedStyle(b).opacity) > 0.7) out.push("END TURN is drawn at full strength during a choice, when it cannot be pressed");
    if (end.querySelector("[data-tip]") === null) out.push("END TURN has no tooltip saying why it waits during a choice");
  }
  return out;
}

/**
 * A scry shows every card at once (2026-12-06, BRIEF 5.12, the owner: "When I scry it should pop out and then I see all
 * the cards at once."): each card the scry shows (the window's and the new ones) is drawn in the panel, wholly inside
 * it and the viewport, its middle not covered, at least 80 px wide, numbered in the order it is drawn; the card that
 * scries the same, unnumbered (scry look, defect 3, 2026-12-06); and DONE, a legal answer, stands inside the viewport.
 */
function scryPanel(p: Extract<NonNullable<EncounterView["pending"]>, { choice: "scryPlace" }>, buttons: readonly HTMLElement[]): string[] {
  const out: string[] = [];
  const panel = document.querySelector<HTMLElement>("[data-region=scry-panel]");
  if (panel === null || !panel.checkVisibility({ visibilityProperty: true })) return ["the scry shows no panel"];
  const box = panel.getBoundingClientRect();
  const inside = (r: DOMRect, o: { left: number; top: number; right: number; bottom: number }) => r.left >= o.left - 0.5 && r.top >= o.top - 0.5 && r.right <= o.right + 0.5 && r.bottom <= o.bottom + 0.5;
  const view = { left: 0, top: 0, right: innerWidth, bottom: innerHeight };
  [...p.window, ...p.revealed, ...(p.by === null ? [] : [p.by])].forEach((c) => {
    const el = panel.querySelector<HTMLElement>(c === p.by ? `[data-scry-by="${c.uid}"] [data-card]` : `[data-scry-card="${c.uid}"] [data-card], [data-scry-out="${c.uid}"] [data-card]`);
    if (el === null) return void out.push(`the scry panel does not draw ${c.name}${c === p.by ? ", the card that scries" : ""}`);
    const r = el.getBoundingClientRect();
    if (!inside(r, box) || !inside(r, view)) out.push(`${c.name} stands outside the scry panel or the window`);
    if (r.width < 80) out.push(`${c.name} is ${Math.round(r.width)} px wide in the scry panel, too small to read`);
    const hit = document.elementFromPoint(r.left + r.width / 2, r.top + r.height / 2);
    if (hit === null || !el.contains(hit)) out.push(`${c.name} is covered in the scry panel`);
  });
  const shownPos = [...panel.querySelectorAll<HTMLElement>("[data-scry-pos]")].map((x) => Number(x.dataset["scryPos"]));
  if (shownPos.some((n, i) => n !== i + 1)) out.push(`the scry panel numbers its cards ${shownPos.join(", ")}`);
  const done = buttons.find((b) => (b.dataset["actionKey"] ?? "").startsWith("scryPlace:") && panel.contains(b));
  if (done === undefined || !done.checkVisibility({ visibilityProperty: true })) out.push("the scry panel shows no DONE that answers it");
  else if (!inside(done.getBoundingClientRect(), view)) out.push("the scry panel's DONE stands outside the window");
  return out;
}

/**
 * The largest legal spend staged, its ghost pips are where the session's plan (core's endTurnPlan) lands its symbols
 * (band.spec). That the plan is what ending the turn does is the gameplay loop's to hold (protocol/test/truth/landing).
 */
async function ghosts(store: Store, e: EncounterView, obs: Observation): Promise<string[]> {
  if (e.pending !== null) return [];
  const ends = obs.legal.flatMap((l) => (l.action.t === "endTurn" && parseSpendPayload(l.action.payload)!.spend.length > 0 && !parseSpendPayload(l.action.payload)!.optionalFirst ? [parseSpendPayload(l.action.payload)!.spend] : []));
  const spend = ends.reduce<readonly number[] | null>((a, b) => (a === null || b.length > a.length ? b : a), null);
  const plan = spend === null ? null : (store.currentSession()?.plan(spend as never, false) ?? null);
  if (spend === null || plan === null) return [];
  const after = new Map(plan.landing.steps.filter((s) => !s.optional).map((s) => [s.step as string, s.after]));
  store.setStaging(spend as never, false);
  await frame();
  await frame();
  const out: string[] = [];
  for (const t of tiles()) {
    if (t.optional || t.count === 0) continue;
    const want = Math.min(t.count, after.get(t.key) ?? t.placed);
    if (Math.min(t.count, t.placed + t.ghost) !== want) out.push(`${JSON.stringify(spend)} staged: ${t.key}: ${t.placed} placed and ${t.ghost} ghosts drawn; the plan lands ${want}`);
  }
  store.setStaging([], false);
  await frame();
  return out;
}

/**
 * Every legal spend staged in turn (stage-v2's three staged tests): the opening line crosses no chip row and its
 * tail's wedge meets no chip part (an enemy's, an arrival's, the tell's, the room's); what stands off the fight line
 * stays out of the fighters' columns.
 */
async function staged(store: Store, obs: Observation): Promise<string[]> {
  const out: string[] = [];
  const spends = [...new Set(obs.legal.flatMap((l) => (l.action.t === "endTurn" ? [JSON.stringify(parseSpendPayload(l.action.payload)!.spend)] : [])))].map((x) => JSON.parse(x) as number[]);
  const a = appBox()!;
  for (const spend of spends) {
    store.setStaging(spend as never, false);
    await frame();
    await frame();
    const at = `${JSON.stringify(spend)} staged`;
    for (const p of offLine()) out.push(`${at}: ${p}`);
    const line = all("[data-line]")[0];
    if (line === undefined) continue;
    const rowsNow = all("[data-intent-of], [data-arrival-of], [data-tell], [data-scene-chips]").map((el) => ({ what: el.getAttribute("data-arrival-of") !== null ? `the arrival ${el.getAttribute("data-arrival-of")}` : el.getAttribute("data-tell") !== null ? "the tell" : el.hasAttribute("data-scene-chips") ? "the room's chips" : `the chips of ${el.getAttribute("data-intent-of")}`, el }));
    const lr = box(line);
    for (const r of rowsNow) if (cross(lr, wholeBox(r.el))) out.push(`${at}: the line crosses ${r.what}`);
    const tail = line.querySelector("svg polygon") as SVGPolygonElement | null;
    if (tail === null) continue;
    const svg = tail.ownerSVGElement!.getBoundingClientRect();
    const wedge = [...tail.points].map((q) => ({ x: (svg.x + q.x * a.k - a.x) / a.k, y: (svg.y + q.y * a.k - a.y) / a.k }));
    for (const r of rowsNow)
      for (const part of [r.el, ...r.el.querySelectorAll("*")].map(box).filter((x) => x.w > 0 && x.h > 0))
        if (triangleMeetsRect(wedge, part)) {
          out.push(`${at}: the line's tail crosses ${r.what}`);
          break;
        }
  }
  store.setStaging([], false);
  await frame();
  return [...new Set(out)];
}

// ---------------------------------------------------------------------------

/** Runs every check that applies to the screen the page shows. `since` is where this frame's console errors start. */
export async function checkPage(store: Store, since: ErrorMark, opts: CheckOpts = {}): Promise<CheckReport> {
  const screen = document.body.getAttribute("data-screen") ?? "";
  const results: CheckResult[] = [];
  const run = (check: string, problems: readonly string[]) => results.push({ check, problems });
  const obs = store.getSnapshot().obs;
  // The opening stands over the fight (office-and-city.md §1.2): its own screen, its words counted inside it. A case's
  // name over its fight's first frame (BUILD-WORDS W3) is the fight's own.
  // A seam's beat (rule 186: a cutscene, the heal, an act's card) stands over the screen as the opening does; a cutscene's
  // panel is counted under the opening's target, 14 (K1's ruling: words.ts is guarded and has no kind for it), and the
  // words set on its picture apart from the screen's (SetWords' and the Ledger's `data-words="rules"`).
  const seamEl = document.querySelector(CUTSCENE_REGIONS.map((r) => `[data-region="${r}"]`).join(", "));
  const over = store.getSnapshot().prologue !== null ? "prologue" : seamEl !== null ? "cutscene" : null;
  const overEl = over === null ? null : over === "cutscene" ? seamEl : document.querySelector('[data-region="prologue"]');
  const words: WordCount = overEl === null ? countWords() : countWords(document, overEl);
  if (over !== null) {
    const target = runTarget(over === "cutscene" ? "prologue" : over);
    if (runWords(words) > target) run("words", [`${runWords(words)} words on ${over} over ${target}: ${[...words.words.screen, ...words.words.story].join(" ")}`]);
    run("cut", cut());
    run("errors", errors(store, since));
    return { screen: over, results: results.filter((r) => r.problems.length > 0), words: { atRest: atRest(words), screen: words.words.screen.length, cards: words.words.cards.length, rules: words.words.rules.length, line: words.words.line.length } };
  }
  const e = obs?.screen.view === "encounter" && screen === "encounter" ? obs.screen : null;
  if (e !== null) {
    const real: ReadonlySet<string> = new Set(Object.keys(artStatus().real));
    const p = probe();
    run("words", [...(atRest(words) > MAX_AT_REST ? [`${atRest(words)} words at rest (screen ${words.words.screen.length} + cards ${words.words.cards.length}): ${[...words.words.screen, ...words.words.cards].join(" ")}`] : []), ...words.long.map((l) => `a block of ${l.words} words: ${l.text}`), ...words.clock.map((c) => `a turn number or Heat: ${c}`)]);
    if (p !== null && (globalThis as { __yardStage?: unknown }).__yardStage !== undefined) {
      run("canvas", canvasSize());
      run("picture", picture(p, e, real));
      run("figures", figures(p, e, (f) => real.has(f)));
      run("faces", faces(p));
      run("sizes", sizes(p, innerWidth));
      run("room", room(p, e));
    }
    run("rows", p === null ? [] : rows(p, e));
    run("marks", marks());
    run("off-line", offLine());
    run("plates", plates());
    run("band", band(e));
    run("player-plate", playerPlate());
    if (obs !== null) run("choice", choice(e, obs));
    if (innerWidth <= 1024) run("small", small());
    if (opts.heart === true) run("heart", heart(e));
    if (opts.ghosts === true && obs !== null) run("ghosts", await ghosts(store, e, obs));
    if (opts.staged === true && obs !== null) run("staged", await staged(store, obs));
  } else {
    // Between cases the place stands for the board (office-and-city.md §1.1): its own target (§12.1).
    const hub = (document.body.getAttribute("data-hub") ?? "office") as Snapshot["hub"]["at"];
    const kind: RunScreenKind | null = screen === "board" ? hub : screen === "study" || screen === "fence" || screen === "reward" || screen === "over" || screen === "title" || screen === "tellers" ? screen : null;
    const leads = obs?.screen.view === "board" ? obs.screen.leads.length : 0;
    if (opts.words === false) run("words", []);
    else if (kind !== null && runWords(words) > runTarget(kind, leads)) run("words", [`${runWords(words)} words on ${kind} over ${runTarget(kind, leads)}: ${[...words.words.screen, ...words.words.story].join(" ")}`]);
    else run("words", words.clock.map((c) => `a turn number: ${c}`));
  }
  run("cut", cut());
  run("off-screen", offScreen());
  run("move-on", moveOn());
  run("rarity", rarity(store));
  run("errors", errors(store, since));
  return { screen, results: results.filter((r) => r.problems.length > 0), words: { atRest: atRest(words), screen: words.words.screen.length, cards: words.words.cards.length, rules: words.words.rules.length, line: words.words.line.length } };
}
