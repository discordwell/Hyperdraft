#!/bin/bash
# made.sh   the twelve wiki files as this worktree makes them, into /tmp/entries-<game>.json
cd ~/wt/wiki-frame; . ~/venv/bin/activate; python - <<'P'
from src.server.routes.wiki import WIKI_GAMES, get_entries
for g in WIKI_GAMES: open(f'/tmp/entries-{g}.json','wb').write(get_entries(g).body)
P
