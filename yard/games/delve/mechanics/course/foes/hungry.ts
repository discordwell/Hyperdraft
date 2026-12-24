// The Lamp-eater (2026-12-22): on its turn it takes the light of Wren's that was set last and grabs her once, and with
// none lit it makes its move, twice as hard. What it ate is lit again beside the course the moment it falls. (A light
// bought its whole turn at first, so the player was safest going slowly.)

import type { EnemyUid } from "../../../../../packages/core/src/index.ts";
import { caseDef, enemyByUid } from "../../../../../packages/core/src/index.ts";
import type { Built, HeldLight } from "../../types.ts";
import { giveLight, lightsByAge, takeLight } from "../ops/lights.ts";
import type { Foe, FoeCtx } from "./foe.ts";

/** What each light in it adds to its blow, Regular and Hard: shared over the hits of a blow of two, so an even number. */
export const LIT = [2, 4] as const;
/** The lights that count in its blow: with more, one alone struck for over half of Wren's health, past every wall and in the dark. */
export const LIT_MOST = 2;

/** The move it makes while there is a light to eat, never one of its order (content/act3/foes.ts). */
const FEED = "Feed";
/** The move it opens on where it joins a fight late (content/act3/fights.ts `hardLater`): it eats nothing and strikes nobody. */
const CREEPS = "Creep In";

/** The light it will eat: the newest but for one each that the Lamp-eaters before it in the line will have eaten by then. */
const its = (x: FoeCtx): Built | undefined => {
  const line = x.es.enc.enemies;
  const before = line.slice(0, line.findIndex((e) => e.uid === x.foe)).filter((e) => x.c.foes?.[e.uid]?.ask === x.me.ask && e.intent?.hesitate === false && !e.justIn);
  return lightsByAge(x.c, x.data)[before.length];
};
/** Whether its fight sets two of its kind together: each strikes half as hard the whole fight, the one left standing too (2026-12-22: at their full hits the pair took 457 health where the two in order took 124; test/act3.soak.test.ts). */
const paired = (x: FoeCtx): boolean => {
  const kind = enemyByUid(x.es, x.foe as EnemyUid)?.enemy;
  return caseDef(x.es.game.content, x.es.enc.caseId).enemies.filter((e) => e.enemy === kind).length > 1;
};
/** The light it eats as its turn comes, until it has. */
const meal = (x: FoeCtx): Built | undefined => (x.move !== FEED || x.me.own?.["ate"] === x.es.enc.turn ? undefined : lightsByAge(x.c, x.data)[0]);
/** Shows the move the lights give it now. */
const look = (x: FoeCtx): void => {
  if (x.move !== null && x.move !== CREEPS) x.show(its(x) === undefined ? x.order : FEED);
};
const held = (x: FoeCtx): readonly HeldLight[] => (x.me.own?.["held"] as unknown as readonly HeldLight[] | undefined) ?? [];
/** What the lights in it add to its blow: one it eats this turn from its next. */
const burns = (x: FoeCtx): number => LIT[x.hard ? 1 : 0] * Math.min(LIT_MOST, held(x).length - (x.me.own?.["ate"] === x.es.enc.turn ? 1 : 0));

export const hungry: Foe = {
  says: (hard) => `It eats your newest light and grabs you; with none, twice as hard. Each light in it adds ${LIT[hard ? 1 : 0]}, up to ${LIT_MOST * LIT[hard ? 1 : 0]}.`,
  brief: () => "It eats your newest light as it grabs you; with none to eat it grabs twice as hard.",
  more: [
    "It eats on its turn, after your Work, so a light still does its work in the turn you set it. Of two set in one Work, the one further right is the newest.",
    "Your lights stay in it while it stands, and each adds to its blow from the turn after it was eaten. The moment it falls, each is lit again beside the blocks.",
    "The light of a wall or of a Lamp Cairn goes out, and the thing itself stays where it stands. It burns there again when the Lamp-eater falls.",
    "Two Lamp-eaters eat a light each. With one light between them, the second finds none and makes its whole move.",
    "Two together strike half as hard.",
    "Beside the Lamp-thief, on Hard, it creeps in on turn 3 and strikes from turn 4.",
    "It cannot eat the light of a fight that is lit from the start. If it loses its move, it eats nothing that turn.",
  ],
  puts: { move: FEED, says: "It Feeds whenever a light of yours is left for it as your Work ends." },
  seen: true,
  shows: (x, picked) => (picked === CREEPS || its(x) === undefined ? picked : FEED),
  counted: look,
  blow: (x, as) => ({ amount: Math.round(paired(x) ? as.amount / 2 : as.amount) + burns(x) / as.times, times: as.times }),
  blows: burns,
  // One before it that falls leaves it a light, and gives back those it had eaten.
  sees: look,
  snuffs: meal,
  acts: (x) => {
    const light = meal(x);
    if (light === undefined) return;
    const now = [...held(x), takeLight(x.c, x.data, light)];
    x.me.own = { held: now as never, ate: x.es.enc.turn };
    x.me.holds = now.map((l) => l.uid);
    x.sign("eats", { light: light.uid });
  },
  falls: (x) => {
    for (const l of held(x)) if (giveLight(x.c, x.data, l)) x.sign("gives", { light: l.uid });
  },
};
