# 构建、测试和发布

[返回玩家指南](../README.md) · [版本记录](versions.md) · [地图核对](geography.md)

## 从源码运行

使用 Node.js 22 或 24 和 npm。在仓库根目录执行以下命令，打开终端输出的本机地址。默认端口为 4173，已占用时会自动另选空闲端口。

```sh
npm ci
npm test
npm run build
npm start
```

`src/` 为游戏代码，`map/` 和 `media/` 是运行所需的输入。`node tools/export-map.mjs` 根据同一套坐标和模型生成 [KML](../survey/辛集地理核对.kml) 与 [GeoJSON](../survey/辛集地理核对.geojson)。不需要下载原始卫星产品或配置地图密钥。

### 验证主角的动作

- 在教育路下车，切到第三人称并转到角色侧面。步行、松键、反向、跑步，再起跳。上万达扶梯后松开移动键，人在梯级上应当跟随扶梯，不会继续踏步。
- `src/motion.js` 处理速度和转向，`src/gait.js` 根据移动距离轮流固定支撑点，再求出髋、膝和脚踝角度。步行速度约 1.66 米/秒，跑步最高约 6.17 米/秒。`node tools/gait-check.mjs` 在 50、60、90、120 Hz 下核对落脚、腾空、转身、刹停、跳跃和扶梯。小于一毫米的滑移断言只覆盖测试里的平地匀速支撑段。
- `src/portrait.js`、`src/wardrobe.js` 和 `src/satchel.js` 生成主角的脸、衣物和皮包。`node tools/avatar-check.mjs` 核对 19 个关节的绑定、顶点、材质、换包、眨眼和贴画位置。穿戴的图案和包盖使用同一弧面，进车时一同隐藏。
- README 的[步行动图](images/footwork.webp)对比第 60 和 61 版。两段都从皮革城西广场同一位置出发，使用相同按键时序、相同跟拍距离和播放速度。因为步速改变，背景移动距离也不同。

### 开发与验收

| 命令 | 功能 |
| --- | --- |
| `npm run build:dev` | 生成开发用的 `.cache/preview/index.html`，可在控制台访问 `window.__game` |
| `npm run build:scene` | 生成独立机位预览器 `.cache/scene/index.html`，用于检查光线与模型 |
| `npm run check` | 测试、正式构建、桌面 Chrome 实机验收 |
| `npm run export:film -- --1080p` | 从正式版输出 95 秒影片《归途 · 辛集的一天》，含原声和片尾署名 |
| `npm run test:browser -- --phone` | 在 390 × 844 触摸视口复测已构建的正式版 |
| `npm run build:pages && npm run test:delivery` | 用实际发布包模拟 503、图形设备中断、连续重开和触屏操作。加 `-- --screens` 留存截图 |
| `npm run test:transfer` | 在两个独立的浏览器环境中核对跨设备迁移、照片和恢复。加 `-- --file` 检查独立 HTML，或 `-- --viewer` 模拟受限窗口和本机数据库 |
| `npm run verify:history -- --current` | 在完整克隆中核对标签、历版可玩文件和当前生成的 HTML |

浏览器检查通过 Playwright Core 调用已安装的 Chrome。可用 `CHROME_BIN` 指定 Chromium 可执行文件。测试使用临时浏览器配置和独立的本机端口，拒绝外部 HTTP 请求。完整离线版的日常运行不需要安装 Node.js。

导出影片需要 Chrome 和包含 libx264 的 FFmpeg。先运行 `npm run build`，再运行 `npm run export:film` 输出 720p 版本，或加 `-- --1080p` 生成 `dist/辛集的一天-1080p.mp4`。可通过 `FFMPEG_PATH` 指定可执行文件。加 `-- --check` 可以在 `.cache/film/` 快速检查全部机位和音轨。影片从临时浏览器的新旅程拍摄，个人存档不会进入影片。

[完整版本记录](versions.md)列出每版可玩文件及源码的固定链接。第 1–42 版保留可玩文件，第 43 版起含可构建源码。第 57 版以前的 Git 记录为补录。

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

第一步会重新构建游戏、在本地创建源码标签、将 HTML 追加到独立的 `archive/playable` 分支，并更新两个索引文件。最后一步才会推送到远端仓库。遇到分支版本冲突时先核对历史，避免强制推送。

## 网页发布

新建分支或本地提交不会改动正式站点。派生仓库默认不会发布到原站，工作流限制了仓库名和主分支。开发者可直接本地运行，无需配置 GitHub、部署密钥或地图服务。

[GitHub Actions 发布任务](https://github.com/501981732/xinji-open-world/actions/workflows/pages.yml)在每次推送到 `main` 后运行。测试通过才构建网站并发布到独立的 [xinji-play](https://github.com/501981732/xinji-play) 仓库。公开站点提供可运行的客户端、开放路网衍生文件、许可和版本信息。源码与版本记录保留在本仓库。短片独立放在 /film/，游戏首页不会下载影片。

- 网址固定为 [501981732.github.io/xinji-play/](https://501981732.github.io/xinji-play/)。已打开的游戏保留当前会话，重新打开或刷新可加载新版本。短时间连续推送只发布最新提交。
- 本地构建使用 `npm run build:pages`。仅 `.cache/site/` 进入公开仓库。发布任务末尾从实际 HTTPS 地址核对 HTML、版本清单、两个数据包和五张独立图片，并检查影片的分段读取。
- 首页按版本校验 `data/map.zip`、`data/surface.zip` 和当前模式的地表影像。每个文件 25 秒没有收到新数据才报错。已成功的文件保留在当前页面，点重试只补失败项。第二期卫星图与展览底图按需读取。离线版始终由同一份输入构建，所有资源内联。
- `?lite=1` 固定兼容模式，`?lite=0` 固定标准模式，二者都可接 `#go=mall` 等地标卡。未指定时，粗指针且屏幕短边不超过 1024 CSS 像素的设备优先兼容模式。兼容模式单独限制纹理、阴影、分辨率和可见距离，保留标准模式下已保存的画质选项。
- `webglcontextlost` 暂停并尝试保存，设备恢复后由玩家选择原地继续或重新进入。当前标签页通过 `sessionStorage` 记录最近的启动次数，正常运行 20 秒后清除。两次短时间内的启动都没有清除标记时，第三次在构建城市前等待玩家操作。浏览器禁用会话存储时跳过此保护，依旧禁止自动刷新。
- 部署密钥仅授予站点仓库写权限，私钥放在当前仓库的 Actions Secret `XINJI_PAGES_DEPLOY_KEY` 中。无需个人访问令牌。站点仓库开启 Pages 并选择 `main` 的根目录。发布任务按白名单重建站点，请在源码仓库维护站点内容。
- 如需重试，在 Actions 的 Publish Xinji game 中选择主分支重新运行。要回滚游戏，在源码仓库撤销对应的源码变更并推送到 `main`。站点和离线版分开保留存档，迁移前请先导出 ZIP。
