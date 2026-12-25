// The last room's lines on the stage (script-lines.ts, script-stage.tsx): every one of them whole, letter for letter, in its
// order, from who says it.
// From yard/: node_modules/.bin/vitest run --config games/beast/client/vitest.config.ts test/script.test.tsx

import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import { speedFactor } from "../../../../packages/shell/src/stage/timing.ts";
import type { ScriptLine } from "../../content/act3/script.ts";
import { AFTER_FIVE, ASKED, CLOSING, FIGHT_TURNS, PREPARES, RUTH_COMES, SCRIPT, TYPED } from "../../content/act3/script.ts";
import { CAGE } from "../../mechanics/types.ts";
import type { Timed } from "../script-lines.ts";
import { CLOSE, CLOSES_ON, STANDS, closePart, lettersAt, linesAt, readsIn, sceneAt, sceneHold, timed } from "../script-lines.ts";
import { CloseAt, LineIn, ScriptAt, heardBetween, scriptBeats, scriptSpots } from "../script-stage.tsx";
import { audioOf } from "../audio.ts";
import { ENTER_KEY, closing, cutOf, scriptNow } from "../script-shots.ts";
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

  it("each come one after another, and his answers after her question", () => {
    for (const t of TURNS) {
      const at = timed(SCRIPT[t]!);
      at.slice(1).forEach((x, i) => expect(x.at, `T${t}`).toBeGreaterThanOrEqual(at[i]!.whole));
    }
    const [asks, answers, adds] = timed(ASKED);
    expect(answers!.at - asks!.at).toBeGreaterThan(readsIn(asks!.line.text));
    // The breath before his answer is the longer one.
    expect(answers!.at - asks!.at - readsIn(asks!.line.text)).toBeGreaterThan(adds!.at - answers!.at - readsIn(answers!.line.text));
    expect([asks, answers, adds].map((x) => x!.place)).toEqual(["her", "him", "him"]);
  });

  it("stand at once with nothing moving, for as long as they take to read: what is typed together, and what is said once that is read", () => {
    for (const t of TURNS) {
      const at = timed(SCRIPT[t]!, true);
      for (const { at: from, place } of at) expect(drawn(at, from).map((d) => d.text).sort()).toEqual(at.filter((x) => x.at === from && (x.place === "machine") === (place === "machine")).map((x) => x.line.text).sort());
      expect(at.map((x) => x.line)).toEqual(SCRIPT[t]);
      expect(at[0]!.upto).toBeGreaterThanOrEqual(readsIn(SCRIPT[t]![0]!.text));
    }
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

  it("go as he ends their turn, and the machine waits for what comes in after the scene", () => {
    const obs = { screen: { view: "encounter", mech: { [CAGE]: { gate: { stage: "script", turn: 3 } } } } } as unknown as Model["obs"];
    const at = (replayKind: "own" | "other" | null) => scriptNow({ obs, shown: null, told: { ran: [], burst: false }, shell: { replayKind } })!.turn;
    expect([at(null), at("own"), at("other")]).toEqual([3, 3, null]);
    const scene = { turn: 6, line: AFTER_FIVE.length - 1, at: 0, over: true } as const;
    expect(now({ ran: [], burst: false, script: scene })).toEqual({ turn: null, held: null, waits: false });
    expect(now({ ran: [], burst: false, script: { turn: 6, line: AFTER_FIVE.length, at: 1 } })).toEqual({ turn: 6, held: null, waits: true });
  });

  it("type a line on from its verb, and never past its end", () => {
    const [x] = timed(SCRIPT[4]!);
    expect(lettersAt(x!, x!.at)).toBe("✻ Reticulating… ".length);
    expect(lettersAt(x!, x!.whole)).toBe(x!.line.text.length);
    expect(lettersAt(x!, x!.upto)).toBeNull();
  });

  it("cut the camera to who says a scene's line at the end of T5, with the line whole beside them", () => {
    const stage = { x: 10, y: 66, w: 1708, h: 510 };
    const model = (line: number, speed: "normal" | "instant" = "normal"): Model => told({ turn: 6, line, at: 0 }, speed);
    const cuts = AFTER_FIVE.map((_l, i) => cutOf(model(i), stage, DESK.him, DESK.her)!);
    expect(cuts.map((c) => c.shot.who)).toEqual([["hero"], ["e9", "ruth"]]);
    // As she comes in they talk across the room, over both their heads (BRIEF 5.168, 2026-12-25): no camera is cut to either.
    for (const line of RUTH_COMES.keys()) expect(cutOf(told({ turn: PREPARES, line, at: 0 }), stage, DESK.him, DESK.her)).toBeNull();
    cuts.forEach((cut, i) => {
      const { part } = cut.shot;
      expect(part.w / part.h).toBeCloseTo(stage.w / stage.h);
      expect(part.h).toBeLessThan(stage.h * 0.7);
      const x = timed(AFTER_FIVE)[i]!;
      expect(renderToStaticMarkup(createElement(LineIn, { line: cut.line!, x, ms: x.at + 400, px: 38, onPress: () => {} }))).toContain(x.line.text);
    });
    expect(cutOf(model(0, "instant"), stage, DESK.him, DESK.her)).toBeNull();
    expect(cutOf(model(AFTER_FIVE.length), stage, DESK.him, DESK.her)).toBeNull();
  });

  // 2026-12-23, as asked: the room goes still, the dialog stands with the sentence whole, her finger comes down on ENTER with
  // no word over it, and then nothing for a full second, at Fast too. One press ends all of it.
  it("close in one hold: the sentence whole, her finger and no word, the key, and a second of nothing", () => {
    const beats = scriptBeats(CLOSES_ON, 0);
    expect(beats.every((b) => b.beat === "hold" && b.press === "ends")).toBe(true);
    const lasts = (factor: number): number => Math.max(...beats.map((b) => (b.beat !== "hold" ? 0 : b.real === true ? b.ms : b.ms * factor)));
    for (const factor of [speedFactor.normal, speedFactor.fast]) expect(lasts(factor) - CLOSE.down * factor).toBe(1000);
    const stage = { x: 10, y: 66, w: 1708, h: 510 };
    const [asks] = timed(CLOSING);
    expect(CLOSING).toHaveLength(1);
    const seen = (ms: number, inCut: boolean) => {
      const m = told({ turn: CLOSES_ON, line: 0, at: 0, part: closePart(ms) });
      const cut = inCut ? cutOf(m, stage, DESK.him, DESK.her) : null;
      const page = renderToStaticMarkup(createElement(CloseAt, { asks: asks!, ms, still: false, cut, px: 38 }));
      return { cut: cut?.shot.who ?? null, still: closing(m) !== "finger", beds: audioOf({}).hush!("fight", null, m) === 0, says: page.replace(/<[^>]*>/g, "").replaceAll("&#x27;", "'") };
    };
    expect(seen(0, true)).toEqual({ cut: null, still: true, beds: false, says: "" });
    expect(seen(CLOSE.asks, true)).toEqual({ cut: null, still: true, beds: false, says: CLOSING[0]!.text });
    expect(seen(CLOSE.finger, true)).toEqual({ cut: [ENTER_KEY.id], still: false, beds: false, says: "" });
    expect(seen(CLOSE.down, true)).toEqual({ cut: [ENTER_KEY.id], still: true, beds: false, says: "" });
    expect(audioOf({}).hush!("fight", null, told({ turn: CLOSES_ON, line: 1, at: 0 }))).toBe(0);
    // Where no camera can cut to her finger, the dialog stands until the key is down.
    expect(seen(CLOSE.finger, false).says).toBe(CLOSING[0]!.text);
    expect(CLOSE.finger - CLOSE.asks).toBeGreaterThanOrEqual(readsIn(CLOSING[0]!.text));
  });

  it("leave their end on her laptop: his percent as a bar, and the dialog once it asks", () => {
    expect(TURNS.flatMap((t) => lidOf(t).share ?? [])).toEqual([0.2, 0.4, 0.6, 0.8]);
    for (const t of TURNS) {
      const { said, asks } = lidOf(t);
      expect(asks, `T${t}`).toBe(t === 8);
      if (!asks) expect((t === PREPARES ? TYPED : SCRIPT[t]!).at(-1)!.text.endsWith(said) && said !== "", `T${t}: ${said}`).toBe(true);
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
