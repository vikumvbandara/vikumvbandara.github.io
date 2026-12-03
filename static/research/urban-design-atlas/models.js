const cases=[["Hsp16.5","1SHS","Cage district","Paired wings meet around open courts, echoing the interfaces between protein dimers.","Compare shaded walking time at equal housing density."],["TRPV1","3J5P","Four-wing atrium","Four residential wings enclose a central opening, echoing the channel’s four subunits.","Vary atrium width and measure wind at ground level."],["Beta-glycosidase","1GOW","Interlocking housing clusters","Four folded subunits suggest four offset clusters joined at shared entrances.","Measure walking distance between entrances and shared space."],["Beetle antifreeze protein","1EZG","Helical terraces","Repeating turns of the beta-helix suggest a sequence of occupied terraces.","Compare afternoon shade against aligned terraces."],["Ferritin","1FHA","Three-way courtyard entrances","A pore framed by three subunits suggests groups of three housing wings around each entry plaza.","Compare wind at the entrances and central seating area."],["Clathrin","1XI4","Three-way lane network","Cage edges and three-way junctions inspire linked polygonal courts.","Compare route lengths with a matched three-way street network."],["OmpF porin","2OMF","Constricted pedestrian lane","The pore’s changing width suggests a lane that narrows before opening into public space.","Measure wind in the narrow lane and beyond its exit."],["Human aquaporin-5","3D9S","Water-fed courtyard wall","Transmembrane water passages inspire vertical channels that supply an evaporating surface.","Measure radiant temperature near the wall and water consumption."],["Spinach aquaporin","2B5F","Gated courtyard","A movable protein loop suggests pivoting screens at the entrances to a court.","Compare open and partly closed screen settings under the same wind."],["Collagen · arapaima scale","https://pubmed.ncbi.nlm.nih.gov/24129554/","Rotated residential floors","Turning fiber layers inspire angled floor plates around a courtyard.","Compare route shade with an aligned block of equal floor area."],["Collagen · human bone","https://pubmed.ncbi.nlm.nih.gov/23707503/","Stepped and reversing court","Oscillating fibril orientations inspire a reversal in the turn of the inner courtyard edges.","Compare route and bench shade against stepping alone."],["Comet moth silk fibroin","https://www.nature.com/articles/s41377-018-0033-x","Channelled facade","Air channels in silk inspire a porous cladding layer. The model enlarges the channel pattern so it is visible.","Test reflectance at the material scale and reflected sunlight at benches."],["Elephant hair keratin","https://journals.plos.org/plosone/article?id=10.1371/journal.pone.0047018","Fin-lined courtyard","Sparse hairs suggest separated projecting fins on a sun-exposed wall.","Compare heat loss from the plain and finned walls under matched conditions."],["Horse latherin","3ZPM","Water-spreading court","Latherin’s wetting action inspires shallow branching runnels feeding broad evaporation beds.","Measure cooling per liter at two humidity levels."],["Crambin","1CRN","Linked neighborhood clusters","Residue contacts suggest short bridges between housing clusters that are close in space.","Measure how many destinations a pedestrian can reach with one crossing."],["Trp-cage","1L2Y","Recessed garden","A compact fold with a recess suggests an intimate garden wrapped by stepped wings.","Measure seat shade and wind shelter inside the recess."],["Bovine trypsin","3PTB","Pocket plaza","A defined binding pocket and access route suggest a sheltered plaza reached through a narrow entrance.","Compare accessible route width and summer shade along the approach."]];
const sel=document.querySelector('select'),canvas=document.querySelector('#building'),ctx=canvas.getContext('2d');
let yaw=.55,pitch=.63,drag=null;
const tones=['#e8b588','#bf805d','#8cb9ae','#deceab'];
const experiment = { gap: 2, wetControl: false };
// Representative radial atom-center clearances from the 1SHS face-ray analysis.
function entranceWidth(j, mode){
 const ratio=10.1/5.7, narrow=3/(1+ratio);
 if(mode===true)return 1.5;
 const wide=mode==="grouped"?j<4:j%2===1;
 return wide?3-narrow:narrow;
}
function scene(i,control=false){
 let boxes=[];
 function box(x,y,w,d,h,a=0,z=0,c=0){boxes.push({x,y,w,d,h,a,z,color:tones[c]})}
 function bar(x,y,X,Y,w,h,c=0,z=0){box((x+X)/2,(y+Y)/2,Math.hypot(X-x,Y-y),w,h,Math.atan2(Y-y,X-x),z,c)}
 function ring(n,r,w,h,ox=0,oy=0,ang=0,z=0,c=0){for(let j=0;j<n;j++){let a=ang+2*Math.PI*j/n,b=a+2*Math.PI/n;bar(ox+r*Math.cos(a),oy+r*Math.sin(a),ox+r*Math.cos(b),oy+r*Math.sin(b),w,h,c,z)}}
 if(i===0){
   // Equatorial square-window axes and diagonal projections of threefold axes.
   for(let j=0;j<8;j++){
     const angle=j*Math.PI/4, radius=6, halfSide=radius*Math.tan(Math.PI/8);
     const opening=entranceWidth(j,control);
     for(const side of [-1,1]){
       const offset=side*(halfSide+opening/2)/2;
       box(radius*Math.cos(angle)-offset*Math.sin(angle),radius*Math.sin(angle)+offset*Math.cos(angle),
           halfSide-opening/2,1,3.3,angle+Math.PI/2);
     }
   }
 } if(i===1)for(let j=0;j<4;j++){let a=j*Math.PI/2;box(4*Math.cos(a),4*Math.sin(a),3,6.5,4,a,0,j)}
 if(i===2)for(let j=0;j<4;j++){let a=j*Math.PI/2,x=4*Math.cos(a),y=4*Math.sin(a);box(x,y,5,2.7,3.3,a,0,j);box(x-2*Math.sin(a),y+2*Math.cos(a),2.7,4,4,a,0,j)}
 if(i===3)for(let j=0;j<9;j++)box(.8*Math.cos(j),.8*Math.sin(j),8,4,.75,.24*j,.75*j,j%3);
 if(i===4)for(let j=0;j<3;j++){let a=j*2*Math.PI/3;for(let q=0;q<3;q++){let b=a+q*2*Math.PI/3;box(5*Math.cos(a)+2*Math.cos(b),5*Math.sin(a)+2*Math.sin(b),2.8,1.4,2.8,b,0,q)}}
 if(i===5 && tracedClathrin()){
   if(control){
     for(let j=0;j<3;j++){const a=j*2*Math.PI/3;ring(6,3,.75,2.6,3.1*Math.cos(a),3.1*Math.sin(a),Math.PI/6)}
   }else{
     clathrinPatch.faces.forEach((cycle,index)=>{
       const pts=cycle.map(id=>clathrinPatch.points[id]);
       const center=[0,1].map(k=>pts.reduce((sum,p)=>sum+p[k],0)/pts.length);
       const inset=pts.map(p=>p.map((v,k)=>center[k]+.86*(v-center[k])));
       inset.forEach((p,j)=>{
         const q=inset[(j+1)%inset.length];
         // Shorten each housing bar so the junctions stay open to pedestrians.
         const start=p.map((v,k)=>.92*v+.08*q[k]),end=q.map((v,k)=>.08*v+.92*q[k]);
         bar(...start,...end,.45,1.65,0);boxes.at(-1).color=patchColors[index];
       });
     });
     const [x,y]=clathrinPatch.points[clathrinPatch.vertex];
     box(x,y,.6,.6,.08,0,0,2);
   }
   return boxes;
 }
 if(i===5 && originalClathrin()){for(let j=0;j<3;j++){const a=j*2*Math.PI/3;ring(6,3,.75,2.6,3.1*Math.cos(a),3.1*Math.sin(a),Math.PI/6)}return control?controlGeometry(i,boxes):boxes}
 if(i===5){
   const plan=clathrinPlans[control?0:1];
   function line(a,b,width,height,z,color){
     bar(...a,...b,width,height,0,z);
     boxes[boxes.length-1].color=color;
   }
   for(const tile of plan.tiles){
     tile.forEach((p,j)=>line(p,tile[(j+1)%tile.length],.035,.012,0,'#b6b7a3'));
   }
   for(const [i,j] of plan.edges){
     const farthest=plan.route.some(([a,b])=>a===i&&b===j);
     line(plan.points[i],plan.points[j],farthest?.22:.14,.045,.025,farthest?'#ce762d':'#258880');
   }
   plan.points.forEach(([x,y],j)=>{
     if(j===0){box(x,y,.9,.9,.12,0,.05,2);boxes.at(-1).color='#477e40';}
     else{box(x,y,.65,.65,.72,0,.22,0);}
   });
   return boxes;
 }
 if(i===6)for(let sign of [-1,1]){bar(-7,5*sign,0,experiment.gap*sign,1.7,3.5);bar(0,experiment.gap*sign,7,5*sign,1.7,3.5)}
 if(i===7||i===11||i===12){box(0,2,13,3,4);for(let j=-5;j<=5;j+=i===12?2:1){if(i===7){box(j,.38,.27,.35,3.8,0,0,2);box(j,-.4,.65,1.6,.18,0,0,2)}if(i===11){for(let k=0;k<4;k++)box(j,.2,.19,.8,.8,0,k,3);box(j,-.05,1,.6,.15,0,3.9,3)}if(i===12)box(j,-.5,.24,2.4,3.8,0,0,1)}}
 if(i===8){for(let j=0;j<4;j++){let a=j*Math.PI/2;box(5*Math.cos(a),5*Math.sin(a),1.4,6,3.5,a);box(4*Math.cos(a)-3.4*Math.sin(a),4*Math.sin(a)+3.4*Math.cos(a),2.2,.24,2.4,a+.65,0,2)}}
 if(i===9||i===10){for(let f=0;f<5;f++){let a=(i===9?f*8:[0,5,10,5,-5][f])*Math.PI/180;ring(4,6,1.7,.8,i===10?f*.22:0,i===10?f*.12:0,a+Math.PI/4,f*.8,f%3)}}
 if(i===13){box(0,4,13,2,3);bar(0,3,0,-5,.45,.3,2);for(let sign of [-1,1])for(let j=0;j<3;j++){bar(0,2-j*2,4*sign,-j*2,.3,.32,2);box(4*sign,-j*2,2.3,1.4,.2,0,0,2)}}
 if(i===14){for(let [x,y,h] of [[-5,-2,3],[0,1,4],[4,4,3],[-3,5,2],[5,-3,4]])box(x,y,2.7,2.7,h);for(let [x,y,X,Y] of [[-5,-2,0,1],[0,1,4,4],[0,1,-3,5],[0,1,5,-3]])bar(x,y,X,Y,.7,.4,2,1.5)}
 if(i===15||i===16){for(let j=0;j<(i===15?5:7);j++){let a=(j+1)*Math.PI/4;box(5*Math.cos(a),5*Math.sin(a),3.8,1.8,i===15?1.8+j*.42:3.7,a+Math.PI/2)}if(i===16){bar(4,-2.3,8,-2.3,1,3);bar(4,2.3,8,2.3,1,3)}}
  if(control && i>0) boxes=controlGeometry(i,boxes);
 if(i===7 && control && experiment.wetControl)box(0,.47,12,.09,3.8,0,0,2);
 if(i===13 && control && experiment.wetControl)box(0,0,10,6,.08,0,.32,2);
 return boxes;
}
const patchColors=['#ab7045','#3f8586','#9a6585'];
function tracedClathrin(){return document.querySelector('#clathrin-study').value==='traced'}
function drawPatch(){
 const el=document.querySelector('#patch-wire'), g=el.getContext('2d');
 const w=el.clientWidth||330,h=200,d=devicePixelRatio;
 el.width=w*d;el.height=h*d;g.scale(d,d);const scale=Math.min(w,h)/16;
 const pts=clathrinPatch.cage.map(([x,y,z])=>{
   const u=x*Math.cos(yaw)-y*Math.sin(yaw),v=x*Math.sin(yaw)+y*Math.cos(yaw);
   return [w/2+scale*u,h/2+scale*(v*Math.sin(pitch)-z*Math.cos(pitch))];
 });
 for(const [a,b] of clathrinPatch.edges){g.beginPath();g.moveTo(...pts[a]);g.lineTo(...pts[b]);g.strokeStyle='#839594';g.lineWidth=1;g.stroke()}
 clathrinPatch.highlighted.forEach((face,i)=>{g.beginPath();face.forEach((id,j)=>j?g.lineTo(...pts[id]):g.moveTo(...pts[id]));g.closePath();g.fillStyle=patchColors[i]+'77';g.fill();g.strokeStyle=patchColors[i];g.lineWidth=2.4;g.stroke()});
}
function render(){
 if(sel.selectedIndex===5 && tracedClathrin())drawPatch();
  drawModel(canvas,false);
  if(sel.selectedIndex===0)drawModel(document.querySelector('#grouped'),'grouped');
  drawModel(document.querySelector('#control'),true);
}
function passageFloors(i,control){
 const strip=(x,y,w,d,a=0)=>({x,y,w,d,a,h:.025,z:0,color:'#399693'});
 if(i===0)return Array.from({length:8},(_,j)=>{
   const a=j*Math.PI/4,width=entranceWidth(j,control);
   return strip(5.4*Math.cos(a),5.4*Math.sin(a),5,width*.86,a);
 });
 if(i===6)return [strip(0,0,15,1.7)];
 if(i===16)return [strip(5.5,0,7,control?4.8:2.8)];
 return [];
}
function drawModel(canvas,control){
 const i=sel.selectedIndex,ctx=canvas.getContext('2d'),w=canvas.clientWidth,h=canvas.clientHeight,d=devicePixelRatio;
 canvas.width=w*d;canvas.height=h*d;ctx.scale(d,d);const sc=Math.min(w/25,h/21);function proj([x,y,z]){let u=x*Math.cos(yaw)-y*Math.sin(yaw),v=x*Math.sin(yaw)+y*Math.cos(yaw);return [w/2+u*sc,h*.59+(v*Math.sin(pitch)-z*Math.cos(pitch))*sc,v*Math.cos(pitch)+z*Math.sin(pitch)]}
let faces=[];for(let b of [{x:0,y:0,w:19,d:18,h:.18,z:-.2,a:0,color:'#dbe6cf'},...passageFloors(i,control),...scene(i,control)]){let v=[];for(let z of [0,b.h])for(let [x,y] of [[-1,-1],[1,-1],[1,1],[-1,1]])v.push(proj([b.x+x*b.w/2*Math.cos(b.a)-y*b.d/2*Math.sin(b.a),b.y+x*b.w/2*Math.sin(b.a)+y*b.d/2*Math.cos(b.a),z+b.z]));for(let f of [[0,1,5,4],[1,2,6,5],[2,3,7,6],[3,0,4,7],[4,5,6,7]]){let pts=f.map(j=>v[j]);faces.push({pts,color:b.color,z:pts.reduce((n,v)=>n+v[2]/4,0)})}}
faces.sort((a,b)=>a.z-b.z);for(let f of faces){ctx.beginPath();f.pts.forEach(([x,y],j)=>j?ctx.lineTo(x,y):ctx.moveTo(x,y));ctx.closePath();ctx.fillStyle=f.color;ctx.fill();ctx.strokeStyle='#465851';ctx.lineWidth=.9;ctx.stroke()}}
const controlText=[
 "Both shells enclose one court and have eight openings. The control gives every entrance the same width. The experiment alternates two widths along axial and diagonal directions, echoing the two window families of Hsp16.5. The wide-to-narrow ratio uses the approximate radial distances from a cage-window axis to the nearest atom center (10.1 Å for the eight open triangular faces and 5.7 Å for the six square faces). These distances omit atomic radii. Grouped and alternating plans use the same four wide and four narrow gaps; all three plans have 12 model units of entrance width. The eight-site planar layout is an architectural choice.",
 "The same four wings move outward in the control, widening the central atrium. Compare wind where people stand.",
 "The control aligns the secondary blocks with their partners. The experimental clusters turn across the junctions.",
 "The control stacks the same nine plates directly above one another. The experimental stack turns and shifts like successive helical layers.",
 "The control aligns the three wings at each entrance in parallel. The experimental wings face three directions around the entry plaza.",
 "Both plans have 15 equal housing blocks and one garden on a common site. Each junction has three paths. Pale lines trace tile boundaries, teal marks paths, and orange traces a longest shortest walk to the green garden. Total path length is 66 model units in both. In this pair the longest walk measures 10.67 units on the honeycomb and 10.28 on the Penrose patch (about 3.7% shorter).",
 "The control has parallel lane walls with fixed wall lengths. Change the throat spacing in the experimental lane while holding its mouth and wall heights fixed. Tidal vegetation experiments motivate testing several spacings. Measure wind at the throat, exit and benches for each layout.",
 "The control uses the same backing wall. Switch from a dry face to a uniform wet surface to compare water distribution at equal water input. The experimental wall adds modeled water-delivery features. Physical cooling requires a water supply and evaporation.",
 "The same entrance screens align with the wings in the control and pivot in the experimental arrangement.",
 "The control aligns all five floors. The experimental floors turn successively around the same courtyard.",
 "Both models shift the court with each floor. Only the experimental version also turns and reverses direction.",
 "The control has a plain facade. The experimental facade adds a relief pattern inspired by fiber channels; optical performance requires material-scale testing.",
 "The control is a plain wall. The protein-inspired wall has six projecting fins on the same backing wall.",
 "Both layouts retain the evaporation beds. The control omits the lateral feeder channels. Select uniform wetting to compare broad application with branching delivery at equal water input; compare wetted area for the same water input.",
 "The same five blocks stand separately in the control. The experimental design adds bridges between selected neighboring blocks.",
 "The same wings surround the recess in both designs. The control uses a uniform mean height, while the experimental wings step upward.",
 "Both models surround the same plaza. The control spreads the entrance walls farther apart; the experimental approach forms a tighter bottleneck."
];
function originalClathrin(){return document.querySelector("#clathrin-study").value==="cage"}
function iCaption(){if(sel.selectedIndex===5 && tracedClathrin())return "Two pentagons and a hexagon meet at the selected cage hub. Each colored courtyard traces the matching face highlighted on the cage.";if(sel.selectedIndex===5 && originalClathrin())return "Three linked polygonal courts translate the faces and junctions of a clathrin cage into paths and perimeter buildings. The hexagons are an idealized sketch.";if(sel.selectedIndex===5)return "A regular honeycomb and a finite Penrose rhombus patch place housing at tile centers. Clathrin supplies the three-way junction rule. The Penrose placement is an architectural experiment.";return sel.selectedIndex===0?"A ring of paired housing wings frames one open-air court. Its shared hollow and two families of openings translate the cage into a walkable plan.":cases[sel.selectedIndex][3]}
function controlGeometry(i,boxes){
 return boxes.filter((b,j)=>{
   if(i===7||i===11||i===12)return j===0;
   if(i===13)return j<2||j%2===1;
   if(i===14)return j<5;
   return true;
 }).map((b,j)=>{
   const c={...b};
   switch(i){
    case 1:c.x*=1.3;c.y*=1.3;break;
    case 2:if(j%2)c.a-=Math.PI/2;break;
    case 3:c.x=0;c.y=0;c.a=0;break;
    case 4:c.a=Math.floor(j/3)*2*Math.PI/3;break;
    case 5:{const a=Math.floor(j/6)*2*Math.PI/3;c.x+=1.3*Math.cos(a);c.y+=1.3*Math.sin(a);break}
    case 6:c.w=Math.hypot(7,3);c.a=0;c.y=Math.sign(c.y)*3.5;c.x=Math.sign(c.x)*c.w/2;break;
    case 8:if(j%2)c.a-=.65;break;
    case 9:case 10:{const f=Math.floor(j/4),a=(i===9?f*8:[0,5,10,5,-5][f])*Math.PI/180;
      const x0=i===10?f*.22:0,y0=i===10?f*.12:0,x=c.x-x0,y=c.y-y0;
      c.x=x0+x*Math.cos(a)+y*Math.sin(a);c.y=y0-x*Math.sin(a)+y*Math.cos(a);c.a-=a;break}

    case 15:c.h=2.64;break;
    case 16:if(j>=7)c.y*=1.6;break;
   }
   return c;
 });
}
function updateExperiment(){
 const i=sel.selectedIndex;
 document.querySelector('#third-model').hidden=i!==0;
 document.querySelector('#gap-experiment').hidden=i!==6;
 document.querySelector('#wet-experiment').hidden=i!==7&&i!==13;
 document.querySelector('#gap-reading').textContent=(2*experiment.gap).toFixed(1)+' model units between wall centerlines at the throat (10 at the mouth)';
}
document.querySelector('#gap-setting').oninput=e=>{experiment.gap=Number(e.target.value);updateExperiment();render()};
document.querySelector('#wet-setting').onchange=e=>{experiment.wetControl=e.target.checked;render()};
document.querySelector('#clathrin-study').onchange=choose;
function choose(){updateExperiment();document.querySelector('#patch-panel').hidden=sel.selectedIndex!==5||!tracedClathrin();document.querySelector('#clathrin-options').hidden=sel.selectedIndex!==5;document.querySelector("#clathrin-sources").hidden=sel.selectedIndex!==5;let r=cases[sel.selectedIndex];document.querySelector('h2').textContent=r[2];document.querySelector('#idea').textContent=iCaption();document.querySelector('#comparison').textContent=(sel.selectedIndex===5&&tracedClathrin()?"Left: the earlier three-hexagon sketch. Right: the traced patch projected onto the tangent plane at the hub. Housing follows each face with a setback; gaps at the corners, heights and scale are design choices.":sel.selectedIndex===5&&originalClathrin()?'The original control separates the three courts. The cage-inspired version brings them together at junctions. Compare their placement in plan view.':controlText[sel.selectedIndex])+(passageFloors(sel.selectedIndex,false).length?" Teal paving traces the open passage at ground level. Select Plan / oblique view to see its full length.":"");document.querySelector('#test').textContent=r[4];let a=document.querySelector('#ref');a.href=r[1].startsWith('http')?r[1]:'https://www.rcsb.org/3d-view/'+r[1];a.textContent=r[1].startsWith('http')?'See the biological architecture':'Rotate the protein structure';render()}
sel.onchange=choose;for(const canvas of document.querySelectorAll("#control,#building,#grouped")){canvas.onpointerdown=e=>{drag=[e.clientX,e.clientY];canvas.setPointerCapture(e.pointerId)};canvas.onpointermove=e=>{if(drag){yaw+=(e.clientX-drag[0])*.012;pitch=Math.max(.12,Math.min(1.5,pitch+(e.clientY-drag[1])*.009));drag=[e.clientX,e.clientY];render()}};canvas.onpointerup=canvas.onpointercancel=()=>drag=null;}
document.querySelector('#turn').onclick=()=>{yaw+=Math.PI/6;render()};document.querySelector('#top').onclick=()=>{pitch=pitch>1.4?.63:1.49;render()};window.onresize=render;sel.selectedIndex=Math.max(0,cases.findIndex((r,i)=>'#case-'+(i+1)===location.hash));choose();

