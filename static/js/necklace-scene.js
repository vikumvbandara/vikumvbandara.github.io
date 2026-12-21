// The UE5 project's Tests/ExportWeb.cpp exports one complete orbit to moves.json.
// Three.js draws those same positions locally. No video service is required.
const figure = document.querySelector('#nl-scene');
const stage = figure.querySelector('.nl-stage');
const controls = figure.querySelector('.nl-controls');
function fallback() {
  controls.hidden = true;
  const message = document.createElement('p');
  message.textContent = 'The 3D model is unavailable in this browser. ';
  const link = document.createElement('a');
  link.href = '#experiment';
  link.textContent = 'Follow card 1 in the 2D lab.';
  message.append(link);
  stage.replaceChildren(message);
  figure.querySelector('figcaption').hidden = true;
}
async function openScene() {
  stage.querySelector('p').textContent = 'Loading the 3D model…';
  const [frames] = await Promise.all([
    fetch('moves.json').then(r=>r.json()),
    new Promise((resolve,reject)=>{
      const js = document.createElement('script');
      js.src='/protein-city/three.min.js'; js.onload=resolve; js.onerror=reject;
      document.head.append(js);
    })
  ]);
  const T=window.THREE, renderer=new T.WebGLRenderer({antialias:true,alpha:false});
  renderer.setPixelRatio(Math.min(devicePixelRatio,2));
  const scene=new T.Scene(), camera=new T.OrthographicCamera(-280,280,145,-145,1,2200);
  scene.background=new T.Color(0x092633);
  const mat=(color,shine=0.08)=>new T.MeshStandardMaterial({color,metalness:shine,roughness:0.42});
  const flat=color=>new T.MeshBasicMaterial({color});
  function add(geo,material,x,y,z) {
    const mesh=new T.Mesh(geo,material);
    mesh.position.set(x,y,z); scene.add(mesh); return mesh;
  }
  const gold=mat(0xe3b469,.47), base=mat(0x153944), teal=flat(0x65d6cd), active=flat(0xffbc58);
  scene.add(new T.HemisphereLight(0xf2ffff,0x78859a,1.6));
  const key=new T.DirectionalLight(0xfff2de,2.2);
  key.position.set(-250,440,-280);scene.add(key);
  add(new T.BoxGeometry(800,6,600),mat(0x102d36),0,-4,0);
  add(new T.BoxGeometry(242,4,242),gold,-135,0,0);
  add(new T.BoxGeometry(240,5,240),base,-135,0,0);
  add(new T.CylinderGeometry(126,128,5,100),gold,135,0,0);
  add(new T.CylinderGeometry(124,125,6,100),mat(0x0c2632),135,1,0);
  function mark(i,r=104) {
    const a=i*Math.PI/5;
    return [135+Math.sin(a)*r,-Math.cos(a)*r];
  }
  function line(start,end,height,r,material) {
    const [x,z]=mark(start), [u,v]=mark(end);
    const bar=add(new T.CylinderGeometry(r,r,Math.hypot(u-x,v-z),12),material,(x+u)/2,height,(z+v)/2);
    bar.quaternion.setFromUnitVectors(new T.Vector3(0,1,0),new T.Vector3(u-x,0,v-z).normalize());
    return bar;
  }
  function numeral(str,size,dark=false) {
    const c=document.createElement('canvas'); c.width=c.height=128;
    const ctx=c.getContext('2d');
    ctx.font='bold 90px sans-serif';ctx.fillStyle=dark?'#362103':'#fafcfc';
    ctx.textAlign='center';ctx.textBaseline='middle';ctx.fillText(str,64,68);
    const map=new T.CanvasTexture(c);
    const label=add(new T.PlaneGeometry(size,size),new T.MeshBasicMaterial({map,transparent:true,depthWrite:false}),0,0,0);
    label.rotation.x=-Math.PI/2; return label;
  }
  for(let i=0;i<10;i++) {
    const [x,z]=mark(i),[lx,lz]=mark(i,115);
    line(i,i+4,7,1,teal);
    add(new T.SphereGeometry(3.5,16,12),gold,x,9,z);
    numeral(i,16).position.set(lx,7,lz);
  }
  const profile=new T.Shape();
  profile.moveTo(-13,-16);
  profile.lineTo(13,-16);profile.quadraticCurveTo(16,-16,16,-13);profile.lineTo(16,13);
  profile.quadraticCurveTo(16,16,13,16);profile.lineTo(-13,16);profile.quadraticCurveTo(-16,16,-16,13);
  profile.lineTo(-16,-13);profile.quadraticCurveTo(-16,-16,-13,-16);
  const tile=new T.ExtrudeGeometry(profile,{depth:6,bevelThickness:1,bevelSize:1,bevelSegments:3});
  tile.rotateX(-Math.PI/2);
  const tiles=frames[0].tiles.map(([x,y,d],i)=>{
    const color=i===0?0xff9c27:d===4?0x077c77:d===5?0x665093:0xece1cb;
    return [add(tile,mat(color),y,4,-x),numeral(i+1,25,!d||i===0)];
  });
  let t=0,bar;
  const angle=controls.querySelector('input'), caption=controls.querySelector('output');
  function render() {
    const a=angle.valueAsNumber*Math.PI/180;
    camera.position.set(0,850*Math.cos(a),850*Math.sin(a)+.01);
    camera.lookAt(0,0,0);
    renderer.render(scene,camera);
  }
  function display() {
    const {uv,tiles:positions}=frames[t];
    positions.forEach(([x,y],i)=>{
      tiles[i][0].position.set(y,4,-x);
      tiles[i][1].position.set(y,11.5,-x);
    });
    if(bar){scene.remove(bar);bar.geometry.dispose()}
    bar=line(uv[0],uv[1],11,2.5,active);
    const text='Move '+t+' of 60 · Card 1 joins '+Math.min(...uv)+' and '+Math.max(...uv);
    caption.textContent=text;
    renderer.domElement.setAttribute('aria-label',text);
    render();
  }
  function size() {
    const width=stage.clientWidth;
    renderer.setSize(width,Math.round(width*290/560),false);
    render();
  }
  renderer.domElement.setAttribute('role','img');
  renderer.domElement.addEventListener('webglcontextlost',fallback);
  stage.replaceChildren(renderer.domElement);
  controls.hidden=false;
  size();display();new ResizeObserver(size).observe(stage);
  controls.querySelectorAll('button').forEach(btn=>btn.onclick=()=>{
    const step=Number(btn.dataset.move);
    t=step?(t+step+60)%60:0;display();
  });
  angle.oninput=render;
}
const nearby=new IntersectionObserver(entries=>{
  if(entries.some(e=>e.isIntersecting)){nearby.disconnect();openScene().catch(fallback)}
},{rootMargin:'350px'});
nearby.observe(stage);
