"""stand.py GAME PLAYER PICTURE [--level hard]: opens the match a player stood in, as it was at that picture, as a match of its own.

    python scripts/table/hands/stand.py cats cats-desk 41        from the repository's root, with the server's Python

Prints the new match's id: `/play/<id>` on the same server. The player's own match is not touched. A picture during the other side's turn
is stood up after the last move that had been made by then. Where the rules of today ask a question more than those of that match did, it is
passed (and said so on stderr). HANDS (~/hands) holds the players' folders, MATCHES (HANDS/matches) the server's matches."""
import json
import os
import sys
import uuid
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parents[3]))
from src.table import store  # noqa: E402
from src.table.match import Match, Stale  # noqa: E402


def replayed(setup, log: list[str]) -> Match:
    """The match after these moves; a move that cannot be made is tried once more behind a pass."""
    try:
        return Match.replay(uuid.uuid4().hex[:16], setup, log)
    except Stale:
        made: list[str] = []
        for move in log:
            try:
                Match.replay("a" * 16, setup, [*made, move])
            except Stale:
                made.append('["pass"]')
                Match.replay("a" * 16, setup, [*made, move])
                print(f"passed before {move}", file=sys.stderr)
            made.append(move)
        return Match.replay(uuid.uuid4().hex[:16], setup, made)


def main() -> None:
    if len(sys.argv) < 4:
        sys.exit(__doc__)
    player, picture = sys.argv[2], int(sys.argv[3])
    hands = Path(os.environ.get("HANDS") or Path.home() / "hands")
    folder = Path(os.environ.get("MATCHES") or hands / "matches")
    rows = [json.loads(line) for line in (hands / f"{player}.lead" / "log.jsonl").read_text().splitlines()]
    row = next((r for r in reversed(rows) if r["n"] <= picture and "log" in r), None)
    if row is None:
        sys.exit(f"{player} was in no match by picture {picture}")
    setup, record = store.setup_of(row["match"], folder), json.loads((folder / f"{row['match']}.json").read_text())
    match = replayed(setup, record["log"][:row["log"]])
    store.save(match, folder)
    print(f"{match.id}   {setup.game} {setup.level}, {'/'.join(map(str, setup.decks))}: picture {row['n']}, {row['log']} of {len(record['log'])} moves")


if __name__ == "__main__":
    main()
