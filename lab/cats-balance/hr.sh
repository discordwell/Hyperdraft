cd ~/lab/cats-balance; g++ -O3 -march=native -o lab2h lab2.cpp; nice -n 5 ./lab2h spec=spec21.txt per=14 its=10000 th=3 hr=1 | tee hr21.txt
