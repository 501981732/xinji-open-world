# 归途 · 辛集

[直接打开游戏 · 手机与电脑](https://501981732.github.io/xinji-play/)

在河北辛集开车回家。从教育路出发，东边是国际皮革城，西边是万达广场。可以开车捎一位老乡、乘公交去老城，或沿乡道去王下村送画。

[下载离线游戏](https://github.com/501981732/xinji-open-world/blob/archive/playable/index.html) · [版本记录](docs/versions.md) · [地理核对](docs/geography.md) · [历史试玩版](https://github.com/501981732/xinji-open-world/commits/archive/playable/)

![游戏中俯瞰教育路，左侧万达广场，右侧辛集国际皮革城](docs/images/jiaoyu-road.jpg)

## 开始游戏

登录有权访问本仓库的 GitHub 账号。打开上面的离线游戏链接，点击 **Download raw file**，保存为 `index.html`，用启用了图形加速的 Chrome 或 Edge 打开。这个文件包含模型、贴图、字体和地图，游戏无需联网。浏览器预览页无法直接运行大型 HTML。

进度保存在浏览器本地。换电脑、换浏览器或移动游戏文件前，按 **K → 旅程存档 → 导出存档**，得到一个 ZIP。到新设备选择「旅程存档 → 选择存档」，核对地点、里程和相册，再点「备份并载入」。切换前的进度可在「本机备份」里找回。历史版本建议用独立的浏览器个人资料打开。

存档可能包含「我家」的游戏坐标和相册。取消包含原图时仍保留缩略图。请自行保管 ZIP，无需上传至 GitHub。正在进行的接送和计时挑战需先结束。本机备份随浏览器数据清理而丢失，建议另存一份 ZIP。

| 想做什么 | 操作 |
| --- | --- |
| 驾车和下车 | WASD 或方向键，Shift 加速，空格手刹，E 上下车，V 切换驾驶舱 |
| 找家乡 | M 搜索村、街、交叉路口、地标和坐标。选导航后按 G 领航，X 调速 |
| 逛商圈 | M 搜「万达广场」或「国际皮革城」，在地点卡片进入商场 |
| 骑车、飞行和拍照 | B 骑行，F 起降，飞行时空格升高、Q 降低，P 拍照，O 看相册 |
| 跑任务 | J 打开路书，4 接送乘客，3 做皮贴画，5 带小狗散步 |
| 去苗家营看梨花 | M 搜「百年梨园」，选「赏梨花」或「看挂果」。入口及步道为推定场景 |
| 逛万达二楼 | 6 直达娃娃机。点按瞄准盘，白圈变绿后按空格下爪。2 进车库更换挂件 |
| 看电影和调整画面 | K 打开菜单，T 切换时段，Y 切换天气，I 打开完整说明，R 回到道路 |

![傍晚的万达广场和双塔，灯光为游戏模拟](docs/images/wanda.jpg)

| 二楼中庭 | 驾驶舱与梨宝 |
| --- | --- |
| ![万达二楼中庭模拟](docs/images/atrium.jpg) | ![第一人称驾驶舱后视镜与金秋挂件](docs/images/cabin.jpg) |

## 网页发布

[私有仓库的发布任务](https://github.com/501981732/xinji-open-world/actions/workflows/pages.yml)在每次推送到 `main` 后运行。测试通过才构建网站并发布到独立的 [xinji-play](https://github.com/501981732/xinji-play) 仓库。公开站点提供可运行的客户端、开放路网衍生文件、许可和版本信息。完整工程与开发历史保留在此私有仓库。客户端内容可以被浏览器下载。

- 网址固定为 [501981732.github.io/xinji-play/](https://501981732.github.io/xinji-play/)。已打开的游戏保留当前会话，重新打开或刷新可加载新版本。短时间连续推送只发布最新提交。
- 本地构建使用 `npm run build:pages`。仅 `.cache/site/` 进入公开仓库。发布任务末尾从实际 HTTPS 地址逐字节核对 HTML 和版本文件。
- 部署密钥仅授予公开仓库写权限，私钥放在当前仓库的 Actions Secret `XINJI_PAGES_DEPLOY_KEY` 中。无需个人访问令牌。公开仓库开启 Pages 并选择 `main` 的根目录。请勿在公开仓库中放入其他文件。
- 如需重试，在 Actions 的 Publish Xinji game 中选择主分支重新运行。要回滚游戏，在私有仓库撤销对应的源码变更并推送到 `main`。站点和离线版分开保留存档，迁移前请先导出 ZIP。

## 从源码运行

使用 Node.js 22 或 24 和 npm。在仓库根目录执行以下命令，打开终端输出的本机地址。默认端口为 4173，已占用时会自动另选空闲端口。

```sh
npm ci
npm test
npm run build
npm start
```

`src/` 为游戏代码，`map/` 和 `media/` 是运行所需的输入。`node tools/export-map.mjs` 根据同一套坐标和模型生成 [KML](survey/辛集地理核对.kml) 与 [GeoJSON](survey/辛集地理核对.geojson)。不需要下载原始卫星产品或配置地图密钥。

### 开发与验收

| 命令 | 功能 |
| --- | --- |
| `npm run build:dev` | 生成未压缩的 `.cache/preview/index.html`，可在控制台访问 `window.__game` |
| `npm run build:scene` | 生成独立机位预览器 `.cache/scene/index.html`，用于检查光线与模型 |
| `npm run check` | 测试、正式构建、桌面 Chrome 实机验收 |
| `npm run export:film -- --1080p` | 从正式版输出 95 秒影片《归途 · 辛集的一天》，含原声和片尾署名 |
| `npm run test:browser -- --phone` | 在 390 × 844 触摸视口复测已构建的正式版 |
| `npm run test:transfer` | 在两个独立的浏览器环境中核对跨设备迁移、照片和恢复。加 `-- --file` 检查独立 HTML，或 `-- --viewer` 模拟受限窗口和本机数据库 |
| `npm run verify:history -- --current` | 在完整克隆中核对标签、历版可玩文件和当前生成的 HTML |

浏览器检查通过 Playwright Core 调用已安装的 Chrome。可用 `CHROME_BIN` 指定 Chromium 可执行文件。测试使用临时浏览器配置和独立的本机端口，拒绝外部 HTTP 请求。完整离线版的日常运行不需要安装 Node.js。

导出影片需要 Chrome 和包含 libx264 的 FFmpeg。先运行 `npm run build`，再运行 `npm run export:film` 输出 720p 版本，或加 `-- --1080p` 生成 `dist/辛集的一天-1080p.mp4`。可通过 `FFMPEG_PATH` 指定可执行文件。加 `-- --check` 可以在 `.cache/film/` 快速检查全部机位和音轨。影片从临时浏览器的新旅程拍摄，个人存档不会进入影片。

[完整版本记录](docs/versions.md)列出每版可玩文件及源码的固定链接。第 1–42 版保留可玩文件，第 43 版起含可构建源码。第 57 版以前的 Git 记录为补录。

### 记录新的可玩版本

先在 `main` 提交已通过验收的游戏源码，并确认工作区干净。普通文档和开发工具的修改直接提交即可。为避免覆盖历史，脚本只接受下一个版号和有变化的游戏文件。以下用第 58 版举例。

```sh
npm run record:version -- 58 "本次更新摘要"
npm run verify:history -- --current
git diff -- docs/versions.md docs/releases.json
git add docs/versions.md docs/releases.json
git commit -m "记录第 58 版的可玩文件和校验值"
git push --atomic origin main archive/playable refs/tags/v58
```

第一步会重新构建游戏、在本地创建源码标签、将 HTML 追加到独立的 `archive/playable` 分支，并更新两个索引文件。最后一步才会推送到私有仓库。遇到分支版本冲突时先核对历史，避免强制推送。

## 地理核对

地图的「地理核对」可对照两期 Sentinel-2 影像。搜索支持 WGS84 经纬度和带 `@纬度,经度` 的 Google Earth 长链接。可试 `37.94542483,115.22068637`，再选「俯瞰」「影像对照」。外部地图只用于核对位置，游戏没有内嵌 Google Earth 的影像或三维模型。

[辛集市政府](https://www.xinji.gov.cn/html/zjxj_xjjs/135580.html)公布的 2025 年市域面积为 951 km²，游戏沿近似边界保留 960 km² 的探索范围。地标、道路和普通建筑的还原精度不同。室内、人物、剧情、灯光和部分地形为游戏模拟。仅供娱乐，不能用作现实导航或界址依据。

## 项目与授权

这是原创的单人 WebGL 游戏，家乡建模思路受 [Quesma 的库多瓦项目](https://quesma.com/blog/i-talked-my-hometown-into-a-3d-game-with-an-old-echo-dot/)启发。项目包含非商业许可的数据。请保持私人、非商业使用，发布或商用前逐项核对原始许可。

© [OpenStreetMap contributors](https://www.openstreetmap.org/copyright)（ODbL） · [GlobalBuildingAtlas](https://github.com/zhu-xlab/GlobalBuildingAtlas)（CC BY-NC 4.0） · [CMAB](https://doi.org/10.17632/b4t2wxhn2y.1)（CC BY 4.0） · © ESA WorldCover project 2021。Contains modified Copernicus Sentinel data 2025 and 2026. Contains modified Copernicus DEM data 2021. 其他来源和授权见游戏资料页及 [licenses](licenses/)。
