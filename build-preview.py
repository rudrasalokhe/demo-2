from pathlib import Path
import base64
import re
import json

root = Path(__file__).resolve().parent
dist = root / 'dist'
html = (dist / 'index.html').read_text(encoding='utf-8')
css = (dist / 'style.css').read_text(encoding='utf-8')
js = (dist / 'app.js').read_text(encoding='utf-8')
for font in (dist / 'fonts').glob('*.ttf'):
    css = css.replace('fonts/' + font.name, 'data:font/ttf;base64,' + base64.b64encode(font.read_bytes()).decode())
images = {p.name: 'data:image/webp;base64,' + base64.b64encode(p.read_bytes()).decode() for p in (dist / 'images').glob('*.webp')}
js = 'const previewImages=' + json.dumps(images) + ';\n' + js
js = js.replace("images/work-${String(p.cover).padStart(2,'0')}.webp", "${previewImages['work-'+String(p.cover).padStart(2,'0')+'.webp']}")
js = js.replace("images/work-${String(n).padStart(2,'0')}.webp", "${previewImages['work-'+String(n).padStart(2,'0')+'.webp']}")
html = re.sub(r'<link rel="preload"[^>]+>', '', html)
html = re.sub(r'<link rel="stylesheet"[^>]+>', '<style>' + css.replace('90dvh', '760px').replace('86dvh', '700px').replace('92dvh', '760px').replace('59dvh', '440px') + 'body{background:transparent!important}.preview-frame{background:#ebebe6;padding:16px;border-radius:16px;overflow:hidden}</style>', html)
html = re.sub(r'<script src="vendor/([^\"]+)" defer></script>', lambda m: '<script>' + (dist / 'vendor' / m.group(1)).read_text(encoding='utf-8') + '</script>', html)
html = re.sub(r'<script src="app.js[^>]*></script>', '', html)
html = re.sub(r'src="images/([^\"]+)"', lambda m: 'src="' + images[m.group(1)] + '"', html)
html = html.replace('<body>', '<body><article class="preview-frame">')
html = html.replace('</body>', '</article><script>' + js + '</script></body>')
(root / 'preview.html').write_text(html, encoding='utf-8')

checks = '''
function check(v,m){if(!v)throw new Error('CHECK FAILED: '+m)}
document.fonts.ready.then(async()=>{
check(window.gsap&&window.ScrollTrigger,'GSAP available');
check(cards.length===6,'six curated selections');
cards[0].click();check(dialog.open,'project viewer opens');check(thumbs.children.length===4,'selection thumbnails');
nextImage(1);check(currentImage===1,'next image');nextImage(-1);check(currentImage===0,'previous image');
nextImage(-1);check(currentImage===3,'gallery wraps');
thumbs.querySelector('[data-image="2"]').click();check(currentImage===2,'thumbnail selection');dialog.dispatchEvent(new KeyboardEvent('keydown',{key:'ArrowLeft',bubbles:true}));check(currentImage===1,'keyboard image navigation');document.querySelector('#close-project').click();check(!dialog.open,'viewer closes');
openProject(1);check(document.querySelector('#viewer-next').disabled,'single image navigation disabled');closeProject();
const before=paused;setMotion(true);check(!railTrigger,'pause releases pinned rail');check(!ScrollTrigger.getAll().some(t=>t.vars.pin),'no leftover pin');
navigateRail(1);check(railIndex===1,'rail forward');navigateRail(-1);check(railIndex===0,'rail backward');
setMotion(before);
if(innerWidth>=1000&&!paused){check(railTrigger,'desktop scroll rail initialized');const t=railTrigger;t.scroll(t.start+(t.end-t.start)*.9);ScrollTrigger.update();if(t.getTween())t.getTween().progress(1);check(Number(gsap.getProperty(track,'x'))<0,'scroll moves image rail');t.scroll(0);ScrollTrigger.update();if(t.getTween())t.getTween().progress(1)}
check(document.querySelector('a[href="mailto:info@cable-studio.com"]'),'verified email');
check(document.querySelector('a[href="https://www.instagram.com/cable.studio/"]'),'studio instagram');
check(document.documentElement.scrollWidth<=innerWidth,'no horizontal page overflow');
check(document.fonts.check('16px Studio'),'self-hosted typeface');
const clipboardDescriptor=Object.getOwnPropertyDescriptor(navigator,'clipboard');let copied='';
Object.defineProperty(navigator,'clipboard',{configurable:true,value:{writeText:async value=>{copied=value}}});
document.querySelector('#copy-email').click();await Promise.resolve();check(copied==='info@cable-studio.com'&&document.querySelector('#copy-status').textContent.includes('copied'),'email copy');
Object.defineProperty(navigator,'clipboard',{configurable:true,value:{writeText:async()=>{throw new Error('blocked')}}});
document.querySelector('#copy-email').click();await Promise.resolve();check(document.querySelector('#copy-status').textContent.includes('info@cable-studio.com'),'clipboard fallback');
if(clipboardDescriptor)Object.defineProperty(navigator,'clipboard',clipboardDescriptor);else delete navigator.clipboard;
document.querySelector('#copy-status').textContent='';

gsap.globalTimeline.getChildren(false,true,true).forEach(a=>{if(!a.scrollTrigger)a.totalProgress(1)});
ScrollTrigger.getAll().forEach(t=>{if(t.vars.once&&t.animation)t.animation.progress(1)});
console.log('CHECKS PASSED: gallery, wrapping, single-image state, motion, rail navigation, scroll animation, contact links, overflow and fonts');
});
'''
(root / 'interaction-check.html').write_text(html.replace('</body>', '<script>' + checks + '</script></body>'), encoding='utf-8')
print('Preview and interaction checks generated')
