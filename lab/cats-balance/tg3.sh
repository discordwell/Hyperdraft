cd ~/lab/cats-balance; g++ -O3 -march=native -o togs togs.cpp; nice -n 5 ./togs spec=spec18.txt tog=tog3.txt n=7000 its=2600 th=5 seed=21 only=6 > tog3.out; wc -l tog3.out
