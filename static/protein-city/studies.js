// Research views share the renderer’s geometry, angles and graph. All user-visible
// study strings are escaped before insertion. Coordinates are east, south, up.
const esc=value=>String(value).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;')
const percent=x=>(100*x).toFixed(1)+'%'
function comparison(values,a='Control',b='Design',label='Measure'){
 return '<table class="results"><thead><tr><th>'+label+'</th><th>'+a+'</th><th>'+b+'</th></tr></thead><tbody>'+values.map(row=>'<tr>'+row.map(v=>'<td>'+esc(v)+'</td>').join('')+'</tr>').join('')+'</tbody></table>'
}
function external(url,text,cls='',title=''){
 return '<a class="'+esc(cls)+'" href="'+esc(url)+'" target="_blank" rel="noopener noreferrer"'+(title?' title="'+esc(title)+'"':'')+'>'+esc(text)+'</a>'
}
function paperShort(p){return external(p.url,p.authors+' ('+p.year+')','paperLink',p.title)}
function pdbLink(s){return external('https://www.rcsb.org/structure/'+s.pdb,'RCSB PDB · '+s.pdb+' ↗','pdbLink','Open the Protein Data Bank entry')}
function researchCard(s){
 const titles={concept:s.proxy?'Material study':'Biological concept',structure:s.proxy?'Molecular proxy':'Structure paper',method:'Mathematical method',related:'Related research'}
 const cite=k=>{
   const p=s[k]
   if(!p)return ''
   return '<div class="publication"><span>'+titles[k]+'</span><b>'+esc(p.authors)+' ('+p.year+')</b>'+
   external(p.url,p.title,'paperTitle')+'<small>'+esc(p.journal)+'</small>'+
   external(p.url,p.url.startsWith('https://doi.org/')?'doi.org/'+p.url.slice(16):'Open article ↗','paperDOI')+'</div>'
 }
 return '<div class="papers">'+['concept','method','structure','related'].map(cite).join('')+'</div>'
}
function showSources(b,caseNo){
 const s=b.study.sources
 return '<div class="kicker">'+(s.proxy?'Molecular proxy':'Protein Data Bank')+'</div><h3>'+esc(b.protein)+'</h3>'+
 '<div class="sourceButtons">'+pdbLink(s)+external('https://www.rcsb.org/3d-view/'+s.pdb,'3D structure ↗')+'</div>'+
 '<p>'+esc(s.record)+'</p><p class="origin">The papers support the design concept and mathematical approach. Protein City derives the numerical bounds for this building.</p>'+
 researchCard(s)+'<h4>Study materials</h4><div class="sourceButtons">'+external('proofs.html#case-'+caseNo,'Printable proof ↗')+external('research.html#sources','All 17 records ↗')+'</div>'+
 '<p><a href="sources.bib" download>Download references · BibTeX</a></p>'
}
function theorem(t){
 const s=t.sources
 const concept=s?' <span class="inlineRef">'+paperShort(s.concept)+(s.structure?' · '+(s.proxy?'Proxy':'Structure')+' '+paperShort(s.structure):'')+'</span>':''
 const method=s?'<p class="methodRef">'+paperShort(s.method)+' · '+esc(s.how)+'</p>':''
 const notes=s?t.refs.filter(v=>/Go-Pro|Pacini|Vandenbruwaene|Cleverly|Protein Geometry/.test(v)):t.refs
 const citeNote=v=>{
   let url=/Pacini/.test(v)?'https://theses.hal.science/tel-03640284':/Dixit/.test(v)?'https://doi.org/10.1016/j.trc.2014.09.002':
   /Vandenbruwaene/.test(v)?'https://doi.org/10.1029/2010JF001788':/Cleverly/.test(v)?'https://doi.org/10.1093/acprof:osobl/9780199898206.003.0006':
   /Protein Geometry/.test(v)?'https://vikumvbandara.github.io/research/urban-design-atlas/#case-'+v.match(/case (\d+)/i)?.[1]:null
   return url?external(url,v):esc(v)
 }
 return '<h3>'+esc(t.title)+'</h3><p>'+esc(t.question)+'</p><div class="formula">'+esc(t.formula)+'</div><p class="claim">'+esc(t.claim)+'</p>'+comparison(t.metrics)+
 '<h4>From structure to design</h4><p>'+esc(t.mapping)+concept+'</p><h4>Assumptions and variables</h4><p>'+esc(t.model)+'</p>'+
 '<h4>Proof</h4>'+method+'<ol class="proof">'+t.proof.map(x=>'<li>'+esc(x)+'</li>').join('')+'</ol><h4>What remains to test</h4><p>'+esc(t.limits)+'</p>'+
 '<h4>Project context</h4><ul class="citations">'+notes.map(x=>'<li>'+citeNote(x)+'</li>').join('')+'</ul>'
}
function outline(b){
 return [[-1,-1],[1,-1],[1,1],[-1,1]].map(([u,v])=>[b.x+u*b.u*b.c-v*b.v*b.s,b.y+u*b.u*b.s+v*b.v*b.c])
}
function hull2(pts){
 let p=pts.sort((a,b)=>a[0]-b[0]||a[1]-b[1])
 function half(l){
   let s=[]
   for(let q of l){
    while(s.length>1){
     let a=s.at(-2),b=s.at(-1)
     if((b[0]-a[0])*(q[1]-b[1])>(b[1]-a[1])*(q[0]-b[0]))break
     s.pop()
    }
    s.push(q)
   }
   s.pop();return s
 }
 return half(p).concat(half(p.reverse()))
}
function planSVG(blocks,sample=null,sensors=[],oblique=false){
 let poly=(arr,fill,line='none')=>'<polygon points="'+arr.map(p=>p.map(x=>x.toFixed(3)).join(',')).join(' ')+'" fill="'+fill+'" stroke="'+line+'" stroke-width=".13"/>'
 let out='<svg class="drawing" viewBox="'+(oblique?'-26 -36 52 55':'-25 -25 50 50')+'" role="img" aria-label="'+(oblique?'Massing diagram':'Plan view with shadow and sun samples')+'">'
 let proj=([x,y],h)=>oblique?[.8*x-.6*y,(.6*x+.8*y)*.56-h]:[x,y]
 out+='<ellipse cx="0" cy="0" rx="22.6" ry="'+(oblique?12.65:22.6)+'" fill="#203e4b" stroke="#4a7281" stroke-width=".2"/>'
 if(sample){
  let [dx,dy,dz]=sample.dir
  out+='<g opacity=".67">'
  for(let b of blocks)if(b.hi>1.5){
   let corners=outline(b)
   out+=poly(hull2([Math.max(b.lo,1.5),b.hi].flatMap(z=>corners.map(([x,y])=>[x-(z-1.5)*dx/dz,y-(z-1.5)*dy/dz]))),'#080f20')
  }
  out+='</g>'
 }
 let faces=[]
 for(let b of blocks){
   let corners=outline(b),top=corners.map(q=>proj(q,b.hi)),bottom=corners.map(q=>proj(q,b.lo)),accent=b.tone===4
   let depth=.6*b.x+.8*b.y
   if(oblique)for(let j=0;j<4;j++){
     let k=(j+1)%4
     if(top[k][0]>=top[j][0])continue
     faces.push([depth+b.lo*.9,poly([bottom[j],bottom[k],top[k],top[j]],accent?'#b28041':j%2?'#298784':'#266175','#103348')])
   }
   faces.push([depth+b.hi*.9,poly(top,accent?'#ffcd86':'#96eddd','#0e4656')])
 }
 out+=faces.sort((a,b)=>a[0]-b[0]).map(f=>f[1]).join('')
 if(sample){
   out+='<circle cx="0" cy="0" r="21.1" fill="none" stroke="#ffc477" stroke-width=".65"/>'
   for(let [a,b] of sample.ranges){
     const point=x=>[21.1*Math.cos(x),21.1*Math.sin(x)].join(' ')
     out+='<path fill="none" stroke="#8ce3ff" stroke-width=".70" d="M '+point(a)+' A 21.1 21.1 0 '+Number(b-a>Math.PI)+' 1 '+point(b)+'"/>'
   }
   out+=sensors.map(([x,y],i)=>'<circle cx="'+x+'" cy="'+y+'" r=".65" stroke="#062034" stroke-width=".22" fill="'+(sample.mask[i]?'#8ce3ff':'#ffc477')+'"/>').join('')
   out+='<text x="-24" y="-21" font-size="3" fill="#c2d9ee" stroke="none">N ↑</text>'
 }
 return out+'</svg>'
}
function diagrams(lab,b){
 return '<div class="diagramRow"><figure>'+planSVG(lab.boxes(b.original,20,0),null,[],true)+'<figcaption>Original atlas</figcaption></figure><figure>'+planSVG(lab.boxes(b.parts,20,0),null,[],true)+'<figcaption>Revised form</figcaption></figure></div><small>Illustrations use a common 20 m height. The proof specifies the comparison geometry.</small>'
}
function showSolar(el,lab,result){
 const {best,control,scores,height,check,winter}=result
 let decimal=x=>x.toFixed(4)
 el.innerHTML='<h3>Shade along the promenade</h3><p>Fremantle · December solstice · '+height.toFixed(1)+' m envelope. The city uses the selected rotation of '+best.k*15+'° relative to the starting orientation.</p>'+
 '<div class="diagramRow" id="shadowPair"></div><div class="bar"><small>● <span style="color:#8ce3ff">Shade</span> &nbsp; <span style="color:#ffc477">● Sun</span></small><strong id="timeOutput"></strong></div>'+
 '<input id="solarTime" type="range" aria-label="Local solar hour" min="8" max="16" step="1" value="14"><div class="bar"><small>08:00</small><small>Solar time</small><small>16:00</small></div>'+
 comparison([['Peak response',decimal(control.peak),decimal(best.peak)],['Summer shade',percent(control.shade),percent(best.shade)],['72-point check',decimal(check[0]),decimal(check[1])],['Winter shade',percent(winter[0]),percent(winter[1])]],'Start','Selected')+
 '<p>Lower peak response is preferable in this summer model. A higher winter shade fraction may be undesirable. The 72-point check uses discrete observation points and can reverse the ranking.</p>'+
 '<h4>All 24 rotations</h4><div class="spark">'+scores.map((v,i)=>'<i title="'+(i*15)+'° · '+decimal(v)+'" class="'+(i===best.k?'best':'')+'" style="height:'+100*v+'%"></i>').join('')+'</div><small>Peak response, from 0 to 1. Mint marks the minimum.</small>'+
 '<h4>Model and proof</h4><div class="formula">Fₕ = (1 − sₕ) max(0, uₕ)\nTₕ = ρ Tₕ₋₁ + (1 − ρ) Fₕ\nρ = exp(−1/2),   T₇ = 0\nJ(θ) = maxₕ Tₕ</div>'+
 '<ol class="proof"><li>Measure the shaded length of a circular promenade of radius 21.1 m at eye height 1.5 m. Blue arcs are shaded. The 36 dots are markers.</li><li>Clip each box above eye level. Its shadow is a rectangle swept along a line segment. Intersect the supporting lines of this convex polygon with the circle. Between successive cuts membership is constant. A midpoint ray test therefore decides the entire arc. Merge overlapping arcs and divide their total angle by 2π to obtain sₕ.</li><li>Let uₕ be the vertical component of the unit solar vector. Integrate 2 T′ = Fₕ − T over one hour at constant input to obtain the recurrence. Since 0 ≤ Fₕ ≤ 1 and 0 &lt; ρ &lt; 1, each new value lies in [0,1] by induction.</li>'+
 '<li>Evaluate the nine hourly inputs for each 15° increment from 0° to 345°. The least of those 24 peaks cannot exceed the control because 0° is a candidate. Break numerical ties within 10⁻¹² by mean shade. This proves finite optimality only.</li></ol>'+
 '<p>The response is a dimensionless index of direct solar exposure with a hypothetical two-hour lag. It excludes other buildings, trees, trim, diffuse light, wind and materials. It does not predict air temperature or comfort.</p><a href="research.html#solar" target="_blank" rel="noopener">Solar equations and validation ↗</a><p>Solar direction follows the '+external('https://www.gml.noaa.gov/grad/solcalc/solareqns.PDF','NOAA solar equations')+'. The exposure index and rotation search are local design calculations.</p>'
 const slider=el.querySelector('#solarTime')
 function draw(){
   let v=+slider.value
   el.querySelector('#timeOutput').textContent=String(v).padStart(2,'0')+':00'
   el.querySelector('#shadowPair').innerHTML=[control,best].map((r,i)=>'<figure>'+planSVG(r.blocks,r.series[v-8],lab.sensors)+'<figcaption>'+(i?'Selected':'Start')+' · '+percent(r.series[v-8].fraction)+' shaded</figcaption></figure>').join('')
 }
 slider.oninput=draw;draw()
}
function cityMap(data,meet,witness){
 let pt=i=>data.nodes[i].xy.join(',')
 let path=(ids,color,width,dashed=false)=>'<polyline points="'+ids.map(pt).join(' ')+'" stroke="'+color+'" stroke-width="'+width+'" fill="none" '+(dashed?'stroke-dasharray="7 6"':'')+'/>'
 let src='<svg class="drawing map" viewBox="-228 -240 456 480" role="img" aria-label="Street graph and closure detour">'
 for(let e of data.edges)src+=path(e,'#577e90',2.6)
 for(let e of data.streets.added)if(e.every(i=>data.core.ids.includes(i)))src+=path(e,'#389d9c',2.7)
 if(witness)src+=path(data.plaza.access.failure,'#ff856b',7,true)+path(data.plaza.access.witness,'#7df4d5',6)
 for(let [i,b] of data.nodes.entries()){
   if(!data.core.ids.includes(i))continue
   let [x,y]=b.xy
   src+='<circle cx="'+x+'" cy="'+y+'" r="'+(i===meet?15:9)+'" fill="'+(i===meet?'#dfaafa':data.homes.includes(i)?'#a3fff1':'#bdd2dd')+'"/><text text-anchor="middle" x="'+x+'" y="'+(y+4.3)+'" fill="#072338" font-size="12" stroke="none">'+(i+1)+'</text>'
 }
 return src+'</svg>'
}
if(typeof module!=='undefined')module.exports={theorem,researchCard,external,paperShort,pdbLink,diagrams,cityMap,esc,hull2,outline,comparison}
