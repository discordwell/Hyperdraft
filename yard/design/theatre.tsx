import { useLayoutEffect, useRef, useState } from 'react';
import type { StageProps, StageProbe } from '../packages/shell/src/game.ts';
import { unavailable } from '../packages/shell/src/cinema/scene.tsx';
import { StandardStage } from '../packages/shell/src/stage/Stage.tsx';
import { StageClock } from '../packages/shell/src/stage/driver.ts';
import { levelOf } from '../packages/shell/src/stage/level.ts';
import { createStage, type Move } from './stage.js';

type Shot = { move: Move; start: number; contact: number; end: number };

export function theatre(train: boolean) {
  return function Theatre(props: StageProps) {
    const latest = useRef(props);
    latest.current = props;
    const canvas = useRef<HTMLCanvasElement>(null);
    const refresh = useRef(() => {});
    const [failed, fail] = useState(unavailable);
    const { rect, backdrop } = props.scene;
    useLayoutEffect(() => {
      const surface = canvas.current;
      if (!surface || failed) return;
      let stage: ReturnType<typeof createStage>;
      try { stage = createStage(surface, train); }
      catch { fail(true); return; }
      const { clock, replay } = latest.current;
      const timer = new StageClock(clock, replay);
      const poses = new Map<string, string>();
      const act = !train && /mouth/.test(backdrop) ? 6 : !train && /shaft/.test(backdrop) ? 5 :
        !train && /clockworks|lost_hour/.test(backdrop) ? 4 : !train && /vents|undercity/.test(backdrop) ? 3 :
        /moon|dome|deep_end|act3/.test(backdrop) ? 2 : /works|front|act2/.test(backdrop) ? 1 : 0;
      let active = true, renders = 0, presented = '', last = -100;
      let shot: Shot | undefined;
      let facts: StageProbe;
      let slots: string[] = [];
      let aliases = new Map<string, string>();
      function draw() {
        const current = latest.current;
        const level = levelOf(current.motion());
        const stamp = timer.now();
        const frozen = current.frozen && !current.holding?.();
        if (level === 'off' || frozen || (shot && stamp >= shot.end)) shot = undefined;
        const move = shot?.move;
        const fraction = !shot ? 0 : stamp < shot.contact ? .6 * (stamp - shot.start) / Math.max(1, shot.contact - shot.start)
          : .6 + .4 * (stamp - shot.contact) / Math.max(1, shot.end - shot.contact);
        const anchors = stage.frame(frozen ? 0 : stamp / 1000, move, Math.max(0, fraction), level);
        const figures = current.scene.figures.flatMap(figure => {
          const id = aliases.get(figure.id);
          const anchor = anchors.find(item => item.id === id);
          if (!anchor) return [];
          const { x, y } = anchor;
          const hit = move?.at === id && fraction >= .58 && fraction < .85;
          const size = anchor.top ? y - anchor.top : figure.height;
          return [{ id: figure.id, x, y, pose: hit ? 'hit' : move?.who === id ? 'attack' : 'idle',
            skew: 0, rotation: 0, flash: hit, alpha: 1, rise: figure.feet.y - y,
            box: { x: x - size / 2, y: y - size, w: size, h: size } }];
        });
        facts = { t: stamp, acting: current.scene.acting, moving: !!shot, renders: ++renders, figures };
        const ids = figures.map(figure => figure.id);
        if (ids.join('|') !== presented) { presented = ids.join('|'); current.onPresent(ids); }
      }
      refresh.current = () => {
        const { figures, rect } = latest.current.scene;
        const visible = figures.filter(figure => figure.kind !== 'waiting');
        const row = visible.filter(figure => figure.art.startsWith('car_') && figure.art !== 'car_caboose')
          .sort((first, second) => first.feet.x - second.feet.x);
        slots = row.map(figure => figure.id);
        aliases = new Map();
        const cast = visible.flatMap(figure => {
          const { id, art } = figure;
          if (train && (art === 'engine' || art === 'player' || art.startsWith('car_'))) {
            aliases.set(id, art === 'car_caboose' ? `car${row.length + 1}` : `car${slots.indexOf(id) + 1}`);
            return [];
          }
          const key = art === 'player' ? 'player' : id;
          aliases.set(id, key);
          return [{ id: key, kind: art, left: (figure.feet.x / rect.w - .5) * (train ? 17 : 15) }];
        });
        stage.place(act, row.map(figure => figure.art === 'car_empty' ? null : figure.art.slice(4)), cast);
        draw();
      };
      const lost = () => fail(true);
      surface.addEventListener('webglcontextlost', lost);
      replay.setReach(() => levelOf(latest.current.motion()) === 'lively' ? 520 : 300);
      replay.setGoing(() => 360);
      replay.setPlaced(() => true);
      const unsubscribe = replay.subscribe(cue => {
        const { t: start, dur } = timer.of(cue);
        if (cue.snap) { shot = undefined; poses.clear(); draw(); return; }
        for (const beat of cue.beats) {
          if (!('who' in beat) || beat.who === null) continue;
          const id = beat.who;
          const who = aliases.get(id) ?? id;
          if (beat.beat === 'hit' || beat.beat === 'defeat') {
            if (shot && shot.move.at === who) {
              shot.move.defeat = beat.beat === 'defeat';
              shot.contact = start;
              shot.end = start + 360;
            } else {
              shot = { move: { who: '', at: who, pose: beat.beat, hit: true, defeat: beat.beat === 'defeat' }, start, contact: start, end: start + 360 };
            }
            continue;
          }
          if (beat.beat !== 'pose' && beat.beat !== 'attack') continue;
          if (beat.beat === 'pose') poses.set(id, beat.pose);
          const slot = slots.indexOf(id);
          const move: Move = { who: who === 'car0' ? 'player' : who, pose: poses.get(id) ?? 'attack' };
          if (move.pose === 'fist_bump') poses.delete(id);
          if (slot >= 0) move.slot = slot;
          if (beat.beat === 'attack') {
            const target = beat.at[0];
            if (target) move.at = aliases.get(target) ?? target;
            move.hit = true;
            poses.delete(id);
          }
          const contact = start + Math.max(1, dur);
          shot = { move, start, contact, end: contact + 360 };
        }
        draw();
      });
      refresh.current();
      latest.current.onApi({ ready: async () => {}, draw, probe: () => facts });
      clock.loop(() => {
        if (!active) return false;
        if (shot || (!latest.current.frozen && levelOf(latest.current.motion()) !== 'off' && clock.now() - last >= 32)) {
          draw();
          last = clock.now();
        }
        return true;
      });
      return () => {
        active = false;
        surface.removeEventListener('webglcontextlost', lost);
        unsubscribe();
        replay.setReach(null);
        replay.setGoing(null);
        replay.setPlaced(null);
        latest.current.onApi(null);
        refresh.current = () => {};
        stage.dispose();
      };
    }, [failed, backdrop]);
    useLayoutEffect(() => refresh.current(), [props.scene, props.scale, props.frozen]);
    if (failed) return <StandardStage {...props} />;
    return <div data-region="stage" aria-hidden="true" style={{ position: 'absolute', left: rect.x, top: rect.y, width: rect.w, height: rect.h, pointerEvents: 'none' }}>
      <canvas ref={canvas} data-cinema="fight" style={{ display: 'block', width: '100%', height: '100%' }} />
    </div>;
  };
}
