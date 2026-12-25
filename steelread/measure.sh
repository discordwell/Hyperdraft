cd $1; P=$(tr "\n" " " < $2); far=$LEAD/bin/far
$far -w 4 bash -c "time python -m pytest -q -n 5 --durations=0 -vv $P" > $3_py.txt 2>&1
$far -w 4 bash -c "cd frontend && time npx vitest run src/table/games/clankers src/table/games/depths --maxWorkers=4 --minWorkers=1" > $3_page.txt 2>&1
