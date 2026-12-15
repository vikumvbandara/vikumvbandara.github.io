// Local coordinates are east, south, up. The 21 m ideal envelope excludes decorative trim.
function solarLab(){
 const {sin,cos,PI,min,max,exp,hypot}=Math,rad=PI/180,phi=-32.0533*rad
 const hours=Array.from({length:9},(_,i)=>8+i)
 // December solstice, equinox and June solstice. Hour angle is local apparent solar time.
 function sun(hour,decl=-23.44){
   const H=15*(hour-12)*rad,d=decl*rad
   return [-cos(d)*sin(H),sin(phi)*cos(d)*cos(H)-cos(phi)*sin(d),sin(phi)*sin(d)+cos(phi)*cos(d)*cos(H)]
 }
 function envelope(parts){
   let extent=0,peak=0
   for(let [x,y,w,d,h,a,z] of parts){
     peak=max(peak,z+h)
     for(let u of [-w/2,w/2])for(let v of [-d/2,d/2])extent=max(extent,hypot(x+u*cos(a)-v*sin(a),y+u*sin(a)+v*cos(a)))
   }
   return {scale:21/extent,peak}
 }
 function boxes(parts,height,angle){
   const {scale,peak}=envelope(parts),co=cos(angle),si=sin(angle)
   return parts.map(([x,y,w,d,h,a,z,tone])=>({
    x:scale*(x*co-y*si),y:scale*(x*si+y*co),u:scale*w/2,v:scale*d/2,
    lo:height*z/peak,hi:height*(z+h)/peak,c:cos(a+angle),s:sin(a+angle),tone}))
 }
 function hit(b,x,y,dx,dy,dz){
   // Slab intersection with a ray starting at eye height 1.5 m.
   let lo=max(0,(b.lo-1.5)/dz),hi=(b.hi-1.5)/dz
   if(hi<lo)return false
   let u=x-b.x,v=y-b.y
   let a=u*b.c+v*b.s,d=dx*b.c+dy*b.s
   if(Math.abs(d)<1e-12){if(Math.abs(a)>b.u)return false}
   else{let r=(-b.u-a)/d,t=(b.u-a)/d;lo=max(lo,min(r,t));hi=min(hi,max(r,t));if(hi<lo)return false}
   a=v*b.c-u*b.s;d=dy*b.c-dx*b.s
   if(Math.abs(d)<1e-12)return Math.abs(a)<=b.v
   let r=(-b.v-a)/d,t=(b.v-a)/d
   return max(lo,min(r,t))<=min(hi,max(r,t))
 }
 function samples(n,offset){
   return Array.from({length:n},(_,j)=>[21.1*cos(2*PI*(j+offset)/n),21.1*sin(2*PI*(j+offset)/n)])
 }
 const sensors=samples(36,0)
 // The shadow of the eye-height clipped box on the promenade plane is the
 // Minkowski sum of a rectangle and the shadow of a vertical segment.
 // Split the circle at all six supporting lines. Extra cuts do no harm.
 const radius=21.1,turn=2*PI
 function arcs(blocks,dir){
   const [dx,dy,dz]=dir,u=-dx/dz,v=-dy/dz
   const ranges=[]
   for(let b of blocks){
     let low=max(1.5,b.lo)
     if(b.hi<low)continue
     let mid=(low+b.hi)/2-1.5,half=(b.hi-low)/2
     let x=b.x+u*mid,y=b.y+v*mid,cuts=[0,turn]
     function cut(a,c){
       let size=radius*hypot(a,c)
       if(size===0)return
       let phi=Math.atan2(c,a),m=x*a+y*c
       let w=b.u*Math.abs(a*b.c+c*b.s)+b.v*Math.abs(c*b.c-a*b.s)+half*Math.abs(u*a+v*c)
       for(let edge of [m-w,m+w])if(Math.abs(edge)<size){
         let r=Math.acos(edge/size)
         cuts.push((phi+r+turn)%turn,(phi-r+turn)%turn)
       }
     }
     cut(b.c,b.s);cut(-b.s,b.c);cut(-v,u)
     cuts.sort((a,b)=>a-b)
     for(let j=1;j<cuts.length;j++){
       let l=cuts[j-1],r=cuts[j],q=(l+r)*.5
       if(r>l&&hit(b,radius*cos(q),radius*sin(q),dx,dy,dz))ranges.push([l,r])
     }
   }
   const result=[]
   for(let [a,b] of ranges.sort((a,b)=>a[0]-b[0])){
     let last=result[result.length-1]
     if(last&&a<=last[1])last[1]=max(last[1],b)
     else result.push([a,b])
   }
   return result
 }
 function trial(parts,height,angle,sensors0=null,decl=-23.44,tau=2){
   let blocks=boxes(parts,height,angle),response=0,peak=0,shade=0,decay=exp(-1/tau),series=[]
   for(let h of hours){
     const dir=sun(h,decl),[dx,dy,dz]=dir
     let mask=(sensors0||sensors).map(([x,y])=>blocks.some(b=>hit(b,x,y,dx,dy,dz)))
     let ranges=sensors0?[]:arcs(blocks,dir)
     let fraction=sensors0?mask.reduce((n,m)=>n+Number(m),0)/mask.length:min(1,ranges.reduce((s,[a,b])=>s+b-a,0)/turn)
     response=decay*response+(1-decay)*(1-fraction)*max(dz,0)
     peak=max(response,peak);shade+=fraction
     series.push({h,dir,mask,ranges,fraction,response})
   }
   return {angle,peak,shade:shade/hours.length,series,blocks}
 }
 const cache=new Map()
 function solve(design,i,height){
   let key=design.ref+'-'+i+'-'+height
   if(cache.has(key))return cache.get(key)
   let base=-2.86+.17*cos(i),best,control,scores=[]
   for(let k=0;k<24;k++){
     const a=trial(design.parts,height,base+15*k*rad)
     a.k=k;scores.push(a.peak)
     if(k===0)control=a
     if(!best||a.peak<best.peak-1e-12||(Math.abs(a.peak-best.peak)<=1e-12&&a.shade>best.shade+1e-12))best=a
   }
   let test=samples(72,.5)
   let result={control,best,scores,base,height,
      check:[control,best].map(o=>trial(design.parts,height,o.angle,test).peak),
      winter:[control,best].map(o=>trial(design.parts,height,o.angle,null,23.44).shade)}
   cache.set(key,result);return result
 }
 return {solve,trial,sensors,samples,hours,boxes,sun,hit,envelope,arcs}
}
if(typeof module!=='undefined')module.exports=solarLab
