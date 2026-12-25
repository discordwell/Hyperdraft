// The last room's lines on the stage (script-lines.ts, script-stage.tsx): every one of them whole, letter for letter, in its
// order, from who says it.
// From yard/: node_modules/.bin/vitest run --config games/beast/client/vitest.config.ts test/script.test.tsx

import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import type { ScriptLine } from "../../content/act3/script.ts";
import { AFTER_FIVE, CLOSING, FIGHT_TURNS, PREPARES, SCRIPT } from "../../content/act3/script.ts";
import { CAGE } from "../../mechanics/types.ts";
import type { Timed } from "../script-lines.ts";
import { CLOSES_ON, STANDS, linesAt, readsIn, sceneAt, sceneHold, timed } from "../script-lines.ts";
import { ScriptAt, heardBetween, scriptBeats, scriptSpots } from "../script-stage.tsx";
import { scriptNow } from "../script-shots.ts";
import type { CageTold, Model } from "../shape.tsx";
import { toldAfter } from "../slice.tsx";
import type { Stand } from "../table.tsx";

const TURNS = Object.keys(SCRIPT).map(Number);
const stand = (id: string, x: number, height: number): Stand => ({ id, feet: { x, y: 560 }, height, intent: { x, y: 560 - height } }) as Stand;
const DESK = { him: stand("hero", 170, 420), her: stand("e9", 1550, 230), room: { x: 10, y: 66, w: 1708, h: 510 }, clear: [], phone: false };
const spots = scriptSpots(DESK);

const PLAIN: Readonly<Record<string, string>> = { "&#x27;": "'", "&quot;": '"', "&amp;": "&", "&gt;": ">", "&lt;": "<" };
/** The lines a moment draws, by who says each: their words as the page holds them. */
const drawn = (lines: readonly Timed[], ms: number): readonly { readonly by: string; readonly text: string }[] =>
  [...renderToStaticMarkup(createElement(ScriptAt, { lines, ms, spots })).matchAll(/<(p|span)[^>]*data-script-line=""[^>]*data-by="([a-z]+)"[^>]*>(.*?)<\/\1>(?=<|$)/g)].map(([, tag, by, inner]) => ({
    by: by!,
    text: (tag === "p" ? inner! : inner!.split("</span>")[0]!).replace(/<[^>]*>/g, "").replace(/&#?\w+;/g, (x) => PLAIN[x] ?? x),
  }));

/** The lines that stand whole at some moment for as long as `least`, in the order they do. */
function whole(lines: readonly Timed[], least = 450): readonly ScriptLine[] {
  const since = new Map<ScriptLine, number>();
  const end = Math.max(...lines.map((x) => x.upto));
  for (let ms = 0; ms <= end; ms += 25) for (const { line } of lines) if (drawn(lines, ms).some((d) => d.by === line.by && d.text === line.text)) since.set(line, (since.get(line) ?? 0) + 25);
  return [...since].filter(([, n]) => n >= least).map(([l]) => l);
}

/** The page's model with as much of the script told. */
const told = (script: CageTold["script"], speed: "normal" | "instant" = "normal"): Model => ({ obs: null, shown: null, told: { ran: [], burst: false, script }, shell: { replayKind: "other", settings: { motion: "full", speed } } }) as unknown as Model;

/** Where the script stands as the replay of a turn's end has told as much. */
const now = (told: CageTold | null) => scriptNow({ obs: null, shown: null, told, shell: { replayKind: "other" } });

describe("the last room's lines", () => {
  // Regression (2026-12-23): a turn's lines stood as three captions at the most, so T2 showed her question and never his two
  // answers, T3 its first sentence, and the close its permission in four pieces without what comes after it.
  it("each stand whole on the page, letter for letter, in the script's order", () => {
    for (const t of TURNS) expect(whole(timed(SCRIPT[t]!)), `T${t}`).toEqual(SCRIPT[t]);
    expect(whole(timed(AFTER_FIVE))).toEqual(AFTER_FIVE);
    expect(whole(timed(CLOSING))).toEqual(CLOSING);
  });

  it("open a turn in five seconds at the most, the machine's whole for two of them, and are each heard", () => {
    for (const t of FIGHT_TURNS) {
      const at = timed(linesAt(t, true));
      expect(at.at(-1)!.upto, `T${t}`).toBeLessThanOrEqual(5000);
    }
    for (const t of FIGHT_TURNS) expect(whole(timed(linesAt(t, true)), STANDS), `T${t}`).toEqual(linesAt(t, true));
    for (const t of TURNS) {
      const at = timed(SCRIPT[t]!);
      const heard = at.map((x) => heardBetween(at, x.at - 1, x.whole));
      heard.forEach((h, i) => expect(h.length, `T${t} line ${i + 1}`).toBeGreaterThan(at[i]!.hand === null && at[i]!.place === "machine" && i > 0 && at[i - 1]!.place === "machine" ? -1 : 0));
    }
  });

  // The scenes at T5's end and T7's are the replay's (gate.ts tells them as the turn after begins); the turn then opens on
  // what is left. One hurried past is said by the turn it opens.
  it("reach the page by the events that tell them, a scene's on the replay and the rest beside his cards", () => {
    for (const t of TURNS) {
      let told: CageTold | null = null;
      const held: ScriptLine[] = [];
      SCRIPT[t]!.forEach((_l, i) => {
        told = toldAfter(told, { cue: { t: "event", event: { e: "mech", by: CAGE, ev: "script", n: t } }, at: 1000 * i } as never);
        const is = now(told)!;
        const beats = scriptBeats(t, i);
        if (is.held === null) {
          expect(is.turn).toBe(t);
          // The machine's on a fight turn, too: what comes in waits until it has been read (2026-12-23, as asked). And the last
          // of what is said as Ruth sits down: his turn is over by then, so all of it is waited for (2026-12-25, as asked).
          const waits = SCRIPT[t]![i]!.by === "terminal" || (t === PREPARES && i === SCRIPT[t]!.length - 1);
          expect(is.waits).toBe(waits);
          expect(beats).toEqual([waits ? { beat: "hold", ms: Math.max(...timed(linesAt(t, true)).map((x) => x.upto)), press: "over" } : { beat: "hold", ms: 0 }]);
          return;
        }
        expect(is).toMatchObject({ held: { turn: t, line: i, part: "still" }, waits: false });
        // What is told along with it does not take it off the page.
        expect(now(toldAfter(told, { cue: { t: "event", event: { e: "turnStarted" } }, at: 1000 * i } as never))).toEqual(is);
        // The close is one hold.
        if (t === CLOSES_ON) return void held.push(...sceneAt(t));
        expect(beats).toContainEqual({ beat: "hold", ms: sceneHold(t, i), press: "ends" });
        const line = sceneAt(t)[i]!;
        expect(sceneHold(t, i)).toBeGreaterThanOrEqual(readsIn(line.text));
        held.push(line);
      });
      expect([...held, ...linesAt(t, held.length > 0)], `T${t}`).toEqual(SCRIPT[t]);
      expect(linesAt(t, false)).toEqual(SCRIPT[t]);
      // What follows the last of them does.
      told = toldAfter(told, { cue: { t: "event", event: { e: "turnStarted" } }, at: 1000 * SCRIPT[t]!.length } as never);
      expect(now(told)).toEqual({ turn: t, held: null, waits: false });
    }
  });
});
