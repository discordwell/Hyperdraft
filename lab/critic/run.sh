run () 
{ 
    js=$(sed "s/ROUNDS/$1/; s/K;i/$2;i/; s/K\*2/$2*2/; s/NAME/$3/g" cats1.js | awk -v p="$4" '{i=index($0,"PICK("); if(i){print substr($0,1,i-1) "((ms)=>" p ")(" substr($0,i+5)} else print}');
    timeout 200 ./g "$js" $3
}
