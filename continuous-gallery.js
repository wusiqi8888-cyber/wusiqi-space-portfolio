(()=>{const gallery=document.querySelector('.continuous-gallery');if(!gallery)return;const rail=gallery.querySelector('.gallery-track'),cards=[...rail.querySelectorAll('[data-gallery-category]')],buttons=[...gallery.querySelectorAll('[data-gallery-filter]')],count=gallery.querySelector('.gallery-count'),description=gallery.querySelector('.gallery-description');const descriptions=['从城市、历史与人群中，寻找项目值得深入的线索。','把研究转化为品牌主张、叙事线索与具体表达。','把故事推进到场景、运营与日常体验。','用文案、影像和持续内容，让品牌与人发生关系。'];let animation;function select(button){const category=button.dataset.galleryFilter;buttons.forEach(b=>b.setAttribute('aria-pressed',String(b===button)));cards.forEach(card=>{card.hidden=category!=='all'&&card.dataset.galleryCategory!==category});const shown=cards.filter(c=>!c.hidden);count.textContent=shown.length+' 个案例';description.textContent=category==='all'?'从研究与判断，到故事、场景与内容。':descriptions[Number(category)];rail.setAttribute('aria-label','横向浏览'+button.textContent);rail.scrollTo({left:0,behavior:'instant'});animation?.cancel();if(!matchMedia('(prefers-reduced-motion: reduce)').matches)animation=rail.animate([{opacity:.25,transform:'translateY(8px)'},{opacity:1,transform:'translateY(0)'}],{duration:280,easing:'ease-out'});dispatchEvent(new Event('resize'))}buttons.forEach((button,i)=>{button.addEventListener('click',()=>select(button));button.addEventListener('keydown',event=>{let next;if(event.key==='ArrowRight')next=(i+1)%buttons.length;else if(event.key==='ArrowLeft')next=(i+buttons.length-1)%buttons.length;else if(event.key==='Home')next=0;else if(event.key==='End')next=buttons.length-1;else return;event.preventDefault();buttons[next].focus()})})})();
(()=>{
const gallery=document.querySelector('.continuous-gallery');if(!gallery)return;
const rail=gallery.querySelector('.gallery-track'),motion=matchMedia('(prefers-reduced-motion: reduce)'),desktop=matchMedia('(hover:hover) and (pointer:fine) and (min-width:761px)');
const data=JSON.parse(document.getElementById('gallery-preview-data')?.textContent||'{}');
const toggle=document.createElement('button');toggle.type='button';toggle.className='gallery-cruise-toggle';gallery.querySelector('.gallery-status').append(toggle);
const dialog=document.createElement('dialog');dialog.className='gallery-preview';dialog.setAttribute('aria-labelledby','gallery-preview-title');
dialog.innerHTML='<button type="button" class="gallery-preview-close" aria-label="关闭案例预览">关闭 <span aria-hidden="true">×</span></button><div class="gallery-preview-layout"><div class="gallery-preview-image"></div><div class="gallery-preview-copy"><p class="gallery-preview-type"></p><h2 id="gallery-preview-title"></h2><p class="gallery-preview-judgment"></p><section class="gallery-preview-scope"><h3>我的工作</h3><div></div></section><a class="gallery-preview-link">查看完整案例 <span aria-hidden="true">↗</span></a></div></div>';
document.body.append(dialog);
const belt=document.createElement('div');belt.className='gallery-belt';while(rail.firstChild)belt.append(rail.firstChild);rail.append(belt);
let cruise=null,travel=0,duration=0,inView=false,hover=false,focused=false,userPaused=false,trigger=null,activeCard=null;
function available(){return desktop.matches&&!motion.matches}
function canMove(){return available()&&inView&&!document.hidden&&!hover&&!focused&&!userPaused&&!dialog.open&&belt.scrollWidth>rail.clientWidth+2}
function render(){toggle.hidden=!available();toggle.textContent=userPaused?'继续巡游 ↗':'暂停巡游 Ⅱ';toggle.setAttribute('aria-pressed',String(userPaused));toggle.setAttribute('aria-label',userPaused?'继续画廊自动巡游':'暂停画廊自动巡游');rail.classList.toggle('gallery-cruise-enabled',available())}
function stopCruise(){if(!cruise)return;const elapsed=Number(cruise.currentTime)||0,phase=(elapsed/duration)%2;const position=travel*(phase<=1?phase:2-phase);cruise.cancel();cruise=null;rail.scrollLeft=position;}
function sync(){render();if(!canMove()){stopCruise();return}if(cruise)return;travel=Math.max(0,belt.scrollWidth-rail.clientWidth);if(travel<2)return;const position=Math.min(travel,rail.scrollLeft);duration=travel/72*1000;rail.scrollLeft=0;cruise=belt.animate([{transform:'translate3d(0,0,0)'},{transform:`translate3d(${-travel}px,0,0)`}],{duration,iterations:Infinity,direction:'alternate',easing:'linear'});cruise.currentTime=position/72*1000;}
function manual(){userPaused=true;sync()}
toggle.addEventListener('click',()=>{userPaused=!userPaused;sync()});
gallery.addEventListener('pointerenter',e=>{if(e.pointerType==='mouse'){hover=true;sync()}});gallery.addEventListener('pointerleave',()=>{hover=false;sync()});
gallery.addEventListener('focusin',e=>{focused=e.target!==toggle;sync()});gallery.addEventListener('focusout',()=>queueMicrotask(()=>{focused=gallery.contains(document.activeElement)&&document.activeElement!==toggle;sync()}));
rail.addEventListener('wheel',manual,{passive:true});rail.addEventListener('pointerdown',manual);rail.addEventListener('keydown',e=>{if(['ArrowLeft','ArrowRight','Home','End'].includes(e.key))manual()});
gallery.querySelectorAll('[data-edge-direction],[data-gallery-filter]').forEach(b=>b.addEventListener('click',manual));
new IntersectionObserver(entries=>{inView=entries[0].isIntersecting;sync()},{threshold:.3}).observe(rail);
document.addEventListener('visibilitychange',sync);addEventListener('resize',()=>{stopCruise();sync()});motion.addEventListener('change',sync);desktop.addEventListener('change',sync);
function close(){dialog.close()}
dialog.querySelector('.gallery-preview-close').addEventListener('click',close);
dialog.addEventListener('click',event=>{const b=dialog.getBoundingClientRect();if(event.target===dialog&&(event.clientX<b.left||event.clientX>b.right||event.clientY<b.top||event.clientY>b.bottom))close()});
dialog.addEventListener('close',()=>{document.documentElement.classList.remove('gallery-preview-open');activeCard?.classList.remove('is-selected');trigger?.focus({preventScroll:true});sync()});
rail.querySelectorAll('.project-link').forEach(link=>{
link.setAttribute('aria-haspopup','dialog');
link.addEventListener('click',event=>{
if(event.ctrlKey||event.metaKey||event.shiftKey||event.altKey||event.button!==0)return;
event.preventDefault();trigger=link;activeCard=link.closest('article');activeCard.classList.add('is-selected');
const figure=link.querySelector('figure').cloneNode(true);figure.querySelectorAll('img').forEach(img=>img.loading='eager');dialog.querySelector('.gallery-preview-image').replaceChildren(figure);
dialog.querySelector('.gallery-preview-type').textContent=link.querySelector('.project-type')?.textContent||'';
dialog.querySelector('h2').textContent=link.querySelector('.project-name')?.textContent||link.querySelector('h3').textContent;
dialog.querySelector('.gallery-preview-judgment').textContent=link.querySelector('.project-note')?.textContent||'';
const scope=dialog.querySelector('.gallery-preview-scope>div');scope.replaceChildren();const work=data[link.getAttribute('href')]||[];
work.forEach(text=>{const p=document.createElement('p');p.textContent=text;scope.append(p)});dialog.querySelector('.gallery-preview-scope').hidden=!work.length;
const full=dialog.querySelector('.gallery-preview-link');full.href=link.href;
dialog.showModal();document.documentElement.classList.add('gallery-preview-open');dialog.scrollTop=0;sync();
});
});sync();
})();
