"""给收信人加"拆封"动作，并让正文随链接走（?msg=<base64url(JSON)>）。"""
from pathlib import Path

APP = Path(__file__).resolve().parent.parent / "site" / "js" / "app.js"
s = APP.read_text(encoding="utf-8")


def sub(old, new, why, count=1):
    global s
    n = s.count(old)
    assert n == count, f"anchor miss ({n}): {why}"
    s = s.replace(old, new)
    print("patched:", why)


# 1) base64url 小工具（放在 PAGE_QUERY 之后）
sub(
    "const PAGE_QUERY = new URLSearchParams(location.search)",
    "const PAGE_QUERY = new URLSearchParams(location.search)\n"
    "const b64u = s => btoa(String.fromCharCode.apply(null, new TextEncoder().encode(s)))"
    ".replace(/\\+/g, '-').replace(/\\//g, '_').replace(/=+$/, '')\n"
    "const unb64u = s => new TextDecoder().decode(Uint8Array.from(atob(s.replace(/-/g, '+').replace(/_/g, '/')), c => c.charCodeAt(0)))",
    "b64url helpers",
)

# 2) 收信人：拆封
sub(
    "function openFromStart(target) {",
    """function unseal() {
  /* 收信人专用：点一下蜡封 → 蜡封裂开落下 → 展开信纸 */
  if ($('stage').dataset.mode !== 'done' || !document.body.dataset.recipient) return
  const g = $('sealG'), sh = $('shadowG'), reduce = matchMedia('(prefers-reduced-motion: reduce)').matches
  const reveal = () => {
    for (const el of [g, sh]) if (el) el.style.visibility = 'hidden'
    setMode('letter')
  }
  if (reduce || !g || !g.animate) return reveal()
  try {
    g.animate([{ opacity: 1, transform: 'none' }, { opacity: 0, transform: 'translateY(-26px) scale(.86)' }],
      { duration: 420, easing: 'cubic-bezier(.3,.7,.2,1)', fill: 'forwards' })
    if (sh) sh.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 320, fill: 'forwards' })
  } catch (e) {}
  setTimeout(reveal, 420)
}

function openFromStart(target) {""",
    "unseal()",
)

# 3) 蜡封可点：收信人点了就拆封
sub(
    "$('startRead').onclick = $('sealHit').onclick = () => openFromStart('letter')",
    "$('startRead').onclick = () => openFromStart('letter')\n"
    "$('sealHit').onclick = () => (document.body.dataset.recipient && $('stage').dataset.mode === 'done') ? unseal() : openFromStart('letter')",
    "sealHit -> unseal for recipient",
)

# 4) 提示文案：收信人看到的是"点蜡封拆信"
sub(
    "$('sealHint').textContent = mode === 'done' ? 'or tap the seal to pour it again' : 'or press Enter'",
    "$('sealHint').textContent = mode === 'done' ? (document.body.dataset.recipient ? 'Tap the seal to break it open' : 'or tap the seal to pour it again') : 'or press Enter'",
    "hint text for recipient",
)

# 5) 分享链接带上正文
sub(
    "  if (state.mode === 'text') { u.searchParams.set('text',",
    "  if (write.from === 'write' && CONTENT && CONTENT.body) { try { u.searchParams.set('msg', b64u(JSON.stringify(CONTENT))) } catch (e) {} }\n"
    "  if (state.mode === 'text') { u.searchParams.set('text',",
    "shareUrl carries the written letter",
)

# 6) 打开链接时还原正文
sub(
    "  document.body.dataset.recipient = '1'\n  return true",
    "  const msg = PAGE_QUERY.get('msg')\n"
    "  if (msg) { try { const o = JSON.parse(unb64u(msg)); if (o && typeof o.body === 'string') CONTENT = { ...o } } catch (e) {} }\n"
    "  document.body.dataset.recipient = '1'\n  return true",
    "readShared restores letter from ?msg",
)

# 7) 演示钩子：?open 直接拆封
sub(
    "setMode(SHARED ? 'done' : STARTS ? 'start' : 'letter')",
    "setMode(SHARED ? 'done' : STARTS ? 'start' : 'letter')\n"
    "/* demo hook: ?open 直接拆封（也方便截图/自测） */\n"
    "if (PAGE_QUERY.has('open')) setTimeout(unseal, 500)",
    "?open demo hook",
)

APP.write_text(s, encoding="utf-8")
print("done")
