# examples/ — 两个可选例子

都是**可选**的，主站 `site/` 不依赖它们。

## 1. `anchor-emblem/` 自绘的「锚」印章

```bash
python examples/anchor-emblem/apply.py
# 产出 build/anchor-variant/（站点副本）
python -m http.server 8080 --directory build/anchor-variant
# 打开 /index.html?seal=30112&wax=2&paper=0&e=6
```

脚本只在副本上改三处，不动 `site/`：

1. `index.html` 加 `<symbol id="motifAnchor">`（自带 path，不像内置的 Flower/Tree 那样运行时生成）
2. `app.js` 的 `MOTIFS` 加 `{ id:'anchor', href:'#motifAnchor' }`
3. `app.js` 的 `EMBLEMS` 末尾加 `{ name:'Anchor', motif: 3 }`

装完的下标：**桌面端 `e=6`**，手机端（没有 Logo 那格）`e=5`。

![锚印章压在勃艮第蜡上](anchor-emblem/preview.jpg)

> 想永久并进主站，就把这三处改动直接落到 `site/`；`apply.py` 里的 diff 可以直接照抄。

## 2. `letter-zh.js` 一封中文样板信

```bash
cp examples/letter-zh.js site/js/letter-zh.js
# 然后编辑 site/js/letter-picker.js，把 pool 改成 ['ballou','keats','zh']
```

打开 `/index.html?letter=zh`。

⚠️ 中文排版提醒：`paginate()` 是按空格断行的，中文没有空格 → **一个超长段落不会被拆到下一页**，会整段挤走。
每段控制在 60–80 字以内最稳。

