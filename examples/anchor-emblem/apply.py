"""把自绘的「锚」火漆图案装进一份 site/ 副本。

用法（在仓库根目录）：
    python examples/anchor-emblem/apply.py
产出：
    build/anchor-variant/        可直接静态托管的站点副本（锚 = 最后一枚印章）

改动三处：
  1. index.html  —— 加 <symbol id="motifAnchor">
  2. js/app.js   —— MOTIFS 加一条 { id:'anchor', href:'#motifAnchor' }
  3. js/app.js   —— EMBLEMS 末尾加 { name:'Anchor', motif: 3 }
装完的下标：桌面端 e=6 是锚；手机端（没有 Logo 那格）e=5 是锚。
"""
import re
import shutil
from pathlib import Path

ROOT = Path(__file__).resolve().parents[2]
SRC = ROOT / "site"
OUT = ROOT / "build" / "anchor-variant"

SYMBOL = (
    '        <symbol id="motifAnchor" viewBox="0 0 100 100">'
    '<path fill-rule="evenodd" d="M50 6a9 9 0 1 0 0 18a9 9 0 1 0 0-18z M50 10.5a4.5 4.5 0 1 1 0 9a4.5 4.5 0 1 1 0-9z"/>'
    '<rect x="45.5" y="22" width="9" height="57" rx="2"/>'
    '<rect x="25" y="30" width="50" height="7.5" rx="3.7"/>'
    '<path d="M15 57c0 19.5 15 33 35 33s35-13.5 35-33l-9.5 3.5c-2 13-11.5 21-25.5 21s-23.5-8-25.5-21z"/>'
    '<path d="M15 57l-9-13 19 4.5z"/><path d="M85 57l9-13-19 4.5z"/>'
    "</symbol>"
)

if OUT.exists():
    shutil.rmtree(OUT)
shutil.copytree(SRC, OUT)

# 1) index.html：把 symbol 塞在 motifSprig 后面
idx = OUT / "index.html"
html = idx.read_text(encoding="utf-8")
assert "motifAnchor" not in html, "已经装过了"
anchor = '<symbol id="motifSprig" viewBox="0 0 100 100"></symbol>'
assert html.count(anchor) == 1, "找不到 motifSprig 占位"
html = html.replace(anchor, anchor + "\n" + SYMBOL)
idx.write_text(html, encoding="utf-8")
print("index.html: + symbol#motifAnchor")

# 2) app.js：MOTIFS / EMBLEMS
app = OUT / "js" / "app.js"
js = app.read_text(encoding="utf-8")

tree = "  { id: 'tree', name: 'Tree', href: '#motifSprig' },"
assert js.count(tree) == 1, "MOTIFS 锚点没找到"
js = js.replace(tree, tree + "\n  { id: 'anchor', name: 'Anchor', href: '#motifAnchor' },")
print("app.js: + MOTIFS.anchor")

m = re.search(r"(const EMBLEMS = \[)(.*?)(\]\r?\n)", js, re.S)
assert m, "EMBLEMS 没找到"
js = js[:m.end(2)] + ", { name: 'Anchor', motif: 3 }" + js[m.end(2):]
app.write_text(js, encoding="utf-8")
print("app.js: + EMBLEMS.Anchor (motif=3)")

print("产出:", OUT.relative_to(ROOT))
print("预览: python -m http.server 8080 --directory build/anchor-variant")
print("      然后 /index.html?seal=30112&wax=2&paper=0&e=6")
