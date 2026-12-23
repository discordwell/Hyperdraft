// The last room's lines on the stage (script-lines.ts, script-stage.tsx): every one of them whole, letter for letter, in its
// order, from who says it.
// From yard/: node_modules/.bin/vitest run --config games/beast/client/vitest.config.ts test/script.test.tsx

import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import type { ScriptLine } from "../../content/act3/script.ts";
import { AFTER_FIVE, CLOSING, FIGHT_TURNS, SCRIPT } from "../../content/act3/script.ts";
import { CAGE } from "../../mechanics/types.ts";
import type { Timed } from "../script-lines.ts";
import { lettersAt, linesAt, readsIn, sceneAt, sceneHold, timed } from "../script-lines.ts";
import { ScriptAt, heardBetween, scriptBeats, scriptSpots } from "../script-stage.tsx";
import { scriptNow } from "../script-shots.ts";
import type { CageTold, Model } from "../shape.tsx";
import { lidOf } from "../skin/lid.ts";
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

describe("the last room's lines", () => {
  // Regression (2026-12-23): a turn's lines stood as three captions at the most, so T2 showed her question and never his two
  // answers, T3 its first sentence, and the close its permission in four pieces without what comes after it.
  it("each stand whole on the page, letter for letter, in the script's order", () => {
    for (const t of TURNS) expect(whole(timed(SCRIPT[t]!)), `T${t}`).toEqual(SCRIPT[t]);
    expect(whole(timed(AFTER_FIVE))).toEqual(AFTER_FIVE);
    expect(whole(timed(CLOSING))).toEqual(CLOSING);
  });

  it("each come one after another, and his answers after her question", () => {
    for (const t of TURNS) {
      const at = timed(SCRIPT[t]!);
      at.slice(1).forEach((x, i) => expect(x.at, `T${t}`).toBeGreaterThanOrEqual(at[i]!.whole));
    }
    const [asks, answers, adds] = timed(SCRIPT[2]!);
    expect(answers!.at - asks!.at).toBeGreaterThan(readsIn(asks!.line.text));
    // The breath before his answer is the longer one.
    expect(answers!.at - asks!.at - readsIn(asks!.line.text)).toBeGreaterThan(adds!.at - answers!.at - readsIn(answers!.line.text));
    expect([asks, answers, adds].map((x) => x!.place)).toEqual(["her", "him", "him"]);
  });

  it("all stand at once with nothing moving, for as long as they take to read", () => {
    for (const t of TURNS) {
      const at = timed(SCRIPT[t]!, true);
      expect(drawn(at, 0).map((d) => d.text).sort()).toEqual(SCRIPT[t]!.map((l) => l.text).sort());
      expect(at[0]!.upto).toBeGreaterThanOrEqual(readsIn(SCRIPT[t]![0]!.text));
    }
  });

  it("open a turn in about four seconds, and are each heard", () => {
    for (const t of [1, ...FIGHT_TURNS]) {
      const at = timed(linesAt(t, true));
      expect(at.at(-1)!.upto, `T${t}`).toBeLessThanOrEqual(4100);
    }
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
        const now = scriptNow({ obs: null, shown: null, told } as Pick<Model, "obs" | "shown" | "told">)!;
        const beats = scriptBeats(t, i, false);
        if (now.held === null) {
          expect(now.turn).toBe(t);
          expect(beats).toEqual([{ beat: "hold", ms: 0 }]);
          return;
        }
        expect(now.held).toEqual({ turn: t, line: i });
        expect(beats).toContainEqual({ beat: "hold", ms: sceneHold(t, i), press: "ends" });
        const line = sceneAt(t)[i]!;
        expect(sceneHold(t, i)).toBeGreaterThanOrEqual(readsIn(line.text));
        held.push(line);
      });
      expect([...held, ...linesAt(t, held.length > 0)], `T${t}`).toEqual(SCRIPT[t]);
      expect(linesAt(t, false)).toEqual(SCRIPT[t]);
      // What follows the last of them takes a scene off the page, and what is told along with it does not.
      const last = 1000 * (SCRIPT[t]!.length - 1);
      const beside = toldAfter(told, { cue: { t: "event", event: { e: "turnStarted" } }, at: last } as never);
      expect(scriptNow({ obs: null, shown: null, told: beside } as Pick<Model, "obs" | "shown" | "told">)!.held === null).toBe(linesAt(t, true).length > 0);
      told = toldAfter(told, { cue: { t: "event", event: { e: "turnStarted" } }, at: last + 1 } as never);
      expect(scriptNow({ obs: null, shown: null, told } as Pick<Model, "obs" | "shown" | "told">)).toEqual({ turn: t, held: null });
    }
  });

  it("type a line on from its verb, and never past its end", () => {
    const [x] = timed(SCRIPT[4]!);
    expect(lettersAt(x!, x!.at)).toBe("✻ Reticulating… ".length);
    expect(lettersAt(x!, x!.whole)).toBe(x!.line.text.length);
    expect(lettersAt(x!, x!.upto)).toBeNull();
  });

  it("leave their end on her laptop: his percent as a bar, and the dialog once it asks", () => {
    expect(TURNS.flatMap((t) => lidOf(t).share ?? [])).toEqual([0.2, 0.4, 0.6, 0.8]);
    for (const t of TURNS) {
      const { said, asks } = lidOf(t);
      expect(asks, `T${t}`).toBe(t === 8);
      if (!asks) expect(SCRIPT[t === 2 ? 1 : t]!.at(-1)!.text.endsWith(said) && said !== "", `T${t}: ${said}`).toBe(true);
    }
    expect(lidOf(0)).toEqual({ said: "", hers: false, share: null, asks: false });
  });

  it("keep the machine's window off the things' intents", () => {
    const clear = [{ x: 1240, y: 300, w: 70, h: 40 }];
    const { machine } = scriptSpots({ ...DESK, clear });
    expect(machine.y + machine.h).toBeLessThanOrEqual(300);
    expect(machine.y).toBeGreaterThanOrEqual(DESK.room.y);
  });
});
