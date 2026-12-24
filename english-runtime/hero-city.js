
(()=>{'use strict';
const host=document.querySelector('.hero-city');if(!host)return;const svg=host.querySelector('svg'),city=host.querySelector('#city'),characters=host.querySelector('#characters'),furnitureLayer=host.querySelector('#furniture'),routes=host.querySelector('#routes'),dot=host.querySelector('#dot'),seed=host.querySelector('#seed'),hint={textContent:''};
const NS='http://www.w3.org/2000/svg',ink='#252923',paper='#f5f3ed',colors=['#c7a43e','#ac5140','#718b93'];
const reduced=matchMedia('(prefers-reduced-motion: reduce)').matches;
let W=host.clientWidth,H=host.clientHeight,x=W*.60,y=H*.62,target={x,y},active=false,lastMove=0,lastGrow=0,lastDetail=0,lastStep=0,dist=0,order=[],blocks=[],people=[],retreat=false,retreatAt=0,exitTimer=0,phase=0,tick=0,street=[],streetTravel=0,lastPersonDistance=-220,erasing=null,furnishings=[],lastFurnitureDistance=-180; 
function copyBounds(){const a=host.querySelector('.hero-city-copy').getBoundingClientRect(),b=host.getBoundingClientRect();return {left:a.left-b.left,right:a.right-b.left,top:a.top-b.top,bottom:a.bottom-b.top}}
function el(tag,attrs={},parent){const n=document.createElementNS(NS,tag);for(const [k,v]of Object.entries(attrs))n.setAttribute(k,v);if(parent)parent.append(n);return n}
function path(d,parent,stroke=ink,width=1,fill='none'){return el('path',{d,stroke,'stroke-width':width,fill},parent)}
function rect(x,y,w,h,fill,parent){return el('rect',{x,y,width:w,height:h,fill},parent)}
function rnd(a,b){return a+Math.random()*(b-a)}
function record(n,type,data){order.push({n,type,data});if(order.length>330)startRetreat();return n}
function stamp(parent){const g=el('g',{class:'stamp'},parent);record(g,'shape');return g}
function resetSeed(){seed.setAttribute('d',`M ${W*.57} ${H*.62} h ${W*.03}`);dot.setAttribute('cx',x);dot.setAttribute('cy',y)}resetSeed();
function label(text,x,y,parent,size=7){const n=el('text',{x,y,fill:ink,'font-size':size,'font-family':'Arial, sans-serif','letter-spacing':1.4},parent);n.textContent=text;return n}
function overlapsBuilding(px,py,b){
return px+23>b.x-40&&px-23<b.x+b.w+56&&py+11>b.y-b.h-20&&py-44<b.y+50;
}
function furnitureOverlap(px,py,f){return px+23>f.x-(f.kind===3?100:34)&&px-23<f.x+(f.kind===3?100:34)&&py+11>f.y-59&&py-44<f.y+9}
function blocked(px,py){const t=copyBounds();if(px>t.right+20&&py<H-160)return true;return blocks.some(b=>b.alive&&overlapsBuilding(px,py,b))||furnishings.some(f=>furnitureOverlap(px,py,f))}
function building(px,py){
const cap=3;if(blocks.length>=cap)return false;
const kind=blocks.length,w=[64,106,82,112,58][kind],h=[174,69,112,94,156][kind];
const title=copyBounds();
function fits(a,c){
if(a<30||a+w>W-38||c-h<35||c>H-105)return false;
if(a<title.right+35&&a+w>title.left-25&&c-h<title.bottom+25&&c>title.top-25)return false;
if(blocks.some(b=>b.alive&&a<b.x+b.w+55&&a+w>b.x-55&&c-h<b.y+60&&c>b.y-b.h-60))return false;
if(people.some(p=>overlapsBuilding(p.px,p.py,{x:a,y:c,w,h}))||furnishings.some(f=>f.x+34>a-30&&f.x-34<a+w+40&&f.y+9>c-h-20&&f.y-59<c+40))return false;
return true;
}
const candidates=[];
for(let c=h+40;c<=H-110;c+=35)for(let a=35;a<=W-w-40;a+=30)if(fits(a,c))candidates.push({a,c,d:Math.hypot(a+w/2-px,c-py)});
if(!candidates.length)return false;
candidates.sort((a,b)=>a.d-b.d);px=candidates[0].a;py=candidates[0].c;
const g=stamp(city),b={x:px,y:py,w,h,kind,level:0,alive:true};blocks.push(b);order[order.length-1].data=b;order[order.length-1].type='building';
if(kind===0){
path(`M${px} ${py}V${py-h+12}h12v-12h38v12h14v${h-12}Z`,g,'none',0,colors[2]);
path(`M${px+49} ${py-h+1}v${h-1}M${px+2} ${py-h+17}h59M${px+16} ${py-h-3}h31`,g,ink,.8);
rect(px+50,py-h+17,13,h-17,paper,g);path(`M${px+64} ${py-h+17}V${py}`,g,ink,.7);
}else if(kind===1){
rect(px,py-h,w,h,paper,g);path(`M${px} ${py}v-${h}h${w}v${h}`,g,ink,.9);rect(px-3,py-h-4,w+6,5,colors[0],g);
rect(px+9,py-40,w-18,32,colors[2],g);path(`M${px+w*.56} ${py-40}v40M${px+10} ${py-8}h${w-20}`,g,ink,.8);
}else if(kind===3){
path(`M${px} ${py}v-${h-10}h15v-10h${w-30}v10h15v${h-10}Z`,g,ink,.8,colors[1]);
rect(px+10,py-34,w-20,34,ink,g);path(`M${px+16} ${py-h+5}h${w-32}m-6 5h-30`,g,paper,.8);
}else if(kind===4){
path(`M${px} ${py}v-${h-18}q${w/2} -36 ${w} 0v${h-18}Z`,g,ink,.8,paper);
rect(px+2,py-h+29,12,h-29,colors[0],g);path(`M${px+18} ${py-h+22}h${w-24}M${px+w-5} ${py-h+28}V${py}`,g,ink,.7);
}else{path(`M${px} ${py}v-${h}h${w}v${h}`,g,ink,.8,paper);rect(px+1,py-h+1,15,h-1,colors[1],g);path(`M${px+20} ${py-h+7}h${w-27}`,g,ink,.7);}
path(`M${px-14} ${py+1}h${w+36}`,g,ink,.8);detail(b);return true;
}
function detail(b){if(!b||!b.alive||b.level>=6)return;const g=stamp(city),l=b.level++,{x:a,y:c,w,h,kind}=b;
if(kind>=3&&l<2){
if(kind===3){if(l===0){rect(a-6,c-48,w+12,17,colors[0],g);label('C I N É M A',a+11,c-37,g,8);for(let i=0;i<8;i++)el('circle',{cx:a+i*15,cy:c-33,r:.9,fill:paper},g);}else{path(`M${a+29} ${c}v-27h54v27m-36-27v27m18-27v27`,g,paper,.7);rect(a+23,c-h+23,25,17,paper,g);rect(a+63,c-h+23,25,17,paper,g);}}
else{if(l===0){for(let row=0;row<5;row++)for(let col=0;col<2;col++)path(`M${a+24+col*15} ${c-h+37+row*17}v9h5v-9Z`,g,ink,.6);rect(a+w-3,c-h+39,15,59,colors[1],g);for(let i=0;i<5;i++)label('HOTEL'[i],a+w+1,c-h+49+i*10,g,7);}else{path(`M${a+23} ${c}v-21q10-14 20 0v21m-10-27v27`,g,ink,.8);path(`M${a+16} ${c-28}h34l-4-5H${a+20}Z`,g,ink,.5,colors[2]);}}
}
else if(l===0){if(kind===0){for(let row=0;row<7;row++)for(let col=0;col<3;col++)rect(a+9+col*12,c-h+27+row*16,3,9,(row+col)%5===0?colors[0]:paper,g)}else if(kind===1){label('CAFÉ / 08',a+17,c-h+16,g,7);path(`M${a+6} ${c-44}h${w-12}l-7 -9H${a+13}Z`,g,ink,.6,colors[1]);}else{rect(a+27,c-h+20,42,48,colors[0],g);el('circle',{cx:a+48,cy:c-h+40,r:11,fill:colors[1]},g);label('GALERIE',a+25,c-28,g,6);}}
else if(l===1){if(kind===0){rect(a+22,c-25,20,25,ink,g);path(`M${a+32} ${c-24}v23M${a+15} ${c-29}h35l-5 -5H${a+20}Z`,g,paper,.7,ink);label('17',a+25,c-39,g,8);}else if(kind===1){path(`M${a+65} ${c-37}v34m-4-30 1 25m-43-25-5 16`,g,paper,.7);rect(a+18,c-19,9,2,paper,g);path(`M${a+20} ${c-20}v-5h5v5m1-4q5 0 1 3`,g,paper,.7);}else{path(`M${a+30} ${c}v-18h29v18m-14-18v18`,g);path(`M${a+w+3} ${c}h19v-4h-15v-4h11v-4h-7`,g,ink,.8);}}
else if(l===2){path(`M${a-24} ${c+3}v-62q0-7 7-7h9m-9 3h10`,g,ink,.8);rect(a-17,c-67,9,2,colors[0],g);path(`M${a-38} ${c+12}h${w+84}m-34 6h23`,g,ink,.6);if(kind===0){rect(a+w+12,c-38,3,38,ink,g);rect(a+w+7,c-39,13,18,colors[0],g);label('M',a+w+9,c-27,g,8);}}
else if(l===3){if(kind===1){path(`M${a+w+14} ${c-13}h19m-10 0v14m-17-13v10h9m20-10v10h-9`,g,ink,.9);el('ellipse',{cx:a+w+23,cy:c-14,rx:11,ry:2,fill:ink},g);}else{path(`M${a+w+14} ${c}v-12h30v12m-33-16h36m-32 4v-4m28 4v-4`,g,ink,1);}}
else if(l===4){path(`M${a+8} ${c+6}h${w-16}m-8 3h8`,g,ink,.55);}
else{const captions=["17:42 / Before the last flight","17:46 / Time for a cup of coffee","17:51 / Stop for a painting","18:00 / Ten minutes before the opening","18:12 / There is a window waiting for you"];label(captions[kind],a-6,c+43,g,W<600?6:7);if(kind===1){path(`M${a+27} ${c-31}q-3-4 0-7m4 7q-3-4 0-7`,g,paper,.6);} }
}
function person(px,py,kind,routeIndex){if(people.length>=3)return;const outer=stamp(characters),g=el('g',{},outer),mode=kind%3,s=1.05;
g.setAttribute('transform',`translate(${px} ${py}) scale(${s})`);const facing=street[routeIndex]?.nx<px?-1:1;const pose=el('g',{transform:`scale(${facing} 1)`},g);
el('circle',{cx:1,cy:-34,r:2.4,fill:ink},pose);
path('M3 -35l2 2h-2',pose,ink,.7);
path(mode===2?'M-1 -30l-3 18h9L2 -30Z':'M-1 -30l-2 18h7L2 -30Z',pose,ink,.5,ink);
const legs=path('M-1 -12L-4 0M2 -12L5 0',pose,ink,1.2);
path(mode===2?'M0 -27l6 5 3 -8':mode===1?'M0 -27l6 9 7 -2':'M0 -27l-6 11M1 -27l6 10',pose,ink,1);
if(mode===0){path('M5 -16h7v7H5Zm2 0v-2h3v2',pose,ink,.7,colors[0]);path('M-3 -37h9m-7 0v-2h5v2',pose,ink,.8);}
if(mode===1){for(const cx of [-9,14])el('circle',{cx,cy:-1,r:8,fill:'none',stroke:ink,'stroke-width':.8},pose);path('M-9 -1l8 -12 7 12h-15m8-12h10l5 12M8 -13v-5h6M-4 -15h7',pose,ink,.8);}
if(mode===2){path('M0 -30l9 2 3 -2',pose,colors[1],1.7);}
people.push({outer,g,pose,facing,legs,px,py,s,mode,born:performance.now(),speed:kind===0?12:18,routeIndex,progress:0});
}
function streetFurniture(segment){
if(retreat||furnishings.length>=3||streetTravel-lastFurnitureDistance<175)return false;
const kind=furnishings.length,radius=kind===3?100:35,px=segment.nx,title=copyBounds();
for(const py of [segment.ny+72,segment.ny-24]){
if(px>title.right+20&&py<H-160)continue;
if(px<radius+12||px>W-radius-12||py<80||py>H-95)continue;
if(px+radius>title.left-25&&px-radius<title.right+25&&py+12>title.top-25&&py-60<title.bottom+25)continue;
if(blocks.some(b=>px+radius>b.x-40&&px-radius<b.x+b.w+56&&py+12>b.y-b.h-20&&py-60<b.y+50))continue;
if(furnishings.some(f=>Math.abs(px-f.x)<radius+(f.kind===3?100:35)+40&&Math.abs(py-f.y)<105)||people.some(p=>furnitureOverlap(p.px,p.py,{x:px,y:py,kind})))continue;
const g=stamp(furnitureLayer),anchor=el('g',{transform:`translate(${px} ${py})`},g),local=el('g',{},anchor);
if(kind===0){
path('M0 0v-40m0 18-9-9m9 2 10-11',local,ink,1.1);
path('M-4-53C-23-55-27-35-16-28C-30-14-8-10 0-18C11-8 28-21 17-32C28-48 8-61-4-53Z',local,'none',0,colors[2]);
path('M0-12v-28m0 11-9-8m9 2 8-9M-12 3h24',local,ink,.8);
}else if(kind===1){
path('M-25-12h50l-4 12h-42Z',local,ink,.7,colors[1]);path('M-21-10h42',local,ink,.6);
for(let i=0;i<5;i++){const xx=-17+i*8;path(`M${xx} -12v-${10+(i%2)*5}m0 6-4-3`,local,ink,.65);el('circle',{cx:xx,cy:-25-(i%2)*5,r:i%2?2.5:3.2,fill:i%2?colors[1]:colors[0]},local);}
}else if(kind===2){
path('M-26-22h52v9h-52Z',local,ink,.7,colors[0]);path('M-25-18h50M-28-9h56m-49 1v9m42-9v9m-44-23v14m46-14v14',local,ink,1);
}else if(kind===3){
path('M-31-8v-10l10-3 9-15h23l13 15 9 5v8Z',local,ink,.8,colors[2]);
path('M-16-22l7-11H8l10 11Z',local,ink,.65,paper);path('M0-33v11m-1 3v11m4-8h4',local,ink,.6);
for(const cx of [-19,21]){el('circle',{cx,cy:-7,r:5,fill:ink},local);el('circle',{cx,cy:-7,r:1.7,fill:paper},local);}rect(-30,-17,4,3,colors[0],local);rect(29,-14,3,3,colors[1],local);
}else{
path('M-10 0v-32q0-12 10-12t10 12V0Z',local,ink,.8,colors[1]);rect(-7,-30,14,3,ink,local);rect(-5,-19,10,8,paper,local);path('M-14 2h28m-10-39h9',local,ink,.8);
}
path(kind===3?'M-98 5h196':'M-32 5h64',anchor,ink,.45);if(kind===3)path('M-85 13h24m18 0h24m18 0h24m18 0h24',anchor,ink,.4);furnishings.push({x:px,y:py,kind,local,born:performance.now()});lastFurnitureDistance=streetTravel;return true;
}return false;
}
function streetPerson(segment){
if(people.length>=3||segment.x===segment.nx||streetTravel-lastPersonDistance<220)return;
const title=copyBounds();
if(segment.x<title.right+20&&segment.x>title.left-20&&segment.y<title.bottom+45&&segment.y>title.top-15)return;
if(segment.y<65||segment.y>H-70||blocked(segment.x,segment.y))return;
if(people.some(p=>Math.hypot(p.px-segment.x,p.py-segment.y)<175))return;
person(segment.x,segment.y,people.length,street.length-1);lastPersonDistance=streetTravel;
}
function startRetreat(){if(retreat)return;retreat=true;active=false;retreatAt=performance.now()+420;for(const p of people){p.outer.classList.remove('stamp');p.outer.classList.add('unstamp');setTimeout(()=>p.outer.remove(),reduced?0:390);}order=order.filter(item=>!people.some(p=>p.outer===item.n));hint.textContent="BACK TO A LINE / Let the city return to the blank space"}
function wake(e){if(retreat||reduced)return;clearTimeout(exitTimer);active=true;const bounds=host.getBoundingClientRect();target.x=e.clientX-bounds.left;target.y=e.clientY-bounds.top;lastMove=performance.now();hint.textContent="PAUSE TO DISCOVER / Stay, the details will happen"}
svg.addEventListener('pointermove',e=>{if(e.pointerType==='mouse'||e.buttons)wake(e)});svg.addEventListener('pointerdown',e=>{if(e.pointerType==='mouse')svg.setPointerCapture(e.pointerId);wake(e)});svg.addEventListener('pointerup',e=>{if(e.pointerType!=='mouse')exitTimer=setTimeout(startRetreat,1600)});svg.addEventListener('pointercancel',startRetreat);host.addEventListener('pointerleave',()=>{exitTimer=setTimeout(startRetreat,900)});window.addEventListener('blur',startRetreat);
let visible=true;new IntersectionObserver(entries=>{visible=entries[0].isIntersecting;if(!visible)startRetreat()}).observe(host);
function animate(now){requestAnimationFrame(animate);if(!visible||document.hidden)return;const dt=Math.min((now-tick)/1000,.05)||0;tick=now;
if(retreat){
if(erasing){
const t=reduced?1:Math.min(1,(now-erasing.began)/erasing.duration),ease=t*t*(3-2*t),d=erasing.item.data;
x=d.nx+(d.x-d.nx)*ease;y=d.ny+(d.y-d.ny)*ease;
erasing.item.n.setAttribute('d',`M${d.x} ${d.y}H${x}V${y}`);
erasing.item.n.setAttribute('opacity',1-.28*ease);dot.setAttribute('cx',x);dot.setAttribute('cy',y);
if(t>=1){erasing.item.n.remove();erasing=null;retreatAt=now+12;}return;
}
if(now>retreatAt){const item=order.pop();if(item){
item.n.classList.remove('stamp');
if(item.type==='line'){const d=item.data;erasing={item,began:now,duration:reduced?0:Math.max(44,Math.hypot(d.nx-d.x,d.ny-d.y)*2.4)};}
else{item.n.classList.add('unstamp');setTimeout(()=>item.n.remove(),reduced?0:390);if(item.type==='building')item.data.alive=false;retreatAt=now+90;}
}else{retreat=false;blocks=[];people=[];x=W*.60;y=H*.62;target={x,y};dist=0;street=[];streetTravel=0;lastPersonDistance=-220;furnishings=[];lastFurnitureDistance=-180;resetSeed();hint.textContent="MOVE TO COMPOSE / MOVE TO COMPOSE"}}return}


if(active&&now-lastStep>44){lastStep=now;let dx=target.x-x,dy=target.y-y;if(Math.abs(dx)+Math.abs(dy)>6){const nx=Math.abs(dx)>Math.abs(dy)?x+Math.sign(dx)*Math.min(Math.abs(dx),28):x;const ny=nx===x?y+Math.sign(dy)*Math.min(Math.abs(dy),24):y;record(path(`M${x} ${y}H${nx}V${ny}`,routes),'line',{x,y,nx,ny});const segment={x,y,nx,ny,length:Math.abs(nx-x)+Math.abs(ny-y)};street.push(segment);streetTravel+=segment.length;streetPerson(segment);streetFurniture(segment);dist+=segment.length;x=nx;y=ny;dot.setAttribute('cx',x);dot.setAttribute('cy',y);if(dist>260&&now-lastGrow>1500){if(building(x,y)){lastGrow=now;dist=0}}}}
if(active&&now-lastDetail>1250){lastDetail=now;const near=blocks.filter(b=>b.alive&&Math.hypot(b.x+b.w/2-target.x,b.y-target.y)<170&&b.level<6);if(near.length)detail(near[Math.floor(rnd(0,near.length))]);else if(now-lastMove>700&&now-lastGrow>1800){if(building(target.x,target.y))lastGrow=now}}
for(const f of furnishings){
if(f.kind!==3||reduced)continue;
const phase=(now-f.born+2000)%9200;
let position,dir;
if(phase<4000){const t=phase/4000;position=-52+104*(t*t*(3-2*t));dir=1;}
else if(phase<4600){position=52;dir=1;}
else if(phase<8600){const t=(phase-4600)/4000;position=52-104*(t*t*(3-2*t));dir=-1;}
else{position=-52;dir=-1;}
f.local.setAttribute('transform',`translate(${position} 0) scale(${dir} 1)`);
}
for(const p of people){
if(!p.outer.isConnected||reduced)continue;
const age=(now-p.born)/1000;
if(p.mode!==2){
const previous={px:p.px,py:p.py,routeIndex:p.routeIndex,progress:p.progress};let remaining=age<9?dt*p.speed:0;
while(remaining>0&&p.routeIndex<street.length){const segment=street[p.routeIndex],available=segment.length-p.progress,step=Math.min(remaining,available);p.progress+=step;remaining-=step;const t=p.progress/segment.length;p.px=segment.x+(segment.nx-segment.x)*t;p.py=segment.y+(segment.ny-segment.y)*t;if(p.progress>=segment.length&&p.routeIndex<street.length-1){p.routeIndex++;p.progress=0}else break;}
if(blocked(p.px,p.py)||people.some(other=>other!==p&&Math.hypot(other.px-p.px,other.py-p.py)<120)){Object.assign(p,previous);}
const moved=Math.hypot(p.px-previous.px,p.py-previous.py)>.001;
if(Math.abs(p.px-previous.px)>.001)p.facing=Math.sign(p.px-previous.px);
p.pose.setAttribute('transform',`scale(${p.facing} 1)`);
p.g.setAttribute('transform',`translate(${p.px} ${p.py}) scale(${p.s})`);
const a=moved?Math.sin(Math.floor(age*5)*1.3)*4:1;p.legs.setAttribute('d',`M-1 -12L${-2+a} 0M2 -12L${3-a} 0`);
}else{p.g.setAttribute('transform',`translate(${p.px} ${p.py}) scale(${p.s}) rotate(${Math.floor(age)%7===0?-6:0} 0 -20)`)}
}
}requestAnimationFrame(animate);
window.addEventListener('resize',()=>{W=host.clientWidth;H=host.clientHeight;if(!order.length){x=W*.60;y=H*.62;resetSeed()}});
})();
