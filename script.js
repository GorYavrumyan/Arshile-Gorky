const s = [...document.querySelectorAll('.slide')]; let i = 0;
function go(n) {
    i = Math.max(0, Math.min(s.length - 1, n)); s.forEach((e, k) => e.classList.toggle('on', k === i));
    document.querySelector('#bar span').style.width = ((i + 1) / s.length * 100) + '%';
    document.getElementById('count').textContent = (i + 1) + ' / ' + s.length;
    try { history.replaceState(null, '', '#s' + (i + 1)) } catch (e) { }
}
document.getElementById('next').onclick = () => go(i + 1);
document.getElementById('prev').onclick = () => go(i - 1);
document.getElementById('thm').onclick = () => { const r = document.documentElement; const cur = r.getAttribute('data-theme') || (matchMedia('(prefers-color-scheme:dark)').matches ? 'dark' : 'light'); r.setAttribute('data-theme', cur === 'dark' ? 'light' : 'dark') };
const lb = document.getElementById('lb'), lbImg = document.getElementById('lb-img'), lbStage = document.getElementById('lb-stage'), lbCap = document.getElementById('lb-cap'), zPct = document.getElementById('z-pct');
let sc = 1, px = 0, py = 0, drag = false, moved = false, downTarget = null, startX = 0, startY = 0, sx = 0, sy = 0;
function applyZ() { lbImg.style.transform = `translate(${px}px,${py}px) scale(${sc})`; zPct.textContent = Math.round(sc * 100) + '%' }
function setZ(n) { sc = Math.max(0.5, Math.min(5, n)); if (sc <= 1) { px = 0; py = 0 } applyZ() }
function openLb(img, cap) { lbImg.src = img.src; lbImg.alt = img.alt; lbCap.innerHTML = cap ? cap.innerHTML : ''; sc = 1; px = 0; py = 0; moved = false; applyZ(); lb.classList.add('on'); lb.setAttribute('aria-hidden', 'false') }
function closeLb() { lb.classList.remove('on'); lb.setAttribute('aria-hidden', 'true') }
document.getElementById('z-in').onclick = () => setZ(sc + 0.4);
document.getElementById('z-out').onclick = () => setZ(sc - 0.4);
document.getElementById('z-rst').onclick = () => setZ(1);
document.getElementById('lb-cls').onclick = closeLb;
lbImg.ondragstart = e => e.preventDefault();
lbStage.onclick = e => { if (moved || downTarget !== lbStage) { moved = false; return } if (e.target === lbStage) closeLb() };
lbImg.ondblclick = () => setZ(sc > 1.2 ? 1 : 2.5);
lbStage.addEventListener('wheel', e => { e.preventDefault(); setZ(sc + (e.deltaY < 0 ? 0.25 : -0.25)) }, { passive: false });
lbStage.onpointerdown = e => { downTarget = e.target; moved = false; if (e.target !== lbImg || sc <= 1) return; e.preventDefault(); drag = true; startX = e.clientX; startY = e.clientY; sx = e.clientX - px; sy = e.clientY - py; lbStage.classList.add('drag'); lbStage.setPointerCapture(e.pointerId) };
lbStage.onpointermove = e => { if (!drag) return; if (Math.hypot(e.clientX - startX, e.clientY - startY) > 4) moved = true; px = e.clientX - sx; py = e.clientY - sy; applyZ() };
lbStage.onpointerup = lbStage.onpointercancel = e => { if (!drag) return; drag = false; lbStage.classList.remove('drag'); if (lbStage.hasPointerCapture && lbStage.hasPointerCapture(e.pointerId)) lbStage.releasePointerCapture(e.pointerId) };
addEventListener('keydown', e => {
    if (lb.classList.contains('on')) { if (e.key === 'Escape') closeLb(); else if (e.key === '+' || e.key === '=') setZ(sc + 0.4); else if (e.key === '-') setZ(sc - 0.4); else if (e.key === '0') setZ(1); return }
    if (['ArrowRight', 'PageDown', ' '].includes(e.key)) go(i + 1); if (['ArrowLeft', 'PageUp'].includes(e.key)) go(i - 1)
});
let x = 0; addEventListener('touchstart', e => { if (!lb.classList.contains('on')) x = e.touches[0].clientX });
addEventListener('touchend', e => { if (lb.classList.contains('on')) return; const d = e.changedTouches[0].clientX - x; if (Math.abs(d) > 60) go(i + (d < 0 ? 1 : -1)) });
const pick = document.createElement('input'); pick.type = 'file'; pick.accept = 'image/*'; let target = null;
function bindImg(im, box) { const done = () => { box.classList.remove('loading'); im.classList.add('loaded') }; if (im.complete && im.naturalWidth) done(); else { im.onload = done; im.onerror = () => { box.classList.remove('loading', 'has'); im.remove() } } }
function put(f) { if (!f || !f.type.startsWith('image/') || !target) return; const r = new FileReader(); r.onload = () => { target.innerHTML = '<img class="loaded" alt="Artwork" src="' + r.result + '">'; target.classList.remove('loading'); target.classList.add('has') }; r.readAsDataURL(f) }
document.querySelectorAll('.art').forEach(a => {
    a.title = 'Click to zoom or drop an image to replace'; const im = a.querySelector('img'); if (im) bindImg(im, a);
    a.onclick = () => { const cur = a.querySelector('img'); if (cur) { openLb(cur, a.parentElement.querySelector('.cap')); return } target = a; pick.click() };
    a.ondragover = e => { e.preventDefault(); a.classList.add('drag') }; a.ondragleave = () => a.classList.remove('drag');
    a.ondrop = e => { e.preventDefault(); a.classList.remove('drag'); target = a; put(e.dataTransfer.files[0]) }
});
pick.onchange = () => put(pick.files[0]);
const m = /^#s(\d+)$/.exec(location.hash); go(m ? +m[1] - 1 : 0);