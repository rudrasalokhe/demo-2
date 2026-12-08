const selections=[
 {title:'City silhouettes',type:'IMAGE / SETTING',cover:2,images:[2,3,4,5],description:'Architectural lines, quiet gestures and the rhythm of the city. A selection of frames where the setting becomes part of the image.',shape:'landscape'},
 {title:'Built to transport',type:'SPACE / CONSTRUCTION',cover:1,images:[1],description:'A constructed environment that opens up another world. A closer look at the making of a setting.',shape:'landscape'},
 {title:'Character studies',type:'IMAGE / TEXTURE',cover:12,images:[12,11,10],description:'Concrete, cloth and character. Material and silhouette in a series of contrasting portraits.',shape:'portrait'},
 {title:'Between the light',type:'IMAGE / ATMOSPHERE',cover:7,images:[7,8,6],description:'A softer gesture. An unexpected texture. Frames that find their atmosphere between light and shadow.',shape:'portrait'},
 {title:'In motion',type:'IMAGE / SILHOUETTE',cover:0,images:[0,13],description:'Presence, movement and a different point of view. A selection of silhouettes from the supplied studio imagery.',shape:'portrait'},
 {title:'The connection',type:'OBJECT / IDENTITY',cover:9,images:[9,14],description:'An everyday object, a different reading. A thread running through Cable Studio’s visual identity.',shape:'portrait'}
];
const track=document.querySelector('#work-track'),viewport=document.querySelector('.work-viewport');
track.innerHTML=selections.map((p,i)=>`<button class="project-card ${p.shape}" data-project="${i}" aria-label="Explore ${p.title}"><div class="project-image"><img src="images/work-${String(p.cover).padStart(2,'0')}.webp" alt="${p.title} — selected Cable Studio imagery" loading="lazy"><span class="project-open">VIEW SELECTION +</span></div><div class="project-caption"><div><span class="project-type">${p.type}</span><h3>${p.title}</h3></div><span class="project-number">${String(i+1).padStart(2,'0')}</span></div></button>`).join('');
const cards=[...track.querySelectorAll('.project-card')],dialog=document.querySelector('#project-dialog'),viewer=document.querySelector('#viewer-image'),thumbs=document.querySelector('#viewer-thumbnails');
let currentProject=0,currentImage=0,railIndex=0,railTrigger=null,motionContext=null,motionMedia=null,motionReady=false;
let paused=matchMedia('(prefers-reduced-motion: reduce)').matches;
const assetUrl=n=>`images/work-${String(n).padStart(2,'0')}.webp`;
function updateViewer(){const p=selections[currentProject];viewer.src=assetUrl(p.images[currentImage]);viewer.alt=p.title+' — image '+(currentImage+1);document.querySelector('#viewer-count').textContent=String(currentImage+1).padStart(2,'0')+' / '+String(p.images.length).padStart(2,'0');document.querySelector('#viewer-prev').disabled=p.images.length===1;document.querySelector('#viewer-next').disabled=p.images.length===1;thumbs.querySelectorAll('button').forEach((b,i)=>b.setAttribute('aria-pressed',String(i===currentImage)))}
function openProject(index){currentProject=index;currentImage=0;const p=selections[index];document.querySelector('#project-title').textContent=p.title;document.querySelector('#project-description').textContent=p.description;thumbs.innerHTML=p.images.map((n,i)=>`<button type="button" data-image="${i}" aria-label="View image ${i+1}" aria-pressed="${i===0}"><img src="${assetUrl(n)}" alt=""></button>`).join('');thumbs.querySelectorAll('button').forEach(b=>b.onclick=()=>{currentImage=Number(b.dataset.image);updateViewer()});updateViewer();dialog.showModal();document.body.classList.add('viewer-open');document.querySelector('#cursor').classList.remove('visible')}
function closeProject(){dialog.close()}
cards.forEach((card,i)=>card.onclick=()=>openProject(i));
document.querySelector('#close-project').onclick=closeProject;
dialog.addEventListener('close',()=>document.body.classList.remove('viewer-open'));
dialog.addEventListener('click',e=>{if(e.target===dialog){const r=dialog.getBoundingClientRect();if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)closeProject()}});
function nextImage(delta){const n=selections[currentProject].images.length;currentImage=(currentImage+delta+n)%n;updateViewer()}
document.querySelector('#viewer-prev').onclick=()=>nextImage(-1);document.querySelector('#viewer-next').onclick=()=>nextImage(1);
dialog.addEventListener('keydown',e=>{if(e.key==='ArrowRight'){e.preventDefault();nextImage(1)}if(e.key==='ArrowLeft'){e.preventDefault();nextImage(-1)}});
function updateRail(index){railIndex=Math.max(0,Math.min(selections.length-1,index));document.querySelector('#rail-count').textContent=String(railIndex+1).padStart(2,'0')+' / 06';document.querySelector('#rail-prev').disabled=railIndex===0;document.querySelector('#rail-next').disabled=railIndex===selections.length-1;if(!railTrigger||paused)document.querySelector('#work-progress-bar').style.transform='scaleX('+(railIndex/(cards.length-1))+')'}
function navigateRail(delta){const target=Math.max(0,Math.min(cards.length-1,railIndex+delta));const overflow=Math.max(0,track.scrollWidth-viewport.clientWidth);const distance=(target/(cards.length-1))*overflow;if(railTrigger&&!paused){const progress=overflow?distance/overflow:0;window.scrollTo({top:railTrigger.start+(railTrigger.end-railTrigger.start)*progress,behavior:'smooth'})}else viewport.scrollTo({left:distance,behavior:paused?'auto':'smooth'});updateRail(target)}
document.querySelector('#rail-prev').onclick=()=>navigateRail(-1);document.querySelector('#rail-next').onclick=()=>navigateRail(1);
viewport.addEventListener('scroll',()=>{if(railTrigger&&!paused)return;const overflow=Math.max(0,track.scrollWidth-viewport.clientWidth);updateRail(overflow?Math.round(viewport.scrollLeft/overflow*(cards.length-1)):0)},{passive:true});
cards.forEach((card,i)=>card.addEventListener('focus',()=>{const overflow=Math.max(0,track.scrollWidth-viewport.clientWidth),distance=Math.min(overflow,card.offsetLeft-track.offsetLeft);if(railTrigger&&!paused){railTrigger.scroll(railTrigger.start+(overflow?distance/overflow:0)*(railTrigger.end-railTrigger.start));ScrollTrigger.update()}else viewport.scrollTo({left:distance,behavior:'auto'});updateRail(i)}));
updateRail(0);
const cursor=document.querySelector('#cursor');
if(matchMedia('(hover:hover) and (pointer:fine)').matches){window.addEventListener('pointermove',e=>{cursor.style.left=e.clientX+'px';cursor.style.top=e.clientY+'px'},{passive:true});cards.forEach(c=>{c.addEventListener('pointerenter',()=>{if(!paused)cursor.classList.add('visible')});c.addEventListener('pointerleave',()=>cursor.classList.remove('visible'))})}
document.querySelector('#copy-email').onclick=async()=>{const status=document.querySelector('#copy-status');try{await navigator.clipboard.writeText('info@cable-studio.com');status.textContent='Email copied.'}catch{status.textContent='Email: info@cable-studio.com'}};
const motionButton=document.querySelector('#motion-toggle');
function setMotion(value){paused=value;document.body.classList.toggle('motion-paused',paused);motionButton.textContent=paused?'Play motion':'Pause motion';motionButton.setAttribute('aria-pressed',String(paused));cursor.classList.remove('visible');if(motionMedia){motionMedia.revert();motionMedia=null}if(motionContext){motionContext.revert();motionContext=null}railTrigger=null;viewport.scrollLeft=0;if(motionReady&&!paused)initMotion();if(window.ScrollTrigger)ScrollTrigger.refresh()}
motionButton.onclick=()=>setMotion(!paused);
matchMedia('(prefers-reduced-motion: reduce)').addEventListener('change',e=>setMotion(e.matches));
function initMotion(){if(paused||!window.gsap||!window.ScrollTrigger)return;gsap.registerPlugin(ScrollTrigger);motionContext=gsap.context(()=>{
 gsap.from('.hero-line',{yPercent:110,rotation:3,duration:1.4,stagger:.12,ease:'expo.out'});
 gsap.from('.hero-image-main,.hero-image-small',{opacity:0,y:70,rotation:4,duration:1.4,stagger:.15,delay:.18,ease:'power3.out'});
 gsap.from('.hero-copy>p,.hero-copy>.inline-link,.hero-bottom',{opacity:0,y:20,duration:1,stagger:.08,delay:.6,ease:'power2.out'});
 document.querySelectorAll('.cable-path').forEach(path=>{const length=path.getTotalLength();gsap.fromTo(path,{strokeDasharray:length,strokeDashoffset:length},{strokeDashoffset:0,duration:2.4,delay:.2,ease:'power2.inOut'})});
 gsap.to('.hero-cable',{y:100,rotation:-4,ease:'none',scrollTrigger:{trigger:'.hero',start:'top top',end:'bottom top',scrub:1}});
 gsap.to('.hero-image-main',{y:-65,ease:'none',scrollTrigger:{trigger:'.hero',start:'top top',end:'bottom top',scrub:1}});
 gsap.to('.hero-image-small',{y:45,ease:'none',scrollTrigger:{trigger:'.hero',start:'top top',end:'bottom top',scrub:1}});
 const mm=motionMedia=gsap.matchMedia();
 mm.add('(min-width: 1000px)',()=>{const overflow=()=>Math.max(0,track.scrollWidth-viewport.clientWidth);if(overflow()<10)return;gsap.set(viewport,{overflow:'hidden'});const animation=gsap.to(track,{x:()=>-overflow(),ease:'none',scrollTrigger:{trigger:'.work-section',start:'top 80px',end:()=>'+='+Math.max(1000,overflow()),pin:true,scrub:1,invalidateOnRefresh:true,anticipatePin:1,onUpdate:self=>{updateRail(Math.round(self.progress*(cards.length-1)));document.querySelector('#work-progress-bar').style.transform='scaleX('+self.progress+')'}}});railTrigger=animation.scrollTrigger;return()=>{railTrigger=null}});
 gsap.utils.toArray('.reveal').forEach(el=>gsap.from(el,{y:45,opacity:0,duration:1.1,ease:'power3.out',scrollTrigger:{trigger:el,start:'top 92%',once:true}}));
 gsap.from('.studio-photo',{clipPath:'inset(15% 12% 15% 12%)',scale:.94,duration:1.3,ease:'power3.out',scrollTrigger:{trigger:'.studio-photo',start:'top 85%',once:true}});
 gsap.to('.studio-photo img',{yPercent:-6,scale:1.08,ease:'none',scrollTrigger:{trigger:'.studio-layout',start:'top bottom',end:'bottom top',scrub:1}});
 gsap.from('.contact-bottom>div',{y:25,opacity:0,duration:.9,stagger:.15,scrollTrigger:{trigger:'.contact-bottom',start:'top 92%',once:true}});
 });}
document.body.classList.toggle('motion-paused',paused);motionButton.setAttribute('aria-pressed',String(paused));motionButton.textContent=paused?'Play motion':'Pause motion';
document.fonts.ready.then(()=>{motionReady=true;initMotion();if(window.ScrollTrigger)ScrollTrigger.refresh()});
window.addEventListener('load',()=>{if(window.ScrollTrigger)ScrollTrigger.refresh()},{once:true});
window.addEventListener('scroll',()=>document.querySelector('.site-header').classList.toggle('scrolled',scrollY>30),{passive:true});
