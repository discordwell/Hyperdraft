cd ~/lab/cats-balance; g++ -O3 -march=native -o lab2 lab2.cpp
./lab2 spec=spec16.txt per=80 its=2600 th=5 cards=1 vs=1 > base16.txt; cat base16.txt
./lab2 spec=spec16.txt per=10 its=2600 its2=10000 th=5 
