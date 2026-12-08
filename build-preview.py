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
html = re.sub(r'<link rel="stylesheet"[^>]+>', '<style>' + css.replace('90dvh', '760px').replace('86dvh', '700px').replace('92dvh', '760px').replace('59dvh', '440px') + 'body{background:transparent!important}.preview-frame{background:#deded9;padding:16px;border-radius:16px;overflow:hidden}</style>', html)
html = re.sub(r'<script src="vendor/([^\"]+)" defer></script>', lambda m: '<script>' + (dist / 'vendor' / m.group(1)).read_text(encoding='utf-8') + '</script>', html)
html = re.sub(r'<script src="app.js[^>]*></script>', '', html)
html = re.sub(r'src="images/([^\"]+)"', lambda m: 'src="' + images[m.group(1)] + '"', html)
html = html.replace('<body>', '<body><article class="preview-frame">')
html = html.replace('</body>', '</article><script>' + js + '</script></body>')
(root / 'preview.html').write_text(html, encoding='utf-8')

checks = """
function check(v,m){if(!v)throw new Error('CHECK FAILED: '+m)}
document.fonts.ready.then(async()=>{
 check(window.gsap&&window.ScrollTrigger,'animation libraries');
 check(grid.querySelectorAll('.image-card').length===6,'six initial images');
 document.querySelector('[data-filter="space"]').click();check(activeFilter==='space'&&grid.children.length===1,'space filter');
 grid.querySelector('button').click();check(dialog.open&&images[currentImage].id===1,'space image opens');
 closeImage();setFilter('image');loadButton.click();check(grid.children.length===12&&loadButton.hidden,'all fashion images');
 setFilter('all');loadButton.click();check(grid.children.length===15,'full supplied gallery');
 setFilter('all');document.querySelector('#feature-next').click();check(featureIndex===1,'next featured image');
 document.querySelector('#feature-prev').click();check(featureIndex===0,'previous featured image');
 document.querySelector('#feature-open').click();check(dialog.open&&images[currentImage].id===8,'feature opens correct image');
 check(thumbs.children.length===15,'all viewer thumbnails');
 nextImage(1);check(currentImage===2,'viewer forward');nextImage(-1);check(currentImage===1,'viewer backward');
 currentImage=0;nextImage(-1);check(currentImage===14,'viewer wraps');
 thumbs.querySelector('[data-viewer-image="2"]').click();check(currentImage===2,'thumbnail selection');
 dialog.dispatchEvent(new KeyboardEvent('keydown',{key:'ArrowLeft',bubbles:true}));check(currentImage===1,'keyboard navigation');
 check(document.querySelector('#project-title').textContent.startsWith('Selected image'),'neutral image captions');
 document.querySelector('#close-project').click();check(!dialog.open,'viewer closes');
 const before=paused;setMotion(true);check(paused&&motionButton.getAttribute('aria-pressed')==='true','motion pauses');
 check(!ScrollTrigger.getAll().some(t=>t.vars.pin),'no pinned scrolling');setMotion(before);
 check(document.querySelector('a[href="mailto:info@cable-studio.com"]'),'studio email');
 check(document.querySelector('a[href="https://www.instagram.com/cable.studio/"]'),'studio instagram');
 const previous=Object.getOwnPropertyDescriptor(navigator,'clipboard');let copied='';
 Object.defineProperty(navigator,'clipboard',{configurable:true,value:{writeText:async value=>{copied=value}}});
 document.querySelector('#copy-email').click();await Promise.resolve();check(copied==='info@cable-studio.com'&&document.querySelector('#copy-status').textContent.includes('copied'),'copy email');
 Object.defineProperty(navigator,'clipboard',{configurable:true,value:{writeText:async()=>{throw new Error('blocked')}}});
 document.querySelector('#copy-email').click();await Promise.resolve();check(document.querySelector('#copy-status').textContent.includes('info@cable-studio.com'),'copy fallback');
 if(previous)Object.defineProperty(navigator,'clipboard',previous);else delete navigator.clipboard;
 document.querySelector('#copy-status').textContent='';
 check(document.documentElement.scrollWidth<=innerWidth,'no horizontal page overflow');
 check(document.querySelector('#hero-title').scrollWidth<=document.querySelector('#hero-title').clientWidth+2,'headline is not clipped');
 check(document.fonts.check('800 16px Studio'),'bold typeface loaded');
 gsap.globalTimeline.getChildren(false,true,true).forEach(a=>{if(!a.scrollTrigger)a.totalProgress(1)});
 ScrollTrigger.getAll().forEach(t=>{if(t.vars.once&&t.animation)t.animation.progress(1)});
 console.log('CHECKS PASSED: image filters, full gallery, feature controls, viewer, keyboard, neutral captions, motion, verified contacts, clipboard, layout and fonts');
});
"""
(root / 'interaction-check.html').write_text(html.replace('</body>', '<script>' + checks + '</script></body>'), encoding='utf-8')
print('Preview and interaction checks generated')
