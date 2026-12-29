'use strict';
(function(root){
  // A pose can cross an atlas grid line. Keep the character and erase only
  // small, disconnected pieces entering from a neighbouring cell's edge.
  function removeBoundaryFragments(rgba,width,height){
    const count=width*height,labels=new Int32Array(count),queue=new Uint32Array(count),parts=[null];
    let largest=0,largestSize=0;
    for(let start=0;start<count;start++){
      if(labels[start]||rgba[start*4+3]<12)continue;
      const id=parts.length;let head=0,tail=1,size=0,edge=false;
      queue[0]=start;labels[start]=id;
      while(head<tail){
        const point=queue[head++],x=point%width,y=(point/width)|0;size++;
        if(x<3||x>=width-3||y<8||y>=height-3)edge=true;
        for(let i=0;i<4;i++){
          const next=i===0?(x?point-1:-1):i===1?(x<width-1?point+1:-1):i===2?(y?point-width:-1):(y<height-1?point+width:-1);
          if(next>=0&&!labels[next]&&rgba[next*4+3]>=12){labels[next]=id;queue[tail++]=next;}
        }
      }
      parts.push({size,edge});
      if(size>largestSize){largestSize=size;largest=id;}
    }
    if(!largest)return 0;
    let removed=0;
    for(let point=0;point<count;point++){
      const id=labels[point];
      if(id&&id!==largest&&parts[id].edge&&parts[id].size<largestSize*.2){rgba[point*4+3]=0;removed++;}
    }
    return removed;
  }
  root.removeBoundaryFragments=removeBoundaryFragments;
  if(typeof module!=='undefined'&&module.exports)module.exports={removeBoundaryFragments};
})(globalThis);
