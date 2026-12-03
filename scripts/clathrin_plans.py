"""Generate the two finite clathrin study patches with the same path budget."""
import itertools, json, math, random, heapq
from pathlib import Path
from statistics import mean

def center(poly):
    return tuple(map(mean, zip(*poly)))

def honeycomb():
    for i,j in itertools.product(range(-5,6),repeat=2):
        x,y=math.sqrt(3)*(i+j/2),1.5*j
        yield [(x+math.cos(math.pi*(k+.5)/3),y+math.sin(math.pi*(k+.5)/3)) for k in range(6)]

def penrose():
    # Dualize simple crossings of a regular five-direction grid. Shifts sum to zero.
    axes=[(math.cos(k*2*math.pi/5),math.sin(k*2*math.pi/5)) for k in range(5)]
    shifts=[.123,.247,-.184,.316,-.502]
    for i,j in itertools.combinations(range(5),2):
        (a,b),(c,d)=axes[i],axes[j]
        for m,n in itertools.product(range(-5,6),repeat=2):
            u,v=m-shifts[i],n-shifts[j]
            x,y=(u*d-b*v)/(a*d-b*c),(a*v-u*c)/(a*d-b*c)
            levels=[math.ceil(x*h+y*k+s) for (h,k),s in zip(axes,shifts)]
            poly=[]
            for di,dj in [(0,0),(1,0),(1,1),(0,1)]:
                levels[i],levels[j]=m+di,n+dj
                poly.append(tuple(sum(q*t for q,t in zip(levels,coords)) for coords in zip(*axes)))
            yield poly

def turn(a,b,c):
    return (b[0]-a[0])*(c[1]-a[1])-(b[1]-a[1])*(c[0]-a[0])

def build(tiles):
    tiles=sorted(tiles,key=lambda t:math.hypot(*center(t)))[:16]
    pts=list(map(center,tiles))
    candidates=[]
    for i,j in itertools.combinations(range(16),2):
        a,b=pts[i],pts[j]
        if any(abs(turn(a,b,c))<1e-8 and math.dist(a,c)+math.dist(c,b)<math.dist(a,b)+1e-8 for k,c in enumerate(pts) if k not in (i,j)):continue
        candidates.append((i,j,math.dist(a,b)))
    def conflicts(e,f):
        i,j,_=e;k,l,_=f
        if len({i,j,k,l})<4:return False
        a,b,c,d=[pts[n] for n in (i,j,k,l)]
        return turn(a,b,c)*turn(a,b,d)<0 and turn(c,d,a)*turn(c,d,b)<0
    forbidden={e:{f for f in candidates if conflicts(e,f)} for e in candidates}
    rng=random.Random(12)
    best=None
    for _ in range(12000):
        deg=[0]*16;edges=[];blocked=set()
        for e in sorted(candidates,key=lambda e:e[2]*rng.uniform(.55,1.45)):
            i,j,_=e
            if deg[i]==3 or deg[j]==3 or e in blocked:continue
            edges.append(e);blocked.update(forbidden[e]);deg[i]+=1;deg[j]+=1
        if min(deg)!=3:continue
        dist=[math.inf]*16;dist[0]=0;parent={};queue=[(0,0)]
        while queue:
            cost,i=heapq.heappop(queue)
            if cost>dist[i]:continue
            for a,b,w in edges:
                if i not in (a,b):continue
                j=a+b-i
                if cost+w<dist[j]:
                    dist[j]=cost+w;parent[j]=i;heapq.heappush(queue,(dist[j],j))
        total=sum(e[2] for e in edges)
        if max(dist)<math.inf and (best is None or total<best[0]):best=(total,edges,dist,parent)
    assert best
    total,edges,dist,parent=best;scale=66/total
    def transform(p):return [round((x-y)*scale,5) for x,y in zip(p,pts[0])]
    k=dist.index(max(dist));route=[]
    while k:route.append(sorted([k,parent[k]]));k=parent[k]
    return dict(points=list(map(transform,pts)),tiles=[[transform(p) for p in t] for t in tiles],edges=[[i,j] for i,j,_ in edges],route=route,longest=round(max(dist)*scale,2))
out=[build(honeycomb()),build(penrose())]
assert all(max(abs(v) for tile in m['tiles'] for p in tile for v in p)<8.9 for m in out)
Path('static/research/urban-design-atlas/clathrin.js').write_text('const clathrinPlans = '+json.dumps(out,separators=(',',':'))+';\n')
print([m['longest'] for m in out])