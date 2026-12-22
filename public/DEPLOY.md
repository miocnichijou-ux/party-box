# 上云部署指南（脱离电脑，随时随地手机秒开）

Party Box v3 已内置完整的云端部署配置（自动 HTTPS 二维码识别、反向代理支持、`/health` 健康检查、`Dockerfile`、`render.yaml`、`fly.toml`），零数据库依赖，**5 分钟即可拿到永久公网网址**。

---

## 方案一：Railway（最省心、零休眠、按量轻付费，强烈推荐）

1. 在 GitHub 上新建一个仓库（设为 **Private 私有**也可以），把 `party-box-v3` 文件夹里的全部文件上传上去（不要上传 `node_modules`）。
2. 打开 [railway.com](https://railway.com) 用 GitHub 登录并开通 Hobby 档（通常只需几美元/月，个人聚会用量极小，具体资费以官网实时页面为准）。
3. 点击 **New Project → Deploy from GitHub Repo**，选中你的仓库。
4. Railway 会自动识别 `Dockerfile` / `package.json` 并构建启动（约 1 分钟）。
5. 进入该服务的 **Settings → Networking → Generate Domain**，点一下即生成专属 HTTPS 网址（如 `https://party-box-xxx.up.railway.app`）。
6. *(可选)* 在 **Settings → Region** 可选择离聚会地点最近的节点（例如 US East；若常和日本朋友远程连麦可选 US West 或 Asia）。
7. 打开这个网址建房，二维码会自动变成公网链接，**朋友无论连 5G 流量还是任何 Wi-Fi，扫码秒进！**

---

## 方案二：Render（付费 Starter 档，一键 Blueprint）

1. 同样将代码推送到你的 GitHub 仓库（内含 `render.yaml`）。
2. 登录 [render.com](https://render.com)，点击 **New → Blueprint**，选择你的仓库。
3. 确认计划为 **Starter**（常驻不休眠、无冷启动等待，具体月费以官网为准）并选择机房区域，点击 **Apply**。
4. 等待约 1 分钟构建完成，即可使用 `https://party-box-xxx.onrender.com` 随时开局！

---

## 方案三：Fly.io（极低延迟、可精准选美东/东京节点）

1. 安装 `flyctl` 命令行并登录：`fly auth login`。
2. 编辑项目根目录的 `fly.toml`，把 `app = "my-party-box-app"` 改成全局唯一的名字，`primary_region` 可选 `iad`（美东）、`sjc`（美西）或 `nrt`（东京）。
3. 在项目目录运行：`fly launch --copy-config --no-deploy` 然后 `fly deploy`。
4. 完成后即可通过 `https://<你的app名>.fly.dev` 访问，默认已配置 `min_machines_running = 1` 永不休眠。

---

## 聚会神器小技巧：把网页变成手机 App 图标

上线拿到 HTTPS 网址后，在 iPhone Safari 打开该网址 → 点击底部分享按钮 → **「添加到主屏幕」**，桌面上就会多出一个像原生 App 一样的「破冰桌游」图标，聚会时一点就开！
