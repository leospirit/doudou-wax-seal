"""收信人模式：给蜡封加一块真正可点的热区（原 .seal-hit 在 start 的 hero 里，done 模式下整块被隐藏 → 点不到）。"""
from pathlib import Path

APP = Path(__file__).resolve().parent.parent / "site" / "js" / "app.js"
s = APP.read_text(encoding="utf-8")


def sub(old, new, why):
    global s
    assert s.count(old) == 1, f"anchor miss ({s.count(old)}): {why}"
    s = s.replace(old, new)
    print("patched:", why)


sub(
    "function unseal() {",
    """let unsealHit = null
function placeUnsealHit() {
  /* done 模式（收信人）里 start 那张 hero 整块是隐藏的，.seal-hit 摸不到，
     所以在蜡封上现挂一块热区，位置/大小跟着蜡走 */
  const stage = $('stage')
  const active = document.body.dataset.recipient && stage.dataset.mode === 'done'
  if (!active) { if (unsealHit) { unsealHit.remove(); unsealHit = null } return }
  const wax = $('dome') || $('sealG')
  if (!wax) return
  if (!unsealHit) {
    unsealHit = document.createElement('button')
    unsealHit.id = 'unsealHit'
    unsealHit.type = 'button'
    unsealHit.setAttribute('aria-label', 'Break the seal and read the letter')
    unsealHit.style.cssText = 'position:absolute;transform:translate(-50%,-50%);border:0;padding:0;' +
      'border-radius:50%;background:none;cursor:pointer;z-index:7;outline-offset:6px'
    unsealHit.addEventListener('click', unseal)
    stage.appendChild(unsealHit)
  }
  const s2 = stage.getBoundingClientRect(), r = wax.getBoundingClientRect()
  const d = Math.max(56, Math.max(r.width, r.height) * 1.15)
  unsealHit.style.left = (r.left - s2.left + r.width / 2) + 'px'
  unsealHit.style.top = (r.top - s2.top + r.height / 2) + 'px'
  unsealHit.style.width = d + 'px'
  unsealHit.style.height = d + 'px'
}

function unseal() {""",
    "placeUnsealHit()",
)

# 模式切换 / 落位 / 缩放之后重新贴一次
sub("  else $('stage').classList.remove('holding')\n  summary()\n}", "  else $('stage').classList.remove('holding')\n  summary()\n  placeUnsealHit()\n}", "setModeRaw -> placeUnsealHit")
sub("  placeGrab()\n  applyLight()\n}\nfunction setScale", "  placeGrab()\n  applyLight()\n  placeUnsealHit()\n}\nfunction setScale", "applyPlace -> placeUnsealHit")

APP.write_text(s, encoding="utf-8")
print("done")

