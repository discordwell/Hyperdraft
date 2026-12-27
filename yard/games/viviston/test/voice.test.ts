import { beforeEach, expect, test, vi } from "vitest";
import type { Ev, Fight } from "../client/fight/seam.ts";
import { board, events } from "./board.ts";

const heard: unknown[][] = [];
vi.mock("../client/sound/mouth.ts", () => ({ sound: new Proxy({}, { get: (_, name) => (...with_: unknown[]) => void heard.push([name, ...with_]) }) }));
const { voice } = await import("../client/fight/voice.ts");

const foe = (id: string, kind: string, acts: Fight["foes"][number]["acts"] = []): Fight["foes"][number] => ({ id, kind, hull: 9, max: 9, slot: 0, rib: null, tame: false, acts });
const hand = (on: string | null): Fight["arms"][number] => ({ id: "a1", card: "palm", grip: 3, on, acted: false, limp: false });
const fight = (foes: Fight["foes"], arms: Fight["arms"] = [hand(null)]): Fight => ({ turn: 1, blood: 9, max: 9, arms, foes, things: [], wounds: [], over: null });
/** What is heard of one event, with these ships there. */
const of = (foes: Fight["foes"], e: Ev): unknown[][] => {
  const v = voice();
  v.knows(fight(foes));
  heard.length = 0;
  v.say(e);
  return [...heard];
};
beforeEach(() => void (heard.length = 0));

// Ifeoma kept the ships quiet, the rules called that `still` as the board called the moment before the last ship breaks, and the music of the last fight was gone after its second turn (2026-12-23).
test("ships that are kept quiet do not end the music, and a hand that is put to sleep does not come out of her", () => {
  const quiet = (events(board({ hand: ["palm", "palm"], foes: [{ acts: [] }], people: ["ifeoma"] }), "end") as unknown as readonly Ev[]).filter((e) => e.t === "still");
  expect(quiet).not.toEqual([]);
  for (const e of [...quiet, { t: "out", arm: "a1", n: 2 }]) expect(of([foe("f1", "picket")], e)).toEqual([]);
});
