// 端到端：写一封自己的信 → 分享链接里是否带上正文（msg）
// 用法: node tools/test-write-share.mjs "<site url>"
const url = process.argv[2];
const PORT = process.env.CDP_PORT || 9333;
const v = await (await fetch(`http://127.0.0.1:${PORT}/json/version`)).json();
const ws = new WebSocket(v.webSocketDebuggerUrl);
let id = 0; const p = new Map();
ws.addEventListener('message', (e) => { const m = JSON.parse(e.data); if (m.id && p.has(m.id)) { p.get(m.id)(m); p.delete(m.id); } });
const send = (m, q = {}, s) => new Promise((r) => { const i = ++id; p.set(i, r); ws.send(JSON.stringify({ id: i, method: m, params: q, sessionId: s })); });
await new Promise((r) => ws.addEventListener('open', r));
const { result: { targetId } } = await send('Target.createTarget', { url: 'about:blank' });
const { result: { sessionId } } = await send('Target.attachToTarget', { targetId, flatten: true });
const call = (m, q) => send(m, q, sessionId);
await call('Page.enable'); await call('Runtime.enable');
await call('Page.navigate', { url });
await new Promise((r) => setTimeout(r, 8000));
const ev = async (x) => (await call('Runtime.evaluate', { expression: x, returnByValue: true, awaitPromise: true })).result?.result?.value;

// 1) 进入写信
console.log('start mode:', await ev(`document.querySelector('#stage').dataset.mode`));
await ev(`document.querySelector('#startWrite').click()`);
await new Promise((r) => setTimeout(r, 2500));
console.log('write mode:', await ev(`document.querySelector('#stage').dataset.mode`));

// 2) 填正文
const typed = await ev(`(() => {
  const dear = document.querySelector('#wDear'), body = document.querySelector('#wBody'), sign = document.querySelector('#wSign');
  if (!body) return 'no editor';
  dear.textContent = '亲爱的豆豆：';
  body.textContent = '这封是从我自己写的。火漆是按下去的，不是画的。读到这里，说明它真的被拆开了。';
  sign.textContent = '写信的人';
  for (const el of [dear, body, sign]) el.dispatchEvent(new Event('input', { bubbles: true }));
  return body.textContent.length;
})()`);
console.log('typed chars:', typed);

// 3) 封蜡（commitWrite）
await ev(`document.querySelector('#sealIt').click()`);
await new Promise((r) => setTimeout(r, 2500));
console.log('after seal click, mode:', await ev(`document.querySelector('#stage').dataset.mode`));

// 4) 取分享链接
const share = await ev(`(() => { try { return window.__seal.shareUrl() } catch (e) { return 'ERR ' + e.message } })()`);
const s = String(share || '');
console.log('shareUrl length:', s.length, '| has msg:', s.includes('&msg=') || s.includes('?msg='));
const m = s.match(/[?&]msg=([^&]+)/);
if (m) {
  const decoded = Buffer.from(m[1].replace(/-/g, '+').replace(/_/g, '/'), 'base64').toString('utf8');
  console.log('msg decodes to:', decoded.slice(0, 120));
  console.log(decoded.includes('火漆是按下去的') ? 'PASS: 正文进去了' : 'FAIL: 正文没进去');
} else {
  console.log('FAIL: 链接里没有 msg');
}
ws.close();
