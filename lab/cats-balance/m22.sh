cd ~/lab/cats-balance; nice -n 5 ./togs spec=spec22.txt tog=none.txt n=1000 its=10000 th=5 seed=808 only=4 > m22.out &
nice -n 8 ./facts spec=spec22.txt n=3600 its=2600 th=3 seed=99 > fa22.out; wait; wc -l m22.out fa22.out
