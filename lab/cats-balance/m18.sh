cd ~/lab/cats-balance; g++ -O3 -march=native -o lab2 lab2.cpp
(nice -n 5 ./lab2 spec=spec18.txt per=5 its=2600 th=2 habits=1 > hab18.txt; cat hab18.txt) &
nice -n 5 ./lab2 spec=spec18.txt per=60 its=10000 th=4 cards=1 > m18.txt; cat m18.txt; wait
