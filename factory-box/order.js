import { $, $$, shell, onCalm, isCalm, reduced } from './shell.js';
import { mountQuote } from './quote.js'; import { TYPES, BOARDS, PRINTS, HEX, colorName, calc, won, ship, day, load, fresh, fromUrl, dieline } from './state.js';
const el = $('#quote'), first = fromUrl() || load() || fresh('mail'), tk = $('.ticket'), form = $('form', tk), done = $('.done', tk), nf = n => n.toLocaleString('ko-KR');
// the order sheet: what was chosen, drawn to scale
function sheet(q, r) {
  const T = TYPES[q.type]; tk.classList.toggle('bad', !!r.error); $('.t-name', tk).textContent = T.name; $('.t-size', tk).textContent = `가로 ${q.w} × 세로 ${q.d} × 높이 ${q.h} mm`;
  if (r.error) { $('.t-flat', tk).innerHTML = '<p class="t-bad">펼친 크기가 종이보다 큽니다. 크기를 줄이면 도면이 다시 나옵니다.</p>'; $('.t-list', tk).innerHTML = $('.t-sum', tk).innerHTML = ''; return; }
  const [a, b] = r.flats[0], pad = Math.max(a, b) * .085, fs = Math.max(a, b * 1.25) * .052; $('.t-flat', tk).innerHTML = `<svg viewBox="${-pad * 1.5} ${-pad * .4} ${a + pad * 2} ${b + pad * 1.9}" role="img" aria-label="펼친 크기 가로 ${Math.round(a)} 세로 ${Math.round(b)} 밀리미터 전개도">${dieline(q)}<g fill="none" stroke="#4b1a20" stroke-width="${fs * .09}"><path d="M0 ${b + pad * .55}H${a}M0 ${b + pad * .3}v${pad * .5}M${a} ${b + pad * .3}v${pad * .5}M${-pad * .55} 0V${b}M${-pad * .8} 0h${pad * .5}M${-pad * .8} ${b}h${pad * .5}"/></g><g fill="#4b1a20" font-family="Do Hyeon" font-size="${fs}" text-anchor="middle"><text x="${a / 2}" y="${b + pad * 1.22}">${Math.round(a)} mm</text><text transform="translate(${-pad * .82} ${b / 2}) rotate(-90)">${Math.round(b)} mm</text></g></svg>`;
  $('.t-list', tk).innerHTML = [['수량', nf(q.qty) + '장'], ['종이', BOARDS[q.board].n], ['인쇄', PRINTS[q.print].n], ['색', `겉 ${colorName(q.out)}, 안 ${colorName(q.in)}`]].map(([a, b]) => `<div><dt>${a}</dt><dd>${b}</dd></div>`).join('');
  $('.t-sum', tk).innerHTML = [['종이와 작업', won(r.total - r.die - r.ink)], ['칼판', won(r.die)], ['인쇄', r.ink ? won(r.ink) : '없음'], ['합계', won(r.total), 'all'], ['예상 출고', day(ship(r.days))]].map(([a, b, c]) => `<div${c ? ` class="${c}"` : ''}><dt>${a}</dt><dd>${b}</dd></div>`).join('');
}
const start = f => f(); const quote = mountQuote({ el, calm: isCalm, first, base: '../', near: start, onChange: (q, r) => { sheet(q, r); if (tk.classList.contains('sent')) again(false); } });
shell(); onCalm.push(v => quote.calm(v));
// the first picture is a still of the same scene; the live box takes its place once it is ready
$('#first').addEventListener('error', e => e.target.remove());

form.addEventListener('submit', e => { e.preventDefault(); let bad = null; for (const [n, ok, m] of [['who', v => v.trim().length > 1, '성함이나 가게 이름을 적어 주세요.'], ['tel', v => /^0\d{1,2}-?\d{3,4}-?\d{4}$/.test(v.trim()), '02-000-0000 모양으로 적어 주세요.']]) { const i = form.elements[n], er = $(`#e-${n}`, form), good = ok(i.value); i.setAttribute('aria-invalid', !good); er.textContent = good ? '' : m; if (!good) bad ||= i; } if (bad) return bad.focus();
  form.hidden = true; done.hidden = false; tk.classList.add('sent'); quote.scene?.shut(1); $('p', done).textContent = `${form.elements.who.value.trim()} 님, 도면과 확정 금액을 준비하는 단계까지 보여 드렸습니다. 데모라서 적으신 내용은 어디에도 보내거나 저장하지 않았습니다.`; $('h3', done).focus({ preventScroll: true }); if (innerWidth < 760 || done.getBoundingClientRect().top < 90) done.scrollIntoView({ block: 'start', behavior: isCalm() ? 'instant' : 'smooth' }); });
form.addEventListener('input', e => { const i = e.target; if (i.getAttribute('aria-invalid') === 'true') { i.setAttribute('aria-invalid', 'false'); $(`#e-${i.name}`, form).textContent = ''; } });
function again(focus = true) { form.hidden = false; done.hidden = true; tk.classList.remove('sent'); quote.scene?.shut(0); if (focus) form.elements.who.focus(); } $('.again', tk).addEventListener('click', () => again());
// the box turns a little while the order sheet is read
new IntersectionObserver(e => { const on = e[0].isIntersecting; document.documentElement.classList.toggle('reading', on); quote.scene?.spin(on ? .42 : 0); }, { rootMargin: '0px 0px -50% 0px' }).observe(tk);
if (location.hash === '#request') { const go = () => $('#request').scrollIntoView({ behavior: 'instant', block: 'start' }); requestAnimationFrame(go); addEventListener('load', go, { once: true }); }
