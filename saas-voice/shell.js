// 머리, 꼬리, 움직임 멈추기. 모든 페이지가 함께 씁니다.
import { calm } from './scene.js';
const root = new URL('./', import.meta.url).href, inner = document.documentElement.dataset.depth === '1', up = inner ? '../' : './', D = document;
export const live = D.createElement('p'); live.className = 'sr'; live.setAttribute('role', 'status'); D.body.append(live); export const say = t => { live.textContent = ''; setTimeout(() => live.textContent = t, 30); };
const b = D.getElementById('calm'), paint = () => { b.textContent = calm.on ? '다시 움직이기' : '움직임 멈추기'; b.setAttribute('aria-pressed', calm.on); }; b.addEventListener('click', () => { calm.set(!calm.on); paint(); }); paint();
const top = D.getElementById('top'), m = D.querySelector('.menu-b'), nav = D.getElementById('nav'), open = v => { top.classList.toggle('open', v); m.setAttribute('aria-expanded', v); m.textContent = v ? '닫기' : '메뉴'; };
m.addEventListener('click', () => open(!top.classList.contains('open'))); nav.addEventListener('click', e => e.target.closest('a') && open(false)); addEventListener('keydown', e => { if (e.key === 'Escape' && top.classList.contains('open')) { open(false); m.focus(); } });
// 내려갈 때는 머리가 비켜 주고, 올라오면 돌아온다. 붙들어 둔 장면 안에서는 그대로 있다
let ly = scrollY; addEventListener('scroll', () => { const y = scrollY, d = y - ly; if (Math.abs(d) < 6) return; ly = y; const st = D.getElementById('stage'), pinned = st && y < st.offsetHeight - innerHeight; top.classList.toggle('away', d > 0 && y > innerHeight * .5 && !pinned && !top.classList.contains('open') && !top.contains(D.activeElement)); }, { passive: true }); top.addEventListener('focusin', () => top.classList.remove('away'));
export const foot = `<div class="fl"><p class="big">샘플은 끝났습니다. <br>이제 여러분 회의 차례입니다.</p><a class="btn" href="${up}price/#start">3시간 무료로 시작</a></div>
<div class="fr"><ul><li><a href="${up}decision/">결정</a></li><li><a href="${up}task/">할 일</a></li><li><a href="${up}question/">질문</a></li><li><a href="${up}meeting/">직접 나눠 보기</a></li><li><a href="${up}price/">요금</a></li></ul><p>문의 <a href="tel:02-000-0000">02-000-0000</a><br>평일 10시부터 18시</p><p class="tiny">가상의 브랜드로 제작한 콘셉트 데모입니다. <a href="${up}../">포트폴리오로 돌아가기</a></p></div>`;
D.querySelectorAll('footer.foot').forEach(f => f.innerHTML = foot);
/** 머리 글자색: data-tone이 붙은 구역을 따라간다 */
export function tones(fn) { const f = () => top.classList.toggle('on-silk', fn()); addEventListener('scroll', f, { passive: true }); f(); return f; }
export async function copy(text, done) { try { await navigator.clipboard.writeText(text); } catch { const t = D.createElement('textarea'); t.value = text; t.style.cssText = 'position:fixed;opacity:0'; D.body.append(t); t.select(); D.execCommand('copy'); t.remove(); } say(done); }
