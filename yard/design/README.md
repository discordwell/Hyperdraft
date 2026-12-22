# Fight stages

From `yard/` with workspace dependencies installed, run `python3 -m http.server 8167 --bind 127.0.0.1` and open `http://127.0.0.1:8167/design/`. The menu switches games. Opening the HTML directly uses the painted fallback because the browser needs HTTP for the Three.js modules.

- Last Train: select Steam Hammer, choose the free car after Coal Shovel, then end the turn. The hammer couples, fires at the whistle, and fires again after Coal Shovel at the start of the next turn.
- Only Skating: play Seven-Twenty for three energy, or borrow, Grind, Kickflip, Carve, end turn, then Drop In and play Seven-Twenty for free.
- Only Skating undercity preview: open `?game=only-skating&route=undercity` or select The Cinder Vents or The Lost Hour in the route menu. The bonus encounters use `vent_maw`, `ash_votary` and `hour_gullet` as actor keys and `vents` and `clockworks` as backdrops. Their attack effects are visual; the demo uses normal end-turn damage.
- Only Skating: `?game=only-skating&route=shaft` features `third_shift` and `seam_splitter`; `&route=mouth` features `pit_choir`. Append `&preview=fist_bump` to play the golden salute on load.
- Use `?game=only-skating`, `&motion=light`, `&motion=off` or `&nowebgl`. Escape skips the current action sequence.

For the harness: send a standalone player `pose` of `fist_bump` after the trick resolves, without a target or damage beat. Aim for roughly two appearances in a typical run, more for trick-heavy runs. The stage does not award it for any specific card or spin total.

`fight.js` is a local demo, not the gameplay engine. The two `games/<id>/client/skin/theatre.tsx` exports are for the shell stage table's `renderer`. `theatre.tsx` reads `StageScene` and replay beats; it does not load the demo. The shared renderer uses seconds and a normalized action phase (contact at 0.60). The preview and shell both import `stage.js`.

The adapter expects `player`, `engine`, `car_empty`, `car_<slug>`, `car_caboose` and actor art keys. Send a pose with the card slug on the acting ID before the attack. Stable slot IDs and the order of their feet determine carriage order. Real T7 layouts and beat sequences are still needed to tune the projection, test multi-target/multi-hit timing, and complete the cast. Unmodeled figures currently share a base rig.

## Checks from yard/

```sh
node_modules/.bin/tsc -p design
node design/check-stage.mjs
YARD_URL=http://127.0.0.1:8167/design/ node design/check.mjs
node design/reel.mjs /tmp/yard-frames
ffmpeg -framerate 24 -i /tmp/yard-frames/%d.jpg -vf 'pad=iw:ceil(ih/2)*2' -pix_fmt yuv420p -crf 16 /tmp/yard-motion.mp4
```
