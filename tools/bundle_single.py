"""把 site/ 打成一个自包含 HTML：single-file/doudou-seal.html

- styles/*.css            -> 内联 <style>
- js/boot.js, js/doudou-logos.js, js/app.js -> 内联 <script>
- js/letter-picker.js     -> 换成固定的样板信（避免 document.write 在 file:// 下的限制）
- desk/*.webp, fonts/*.woff2 -> data: URI

用法： python tools/bundle_single.py
"""
import base64
import mimetypes
import re
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
SITE = ROOT / "site"
OUT = ROOT / "single-file" / "doudou-seal.html"

html = (SITE / "index.html").read_text(encoding="utf-8")


def data_uri(p: Path) -> str:
    mime = mimetypes.guess_type(p.name)[0] or "application/octet-stream"
    return f"data:{mime};base64," + base64.b64encode(p.read_bytes()).decode()


for css in sorted((SITE / "styles").glob("*.css")):
    tag = f'<link rel="stylesheet" href="styles/{css.name}">'
    if tag in html:
        html = html.replace(tag, f"<style>\n{css.read_text(encoding='utf-8')}\n</style>")
        print("inlined css:", css.name)

for js in ["boot.js", "doudou-logos.js", "app.js"]:
    tag = f'<script src="js/{js}"></script>'
    body = (SITE / "js" / js).read_text(encoding="utf-8").replace("</script>", "<\\/script>")
    if tag in html:
        html = html.replace(tag, f"<script>\n{body}\n</script>")
        print("inlined js:", js, f"{len(body)//1024} KB")

picker = '<script src="js/letter-picker.js"></script>'
letter = (SITE / "js" / "letter-keats.js").read_text(encoding="utf-8")
if picker in html:
    html = html.replace(picker, f"<script>\n{letter}\n</script>")
    print("letter-picker -> keats sample")

for sub in ("desk", "fonts"):
    for f in (SITE / sub).glob("*"):
        rel = f"{sub}/{f.name}"
        n = html.count(rel)
        if n:
            html = html.replace(rel, data_uri(f))
            print(f"embedded {rel} x{n}")

OUT.parent.mkdir(parents=True, exist_ok=True)
OUT.write_text(html, encoding="utf-8")
print("wrote", OUT.relative_to(ROOT), round(OUT.stat().st_size / 1024 / 1024, 2), "MB")
print("remaining local refs:", sorted(set(re.findall(r'(?:src|href)="(?!data:|#|https?:)[^"]+"', html)))[:8])
