// The text game's kit (rules 189-193; Her Mark 4c, R4): the run line names the kit in the act that keeps it, a step
// worked with a piece says which and what gave it its start, and the log says each piece that goes in, what an elite's
// puts out, and a find the kit did not take. Before R4 the text game had no kit.

import { describe, expect, it } from "vitest";
import type { EncounterView, EventBlock, KitPiece, KitPieceView, LeavingPieceView, Observation } from "@yard/core";
import { caseId } from "@yard/core";
import { narrate, renderObservation } from "../src/index.ts";
import { copy, encounterObservation } from "./fixtures.ts";

type Enc = Observation & { screen: EncounterView };

const BOOK: KitPieceView = { kind: "book", name: "The Trust's books", picture: "piece/page_one", from: caseId("the_reading_room"), elite: false, says: "" };
const CHALK: KitPieceView = { kind: "chalk", name: "Tuesday's mark", picture: "piece/chalk", from: "carried", elite: false, says: "" };

describe("the text game's kit", () => {
  it("names the kit on the run line in the act that keeps it, empty or not, and says nothing of one before", () => {
    const before = encounterObservation();
    expect(renderObservation(before).split("\n")[0]).not.toContain("kit");
    const empty = { ...copy(before), run: { ...before.run, kit: [] } };
    expect(renderObservation(empty).split("\n")[0]).toContain(", kit: empty");
    const held = { ...copy(before), run: { ...before.run, kit: [BOOK, CHALK] } };
    expect(renderObservation(held).split("\n")[0]).toContain(", kit: The Trust's books (book), Tuesday's mark (chalk)");
  });

  it("says a step's piece and what gave it its start", () => {
    const o = copy(encounterObservation()) as Enc;
    const s = o.screen as { beats: EncounterView["beats"] };
    const first = s.beats[0]!.steps[0]!;
    s.beats = [{ ...s.beats[0]!, steps: [{ ...first, piece: CHALK, startedBy: ["Tuesday's mark", "The letter"] }, ...s.beats[0]!.steps.slice(1)] }, ...s.beats.slice(1)];
    const line = renderObservation(o).split("\n").find((l) => l.includes(first.name))!;
    expect(line).toContain(", with Tuesday's mark (chalk). Started by: Tuesday's mark; The letter");
  });

  it("lays out a full kit's three and the new one with what each does, and the log says the new one was left when it was", () => {
    const o = encounterObservation();
    const bell: LeavingPieceView = { kind: "bell", name: "A service bell", picture: "piece/bell", from: caseId("ashworths_mirrors"), elite: true, symbol: "boot", says: "A step of its own in the last case.", pays: 15 };
    const asked: Observation = { ...copy(o), screen: { view: "study", left: 1, upgrades: [], does: "leavePiece", paid: true, pieces: [{ ...CHALK, symbol: "key", says: "A step of its own in the last case." }, bell] } };
    const text = renderObservation(asked);
    expect(text).toContain("Your kit is full. Pick which one stays behind:\n  Tuesday's mark (key): A step of its own in the last case.\n  A service bell (boot), new: A step of its own in the last case.");
    const events: EventBlock[] = [{ block: "reward", label: "x", children: [{ e: "pieceRefused", find: { kind: "bell", name: "A service bell" }, case: caseId("ashworths_mirrors") }] }];
    expect(narrate(events, asked, o)).toEqual(["Left behind: A service bell."]);
  });

  it("logs a piece going in, an elite's putting one out, and a find refused", () => {
    const o = encounterObservation();
    const piece = (p: KitPieceView): KitPiece => ({ kind: p.kind, name: p.name, from: p.from, elite: p.elite });
    const service: KitPiece = { kind: "bell", name: "A service bell", from: caseId("ashworths_mirrors"), elite: true };
    const trolley: KitPiece = { kind: "bell", name: "A trolley bell", from: caseId("the_last_car_up_the_hill"), elite: false };
    const events: EventBlock[] = [
      {
        block: "reward",
        label: "closing",
        children: [
          { e: "piece", piece: piece(BOOK), replaced: null },
          { e: "piece", piece: service, replaced: trolley },
          { e: "pieceRefused", find: { kind: "candle", name: "A tallow candle" }, case: caseId("rats_in_the_coal_cellar_act3") },
        ],
      },
    ];
    expect(narrate(events, o, o)).toEqual(["Kit: The Trust's books.", "Kit: A service bell, in place of A trolley bell.", "Your kit has no room for A tallow candle."]);
  });
});
