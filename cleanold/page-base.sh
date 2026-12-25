cd ~/wt/clean-old
$LEAD/bin/far -b /tmp/cleanold/base/page.json -s /tmp/cleanold/page-files.txt bash -c 'mkdir -p /tmp/cleanold/base; cd frontend && npx vitest run $(cat /tmp/cleanold/page-files.txt | tr "\n" " ") --maxWorkers=1 --minWorkers=1 --reporter=json --outputFile=/tmp/cleanold/base/page.json; echo exit $?' > /tmp/cleanold/base/page.out 2>&1
