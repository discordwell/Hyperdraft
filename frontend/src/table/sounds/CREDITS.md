# The nine sounds

They are our own, from our roguelike Harrow (`yard/games/four-dollars`), synthesized by its code (`yard/packages/client/tools/audio/patches.ts`, rendered by `render-sfx.ts`). No recording is in them.

| File | Harrow's name |
| --- | --- |
| `draw.mp3` | `card.draw` |
| `play.mp3` | `card.play` |
| `hit.mp3` | `hit.attack` |
| `blocked.mp3` | `hit.blocked` |
| `block.mp3` | `block.gain` |
| `fall.mp3` | `body.fall` |
| `end.mp3` | `ui.lock` |
| `win.mp3` | `run.won` |
| `loss.mp3` | `run.lost` |

Each is the game's finished `<name>.0.wav`, made mono and small: `ffmpeg -i <name>.0.wav -ac 1 -c:a libmp3lame -q:a 3 <file>`.
