# Hands: somebody new plays a card game, press by press

The roguelikes' tool of the same name (`yard/tools/hands` on `yard-trunk`, whose README says why it is as it is), for games whose matches lie on a server.
An agent plays the page as a person does: it looks at a picture, presses or pulls, looks at what came, and writes down what was wrong and what it could not tell.
Between two orders the page sleeps; two pages of a machine draw at once (`HANDS_AWAKE`), the others wait their turn.

1. **A server here,** never the live one: `HYPERDRAFT_TABLE_DIR=~/hands/matches uvicorn src.server.main:socket_app --port 8400`, with the client built. The rules
   compiled, or the computer thinks less far in its seconds than on the site. `scripts/table/lead/serve.sh` does all of it.
2. **A seat:** `scripts/table/hands/seat.sh cats-desk 1500x811 cats`, a phone held sideways `844x390f`. It prints the player's folder and its one command.
3. **The player:** an agent that knows nothing, started with the Agent tool and not in a workflow. The whole message: "Read `<tree>/scripts/table/hands/PAPER.md` and do what
   it says. Your folder is …, your command is …", and one line for who it is. Three a game: one who knows card games, at a desk, Regular and then Hard; one who
   reads the wiki first and plays to win, Hard and then Regular; one on a phone, Regular and then Hard.
4. **The list:** the players' names in `~/hands/cats.seats` (`D cats-desk | knows card games, at a desk`), then `python3 scripts/table/hands/list.py cats`; `--new` prints what was in
   no letter yet, `--told` marks all as told. What was looked up goes into `~/hands/cats.checked` (`D7 x | mended in 1a2b3c4`, `D7 = P2 | the same`). The list lies in `docs/cards/hands/cats.md`.
5. **Look a point up before you mend it.** Open its picture; a slow page may be the machine and not the game.
6. **Stand where the player stood:** `python scripts/table/hands/stand.py cats cats-desk 41` opens the match as it was at picture 41, as a match of its own. `cats-desk.lead/log.jsonl` has
   each order, the match and how many moves had been made; `errors.log` what broke on the page.
   `node scripts/table/hands/look.mjs ADDRESS side pull 408,345 420,160` does there what the player did, with a picture after each deed; `LATE=1500` for what only goes wrong on a slow line.
7. **A new build:** the server is started anew, every match goes on, and `page again` loads the new page. A second round takes new players.
8. **Close the seat** when its player is done: `~/hands/cats-desk/page close`.
9. **What it costs:** two matches take a player two and a quarter hours, a short match less. Six seats with a browser each fill a machine of 16 GB; what fills first is memory.
10. **A second round** is told to choose other decks than the two that stand there at first, or it plays the match the first round played. Its letters are E, X and Q.
