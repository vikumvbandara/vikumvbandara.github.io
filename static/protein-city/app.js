'use strict'
const $=id=>document.getElementById(id)
try{launch()}catch(err){$('boot').hidden=false;$('boot').textContent='Unable to open the 3D viewer. Enable WebGL and reload. '+err.message;console.error(err)}
function launch(){
const T=THREE, V=T.Vector3,cv=$('world'),renderer=new T.WebGLRenderer({canvas:cv,alpha:true,antialias:true,powerPreference:'high-performance'})
const M=foldModel(DATA),N=DATA.nodes,E=DATA.edges,scene=new T.Scene(),cam=new T.PerspectiveCamera(37,1,.4,4000)
const city=new T.Group(),network=new T.Group(),groups={City:city,Network:network}
scene.add(city,network)
const ambient=new T.HemisphereLight(0xd6faff,0x4a7696,1.57);scene.add(ambient)
let exhibit=-1,dusk=false
let sun=new T.DirectionalLight(0xffeed8,2.8);scene.add(sun)
let rim=new T.DirectionalLight(0x85edff,.91);rim.position.set(230,120,-300);scene.add(rim)
renderer.shadowMap.enabled=true;renderer.shadowMap.type=T.PCFSoftShadowMap;renderer.shadowMap.autoUpdate=false
sun.castShadow=true;sun.shadow.mapSize.set(2048,2048)
Object.assign(sun.shadow.camera,{left:-198,right:198,bottom:-198,top:198,near:1,far:860})
sun.shadow.camera.updateProjectionMatrix();sun.shadow.bias=-.00018;sun.shadow.normalBias=.14
let view='City',selected=-1,mode='access',z=DATA.opt[mode],stat=M.evaluate(z),motion=true,tour=false,clock=0
const names={access:'Shortest paths',minimum:'Mall comparison',balanced:'Park spacing',mean:'Park comparison',local:'Mall spacing',custom:'Custom'}
const hex={Plaza:0xd99cff,Apartments:0x7df4ff,Mall:0xffb357,Park:0xadff88}
let order=[]
function drawAssignments(){
 let next
 do {
   next=DATA.atlas.map((_,i)=>i)
   for(let k=16;k>0;k--){let j=Math.floor(Math.random()*(k+1));[next[k],next[j]]=[next[j],next[k]]}
 }while(next.some((v,j)=>order[j]===v))
 order=next
}
if(location.search.includes('reference'))order=M.canonical.slice()
else drawAssignments()
const indexAt=i=>order[M.stops(z).indexOf(i)]
const designAt=i=>DATA.atlas[indexAt(i)]
const swatch=i=>{
 const f=M.finishes[indexAt(i)]
 return f?'<i class="pigment" style="--p:'+f.color+'" title="'+f.name+'"></i>':''
}
const label=i=>N[i].name+' '+(i+1)
const positions=N.map(o=>new V(o.xy[0],1,o.xy[1]))
const cameraTarget=new V(),focus=new V()
let yaw,pitch,dist,tarYaw,tarPitch,tarDist
function reset(){
 if(exhibit>=0){galleryCamera();return}
 tarYaw=view==='City'?-.6:0;tarPitch=view==='City'?.72:1.5707
 tarDist=(view==='Network'?573:492)*Math.max(1,(view==='Network'?1.12:1.21)/cam.aspect)
 focus.set(0,view==='City'?23:0,0)
 if(cam.aspect<.8)focus.y-=62
 if($('daylight').classList.contains('on'))skyCamera()
}
function resize(){if(cam.view?.enabled)cam.clearViewOffset();cam.aspect=innerWidth/innerHeight;cam.updateProjectionMatrix();renderer.setPixelRatio(Math.min(devicePixelRatio,1.75));renderer.setSize(innerWidth,innerHeight,false);reset()}
resize();yaw=tarYaw;pitch=tarPitch;dist=tarDist;cameraTarget.copy(focus);window.addEventListener('resize',resize)
const sea=new T.Mesh(new T.PlaneGeometry(5000,5000),new T.ShaderMaterial({
 uniforms:{t:{value:0},sites:{value:positions.map((p,i)=>M.live.includes(i)?p:new V(1e4,0,1e4))}},
 vertexShader:'varying vec3 p;void main(){p=(modelMatrix*vec4(position,1.)).xyz;gl_Position=projectionMatrix*viewMatrix*vec4(p,1.);}',
 fragmentShader:`uniform float t;uniform vec3 sites[22];varying vec3 p;
 float h(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*438.5453);}
 float noise(vec2 x){vec2 i=floor(x),f=fract(x);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y);}
 void main(){
 vec2 uv=p.xz;float d=length(uv);float r=200000.;
 for(int i=0;i<22;i++){vec2 b=uv-sites[i].xz;r=min(r,dot(b,b));}
 float w=noise(uv*vec2(.14,.67)+vec2(t*.13,t*.25))*.55+noise(uv*vec2(.19,.33)-t*.24)*.3+noise(uv*.038+t*.05)*.15;
 float k=exp(-max(0.,sqrt(r)-18.)*.052);
 vec3 c=mix(vec3(.018,.047,.089),vec3(.048,.16,.234),exp(-d*d/170000.));
 c+=vec3(.027,.105,.12)*noise(uv*.007)*exp(-d*d/200000.);
 c+=k*vec3(.015,.27,.26)*(.2+.94*w);
 c+=smoothstep(.62,1.,w)*vec3(.13,.34,.40)*(k+.12);
 c+=vec3(.02,.08,.1)*(w-.48);gl_FragColor=vec4(c,1.);}`
}))
sea.rotation.x=-Math.PI/2;sea.position.y=-3;city.add(sea)
const waterShade=new T.Mesh(new T.PlaneGeometry(850,850),new T.ShadowMaterial({opacity:.56,depthWrite:false}))
waterShade.rotation.x=-Math.PI/2;waterShade.position.y=-2.98;waterShade.receiveShadow=true;city.add(waterShade)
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
for(let [i,j] of E)line(network,positions[i],positions[j],1.46,0x589da8)
const dots=positions.map((p,i)=>sphere(network,p,9,hex.Apartments,i))
const pins=positions.map((p,i)=>{
 const el=document.createElement('canvas');el.width=128;el.height=64
 const c=el.getContext('2d');c.fillStyle='#061826';c.font='bold 53px Arial';c.textAlign='center';c.fillText(i+1,64,48)
 let sp=new T.Sprite(new T.SpriteMaterial({map:new T.CanvasTexture(el),depthTest:false}))
 sp.position.copy(p).add(new V(0,13,0));sp.scale.set(22,11,1);sp.renderOrder=4;network.add(sp);return sp
})
const pathOverlay=new T.Group();network.add(pathOverlay)
function highlight(path=[]){
 pathOverlay.children.forEach(c=>c.geometry.dispose());pathOverlay.clear()
 for(let i=1;i<path.length;i++)line(pathOverlay,positions[path[i-1]],positions[path[i]],3.55,0xfff1a1)
}
const palette=M.palette.map(c=>new T.Color('#'+c.replace('*','')))
const cladding=new T.MeshPhongMaterial({side:T.DoubleSide,vertexColors:true,flatShading:true,specular:0x37454e,shininess:31})
const windowMat=new T.MeshPhongMaterial({side:T.DoubleSide,vertexColors:true,flatShading:true,specular:0x8496a7,shininess:64})
// Analytic horizon and reflected sky on glazing. Keep the scientific solar rays separate.
const skyGain={value:1}
windowMat.onBeforeCompile=shader=>{
 shader.uniforms.skyGain=skyGain
 shader.fragmentShader='uniform float skyGain;\n'+shader.fragmentShader.replace('#include <opaque_fragment>',`
    vec3 eye=normalize(vViewPosition);
    vec3 ray=inverseTransformDirection(reflect(-eye,normal),viewMatrix);
    float fresnel=pow(1.0-clamp(dot(eye,normal),0.0,1.0),3.0);
    float cloud=0.5+0.5*sin((ray.x+ray.z)*5.+ray.y*18.);
    float glow=pow(max(0.,1.-abs(ray.y-.07)),6.);
    float ridge=fract(atan(ray.z,ray.x)*14.0);
    float skyline=0.5+0.5*cos(19.*ray.x)*cos(9.*ray.z);
    float h=0.08*skyline+0.057*ridge-0.14;
    float band=smoothstep(h-.006,h+.005,ray.y);
    vec3 sunset=mix(vec3(.072,.19,.35),vec3(.60,.78,.87),glow);
    vec3 env=mix(vec3(.022,.08,.144)+vec3(.041,.063,.085)*skyline,sunset*(.73+.21*cloud),band);
    outgoingLight=outgoingLight*.82+env*(.15+fresnel*.55)*skyGain;
    #include <opaque_fragment>`)
}
const glazing=new Set(M.finishes.flatMap(c=>[c.glass,c.ocean,c.pale,c.water]))
const light=new T.MeshBasicMaterial({side:T.DoubleSide,vertexColors:true})
const kind=M.palette.map((s,j)=>j===M.finishes[0].water?3:s[0]==='*'?2:glazing.has(j)?1:0)
// Moving glints follow the narrow water channels and the catch basins.
const flowClock={value:0}
const waterGlass=new T.MeshPhongMaterial({side:T.DoubleSide,vertexColors:true,specular:0xc2f6fc,shininess:52,emissive:0x066679,emissiveIntensity:.38})
waterGlass.onBeforeCompile=shader=>{
 shader.uniforms.flowClock=flowClock
 shader.vertexShader='varying vec3 wet;\n'+shader.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nwet=(modelMatrix*vec4(position,1.)).xyz;')
 shader.fragmentShader='varying vec3 wet; uniform float flowClock;\n'+shader.fragmentShader.replace('#include <opaque_fragment>',`
    float glint=.5+.5*sin(dot(wet,vec3(1.73,3.5,1.5))+flowClock*3.2+sin(wet.x*.5+wet.z*.8));
    outgoingLight+=vec3(.095,.41,.42)*(.27+.9*pow(glint,9.0))*skyGain;
    #include <opaque_fragment>`)
 shader.uniforms.skyGain=skyGain
 shader.fragmentShader='uniform float skyGain;\n'+shader.fragmentShader
}
let objects=[],trips=[]
const batched=new T.Group();city.add(batched)
const marker=new T.Mesh(new T.RingGeometry(1,1.058,72),new T.MeshBasicMaterial({color:0xffffbf,side:T.DoubleSide,depthTest:true,transparent:true,opacity:.94}));marker.renderOrder=7;scene.add(marker)
function mark(){
 marker.material.depthTest=view==='City';marker.visible=selected>=0
 if(!marker.visible)return
 marker.position.copy(positions[selected])
 marker.scale.setScalar(view==='City'?25:15);if(view==='City')marker.position.y=.61
 marker.rotation.set(-Math.PI/2,0,0)
}
function rebuild(keep=false){
 stat=M.evaluate(z)
 if(!keep){
   scenario='optimal'
   study=district(DATA,M,z,stat,order)
   dotsBuffer.setAttribute('position',new T.Float32BufferAttribute(study.points.flatMap(p=>[p.x,1.5,p.y]),3))
   dotsBuffer.setAttribute('color',new T.Float32BufferAttribute(new Float32Array(study.points.length*3),3))
   dotsBuffer.computeBoundingSphere()
   newArc()
 }
 daylight(true)
 batched.children.forEach(m=>m.geometry.dispose());batched.clear();objects=[]
 for(let part of M.build(z,stat,order,study[scenario])){
   const n=part.colors.length,ar=new Float32Array(9*n),colors=new Float32Array(9*n),sizes=[0,0,0,0]
   for(const c of part.colors)sizes[kind[c]]++
   const start=[0,sizes[0],sizes[0]+sizes[1],n-sizes[3]]
   for(let t=0;t<n;t++){
     const c=part.colors[t],k=kind[c],s=start[k]++*9,ink=palette[c]
     for(let u=0;u<9;u+=3){
       const m=t*9+u,at=s+u
       ar[at]=part.vertices[m];ar[at+1]=part.vertices[m+1];ar[at+2]=part.vertices[m+2]
       const h=ar[at+1]
       const ao=k===2?1:(h<.45?.86:.76+.24*Math.min(1,Math.max(0,h)/22))
       colors[at]=ink.r*ao;colors[at+1]=ink.g*ao;colors[at+2]=ink.b*ao
     }
   }
   const g=new T.BufferGeometry()
   g.setAttribute('position',new T.BufferAttribute(ar,3));g.setAttribute('color',new T.BufferAttribute(colors,3))
   sizes.forEach((n,k)=>{if(n)g.addGroup((start[k]-n)*3,n*3,k)})
   g.computeVertexNormals()
   const mesh=new T.Mesh(g,[cladding,windowMat,light,waterGlass]);mesh.userData.site=part.id
   mesh.receiveShadow=true;mesh.castShadow=part.id>=0;batched.add(mesh);if(part.id>=0)objects.push(mesh)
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
 $('planName').textContent=names[mode]
 $('subtitle').textContent='22 stops · 49 links'
 const entries=[['Mean service',fmt(stat.avg)+' m'],['Longest',fmt(stat.worst)+' m'],['One block',stat.paths.filter(r=>r.len===55).length+' / 28']]
 $('stats').innerHTML=entries.map(([name,val])=>'<div class="stat"><small>'+name+'</small><b>'+val+'</b></div>').join('')
 $('legend').innerHTML=['Apartments','Park','Mall','Plaza'].map((s,i)=>'<span><i class="dot" style="--c:#'+hex[s].toString(16)+'"></i>'+['14 complexes','4 parks','3 malls','Plaza'][i]+'</span>').join('')
}
function setView(v){
 view=v;for(let key in groups)groups[key].visible=key===v
 document.querySelectorAll('[data-v]').forEach(b=>b.classList.toggle('on',b.dataset.v===v))
 reset();updateStats();mark();$('hover').style.display='none'
 $('note').hidden=v==='City'
 $('note').textContent='55 m per link · Select a destination'
 renderer.shadowMap.needsUpdate=true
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
function closePanel(){leaveGallery();leaveSun();highlight();side.hidden=true;side.innerHTML='';document.body.classList.remove('reading','planning');selected=-1;mark()}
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
// Render a single copy of the selected scene mesh against a neutral background.
// This is a display turntable. Its light rig is independent of the astronomical simulation.
const stage=new T.Group()
scene.add(stage)
stage.visible=false
const stageBase=new T.Group()
stage.add(stageBase)
const galleryNotes=[
 'Sixteen folded frames rise above eight canopy lights. Alternating roof lanterns mark the two widths of opening around the courtyard.',
 'Coral ribs draw together at mid-height and fan into four folded roofs. Brass fins frame the diagonal entrances to the atrium.',
 'Follow the cobalt ribbon across eight bridges. Planted corner balconies alternate below folded glass skylights.',
 'Silver and saffron fins sweep around planted terraces. Each new level turns a little over 30° around the one below.',
 'Three tiers of brass-edged Y braces climb each wing. The roof fans open toward the three courtyards.',
 'Jade and silver ribs form stacked hexagons. Brass caps punctuate the joints, and glass lanterns trace the three courts.',
 'Flared roof wells narrow toward the center of the lane. Chamfered sunshades step around each bend in the approach.',
 'Eleven silver channels fold over the roof and descend into turquoise pools. Paired ripples mark the outlets beside four open paths.',
 'Hourglass frames surround a cascade of turquoise drops. Brass collars mark the pivots between the lower and upper leaves of each gate.',
 'Staggered citron scales shade the glass. Planted corners trace each 18° turn, and twenty skylights frame the open courtyard.',
 'Folded ivory frames lean in opposite directions above and below the brass-lined central tier. The same shapes reappear as skylights beside the roof gardens.',
 'Twisted silver ribs frame a woven screen. Thirteen spindle-shaped skylights follow the pattern of recessed silk channels.',
 'Overlapping scales cover the seven brass-edged fins. Each fin sweeps upward into a tapered roof ridge.',
 'Six curved ribs follow the branching water channels. Look for the central gutter and pairs of ripples in the six beds.',
 'The folds in each tower’s crown count its connections. Gold marks on the six skybridges count the atomic contacts behind each link.',
 'Leaf-shaped ribs and glass roof lanterns follow the five stepped wings. A planted crescent curves around the garden opening.',
 'Seven brass-rimmed openings echo the binding pocket. The roofs slope into the plaza, with two gardens above the entrance.'
]
const azimuth=[.50,.72,-.58,.61,-.74,.48,1.1,-2.63,.53,-.62,.77,-2.64,-2.45,-2.55,.70,2.36,1.28]
const altitude=[.6,.74,.59,.46,.57,.61,.64,.35,.70,.64,.61,.38,.41,.45,.63,.56,.58]
let studioMesh=null
function galleryCamera(immediate=false){
 const h=stat.floors[exhibit]*3.65||31,k=indexAt(exhibit),narrow=innerWidth<=800&&innerHeight>=innerWidth
 tarYaw=azimuth[k];tarPitch=altitude[k]
 let aperture=Math.tan(cam.fov*Math.PI/360)
 const width=narrow?innerWidth*.87:Math.min(innerWidth*.55,innerHeight*.94)
 const usable=narrow?Math.max(100,$('galleryDetails').getBoundingClientRect().top-135):innerHeight-(innerHeight<570?115:165)
 const length=(h+4.8)*Math.cos(tarPitch)+46*Math.sin(tarPitch)
 tarDist=Math.max(length/(usable/innerHeight)*.5/aperture,52/(width/innerHeight)*.5/aperture)+12
 focus.set(0,h*.43,0)
 if(immediate){yaw=tarYaw;pitch=tarPitch;dist=tarDist;cameraTarget.copy(focus)}
}
function setLamp(night){
 dusk=night
 document.body.classList.toggle('dusk',night)
 $('studioNight').setAttribute('aria-pressed',night)
 $('studioDay').setAttribute('aria-pressed',!night)
 const a=azimuth[indexAt(exhibit)]
 sun.position.set(Math.sin(a-.88)*105,night?31:119,Math.cos(a-.88)*105)
 sun.intensity=night?1.2:3.08;sun.color.setHex(night?0xffa571:0xffeee0)
 ambient.intensity=night?.92:1.94;ambient.color.setHex(night?0x8ea5ff:0xd6efff)
 rim.position.set(Math.sin(a+2.02)*120,57,Math.cos(a+2.02)*120)
 rim.color.setHex(night?0x888aff:0xb5e9ff);rim.intensity=night?1.74:1.45
 skyGain.value=night?.31:1.05
 renderer.shadowMap.needsUpdate=true
}
function shadowRange(width){
 Object.assign(sun.shadow.camera,{left:-width,right:width,bottom:-width,top:width,near:1,far:width===198?860:300})
 sun.shadow.camera.updateProjectionMatrix()
 sun.shadow.bias=width===198?-.00018:-.00012
 sun.shadow.normalBias=width===198?.14:.044
 renderer.shadowMap.needsUpdate=true
}
function leaveGallery(){
 if(exhibit<0)return
 stageBase.clear();studioMesh=null;exhibit=-1;stage.visible=false
 $('folio').hidden=true;document.body.classList.remove('showcase','dusk')
 $('gallery').classList.remove('on')
 ambient.intensity=1.57;ambient.color.setHex(0xd6faff)
 rim.position.set(230,120,-300);rim.intensity=.91;rim.color.setHex(0x85edff)
 skyGain.value=1;shadowRange(198)
 cam.fov=37;cam.updateProjectionMatrix()
 setOrbit(false);setView('City');daylight(true)
 yaw=tarYaw;pitch=tarPitch;dist=tarDist;cameraTarget.copy(focus)
}
function showGallery(k){
 k=(k+17)%17
 if(exhibit<0){
   closePanel();setOrbit(false);setView('City')
   $('gallery').classList.add('on');document.querySelector('[data-v="City"]').classList.remove('on')
   city.visible=false;stage.visible=true;$('folio').hidden=false;document.body.classList.add('showcase')
   cam.fov=27;cam.updateProjectionMatrix();shadowRange(67)
 }
 exhibit=M.stops(z)[order.indexOf(k)]
 const f=M.finishes[k],b=DATA.atlas[k],h=stat.floors[exhibit]*3.65||31
 stageBase.clear();studioMesh=objects.find(m=>m.userData.site===exhibit).clone()
 studioMesh.position.set(-N[exhibit].xy[0],0,-N[exhibit].xy[1])
 stageBase.rotation.y=study[scenario].angles[exhibit]
 stageBase.add(studioMesh)
 $('folio').style.setProperty('--pigment',f.color)
 $('serial').textContent=String(k+1).padStart(2,'0')+' / 17'
 $('caseType').textContent=b.ref+'  ·  '+M.type(exhibit,z)+'  ·  '+Number(h.toFixed(2))+' m'
 $('specimen').textContent=b.protein
 $('projectTitle').textContent=b.title
 $('designNote').textContent=galleryNotes[k]
 Array.from($('colorIndex').children).forEach((button,i)=>button.setAttribute('aria-pressed',i===k))
 galleryCamera(true);setLamp(dusk)
}
$('colorIndex').innerHTML=M.finishes.map((f,j)=>'<button aria-label="'+esc(DATA.atlas[j].protein)+'" title="'+(j+1)+' · '+esc(DATA.atlas[j].protein)+'" style="--swatch:'+f.color+'"></button>').join('')
Array.from($('colorIndex').children).forEach((b,k)=>b.onclick=()=>showGallery(k))
$('prevCase').onclick=()=>showGallery(indexAt(exhibit)-1)
$('nextCase').onclick=()=>showGallery(indexAt(exhibit)+1)
$('studioDay').onclick=()=>setLamp(false)
$('studioNight').onclick=()=>setLamp(true)
$('galleryProof').onclick=()=>{const i=exhibit;leaveGallery();inspect(i)}
$('gallery').onclick=()=>{if(exhibit<0)showGallery(selected>=0&&designAt(selected)?indexAt(selected):0)}

function zoomToStop(i){
 focus.copy(positions[i])
 if(view==='City')focus.y=stat.floors[i]?stat.floors[i]*1.85:z.m.includes(i)?15:3
 tarDist=164*Math.max(1,1.1/cam.aspect);tarPitch=.68;setOrbit(false)
 if(innerWidth<=800){side.hidden=true;document.body.classList.remove('reading','planning')}
}
const sky=new T.Group();city.add(sky)
const orb=new T.Mesh(new T.SphereGeometry(6.2,24,16),paint(0xffec99));sky.add(orb)
for(let j=0;j<3;j++){
 const glow=new T.Mesh(geoSphere,new T.MeshBasicMaterial({color:0xffbe4b,transparent:true,depthWrite:false,opacity:.22/(1+j)}))
 glow.scale.setScalar(9+j*4);orb.add(glow)
}
const arc=new T.Line(new T.BufferGeometry(),new T.LineDashedMaterial({color:0xffdf94,dashSize:3,gapSize:3,transparent:true,opacity:.8}));sky.add(arc)
const dotsBuffer=new T.BufferGeometry(),sensors=new T.Points(dotsBuffer,new T.PointsMaterial({size:2,vertexColors:true,depthWrite:false}));sky.add(sensors)
let study,scenario='optimal',hour=8.25,season=-23.44,playing=true,seeDots=false,lastMinute=-1,skyOpen=false
const direction=h=>{const [x,y,u]=M.lab.sun(h,season);return new V(x,u,y)}
function newArc(){
 arc.geometry.dispose()
 arc.geometry=new T.BufferGeometry().setFromPoints(Array.from({length:101},(_,j)=>direction(7+.1*j).multiplyScalar(151)))
 arc.computeLineDistances()
}
function leaveSun(){
 skyOpen=false;sky.visible=false;$('daylight').classList.remove('on')
 document.querySelector('[data-v="City"]').classList.toggle('on',view==='City')
}
function daylight(force=false){
 const minute=Math.round(hour*60)
 if(!force&&lastMinute===minute)return
 lastMinute=minute
 const v=direction(minute/60)
 orb.position.copy(v).multiplyScalar(151)
 sun.position.copy(v).multiplyScalar(410)
 sun.intensity=2+1.5*v.y;sun.color.setRGB(1,.65+.33*v.y,.42+.5*v.y)
 renderer.shadowMap.needsUpdate=true
 if(!skyOpen)return
 const layout=study[scenario],mask=study.trace(M.lab.sun(minute/60,season),layout.k)
 sensors.visible=seeDots
 if(seeDots){
   const col=dotsBuffer.getAttribute('color')
   mask.forEach((sh,j)=>col.setXYZ(j,...(sh?[.15,1,.85]:[1,.50,.02])))
   col.needsUpdate=true
 }
 const h=$('sunHour')
 if(!h)return
 h.value=minute
 $('hourText').textContent=String(Math.floor(minute/60)).padStart(2,'0')+':'+String(minute%60).padStart(2,'0')
 $('elevation').textContent=(Math.asin(v.y)*180/Math.PI).toFixed(1)+'° elevation'
 const t=(minute-420)/600
 $('skyDot').setAttribute('cx',16+300*t);$('skyDot').setAttribute('cy',66-204*t*(1-t))
 $('skyRay').setAttribute('x1',16+300*t);$('skyRay').setAttribute('y1',66-204*t*(1-t))
 let counts=[0,0,0],totals=[0,0,0]
 study.points.forEach((p,j)=>{totals[p.type]++;if(mask[j])counts[p.type]++})
 $('liveScore').textContent=pct(mask.filter(Boolean).length/mask.length)
 counts.forEach((c,j)=>{$('zone'+j).textContent=c+' / '+totals[j];$('fill'+j).style.width=100*c/totals[j]+'%'})
}
function skyCamera(){
 tarDist=566*Math.max(1,1.14/cam.aspect);tarPitch=.76;focus.y=43
 if(cam.aspect<.8){tarDist*=1.06;focus.y-=67}
}
function openSky(auto=true){
 closePanel();setView('City');setOrbit(false);sky.visible=skyOpen=true;playing=auto
 $('daylight').classList.add('on');document.querySelector('[data-v="City"]').classList.remove('on')
 skyCamera()
 const designOptions='<select id="shadePlan" aria-label="District shade design"><option value="optimal">Optimized district · 5 canopies</option><option value="single">Individual buildings · 5 fixed canopies</option><option value="bare">Individual buildings · no canopies</option></select>'
 const score=s=>pct(study[s].total/study.size)
 openReader('SUN & SHADE &nbsp; / &nbsp; FREMANTLE',designOptions,['Live sun','Compare','Proof'],(tab,el)=>{
   if(tab===0){
     el.innerHTML='<div class="bar"><div><b id="hourText"></b> <small id="elevation"></small></div><button id="runSun"></button></div>'+
     '<svg viewBox="0 0 332 78" class="skyChart" aria-label="Solar time from 07 to 17"><path d="M16 66 Q166 -36 316 66" stroke="#ebc57a" stroke-dasharray="3 4" fill="none"/><path d="M16 66H316" stroke="#406070"/><line id="skyRay" x2="166" y2="66" stroke="#ffcf7055"/><circle id="skyDot" r="7" fill="#ffdb81"/><g fill="#bad0de" font-size="10" text-anchor="middle"><text x="16" y="77">07</text><text x="166" y="77">Noon</text><text x="316" y="77">17</text></g></svg>'+
     '<input type="range" id="sunHour" aria-label="Local solar time" min="420" max="1020" step="1">'+
     '<select id="season" aria-label="Solar season"><option value="-23.44">December solstice · Summer</option><option value="0">Equinox · March / September</option><option value="23.44">June solstice · Winter</option></select>'+
     '<div class="bar nowShade"><span>In shade now</span><b id="liveScore"></b></div>'+
     ['Promenades','Streets','Parks & plaza'].map((t,j)=>'<div class="zone"><span>'+t+'</span><div><i id="fill'+j+'"></i></div><b id="zone'+j+'"></b></div>').join('')+
     '<label class="samples"><input id="samples" type="checkbox"> Show samples &nbsp; <span style="color:#89fbe2">● shade</span> &nbsp; <span style="color:#ffce73">● sun</span></label>'+
     '<h4>Summer design score &nbsp; · &nbsp; '+score(scenario)+'</h4><small>471 locations at nine solar hours. Change the season to test the same design. Select Compare for the hourly results.</small>'
     const playLabel=()=>$('runSun').textContent=playing?'Ⅱ  Pause':'▷  Play'
     playLabel();$('runSun').onclick=()=>{playing=!playing;playLabel()}
     $('season').value=season;$('season').onchange=e=>{season=+e.target.value;newArc();daylight(true)}
     $('samples').checked=seeDots;$('samples').onchange=e=>{seeDots=e.target.checked;daylight(true)}
     $('sunHour').oninput=e=>{playing=false;playLabel();hour=+e.target.value/60;daylight(true)}
     daylight(true)
   }else if(tab===1){
     const {optimal:o,single:s,bare:b,size}=study
     el.innerHTML='<h3>Summer shade across the city</h3>'+
     comparison([['No canopies',b.total,score('bare')],['Individual + fixed',s.total,score('single')],['Joint optimum',o.total,score('optimal')]],'Shaded','Share','Design')+
     '<p>The joint design gains <strong>'+ (o.total-s.total) +' shaded samples</strong> with the same roof area. Each of the '+size.toLocaleString('en-US')+' location and hour pairs counts once.</p>'+
     '<h4>December solstice · shaded out of 471</h4>'+comparison(M.lab.hours.map((h,j)=>[h+':00',s.series[j],o.series[j]]),'Individual','Joint','Solar hour')+
     '<h4>Orientation from the east axis</h4>'+comparison(M.ids.map(i=>[(i+1)+' · '+esc(designAt(i)?.protein||M.type(i,z)),s.k[i]*15+'°',o.k[i]*15+'°']),'Individual','Joint','Stop')+
     '<button id="referenceSun">Load published assignment</button>'
     $('referenceSun').onclick=()=>{order=M.canonical.slice();z=DATA.opt.access;mode='access';rebuild();openSky(false);side.querySelector("[data-n='1']").click()}
   }else{
     el.innerHTML='<h3>Where should the shadows fall?</h3><p>Keep the current streets, heights and building assignment. Choose 24 possible rotations for each of 17 buildings and 12 for each of five rectangular roofs. Each step turns the design 15° clockwise on the north-up map.</p>'+
     '<div class="formula">Maximize Σᵣ 𝟙{at least one object shades r}</div>'+
     '<ol class="proof"><li>Send a ray toward the sun from each sample 1.5 m above the common datum. Compute the set of rotations blocking it for every object. The union counts shared shade once.</li>'+
     '<li>Classify rays as certain, impossible, covered by one possible site or shared. An upper bound adds all certain and shared rays to each site’s largest single-site contribution.</li>'+
     '<li>Drop a rotation when switching to another gains at least as many single-site hits as the number of shared hits it could lose. Branch on remaining alternatives until no bound can beat the incumbent.</li></ol>'+
     '<div class="formula">'+study.proof.states+' search states · '+study.proof.best+' / '+study.size+' shaded · '+score('optimal')+'</div>'+
     '<p>Summer hours 08–16 carry equal weight. The other seasons test this fixed design. The calculation uses ideal blocks and roofs. Trees, posts, trim and indirect light affect the illustration or real conditions. Shade is a direct exposure measure.</p><a href="research.html#solar" target="_blank" rel="noopener">Model, assumptions and checks ↗</a>'
   }
 })
 $('zoomSite').hidden=true
 $('shadePlan').value=scenario;$('shadePlan').onchange=e=>{scenario=e.target.value;rebuild(true);if($('sunHour'))side.querySelector('[data-n="0"]').click()}
}
$('daylight').onclick=()=>openSky()
$('openCityProof').onclick=()=>openSky()
function plazaProof(){planner(3)}
function compareFrom(i){
 const pool=designAt(i)?M.stops(z):M.live
 const destination=pool.filter(j=>i!==j).sort((a,b)=>M.D[i][b]-M.D[i][a])[0]
 planner(2,null,i,destination,!!designAt(i))
}
function inspect(i){
 leaveSun()
 if(i===M.plaza(z).site){plazaProof();return}
 const design=designAt(i),caseNo=indexAt(i)+1
 const list=[...M.stops(z)].sort((a,b)=>indexAt(a)-indexAt(b))
 const chooser='<select id="site" aria-label="Choose a building or stop"><optgroup label="Atlas buildings">'+list.map(j=>'<option value="'+j+'">'+String(indexAt(j)+1).padStart(2,'0')+' · '+esc(designAt(j).protein)+'</option>').join('')+'</optgroup><optgroup label="Parks and plaza">'+options(M.live.filter(j=>!designAt(j)))+'</optgroup></select>'
 selected=i;mark()
 const a=N[i],t=M.type(i,z),home=t==='Apartments'
 const row=(k,v)=>'<div class="bar"><small>'+k+'</small><strong>'+v+'</strong></div>'
 const info=(design?row('Facade',swatch(i)+M.finishes[indexAt(i)].name):'')+row('Street stop',label(i)+' · '+t)+row('Street links',E.filter(e=>e.includes(i)).length)+
 (home?row('Height budget',stat.floors[i]+' levels')+row('Nearest park',fmt(Math.min(...z.p.map(j=>M.D[i][j])))+' m')+row('Nearest mall',fmt(Math.min(...z.m.map(j=>M.D[i][j])))+' m'):'')+
 row('District rotation',study[scenario].bare&&!design?'No canopy':study[scenario].k[i]*15+'°')
 if(design){
   const src=design.study.sources
   const links='<div class="sources"><a target="_blank" rel="noopener" href="https://vikumvbandara.github.io/research/urban-design-atlas/#case-'+caseNo+'">Atlas case '+caseNo+' ↗</a><a target="_blank" rel="noopener" href="https://www.rcsb.org/3d-view/'+design.ref+'">'+([10,11,12,13].includes(caseNo)?'Molecular proxy':'Structure')+' · '+design.ref+' ↗</a></div>'
   openReader(swatch(i)+'CASE '+String(caseNo).padStart(2,'0')+' / 17 &nbsp; · &nbsp; '+pdbLink(src),chooser,['Proof','Sun & shade','Site','Sources'],(n,el)=>{
    if(n===0){
     el.innerHTML='<div class="kicker">'+esc(design.title)+'</div><div class="citeButtons">'+external(src.concept.url,'Concept article ↗','',src.concept.title)+external(src.method.url,'Math article ↗','',src.method.title)+'</div>'+theorem(design.study)+links+'<p><a href="proofs.html#case-'+caseNo+'" target="_blank" rel="noopener">Printable proofs and assumptions ↗</a></p>'
     el.querySelector('.results').insertAdjacentHTML('afterend',diagrams(M.lab,design))
     }else if(n===1){
     showSolar(el,M.lab,M.lab.solve(design,i,home?stat.floors[i]*3.65:31))
     el.insertAdjacentHTML('afterbegin','<button id="districtSun">City simulation · current turn '+study[scenario].k[i]*15+'° ↗</button>')
     $('districtSun').onclick=()=>openSky()
    }
    else if(n===3)el.innerHTML=showSources(design,caseNo)
    else{
     el.innerHTML='<h2>'+esc(design.title)+'</h2><p>'+esc(design.study.mapping)+' '+paperShort(src.concept)+'</p>'+info+links+'<hr>'+(home?'<button id="homeRoute">Park and mall routes</button> ':'')+'<button id="walkHere">Building routes</button> <button id="backbone">City shade</button>'
     if(home)$('homeRoute').onclick=()=>planner(1,i)
     $('walkHere').onclick=()=>compareFrom(i)
     $('backbone').onclick=()=>openSky()
    }
   })
 }else{
   showPanel(label(i),chooser+info+'<button id="walkHere" class="primary">Compare routes from here</button><div class="row"><button class="primary" id="zoomSite">Focus site</button><button id="meetingLink">Plaza proof</button></div>')
   $('walkHere').onclick=()=>compareFrom(i)
   $('meetingLink').onclick=plazaProof
 }
 $('site').value=i;$('site').onchange=e=>inspect(+e.target.value)
 if(design)$('zoomSite').textContent='Gallery'
 $('zoomSite').onclick=()=>design?showGallery(indexAt(i)):zoomToStop(i)
}
function newRoute(i,j){
 let len=M.D[i][j],path=[i]
 while(i!==j){i=M.next[i][j];path.push(i)}
 return {len,path}
}
function streetPanel(el,origin,finish,buildings=true){
 const stops=M.stops(z).slice().sort((a,b)=>a-b)
 const pairs=stops.flatMap((i,k)=>stops.slice(k+1).map(j=>({a:i,b:j,...newRoute(i,j)}))).sort((a,b)=>a.len-b.len)
 const mean=pairs.reduce((s,r)=>s+r.len,0)/pairs.length
 const choices=buildings?stops:M.live
 const name=i=>designAt(i)?.protein||(i===M.plaza(z).site?'Plaza':M.type(i,z))
 const stopOptions=choices.map(i=>'<option value="'+i+'">'+(i+1)+' · '+esc(name(i))+'</option>').join('')
 const row=(r,c)=>'<button class="dest" data-dest="'+r.b+'"><span>'+swatch(r.b)+(r.b+1)+' · '+esc(name(r.b))+'</span><b>'+r.len.toFixed(2)+' m</b></button>'
 el.innerHTML='<div class="pathSwitch"><button id="onlyBuildings" aria-pressed="'+buildings+'">17 buildings</button><button id="allStops" aria-pressed="'+!buildings+'">All 22 stops</button></div>'+
 '<div class="streetInputs"><label>From<select id="streetFrom">'+stopOptions+'</select></label><button id="reverseTrip" aria-label="Reverse route">⇄</button><label>To<select id="streetTo">'+stopOptions+'</select></label></div>'+
 '<div id="walkTest" aria-live="polite"></div>'+
 (buildings?'<div class="pairStats"><span>136 pairs</span><span>Mean '+mean.toFixed(2)+' m</span></div><button id="exportPairs">Download all building routes ↓</button><h4>Destinations by distance</h4><div id="destinations"></div>':'<p>All 231 destination pairs are connected. The longest route is five blocks.</p>')+
 '<h4>Zero transit-only junctions</h4><p>Each stop serves a building, park or plaza. Every street is the unique shortest path between its two ends.</p><a href="research.html#pruning" target="_blank" rel="noopener">Street proof ↗</a>'
 function show(a,b){
   if(!choices.includes(a))a=pairs.at(-1).a
   if(!choices.includes(b)||a===b)b=choices.filter(t=>t!==a).sort((i,j)=>M.D[a][j]-M.D[a][i])[0]
   const now=newRoute(a,b)
   $('streetFrom').value=a;$('streetTo').value=b
   const line=(v,c,w,dash='')=>'<polyline points="'+v.map(i=>N[i].xy.join(',')).join(' ')+'" fill="none" stroke="'+c+'" stroke-width="'+w+'" stroke-linecap="round" stroke-linejoin="round" stroke-dasharray="'+dash+'"/>'
   let svg='<svg class="drawing tripMap routeCompare" viewBox="-178 -157 356 314" role="img" aria-label="Route from stop '+(a+1)+' to '+(b+1)+'">'
   for(let e of E)svg+=line(e,'#375e73',3)
   svg+=line(now.path,'#8bfbe2',7)
   for(let i of M.live){
    let [x,y]=N[i].xy,hot=i===a||i===b
    svg+='<circle cx="'+x+'" cy="'+y+'" r="'+(hot?18:now.path.includes(i)?7:4)+'" fill="'+(hot?'#afffea':now.path.includes(i)?'#e0ffff':'#82a4b5')+'"/>'
    if(hot)svg+='<text x="'+x+'" y="'+(y+6)+'" fill="#102734" font-size="17" font-weight="700" text-anchor="middle">'+(i+1)+'</text>'
   }
   $('walkTest').innerHTML='<div class="bar tripDelta"><b>'+now.len.toFixed(2)+' m</b><small>'+(now.path.length-1)+(now.path.length===2?' link':' links')+'</small></div>'+svg+'</svg><div class="chain">'+now.path.map(i=>i+1).join(' → ')+'</div>'+
    '<small>Direct separation · '+positions[a].distanceTo(positions[b]).toFixed(2)+' m</small>'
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
const recommended=M.evaluate(DATA.opt.access)
function routeDiagram(h){
 const routes=stat.paths.slice(2*DATA.homes.indexOf(h),2*DATA.homes.indexOf(h)+2)
 const color=['#acf886','#ffbb5f']
 const path=ids=>ids.map(i=>N[i].xy.join(',')).join(' ')
 let svg='<svg class="drawing tripMap" viewBox="-178 -157 356 314" role="img" aria-label="Routes from '+label(h)+' to its nearest park and mall">'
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
function planner(tab=0,home=null,start=-1,end=-1,buildingMode=true){
 const initialTab=tab
 leaveSun()
 selected=-1;mark()
 const goal='<select id="goal" aria-label="Choose a city plan"><optgroup label="Planning scenarios">'+
 Object.keys(DATA.opt).map(k=>'<option value="'+k+'">'+names[k]+'</option>').join('')+'</optgroup>'+(mode==='custom'?'<option value="custom">Custom plan</option>':'')+'</select>'
 function choose(key){mode=key;z=DATA.opt[key];rebuild();planner(tab,home)}
 const metric=(t,ref,now,fn=v=>fmt(v)+' m')=>[t,fn(ref),fn(now)]
 const reason=mode==='access'?'The shortest-path plan minimizes the district diameter, then the longest service walks and total travel. Each link is 55 m.':'This comparison changes the uses of seven service stops on the same street grid. Reset to return to the certified design.'
 openReader('CITY PLAN &nbsp; / &nbsp; 14 COMPLEXES',goal,['Access','Home routes','Paths','Proof'],(n,el)=>{
  tab=n;selected=-1;mark()
  if(n===0){
   const ref=recommended
   el.innerHTML='<div class="planScore"><b>'+stat.paths.filter(p=>p.len===55).length+' / 28</b><span>park and mall walks<br>within one block</span></div>'+
    '<p>'+reason+'</p><button id="openWalks">Building routes · 136 pairs ↗</button>'+
    comparison([metric('Longest walk',ref.worst,stat.worst),metric('Mean walk',ref.avg,stat.avg),metric('Longest to park',ref.radii[0],stat.radii[0]),metric('Longest to mall',ref.radii[1],stat.radii[1]),metric('Closest parks',ref.sep[0],stat.sep[0]),metric('Closest malls',ref.sep[1],stat.sep[1])],'Optimum','Current')+
    '<small>Walks follow streets. Spacing uses direct distances.</small>'+
    '<h4>Swap a park and a mall</h4><label>Park<select id="from">'+options(z.p)+'</select></label><label>Mall<select id="to">'+options(z.m)+'</select></label><div class="bar"><button class="primary" id="move">Swap sites</button><button id="undo">Reset plan</button></div>'
   $('openWalks').onclick=()=>side.querySelector('[data-n="2"]').click()
   $('from').onchange=$('to').onchange=e=>{selected=+e.target.value;mark()}
   $('move').onclick=()=>{
     let i=+$('from').value,j=+$('to').value
     z={p:z.p.map(a=>a===i?j:a),m:z.m.map(a=>a===j?i:a),site:z.site};mode='custom';rebuild();planner()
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
   el.innerHTML='<div class="kicker">Shortest paths · reference plan</div><h3>How compact can 22 destinations be?</h3>'+
   '<p>On a triangular grid, each 55 m link changes each of i, j and i + j by at most one. Four steps across would fit at most 19 stops. The selected plan achieves five steps, or 275 m.</p>'+
   '<div class="formula">First minimize diameter. Then minimize the 28 park and mall distances sorted from longest to shortest. Break ties by total travel.</div>'+
   '<ol class="proof"><li>Normalize both coordinate minima to zero. Enumerate all feasible bands in the six-by-six box. No set of three malls and four parks has more than 13 free sites touching both types.</li>'+
   '<li>For 27 direct walks, 13 homes must touch both services. Enumerate every remaining home and plaza. Of 2,076 layouts, 1,176 have diameter five. In 1,104 the last walk needs just two links.</li>'+
   '<li>Removing any one stop keeps 1,020 layouts connected. The best sum among these is 582 links over 231 pairs, including 346 links for 136 building pairs after tie-breaking.</li></ol>'+
   '<h4>Meeting plaza · stop 22</h4><p>Every home is within three links of the plaza. The grid has no transit-only nodes. Each link is indispensable for the shortest path between its endpoints.</p>'+
   '<a href="research.html#access" target="_blank" rel="noopener">Full proof, scope and verification ↗</a><p><button id="toSun">Explore city shade ↗</button></p>'
   $('toSun').onclick=()=>openSky()
  }
 })
 $('zoomSite').hidden=true
 $('goal').value=mode;$('goal').onchange=e=>choose(e.target.value)
 if(initialTab)side.querySelector('[data-n="'+initialTab+'"]').click()
}
document.querySelectorAll('[data-v]').forEach(b=>b.onclick=()=>{closePanel();setView(b.dataset.v)})
$('shuffle').onclick=()=>{
 if(view!=='City')setView('City')
 const last=exhibit>=0?indexAt(exhibit):-1,reopen=skyOpen;closePanel();drawAssignments();rebuild();setOrbit(false);reset();if(reopen)openSky(playing);if(last>=0)showGallery(last)
 $('shuffle').classList.add('on')
 $('message').hidden=false
 clearTimeout(window.toastTimer);window.toastTimer=setTimeout(()=>{$('message').hidden=true;$('shuffle').classList.remove('on')},2100)
}
$('pick').onclick=()=>inspect(selected>=0&&designAt(selected)?selected:M.stops(z)[order.indexOf(0)]);$('plan').onclick=()=>planner(view==='Network'?2:0);$('methods').onclick=()=>$('guide').showModal()
$('plus').onclick=()=>zoom(.77);$('minus').onclick=()=>zoom(1.3)
$('reset').onclick=()=>{setOrbit(false);reset()};$('top').onclick=()=>{setOrbit(false);reset();tarPitch=1.5707;tarYaw=0;if(view==='City'&&exhibit<0)tarDist*=1.22}
function zoom(f){tarDist=Math.min(3000,Math.max(exhibit>=0?28:54,tarDist*f))}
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
 if(exhibit>=0)return undefined
 return ray.intersectObjects(view==='City'?objects:dots,false)[0]?.object.userData.site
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
  if(i!==undefined){h.innerHTML=swatch(i)+esc(i===M.plaza(z).site?'Meeting plaza':designAt(i)?.protein||label(i))+' · '+M.type(i,z);h.style.left=Math.max(0,Math.min(innerWidth-h.offsetWidth-8,e.x+13))+'px';h.style.top=Math.max(4,e.y-38)+'px'}
  return
 }
 pointers.set(e.pointerId,e)
 let dx=e.x-prev.x,dy=e.y-prev.y;drag+=Math.hypot(dx,dy)
 if(pointers.size===2){let s=separation();zoom(pinch/Math.max(1,s));pinch=s;pan(dx*.5,dy*.5)}
 else if(e.shiftKey||e.buttons===2)pan(dx,dy)
 else{tarYaw-=dx*.006;tarPitch=Math.max(.085,Math.min(1.5707,tarPitch+dy*.006))}
}
cv.onpointerleave=()=>$('hover').style.display='none'
cv.onpointercancel=e=>pointers.delete(e.pointerId)
cv.onpointerup=e=>{pointers.delete(e.pointerId);if(exhibit<0&&drag<5){let i=hit(e.x,e.y);if(i===undefined){if(!skyOpen)closePanel()}else inspect(i)}}
cv.onwheel=e=>{e.preventDefault();zoom(Math.exp(Math.min(.4,Math.max(-.4,e.deltaY*.001))))}
cv.oncontextmenu=e=>e.preventDefault()
window.onkeydown=e=>{if($('guide').open||(['INPUT','SELECT'].includes(e.target.tagName)&&e.key!=='Escape'))return
 if(exhibit>=0&&['ArrowLeft','ArrowRight'].includes(e.key)){
   e.preventDefault();showGallery(indexAt(exhibit)+(e.key==='ArrowLeft'?-1:1));return
 }
 const moves={ArrowLeft:[36,0],ArrowRight:[-36,0],ArrowUp:[0,36],ArrowDown:[0,-36]}
 if(moves[e.key])pan(...moves[e.key]);if(e.key==='Escape')closePanel()
 if(e.key==='+'||e.key==='=')zoom(.8);if(e.key==='-')zoom(1.25)
}
leaveSun();rebuild();setView('City');$('boot').hidden=true
let shift=0,lift=0,then=performance.now()
const startCase=location.hash.match(/^#case-(\d+)$/)
const galleryCase=location.hash.match(/^#gallery(?:-(\d+))?$/)
if(galleryCase)showGallery(Math.max(1,Math.min(17,+galleryCase[1]||1))-1)
else if(startCase&&+startCase[1]>0&&+startCase[1]<=17)inspect(M.stops(z)[order.indexOf(+startCase[1]-1)])
else if(location.hash==='#sun')openSky()
else if(location.hash==='#plaza')plazaProof()
else if(location.hash==='#access')planner()
else if(location.hash==='#routes')planner(1)
else if(location.hash==='#streets')planner(2,null,0,21,false)
else if(location.hash==='#buildings')planner(2)
function frame(now){
 let prevTime=then,dt=Math.min(.08,(now-then)*.001);then=now
 if(skyOpen&&playing){hour+=Math.min(.8,Math.max(0,(now-prevTime)*.001))*.26;if(hour>17)hour=7;daylight()}
 if(motion)clock+=dt
 if(tour)tarYaw+=dt*(exhibit>=0?.25:.095)
 let blend=1-Math.exp(-dt*12)
 yaw+=(tarYaw-yaw)*blend;pitch+=(tarPitch-pitch)*blend;dist+=(tarDist-dist)*blend;cameraTarget.lerp(focus,blend)
 cam.position.setFromSphericalCoords(dist,Math.PI/2-pitch,yaw).add(cameraTarget);cam.lookAt(cameraTarget);mark()
 sea.material.uniforms.t.value=clock;flowClock.value=clock
 const near=dist>300?5:dist>80?1.6:.36
 if(near!==cam.near){cam.near=near;cam.updateProjectionMatrix()}
 trips.forEach(({path,len,obj},i)=>{
   let l=(clock*9+i*31)%len,k=0
   while(k<path.length-2&&l>M.D[path[k]][path[k+1]]){l-=M.D[path[k]][path[k+1]];k++}
   let a=path[k],b=path[k+1],u=positions[a],v=positions[b]
   obj.position.lerpVectors(u,v,l/M.D[a][b]);obj.position.x+=(v.z-u.z)/M.D[a][b];obj.position.z-=(v.x-u.x)/M.D[a][b]
 })
 const reading=document.body.classList.contains('reading'),mobile=reading&&innerWidth<=800&&innerHeight>570
 const narrow=exhibit>=0&&innerWidth<=800&&innerHeight>=innerWidth
 const offset=exhibit>=0?(narrow?0:innerWidth*.16):reading&&innerWidth>800 ? side.offsetWidth*.5+12:0
 const available=mobile?side.offsetTop-108:innerHeight
 const scale=mobile?Math.max(.34,Math.min(1,available/(innerWidth*(view==='City'?.62:.85)))):1
 const rise=exhibit>=0?(narrow?(innerHeight-$('galleryDetails').getBoundingClientRect().top-120)/2:(innerHeight<580?-28:-5)):mobile?(innerHeight-available)*.5-108-(cam.aspect<.8?innerWidth*.095*scale:0):0
 if(shift!==offset||rise!==lift||cam.zoom!==scale||((offset||rise)&&!cam.view?.enabled)){
   shift=offset;lift=rise;cam.zoom=scale
   if(shift||lift)cam.setViewOffset(innerWidth,innerHeight,-shift,lift,innerWidth,innerHeight)
   else cam.clearViewOffset()
 }
 renderer.render(scene,cam);requestAnimationFrame(frame)
}
requestAnimationFrame(frame)
}
