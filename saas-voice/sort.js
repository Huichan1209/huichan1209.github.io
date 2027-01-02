// 직접 쓴 메모를 말끝으로 나눈다. 인공지능이 아니라 정해 둔 규칙이고, 그 사실을 화면에도 적는다.
const Q = /(\?|까요|(?<![끝만])나요|가요|을까|ㄹ까|는지요|죠\?)\s*[.!~]*$/, T = /((?<![갈])게요|겠습니다|맡아요|맡을게|맡기로|부탁해요|부탁드려요|부탁합니다|해 ?주세요|해 ?둘게|해야 (해|돼|합니다|됩니다)|하기)\s*[.!~]*$/, DUE = /(오늘|내일|모레|이번 주|다음 주|[월화수목금토일]요일|\d{1,2}월 ?\d{1,2}일|\d{1,2}일)(까지|에|\s|$)/;
const D = /(기로 (했|하|해|합)|합시다|읍시다|[가-힣]시다|하죠|으로 (하|가)|정했|정합니다|결정|확정|열어요|봬요|갑니다)/;
export function sort(raw) { const m = raw.match(/^\s*([가-힣A-Za-z]{1,8})\s*[:：]\s*(.+)$/), who = m ? m[1] : '', say = (m ? m[2] : raw).trim(); let k = ''; if (Q.test(say)) k = 'q'; else if (T.test(say) || (/까지\s*[.!~]*$/.test(say) && DUE.test(say))) k = 't'; else if (D.test(say)) k = 'd'; const due = k === 't' ? (say.match(DUE)?.[1] || '') : ''; return { who, say, k, due }; }
export const parse = t => t.split(/\n+/).map(s => s.replace(/^[\s\-•*·]+/, '').trim()).filter(Boolean).map((s, i) => ({ id: i, ...sort(s) }));
