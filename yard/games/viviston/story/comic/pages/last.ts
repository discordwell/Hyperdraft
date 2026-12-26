// The last page of a run. Won: the city, and one small panel by whom she beat. Lost on the way: the pods, each with one
// person in it and a light on, and then the four again, somewhere, with a pencil. The city taken: the shelter from inside.

import type { Page, Panel } from "../../../client/comic/page.ts";

export type Last = {
  readonly how: "won" | "lost" | "taken";
  /** The kind of ship she was lost to, and its name. */
  readonly by?: { readonly kind: string; readonly name: string };
  /** The flagship that was beaten. */
  readonly flagship?: string;
  readonly lights: number;
};
const WON: Readonly<Record<string, Panel>> = {
  talok: { id: "Z2", box: [48, 1066, 1104, 486], picture: { of: "last-pod" }, sees: "A pod, very small, very far away. In it, his arms folded, sits Talok.", says: [{ who: "Talok", text: "I hate humans.", at: [430, 1150], to: [[604, 1254]] }] },
  everythingInItsPlace: { id: "Z2", box: [48, 1066, 1104, 486], picture: { of: "last-provost" }, sees: "The Provost, tall, gray and out of breath, with one bag. Brock Johnson holds out a sandwich to him.", says: [{ who: "The Provost", text: "My people came here. Is there room for one more?", at: [200, 1122], to: [[352, 1104]], wide: 270 }, { who: "Brock Johnson", text: "Have you eaten?", at: [578, 1112], to: [[736, 1194]] }] },
  appeal: { id: "Z2", box: [48, 1066, 1104, 486], picture: { of: "last-appeal" }, sees: "The long white house, its door shut. A sheet of paper drifts down from it.", says: [{ who: "From the house", kind: "court", text: "The Court finds for the ship.", at: [600, 1140], wide: 460 }] },
};
export function lastPage({ how, by, flagship = "", lights }: Last): Page {
  if (how === "won") {
    const beaten = WON[flagship];
    return { id: "Z", comes: "settles", panels: [
      { id: "Z1", box: [48, 48, 1104, beaten === undefined ? 1504 : 1000], picture: { of: "last-won", lays: [{ put: `quarters:${lights}`, at: [0.5, 0.36], w: 0.92 }, { put: "last-hands" }] }, near: [[70, 690, 720, 350]], sees: `Viviston with ${lights} of its quarters lit. On the outer field she lies with all her hands still up. Jennifer Holdstal stands before her.`, says: [{ who: "Jennifer Holdstal", text: "You can put those down now.", at: [262, 916], to: [[516, 806]], wide: 300 }] },
      ...(beaten === undefined ? [] : [beaten]),
    ] };
  }
  if (how === "taken") return { id: "Z", comes: "settles", panels: [{ id: "Z1", box: [48, 48, 1104, 1504], picture: { of: "last-door" }, near: [[180, 170, 790, 640]], sees: "The red double door of the shelter, from inside, bent and barred. Everybody is in there, wrapped in blankets, and Brock Johnson sits before the door like a cork. Jennifer Holdstal stands with him, her back to us.", says: [{ who: "Jennifer Holdstal", text: "Give us a minute.", at: [440, 246], to: [[486, 640]] }] }] };
  return { id: "Z", comes: "settles", panels: [
    { id: "Z1", box: [48, 48, 1104, 880], picture: { of: "last-pods", lays: by === undefined ? [] : [{ put: `ship:${by.kind}`, at: [0.84, 0.2], w: 0.15, turn: -8, flip: true }] }, near: [[170, 144, 880, 706]], sees: `Dozens of pods, each with one person in it and a light on.${by === undefined ? "" : ` The ${by.name.replace(/^The /, "")} goes off, small already.`}`, says: by === undefined ? [] : [
      { who: "The second mate", text: "What was that called?", at: [286, 196], to: [[404, 330]], wide: 260 }, { who: "The third mate", text: `The ${by.name.replace(/^The /, "")}.`, at: [618, 356], to: [[602, 464]] }, { who: "The captain", text: "Write it down.", at: [826, 528], to: [[838, 606]] },
    ] },
    { id: "Z2", box: [48, 946, 1104, 606], picture: { of: "last-blankets" }, sees: "A table before a bare wall, and at it four quite different people in blankets, laughing. Before them lies a drawing of the ship, one of her arms only sketched, and one of the four has the pencil.", says: [{ who: "One of the four", text: "Right. Five arms or six?", at: [768, 1004], to: [[906, 1108]], wide: 280 }] },
  ] };
}
