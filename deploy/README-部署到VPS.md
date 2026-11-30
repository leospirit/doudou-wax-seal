# 部署到自己的 VPS

## 先说结论：能不能"保证链接都能打开"

**能，而且比你现在挂在 GitHub Pages 上更稳。** 原因是这套东西是**纯静态**的：

- 正文跟着链接走（`?msg=`），封蜡参数（`seal/wax/paper/e`）也在链接里；
- 服务器只负责把 `index.html + js + css + 图片字体` 发出去，**不存任何信件、不需要数据库、不需要接口**；
- 所以「能不能打开」只取决于两件事：**域名/DNS 通、Web 服务在跑**。没有"数据丢了链接失效"这类风险。

反过来，现在这套放在 `leospirit.github.io` 上，在国内网络经常打不开或很慢——换成自己的 VPS 主要就是解决这个。

## 一、你需要准备的

| 项 | 说明 |
|---|---|
| VPS | 1 核 1G 够了，纯静态很轻 |
| 域名（可选但强烈建议） | 没域名只能 `http://IP:端口`，微信里分享体验差、也无法签 HTTPS |
| HTTPS 证书 | 用 Caddy 全自动；用 nginx 就 certbot |
| 备案 | **如果 VPS 在中国大陆**：80/443 必须完成 ICP 备案，否则会被拦。海外 VPS 不需要 |

## 二、三种部署方式，任选

### A. 最省事：Caddy（自动 HTTPS）

```bash
# VPS 上
apt install -y caddy
cp deploy/Caddyfile /etc/caddy/Caddyfile      # 改里面的域名
systemctl reload caddy
```

```bash
# 本机
./deploy/deploy.sh root@<VPS_IP>              # 同步 site/ → /var/www/doudou
```

### B. 常规：nginx + certbot

```bash
# VPS 上
cp deploy/nginx.conf /etc/nginx/conf.d/doudou.conf   # 改 server_name
nginx -t && systemctl reload nginx
apt install -y certbot python3-certbot-nginx
certbot --nginx -d seal.example.com                  # 自动签证书 + 自动续期
```

```bash
# 本机
./deploy/deploy.sh root@<VPS_IP>
```

### C. Docker（连 nginx 都不用装）

```bash
docker build -t doudou-seal .
docker run -d --name doudou-seal -p 8080:80 --restart unless-stopped doudou-seal
# 前面再挂一层 Caddy/nginx 做 HTTPS，或直接 http://IP:8080 先用着
```

## 三、部署完的自检清单

```bash
# 1) 文件在不在
curl -sI https://seal.example.com/ | head -3
curl -sI https://seal.example.com/js/app.js | head -3

# 2) 关键资源都 200（少一个就会出现"页面空着/没字"）
for p in / /index.html /js/app.js /js/doudou-logos.js /styles/page.css /desk/back.webp; do
  printf '%-24s %s\n' "$p" "$(curl -s -o /dev/null -w '%{http_code}' https://seal.example.com$p)"
done
```

浏览器里再验三件事：

1. 打开 `/index.html?seal=30112&wax=2&paper=0&e=4` → 看到封好的信封（豆豆火漆）
2. **点一下蜡封** → 信纸展开，读到内置样板信
3. 打开一条带 `&msg=` 的链接 → 读到的是那条链接里的正文

## 四、分享给别人时的注意事项

1. **链接长度**：正文 base64 后约放大 1.35 倍，1400 字会超过 2 K，微信/短信可能截断。
   长信要么控制在 1000 字内，要么把正文写进 `site/js/letter-keats.js`，分享站点根链接。
2. **HTTPS 很重要**：`navigator.clipboard.writeText` 只在安全上下文可用，http 下会退化（代码里有 `execCommand` 兜底，但体验差些）。
3. **微信内置浏览器**：能打开、能点蜡封；但"复制链接"可能被拦，建议让对方用系统浏览器打开。
4. **字体**：页面里 7 个展示字体走 Google Fonts（`fonts.googleapis.com`）。国内加载失败时**会自动回退到系统字体**，布局和交互不受影响，只是标题字不同。想彻底去掉外部请求，删掉 `site/index.html` 里那两行 `<link ... fonts.googleapis.com ...>` 即可（我另外已经把统计 beacon 删了，现在全站只剩这一处外部请求）。
5. **更新不用清缓存**：`index.html` 已配 `no-cache`，静态资源 7 天，改完 `deploy.sh` 一推就生效。

## 五、常见打不开的原因（按概率排）

| 现象 | 原因 | 处理 |
|---|---|---|
| 整站超时 | 大陆 VPS 没备案 / 防火墙没开 80、443 | 备案，或 `ufw allow 80,443` |
| 403 / 404 | root 指错目录，或 `index.html` 不在 root 里 | 检查 `root /var/www/doudou` 与 `ls` |
| 页面出来了但白屏/没样式 | JS、CSS 404（目录层级传错） | 上面自检清单逐条 curl |
| 点蜡封没反应 | 用的是老版本（拆封是后加的） | 重新 `deploy.sh`，强刷 |
| 链接被截断 | `msg` 太长 | 缩短正文 |
| 微信里打不开 | 域名被拦/未备案 | 换域名或用系统浏览器 |
