// The next page opens like a lens: a circle grows from the glass that was touched. Runs before the first paint.
(() => {
  const KEY = 'night-garden-iris', calm = matchMedia('(prefers-reduced-motion:reduce)').matches, hush = v => { for (const p of [v.ready, v.finished]) p.catch(() => {}); };
  addEventListener('click', e => { const a = e.target.closest?.('a[data-iris]'); if (!a) return; let b = (a.querySelector('img') || a).getBoundingClientRect(); if (a.dataset.iris) { const [x, y] = innerWidth < innerHeight ? [.5, .58] : a.dataset.iris.split(' ').map(Number), r = innerHeight * .2; b = { left: x * innerWidth - r, top: y * innerHeight - r, width: r * 2, height: r * 2 }; } try { sessionStorage.setItem(KEY, JSON.stringify([(b.left + b.width / 2) / innerWidth, (b.top + b.height / 2) / innerHeight, b.width / 2])); } catch {} }, true);
  addEventListener('pageswap', e => { const v = e.viewTransition; if (!v) return; hush(v); const to = e.activation?.entry?.url || ''; if (calm || !/\/bar\//.test(to)) v.skipTransition(); });
  addEventListener('pagereveal', e => { let at = null; try { at = JSON.parse(sessionStorage.getItem(KEY)); sessionStorage.removeItem(KEY); } catch {} const v = e.viewTransition; if (!v) return; hush(v); if (calm) return v.skipTransition(); if (!at) return;
    const r = document.documentElement; r.classList.add('iris'); r.style.setProperty('--ix', at[0] * 100 + '%'); r.style.setProperty('--iy', at[1] * 100 + '%'); r.style.setProperty('--ir', at[2] + 'px'); v.finished.finally(() => r.classList.remove('iris')).catch(() => {}); });
})();
