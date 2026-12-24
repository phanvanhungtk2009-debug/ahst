"""Compile directed demonstration circuits from the same OSM snapshots as extract.py."""
import math,sys,json,heapq,collections,xml.etree.ElementTree as E
from pathlib import Path
nodes={};ways={};edges=collections.defaultdict(list)
for file in sys.argv[1:]:
 root=E.parse(file).getroot()
 for e in root.findall('node'):
  x=(float(e.get('lon'))-108.227897)*107000
  y=(float(e.get('lat'))-16.06117)*110660
  nodes[e.get('id')]=(round((x+y*.033)*.2026,2),round((x*.033-y)*.2026,2))
 for e in root.findall('way'):
  tags={a.get('k'):a.get('v') for a in e.findall('tag')}
  hw=tags.get('highway','').split('_')[0]
  if hw not in ('trunk','primary','secondary','tertiary','residential','unclassified'):continue
  if any(tags.get(key) in ('no','private') for key in ['access','vehicle','motor_vehicle','motorcar','motorcycle']):continue
  if tags.get('tunnel')=='yes':continue
  ids=[a.get('ref') for a in e.findall('nd')]
  direction=tags.get('oneway','yes' if tags.get('junction')=='roundabout' else 'no')
  if direction=='-1':ids.reverse()
  ways[int(e.get('id'))]=(ids,direction in ('yes','-1','1','true'),tags)
for k,(ids,one,t) in ways.items():
 for a,b in zip(ids,ids[1:]):
  if any(abs(nodes[n][0])>230 or abs(nodes[n][1])>375 for n in (a,b)):continue
  cost=math.dist(nodes[a],nodes[b])*(2.7 if t['highway'] in ('residential','unclassified') else 1)
  edges[a].append((cost,b,k))
  if not one:edges[b].append((cost,a,k))
def between(start,end):
 q=[(0,start,[])];seen=set()
 while q:
  d,u,path=heapq.heappop(q)
  if u==end:return path
  if u in seen:continue
  seen.add(u)
  for w,v,k in edges[u]:
   if v not in seen and (not path or path[-1][0]!=v):heapq.heappush(q,(d+w,v,path+[(u,v,k)]))
 raise ValueError((nodes[start],nodes[end]))
def circuit(anchors):
 route=[]
 for k,nxt in zip(anchors,anchors[1:]+anchors[:1]):
  ids=ways[abs(k)][0][::1 if k>0 else -1]
  route.extend((a,b,abs(k)) for a,b in zip(ids,ids[1:]))
  route+=between(ids[-1],ways[abs(nxt)][0][0 if nxt>0 else -1])
 for (u,v,k),(w,y,j) in zip(route,route[1:]+route[:1]):
  assert v==w and any(a==v and b==k for _,a,b in edges[u])
  assert u!=y
 print(len(route),round(sum(math.dist(nodes[a],nodes[b]) for a,b,_ in route)),list(dict.fromkeys(ways[k][2].get('name','') for _,_,k in route)))
 return [[*nodes[a],k,int(ways[k][1])] for a,b,k in route if nodes[a]!=nodes[b]]
circuits=[circuit(a) for a in [[295386151,408161672,696348478,-693342517],[199383481,-35950901,160628034,641397122],[199383481,689583677,-1164109461,695025559]]]
Path('routes.json').write_text(json.dumps(circuits,separators=(',',':')))
