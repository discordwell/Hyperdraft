import { buildExampleState, cardId, cardUid, caseId, enemyUid, observe, step } from "../../../../packages/core/src/index.ts";
import { noir } from "../../../../packages/content-noir/src/index.ts";

const deck = [
  ["Skin", "get_under_his_skin"],
  ["Cheap", "cheap_shot"],
  ["Knuckle", "knuckle_up"],
  ["Duck", "duck"],
  ["Jab", "jab"],
  ["Friend", "mutual_friend"],
].map(([label, id]) => ({ label, card: cardId(id), upgraded: false }));
let state = buildExampleState(noir, {
  difficulty: "regular",
  hp: 70,
  gold: 99,
  relics: [],
  flags: [],
  case: caseId("twelve_dollars_and_a_watch"),
  deck,
  shuffles: [["Skin", "Cheap", "Knuckle", "Duck", "Jab", "Friend"], ["Skin", "Cheap", "Duck", "Jab"]],
  picks: [],
  enemies: { PickA: 1, PickB: 2, Peacoat: 3 },
});
for (const action of [
  { t: "play", card: cardUid(1), target: enemyUid(1) },
  { t: "play", card: cardUid(2), target: enemyUid(1) },
  { t: "play", card: cardUid(3), target: null },
  { t: "endTurn", spend: [], optionalFirst: false },
  { t: "play", card: cardUid(4), target: null },
] as const) {
  const r = step(noir, state, action);
  if (!r.ok) throw new Error(JSON.stringify(r.rejected));
  state = r.state;
}
const { run, screen: s } = observe(noir, state);
if (s.view !== "encounter") throw new Error(s.view);
console.log(JSON.stringify({
  hp: run.hp, incoming: s.incoming, energy: s.energy, block: s.block,
  statuses: s.statuses, enemies: s.enemies, unseen: s.unseenCount,
  discard: s.discard.map((c) => c.name), exhausted: s.exhausted.map((c) => c.name),
  hand: s.hand.map(({ name, text, paired }) => ({ name, text, paired })),
}, null, 2));
const next = step(noir, state, {t:"endTurn", spend:[], optionalFirst:false});
if (!next.ok) throw new Error(JSON.stringify(next.rejected));
console.log("Committed HP after the enemy phase:", observe(noir,next.state).run.hp);
