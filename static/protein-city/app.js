'use strict'
const $=id=>document.getElementById(id)
try{launch()}catch(err){$('boot').hidden=false;$('boot').textContent='Unable to open the 3D viewer. Enable WebGL and reload. '+err.message;console.error(err)}
function launch(){
const T=THREE, V=T.Vector3,cv=$('world'),renderer=new T.WebGLRenderer({canvas:cv,alpha:true,antialias:true,powerPreference:'high-performance'})
const M=foldModel(DATA),N=DATA.nodes,E=DATA.edges,scene=new T.Scene(),cam=new T.PerspectiveCamera(37,1,.4,4000)
const city=new T.Group(),network=new T.Group(),protein=new T.Group(),groups={City:city,Network:network,Protein:protein}
scene.add(city,network,protein)
scene.add(new T.HemisphereLight(0xd6faff,0x4a7696,1.68))
let sun=new T.DirectionalLight(0xffeed8,2.2);sun.position.set(-320,440,140);scene.add(sun)
let rim=new T.DirectionalLight(0x85edff,1.55);rim.position.set(230,120,-300);scene.add(rim)
let view='City',selected=-1,mode='access',z=DATA.opt[mode],stat=M.evaluate(z),motion=true,tour=false,clock=0
const names={access:'Fair access',minimum:'Minimum mean',balanced:'Restricted balance',mean:'Restricted mean',local:'Restricted local',custom:'Custom'}
const hex={Junction:0xa6c5d5,Apartments:0x7df4ff,Mall:0xffb357,Park:0xadff88,helix:0x70f5e1,sheet:0xffc36b,loop:0xa999ff}
let order=[]
function drawAssignments(){
 let next
 do {
   next=DATA.atlas.map((_,i)=>i)
   for(let k=16;k>0;k--){let j=Math.floor(Math.random()*(k+1));[next[k],next[j]]=[next[j],next[k]]}
 }while(next.some((v,j)=>order[j]===v))
 order=next
}
drawAssignments()
const indexAt=i=>order[M.stops(z).indexOf(i)]
const designAt=i=>DATA.atlas[indexAt(i)]
const swatch=i=>{
 const f=M.finishes[indexAt(i)]
 return f?'<i class="pigment" style="--p:'+f.color+'" title="'+f.name+'"></i>':''
}
const label=i=>N[i].name+' '+(i+1)
const positions=N.map(o=>new V(o.xy[0],1,o.xy[1])),ca=N.map(o=>new V(...o.ca).multiplyScalar(15))
const cameraTarget=new V(),focus=new V()
let yaw,pitch,dist,tarYaw,tarPitch,tarDist
function reset(){
 tarYaw=view==='Protein'?.3:-.75;tarPitch=view==='City'?.68:view==='Network'?1.5707:.32
 tarDist=(view==='Protein'?798:view==='Network'?910:744)*Math.max(1,(view==='Network'?.89:1.16)/cam.aspect)
 focus.set(0,view==='City'?23:0,0)
 if(cam.aspect<.8)focus.y-=85
}
function resize(){if(cam.view?.enabled)cam.clearViewOffset();cam.aspect=innerWidth/innerHeight;cam.updateProjectionMatrix();renderer.setPixelRatio(Math.min(devicePixelRatio,1.75));renderer.setSize(innerWidth,innerHeight,false);reset()}
resize();yaw=tarYaw;pitch=tarPitch;dist=tarDist;cameraTarget.copy(focus);window.addEventListener('resize',resize)
const sea=new T.Mesh(new T.PlaneGeometry(5000,5000),new T.ShaderMaterial({
 uniforms:{t:{value:0},sites:{value:positions.map((p,i)=>M.live.includes(i)?p:new V(1e4,0,1e4))}},
 vertexShader:'varying vec3 p;void main(){p=(modelMatrix*vec4(position,1.)).xyz;gl_Position=projectionMatrix*viewMatrix*vec4(p,1.);}',
 fragmentShader:`uniform float t;uniform vec3 sites[46];varying vec3 p;
 float h(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*438.5453);}
 float noise(vec2 x){vec2 i=floor(x),f=fract(x);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y);}
 void main(){
 vec2 uv=p.xz;float d=length(uv);float r=200000.;
 for(int i=0;i<46;i++){vec2 b=uv-sites[i].xz;r=min(r,dot(b,b));}
 float w=noise(uv*vec2(.14,.67)+vec2(t*.13,t*.25))*.55+noise(uv*vec2(.19,.33)-t*.24)*.3+noise(uv*.038+t*.05)*.15;
 float k=exp(-max(0.,sqrt(r)-18.)*.052);
 vec3 c=mix(vec3(.018,.047,.089),vec3(.048,.16,.234),exp(-d*d/170000.));
 c+=vec3(.027,.105,.12)*noise(uv*.007)*exp(-d*d/200000.);
 c+=k*vec3(.015,.27,.26)*(.2+.94*w);
 c+=smoothstep(.62,1.,w)*vec3(.13,.34,.40)*(k+.12);
 c+=vec3(.02,.08,.1)*(w-.48);gl_FragColor=vec4(c,1.);}`
}))
sea.rotation.x=-Math.PI/2;sea.position.y=-3;city.add(sea)
const geoSphere=new T.SphereGeometry(1,20,14),materials=new Map()
function paint(c,lit=false){
 let key=c+':'+lit
 if(!materials.has(key))materials.set(key,lit?new T.MeshStandardMaterial({color:c,roughness:.36,emissive:c,emissiveIntensity:.28}):new T.MeshBasicMaterial({color:c}))
 return materials.get(key)
}
function sphere(group,pt,r,c,i){
 let b=new T.Mesh(geoSphere,paint(c,true));b.position.copy(pt);b.scale.setScalar(r);b.userData.site=i;group.add(b);return b
}
function line(group,a,b,r,c){
 const v=b.clone().sub(a),s=new T.Mesh(new T.CylinderGeometry(r,r,v.length(),9),paint(c))
 s.position.lerpVectors(a,b,.5);s.quaternion.setFromUnitVectors(new V(0,1,0),v.normalize());group.add(s);return s
}
function lines(group,list,pts,c,opacity){
 let ar=list.flatMap(([i,j])=>[pts[i],pts[j]])
 group.add(new T.LineSegments(new T.BufferGeometry().setFromPoints(ar),new T.LineBasicMaterial({color:c,transparent:true,opacity})))
}
lines(protein,DATA.contacts,ca,0x8faada,.16)
for(let i of M.ids){
 sphere(protein,ca[i],7+N[i].nw*.24,hex[N[i].kind],i)
 if(i)line(protein,ca[i-1],ca[i],3.45,hex[N[i].kind])
}
DATA.ss.forEach(([i,j])=>line(protein,ca[i],ca[j],1.8,0xff9277))
for(let [i,j] of DATA.streets.base)if(M.live.includes(i)&&M.live.includes(j))line(network,positions[i],positions[j],1.35,0x588ca0)
for(let [i,j] of DATA.streets.added)if(M.live.includes(i)&&M.live.includes(j))line(network,positions[i],positions[j],1.02,0x58ebcb)
const dots=positions.map((p,i)=>sphere(network,p,9,hex.Apartments,i))
const pins=positions.map((p,i)=>{
 const el=document.createElement('canvas');el.width=128;el.height=64
 const c=el.getContext('2d');c.fillStyle='#061826';c.font='bold 53px Arial';c.textAlign='center';c.fillText(i+1,64,48)
 let sp=new T.Sprite(new T.SpriteMaterial({map:new T.CanvasTexture(el),depthTest:false}))
 sp.position.copy(p).add(new V(0,13,0));sp.scale.set(22,11,1);sp.renderOrder=4;network.add(sp);return sp
})
for(let i of DATA.core.removed)dots[i].visible=pins[i].visible=false
const pathOverlay=new T.Group();network.add(pathOverlay)
function highlight(path=[]){
 pathOverlay.children.forEach(c=>c.geometry.dispose());pathOverlay.clear()
 for(let i=1;i<path.length;i++)line(pathOverlay,positions[path[i-1]],positions[path[i]],3.55,0xfff1a1)
}
const palette=M.palette.map(c=>new T.Color('#'+c.replace('*','')))
const glass=new T.MeshLambertMaterial({side:T.DoubleSide,vertexColors:true,flatShading:true})
const light=new T.MeshBasicMaterial({side:T.DoubleSide,vertexColors:true})
let objects=[],trips=[]
const batched=new T.Group();city.add(batched)
const marker=new T.Mesh(new T.RingGeometry(1,1.058,72),new T.MeshBasicMaterial({color:0xffffbf,side:T.DoubleSide,depthTest:true,transparent:true,opacity:.94}));marker.renderOrder=7;scene.add(marker)
function mark(){
 marker.material.depthTest=view==='City';marker.visible=selected>=0
 if(!marker.visible)return
 marker.position.copy(view==='Protein'?ca[selected]:positions[selected])
 marker.scale.setScalar(view==='City'?25:15);if(view==='City')marker.position.y=.61
 if(view==='Protein')marker.quaternion.copy(cam.quaternion);else marker.rotation.set(-Math.PI/2,0,0)
}
function rebuild(){
 stat=M.evaluate(z)
 batched.children.forEach(m=>m.geometry.dispose());batched.clear();objects=[]
 for(let part of M.build(z,stat,order)){
   let n=part.colors.length,ar=new Float32Array(9*n),colors=new Float32Array(9*n),low=0,high=n
   part.colors.forEach((c,t)=>{
     let start=(M.palette[c][0]==='*'?--high:low++)*9
     for(let j=0;j<9;j++)ar[start+j]=part.vertices[t*9+j]
     for(let j=0;j<3;j++)palette[c].toArray(colors,start+j*3)
   })
   let g=new T.BufferGeometry()
   g.setAttribute('position',new T.BufferAttribute(ar,3));g.setAttribute('color',new T.BufferAttribute(colors,3))
   g.addGroup(0,low*3,0);g.addGroup(low*3,(n-low)*3,1);g.computeVertexNormals()
   let mesh=new T.Mesh(g,[glass,light]);mesh.userData.site=part.id
   batched.add(mesh);if(part.id>=0)objects.push(mesh)
 }
 dots.forEach((dot,i)=>dot.material=paint(i===M.plaza(z).site?0xd99cff:hex[M.type(i,z)],true))
 trips.forEach(t=>city.remove(t.obj));trips=stat.paths.map(({path,len},j)=>{
   let obj=new T.Mesh(geoSphere,paint(j%2?0xffbd60:0xafff91));obj.scale.set(1.12,1.12,1.12);city.add(obj)
   return {path,len,obj}
 })
 updateStats()
}
const fmt=x=>x.toFixed(1),pct=x=>fmt(100*x)+'%'
function updateStats(){
 $('planText').textContent=view==='Network'?'Find paths':'Plan city'
 $('planName').textContent=view==='Protein'?'Crambin · Chain A':names[mode]+' plan'
 $('subtitle').textContent=view==='Protein'?'X-ray structure':view==='Network'?M.live.length+' stops · '+E.length+' links':'17 designs'
 let entries=view==='Protein'?[['Residues',46],['Contacts',207],['Mean NW','12.87']]:[['Mean walk',fmt(stat.avg)+' m'],['Longest',fmt(stat.worst)+' m'],['Both ≤151 m',stat.distances.filter(a=>Math.max(...a)<=151).length+' / 14']]
 $('stats').innerHTML=entries.map(([name,val])=>'<div class="stat"><small>'+name+'</small><b>'+val+'</b></div>').join('')
 $('legend').innerHTML=(view==='Protein'?['helix','sheet','loop']:['Apartments','Park','Mall']).map((s,i)=>'<span><i class="dot" style="--c:#'+hex[s].toString(16)+'"></i>'+(view==='Protein'?['α-helix','β-sheet','Loop'][i]:['14 complexes','4 parks','3 malls'][i])+'</span>').join('')
}
function setView(v){
 if(v==='Protein'&&$('goal'))closePanel()
 view=v;for(let key in groups)groups[key].visible=key===v
 document.querySelectorAll('[data-v]').forEach(b=>b.classList.toggle('on',b.dataset.v===v))
 reset();updateStats();mark();$('hover').style.display='none'
 $('note').hidden=v==='City'
 $('note').textContent=v==='Network'?'25 teal shortcuts · Select a stop to find routes':'Crambin street map · 207 contacts · 3 disulfide bonds'
}
function options(ids){return ids.map(i=>'<option value="'+i+'">'+label(i)+' · '+M.type(i,z)+'</option>').join('')}
const side=$('side')
function showPanel(title,body){
 highlight()
 document.body.classList.remove('reading');document.body.classList.add('planning')
 side.className='box';side.scrollTop=0
 side.innerHTML='<div class="bar"><h2>'+title+'</h2><button class="close" id="close" aria-label="Close">×</button></div>'+body
 side.hidden=false;$('close').onclick=closePanel
}
function closePanel(){highlight();side.hidden=true;side.innerHTML='';document.body.classList.remove('reading','planning');selected=-1;mark()}
function openReader(head,chooser,tabs,callback){
 document.body.classList.remove('planning')
 document.body.classList.add('reading')
 side.className='box studyPanel'
 side.innerHTML='<div class="panelHead"><div class="bar"><span class="heading">'+head+'</span><button id="zoomSite">Focus</button><button class="close" id="close" aria-label="Close">×</button></div>'+chooser+'<div class="tabs">'+tabs.map((tab,k)=>'<button data-n="'+k+'">'+tab+'</button>').join('')+'</div></div><div id="reader" class="reader" tabindex="0"></div>'
 side.hidden=false;$('close').onclick=closePanel
 const tabButtons=[...side.querySelectorAll('[data-n]')]
 tabButtons.forEach((b,k)=>b.onclick=()=>{
  tabButtons.forEach(c=>{c.classList.toggle('on',c===b);c.setAttribute('aria-pressed',String(c===b))})
  highlight();callback(k,$('reader'));$('reader').scrollTop=0
 })
 tabButtons[0].click()
}
function zoomToStop(i){
 focus.copy(view==='Protein'?ca[i]:positions[i])
 if(view==='City')focus.y=stat.floors[i]?stat.floors[i]*1.85:z.m.includes(i)?15:3
 tarDist=164*Math.max(1,1.1/cam.aspect);tarPitch=.68;setOrbit(false)
 if(innerWidth<=800){side.hidden=true;document.body.classList.remove('reading','planning')}
}
function plazaProof(){
 let best=M.plaza(z),i=best.site
 selected=i;mark()
 openReader('CITY STUDY &nbsp; / &nbsp; 18','<h2>Meeting plaza · '+label(i)+'</h2>',['Street closures','Proof','District shade'],(n,el)=>{
  let preset=mode!=='custom',t=DATA.plaza[preset?mode:'access']
  const allowed=DATA.plaza.candidates.filter(c=>!z.p.includes(c.site)&&!z.m.includes(c.site))
  if(n===0){
   el.innerHTML='<div class="formula">Worst walk to plaza &nbsp; '+best.worst.toFixed(2)+' m</div>'+cityMap(DATA,i,preset)+
    '<p>The violet dot marks the best available meeting plaza. All 85 links are open on a normal day.</p>'+
    (preset?'<p>When 26–29 closes (coral), a shortest detour from home 19 follows the mint route through 16, 14, 13 and 30.</p>':'<p>For a custom plan, filter the precomputed distance bounds to its available junctions. The proof tab explains the method on the Fair access reference plan.</p>')+
    '<h4>All 20 available meeting points</h4>'+comparison(allowed.map(c=>[label(c.site),fmt(c.normal)+' m',c.worst===null?'Isolated':fmt(c.worst)+' m']),'Ordinary','Worst','Junction')
  }else if(n===1){
    el.innerHTML=(preset?'':'<div class="formula">Proof for the Fair access reference plan</div>')+theorem(t)+'<a href="research.html#meeting" target="_blank" rel="noopener">City research notes ↗</a><p>Shortest paths · <a href="https://doi.org/10.1007/BF01386390" target="_blank" rel="noopener">Dijkstra (1959)</a></p>'
  }else{
    let trials=M.stops(z).map(j=>M.lab.solve(designAt(j),j,stat.floors[j]*3.65||31))
    const mean=f=>trials.reduce((a,r)=>a+f(r),0)/trials.length
    el.innerHTML='<h3>Shade in this layout</h3><p>Each of the 17 buildings is tested at its current height. Only orientation changes in this comparison.</p>'+
     comparison([['Average peak',mean(r=>r.control.peak).toFixed(4),mean(r=>r.best.peak).toFixed(4)],['72-point check',mean(r=>r.check[0]).toFixed(4),mean(r=>r.check[1]).toFixed(4)],['Summer shade',pct(mean(r=>r.control.shade)),pct(mean(r=>r.best.shade))]],'Start','Selected')+
     '<h4>Why independent optimization works here</h4><div class="formula">min Σᵢ Jᵢ(θᵢ) = Σᵢ min Jᵢ(θᵢ)</div><p>Each isolated building has 24 feasible rotations. Every sum is bounded below by the sum of individual minima. Selecting a minimizer for each building attains that bound because the 17 choices are independent. Thus 408 evaluations suffice for this separable problem with 24¹⁷ combinations.</p><p>Peak response is dimensionless. The primary calculation measures the full circle. A second check uses 72 equally spaced points offset by 2.5° per building. Shared shadows, wind, materials and street interactions would couple the sites and invalidate this separation.</p>'+
     comparison(trials.map((r,k)=>[label(M.stops(z)[k]),r.control.peak.toFixed(3),r.best.peak.toFixed(3)]),'Start','Selected')+'<a href="research.html#solar" target="_blank" rel="noopener">Shade model and uncertainty ↗</a>'
  }
 })
 $('zoomSite').onclick=()=>zoomToStop(i)
}
$('openCityProof').onclick=plazaProof
function compareFrom(i){
 const pool=designAt(i)?M.stops(z):M.live
 const destination=pool.filter(j=>i!==j).sort((a,b)=>M.D[i][b]-M.D[i][a])[0]
 planner(2,null,i,destination,!!designAt(i))
}
function inspect(i){
 if(!M.live.includes(i)){
   showPanel(label(i),'<p>This residue remains in crambin. Its former junction was removed because all shortest walks between buildings avoid it.</p><a href="research.html#pruning" target="_blank" rel="noopener">See the proof ↗</a>')
   return
 }
 if(i===M.plaza(z).site){plazaProof();return}
 const design=designAt(i),caseNo=indexAt(i)+1
 const list=[...M.stops(z)].sort((a,b)=>indexAt(a)-indexAt(b))
 const chooser='<select id="site" aria-label="Choose a building or stop"><optgroup label="Atlas buildings">'+list.map(j=>'<option value="'+j+'">'+String(indexAt(j)+1).padStart(2,'0')+' · '+esc(designAt(j).protein)+'</option>').join('')+'</optgroup><optgroup label="Parks and junctions">'+options(M.live.filter(j=>!designAt(j)))+'</optgroup></select>'
 selected=i;mark()
 const a=N[i],t=M.type(i,z),home=t==='Apartments'
 const row=(k,v)=>'<div class="bar"><small>'+k+'</small><strong>'+v+'</strong></div>'
 const info=(design?row('Facade',swatch(i)+M.finishes[indexAt(i)].name):'')+row('Street stop',label(i)+' · '+t)+row('Contact degree',a.k)+row('Neighborhood Watch',a.nw.toFixed(2))+row('Street links',E.filter(e=>e.includes(i)).length)+
 (home?row('Height budget',stat.floors[i]+' levels')+row('Nearest park',fmt(Math.min(...z.p.map(j=>M.D[i][j])))+' m')+row('Nearest mall',fmt(Math.min(...z.m.map(j=>M.D[i][j])))+' m'):'')+
 '<p>Street locations refer to crambin residues. Building geometry comes from a separate atlas assignment.</p>'
 if(design){
   const src=design.study.sources
   const links='<div class="sources"><a target="_blank" rel="noopener" href="https://vikumvbandara.github.io/research/urban-design-atlas/#case-'+caseNo+'">Atlas case '+caseNo+' ↗</a><a target="_blank" rel="noopener" href="https://www.rcsb.org/3d-view/'+design.ref+'">'+([10,11,12,13].includes(caseNo)?'Molecular proxy':'Structure')+' · '+design.ref+' ↗</a></div>'
   openReader(swatch(i)+'CASE '+String(caseNo).padStart(2,'0')+' / 17 &nbsp; · &nbsp; '+pdbLink(src),chooser,['Proof','Sun & shade','Site','Sources'],(n,el)=>{
    if(n===0){
     el.innerHTML='<div class="kicker">'+esc(design.title)+'</div><div class="citeButtons">'+external(src.concept.url,'Concept article ↗','',src.concept.title)+external(src.method.url,'Math article ↗','',src.method.title)+'</div>'+theorem(design.study)+links+'<p><a href="proofs.html#case-'+caseNo+'" target="_blank" rel="noopener">Printable proofs and assumptions ↗</a></p>'
     el.querySelector('.results').insertAdjacentHTML('afterend',diagrams(M.lab,design))
    }else if(n===1)showSolar(el,M.lab,M.lab.solve(design,i,home?stat.floors[i]*3.65:31))
    else if(n===3)el.innerHTML=showSources(design,caseNo)
    else{
     el.innerHTML='<h2>'+esc(design.title)+'</h2><p>'+esc(design.study.mapping)+' '+paperShort(src.concept)+'</p>'+info+links+'<hr>'+(home?'<button id="homeRoute">Park and mall routes</button> ':'')+'<button id="walkHere">Building routes</button> <button id="backbone">'+(view==='Protein'?'View city':'View backbone')+'</button>'
     if(home)$('homeRoute').onclick=()=>planner(1,i)
     $('walkHere').onclick=()=>compareFrom(i)
     $('backbone').onclick=()=>{let v=view==='Protein'?'City':'Protein';closePanel();setView(v);selected=i;mark()}
    }
   })
 }else{
   showPanel(label(i),chooser+info+'<button id="walkHere" class="primary">Compare routes from here</button><div class="row"><button class="primary" id="zoomSite">Focus site</button><button id="meetingLink">Plaza proof</button></div>')
   $('walkHere').onclick=()=>compareFrom(i)
   $('meetingLink').onclick=plazaProof
 }
 $('site').value=i;$('site').onchange=e=>inspect(+e.target.value)
 $('zoomSite').onclick=()=>zoomToStop(i)
}
// Routing on the two graphs uses the identical fixed positions, even in a custom plan.
const streets=DATA.streets,baseEdges=streets.base
function routesFor(edges){
 const cost=M.ids.map(i=>M.ids.map(j=>i===j?0:Infinity)),next=cost.map(row=>row.map((_,j)=>j))
 for(let [i,j] of edges)cost[i][j]=cost[j][i]=Math.hypot(...N[i].xy.map((v,k)=>v-N[j].xy[k]))
 for(let k of M.ids)for(let i of M.ids)for(let j of M.ids){
    let x=cost[i][k]+cost[k][j]
    if(x<cost[i][j]){cost[i][j]=x;next[i][j]=next[i][k]}
 }
 return (i,j)=>{
   let len=cost[i][j],path=[i];if(!Number.isFinite(len))throw Error('Inactive street stop')
   while(i!==j){i=next[i][j];path.push(i)}
   return {len,path}
 }
}
const oldRoute=routesFor(baseEdges),newRoute=routesFor(E)
function streetPanel(el,origin,finish,buildings=true){
 const stops=M.stops(z).slice().sort((a,b)=>a-b)
 const pairs=stops.flatMap((i,k)=>stops.slice(k+1).map(j=>({a:i,b:j,...newRoute(i,j)}))).sort((a,b)=>a.len-b.len)
 const mean=pairs.reduce((s,r)=>s+r.len,0)/pairs.length
 const choices=buildings?stops:M.live
 const name=i=>designAt(i)?.protein||(i===M.plaza(z).site?'Plaza':M.type(i,z))
 const stopOptions=choices.map(i=>'<option value="'+i+'">'+(i+1)+' · '+esc(name(i))+'</option>').join('')
 const row=(r,c)=>'<button class="dest" data-dest="'+r.b+'"><span>'+swatch(r.b)+(r.b+1)+' · '+esc(name(r.b))+'</span><b>'+r.len.toFixed(2)+' m</b></button>'
 el.innerHTML='<div class="pathSwitch"><button id="onlyBuildings" aria-pressed="'+buildings+'">17 buildings</button><button id="allStops" aria-pressed="'+!buildings+'">All 41 stops</button></div>'+
 '<div class="streetInputs"><label>From<select id="streetFrom">'+stopOptions+'</select></label><button id="reverseTrip" aria-label="Reverse route">⇄</button><label>To<select id="streetTo">'+stopOptions+'</select></label></div>'+
 '<div id="walkTest" aria-live="polite"></div>'+
 (buildings?'<div class="pairStats"><span>136 pairs</span><span>Mean '+mean.toFixed(2)+' m</span></div><button id="exportPairs">Download all building routes ↓</button><h4>Destinations by distance</h4><div id="destinations"></div>':'<p>The dashed line shows the original 67-street route when the new walk is shorter. Select a stop to compare distances.</p>')+
 '<h4>Why five junctions disappeared</h4><p>Stops 2, 15, 18, 20 and 31 were unnecessary for all 136 building pairs. Removing them also preserved all 820 distances between retained stops.</p>'+
 comparison([['Stops',46,41],['Links',98,85],['Length','6,222.87 m','5,411.27 m']],'Before','Now')+
 '<p><a href="research.html#pruning" target="_blank" rel="noopener">Proof of minimum junction count ↗</a></p>'
 function show(a,b){
   if(!choices.includes(a))a=pairs.at(-1).a
   if(!choices.includes(b)||a===b)b=choices.filter(t=>t!==a).sort((i,j)=>M.D[a][j]-M.D[a][i])[0]
   const old=oldRoute(a,b),now=newRoute(a,b),gain=old.len-now.len
   $('streetFrom').value=a;$('streetTo').value=b
   const line=(v,c,w,dash='')=>'<polyline points="'+v.map(i=>N[i].xy.join(',')).join(' ')+'" fill="none" stroke="'+c+'" stroke-width="'+w+'" stroke-linecap="round" stroke-linejoin="round" stroke-dasharray="'+dash+'"/>'
   let svg='<svg class="drawing tripMap routeCompare" viewBox="-225 -244 450 488" role="img" aria-label="Route from stop '+(a+1)+' to '+(b+1)+'">'
   for(let e of E)svg+=line(e,'#375e73',3)
   if(!buildings&&gain>.0001)svg+=line(old.path,'#ffbd87',9,'9 9')
   svg+=line(now.path,'#8bfbe2',7)
   for(let i of M.live){
    let [x,y]=N[i].xy,hot=i===a||i===b
    svg+='<circle cx="'+x+'" cy="'+y+'" r="'+(hot?18:now.path.includes(i)?7:4)+'" fill="'+(hot?'#afffea':now.path.includes(i)?'#e0ffff':'#82a4b5')+'"/>'
    if(hot)svg+='<text x="'+x+'" y="'+(y+6)+'" fill="#102734" font-size="17" font-weight="700" text-anchor="middle">'+(i+1)+'</text>'
   }
   $('walkTest').innerHTML='<div class="bar tripDelta"><b>'+now.len.toFixed(2)+' m</b><small>'+(now.path.length-1)+(now.path.length===2?' link':' links')+'</small></div>'+svg+'</svg><div class="chain">'+now.path.map(i=>i+1).join(' → ')+'</div>'+
    (buildings?'':'<small>Original street plan · '+old.len.toFixed(2)+' m</small>')
   if(buildings){
    const list=choices.filter(v=>v!==a).map(v=>({b:v,len:M.D[a][v]})).sort((x,y)=>x.len-y.len)
    $('destinations').innerHTML=list.map(row).join('')
    for(let item of el.querySelectorAll('[data-dest]')){
     item.setAttribute('aria-pressed',+item.dataset.dest===b)
     item.onclick=()=>{show(a,+item.dataset.dest);el.scrollTop=0}
    }
   }
   selected=a;mark();highlight(now.path)
 }
 show(origin,finish)
 $('streetFrom').onchange=$('streetTo').onchange=()=>show(+$('streetFrom').value,+$('streetTo').value)
 $('reverseTrip').onclick=()=>show(+$('streetTo').value,+$('streetFrom').value)
 $('onlyBuildings').onclick=()=>streetPanel(el,+$('streetFrom').value,+$('streetTo').value,true)
 $('allStops').onclick=()=>streetPanel(el,+$('streetFrom').value,+$('streetTo').value,false)
 if(buildings)$('exportPairs').onclick=()=>{
   const lines=[['from_stop','from_building','from_use','to_stop','to_building','to_use','distance_m','shortest_route'],
    ...pairs.map(({a,b,path,len})=>[a+1,name(a),M.type(a,z),b+1,name(b),M.type(b,z),len.toFixed(6),path.map(i=>i+1).join(' > ')])]
   const csv=lines.map(row=>row.map(v=>'"'+String(v).replaceAll('"','""')+'"').join(',')).join('\r\n')
   const a=document.createElement('a');a.href=URL.createObjectURL(new Blob(['\ufeff',csv],{type:'text/csv;charset=utf-8'}))
   a.download='ProteinCity-Building-Routes.csv';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),5000)
 }
}
const reference=streets.before,recommended=M.evaluate(DATA.opt.access)
function routeDiagram(h){
 const routes=stat.paths.slice(2*DATA.homes.indexOf(h),2*DATA.homes.indexOf(h)+2)
 const color=['#acf886','#ffbb5f']
 const path=ids=>ids.map(i=>N[i].xy.join(',')).join(' ')
 let svg='<svg class="drawing tripMap" viewBox="-222 -244 444 488" role="img" aria-label="Routes from '+label(h)+' to its nearest park and mall">'
 for(let pair of E)svg+='<polyline points="'+path(pair)+'" stroke="#39596a" stroke-width="3.4"/>'
 for(let k of [1,0])svg+='<polyline points="'+path(routes[k].path)+'" stroke="'+color[k]+'" stroke-width="'+(k?10:5)+'" fill="none"/>'
 for(let i of M.live){
  const [x,y]=N[i].xy,kind=M.type(i,z),mall=kind==='Mall',park=kind==='Park',focus=h===i
  if(!park&&!mall&&!focus){svg+='<circle cx="'+x+'" cy="'+y+'" r="'+(DATA.homes.includes(i)?6:4)+'" fill="'+(DATA.homes.includes(i)?'#88bace':'#557687')+'"/>';continue}
  let c=focus?M.finishes[indexAt(i)].color:color[+mall]
  svg+='<g transform="translate('+x+' '+y+')">'+(mall?'<rect x="-15" y="-15" width="30" height="30" rx="4" fill="'+c+'"/>':'<circle r="'+(focus?21:16)+'" stroke="'+(focus?c:'#223b41')+'" stroke-width="3" fill="'+(focus?'#102334':c)+'"/>')+'<text x="0" y="6" stroke="none" text-anchor="middle" font-size="19" font-weight="bold" fill="'+(focus?'white':'#062535')+'">'+(i+1)+'</text></g>'
 }
 return svg+'</svg>'+routes.map((r,k)=>'<div class="routeLine"><b style="color:'+color[k]+'">'+(k?'Mall':'Park')+' · '+label(r.path.at(-1))+'</b> '+fmt(r.len)+' m<small>'+r.path.map(i=>i+1).join(' → ')+'</small></div>').join('')
}
function planner(tab=0,home=null,start=18,end=41,buildingMode=true){
 const initialTab=tab
 if(view==='Protein')setView('City')
 selected=-1;mark()
 const goal='<select id="goal" aria-label="Choose a city plan"><optgroup label="All 27 nonresidential stops">'+
 ['access','minimum'].map(k=>'<option value="'+k+'">'+names[k]+'</option>').join('')+'</optgroup><optgroup label="Restricted comparisons">'+
 ['balanced','mean','local'].map(k=>'<option value="'+k+'">'+names[k]+'</option>').join('')+'</optgroup>'+(mode==='custom'?'<option value="custom">Custom plan</option>':'')+'</select>'
 function choose(key){mode=key;z=DATA.opt[key];rebuild();planner(tab,home)}
 const metric=(t,ref,now,fn=v=>fmt(v)+' m')=>[t,fn(ref),fn(now)]
 const reason={
   access:'First shorten the longest walk, then the next longest. All 28 trips are within 151 m. Compare the previous streets with the new walking links below.',
   minimum:'Minimize the mean of 28 walks. This saves 1.75 m per trip relative to Fair access but adds 2.26 m to the longest walk.',
   balanced:'The restricted plan blends mean walk, longest walk and a measure of local service distribution.',
   mean:'The shortest mean walk with the original restrictions on eligible sites.',
   local:'The restricted plan that gives the greatest weight to local service distribution.',
   custom:'A manual placement on the same street network. Reset to restore Fair access.'
 }
 openReader('CITY PLAN &nbsp; / &nbsp; 14 COMPLEXES',goal,['Access','Home routes','Paths','Proof'],(n,el)=>{
  tab=n;selected=-1;mark()
  if(n===0){
   const ref=mode==='access'?reference:recommended
   el.innerHTML='<div class="planScore"><b>'+stat.distances.filter(a=>Math.max(...a)<=151).length+' / 14</b><span>homes within 151 m of<br>both a park and a mall</span></div>'+
    '<p>'+reason[mode]+'</p><button id="openWalks">Building routes · 136 pairs ↗</button>'+
    comparison([metric('Longest walk',ref.worst,stat.worst),metric('Mean walk',ref.avg,stat.avg),metric('Longest to park',ref.radii[0],stat.radii[0]),metric('Longest to mall',ref.radii[1],stat.radii[1]),metric('Closest parks',ref.sep[0],stat.sep[0]),metric('Closest malls',ref.sep[1],stat.sep[1]),metric('Local gap',ref.gap,stat.gap,pct)],mode==='access'?'Previous':'Fair access','Current')+
    '<small>Walks follow streets. Spacing is measured directly between centers. The local gap compares pooled service and housing shares.</small>'+
    '<h4>Locations by stop number</h4>'+['Parks','Malls'].map((t,k)=>'<div class="bar locs"><small>'+t+'</small><b class="'+(k?'gold':'green')+'">'+(k?z.m:z.p).map(i=>i+1).join(' &nbsp; · &nbsp; ')+'</b></div>').join('')+
    '<hr><label>Move from<select id="from">'+options([...z.p,...z.m])+'</select></label><label>Move to<select id="to"></select></label><div class="bar"><button class="primary" id="move">Move amenity</button><button id="undo">Reset plan</button></div>'
   $('openWalks').onclick=()=>side.querySelector('[data-n="2"]').click()
   function fill(){let i=+$('from').value;selected=i;mark();$('to').innerHTML=options(DATA.access.sites.filter(j=>M.type(j,z)==='Junction'))}
   $('from').onchange=fill;fill();selected=-1;mark()
   $('to').onchange=()=>{selected=+$('to').value;mark()}
   $('move').onclick=()=>{
    let i=+$('from').value,j=+$('to').value,replace=a=>a.map(h=>h===i?j:h)
    z={p:replace(z.p),m:replace(z.m)};mode='custom';rebuild();planner()
    $('from').value=j;$('from').dispatchEvent(new Event('change'));$('reader').scrollTop=$('reader').scrollHeight
   }
   $('undo').onclick=()=>choose('access')
  }else if(n===1){
   const homes=DATA.homes.slice().sort((a,b)=>Math.max(...stat.distances[DATA.homes.indexOf(b)])-Math.max(...stat.distances[DATA.homes.indexOf(a)]))
   el.innerHTML='<label>Apartment complex<select id="routeHome">'+homes.map(i=>'<option value="'+i+'">'+label(i)+' · '+esc(designAt(i).protein)+'</option>').join('')+'</select></label><div id="routeDrawing"></div>'+
    '<h4>All complexes · longest trip first</h4><table class="results homes"><thead><tr><th>Home</th><th>Park</th><th>Mall</th></tr></thead><tbody>'+homes.map(i=>'<tr data-home="'+i+'"><td><button class="homeSelect">'+swatch(i)+label(i)+'</button></td>'+stat.distances[DATA.homes.indexOf(i)].map(v=>'<td>'+fmt(v)+' m</td>').join('')+'</tr>').join('')+'</tbody></table>'
   function plot(i){
     selected=home=i;mark();$('routeHome').value=i
     $('routeDrawing').innerHTML=routeDiagram(i)
     for(let row of el.querySelectorAll('tr[data-home]'))row.classList.toggle('active',+row.dataset.home===i)
     el.scrollTop=0
   }
   plot(home===null?stat.farthest:home)
   $('routeHome').onchange=e=>plot(+e.target.value)
   for(let row of el.querySelectorAll('tr[data-home]'))row.onclick=()=>plot(+row.dataset.home)
  }else if(n===2){setView('Network');streetPanel(el,start,end,buildingMode)}else{
   el.innerHTML='<div class="kicker">Shortest paths · proof</div><h3>Which junctions are necessary?</h3><p>On the 98-link reference graph compute shortest distances. Delete stops 2, 15, 18, 20 and 31 together. Recompute all paths. Every one of the 820 remaining pairs retains its distance, including all 136 building pairs.</p><p>Deleting any other nonresidential stop from the reference graph lengthens at least one apartment trip. Further deletions cannot shorten it. With 14 homes fixed this proves the minimum is 41 active stops, if only deletions are allowed.</p><a href="research.html#pruning" target="_blank" rel="noopener">Check the 27 individual tests ↗</a><h3>How the original streets were optimized</h3>'+
   '<p>Retain 14 homes and the original 67 streets. Choose noncrossing footpaths from 52 crambin contacts and place four parks and three malls on distinct free stops. No stop can have more than six links.</p>'+
   '<div class="formula">Minimize the 28 service walks in descending order. Then minimize total distance over 1,035 stop pairs.</div>'+
   '<ol class="proof"><li>Contacts 17–23 and 21–26 cross. Omit one at a time and optimistically allow every other link. Removing any more links cannot shorten a walk.</li>'+
   '<li>Check 117,804,960 facility arrangements per relaxed graph by bounding their longest trip. Both best profiles begin at 150.47 m. Their second entries are 133.53 m and 145.63 m. The first profile wins.</li>'+
   '<li>Only parks 10, 17, 34 and 41 with malls 5, 26 and 35 attain the better profile. Six new footpaths are essential to reach it.</li>'+
   '<li>Branch on every remaining crossing or excess degree. The total distance in each provisional graph bounds its descendants from below. After 3,135 states, the winning 31 links attain the profile with a mean of 233.56 m across all pairs.</li></ol>'+
   comparison([['Dead ends','4','0'],['Cut junctions','5','0'],['Mean service walk','99.85 m','92.29 m'],['Longest service walk','167.82 m','150.47 m']],'Before','Now')+
   '<p>This certificate uses integer micrometre lengths and applies to the Fair access plan. It assumes equal demand and no construction budget.</p><a href="research.html#access" target="_blank" rel="noopener">Full proof and verification ↗</a><p>Location method · <a target="_blank" rel="noopener" href="https://doi.org/10.1016/S0377-2217(96)00154-3">Ogryczak (1997)</a></p>'
  }
 })
 $('zoomSite').hidden=true
 $('goal').value=mode;$('goal').onchange=e=>choose(e.target.value)
 if(initialTab)side.querySelector('[data-n="'+initialTab+'"]').click()
}
document.querySelectorAll('[data-v]').forEach(b=>b.onclick=()=>setView(b.dataset.v))
$('shuffle').onclick=()=>{
 if(view!=='City')setView('City')
 closePanel();drawAssignments();rebuild();setOrbit(false);reset()
 $('shuffle').classList.add('on')
 $('message').hidden=false
 clearTimeout(window.toastTimer);window.toastTimer=setTimeout(()=>{$('message').hidden=true;$('shuffle').classList.remove('on')},2100)
}
$('pick').onclick=()=>inspect(selected>=0&&designAt(selected)?selected:M.stops(z)[order.indexOf(0)]);$('plan').onclick=()=>planner(view==='Network'?2:0);$('methods').onclick=()=>$('guide').showModal()
$('plus').onclick=()=>zoom(.77);$('minus').onclick=()=>zoom(1.3)
$('reset').onclick=()=>{setOrbit(false);reset()};$('top').onclick=()=>{setOrbit(false);reset();tarPitch=1.5707;tarYaw=0;if(view==='City')tarDist*=1.22}
function zoom(f){tarDist=Math.min(3000,Math.max(54,tarDist*f))}
function setOrbit(v){tour=v;$('tour').classList.toggle('on',tour)}
$('tour').onclick=()=>setOrbit(!tour)
$('pause').onclick=()=>{
 motion=!motion;$('pause').innerHTML=motion?'<svg viewBox="0 0 24 24"><path stroke-width="4" d="M8 5v14m8-14v14"/></svg>':'▶'
 $('pause').setAttribute('aria-label',$('pause').title=motion?'Pause movement':'Resume movement')
 if(!motion)setOrbit(false)
}
const ray=new T.Raycaster(),pointer=new T.Vector2(),pointers=new Map()
function hit(x,y){
 pointer.set(2*x/innerWidth-1,1-2*y/innerHeight);ray.setFromCamera(pointer,cam)
 return ray.intersectObjects(view==='City'?objects:view==='Network'?dots.filter(v=>v.visible):protein.children.filter(c=>c.userData.site!==undefined),false)[0]?.object.userData.site
}
let drag=0,pinch=0,hoverTime=0
const separation=()=>{let [a,b]=[...pointers.values()];return Math.hypot(a.x-b.x,a.y-b.y)}
function pan(dx,dy){
 let f=tarDist*.65/innerHeight
 focus.x-=f*(Math.cos(yaw)*dx+Math.sin(yaw)*dy);focus.z+=f*(Math.sin(yaw)*dx-Math.cos(yaw)*dy)
}
cv.onpointerdown=e=>{
 cv.setPointerCapture(e.pointerId);pointers.set(e.pointerId,e);setOrbit(false);drag=0
 if(pointers.size===2){pinch=separation();drag=100}
 $('hover').style.display='none'
}
cv.onpointermove=e=>{
 let prev=pointers.get(e.pointerId)
 if(!prev){
  if(performance.now()-hoverTime<60||e.pointerType!=='mouse')return
  hoverTime=performance.now()
  let i=hit(e.x,e.y),h=$('hover')
  cv.style.cursor=i===undefined?'grab':'pointer';h.style.display=i===undefined?'none':'block'
  if(i!==undefined){h.innerHTML=swatch(i)+esc(i===M.plaza(z).site?'Meeting plaza':designAt(i)?.protein||label(i))+' · '+(M.live.includes(i)?M.type(i,z):'Residue');h.style.left=Math.max(0,Math.min(innerWidth-h.offsetWidth-8,e.x+13))+'px';h.style.top=Math.max(4,e.y-38)+'px'}
  return
 }
 pointers.set(e.pointerId,e)
 let dx=e.x-prev.x,dy=e.y-prev.y;drag+=Math.hypot(dx,dy)
 if(pointers.size===2){let s=separation();zoom(pinch/Math.max(1,s));pinch=s;pan(dx*.5,dy*.5)}
 else if(e.shiftKey||e.buttons===2)pan(dx,dy)
 else{tarYaw-=dx*.006;tarPitch=Math.max(view==='Protein'?-1.56:.085,Math.min(1.5707,tarPitch+dy*.006))}
}
cv.onpointerleave=()=>$('hover').style.display='none'
cv.onpointercancel=e=>pointers.delete(e.pointerId)
cv.onpointerup=e=>{pointers.delete(e.pointerId);if(drag<5){let i=hit(e.x,e.y);if(i===undefined)closePanel();else inspect(i)}}
cv.onwheel=e=>{e.preventDefault();zoom(Math.exp(Math.min(.4,Math.max(-.4,e.deltaY*.001))))}
cv.oncontextmenu=e=>e.preventDefault()
window.onkeydown=e=>{if($('guide').open||(['INPUT','SELECT'].includes(e.target.tagName)&&e.key!=='Escape'))return
 const moves={ArrowLeft:[36,0],ArrowRight:[-36,0],ArrowUp:[0,36],ArrowDown:[0,-36]}
 if(moves[e.key])pan(...moves[e.key]);if(e.key==='Escape')closePanel()
 if(e.key==='+'||e.key==='=')zoom(.8);if(e.key==='-')zoom(1.25)
}
rebuild();setView('City');$('boot').hidden=true
let shift=0,lift=0,then=performance.now()
const startCase=location.hash.match(/^#case-(\d+)$/)
if(startCase&&+startCase[1]>0&&+startCase[1]<=17)inspect(M.stops(z)[order.indexOf(+startCase[1]-1)])
else if(location.hash==='#plaza')plazaProof()
else if(location.hash==='#access')planner()
else if(location.hash==='#routes')planner(1)
else if(location.hash==='#streets')planner(2,null,0,34,false)
else if(location.hash==='#buildings')planner(2)
function frame(now){
 let dt=Math.min(.08,(now-then)*.001);then=now
 if(motion)clock+=dt
 if(tour)tarYaw+=dt*.095
 let blend=1-Math.exp(-dt*12)
 yaw+=(tarYaw-yaw)*blend;pitch+=(tarPitch-pitch)*blend;dist+=(tarDist-dist)*blend;cameraTarget.lerp(focus,blend)
 cam.position.setFromSphericalCoords(dist,Math.PI/2-pitch,yaw).add(cameraTarget);cam.lookAt(cameraTarget);mark()
 sea.material.uniforms.t.value=clock
 trips.forEach(({path,len,obj},i)=>{
   let l=(clock*9+i*31)%len,k=0
   while(k<path.length-2&&l>M.D[path[k]][path[k+1]]){l-=M.D[path[k]][path[k+1]];k++}
   let a=path[k],b=path[k+1],u=positions[a],v=positions[b]
   obj.position.lerpVectors(u,v,l/M.D[a][b]);obj.position.x+=(v.z-u.z)/M.D[a][b];obj.position.z-=(v.x-u.x)/M.D[a][b]
 })
 const reading=document.body.classList.contains('reading'),mobile=reading&&innerWidth<=800&&innerHeight>570
 const offset=reading&&innerWidth>800 ? side.offsetWidth*.5+12:0
 const available=mobile?side.offsetTop-108:innerHeight
 const scale=mobile?Math.max(.34,Math.min(1,available/(innerWidth*(view==='City'?.62:.85)))):1
 const rise=mobile?(innerHeight-available)*.5-108-(cam.aspect<.8?innerWidth*.095*scale:0):0
 if(shift!==offset||rise!==lift||cam.zoom!==scale||((offset||rise)&&!cam.view?.enabled)){
   shift=offset;lift=rise;cam.zoom=scale
   if(shift||lift)cam.setViewOffset(innerWidth,innerHeight,-shift,lift,innerWidth,innerHeight)
   else cam.clearViewOffset()
 }
 renderer.render(scene,cam);requestAnimationFrame(frame)
}
requestAnimationFrame(frame)
}
