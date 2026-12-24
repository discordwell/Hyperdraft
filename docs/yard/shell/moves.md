# Moves: every card's blow is seen

A figure of the 3D stage is told which card it is acting for, how far through the move it is, and where the one it
strikes stands. It goes there and does that thing (BRIEF 5.99: one hop or one lunge for every card is not done). On
`yard-trunk` since `189c0cafa`; the contract is `Cast` in `packages/shell/src/cinema/scene.tsx` and `Act` in
`packages/shell/src/stage/director.ts`.

## Write a move

1. In the cue table, a play's `pose` beat names the card: `{ beat: "pose", who, pose: "<the card's slug>" }`, before the
   figure's `attack`. Most games do this already. A foe gets a move the same way: a `pose` for it before its attack.
2. The figure says which names it has a move for, and how each is played.
3. Its `animate` gets the move as `act`, null when there is none.

Here is a whole move: a hop onto a foe's head and back.

    import type { Cast } from "../../../../packages/shell/src/cinema/scene.tsx";

    export function makeCast(key: string): Cast {
      const { root, animate } = build(key);
      return {
        root,
        plays: (name) => (name === "stomp" ? "goes" : false),
        animate(time, attack, hit, act) {
          animate(time, attack, hit);
          if (!act?.to) return;
          const out = act.at < 0.5 ? act.at * 2 : 2 - act.at * 2; // 0 at home, 1 on the foe
          root.position.x = act.to.across * out;
          root.position.y = (act.to.up + act.to.tall) * out + Math.sin(out * Math.PI) * 0.4;
        },
      };
    }

`plays` answers one of three:

- `false`: no such move. The shell leans and lunges, as before.
- `true`: played on the spot. The shell still steps out and lunges, and the figure does its move on top of that.
- `"goes"`: the move takes the figure there and home. The shell's own step out, lunge and lean are left out.

What `act` holds:

- `at`: 0 as it begins, 0.5 on the frame the first blow lands, 1 home again. It waits at 0.5 while the other blows land.
- `to`: where the foe's feet are from the figure's own place: `across` (right is positive) and `up`, and how `tall` the foe
  is. All in the units the figure is built in. `up + tall` is the top of its head. With several foes it goes from one to the
  next. Null when there is nobody.
- `blows`: `landed`, `of` how many, and `next`, 0 to 1 from the last landing to the next. For a hop from foe to foe, add
  `Math.sin(act.blows.next * Math.PI) * 0.4` to the height once `landed` is over 0.
- `name`, and `began`, which tells the same card played twice from one long move.

## What the shell does for you

- It times the move to the blow. More time to get there is a `hold` between the pose and the attack:
  `[pose, { beat: "hold", ms: 300 }, attack]`. Without one a move may have as little as 140 ms, too short
  for a long hop.
- It puts `root` back as it was built before every frame. Set where it is. Never add to where it was.
- It brings the figure home in 200 ms if a hit or another card cuts the move, and the page waits for it.
- The figure's light goes with it, and its shadow stays on the ground.
- A figure that moves its inner parts and not `root` answers `[across, up]`, how far it went.
- With motion off, the move is one still picture of its middle. `time` stands at 0 then, and `act.at` at 0.5.

For a move that strikes nobody: it runs evenly for 700 ms. `ms` on the pose sets another time, and `at: [who]` aims it.

`attack` stays at 0 through a `"goes"` move, so draw the blow from `act`. The foe is knocked back on the frame it is struck,
and `to` stays at the place it stood in.

## Who comes and who goes

- A figure that comes or falls is let through where it stands, on both stages. `looks(art).goesAfter` leaves one lying as it
  fell for so many ms first, for a game that draws the fall.
- **A foe goes down with the blow that fells it:** its fall begins about 60 ms after the blow's own pause, and is heard then,
  while its bar is still running out. Its `defeat` beat is told on the blow's cue with `after`, and what follows (another's
  move, the end of the fight) waits until it lies. This holds on the shell's two stages and on any that hands its falls' times
  to `replay.setGoing` with the third argument (`director.goingMs(who, how, kill)`). `late: true` on the beat keeps the fall
  for its own cue, for a game that says something in between. A fall `by` a move of its own goes with its blow too, and takes
  whoever else falls in its cue along: a boss and what he brought.
- One that stood dark in its place until its turn came gives `was`, the id it stood there under. The stage carries that figure
  on into the light, where it would have drawn a second one beside it.
- Name who comes from the moment they come, not from the end of the turn: the page the player sees is the one before the step
  until the replay is over. `cameIn` in `games/beast/client/table.tsx` reads them from the newest observation.
- **The plate and the intent of a foe that closes up go along with it.** Each sets out from where it stood and comes to its
  new place with its figure, on the shell's two stages and on any that hands `director.away(t)` to the page's `onAway` at
  every picture. A part of your own that belongs to a figure (a mark over its head, what a card would do to it) takes
  `useAlong(figure)` in place of `useArrived(figure)`, and `data-goes-with` with the figure's id. With `useArrived` it waits
  unseen at the new place until the figure stands there.
- **One that stays as the row closes up comes to its new size and its new ground on the way there**, with its first step and
  not before it, or over a third of a second where it keeps its place. Who rides on another is drawn larger or smaller as that
  one is. `director.whereIs(who, t)` gives all of it at any moment. The scene only names where each stands and how tall.
- The page is at rest only when the plates and intents of the last to come are up. `__yard.settled()` waits for it.

## A stage of your own

A game that draws its own stage with `StageDriver` gives `plays: (who, name) => ...` where it gives `poses` and `looks`.
Each frame it asks `director.actAt(rig, now)` for the act (ask `plays` before you use it) and draws the figure
`act.to.across * rig.height` px across. When the act is gone, draw it at its last offset times `director.awayAt(rig, now)`,
which goes from 1 to 0 on the way home.

Draw one picture a frame. Several things ask for one on the same frame: your clock's round, a cue that lands, the scene the
page writes. Give them all `frameEnd` (`packages/shell/src/stage/frame-end.ts`):

```ts
const end = frameEnd(draw);                                       // `draw` begins with `end.drew()`
replay.subscribe((cue) => { driver.onCue(cue); end.ask(); });     // a cue asks, and never draws
clock.loop(() => { end.ask(); return active; });
onApi({ probe: () => { end.settle(); return facts; }, ... });     // what a test reads is drawn first
```

A press that skips a foe's turn lands every cue that is left at once. A stage that drew for each drew 37 pictures before
the page answered.

## See it

- `?sharp=0.4` in the address draws the stage at less than half its size, for a machine with no graphics card.
- `?widest=3456` lets a 3D stage be drawn as many pixels wide as the window has, where 2048 is the most without it. Look at both
  on the machine that is to show it, and time a frame of each.
- `?hooks=1&frozen=1` holds the clock. `await __yard.press("play:3:e1")`, then `await __yard.clock.advance(16)` for each
  frame. `__yard.stage().figures` says where each figure is drawn and its `act`: the name and how far through.
- Look at the frame where `act.at` is 0.5. The figure should be on the foe, and the number should be up.
