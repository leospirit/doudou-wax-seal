# 上传到自己的 GitHub

仓库已经在本地做好了（`git init` + 首次 commit 已完成），只差一个远程地址。

## A. 本机直接推（推荐，一次搞定）

1. 先去 GitHub 建一个**空仓库**（不要勾 README / .gitignore / license）：
   打开 <https://github.com/new> → Repository name 填 `doudou-wax-seal` → Create repository。

2. 回来执行（把 `<你的用户名>` 换掉）：

```powershell
cd doudou-wax-seal
git remote add origin https://github.com/<你的用户名>/doudou-wax-seal.git
git push -u origin main
```

3. 第一次推送会弹 GitHub 登录窗口（Git Credential Manager 在，浏览器里点授权即可）。
   如果它问密码，别填账号密码，去
   <https://github.com/settings/tokens> 生成一个 classic token（勾 `repo`），当密码粘贴。

推完刷新仓库页就能看到代码。

## B. 网页兜底（不想用命令行）

把 `doudou-wax-seal/` 整个文件夹压缩成 zip，在 GitHub 仓库页点
**Add file → Upload files**，把解压后的文件拖进去（注意保持 `site/`、`tools/` 这些目录层级，
网页上传支持拖文件夹），然后 Commit。

## 推完之后：开 GitHub Pages（可选，但有它就有公网链接）

仓库 **Settings → Pages → Source** 选 **GitHub Actions**（不要选 Deploy from a branch）。
之后每次 `git push` 到 `main`，`.github/workflows/pages.yml` 会自动把 `site/` 发上去：

```
https://<你的用户名>.github.io/doudou-wax-seal/
```

带印章参数的直达链接：

```
https://<你的用户名>.github.io/doudou-wax-seal/index.html?seal=30112&wax=2&paper=0&e=4   ← 豆豆 · 环
https://<你的用户名>.github.io/doudou-wax-seal/index.html?seal=30112&wax=3&paper=1&e=5   ← 豆豆 · 芯
```

（`site/` 里全是相对路径，放在子目录下也能正常跑。）

## 换一台电脑继续改

> 详细清单见 [新电脑部署手册.md](新电脑部署手册.md)。


```bash
git clone https://github.com/<你的用户名>/doudou-wax-seal.git
cd doudou-wax-seal
python3 -m http.server 8080 --directory site     # 预览
```

改完提交：

```bash
git add -A
git commit -m "改了什么"
git push
```

## 几个提醒

- `site/js/doudou-logos.js` 是**生成物**（280 KB base64），改校徽图案请跑 `python tools/gen_masks.py` 重生成，
  不要手改；模板源图在 `assets/logo-source.webp`。
- `single-file/doudou-seal.html` 也是生成物（`python tools/bundle_single.py`），改完 `site/` 记得重打一次。
- 仓库里不含上游站点的构建产物，只有本项目的源码与素材。
- 校徽图形归学校所有，别拿去商用。

