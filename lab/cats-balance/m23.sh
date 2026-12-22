cd ~/lab/cats-balance; nice -n 5 ./togs spec=spec23.txt tog=none.txt n=1000 its=10000 th=5 seed=909 only=4 > m23.out &
nice -n 8 ./facts spec=spec23.txt n=3600 its=2600 th=3 seed=111 > fa23.out; wait; wc -l m23.out fa23.out
