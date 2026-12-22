cd ~/lab/cats-balance; g++ -O3 -march=native -o facts facts.cpp; nice -n 8 ./facts spec=spec21.txt n=3600 its=2600 th=4 seed=88 > fa21.out; grep -c ^G fa21.out
