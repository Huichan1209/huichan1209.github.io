import { $, $$, reduced, cl, header, reveal, scroller } from './shell.js';
header(); reveal('.none'); const lenis = await scroller();
/* ---------- 하루를 옆으로 걷는다 */
const day = $('#day'), pin = $('#dpin'), track = $('.dtrack'), spots = $$('.spot'); let W = 0;
const go = () => { const p = cl(-day.getBoundingClientRect().top / Math.max(1, day.offsetHeight - innerHeight)); track.style.transform = `translate3d(${(-p * W).toFixed(1)}px,0,0)`; document.body.classList.toggle('night', p > .80 && day.getBoundingClientRect().bottom > 60); };
const size = () => { W = Math.max(0, track.scrollWidth - document.documentElement.clientWidth); day.style.height = innerHeight + W * (innerWidth < 700 ? .62 : .9) + 'px'; go(); };
if (reduced) { pin.style.overflowX = 'auto'; pin.tabIndex = 0; pin.setAttribute('role', 'group'); pin.setAttribute('aria-label', '하루의 향, 옆으로 넘겨 보세요'); }
else { size(); addEventListener('resize', size); addEventListener('load', size); addEventListener('scroll', go, { passive: true });
  spots.forEach(a => a.addEventListener('focus', () => { pin.scrollLeft = 0; const r = a.getBoundingClientRect(); if (r.left > 0 && r.right < innerWidth) return; const x = a.offsetLeft + a.offsetWidth / 2 - innerWidth / 2; scrollTo(0, day.offsetTop + cl(x / W) * (day.offsetHeight - innerHeight)); })); }
/* ---------- 골라 보기 */
const grid = $('#grid'), li = $$('li', grid), F = $$('.pick button');
const set = f => { li.forEach(e => { e.hidden = !(f === 'all' || e.dataset.kind === f || e.dataset.scent === f); }); grid.classList.toggle('few', li.filter(e => !e.hidden).length < 5); F.forEach(b => b.setAttribute('aria-pressed', b.dataset.f === f)); $('#lN').textContent = `${li.filter(e => !e.hidden).length}개를 보여 드립니다`; };
const move = f => { if (reduced || !document.startViewTransition) return set(f); track.style.viewTransitionName = 'none'; li.forEach(e => { e.style.viewTransitionName = 'g-' + e.dataset.id; }); document.startViewTransition(() => set(f)).finished.finally(() => { li.forEach(e => { e.style.viewTransitionName = ''; }); track.style.viewTransitionName = ''; }); };
F.forEach(b => b.addEventListener('click', () => move(b.dataset.f)));
const hash = () => { const h = location.hash.slice(1); if (h === 'perfume' || h === 'body') { set(h); const y = $('#list').getBoundingClientRect().top + scrollY + 40; lenis ? lenis.scrollTo(y, { immediate: true }) : scrollTo(0, y); go(); } }; addEventListener('hashchange', hash); if (location.hash) { hash(); addEventListener('load', hash, { once: true }); }
