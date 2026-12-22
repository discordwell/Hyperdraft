cd ~/lab/cats; g++ -O3 -march=native -o lab2f lab2.cpp
for s in 16; do ./lab2f spec=spec$s.txt per=40 its=2600 th=7 cards=1 vs=1 > f$s.txt; cat f$s.txt; done
