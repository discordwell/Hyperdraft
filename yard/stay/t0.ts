import { deck, open, play, toWin, turnOf, lost } from "./lib.ts";
const run = deck({ name: "a", act: 1, cards: ["ollie","ollie","ollie","ollie_180","ollie_flip","brace","brace","five_o","nose_grab","boneless","pebble","photo_incentive"], coin: 99 });
for (let i = 0; i < 2; i++) {
  const t = Date.now(); const r = play(open(run, "a1-pilgrims", i), toWin, {});
  console.log(r.said.join("\n")); console.log(r.state.screen.screen, r.state.run.hp, r.state.run.gold, r.steps, (Date.now() - t) / 1000 + "s");
}
