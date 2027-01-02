// 무대 하나: 소리를 켜면 그 악기의 등이 음에 맞춰 밝아지고 물결이 퍼집니다.
import { $, say, plan, calm, wide } from './shell.js'; import { River, clamp, ss } from './river.js'; import { SC } from './scenes.js';
const host = $('#hero'), id = host.dataset.scene, C = wide() ? SC[id] : SC[id + '-m'] || SC[id], btn = $('.play'), pk = $('.pickme'); let river = null, hit = 0, run = null;
const start = async () => { const r = new River(host, C); r.lv[0] = r.to[0] = C.l0; r.lv[1] = r.to[1] = C.l1; r.tick = dt => { hit *= Math.exp(-dt * 2.6); const k = ss(0, .8, scrollY / innerHeight); r.to[0] = C.l0 * (1 + .05 * Math.sin(r.t * 1.4)) + hit * 1.7 + k * .8; r.to[1] = C.l1 * (1 + .04 * Math.sin(r.t * 1.9 + 2)) + hit * .5 + k * .4; }; try { if (!await r.init()) return; } catch { return; } r.touch(host.parentElement); river = r; window.__river = r; };
if (document.readyState === 'complete') setTimeout(start, 60); else addEventListener('load', () => setTimeout(start, 60), { once: true });
const stop = () => { run?.stop(); run = null; btn.classList.remove('on'); btn.textContent = '소리 켜 보기'; };
btn?.addEventListener('click', async () => { if (run) { stop(); return; } btn.classList.add('on'); btn.textContent = '멈추기'; run = { stop() {} }; const { phrase, PHRASES } = await import('./sound.js'); if (!run) return; const [v, n] = PHRASES[id]; const B = C.bells?.I || Object.values(C.bells || {})[0] || [.5, .4];
  const a = await phrase(v, n, vel => { hit = vel; if (river && !calm.on) river.ring([(B[0] - C.cx) * C.ref * C.asp, C.ref], .6 * vel); }); run = a; say('짧은 가락을 들려드립니다'); setTimeout(() => { if (run === a) stop(); }, a.end + 300); });
document.addEventListener('visibilitychange', () => { if (document.hidden && run) stop(); });
// 종: 누르면 흔들리며 길이에 맞는 음으로 울린다
const bs = [...document.querySelectorAll('.bells button')]; bs.forEach(b => b.addEventListener('click', async () => { if (!calm.on) { b.classList.remove('hit'); b.getBoundingClientRect(); b.classList.add('hit'); } const { chime } = await import('./sound.js'); chime(+b.dataset.m); }));
if (pk) { const f = () => { const v = plan.has(id); pk.setAttribute('aria-pressed', v); pk.textContent = v ? '내 저녁에서 빼기' : '내 저녁에 넣기'; }; pk.addEventListener('click', () => say(plan.toggle(id) ? '내 저녁에 넣었습니다' : '내 저녁에서 뺐습니다')); plan.on(f); f(); addEventListener('pageshow', e => { if (e.persisted) f(); }); }
