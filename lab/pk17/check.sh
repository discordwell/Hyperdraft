#!/bin/bash
# check.sh MACHINE : types, page tests of Pokémon, the door and the table's frame, and the Python tests that concern it. Output /tmp/pk17-check.txt
cd ~/wt/pokemon; $LEAD/bin/far -w $1 bash -c '. ~/venv/bin/activate; $LEAD/bin/types .; echo "types exit $?"; (cd frontend && npx vitest run src/table/games/pokemon src/table/Match.test.tsx src/table/Lesson.test.tsx src/table/Door src/table/magic src/table/games/draft src/table/kit src/shelf --maxWorkers=4 --minWorkers=1 --testTimeout=60000 --hookTimeout=90000; echo "page exit $?"); python -m pytest -q -n 4 tests/table/test_pokemon_questions.py tests/cards/pokemon tests/ai/pokemon; echo "py exit $?"; python -m pytest -q -n 4 tests/table -k pokemon; echo "table exit $?"' > /tmp/pk17-check.txt 2>&1
echo done >> /tmp/pk17-check.txt
