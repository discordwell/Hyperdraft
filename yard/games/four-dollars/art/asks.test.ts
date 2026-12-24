import { expect, it } from "vitest";
import type { AskList } from "./asks.ts";
import { asksOf } from "./asks.ts";
import { finishOfKind } from "../../../tools/art/finals.ts";

it("finishes a picture as what its key says it is, whatever its list calls it", () => {
  const list = { subjects: [{ key: "char.somebodys_cousin.idle", kind: "Person in a fight", size: [1024, 1536] }, { key: "bust.irma_krantz", kind: "Face", size: [1024, 1024] }, { key: "char.goon.idle", size: [1024, 1536] }] } as AskList;
  const asks = [...asksOf([list]).values()];
  expect(asks.map((a) => a.kind)).toEqual(["char", "bust", "char"]);
  for (const a of asks) expect(finishOfKind(a.kind), a.key).not.toBeNull();
});
