// What a finger's tap does in a fight, and what it does not: a tap that is lost, or that does more than was meant, is the
// fault (played through by thumb at 844 by 390, 2026-12-24).

import { expect, it } from "vitest";
import { mounted } from "../../../../packages/shell/test/mounted.ts";
import { OverStage } from "../fight.tsx";

it("a tap on what lies over the stage plays the card that is up, and nothing while none is", async () => {
  const done: string[] = [];
  const act = (key: string) => void done.push(key);
  const up = await mounted(<OverStage takes={"play:9" as never} act={act}><span data-sign="">Old No</span></OverStage>);
  await up.point("data-sign");
  await up.click();
  expect(done).toEqual(["play:9"]);
  const none = await mounted(<OverStage takes={null} act={act}><span data-sign="">Old No</span></OverStage>);
  await none.point("data-sign");
  await none.click();
  expect(done).toEqual(["play:9"]);
});
