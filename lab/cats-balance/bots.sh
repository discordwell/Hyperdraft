cd ~/lab/cats-balance; g++ -O3 -march=native -o lab2 lab2.cpp
S="spec=spec16.txt per=8 th=4 its=2600"
nice -n 5 ./lab2 $S think=1 tits=2600 tk=4 tpl=120 mix=1
nice -n 5 ./lab2 $S think=1 tits=2600 tk=3 tpl=150 mix=0
nice -n 5 ./lab2 $S its2=2600 c2=0.35
nice -n 5 ./lab2 $S its2=2600 c2=1
nice -n 5 ./lab2 $S its2=1500 roll2=0.5
nice -n 5 ./lab2 $S its2=1000 roll2=1
