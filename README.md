# 豆豆火漆 · Wax Seal

> **换电脑 / 换人接手？先看 [docs/新电脑部署手册.md](docs/新电脑部署手册.md)** —— 环境要求、生成物、13 条踩坑点、回归自检、故障表都在里面。

把「北京市海淀区太平路小学」的豆豆校徽做成的一枚网页火漆印章：写信 → 折信 → 选纸选蜡 → 压印 → 封口 → 发链接。
纯静态前端，无构建、无后端、无依赖；`site/` 直接静态托管即可，`single-file/doudou-seal.html` 双击就能跑。

灵感与底座来自 [FeralUI](https://feralui.dev) 的 Love Letter 作品（作者 Sarthak Navalekar），
本项目在其基础上做了两件事：加了两枚豆豆校徽印章、去掉了站方的 FeralUI mark 面。

![六个可选印章面](docs/img/emblems-sheet.png)

## 快速开始

```bash
# 本地预览（任选一种）
python3 -m http.server 8080 --directory site     # → http://127.0.0.1:8080/
./scripts/start-linux.sh 8080                    # 同上，带提示
scripts\start-windows.bat                        # Windows 双击
```

或者干脆双击 `single-file/doudou-seal.html`——单文件，CSS/JS/字体/贴图/两枚印章全内联，`file://` 直接跑。

### 直达链接

```
/index.html?seal=30112&wax=2&paper=0&e=4   ← 豆豆 · 环（勃艮第红蜡）
/index.html?seal=30112&wax=3&paper=1&e=5   ← 豆豆 · 芯（森林绿蜡）
/index.html?dock=1&tab=emblem&emblem=4     ← 直接打开蜡封调戏台，轮盘停在「豆豆 · 环」
```

正常流程：**Write a letter → 打几个字 → Seal the letter → 底部 Emblem → 轮盘左右滑**。

## 可选印章面（6 个）

| `?e=` | 名称 | 说明 | 桌面 | 手机 |
|---|---|---|---|---|
| 0 | Flower | 内置六瓣花 | ✓ | ✓ |
| 1 | Tree | 内置细枝 + 五叶 | ✓ | ✓ |
| 2 | Initials | 首字母 ≤3 字，7 种字体 | ✓ | ✓ |
| 3 | Logo | 上传 SVG/PNG（未上传时不换面） | ✓ | ✗ |
| 4 | 豆豆 · 环 | 整枚校徽：双环 + 中英文 + 豆子 + 底弧 | ✓ | ✓ |
| 5 | 豆豆 · 芯 | 只留中间那颗豆子 | ✓ | ✓ |

手机端没有 `Logo` 那格，所以是 `e=3` → 环、`e=4` → 芯。详见 [docs/图案清单.md](docs/图案清单.md)。

其它参数：`wax=0..7`（蜡色）、`paper=0..9`（纸张）、`seal=<家族1-7><种子4位>`（蜡形与形状种子）、`lite`（关掉纸张烘焙的轻量模式）。

## 目录

> 仓库里放了哪些、为什么没放上游镜像/压缩包：见 [docs/归档说明.md](docs/归档说明.md)。可选的锚印章与中文样板信在 [examples/](examples/)。


```
site/                    可运行站点（index.html + styles/ + js/ + desk/ + fonts/）
single-file/             单文件版，双击即开，便于分发
assets/                  校徽源图 + 两枚 alpha 模板（白墨/透明底）
tools/gen_masks.py       从源图抠出两枚印章模板 → site/js/doudou-logos.js
tools/bundle_single.py   把 site/ 打成一个自包含 HTML
docs/                    图案清单、技术说明、渲染截图
scripts/                 本地启动脚本
```

## 技术要点

- 印章走 SVG `<image>` + 滤镜 `#fLogoMask`：**只吃 alpha**，颜色一律压成纯白（凹印版变黑）。
  所以模板必须是「透明底 + 实心墨」，见 `tools/gen_masks.py`。
- 位图印章用等比系数收进蜡面凹槽（`fitK`）：环 `.82`、芯 `.92`，避免椭圆蜡把外环挤到蜡边高光里。
- 轮盘缩略图要反相（`filter:invert(1)`），否则白墨模板在浅色胶囊里等于隐形。
- 信件数据是纯 JS：`site/js/letter-keats.js` 的 `window.LETTER_TEXT`；换文案只改这个对象。

更多细节见 [docs/技术说明.md](docs/技术说明.md)。

## 部署

> 自建 VPS 的完整步骤、自检清单、常见故障排查：[deploy/README-部署到VPS.md](deploy/README-部署到VPS.md)
> nginx / Caddy / Docker 三种配置都在 deploy/。


- **GitHub Pages**：仓库 Settings → Pages → Source 选 *GitHub Actions*，推到 `main` 即自动发布（`.github/workflows/pages.yml` 已备好）。
- **VPS / 任意静态托管**：把 `site/` 内容拷进根目录即可，无构建步骤。

## 许可

代码沿用上游作品的授权习惯；校徽图形归北京市海淀区太平路小学所有，仅作校内/个人使用，请勿商用。

## 收信人怎么拆信

分享出去的链接形如：

```
https://<你的用户名>.github.io/doudou-wax-seal/index.html?seal=30112&wax=2&paper=0&e=4&msg=<base64url>
```

1. 对方打开 → 看到的是一封**封好的信封**（豆豆火漆压在封口上），底栏写「A letter, sealed for you / Someone sealed it for you」。
2. 点一下**蜡封本身** → 蜡封裂开落下 → 信纸展开，读到正文；多页时点「Next page」翻。
3. 底栏「Seal your own」= 对方也想自己写一封。

`msg` 就是发信人写下的正文（`b64u(JSON({date,dear,body,sign,...}))`），由「点分享」时自动拼进链接；
不带 `msg` 的链接（例如手写的演示链接）读的是内置样板信（Keats / Ballou）。
想直接看拆开后的样子，在链接后加 `&open=1`。



