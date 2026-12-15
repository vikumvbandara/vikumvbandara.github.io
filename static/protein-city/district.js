// Bit k records whether orientation k blocks a particular sensor-hour.
// Each row is a disjunction of (site,mask) pairs. Count each hit once.
function maximizeShade(rows,initial,seed){
 const n=initial.length
 let answer=seed.slice(),best=rows.reduce((sum,row)=>sum+Number(row.some(([i,m])=>m>>seed[i]&1)),0)
 let states=0,removed=0,pruned=0
 const options=mask=>{const a=[];while(mask){let b=mask&-mask;a.push(31-Math.clz32(b));mask^=b}return a}
 function solve(dom){
   ++states
   let unary,flex,choice,upper
   while(true){
     const opts=dom.map(options)
     unary=dom.map(()=>new Int32Array(24));flex=dom.map(()=>[])
     let fixed=0,shared=0
     outer:for(const row of rows){
       let last,other=false
       for(const pair of row){
         const [i,m]=pair
         if(!(dom[i]&m))continue
         if((dom[i]&m)===dom[i]){fixed++;continue outer}
         if(last)other=true
         last=pair
       }
       if(!last)continue
       if(!other){
         let [i,m]=last
         for(let k of opts[i])if(m>>k&1)++unary[i][k]
       }else{
         shared++
         for(let [i,m] of row)if(dom[i]&m)flex[i].push(m)
       }
     }
     upper=fixed+shared
     choice=opts.map((a,i)=>{
       let k=a.reduce((l,r)=>unary[i][l]>=unary[i][r]?l:r)
       upper+=unary[i][k];return k
     })
     if(upper<=best){pruned++;return}
     // k can be replaced by j if the unary gain pays for every potentially lost shared hit.
     let changed=false
     for(let i=0;i<n;i++)if(opts[i].length>1){
       const ranked=opts[i].sort((a,b)=>unary[i][b]-unary[i][a])
       for(let k of ranked)for(let j of ranked){
         if(j===k||!(dom[i]>>j&1)||unary[i][j]<unary[i][k])continue
         let budget=unary[i][j]-unary[i][k]
         for(let m of flex[i])if((m>>k&1)&&!(m>>j&1)&&--budget<0)break
         if(budget>=0){dom[i]^=1<<k;removed++;changed=true;break}
       }
     }
     if(!changed)break
   }
   const got=rows.reduce((sum,row)=>sum+Number(row.some(([i,m])=>m>>choice[i]&1)),0)
   if(got>best){best=got;answer=choice}
   if(best>=upper)return
   let site=-1,priority=-1
   for(let i=0;i<n;i++)if(dom[i]&(dom[i]-1)){
     let p=flex[i].length/options(dom[i]).length
     if(p>priority){site=i;priority=p}
   }
   if(site<0)throw Error('inconsistent bound')
   for(let k of options(dom[site]).sort((a,b)=>unary[site][b]-unary[site][a])){
     const child=dom.slice();child[site]=1<<k;solve(child)
     if(best>=upper)break
   }
 }
 solve(initial.slice())
 return {best,answer,states,removed,pruned}
}
function district(data,M,z,stat,order){
 const {lab}=M,{PI,cos,sin}=Math,sites=M.stops(z),points=[],hours=lab.hours
 const rad=PI/12,blocks=[],initial=[],seed=[],tall=[]
 function ring(x,y,r,n,type,i){
   for(let k=0;k<n;k++)points.push({x:x+r*cos(2*PI*k/n),y:y+r*sin(2*PI*k/n),type,i})
 }
 for(let [i,{xy:[x,y]}] of data.nodes.entries()){
   const b=data.atlas[order[sites.indexOf(i)]],count=b?24:12,h=b?(stat.floors[i]*3.65||31):7.35
   if(b)ring(x,y,22,12,0,i)
   else {ring(x,y,5,8,2,i);ring(x,y,12,16,2,i)}
   blocks[i]=Array.from({length:count},(_,k)=>{
     if(!b)return [{x:0,y:0,c:cos(k*rad),s:sin(k*rad),u:13,v:7,lo:7,hi:7.35}]
     return lab.boxes(b.parts,h,k*rad).map(p=>({...p,lo:p.lo+.52,hi:p.hi+.52}))
   })
   tall[i]=h+(b ? .52 : 0)
   initial[i]=(1<<count)-1;seed[i]=b?lab.solve(b,i,h).best.k:0
 }
 for(let [i,j] of data.edges){
   let [x,y]=data.nodes[i].xy,[u,v]=data.nodes[j].xy
   for(let o of [-2,0,2])points.push({x:(x+u)/2+o*(v-y)/55,y:(y+v)/2-o*(u-x)/55,type:1,i:-1})
 }
 const rows=[]
 function trace(dir,choice){
   const [dx,dy,dz]=dir,dd=dx*dx+dy*dy
   if(dz<=0)return points.map(()=>false)
   return points.map(p=>{
     const row=[]
     for(let i=0;i<blocks.length;i++){
       const x=p.x-data.nodes[i].xy[0],y=p.y-data.nodes[i].xy[1]
       const t=Math.min((tall[i]-1.5)/dz,Math.max(0,-(x*dx+y*dy)/(dd||1)))
       if((x+dx*t)**2+(y+dy*t)**2>441.000001)continue
       let m=0
       for(let k=choice?choice[i]:0;k<(choice?choice[i]+1:blocks[i].length);k++){
         if(k<0)continue
         for(const b of blocks[i][k])if(lab.hit(b,x,y,dx,dy,dz)){m|=1<<k;break}
       }
       if(m){
         if(choice)return true
         row.push([i,m])
         if(m===initial[i])break
       }
     }
     if(!choice)rows.push(row)
     return false
   })
 }
 for(let hour of hours)trace(lab.sun(hour))
 const proof=maximizeShade(rows,initial,seed)
 function summarize(k,bare=false){
   const w=k.map((v,i)=>bare&&!sites.includes(i)?-1:v)
   const series=hours.map((h,t)=>{
     const hit=bare?trace(lab.sun(h),w):rows.slice(t*points.length,(t+1)*points.length).map(r=>r.some(([i,m])=>m>>k[i]&1))
     return hit.filter(Boolean).length
   })
   return {k:w,angles:k.map(v=>v*rad),bare,series,total:series.reduce((a,b)=>a+b)}
 }
 const optimal=summarize(proof.answer),single=summarize(seed),bare=summarize(seed,true)
 if(optimal.total!==proof.best||single.total>optimal.total)throw Error('Shade score mismatch')
 return {points,proof,optimal,single,bare,trace,size:rows.length}
}
if(typeof module!=='undefined')module.exports={district,maximizeShade}
