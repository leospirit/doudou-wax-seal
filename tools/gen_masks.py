"""从校徽源图抠出两枚火漆印章模板（白墨 + 透明底），并打包成 site/js/doudou-logos.js。

印章走 SVG 滤镜 #fLogoMask = flood(#fff) 与 SourceAlpha 做 `in`，
所以**只有 alpha 会被用到**，颜色一律被压成纯白 —— 那就直接输出 alpha 模板。

产出：
  assets/doudou-ring.png   整枚徽章（双环 + 中英文 + 豆子 + 底弧）
  assets/doudou-bean.png   只留中间绿色豆子（含高光缺口）
  site/js/doudou-logos.js  window.DOUDOU_RING / window.DOUDOU_BEAN 两个 data URL

用法： python tools/gen_masks.py
"""
import base64
from pathlib import Path
import numpy as np
from PIL import Image

ROOT = Path(__file__).resolve().parent.parent
SRC = ROOT / "assets" / "logo-source.webp"

im = Image.open(SRC).convert("RGBA")
a = np.asarray(im).astype(np.int16)
r, g, b, al = a[..., 0], a[..., 1], a[..., 2], a[..., 3]

opaque = al > 128
white = (r > 225) & (g > 225) & (b > 225)          # 背景/高光不算墨
green = opaque & (g > 110) & (g > r + 20) & (g > b + 35)
ink = opaque & ~white


def stencil(mask, out_name, pad, size):
    ys, xs = np.where(mask)
    sub = mask[ys.min():ys.max() + 1, xs.min():xs.max() + 1]
    h, w = sub.shape
    side = max(h, w) + pad * 2
    canvas = np.zeros((side, side), bool)
    oy, ox = (side - h) // 2, (side - w) // 2
    canvas[oy:oy + h, ox:ox + w] = sub
    rgba = np.zeros((side, side, 4), np.uint8)
    rgba[..., :3] = 255
    rgba[..., 3] = canvas.astype(np.uint8) * 255
    img = Image.fromarray(rgba, "RGBA").resize((size, size), Image.LANCZOS)
    p = ROOT / "assets" / out_name
    img.save(p)
    print(f"{out_name}: {size}x{size}  {p.stat().st_size / 1024:.0f} KB")
    return base64.b64encode(p.read_bytes()).decode()


ring = stencil(ink, "doudou-ring.png", 10, 900)
bean = stencil(green, "doudou-bean.png", 14, 700)

js = (
    "/* 豆豆校徽 —— 火漆印章 alpha 模板（白墨 / 透明底，靠 #fLogoMask 取 alpha）\n"
    "   由 tools/gen_masks.py 生成，改图请重跑脚本 */\n"
    f"window.DOUDOU_RING = 'data:image/png;base64,{ring}'\n"
    f"window.DOUDOU_BEAN = 'data:image/png;base64,{bean}'\n"
)
out = ROOT / "site" / "js" / "doudou-logos.js"
out.write_text(js, encoding="utf-8")
print("wrote", out.relative_to(ROOT), round(out.stat().st_size / 1024), "KB")
