// Geometry kernel shared by the WebGL viewer and the UE5 mesh exporter. Metres, Y up.
function foldModel(data){
 const {nodes:N,edges:E}=data,n=N.length,ids=N.map((_,i)=>i),tau=Math.PI*2,{sin,cos}=Math
 const {architecture,buildingFacades}=typeof module!=='undefined'?require('./facades.js'):facadeKit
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
 const extra={}
 for(let [name,hex] of Object.entries({ice:'c6dee2',stone:'e6d9c3',steel:'69869b',graphite:'1a3042',brass:'e2aa63',warm:'*ffe9ad',water:'36bcc3',leaf:'216953',moss:'72b966',honey:'*d9a774',pale:'6891a8',tileA:'596e7e',tileB:'556879',tileC:'4c6170'}))extra[name]=palette.push(hex)-1
 const finishes=pigments.map(([name,color])=>{
   function mix(end,t){return color.match(/../g).map((s,i)=>Math.round((1-t)*parseInt(s,16)+t*end[i]).toString(16).padStart(2,'0')).join('')}
   const navy=[10,24,39],ice=[231,248,255],first=palette.length
   palette.push('*'+color,mix(navy,.25),mix(navy,.87),mix([27,65,92],.68),'*'+mix(ice,.46),mix(ice,.13),mix([20,46,68],.82))
   return {...extra,name,color:'#'+color,lit:first,panel:first+1,deep:first+2,glass:first+3,edge:first+4,roof:first+5,ocean:first+6}
 })
 // Per-case window bay, opaque sill, fascia, mullion width and structural rhythm.
 const skins=[
   [1.48,.10,.16,.026,3],[2.26,.06,.19,.029,5],[1.9,.13,.12,.046,2],
   [2.55,.05,.21,.041,2],[1.75,.10,.115,.058,5],[1.8,.08,.17,.035,3],
   [1.45,.15,.18,.024,4],[2.37,.08,.14,.039,3],[1.62,.10,.15,.029,5],
   [2.44,.07,.18,.028,3],[2.68,.09,.15,.047,3],[1.43,.09,.105,.029,4],
   [2.11,.08,.18,.037,3],[2.87,.10,.19,.04,4],[1.85,.15,.14,.039,3],
   [2.47,.12,.14,.046,2],[1.73,.06,.13,.037,5]
 ].map(([pitch,sill,band,mullion,beat],i)=>({pitch,sill,band,mullion,beat,bright:[1,4,6,9,14].includes(i),fine:[4,5,8,11,16].includes(i)}))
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
   const finish=finishes[caseId],skin=skins[caseId]
   const co=cos(facing),si=sin(facing)
   const world=([a,b,h])=>[x+co*a-si*b,.52+h,q+si*a+co*b]
   const put=(a,b,c,k)=>tri(world(a),world(b),world(c),k)
   const g=architecture(design,scale,high/peak,high,finish,put)
   const {parts:modules,pt,box,quad,plant,ring:round,disc,beam}=g
   const c=finish
   // Inlaid contour field. Shallow tile joints track the measured support profile.
   const {tileA,tileB,tileC}=extra
   const sides=48,glide=(caseId*5)%11
   function pavingPoint(j,band,offset,h){
     const a=tau*j/sides
     const k=Math.floor(j/2),m=(k+1)%24
     let d=j%2?(design.outline[k%24]+design.outline[m])/2:design.outline[k%24]
     const r=21.18*(band/10)*(1-.34*(1-d)*(1-band/10))+offset
     return [r*cos(a),r*sin(a),h]
   }
   disc([0,0,-.165],21.18,c.graphite,48)
   for(let j=0;j<sides;j++){
     for(let t=1;t<=10;t++){
       const v=(j*7+glide+t*5+Math.floor(j/3))%13
       const pp=(u,i,o)=>pavingPoint(j+u,i,o,-.15)
       quad(pp(0,t-1,.014),pp(1,t-1,.014),pp(1,t,-.014),pp(0,t,-.014),t===9?tileC:v<3?tileC:v<6?tileA:tileB)
     }
     const a=j*tau/sides,b=(j+1)*tau/sides
     for(let t of [5,8,10]){
       let q=(u,w)=>pavingPoint(j+u,t,w,-.136)
       quad(q(0,-.025),q(1,-.025),q(1,.025),q(0,.025),t===10?c.ice:c.steel)
     }
     if((j+caseId)%3===0)round([0,0,-.121],20.89,.11,c.lit,1,a,b-.02)
   }
   // Long, open forecourts carry the pattern of the wall all the way to the promenade.
   if([7,11,12].includes(caseId)){
     const fore=caseId===7?11:caseId===11?13:7
     for(let j=0;j<fore;j++){
       const u=2*j/(fore-1)-1,xx=14*u
       const length=Math.sqrt(18.45**2-xx**2)
       const tint=caseId===7?c.water:caseId===11?c.brass:c.panel
       if(caseId===7){
         const r=1.1-.4*Math.abs(u)
         for(let k=0;k<3;k++)round([xx,-(8.2+.3*cos(7*u)),-.085],r*(1+k*.26),.062,tint,20,3.33,6.1)
       }else if(caseId===11){
         const mid=-(4.9+length)/2
         for(let s of [-1,1]){
           const top=[xx,-5.1,-.094],bot=[xx,-length,-.094]
           g.tri(top,[xx+s*.62,mid,-.094],bot,s>0?tint:c.steel)
         }
       }else{
         const along=(x,y)=>[xx+x,y,-.085]
         quad(along(-.75,-6.2),along(-.17,-length),along(.17,-length),along(.75,-6.2),tint)
         quad(along(-.11,-7.1),along(-.034,1-length),along(.034,1-length),along(.11,-7.1),c.ice)
       }
     }
   }
   function envelope(p){
     const {w,d,h,i:index,tone}=p
     // Bridges, planted beds, silk screens and gate leaves use dedicated material inlays.
     if(tone===4||h<.52){
       let tint=h<.6?c.stone:c.panel
       if(caseId===7)tint=h>4?c.glass:c.steel
       if(caseId===11)tint=c.glass
       if(caseId===12)tint=c.deep
       if(caseId===13)tint=p.i<10?c.water:c.steel
       if(caseId===14)tint=c.glass
       if(caseId===16)tint=index===9?c.stone:c.brass
       box([p.x,p.y,p.z],w,d,h,p.a,tint)
       return
     }
     const floors=Math.max(1,Math.round(h/3.65)),rise=h/floors
     const corners=[[-1,-1],[1,-1],[1,1],[-1,1]]
     const rim=(height,pad)=>corners.map(([j,k])=>pt(p,j*(w*.5+pad),k*(d*.5+pad),height))
     const wrap=(a,b,col)=>{for(let k=0;k<4;k++){let l=(k+1)%4;quad(a[k],a[l],b[l],b[k],col)}}
     const crown=rim(h+.046,.044)
     quad(...rim(0,0),c.deep);quad(...crown,c.roof)
     wrap(rim(h-.12,.045),crown,c.ice)
     if(p.z===0)wrap(rim(-.16,.025),rim(.17,.025),c.graphite)
     if(w>.68&&d>.68){
       quad(...rim(h+.055,-.135),c.steel)
       if(w>1&&d>1)quad(...rim(h+.061,-.23),c.deep)
     }
     // A recessed curtain wall. Lit rooms are seeded by the building, independent of its address.
     for(let k=0;k<4;k++){
       const ww=(k%2?d:w),depth=(k%2?w:d)/2
       const P=(t,z,a=0)=>{let u=ww*(t-.5),v=depth+a
          return k===0?pt(p,u,-v,z):k===1?pt(p,v,u,z):k===2?pt(p,-u,v,z):pt(p,-v,-u,z)}
       const panel=(u,v,l,r,a,col)=>quad(P(u,l,a),P(v,l,a),P(v,r,a),P(u,r,a),col)
       const bays=Math.max(1,Math.round(ww/skin.pitch)),inset=Math.min(.12,.055*bays/ww)
       panel(0,1,p.z===0?-.15:0,h,-.012,c.deep)
       for(let j=0;j<=bays;j++){
         const half=(j===0||j===bays ? .092 : skin.mullion)/ww
         const line=j===0||j===bays?c.roof:j%skin.beat===0?c.panel:c.steel
         panel(Math.max(0,j/bays-half),Math.min(1,j/bays+half),0,h,.042,line)
       }
       for(let f=0;f<floors;f++){
         const start=rise*f
         let sill=rise*(f===0&&p.z<.1?.035:skin.sill)
         const a=start+sill,b=start+rise*(1-skin.band)
         const head=(f+1)%skin.beat===0||f===floors-1
         for(let j=0;j<bays;j++){
           const u=(j+inset)/bays,v=(j+1-inset)/bays
           const hash=(Math.imul(971+index*97+k*31+f*19+j*137+caseId*179,0x9e3779b1)>>>0)/4294967296
           const hue=hash<.165?c.pale:hash<.55?c.glass:c.ocean
           panel(u,v,a,b,.004,hue)
           if(hash<.095&&ww/bays>1.1){
             panel(u,v,a+.055*(b-a),b-.02,.016,c.honey)
             const mid=(u+v)*.5
             panel(mid-.031/ww,mid+.031/ww,a,b,.03,c.graphite)
             panel(u,v,a+.63*(b-a),a+.70*(b-a),.03,c.glass)
             panel(u,v,b-rise*.043,b,.035,c.warm)
           }else if(hash<.25&&ww/bays>1.5)panel(u,v,b-rise*.12,b,.027,c.steel)
         }
         panel(0,1,start,a,.015,c.panel)
         panel(0,1,b,start+rise,.038,head?c.roof:c.panel)
         if(head)panel(0,1,b,b+Math.min(.125,rise*.05),.055,f===floors-1||skin.bright?c.edge:c.lit)
         if(!head&&skin.fine)panel(0,1,b,b+rise*.033,.052,c.steel)
         // Shadow line under the projecting floor edge.
         if(head&&ww>3)quad(P(0,b,.055),P(1,b,.055),P(1,b,-.024),P(0,b,-.024),c.deep)
       }
       if(p.z===0&&w>.8&&d>.8&&ww>2.65&&h>2.8){
         // Paired glass entrance leaves, inlaid transom and a lit threshold.
         const span=Math.min(.64,2.32/ww),L=.5-span/2,U=.5+span/2
         const h0=Math.min(3.05,rise*.83)
         panel(L-.115/ww,U+.115/ww,-.136,h0,.059,c.steel)
         panel(L,U,-.09,h0-.11,.062,c.ocean)
         panel(L+.02/ww,U-.02/ww,h0-.43,h0-.18,.066,c.roof)
         for(let s of [-1,1]){
           let mid=.5+s*.072/ww
           panel(mid-.018/ww,mid+.018/ww,.71,1.42,.07,c.brass)
           const j=.5+s*(span/2+.05/ww)
           panel(j-.025/ww,j+.025/ww,.15,h0-.10,.066,c.warm)
         }
         panel(.5-.022/ww,.5+.022/ww,-.09,h0-.43,.067,c.ice)
       }
     }
   }
   for(const p of modules)envelope(p)
   const before=raw.colors.length
   buildingFacades[caseId](g)
   raw.trim=[before,raw.colors.length]
   // A jointed promenade following the measured support contour. Leave approach axes open.
   for(let j=0;j<48;j++){
     const a=j*tau/48,b=(j+1)*tau/48
     function P(t,r,h){return [x+r*cos(t),h,q+r*sin(t)]}
     const r=base*(.87+.13*design.outline[Math.floor(j/2)])-.42
     let v=Math.min(23.15,r)
     if(v>21.24){
       tri(P(a,21.14,.425),P(b-.0018,21.14,.425),P(b-.0018,v,.425),j%3?c.steel:c.graphite)
       tri(P(a,21.14,.425),P(b-.0018,v,.425),P(a,v,.425),j%3?c.steel:c.graphite)
     }
   }
   for(let j=0;j<12;j++){
     const a=(j+.5)*tau/12,dist=21.72
     const along=(r,t,z)=>[r*cos(a)-t*sin(a),r*sin(a)+t*cos(a),z]
     if(j%3!==1){
       box(along(dist,0,-.085),.92,2.84,.33,a,c.steel)
       box(along(dist,0,.246),.785,2.68,.038,a,c.leaf)
       for(let k=-1;k<2;k++)plant(along(dist,k*.76,.284),.64+.19*rand())
       const h=1.33+rand()*.99
       box(along(dist-.47,0,.12),.06,2.36,.066,a,c.warm)
       const [X,,Z]=world(along(dist,0,0))
       tree([X,.77,Z],h)
     }else{
       for(let v of [-1,1]){
         const l=along(dist,v*1.42,-.07)
         g.post(l,.085,1.14,c.steel,6)
         g.post([l[0],l[1],1.06],.152,.22,c.warm,6)
       }
       for(let k of [-1,1])box(along(dist,k*.68,-.08),.52,.16,.31,a,c.graphite)
       for(let k of [-1,0,1])box(along(dist+.17*k,0,.23),.145,1.95,.095,a,c.brass)
     }
   }
  }
  return parts
 }
 return {next,lab,finishes,plaza,build,evaluate,D,type,ids,live,palette,stops,canonical}
}
if(typeof module!=='undefined')module.exports=foldModel
