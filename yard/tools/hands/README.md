# Hands: somebody new plays your game, press by press

An agent plays the page as a person does: it looks at a picture, presses or pulls, looks at what came, and writes down what was wrong and what it could not tell. Between two orders the page sleeps, so a player who thinks costs no machine. Needs a tree with `pnpm install` done in `yard/`, `tmux` and `curl`.

1. **Open a seat:** `yard/tools/hands/seat.sh santa-desk 1500x811 santa`. It opens the live page and prints the player's folder (`~/hands/santa-desk`) and its command (`~/hands/santa-desk/page`). A build of your own: its address as the fourth word. The same run again: `SEED=7300111` before it.
2. **A phone held sideways** is `844x390f` in place of `1500x811`: a finger, and pictures of two dots for one.
3. **Start the player with the Agent tool** (`general-purpose`, `opus`, effort `high`), never as a workflow: a workflow shows each agent your last letter, and a player must know nothing. The whole message: "Read `<tree>/yard/tools/hands/PAPER.md` and do what it says. Your folder is `~/hands/santa-desk`, your command is `~/hands/santa-desk/page`." Add one line for who it is.
4. **Three to begin with:** one who knows deckbuilders, on Regular at a desk; one who reads the wiki first and plays to win, on Hard; one on a phone, on Regular. Say nothing else about the game, not even what you mended.
5. **Read as they write:** `points.md` (numbered for good) and `fights.md` in each folder. For one list, name them in `~/hands/santa.seats` (`D santa-desk | knows deckbuilders, on Regular`), then `python3 yard/tools/hands/list.py santa`; `--new` prints what you have not seen yet, `--told` marks it as seen.
6. **Look a point up before you mend it.** Open its picture; a blurred or slow page may be your machine and not the game. What you found goes into `~/hands/santa.checked` (`D7 x | meant so`).
7. **Stand where the player stood:** `KEPT=~/hands/santa-desk.lead/kept/041.json yard/tools/hands/seat.sh try-7 1500x811 santa`, the last file at or before the picture. `santa-desk.lead/log.jsonl` says what the run wrote down at each order, `errors.log` what broke on the page.
8. **A player sees the build its page was opened with.** After you have put a new one up, `page again` loads it; the run goes on if the new build still reads it. A second round takes new players.
9. **Close the seat** when its player is done: `~/hands/santa-desk/page close`. One left alone closes after 90 minutes, and opens again by itself at the next order, where the run stood.
10. **Nothing is sent.** Every request but reading is answered inside the browser, so these runs never lie among those of people who play. What the players write stays on your machine; into the repository goes only what you mended.
