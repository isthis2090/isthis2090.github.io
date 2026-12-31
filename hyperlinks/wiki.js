// Link previews, the trail of visited notes, search and the map.
(() => {
const N = window.NOTES || {}, art = document.querySelector('[data-note]');
// preview card on hover or keyboard focus
const card = document.createElement('div'); card.className = 'peek'; card.hidden = true; card.setAttribute('role', 'tooltip'); card.id = 'peek'; document.body.append(card);
let timer;
const show = a => { const n = N[a.dataset.n]; if (!n) return; card.innerHTML = ''; for (const [t, x] of [['small', n.c], ['strong', n.t], ['span', n.s]]) { const e = document.createElement(t); e.textContent = x; card.append(e); }
  card.hidden = false; a.setAttribute('aria-describedby', 'peek'); const r = a.getBoundingClientRect(), w = card.offsetWidth, h = card.offsetHeight;
  card.style.left = Math.max(10, Math.min(innerWidth - w - 10, r.left)) + 'px'; card.style.top = (r.bottom + h + 14 < innerHeight ? r.bottom + 8 : Math.max(10, r.top - h - 8)) + 'px'; };
const hide = a => { clearTimeout(timer); card.hidden = true; a.removeAttribute('aria-describedby'); };
const hover = matchMedia('(hover: hover)').matches;
document.querySelectorAll('a[data-n]').forEach(a => {
  if (hover) { a.addEventListener('mouseenter', () => { clearTimeout(timer); timer = setTimeout(() => show(a), 140); }); a.addEventListener('mouseleave', () => hide(a)); }
  a.addEventListener('focus', () => { if (a.matches(':focus-visible')) show(a); }); a.addEventListener('blur', () => hide(a)); });
addEventListener('scroll', () => { card.hidden = true; }, { passive: true });
addEventListener('keydown', e => { if (e.key === 'Escape') card.hidden = true; });
// trail
if (art) { try {
  const me = art.dataset.note; let t = JSON.parse(sessionStorage.getItem('trail') || '[]').filter(s => N[s]); const i = t.indexOf(me); t = i >= 0 ? t.slice(0, i + 1) : [...t, me]; t = t.slice(-7); sessionStorage.setItem('trail', JSON.stringify(t));
  const p = document.querySelector('.trail'); if (p && t.length > 1) { p.append('지나온 길: '); t.forEach((s, k) => { if (k) p.append(' › '); if (s === me) { const b = document.createElement('b'); b.textContent = N[s].t; p.append(b); } else { const a = document.createElement('a'); a.href = '../' + s + '/'; a.textContent = N[s].t; p.append(a); } }); p.hidden = false; }
} catch (e) {} }
// search
const q = document.getElementById('q');
if (q) q.addEventListener('input', () => { const w = q.value.trim().toLowerCase().split(/\s+/).filter(Boolean); let n = 0;
  document.querySelectorAll('.list li').forEach(l => { const ok = w.every(x => l.dataset.q.includes(x)); l.hidden = !ok; n += ok; });
  document.querySelectorAll('.cat').forEach(c => { c.hidden = !c.querySelector('li:not([hidden])'); });
  document.querySelectorAll('.top2,.start,.map').forEach(e => { e.hidden = w.length > 0; }); document.getElementById('none').hidden = n > 0; });
// map
const m = document.querySelector('.map svg');
if (m) m.querySelectorAll('a').forEach(a => { const on = () => { const s = a.dataset.n, near = new Set([s]); m.classList.add('hot'); m.querySelectorAll('path').forEach(p => { const y = p.dataset.a === s || p.dataset.b === s; p.classList.toggle('on', y); if (y) { near.add(p.dataset.a); near.add(p.dataset.b); } }); m.querySelectorAll('a').forEach(b => b.classList.toggle('on', near.has(b.dataset.n))); }, off = () => m.classList.remove('hot');
  a.addEventListener('mouseenter', on); a.addEventListener('focus', on); a.addEventListener('mouseleave', off); a.addEventListener('blur', off); });
})();
