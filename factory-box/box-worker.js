import { makeCore } from './box-core.js';
let core = null; const wait = [];
onmessage = async ({ data: [k, ...a] }) => {
  if (k === 'init') { try { core = await makeCore(a[0], a[1], (n, v) => postMessage([n, v])); for (const [f, ...x] of wait) core[f](...x); wait.length = 0; } catch (e) { postMessage(['fail', String(e)]); } return; }
  core ? core[k](...a) : wait.push([k, ...a]);
};
