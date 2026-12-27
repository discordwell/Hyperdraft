cd ~/lab/cats-balance; g++ -O3 -march=native -o togs togs.cpp; nice -n 5 ./togs spec=spec20.txt tog=none.txt n=1000 its=10000 th=5 seed=404 only=8 > m20.out; wc -l m20.out
