// Geometry kernel shared by the WebGL viewer and the UE5 mesh exporter. Metres, Y up.
function foldModel(data){
 const {nodes:N,edges:E}=data,n=N.length,ids=N.map((_,i)=>i),tau=Math.PI*2,{sin,cos}=Math
 const lab=(typeof module!=='undefined'?require('./solar.js'):solarLab)()
 const plaza=z=>({site:z.site})
 const type=(i,z)=>z.p.includes(i)?'Park':z.m.includes(i)?'Mall':data.homes.includes(i)?'Apartments':'Plaza'
 const D=ids.map(i=>ids.map(j=>i===j?0:Infinity)),next=D.map(a=>a.map((_,j)=>j))
 for(const [i,j] of E)D[i][j]=D[j][i]=55
 for(let k of ids)for(let i of ids)for(let j of ids)if(D[i][k]+D[k][j]<D[i][j]){D[i][j]=D[i][k]+D[k][j];next[i][j]=next[i][k]}
 const live=data.core.ids
 const balls=[115,180].flatMap(r=>live.map(i=>live.filter(j=>D[i][j]<=r)))
 function evaluate(z){
   let homes=ids.filter(i=>type(i,z)==='Apartments'),avg=0,worst=0,paths=[],floors=ids.map(i=>homes.includes(i)?15:0)
   for(let h of homes)for(let pool of [z.p,z.m]){
     let f=pool.reduce((a,b)=>D[h][a]<D[h][b]?a:b),path=[h],i=h
     while(i!==f){i=next[i][f];path.push(i)}
     avg+=D[h][f]/28;worst=Math.max(worst,D[h][f]);paths.push({path,len:D[h][f]})
   }
   let gap=Math.max(...balls.map(b=>Math.abs(b.reduce((s,i)=>s+(floors[i]?-1/14:z.m.includes(i)||z.p.includes(i)?1/7:0),0))))
   const distances=homes.map((h,i)=>[paths[2*i].len,paths[2*i+1].len])
   const far=distances.map(v=>Math.max(...v))
   const space=sites=>Math.min(...sites.flatMap((i,k)=>sites.slice(k+1).map(j=>Math.hypot(...N[i].xy.map((x,t)=>x-N[j].xy[t])))))
   return {avg,worst,gap,paths,floors,score:avg+.3*worst+180*gap,distances,
     both150:far.filter(v=>v<=150).length,both170:far.filter(v=>v<=170).length,
     sep:[space(z.p),space(z.m)],farthest:homes[far.indexOf(worst)],
     radii:[0,1].map(k=>Math.max(...distances.map(v=>v[k])))}
 }
 // Hex material palette. A star marks a self-lit surface.
 const palette=['132c40','33536a','7eb3bd','d1eceb','0b3549','1d6376','338798','*73f9f5','*effff3','*ffd58a','*ffa453','9c552f','66382d','245446','36845c','83c86b','*aaff99','16695c','277e89','*48c6cf','*f99153','b8d7d4','*bde4ed','*fff1c8','*db9cff','725097','*c5fbde','*ffcb79']
 // Pigment follows the protein. The platform rim indicates the current use.
 const pigments=[
   ['Turquoise','28e7d1'],['Coral','ff6053'],['Cobalt','507bff'],
   ['Saffron','ffbf27'],['Orchid','de63ff'],['Jade','13bb78'],
   ['Tangerine','ff8128'],['Glacier','b5ecff'],['Fuchsia','ff4299'],
   ['Citron','b8ee35'],['Iris','905cff'],['Apricot','ffb691'],
   ['Lagoon','00abc8'],['Lemon','ffe96b'],['Azure','2fafff'],
   ['Lilac','d0aaff'],['Ruby','e62659']
 ]
 const finishes=pigments.map(([name,color])=>{
   function mix(end,t){return color.match(/../g).map((s,i)=>Math.round((1-t)*parseInt(s,16)+t*end[i]).toString(16).padStart(2,'0')).join('')}
   const navy=[5,16,32],ice=[246,252,255],first=palette.length
   palette.push('*'+color,mix(navy,.38),mix(navy,.73),mix(navy,.57),'*'+mix(ice,.34),mix(navy,.13))
   return {name,color:'#'+color,lit:first,panel:first+1,deep:first+2,glass:first+3,edge:first+4,roof:first+5}
 })
 // A permutation always contains exactly one instance of each atlas entry.
 const stops=z=>[...data.homes,...z.m]
 const canonical=[3,5,8,1,12,10,0,2,7,14,11,4,9,15,13,6,16]
 function build(z,stat,order=canonical,layout){
  if(order.length!==17||new Set(order).size!==17||order.some(j=>!data.atlas[j]))throw Error('Invalid building assignment')
  const occupied=stops(z),meet=plaza(z).site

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
    let a=N[i].xy,b=N[j].xy,wide=1.35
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
  for(let i of live){
   start(i)
   let node=N[i],[x,q]=node.xy,kind=type(i,z),F=stat.floors[i]
   const caseId=order[occupied.indexOf(i)],design=data.atlas[caseId]
   let seed=9876+i*219
   const rand=()=>((seed=(seed*16807)%2147483647)/2147483647)
   const S=24,phase=i*.34,profile=Array(48).fill(1)
   function point(j,y,r,turn=0,detail=.3){
      let a=j*tau/S+turn,d=r*(1-detail+detail*(design?design.outline[(j%S+S)%S]:profile[2*((j%S+S)%S)]))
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
   function shelter(){
     if(!layout||layout.bare)return
     const a=layout.angles[i]
     function panel(u,v,w,d,y,h,c){
       let face=level=>[[-1,-1],[1,-1],[1,1],[-1,1],[-1,-1]].map(([j,k])=>{
         let r=u+j*w/2,t=v+k*d/2
         return [x+r*cos(a)-t*sin(a),level,q+r*sin(a)+t*cos(a)]
       })
       let b=face(y),t=face(y+h),mid=t[0].map((p,j)=>(p+t[2][j])/2)
       strip(b,t,c);lid(t,mid,c);lid(b,[mid[0],y,mid[2]],c)
     }
     for(let u of [-11,11])for(let v of [-5,5])panel(u,v,.44,.44,.3,6.7,3)
     panel(0,0,26,14,7,.35,3)
     for(let j=0;j<9;j++)panel((j-4)*2.83,0,2.64,13.4,7.35,.035,park?5:25)
     for(let v of [-6.9,6.9])panel(0,v,26,.2,7.36,.04,park?16:24)
   }
   if(i===meet){
     band(-3.2,3.46,22,25);disk(.28,22,1)
     for(let j=0;j<4;j++)ann(.34,21-j*2,.46,24)
     ann(.36,7,.5,24);disk(.38,2.25,24)
     for(let j=0;j<8;j++)tree(point(j*3,.43,20.45,phase,.14),1.9)
     shelter();continue
   }
   let base=park?23.5:24.6
   band(-3.3,3.6,base,0,0,.13);band(-1.4,.48,base+.12,accent,0,.13)
   disk(.30,base,park?14:1,0,.13);ann(.34,base-.65,1.5,park?15:2,0,.13)
   ann(.38,base-2.45,.22,accent,0,.13)
   if(!park){
     ann(.40,base-.04,mall?1.38:.59,mall?10:7,0,.13)
     if(mall)ann(.41,base-1.72,.37,9,0,.13)
   }
   if(park){
     disk(.41,17,13);ann(.45,16,2,21)
     disk(.48,11.8,14);disk(.51,10.6,15);ann(.54,10.6,.35,16)
     for(let j=0;j<32;j++)tree(point(j*7,.5,16+rand()*5,phase,.12),1.3+rand()*2.8)
     for(let j=0;j<5;j++)ann(.55+j*.016,1.4+j*1.58,.13,19,.12*j)
     shelter();continue
   }
   // Realize the proved local design, keeping its own relative lengths and turns.
   let extent=0,peak=0
   for(let [cx,cz,w,d,h,a,z0] of design.parts){
     peak=Math.max(peak,z0+h)
     for(let u of [-w/2,w/2])for(let v of [-d/2,d/2])
       extent=Math.max(extent,Math.hypot(cx+u*cos(a)-v*sin(a),cz+u*sin(a)+v*cos(a)))
   }
   const scale=21/extent,high=mall?31:F*3.65
   const facing=layout?layout.angles[i]:lab.solve(design,i,high).best.angle
   const finish=finishes[caseId],lit=finish.lit
   const outlineColor=finish.roof
   for(let [index,part] of design.parts.entries()){
     let [cx,cz,w,d,h,a,z0,tone]=part
     let yaw=a+facing,dx=x+scale*(cx*cos(facing)-cz*sin(facing)),dz=q+scale*(cx*sin(facing)+cz*cos(facing))
     let bottom=.52+high*z0/peak,H=high*h/peak
     let width=w*scale,depth=d*scale
     function face(y,pad=0){
       let u=width/2+pad,v=depth/2+pad
       return [[-u,-v],[u,-v],[u,v],[-u,v],[-u,-v]].map(([r,s])=>[dx+r*cos(yaw)-s*sin(yaw),y,dz+r*sin(yaw)+s*cos(yaw)])
     }
     function slab(y,thick,pad,c){
       let b=face(y,pad),t=face(y+thick,pad)
       strip(b,t,c);lid(t,[dx,y+thick,dz],c);lid(b,[dx,y,dz],c)
     }
     let detail=tone===4||h<.12
     if(detail){
       let col=index%3?lit:finish.edge
       slab(bottom,H,0,col);continue
     }
     let count=Math.max(1,Math.round(H/3.65)),step=H/count
     for(let f=0;f<count;f++){
       let y=bottom+step*f
       strip(face(y),face(y+step),(f+index)%3?finish.panel:finish.glass)
       slab(y+step*.83,step*.165,.055,outlineColor)
       strip(face(y+step*.73,.04),face(y+step*.82,.04),f%4?lit:finish.edge)
       const A=face(y+step*.16,.045),B=face(y+step*.73,.045)
       for(let k=0;k<4;k++){
         let cols=Math.max(1,Math.floor((k%2?depth:width)/1.7))
         let pos=(row,t)=>row[k].map((v,j)=>v+(row[k+1][j]-v)*t)
         for(let t=0;t<cols;t++){
           let v=(t+.14)/cols,u=(t+.86)/cols
           strip([pos(A,v),pos(A,u)],[pos(B,v),pos(B,u)],rand()<.077?23:rand()>.54?finish.deep:finish.glass)
         }
       }
     }
     for(let j=0;j<4;j++){
       let a=face(bottom,.065),b=face(bottom+H,.065),c=(j+1)%4
       let u=Math.min(.2,.34/(j%2?depth:width))
       let line=r=>[r[j],r[j].map((v,k)=>v+(r[c][k]-v)*u)]
       strip(line(a),line(b),j%2?lit:finish.edge)
     }
     slab(bottom+H-.08,.1,.075,lit)
     slab(bottom+H+.022,.036,0,finish.roof)
     if(width>2&&depth>2)slab(bottom+H+.06,.03,-.46,finish.panel)
   }
   for(let j=0;j<14;j++)tree(point(j*5,.4,22.6,phase,.04),.8+rand()*1.2)
  }
  return parts
 }
 return {next,lab,finishes,plaza,build,evaluate,D,type,ids,live,palette,stops,canonical}
}
if(typeof module!=='undefined')module.exports=foldModel
