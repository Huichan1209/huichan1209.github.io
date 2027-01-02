// 페이지 사이의 이동. 누른 리본은 다음 페이지의 첫 화면이 되고, 그냥 넘어갈 때는 새 페이지가 천처럼 옆에서 덮입니다. 첫 그림보다 먼저 실행되어야 해서 따로 둡니다.
(() => {
  const D = document, R = D.documentElement; R.classList.add('js'); const ROOT = new URL('./', D.currentScript.src).href, inside = u => !!u && u.startsWith(ROOT);
  const quiet = v => { for (const k of ['ready', 'finished', 'updateCallbackDone']) v[k]?.catch(() => {}); };
  let from = null; const put = k => { try { sessionStorage.setItem('badajeok-vt', k); } catch {} }, get = () => { try { const v = sessionStorage.getItem('badajeok-vt'); sessionStorage.removeItem('badajeok-vt'); return v; } catch {} };
  addEventListener('click', e => { const a = e.target.closest?.('a[href]'); from = a && !(e.metaKey || e.ctrlKey || e.shiftKey || a.target) ? a.closest('[data-vt]')?.querySelector('[data-pic]') || null : null; }, true);
  addEventListener('pageswap', e => { const v = e.viewTransition; if (!v) return; quiet(v); if (!inside(e.activation?.entry?.url)) { v.skipTransition(); return; } if (from) { from.style.viewTransitionName = 'pic'; put('pic'); v.finished.catch(() => {}).finally(() => { from && (from.style.viewTransitionName = ''); }); } else put('silk'); });
  addEventListener('pagereveal', e => { const v = e.viewTransition, k = get(); if (!v) return; quiet(v); window.__vt = v.finished.catch(() => {}); const h = D.querySelector('[data-hero]'); R.dataset.vt = k === 'pic' && h ? 'pic' : 'silk'; if (R.dataset.vt === 'pic') h.style.viewTransitionName = 'pic'; v.finished.catch(() => {}).finally(() => { delete R.dataset.vt; if (h) h.style.viewTransitionName = ''; }); });
  addEventListener('pageshow', e => { if (e.persisted) D.querySelectorAll('[data-pic]').forEach(x => x.style.viewTransitionName = ''); });
})();
