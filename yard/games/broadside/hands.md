# Who builds what (23 December 2026)

First playable act by 05:30 UTC, three acts by 15:00 UTC. Read `own.md` and `reasons.md` first. Everything runs from `yard/games/broadside/play/`.

| Hand | Owns | Branch |
|---|---|---|
| Rules and cards | `play/grid/shadow/core.mjs`, `rules.mjs`, `cards` and texts in `words.mjs` and `grid/names/shadow.json` | `game/rules` |
| Foes and fights | `play/grid/shadow/foes.mjs` (new: what each foe is and does, taken out of `core.mjs`), `road.mjs` (the fights of three acts, the three ends) | `game/fights` |
| The page | `play/grid/shadow/page.js`, `page.css`, `lessons.mjs`, `play/grid/board/{table,scene,marks,future,refresher,acts}.js`, `table.css` | `game/page` |
| The run | `play/run/`, `play/grid/board/{road,chart}.js`, `road.css` | `game/run` |
| The folder | everything of `yard/games/broadside/` outside `play/`: `game.json`, `client/`, `content/`, `wiki/`, `test/`, saved runs, title | `game/folder` |
| The look | `play/grid/{her,organ,pieces}/`, `faces.js`, `sea.js` | `game/look` |
| Players who count | `players/`, `play/grid/players/`, `play/grid/shadow/count.mjs` | `game/players` |

- Need a change in somebody else's file? Write it to the lead, or make it if it is one line, and say so in the commit.
- Small commits, pushed every half hour at the latest to your branch on GitHub. The lead merges into `broadside/main` all the time; merge that into yours before each push. Built pages are not in git: `node grid/board/build.mjs grid/shadow`.
- A real bug gets a test. A mistake of your own that you caught gets none. No other gate.
- The door between rules, page and players is written at the top of `play/grid/shadow/README.md`, by the rules hand, before anything else.
- Nothing private in the repository: no machine name, address, token or path outside it, and no count of the owner's play.
