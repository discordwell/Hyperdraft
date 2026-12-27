export PYTHONPATH=~/tools/pypy/site; cd ~/lab/cats-balance; P=~/tools/pypy/pypy3.10-v7.3.17-linux64/bin/pypy3
$P watch.py 11 "Couch Empire" "Naptime Tyrants" > w1.txt &
$P watch.py 12 "Naptime Denial" "Snack Rush" > w2.txt; wait
$P watch.py 13 "Greg's Diary" "Shadow Cats" > w3.txt &
$P watch.py 14 "Snack Rush" "Naptime Tyrants" > w4.txt; wait
