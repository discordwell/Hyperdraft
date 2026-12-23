// What the hovers of a card and of the thing it is aimed at say of the things' own rules (cage.tsx `cardSays`, `aimSays`;
// 2026-12-22): the same signs the play then makes, in words where the pointer is. From yard/:
//   node_modules/.bin/vitest run --config games/beast/client/vitest.config.ts test/says.test.tsx

import { describe, expect, it } from "vitest";
import type { FoeFight } from "../../test/helpers/foe-fight.ts";
import { foeFight, lineOf, playIn } from "../../test/helpers/foe-fight.ts";
import { aimSays, cardSays } from "../cage.tsx";
import type { Shape } from "../shape.tsx";
import { sureOf } from "../signs.tsx";
import { turnOf } from "../turn.tsx";

const turn = (f: FoeFight) => turnOf(f.game, f.s as Shape["state"])!;
const name = (): string => "Surprise!";
/** What the thing `on` says with the first card held over the thing `at`. */
const aimed = (f: FoeFight, at: number, on = at) => aimSays(turn(f), turn(f).previews[`play:${f.hand[0]}:e${f.things[at]}`] ?? null, f.things[on]!, name);
const card = (f: FoeFight): string => cardSays(turn(f), sureOf(Object.entries(turn(f).previews).filter(([k]) => k.startsWith(`play:${f.hand[0]}`)).map(([, p]) => p)), name);

describe("what a card held says of the things' rules", () => {
  it("Left Shoes in the air say that it misses, and those on the floor do not", () => {
    const f = foeFight(["shoes", "shoes"], ["surprise"]);
    expect([aimed(f, 0), aimed(f, 1)]).toEqual([{ misses: false, line: "" }, { misses: true, line: `Your card misses ${lineOf(f, 1).name}, up out of its reach.` }]);
  });

  it("an Office Chair says what rolls on, and to whom", () => {
    const f = foeFight([{ key: "chair", fright: 7 }, "monitor"], ["surprise"]);
    expect(aimed(f, 0).line).toBe("Office Chair rolls 5 Fright on to The Hall Monitor.");
    expect(playIn(f, 0, 0).said).toEqual([aimed(f, 0).line]);
  });

  it("the first card says that the Thing in Gold hands it back, and again that it will hit harder", () => {
    const f = foeFight(["gold", "monitor"], ["surprise"]);
    expect([card(f), aimed(f, 1).line]).toEqual(["The Thing in Gold hands Surprise! back to you.", "The Thing in Gold hands Surprise! back to you."]);
    const g = playIn(f, 0, 1);
    expect([card(g), aimed(g, 1).line]).toEqual(["The Thing in Gold hits 1 harder from now on.", "The Thing in Gold hits 1 harder from now on."]);
  });

  it("a card nobody's rule touches says nothing more", () => {
    const f = foeFight(["monitor"], ["surprise"]);
    expect([card(f), aimed(f, 0)]).toEqual(["", { misses: false, line: "" }]);
  });
});
