/* Original indexed min-heap implementation. Inspired by the educational grid
   concept of cv692001/dijikstras; not a copy of the reference's sorting queue. */
(function(root){
'use strict';
class MinHeap {
  constructor(){this.items=[];this.positions=new Map();}
  get size(){return this.items.length;}
  swap(a,b){const t=this.items[a];this.items[a]=this.items[b];this.items[b]=t;this.positions.set(this.items[a].id,a);this.positions.set(this.items[b].id,b);}
  less(a,b){return a.cost<b.cost||(a.cost===b.cost&&a.id<b.id);}
  up(i){while(i>0){const p=(i-1)>>1;if(!this.less(this.items[i],this.items[p]))break;this.swap(i,p);i=p;}}
  down(i){for(;;){let m=i,l=2*i+1,r=l+1;if(l<this.size&&this.less(this.items[l],this.items[m]))m=l;if(r<this.size&&this.less(this.items[r],this.items[m]))m=r;if(m===i)break;this.swap(i,m);i=m;}}
  set(id,cost){if(this.positions.has(id)){const i=this.positions.get(id);if(cost>=this.items[i].cost)return;this.items[i].cost=cost;this.up(i);}else{this.positions.set(id,this.size);this.items.push({id,cost});this.up(this.size-1);}}
  pop(){if(!this.size)return null;const first=this.items[0], last=this.items.pop();this.positions.delete(first.id);if(this.size){this.items[0]=last;this.positions.set(last.id,0);this.down(0);}return first;}
  snapshot(){return this.items.map(x=>({...x})).sort((a,b)=>a.cost-b.cost||a.id-b.id);}
}
function buildGridGraph(rows,cols,terrain){
  if(!Number.isInteger(rows)||!Number.isInteger(cols)||rows<1||cols<1||terrain.length!==rows*cols)throw new Error('Invalid grid dimensions');
  if(terrain.some(w=>w!==null&&(!Number.isFinite(w)||w<0)))throw new Error('Weights must be finite, non-negative numbers');
  return terrain.map((w,i)=>{if(w===null)return [];const r=Math.floor(i/cols),c=i%cols;return [[r-1,c],[r+1,c],[r,c-1],[r,c+1]].filter(([y,x])=>y>=0&&y<rows&&x>=0&&x<cols).map(([y,x])=>y*cols+x).filter(j=>terrain[j]!==null).map(j=>({to:j,weight:terrain[j]}));});
}
function dijkstra(graph,start,end,{trace=true}={}){
  const n=graph.length;if(!Number.isInteger(start)||!Number.isInteger(end)||start<0||end<0||start>=n||end>=n)throw new Error('Invalid endpoint');
  for(const edges of graph)for(const e of edges)if(!Number.isInteger(e.to)||e.to<0||e.to>=n||!Number.isFinite(e.weight)||e.weight<0)throw new Error('Invalid weighted edge');
  const dist=Array(n).fill(Infinity),prev=Array(n).fill(-1),settled=Array(n).fill(false),heap=new MinHeap(),frames=[];let visited=0,relaxations=0;
  function record(kind,active=-1,edge=-1,path=[]){if(trace)frames.push({kind,active,edge,path:[...path],dist:[...dist],settled:[...settled],queue:heap.snapshot(),visited,relaxations});}
  dist[start]=0;heap.set(start,0);record('init',start);
  while(heap.size){const {id:u}=heap.pop();settled[u]=true;visited++;record('settle',u);if(u===end)break;
    for(const {to:v,weight} of graph[u]){if(settled[v])continue;relaxations++;const candidate=dist[u]+weight;if(candidate<dist[v]){dist[v]=candidate;prev[v]=u;heap.set(v,candidate);record('relax',u,v);}else record('check',u,v);}
  }
  const path=[];if(settled[end]){for(let p=end;p!==-1;p=prev[p])path.push(p);path.reverse();let partial=[];for(const p of path){partial.push(p);record('path',p,-1,partial);}}
  record(path.length?'done':'unreachable',end,-1,path);
  return {distance:settled[end]?dist[end]:Infinity,path,visited,relaxations,frames};
}
const api={MinHeap,buildGridGraph,dijkstra};if(typeof module==='object'&&module.exports)module.exports=api;else root.RouteLab=api;
})(typeof globalThis!=='undefined'?globalThis:this);
