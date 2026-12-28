"""My rows in the list of what is mended in the shared frame, and the last line of my notes."""
rows = [
    ("After a match, \"Look back\": the step's words, the arrows and the log sign had the strip's own colour where a game has a strip of its own (table.css `.t-strip[data-back]` now lies over every game's)", "walk of build 110; Nine Fires, Pokémon, Kindling, Depths"),
    ("A phone held upright, after \"Look back\": the strip was wider than the screen and \"Menu\" lay off its edge; the game's name gives way to \"The end\" (Match.tsx `data-ended`, table.css)", "walk of build 110; eight games"),
    ("\"Once more\" stood out on the board and not at the button where the question goes while its answer is on its way (play.tsx `fatal`); the word has a rim, so that it is seen on a button of its own colour, and on a phone it lies off the button's words (kit/kit.css)", "walk of build 110; Yu-Gi-Oh!, and every choice of the frame"),
]
with open('~/hands/SHARED.md', 'a') as f:
    for what, whom in rows:
        f.write(f"| {what} | {whom} | h-pokemon | 56ffa8056c |\n")
with open('$LEAD/reports/h-pokemon.notes.md', 'a') as f:
    f.write("- 04:00 landed 56ffa8056c (merge 65ee696a3d): the three faults of the shared match page. 547 client tests passed; looked at in twelve games at three sizes (lab s21-*.png, s22-*.png). Minecraft's small pictures are missing only on my server: the worktree is sparse. Server closed. Report next.\n")
