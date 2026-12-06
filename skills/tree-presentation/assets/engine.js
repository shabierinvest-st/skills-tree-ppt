/* Tree presentation engine. One tree; each tab starts at its own branch.
   Desktop: the tree grows to the right, pans and zooms. Phone: it grows downward.
   No dependencies and no network. build.py inlines this file and the data. */
(function(){
'use strict';
const DATA=JSON.parse(document.getElementById('tree-data').textContent);
const U=DATA.ui;
const $=function(s,r){return(r||document).querySelector(s)};
const $$=function(s,r){return Array.prototype.slice.call((r||document).querySelectorAll(s))};
const byId=function(id){return document.getElementById(id)};
const esc=function(s){return String(s).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/"/g,'&quot;')};
const row=function(a,b){return'<div><dt>'+a+'</dt><dd>'+b+'</dd></div>'};
const li=function(a){return'<ul>'+a.map(function(x){return'<li>'+x+'</li>'}).join('')+'</ul>'};
const tg=function(x){return' <span class="tag">'+x+'</span>'};
const num=function(v){try{return v.toLocaleString(DATA.lang,{maximumFractionDigits:v%1?1:0})}catch(e){return String(v)}};

/* ---------- Content: give every node an id, a parent and a list of kids ---------- */
const ROOT=DATA.root,TIX={};let nid=0;
(function reg(n,p){n.id='n'+(nid++);n.p=p;n.kids=n.kids||[];TIX[n.id]=n;n.kids.forEach(function(k){reg(k,n)})})(ROOT,null);
const SC={};DATA.tabs.forEach(function(t){SC[t.id]={r:t.i<0?ROOT:ROOT.kids[t.i],f:null,op:true,all:false}});

const bars=function(b){
 const rows=b.rows||[],max=b.max||Math.max.apply(null,rows.map(function(r){return r[1]}).concat([1]));
 return'<div class="bars">'+rows.map(function(r){const w=Math.max(0,Math.min(100,r[1]/max*100));return'<div class="barrow'+(r[2]?' hl':'')+'"><span>'+r[0]+'</span><div><i style="width:'+w.toFixed(1)+'%"></i></div><b>'+(r[3]!=null?r[3]:num(r[1])+(b.unit||''))+'</b></div>'}).join('')+'</div>';
};
const extra=function(n){const r=n.r||[];return(n.l?li(n.l):'')+(n.bars?bars(n.bars):'')+(n.html||'')+(r.length?'<dl class="facts'+(n.wideLabels?' dw':'')+'">'+r.map(function(x){return row(x[0],x[1])}).join('')+'</dl>':'')+(n.n?'<p class="note">'+n.n+'</p>':'')+(n.src?'<p class="src">'+n.src+'</p>':'')};
const why=function(n){return(n.y||'')+(n.tag?tg(n.tag):'')};
const details=function(n){return(n.w?'<h4>'+U.what+'</h4><p>'+n.w+'</p>':'')+(n.y||n.tag?'<h4>'+U.why+'</h4><p>'+why(n)+'</p>':'')+extra(n)};

/* ---------- Drawing: one tree that moves to the tab on show ---------- */
const box=byId('treebox'),tw=byId('tree'),world=byId('tworld'),svg=byId('tsvg'),layer=byId('tnodes');
let ts=null,R=ROOT,cur='';
const cam={x:0,y:0,s:1};let vis=[],raf=0,firstDraw=true;
const still=function(){return document.hidden||window.matchMedia('(prefers-reduced-motion: reduce)').matches};
const wide=function(){return tw.clientWidth>=760};
const par=function(n){return n===R?null:n.p};
const dd=function(n){return n.dv};
const chainOf=function(n){const a=[];while(n){a.unshift(n);n=par(n)}return a};
const isStart=function(){return!ts.f&&!ts.all};
const isFoc=function(n){return n===ts.f&&!ts.all};
function openSet(){
 const o=[];
 if(ts.all){
  /* Open one level at a time while everything still fits */
  let lev=[R],n=1;const MAX=48;
  while(lev.length){
   const kids=[];lev.forEach(function(x){kids.push.apply(kids,x.kids)});
   if(!kids.length||n+kids.length>MAX)break;
   o.push.apply(o,lev);n+=kids.length;lev=kids;
  }
  o.slice().forEach(function(x){const c=x.kids[0];if(x.kids.length===1&&o.indexOf(c)<0&&n+c.kids.length<=MAX){o.push(c);n+=c.kids.length}});
  return o;
 }
 if(!ts.f)return o;
 chainOf(ts.f).forEach(function(n){if(n!==ts.f||ts.op)o.push(n)});
 if(ts.op&&ts.f.kids.length===1)o.push(ts.f.kids[0]);
 return o;
}
function nodeHtml(n){
 const foc=isFoc(n),start=isStart(),op=n.op&&n.kids.length>0;
 let h='<button type="button" class="tnb" data-tn="'+n.id+'"'+(n.kids.length?' aria-expanded="'+op+'"':' aria-pressed="'+foc+'"')+'><span class="tt">'+esc(n.t)+'</span>'+(n===R?(start?'<span class="ts">'+U.clickHere+'</span>':''):n.s?'<span class="ts">'+n.s+'</span>':'')+(n.kids.length&&!start?'<span class="tp" aria-hidden="true">'+(op?'–':'+')+'</span>':'')+'</button>';
 if(foc)h+='<div class="tdet">'+details(n)+'</div>';
 return h;
}
function listVis(){const o=openSet(),v=[];(function walk(n,d){v.push(n);n.dv=d;n.op=o.indexOf(n)>=0;n.vk=n.op?n.kids:[];n.vk.forEach(function(k){walk(k,d+1)})})(R,0);return v}
function widthOf(n){
 const d=dd(n);
 if(!wide())return isStart()?200:tw.clientWidth-24-Math.min(d,4)*14;
 return isStart()?210:isFoc(n)?Math.min(tw.clientWidth-60,n.width||(n.big?470:370)):ts.all?236:d===0?220:d===1?250:255;
}
function layout(){
 const chain=ts.f&&!ts.all?chainOf(ts.f):[];
 vis.forEach(function(n){
  if(!n.el)n.el=document.createElement('div');
  n.el.className='tn d'+Math.min(dd(n),3)+(isFoc(n)?' foc':'')+(n.hl?' hl':'')+(isStart()?' start':'')+(ts.all?' mini':'')+(chain.indexOf(n)>=0?' path':'');
  const h=nodeHtml(n);
  if(n.h0!==h){const had=n.el.contains(document.activeElement);n.el.innerHTML=h;n.h0=h;if(had)$('.tnb',n.el).focus({preventScroll:true})}
  n.ww=widthOf(n);n.el.style.width=n.ww+'px';
 });
 /* Keep the page order in tree order, so the keyboard follows the tree */
 let prev=null;vis.forEach(function(n){const want=prev?prev.nextSibling:layer.firstChild;if(n.el!==want)layer.insertBefore(n.el,want);prev=n.el});
 vis.forEach(function(n){n.hh=n.el.offsetHeight});
 if(!wide()){
  let y=14;vis.forEach(function(n){n.tx=isStart()?(tw.clientWidth-n.ww)/2:12+Math.min(dd(n),4)*14;n.ty=isStart()?28:y;n.side=1;y+=n.hh+10});
  return isStart()?260:y+6;
 }
 const gap=function(n){return ts.all?7:dd(n)<1?14:10};
 function block(n){let s=0;n.vk.forEach(function(k,i){s+=block(k)+(i?gap(n):0)});n.ks=s;n.blk=Math.max(n.hh,s);return n.blk}
 function put(n,y0){n.ty=y0+(n.blk-n.hh)/2;let y=y0+(n.blk-n.ks)/2;n.vk.forEach(function(k){put(k,y);y+=k.blk+gap(n)})}
 block(R);
 const widest=function(ns){const m=[];(function walk(a){a.forEach(function(n){const d=dd(n);m[d]=Math.max(m[d]||0,n.ww);walk(n.vk)})})(ns);return m};
 if(ts.all){
  /* Two sides, as even in height as possible */
  const ks=R.vk,sum=function(a){return a.reduce(function(s,k){return s+k.blk+16},0)};let cut=1,best=1e9;
  for(let i=1;i<=ks.length;i++){const m=Math.max(sum(ks.slice(0,i)),sum(ks.slice(i)));if(m<best){best=m;cut=i}}
  [ks.slice(0,cut),ks.slice(cut)].forEach(function(side,si){
   let s=0;side.forEach(function(k,i){s+=k.blk+(i?16:0)});
   let y=-s/2;side.forEach(function(k){put(k,y);y+=k.blk+16});
   const m=widest(side),off=[0,R.ww/2+50];for(let d=2;d<m.length;d++)off[d]=off[d-1]+m[d-1]+44;
   (function walk(a){a.forEach(function(n){const d=dd(n);n.side=si?-1:1;n.tx=si?-off[d]-n.ww:off[d];walk(n.vk)})})(side);
  });
  R.tx=-R.ww/2;R.ty=-R.hh/2;R.side=1;
 }else{
  put(R,0);
  const m=widest([R]),x=[0];for(let d=1;d<m.length;d++)x[d]=x[d-1]+m[d-1]+84;
  vis.forEach(function(n){n.tx=x[dd(n)];n.side=1});
 }
 return 0;
}
function bbox(ns){let a=1e9,b=1e9,c=-1e9,d=-1e9;ns.forEach(function(n){a=Math.min(a,n.tx);b=Math.min(b,n.ty);c=Math.max(c,n.tx+n.ww);d=Math.max(d,n.ty+n.hh)});return[a,b,c,d]}
function fitS(ns){const b=bbox(ns),m=30;return Math.min((tw.clientWidth-2*m)/(b[2]-b[0]),(tw.clientHeight-2*m)/(b[3]-b[1]))}
function camera(){
 if(!wide())return{x:0,y:0,s:1};
 let set=[];
 if(ts.all)set=vis;else if(!ts.f)set=[R];
 else{
  const p=par(ts.f);
  (function walk(n){set.push(n);n.vk.forEach(walk)})(ts.f);
  if(p){[[p],p.vk,par(p)?[par(p)]:[]].forEach(function(t){const x=set.concat(t);if(fitS(x)>=.84)set=x})}
 }
 const s=Math.max(ts.all?0.3:0.6,Math.min(fitS(set),1.08)),b=bbox(set);
 let y=(tw.clientHeight-(b[1]+b[3])*s)/2;
 if(ts.f&&!ts.all&&(b[3]-b[1])*s>tw.clientHeight-20)y=Math.min(20-ts.f.ty*s,tw.clientHeight/2-(ts.f.ty+ts.f.hh/2)*s);
 return{x:(tw.clientWidth-(b[0]+b[2])*s)/2,y:y,s:s};
}
function drawLinks(){
 let h='';const phone=!wide(),chain=ts.f&&!ts.all?chainOf(ts.f):[];
 vis.forEach(function(n){
  const p=par(n);if(!p)return;
  let d;
  if(phone)d='M'+(p.cx+7)+' '+(p.cy+p.hh)+'V'+(n.cy+26)+'H'+n.cx;
  else{
   const r=n.side>0,x0=r?p.cx+p.ww-2:p.cx+2,y0=p.cy+p.hh/2,x1=r?n.cx:n.cx+n.ww,y1=n.cy+n.hh/2,mx=(x0+x1)/2;
   d='M'+x0.toFixed(1)+' '+y0.toFixed(1)+'C'+mx.toFixed(1)+' '+y0.toFixed(1)+' '+mx.toFixed(1)+' '+y1.toFixed(1)+' '+x1.toFixed(1)+' '+y1.toFixed(1);
  }
  h+='<path d="'+d+'"'+(chain.indexOf(n)>=0?' class="act"':'')+' style="stroke-width:'+(phone?2:[0,9,6,4][dd(n)]||3)+';opacity:'+n.cs.toFixed(2)+'"/>';
 });
 svg.innerHTML=h;
}
function paint(){
 vis.forEach(function(n){n.el.style.transform='translate('+n.cx.toFixed(1)+'px,'+n.cy.toFixed(1)+'px) scale('+n.cs.toFixed(3)+')';n.el.style.opacity=n.cs<1?n.cs.toFixed(2):''});
 world.style.transform='translate('+cam.x.toFixed(1)+'px,'+cam.y.toFixed(1)+'px) scale('+cam.s.toFixed(4)+')';
 drawLinks();
}
const drop=function(n){if(!n.el)return;n.el.remove();n.el=null;n.h0=null;n.cx=undefined};
function renderTree(scroll){
 if(!tw.clientWidth)return;
 const old=vis;vis=listVis();
 old.forEach(function(n){if(vis.indexOf(n)<0)drop(n)});
 tw.classList.toggle('phone',!wide());
 const total=layout();
 tw.style.height=wide()?'':total+'px';
 /* A tall box or many branches gets a taller area */
 if(wide()&&!isStart()){const b=bbox(vis),need=Math.ceil(ts.all?Math.min(1300,(b[3]-b[1])*Math.min(.8,(tw.clientWidth-60)/(b[2]-b[0]))+60):Math.max(ts.f.hh*.95+46,Math.min(820,ts.f.blk*.8+60)));if(need>tw.clientHeight)tw.style.height=need+'px'}
 vis.forEach(function(n){
  if(n.cx===undefined){const p=par(n);n.cs=.15;if(p&&p.cx!==undefined){n.cx=wide()?(n.side>0?p.cx+p.ww*.8:p.cx-n.ww*.8):n.tx;n.cy=p.cy+p.hh/2-n.hh/2}else{n.cx=n.tx;n.cy=n.ty}}
  n.ox=n.cx;n.oy=n.cy;n.os=n.cs});
 const c1=camera(),c0={x:cam.x,y:cam.y,s:cam.s};
 crumbs();
 cancelAnimationFrame(raf);
 const end=function(){vis.forEach(function(n){n.cx=n.tx;n.cy=n.ty;n.cs=1});cam.x=c1.x;cam.y=c1.y;cam.s=c1.s;paint()};
 if(firstDraw||still()){firstDraw=false;end()}
 else{
  const t0=performance.now(),D=520;
  (function step(t){
   const k=Math.min(1,Math.max(0,(t-t0)/D)),e=1-Math.pow(1-k,3);
   if(k>=1)return end();
   vis.forEach(function(n){n.cx=n.ox+(n.tx-n.ox)*e;n.cy=n.oy+(n.ty-n.oy)*e;n.cs=n.os+(1-n.os)*e});
   cam.x=c0.x+(c1.x-c0.x)*e;cam.y=c0.y+(c1.y-c0.y)*e;cam.s=c0.s+(c1.s-c0.s)*e;
   paint();raf=requestAnimationFrame(step);
  })(t0);
 }
 if(scroll&&!wide()&&ts.f)window.scrollTo({top:Math.max(0,tw.getBoundingClientRect().top+window.scrollY+ts.f.ty-$('nav').offsetHeight-12),behavior:still()?'auto':'smooth'});
}
function crumbs(){
 const c=ts.f?chainOf(ts.f):[];
 byId('tcrumb').innerHTML=ts.all?U.allHint:!c.length?U.startHere:c.map(function(n,i){return i<c.length-1?'<button type="button" data-tc="'+n.id+'">'+esc(n.t)+'</button>':'<b>'+esc(n.t)+'</b>'}).join('<span aria-hidden="true">›</span>');
 byId('tBack').disabled=isStart();byId('tReset').disabled=isStart();
 byId('tAll').textContent=ts.all?U.step:U.all;
}
/* Switch tab: the same tree, but it starts at the tab's own branch */
function mount(id){
 if(id!==cur){
  cancelAnimationFrame(raf);vis.forEach(drop);vis=[];
  cur=id;ts=SC[id];R=ts.r;const sec=byId(id);sec.insertBefore(box,sec.firstChild);firstDraw=true;
 }
 renderTree();
}
function openT(n){ts.all=false;ts.f=n;ts.op=true;renderTree(true)}
function backT(){if(ts.all)ts.all=false;else{ts.f=ts.f?par(ts.f):null;ts.op=true}renderTree(true)}
let moved=false,drag=null;
tw.addEventListener('click',function(e){
 if(moved)return;
 const b=e.target.closest('[data-tn]');if(!b)return;
 const n=TIX[b.dataset.tn];
 if(!isFoc(n))openT(n);else if(n.kids.length){ts.op=!ts.op;renderTree(true)}else backT();
});
byId('tcrumb').addEventListener('click',function(e){const b=e.target.closest('[data-tc]');if(b)openT(TIX[b.dataset.tc])});
byId('tAll').addEventListener('click',function(){ts.all=!ts.all;if(!ts.all&&!ts.f){ts.f=R;ts.op=true}renderTree()});
byId('tBack').addEventListener('click',backT);
byId('tReset').addEventListener('click',function(){ts.all=false;ts.f=null;renderTree()});
tw.addEventListener('keydown',function(e){if(e.key==='Escape'&&!isStart()){backT();const n=ts.f||R;if(n.el)$('.tnb',n.el).focus({preventScroll:true})}});
/* Keyboard: keep the focused box in view */
tw.addEventListener('scroll',function(){tw.scrollTop=0;tw.scrollLeft=0});
tw.addEventListener('focusin',function(e){
 if(!wide()||!e.target.matches('.tnb:focus-visible'))return;
 const r=e.target.getBoundingClientRect(),t=tw.getBoundingClientRect();
 const dx=r.left<t.left?t.left-r.left+20:r.right>t.right?t.right-r.right-20:0,dy=r.top<t.top?t.top-r.top+20:r.bottom>t.bottom?t.bottom-r.bottom-20:0;
 if(dx||dy){cam.x+=dx;cam.y+=dy;paint()}
});
function zoom(f){const s=Math.max(.3,Math.min(1.8,cam.s*f)),cx=tw.clientWidth/2,cy=tw.clientHeight/2;cam.x=cx-(cx-cam.x)*s/cam.s;cam.y=cy-(cy-cam.y)*s/cam.s;cam.s=s;paint()}
byId('tIn').addEventListener('click',function(){zoom(1.25)});
byId('tOut').addEventListener('click',function(){zoom(.8)});
tw.addEventListener('pointerdown',function(e){if(!wide()||e.button||e.target.closest('a,.tdet'))return;drag={x:e.clientX,y:e.clientY,cx:cam.x,cy:cam.y,id:e.pointerId};moved=false});
window.addEventListener('pointermove',function(e){if(!drag||e.pointerId!==drag.id)return;const dx=e.clientX-drag.x,dy=e.clientY-drag.y;if(!moved&&Math.abs(dx)+Math.abs(dy)<6)return;moved=true;tw.classList.add('drag');cam.x=drag.cx+dx;if(e.pointerType!=='touch')cam.y=drag.cy+dy;paint()});
window.addEventListener('pointerup',function(){if(!drag)return;drag=null;tw.classList.remove('drag');setTimeout(function(){moved=false},0)});
window.addEventListener('pointercancel',function(){drag=null;moved=false;tw.classList.remove('drag')});
let lastW=0;window.addEventListener('resize',function(){if(tw.clientWidth&&tw.clientWidth!==lastW){lastW=tw.clientWidth;firstDraw=true;renderTree()}});

/* ---------- Print: each tab prints its branch as a table. The overview shows two levels. ---------- */
function printTrees(){
 DATA.tabs.forEach(function(t){
  const r=SC[t.id].r,top=t.i<0&&DATA.tabs.length>1;
  const f=function(n,d){return'<tr><td style="padding-left:'+(10+12*d)+'px">'+esc(n.t)+(n.s?'<br><span class="cap">'+n.s+'</span>':'')+'</td><td>'+(n.w||'')+extra(n)+'</td><td>'+why(n)+'</td></tr>'+(top&&d>0?'':n.kids.map(function(x){return f(x,d+1)}).join(''))};
  const out=byId('pr-'+t.id);if(!out)return;
  out.innerHTML=(r.w?'<p>'+r.w+'</p>':'')+(r.y||r.tag?'<p><b>'+U.whyShort+'</b> '+why(r)+'</p>':'')+extra(r)+(r.kids.length?'<table><thead><tr><th>'+U.colBranch+'</th><th>'+U.what+'</th><th>'+U.why+'</th></tr></thead><tbody>'+r.kids.map(function(x){return f(x,0)}).join('')+'</tbody></table>':'');
 });
}
printTrees();
window.addEventListener('afterprint',function(){renderTree()});

/* ---------- Tabs, with a plain #name in the address for each ---------- */
const navBtns=$$('nav [data-tab]');
const ids=navBtns.map(function(b){return b.dataset.tab});
function show(id,user){
 if(ids.indexOf(id)<0)id=ids[0];
 if(user){const y=$('main').offsetTop;if(window.scrollY>y){try{window.scrollTo({top:y,behavior:'instant'})}catch(e){window.scrollTo(0,y)}}}
 navBtns.forEach(function(b){const on=b.dataset.tab===id;b.classList.toggle('active',on);b.setAttribute('aria-current',on?'page':'false');if(on){const n=$('nav');n.scrollLeft=Math.max(0,b.offsetLeft-n.offsetLeft-(n.clientWidth-b.offsetWidth)/2)}});
 $$('.section').forEach(function(s){s.classList.toggle('active',s.id===id)});
 mount(id);
}
function go(id){if(location.hash==='#'+id){show(id,true)}else{location.hash=id}}
navBtns.forEach(function(b){b.addEventListener('click',function(){go(b.dataset.tab)})});
$('nav').addEventListener('keydown',function(e){
 if(e.key!=='ArrowRight'&&e.key!=='ArrowLeft')return;
 const i=navBtns.indexOf(document.activeElement);if(i<0)return;
 const j=(i+(e.key==='ArrowRight'?1:-1)+navBtns.length)%navBtns.length;
 navBtns[j].focus();go(navBtns[j].dataset.tab);e.preventDefault();
});
window.addEventListener('hashchange',function(){show(decodeURIComponent(location.hash.slice(1)),true)});
show(decodeURIComponent(location.hash.slice(1)));
})();
