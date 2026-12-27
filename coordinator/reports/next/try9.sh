#!/bin/bash
# land.sh once without its push, then the landing itself by the tool everybody here uses
. ~/venv/bin/activate; export HANDS=/tmp/next-hands
cd ~/wt/next
echo "== DRY land.sh"; DRY=1 scripts/table/lead/land.sh; e=$?; echo "exit $e"
[ $e = 0 ] || exit 1
echo "== land"; $LEAD/bin/land "For whoever goes on: the lead's tools, and what each game's next builder would need"
echo "exit $?"
