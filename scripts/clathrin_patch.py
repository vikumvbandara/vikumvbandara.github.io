"""Trace a local patch. Input: RCSB 1XI4 biological assembly, gzipped PDB."""
import gzip, json, sys
from pathlib import Path
import numpy as np

markers, labels = [], []
with gzip.open(sys.argv[1], "rt") as stream:
    for line in stream:
        if line.startswith("MODEL"):
            model = line.split()[1]
        if line.startswith("ATOM") and line[12:16].strip()=="CA" and int(line[22:26])==1610:
            markers.append([float(line[k:k+8]) for k in (30,38,46)])
            labels.append(model+"-"+line[21])
markers=np.array(markers)
groups={tuple(sorted(row)) for row in np.argsort(np.linalg.norm(markers[:,None]-markers,axis=2),axis=1)[:,:3]}
assert len(groups)==36 and len({i for group in groups for i in group})==108
groups=sorted(groups)
hubs=np.array([markers[list(ids)].mean(axis=0) for ids in groups])
adj=np.argsort(np.linalg.norm(hubs[:,None]-hubs,axis=2),axis=1)[:,1:4]
assert all(i in adj[j] for i,neighbors in enumerate(adj) for j in neighbors)
def basis(i):
    normal=hubs[i]-hubs.mean(axis=0);normal/=np.linalg.norm(normal)
    u=np.cross(normal,[0,0,1]);u/=np.linalg.norm(u)
    return np.array([u,np.cross(normal,u)])
order=[]
for i,neighbors in enumerate(adj):
    xy=(hubs[neighbors]-hubs[i])@basis(i).T
    order.append(list(neighbors[np.argsort(np.arctan2(xy[:,1],xy[:,0]))]))
faces=[];seen=set()
for i in range(len(hubs)):
    for j in order[i]:
        a,b=i,j;face=[]
        while (a,b) not in seen:
            seen.add((a,b));face.append(a);nb=order[b];a,b=b,nb[(nb.index(a)+1)%3]
        if face:faces.append(face)
assert sorted(map(len,faces))==[5]*12+[6]*8
for i in range(len(hubs)):
    patch=[f for f in faces if i in f]
    if sorted(map(len,patch))==[5,5,6]:break
else:raise ValueError("Expected mixed vertex missing")
xy=(hubs-hubs[i])@basis(i).T
ids=sorted({j for f in patch for j in f});coords=xy[ids];coords-= (coords.max(axis=0)+coords.min(axis=0))/2
coords*=14/np.ptp(coords,axis=0).max()
data=dict(groups=[labels[j] for j in groups[i]],vertex=ids.index(i),points=coords.round(5).tolist(),faces=[[ids.index(j) for j in f] for f in patch])
frame=basis(i)
xyz=(hubs-hubs.mean(axis=0))@np.vstack([frame,np.cross(*frame)]).T
data.update(cage=(xyz*7/np.linalg.norm(xyz,axis=1).max()).round(5).tolist(), edges=[[a,int(b)] for a,nb in enumerate(adj) for b in nb if a<b], highlighted=[list(map(int,f)) for f in patch])
Path("static/research/urban-design-atlas/clathrin-patch.js").write_text("const clathrinPatch = "+json.dumps(data)+";\n")
print(data['groups'],list(map(len,data['faces'])))