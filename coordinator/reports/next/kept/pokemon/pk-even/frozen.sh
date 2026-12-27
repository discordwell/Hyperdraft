#!/bin/bash
# snap.sh NAME [TREE]   Freeze a worktree's Pokemon in snap/NAME, with the Hard of before pokemon-12 (d954aa0d43^) beside it as
# think_was/bot_was, and switches for the parts of today's plans (Effort.parts: e an Energy first, r back for a fresh one, p pull one up).
# Then: far -w N -b ~/lab/pk-even/snap/NAME bash ~/lab/pk-even/build.sh NAME
set -e
W=${2:-$HOME/wt/pokemon-balance}; T=~/lab/pk-even/snap/$1; [ -e "$T" ] && { echo "$T is there"; exit 1; }; mkdir -p "$T"; cd "$W"
rsync -a --exclude=__pycache__ --exclude='*.so' -R src/engine/{pokemon_core,faults,types}.py src/cards/pokemon/printed src/ai/core src/ai/pokemon src/table/patience.py scripts/compile_cores.py "$T/"
for p in src src/engine src/cards src/cards/pokemon src/ai src/table; do [ -s "$T/$p/__init__.py" ] || : > "$T/$p/__init__.py"; done
: > "$T/src/ai/pokemon/__init__.py"
git show d954aa0d43^:src/ai/pokemon/think.py > "$T/src/ai/pokemon/think_was.py"
git show d954aa0d43^:src/ai/pokemon/bot.py | sed 's/src\.ai\.pokemon\.think /src.ai.pokemon.think_was /' > "$T/src/ai/pokemon/bot_was.py"
grep -c think_was "$T/src/ai/pokemon/bot_was.py"
git rev-parse HEAD > "$T/SHA"; git diff > "$T/DIFF"
