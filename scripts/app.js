(function(){
'use strict';
const $=id=>document.getElementById(id), {buildGridGraph,dijkstra}=RouteLab;
let rows=13,cols=23,terrain,start,end,tool='wall',cells=[],result=null,index=-1,timer=null,dragging=false,dragValue=null,seen=new Set(),lastAnnouncement='';
const grid=$('grid'), $play=$('play');
function label(i){return '('+(Math.floor(i/cols)+1)+','+(i%cols+1)+')';}
function initialize(r,c){stop();rows=r;cols=c;terrain=Array(r*c).fill(1);start=Math.floor(r/2)*c+Math.floor(c/5);end=Math.floor(r/2)*c+Math.floor(c*4/5);build();reset();}
function build(){grid.style.gridTemplateColumns='repeat('+cols+',minmax(0,1fr))';grid.style.setProperty('--grid-min',cols*17+'px');grid.replaceChildren();cells=terrain.map((_,i)=>{const b=document.createElement('button');b.type='button';b.className='cell';b.dataset.index=i;b.tabIndex=0;grid.append(b);return b;});$('gridCaption').textContent=rows+' × '+cols+' · '+terrain.length+' cells';}
function stop(){if(timer!==null){clearTimeout(timer);timer=null;}}
function reset(){stop();result=null;index=-1;render();}
function trace(){result=dijkstra(buildGridGraph(rows,cols,terrain),start,end);index=0;}
function current(){return result&&result.frames[index];}
function describe(f){if(!f)return ['Ready to explore.','Draw walls and weights, or move the start and target. Press Visualize to begin.',-1];
  switch(f.kind){case 'init':return ['Initialize source distance to 0.','Start '+label(start)+' enters the min-heap.',0];case 'settle':return ['Extract '+label(f.active)+' at cost '+f.dist[f.active]+'.','Settled '+label(f.active)+' — its shortest distance is finalized.',1];case 'relax':return ['Relax '+label(f.active)+' → '+label(f.edge)+'.','Improved distance of '+label(f.edge)+' to '+f.dist[f.edge]+'.',3];case 'check':return ['Check '+label(f.active)+' → '+label(f.edge)+'.','Existing distance is already better or equal.',2];case 'path':return ['Recover shortest path.','Following predecessor links from source to target.',5];case 'done':return ['Shortest path found!','Total cost '+result.distance+' across '+(result.path.length-1)+' edges.',5];case 'unreachable':return ['No route exists.','The priority queue is empty; the target is unreachable.',4];}}
function render(){const f=current(),pathSet=new Set(f?f.path:[]);for(let i=0;i<cells.length;i++){const b=cells[i],classes=['cell'];let text='';if(terrain[i]===null)classes.push('wall');else if(terrain[i]>1){classes.push('weighted');text=terrain[i];}if(f&&terrain[i]!==null){if(f.settled[i])classes.push('visited');else if(Number.isFinite(f.dist[i]))classes.push('frontier');if(pathSet.has(i))classes.push('path');if(i===f.active||i===f.edge)classes.push('active');}if(i===start){classes.push('start');text='S';}if(i===end){classes.push('end');text='T';}b.className=classes.join(' ');b.textContent=text;b.title=label(i)+' · '+(i===start?'Start':i===end?'Target':terrain[i]===null?'Wall':'Weight '+terrain[i])+(f&&Number.isFinite(f.dist[i])?' · Distance '+f.dist[i]:'');b.setAttribute('aria-label',b.title);}
  $('visited').textContent=f?f.visited:0;$('relaxed').textContent=f?f.relaxations:0;$('heap').textContent=f?f.queue.length:0;$('cost').textContent=f&&f.settled[end]?f.dist[end]:f&&f.kind==='unreachable'?'∞':'—';$('length').textContent=f&&f.settled[end]?result.path.length-1:'—';
  const [op,status,line]=describe(f);$('operation').textContent=op;if(status!==lastAnnouncement){$('status').textContent=status;lastAnnouncement=status;}
  [...$('pseudo').children].forEach((li,i)=>li.classList.toggle('active',i===line));
  $('queue').replaceChildren();if(f&&f.queue.length){for(const q of f.queue.slice(0,24)){const s=document.createElement('span');s.textContent=label(q.id)+' : '+q.cost;$('queue').append(s);}if(f.queue.length>24){const s=document.createElement('span');s.textContent='+'+(f.queue.length-24)+' more';$('queue').append(s);}}else{const s=document.createElement('span');s.className='muted';s.textContent='Empty';$('queue').append(s);}
  const max=result?result.frames.length-1:0;$('progress').max=max;$('progress').value=Math.max(0,index);$('progress').disabled=!result;$('step').textContent=result?(index+1)+' / '+result.frames.length:'0 / 0';$('back').disabled=!result||index<=0;$('next').disabled=!!result&&index>=max;$play.textContent=timer!==null?'Ⅱ Pause':result&&index===max?'↻ Replay':result?'▶ Resume':'▶ Visualize';}
function next(){stop();if(!result)trace();else index=Math.min(index+1,result.frames.length-1);render();}
function back(){stop();if(result)index=Math.max(0,index-1);render();}
function schedule(){const speed=Number($('speed').value);timer=setTimeout(()=>{if(index<result.frames.length-1)index++;if(index===result.frames.length-1){timer=null;render();return;}schedule();render();},Math.max(6,140/speed));}
function toggle(){if(timer!==null){stop();render();return;}if(!result||index===result.frames.length-1)trace();if(index<result.frames.length-1)schedule();render();}
function paint(i){if(seen.has(i)||i<0||i>=terrain.length)return;seen.add(i);if(tool==='start'||tool==='end'){if(i===start||i===end)return;terrain[i]=1;if(tool==='start')start=i;else end=i;}else{if(i===start||i===end)return;terrain[i]=dragValue;}if(result){stop();result=null;index=-1;}render();}
function begin(i){seen=new Set();if(tool==='wall')dragValue=terrain[i]===null?1:null;else if(tool==='weight')dragValue=Number($('weight').value);else dragValue=1;paint(i);}
grid.addEventListener('pointerdown',e=>{const b=e.target.closest('.cell');if(!b||e.button!==0)return;e.preventDefault();dragging=true;begin(Number(b.dataset.index));});
grid.addEventListener('pointermove',e=>{if(!dragging||tool==='start'||tool==='end')return;const t=document.elementFromPoint(e.clientX,e.clientY);const b=t&&t.closest('.cell');if(b&&grid.contains(b))paint(Number(b.dataset.index));});
window.addEventListener('pointerup',()=>dragging=false);window.addEventListener('pointercancel',()=>dragging=false);
grid.addEventListener('click',e=>{const b=e.target.closest('.cell');if(b&&e.detail===0)begin(Number(b.dataset.index));});
document.querySelectorAll('[data-tool]').forEach(b=>b.addEventListener('click',()=>{tool=b.dataset.tool;document.querySelectorAll('[data-tool]').forEach(x=>x.setAttribute('aria-pressed',String(x===b)));}));
$play.addEventListener('click',toggle);$('next').addEventListener('click',next);$('back').addEventListener('click',back);$('reset').addEventListener('click',reset);
$('progress').addEventListener('input',e=>{stop();index=Number(e.target.value);render();});$('speed').addEventListener('change',()=>{if(timer!==null){stop();schedule();render();}});
$('clear').addEventListener('click',()=>{terrain.fill(1);reset();});
$('random').addEventListener('click',()=>{terrain=terrain.map((_,i)=>i===start||i===end?1:Math.random()<.19?null:Math.random()<.21?5:1);reset();});
$('size').addEventListener('change',e=>initialize(...e.target.value.split(',').map(Number)));
$('theme').addEventListener('click',()=>{const light=document.documentElement.dataset.theme!=='light';document.documentElement.dataset.theme=light?'light':'dark';$('theme').textContent=light?'☀':'☾';try{localStorage.setItem('routelab-theme',light?'light':'dark');}catch(_){}});
try{if(localStorage.getItem('routelab-theme')==='light'){document.documentElement.dataset.theme='light';$('theme').textContent='☀';}}catch(_){}
document.addEventListener('keydown',e=>{if(['INPUT','SELECT','BUTTON','TEXTAREA','A'].includes(e.target.tagName)||e.altKey||e.ctrlKey||e.metaKey)return;if(e.code==='Space'){e.preventDefault();toggle();}else if(e.key==='ArrowRight'){e.preventDefault();next();}else if(e.key==='ArrowLeft'){e.preventDefault();back();}else if(e.key.toLowerCase()==='r')reset();});
initialize(rows,cols);
})();
