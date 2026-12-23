(function(root){
'use strict';
const {MinHeap,buildGridGraph}=typeof module==='object'&&module.exports?require('./dijkstra.js'):root.RouteLab;
function search(graph,start,end,{algorithm='dijkstra',heuristic=()=>0,trace=true}={}){
 const n=graph.length;if(!['dijkstra','astar','bfs'].includes(algorithm)||!Number.isInteger(start)||!Number.isInteger(end)||start<0||end<0||start>=n||end>=n)throw Error('Invalid search');
 for(const edges of graph)for(const e of edges)if(!Number.isInteger(e.to)||e.to<0||e.to>=n||!Number.isFinite(e.weight)||e.weight<0)throw Error('Invalid edge');
 const dist=Array(n).fill(Infinity),score=Array(n).fill(Infinity),prev=Array(n).fill(-1),settled=Array(n).fill(false),heap=new MinHeap(),frames=[],fifo=[];let head=0,visited=0,relaxations=0;
 const size=()=>algorithm==='bfs'?fifo.length-head:heap.size;
 const push=(id,value)=>algorithm==='bfs'?fifo.push({id,cost:value}):heap.set(id,value);
 const pop=()=>algorithm==='bfs'?fifo[head++]:heap.pop();
 const priority=(v)=>algorithm==='astar'?dist[v]+heuristic(v):score[v];
 function record(kind,active=-1,edge=-1,path=[],meta=null){if(trace)frames.push({kind,active,edge,path:[...path],dist:[...dist],prev:[...prev],settled:[...settled],queue:algorithm==='bfs'?fifo.slice(head).map(x=>({...x})):heap.snapshot(),visited,relaxations,meta});}
 dist[start]=0;score[start]=0;push(start,priority(start));record('init',start);
 while(size()){const {id:u}=pop();settled[u]=true;visited++;record('settle',u);if(u===end)break;
 for(const {to:v,weight} of graph[u]){if(settled[v])continue;relaxations++;const candidate=dist[u]+weight,trial=algorithm==='bfs'?score[u]+1:candidate,old=dist[v];if(trial<score[v]){score[v]=trial;dist[v]=candidate;prev[v]=u;push(v,priority(v));record('relax',u,v,[],{candidate,old,weight,trial});}else record('check',u,v,[],{candidate,old,weight,trial});}}
 const path=[];if(settled[end]){for(let p=end;p!==-1;p=prev[p])path.push(p);path.reverse();if(trace){const partial=[];for(const p of path){partial.push(p);record('path',p,-1,partial);}}}record(path.length?'done':'unreachable',end,-1,path);
 return {distance:settled[end]?dist[end]:Infinity,path,visited,relaxations,frames};
}
function parseNetwork(text,directed=false){
 const names=[],ids=new Map(),links=[],seen=new Set();function id(name){if(!/^[\w-]{1,12}$/.test(name))throw Error('Use 1–12 letters, digits, underscores or hyphens for vertex names.');if(!ids.has(name)){if(names.length>=28)throw Error('Maximum 28 vertices.');ids.set(name,names.length);names.push(name);}return ids.get(name);}
 for(const [i,raw] of text.split(/\r?\n/).entries()){const line=raw.trim();if(!line||line.startsWith('#'))continue;const p=line.split(/[\s,]+/);if(p.length===1){id(p[0]);continue;}if(p.length!==3)throw Error('Line '+(i+1)+': expected source, target, weight.');const u=id(p[0]),v=id(p[1]),w=Number(p[2]);if(u===v||!Number.isFinite(w)||w<0||w>9999)throw Error('Line '+(i+1)+': distinct vertices and a weight from 0 to 9999 required.');const key=directed?u+':'+v:[u,v].sort((a,b)=>a-b).join(':');if(seen.has(key))throw Error('Line '+(i+1)+': duplicate edge.');seen.add(key);links.push({u,v,w});if(links.length>100)throw Error('Maximum 100 edges.');}
 if(names.length<2)throw Error('Add at least two vertices.');const graph=names.map(()=>[]);for(const {u,v,w} of links){graph[u].push({to:v,weight:w});if(!directed)graph[v].push({to:u,weight:w});}return {names,links,graph,directed};
}
function gridHeuristic(rows,cols,terrain,end){const w=Math.min(...terrain.filter(x=>x!==null));const er=Math.floor(end/cols),ec=end%cols;return i=>(Math.abs(Math.floor(i/cols)-er)+Math.abs(i%cols-ec))*w;}
function presetGrid(rows,cols,type,start,end,rand=Math.random){const n=rows*cols,t=Array(n).fill(1);const idx=(r,c)=>r*cols+c;
 if(type==='demo'){const mid=Math.floor(rows/2),a=Math.floor(cols/5),b=Math.floor(cols*4/5);for(let c=a+2;c<b-1;c++)t[idx(mid,c)]=9;const wallCol=Math.floor(cols/2);for(let r=1;r<Math.max(2,mid-1);r++)t[idx(r,wallCol)]=null;for(let r=mid+3;r<rows-1;r++)t[idx(r,wallCol)]=null;for(let c=2;c<cols-2;c+=4)t[idx(Math.min(rows-1,mid+2),c)]=5;}
 else if(type==='random'){for(let i=0;i<n;i++)t[i]=rand()<.18?null:rand()<.23?5:1;}
 else if(type==='maze'){for(let c=2;c<cols-1;c+=3){const gap=1+Math.floor(rand()*(rows-2));for(let r=0;r<rows;r++)if(r!==gap)t[idx(r,c)]=null;}}
 else if(type==='unreachable'){const r=Math.floor(end/cols),c=end%cols;for(const [y,x] of [[r-1,c],[r+1,c],[r,c-1],[r,c+1]])if(y>=0&&y<rows&&x>=0&&x<cols&&idx(y,x)!==start)t[idx(y,x)]=null;}
 t[start]=1;t[end]=1;return t;
}
const api={search,parseNetwork,gridHeuristic,presetGrid,buildGridGraph};if(typeof module==='object'&&module.exports)module.exports=api;else root.RouteSearch=api;
})(typeof globalThis!=='undefined'?globalThis:this);
