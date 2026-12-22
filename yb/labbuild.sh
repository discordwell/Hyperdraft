#!/bin/bash
# build.sh NAME [plain]   a copy of the worktree's core, cards and bots as they are now in ~/lab/ygo/NAME, compiled with mypyc unless "plain"
set -e
W=~/wt/yugioh; T=~/lab/ygo/$1; [ -e $T ] && exit 3; mkdir -p $T/src/{engine,cards,ai/core}; cd $W
touch $T/src/__init__.py $T/src/{engine,cards,ai,ai/core}/__init__.py
cp src/engine/{yugioh_core,faults,types}.py $T/src/engine/; mkdir -p $T/src/cards/yugioh $T/src/ai/yugioh; touch $T/src/cards/yugioh/__init__.py
cp src/cards/yugioh/{core_cards,core_decks}.py $T/src/cards/yugioh/; cp src/ai/core/{port,seeds}.py $T/src/ai/core/; cp src/ai/yugioh/* $T/src/ai/yugioh/ 2> /dev/null || true
mv $T/src/ai/yugioh/registry.py /tmp/yb/registry-$1.py; cd $T
python3 - <<'P'
p='src/ai/yugioh/bot.py'; s=open(p).read()
assert '    return out\n\n\ndef alike' in s
s=s.replace('    return out\n\n\ndef alike','    return [m for m in out if not (ODD.get("noguess") and m[0] == "guess" or ODD.get("nobluff") and m[0] == "set" and d.card(m[1]).kind == "spell" and not d.card(m[1]).answers)] if ODD else out\n\n\nODD: dict = {}  # the lab\n\n\ndef alike')
open(p,'w').write(s)
P
[ "$2" = plain ] && exit 0
/tmp/strong/venv/bin/mypyc --ignore-missing-imports $(for c in operator index union-attr misc arg-type call-overload assignment attr-defined ${LET:-}; do echo --disable-error-code=$c; done) src/engine/yugioh_core.py ${CARDS_TOO:+src/cards/yugioh/core_cards.py} src/ai/yugioh/sense.py src/ai/yugioh/judge.py src/ai/yugioh/bot.py 2>&1 | grep -v "^running\|^gcc\|^building\|^creating\|^copying" | tail -${TAIL:-40}
find . -name '*.so'
