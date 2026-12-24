(()=>{
const NS='http://www.w3.org/2000/svg';let queued=false;
function measure(t,s){t.textContent=s;return t.getComputedTextLength()}
function fit(text,limit){
if(!text.getClientRects().length)return;
const original=text.dataset.englishOriginal||(text.dataset.englishOriginal=text.textContent.trim());
const isDetail=text.classList.contains('model-metaphor'),generic=Boolean(text.closest('.english-diagram'));let size=generic?14:(isDetail?15:22);
text.style.fontSize=size+'px';text.style.fontFamily='Arial, Helvetica, sans-serif';
text.textContent=original;
if(measure(text,original)<=limit)return;
while(size>(isDetail?13:17)&&measure(text,original)>limit){size-=1;text.style.fontSize=size+'px'}
if(measure(text,original)<=limit)return;
const words=original.split(/\s+/),lines=[];let line='';
for(const word of words){const candidate=line?line+' '+word:word;if(line&&measure(text,candidate)>limit){lines.push(line);line=word}else line=candidate}if(line)lines.push(line);
text.replaceChildren();const x=text.getAttribute('x');lines.forEach((line,i)=>{const span=document.createElementNS(NS,'tspan');span.setAttribute('x',x);span.setAttribute('dy',i?String(size*1.25):'0');span.textContent=line;text.append(span)});
}
function update(){queued=false;document.querySelectorAll('.spatial-model svg').forEach(svg=>{
svg.querySelectorAll('.model-output text').forEach(text=>{const x=Number(text.getAttribute('x'));fit(text,x<250?170:270)});
svg.querySelectorAll('.axis-label text').forEach(text=>fit(text,text.dataset.axis==='x'?150:230));
});document.querySelectorAll('.english-diagram svg').forEach(svg=>{const width=svg.viewBox.baseVal.width||1000;svg.querySelectorAll('text').forEach(text=>{if(text.querySelector('tspan'))return;fit(text,width<600?240:200)})});}
function schedule(){if(!queued){queued=true;requestAnimationFrame(update)}}
document.fonts?.ready.then(schedule);addEventListener('resize',schedule);document.addEventListener('click',schedule);schedule();
})();
