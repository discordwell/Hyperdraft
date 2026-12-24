import { writeFileSync } from "node:fs";
import { game } from "../../../content/index.ts";
import { card, fight } from "../../../content/keys.ts";
import { fightStart } from "../../record.ts";
import { act } from "../../../test/helpers/train-fixture.ts";
const deck = ["headbutt", "brace", "mail_car", "headbutt", "brace", "steam_hammer", "headbutt", "brace", "coal_shovel", "firebox_blast", "headbutt", "brace", "headbutt", "brace", "headbutt", "brace", "headbutt", "brace", "headbutt", "brace", "headbutt", "brace", "headbutt", "brace"] as const;
const out: Record<string, unknown> = {};
for (const difficulty of ["hard", "regular"] as const) {
  let s = fightStart(game, { caseId: fight("a3_devil_moon"), deck: deck.map((c) => ({ card: card(c), tier: 0 })), hp: 72, maxHp: 80, flatcars: 6, seed: 3, difficulty });
  out[`${difficulty}-1`] = { inner: s, seam: [] };
  const uid = (n: number): number => (s.screen as any).enc.piles.hand[n].uid;
  s = act(s, `endTurn:${uid(0)}@1,${uid(1)}@2`, game).state; out[`${difficulty}-2`] = { inner: s, seam: [] };
  s = act(s, "endTurn:", game).state; out[`${difficulty}-3`] = { inner: s, seam: [] };
}
writeFileSync(process.argv[2]!, JSON.stringify(out));
