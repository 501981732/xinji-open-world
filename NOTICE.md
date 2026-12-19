# 授权与署名

《归途 · 辛集》原创程序代码按 [MIT](LICENSE) 开源。包括本项目写的游戏逻辑、程序化建模与渲染代码、界面实现、构建和测试工具。使用这些代码时请随副本保留版权及许可声明。旧版本中由本项目原创的相应代码也适用这份授权。

**运行完整辛集场景请遵守随附数据的非商业使用条件。** MIT 授权不改变地图、提取出的坐标和轮廓、影像、第三方软件、字体等原有许可。在 JS、HTML、导出的地理文件或历史版本中打包的数据也沿用来源许可。项目名称、商标、独立图片、视频和音乐没有随代码统一以 MIT 授权。如果只想复用游戏引擎，可单独使用原创程序代码，替换城市数据和其他素材。

## 数据

| 数据来源 | 加工和使用 | 来源许可或说明 |
| --- | --- | --- |
| © [OpenStreetMap contributors](https://www.openstreetmap.org/copyright) | 路网、水系、地名、地块与边界经裁切、投影、简化和局部补绘。[下载对应的衍生数据库](map/osm.gz) | [ODbL 1.0](https://opendatacommons.org/licenses/odbl/1-0/) |
| [GlobalBuildingAtlas](https://github.com/zhu-xlab/GlobalBuildingAtlas) · [Yang et al.](https://essd.copernicus.org/articles/17/6647/2025/) | 经 [TGE Labs](https://source.coop/tge-labs/globalbuildingatlas-lod1) 分发的建筑数据。裁切、压缩轮廓和估计高度，部分去重并用遥感数据估计屋顶颜色 | GBA.LoD1、GBA.Polygon 与 GBA.Height 使用 [CC BY-NC 4.0](https://creativecommons.org/licenses/by-nc/4.0/)，来自 GBA.ODbLPolygon 的部分保留 ODbL |
| [CMAB · Zhang, Zhao & Long](https://doi.org/10.17632/b4t2wxhn2y.1) | 建筑轮廓参考、对照及局部补绘 | [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/) |
| © [ESA WorldCover project 2021](https://esa-worldcover.org/) | 裁切、重采样和局部调整的地表覆盖数据 | [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/) |
| [Copernicus](https://dataspace.copernicus.eu/) | 高程、影像、植被与水体分析。重投影、拼接、裁切及色彩调整 | Contains modified Copernicus DEM data 2021. Contains modified Copernicus Sentinel data 2024, 2025 and 2026. |

`map/osm.gz` 解压后为 UTF-8 JSON。`origin` 依次存原点经度、原点纬度、每经度米数与每纬度米数。局部坐标单位为米，向东为 x 正方向，向南为 z 正方向。道路第 5 项按 x、z 交错记录折线点。网页上也可[独立下载该文件](https://501981732.github.io/xinji-play/map/osm.gz)。

## 素材和软件

- README 中的[辛集站实拍缩略图](docs/images/station-photo.webp)来自 [Xinji Railway Station 20250703.jpg](https://commons.wikimedia.org/wiki/File:Xinji_Railway_Station_20250703.jpg)，摄影 © 1969社论，经等比缩小和 WebP 转码，沿用 [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0/)。该照片未打包进游戏。
- README 的教育路分层图及动图使用上表所列地理数据。为便于观察，固定游戏相机，加粗道路和楼体轮廓，分层展示楼体与街景。旧版本对照图另从归档游戏中实录。
- 天空及地面纹理取自 [Poly Haven](https://polyhaven.com/license)，按 CC0 提供。
- [Barlow](licenses/Barlow.txt) 与 [Barlow Condensed](licenses/BarlowCondensed.txt) 字体按 SIL Open Font License 提供。
- [Three.js](licenses/Three.txt) 和 [fflate](licenses/fflate.txt) 采用各自的 MIT 许可。游戏 HTML 内的 `third-party` 区段保留相应声明。
- [地理核对说明](docs/geography.md)和游戏内「地图与署名」列出地标参考资料。Google Earth 链接用于核对观察点。游戏没有打包 Google Earth 影像或模型。

本作是独立的游戏创作。来源机构、商场及品牌未为本作背书。游戏内的建筑、人物、路线和设施仅供体验。