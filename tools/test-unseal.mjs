// CDP：检查收信人模式下蜡封热区是否真的可点，并实际点一下。
const url = process.argv[2];
const PORT = process.env.CDP_PORT || 9333;
const version = await (await fetch(`http://127.0.0.1:${PORT}/json/version`)).json();
const ws = new WebSocket(version.webSocketDebuggerUrl);
let id = 0; const pending = new Map();
ws.addEventListener('message', (e) => { const m = JSON.parse(e.data); if (m.id && pending.has(m.id)) { pending.get(m.id)(m); pending.delete(m.id); } });
const send = (method, params = {}, sessionId) => new Promise((res) => { const mid = ++id; pending.set(mid, res); ws.send(JSON.stringify({ id: mid, method, params, sessionId })); });
await new Promise((r) => ws.addEventListener('open', r));
const { result: { targetId } } = await send('Target.createTarget', { url: 'about:blank' });
const { result: { sessionId } } = await send('Target.attachToTarget', { targetId, flatten: true });
const call = (m, p) => send(m, p, sessionId);
await call('Page.enable'); await call('Runtime.enable');
await call('Page.navigate', { url });
await new Promise((r) => setTimeout(r, 9000));
const ev = async (x) => (await call('Runtime.evaluate', { expression: x, returnByValue: true, awaitPromise: true })).result?.result?.value;

console.log('probe:', JSON.stringify(await ev(`(() => {
  const h = document.getElementById('unsealHit');
  const wax = document.getElementById('dome').getBoundingClientRect();
  const cx = Math.round(wax.x + wax.width/2), cy = Math.round(wax.y + wax.height/2);
  const top = document.elementFromPoint(cx, cy);
  const r = h && h.getBoundingClientRect();
  return {
    mode: document.querySelector('#stage').dataset.mode,
    overlay: h ? {x: Math.round(r.x), y: Math.round(r.y), w: Math.round(r.width), h: Math.round(r.height)} : null,
    waxCenter: {cx, cy},
    topElement: top ? (top.id || top.className || top.tagName) : null
  };
})()`)));

const click = await ev(`(() => {
  const h = document.getElementById('unsealHit');
  if (!h) return 'no overlay';
  h.click();
  return 'clicked';
})()`);
await new Promise((r) => setTimeout(r, 1600));
const after = await ev(`({
  mode: document.querySelector('#stage').dataset.mode,
  overlay: !!document.getElementById('unsealHit'),
  text: (document.querySelector('#iFlat')?.innerText || '').replace(/\\s+/g,' ').slice(0, 60)
})`);
console.log('click:', click, '→', JSON.stringify(after));
console.log(after && after.mode === 'letter' ? 'PASS: 拆封成功' : 'FAIL');
ws.close();
