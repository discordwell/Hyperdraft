"""One round of exact replacements in docs/cards/next.md: each old text must stand there once."""
import sys
from pathlib import Path

page = Path("~/wt/next/docs/cards/next.md")
text = page.read_text()
CHANGES = [
    ("its shelf picture has to leave the printed cards out |", "Hard plays a stalled match poorly |"),
    ("on Regular one pairing at 35 |", "on Regular the Corridor 35 against the Red Rite, an old count |"),
    ("Not taken; the branch `cards/mtg-control` holds it.", "Not taken; the branch `saved/cards-mtg-control` holds it."),
    ("it came out 49 to 52 every time, on 300 to 700 matches. Count how often", "eight such counts came out between 49 and 52, with margins of 2 to 5. Count how often"),
    ("Pokémon's best swap stood at 56.8 with them and at 55.0 ± 5.7 on fresh deals alone; Magic's rebuilt lists fell from 42, 43, 35 to 39, 32, 37.",
     "Pokémon's best swap stood at 56.8 with them and at 55.0 ± 5.7 on fresh deals alone."),
    ("some 3,000 matches, and still 15 of 28 pairings beyond 60 to 40. Never tried",
     "some 3,000 matches, and still 15 of 28 pairings beyond 60 to 40; the last rebuilt lists went from 42, 43 and 35 to 39, 32 and 37 on fresh deals. Never tried"),
    ("- A count on a crowded machine with a bot that thinks by the clock: Minecraft's Builder over Dominion 71 of 55 matches, 58 ± 12 when counted again. Give the bots a fixed budget, no clock, and play every pairing from both seats.",
     "- A pairing counted from one seat: Minecraft's Builder won 71 of 100 against the Dominion so (55 matches), 58 ± 12 from both seats."),
    ("- Many tests: about 16,000 became 1,900, and before the thinning's second reading 54 of 283 faults planted by hand had stayed green in three games alone. Write one",
     "- Many tests: about 16,000 on the server's side became 1,900, and nothing a player noticed came of it. Write one"),
    ("page tests time out, every measured time is void.", "page tests time out and pass alone, a measured time says nothing."),
    ("- A critic's round after a critic's round: after fourteen, what they found was nearly always a sentence or a wrong sign, not the game. New players at the seat find more.",
     "- One critic's round after another: fourteen of them passed over a fault that lay in all twelve games (a door opened by its address). Three new players at the seat met it within the hour."),
    ("Hard was four times slower for two hours.", "Hard was four times slower for an hour and a half."),
    ("play against a compiled build, or it is weaker than on the site. Never play or test on the live site; a match there is somebody's.",
     "play against a compiled build, or it is weaker than on the site. New players and test programs never go to the live site."),
    ("4. When it is up, open it, play one match, and look whether the matches that were open go on.", "4. When it is up, look there whether it stands and whether the matches that were open go on."),
]
for old, new in CHANGES:
    if text.count(old) != 1:
        sys.exit(f"{text.count(old)} times: {old[:80]}")
    text = text.replace(old, new)
page.write_text(text)
print(len(text.splitlines()), "lines", len(text.split()), "words")
