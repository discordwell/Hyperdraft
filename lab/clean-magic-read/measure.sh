L=~/lab/clean-magic-read; P="src/table/magic/board.test.tsx src/table/magic/fight.test.ts src/table/magic/told.test.ts src/table/games/mtg/layout.test.ts src/table/games/mtg/table.test.tsx src/table/games/draft/draft.test.tsx"
python $L/plant.py $L/four.py
uptime
time python -m pytest -q -p no:xdist -p no:cacheprovider --durations=8 tests/table/test_mtg.py tests/table/test_mtg_fight.py tests/table/test_mtg_cards.py tests/table/test_mtg_rules.py tests/ai/mtg tests/draft tests/table/test_draft_tutorial.py 2>&1 | tail -14
echo AFTER; bash ~/lab/clean-magic/page.sh $P
cp $L/old/board.test.tsx /tmp/cmrp/w0/frontend/src/table/magic/; cp $L/old/layout.test.ts /tmp/cmrp/w0/frontend/src/table/games/mtg/
echo BEFORE; cd /tmp/cmrp/w0; bash ~/lab/clean-magic/page.sh $P
