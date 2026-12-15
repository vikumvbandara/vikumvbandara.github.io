// Geometry kernel shared by the WebGL viewer and the UE5 mesh exporter. Metres, Y up.
function foldModel(data){
 const {nodes:N,edges:E}=data,n=N.length,ids=N.map((_,i)=>i),tau=Math.PI*2,{sin,cos}=Math
 const type=(i,z)=>z.p.includes(i)?'Park':z.m.includes(i)?'Mall':'Apartments'
 const D=ids.map(i=>ids.map(j=>i===j?0:Infinity)),next=D.map(a=>a.map((_,j)=>j))
 for(const [i,j] of E)D[i][j]=D[j][i]=Math.hypot(...N[i].xy.map((v,h)=>v-N[j].xy[h]))
 for(let k of ids)for(let i of ids)for(let j of ids)if(D[i][k]+D[k][j]<D[i][j]){D[i][j]=D[i][k]+D[k][j];next[i][j]=next[i][k]}
 const balls=[115,180].flatMap(r=>D.map(row=>ids.filter(j=>row[j]<=r)))
 function evaluate(z){
   let homes=ids.filter(i=>type(i,z)==='Apartments'),avg=0,worst=0,paths=[],floors=ids.map(i=>homes.includes(i)?6:0)
   for(let h of homes)for(let pool of [z.p,z.m]){
     let f=pool.reduce((a,b)=>D[h][a]<D[h][b]?a:b),path=[h],i=h
     while(i!==f){i=next[i][f];path.push(i)}
     avg+=D[h][f]/78;worst=Math.max(worst,D[h][f]);paths.push({path,len:D[h][f]})
   }
   let gap=Math.max(...balls.map(b=>Math.abs(b.reduce((s,i)=>s+(floors[i]?-1/39:1/7),0))))
   for(let f=6*39;f<585;f++){
     let i=homes.reduce((a,b)=>floors[a]-N[a].target<=floors[b]-N[b].target?a:b)
     floors[i]++
   }
   return {avg,worst,gap,paths,floors,score:avg+.3*worst+180*gap}
 }
 // Hex material palette. A star marks a self-lit surface.
 const palette=['132c40','33536a','7eb3bd','d1eceb','0b3549','1d6376','338798','*73f9f5','*effff3','*ffd58a','*ffa453','9c552f','66382d','245446','36845c','83c86b','*aaff99','16695c','277e89','*48c6cf','*f99153','b8d7d4','*bde4ed','*fff1c8']
 function build(z,stat){
  const parts=[]
  let raw
  function start(id){raw={id,vertices:[],colors:[]};parts.push(raw)}
  function tri(a,b,c,col){raw.vertices.push(...a,...b,...c);raw.colors.push(col)}
  function strip(A,B,c){
    for(let i=1;i<A.length;i++){
      let v=typeof c==='function'?c(i-1):c
      if(v==null)continue
      tri(A[i-1],B[i-1],A[i],v);tri(A[i],B[i-1],B[i],v)
    }
  }
  function lid(a,mid,c){for(let i=1;i<a.length;i++)tri(a[i-1],mid,a[i],c)}
  function span(a,b,w,y,c,off=0){
    let dx=b[0]-a[0],dz=b[1]-a[1],l=Math.hypot(dx,dz)
    function side(v){return [a,b].map(([x,z])=>[x-dz*v/l,y,z+dx*v/l])}
    strip(side(off+w/2),side(off-w/2),c)
  }
  start(-1)
  for(let [i,j] of E){
    let a=N[i].xy,b=N[j].xy,wide=1+Math.min(N[i].nw,N[j].nw)/20
    span(a,b,wide*5.4,0,0)
    span(a,b,wide*4.7,.08,1)
    for(let v of [-1,1]){
      span(a,b,.32,.14,19,v*wide*2.4)
      span(a,b,.12,.16,22,v*wide*1.45)
    }
    span(a,b,.28,.18,2)
    for(let t=.22;t<.82;t+=.09){
      let mix=s=>a.map((v,k)=>v+(b[k]-v)*s)
      span(mix(t),mix(t+.04),.23,.20,8)
    }
  }
  for(let i of ids){
   start(i)
   let node=N[i],[x,q]=node.xy,R=node.r,kind=type(i,z),F=stat.floors[i],hel=node.kind==='helix',sheet=node.kind==='sheet'
   let seed=9876+i*219
   const rand=()=>((seed=(seed*16807)%2147483647)/2147483647)
   const S=24,phase=node.ca[1]*.34,profile=node.profile
   function point(j,y,r,turn=0,detail=.3){
      let a=j*tau/S+turn,d=r*(1-detail+detail*profile[2*((j%S+S)%S)])
      return [x+cos(a)*d,y,q+sin(a)*d]
   }
   let ring=(...args)=>Array.from({length:S+1},(_,j)=>point(j,...args))
   const band=(y,h,r,c,t=0,det=.3)=>strip(ring(y,r,t,det),ring(y+h,r,t,det),c)
   const disk=(y,r,c,t=0,det=.3)=>lid(ring(y,r,t,det),[x,y,q],c)
   const ann=(y,r,w,c,t=0,det=.3)=>strip(ring(y,r,t,det),ring(y,r-w,t,det),c)
   function tree(p,s){
      let [cx,y,cz]=p, layer=(h,r)=>Array.from({length:8},(_,j)=>[cx+s*r*cos(tau*j/7),y+h*s,cz+s*r*sin(tau*j/7)])
      strip(layer(0,.09),layer(.84,.08),11)
      const mid=layer(1.18,.71),top=layer(1.79,.45)
      strip(layer(.55,.45),mid,13);strip(mid,top,rand()>.55?14:17);lid(top,[cx,y+2.06*s,cz],rand()>.4?15:14)
   }
   const park=kind==='Park',mall=kind==='Mall',accent=park?16:mall?9:7
   // Residue platform and promenade follow the atom support contour.
   let base=park?23.5:R+4
   band(-3.3,3.6,base,0,0,.17);band(-1.4,.48,base+.12,accent,0,.17)
   disk(.30,base,park?14:1,0,.17);ann(.34,base-.65,1.5,park?15:2,0,.17)
   ann(.38,base-2.45,.22,accent,0,.17)
   if(park){
     disk(.41,17,13);ann(.45,16,2,21)
     disk(.48,11.8,17);disk(.51,10.6,18);ann(.54,10.6,.35,16)
     for(let j=0;j<32;j++)tree(point(j*7,.5,12+rand()*9,phase,.12),1.3+rand()*2.8)
     for(let j=0;j<5;j++)ann(.55+j*.016,1.4+j*1.58,.13,19,.12*j)
     continue
   }
   const levels=mall?5:F,h=mall?4.25:3.85
   const turn=f=>phase+(mall?.18:hel?.109:sheet?.009:.057)*f
   const scale=f=>mall?1.02-.037*f:hel?.87-.17*f/F+.055*sin(f*.48):sheet?.88-.045*Math.floor(f/3):.79+.12*cos(f*.5)
   const outline=(f,y,r=1)=>ring(y,R*r*scale(f),turn(f),sheet?.54:.35)
   for(let f=0;f<levels;f++){
      let y=f*h+.45,top=y+h,outer=outline(f,y),t=outline(f,top-.55),b=outline(f,y,.90),a=outline(f,top-.55,.90)
      strip(b,a,j=>mall?(j%3===0?9:j%5===0?10:12):(rand()<.085?23:[4,5,4,5,6][Math.floor(rand()*5)]))
      strip(t,outline(f,top),mall?9:3)
      strip(outline(f,top),outline(f+1,top,.84),mall?11:2)
      strip(t,a,1);strip(outer,b,1)
      strip(outline(f,top-.92,.951),outline(f,top-.65,.951),j=>(f+j+i)%4?accent:1)
      strip(outline(f,y,.923),outline(f,top-.55,.923),j=>j%(mall?4:6)===0?mall?10:2:null)
      if(f%4===0||mall){
        strip(outline(f,top,1.035),outline(f,top,1),accent)
        strip(outline(f,top-.37,1.035),outline(f,top,1.035),mall?10:7)
      }
   }
   let H=.45+h*levels
   // Continuous external ribs track rotating floor contours.
   for(let j=0;j<24;j+=mall?4:hel?6:8){
     let ridge=Array.from({length:levels+1},(_,f)=>point(j,f*h+.45,R*scale(f)*1.065,turn(f),sheet?.54:.35))
     for(let u of [1,2]){
       let second=ridge.map(([a,y,b],f)=>point(j+u*.5,f*h+.45,R*scale(f)*1.065,turn(f),sheet?.54:.35))
       strip(ridge,second,u===1?accent:mall?11:21)
       ridge=second
     }
   }
   let cap=R*scale(levels),rot=turn(levels)
   disk(H+.06,cap,3,rot);disk(H+.10,.86*cap,mall?11:0,rot)
   ann(H+.17,.76*cap,.45,accent,rot);disk(H+.21,.51*cap,mall?9:5,rot)
   if(!mall){
     band(H+.1,2.6,cap*.4,5,rot);disk(H+2.72,.405*cap,2,rot);ann(H+2.78,.4*cap,.7,7,rot)
     if(hel){band(H+2.75,6,.22,3);band(H+8.75,.9,.32,9)}
   }else{
     for(let j=0;j<6;j++)band(H+.28+j*.6,.5,cap*(.55-j*.062),j===5?8:10,rot)
   }
   for(let j=0;j<9;j++)tree(point(j*5,.4,base-2.05,phase,.13),.9+1.23*rand())
  }
  return parts
 }
 return {build,evaluate,D,type,ids,palette}
}
if(typeof module!=='undefined')module.exports=foldModel
