cd ~/wt/clean-frame-read
F=$LEAD/bin/far
PY="tests/table/test_what_a_match_promises.py tests/table/test_a_match_outlives_an_update.py tests/table/test_a_visiting_ai.py tests/table/test_nobody_is_kept_waiting.py tests/table/test_what_is_told.py tests/table/test_wikis.py tests/table/test_lessons.py tests/table/test_compiled_cores.py tests/server tests/wiki tests/ai/core"
$F python -m pytest -q -n 5 --durations=60 $PY > /tmp/cfr/py-base.txt 2>&1
$F bash -c 'cd frontend && npx vitest run --maxWorkers=4 --minWorkers=1 --reporter=json --outputFile=/tmp/cfr-page.json src/table/*.test.* src/table/kit src/table/audio src/wiki src/turning.test.tsx > /dev/null 2>&1; python - <<X
import json
d=json.load(open("/tmp/cfr-page.json"))
print(d["numTotalTests"],d["numPassedTests"],d["numFailedTests"])
s=0
for f in d["testResults"]:
  t=sum(a.get("duration") or 0 for a in f["assertionResults"]); s+=t
  print(f["name"].split("src/")[1],len(f["assertionResults"]),round(t/1000,1),round((f["endTime"]-f["startTime"])/1000,1), [a["title"] for a in f["assertionResults"] if a["status"]=="failed"])
print("sum",s/1000)
X' > /tmp/cfr/page-base.txt 2>&1
