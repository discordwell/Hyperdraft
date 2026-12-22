cd ~/lab/cats-balance; g++ -O3 -march=native -o lab2 lab2.cpp; g++ -O3 -march=native -o facts facts.cpp
(nice -n 8 ./facts spec=spec19.txt n=3600 its=2600 th=2 seed=77 > fa19.out; grep -c ^G fa19.out) &
nice -n 5 ./lab2 spec=spec19.txt per=60 its=10000 th=4 cards=1 > m19.txt; head -24 m19.txt; wait
