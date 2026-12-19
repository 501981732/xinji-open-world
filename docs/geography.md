# 地理资料与还原范围

**本页记录第 63 版采用的资料。** 场景面向个人非商业娱乐。道路尺寸、进出口、楼高、树木和商场内部包含估算，不能据此判断现实通行、商户营业或土地边界。

## 先看教育路

![从上方看两侧商场](images/jiaoyu-road.jpg)

正北朝上时，万达广场在教育路西侧，国际皮革城在东侧。两组建筑的主入口隔着道路，中心有南北错位。[万达项目报道](https://m.winshang.com/news690408.html)明确说明位于国际皮革城对面。[万达集团开业图](https://www.wanda.cn/magazine/pc/148/4050_info.html?id=4099)和[辛集公交线路图](https://jiyun.hebyun.com.cn/upload/news/image/2026/08/27/1787818962964047362.png?h=3431&w=2480)可交叉参考。保留早期建设地块名「天润广场」作为搜索别名，西边的天润家园是另一处住宅区。

- **万达广场**。结合照片、商业区轮廓和多时相影像估算双塔与裙楼。主入口朝东。[开业报道](https://m.winshang.com/news706083.html)和[影院地址](https://www.amap.com/place/B0I22S8RNS)支持地上三层及三楼影院。中庭、店铺和取票区域参考[辛集发布的现场图](https://www.thepaper.cn/newsDetail_forward_26492622)。南门位置、流线、娃娃机和放映厅为模拟或原创。
- **国际皮革城**。入口朝西。外立面和停车区参考[河北广播电视台](https://www.hebtv.com/2/2gfwz/xw/yw/10871105.shtml)及[长城网航拍](https://xinji.hebccw.cn/system/2026/11/25/102247127.shtml)。游戏开放西门中庭的四个楼层。建筑内的动线、手作店和店名为游戏设计。
- **府北街视点**。输入的 Google Earth 长链接把镜头中心放在北纬 37.94542483°、东经 115.22068637°，距目标约 716 米，正北朝上、垂直俯视。该点在万达西南约 450 米，文昌路以东、府北街以北。该片区有新旧地名冲突，游戏写作「孔雀城（推定）」。开发商、楼栋号和小区界线未实地核实。

## 苗家营百年梨园

![游戏中模拟的春季梨园入口](images/orchard.jpg)

[河北文旅的赏花路线](https://www.thepaper.cn/newsDetail_forward_3260804)把活动地点描述为从市府街到六前线后向东约五公里的路北。[央广网](https://country.cnr.cn/focus/20150530/t20150530_518690232.shtml)介绍了古鸭梨树和园内的彩色硬面小路。[辛集发布的照片](https://www.thepaper.cn/newsDetail_forward_6851675)中能看到交叉木篱、红灯笼、低处分枝和弯曲园路。

根据六前公路、苗家营村与桃园村的相对位置，在公路北侧选择一段多季植被信号明显的区域。对照了 2025 年 6 月、2026 年 2 至 5 月、9 月及 11 月的 Sentinel-2 影像，包含可见光与近红外。**只能推定游园位置。** 无法从十米像元判定这里的树种、树龄或实际游客入口。

- 游戏模拟约 250 米长的林带、三条共约 486 米的步道。木门、灯笼和植株都是依据文字与照片创作的场景。真实梨园的范围、游览路线和现状需要现场核实。
- 搜索「梨园」优先定位赏花场景，搜索「梨园村」会到旧城镇。搜索「前营乡苗家营村」仍然定位原村庄点，另可从村庄卡片进入梨园。
- 游戏地图、GeoJSON 和 KML 分别标出推定范围和模拟步道。查看六前公路一侧位置时，可同时对照村庄点、游戏标签、车辆抵达点和游园起点，四者位置不同。

## 怎样对照

1. 打开地图，进入「地理核对」，选「卫星对照」。拖动分隔线，比较两期真彩影像或与游戏地图对照。珊瑚色虚线表示游戏补绘的道路。
2. 搜索 `37.94542483,115.22068637` 或包含 `@纬度,经度` 的 Google Earth 长链接，选择「俯瞰」。按 G 打开同视角的卫星对照。地图定位与沿道路快速抵达的停车点分别计算。
3. 用 Google Earth 导入 [KML](../survey/辛集地理核对.kml)，或用 QGIS 打开 [GeoJSON](../survey/辛集地理核对.geojson)。数据包含游戏轮廓、模拟出入口、路口、公交线路、推定水面和部分建筑体块。打开「依据」可查具体位置采用的资料和取舍。
4. 修改地点后运行 `npm run export:map`。核对导出变化，确认地名、中心、入口、导航目标及模拟标识都符合预期。配套文件不读取个人存档。

如需独立验证两个导出文件，运行 `python3 tools/verify-survey.py`。它按 [KML 规则](https://developers.google.com/kml/documentation/kmlreference#polygon)和 [GeoJSON 规范](https://www.rfc-editor.org/rfc/rfc7946#section-3.1.6)逐个检查图形、外环方向与楼高。GeoJSON 保存地面轮廓和 `game_height_m` 属性，KML 把相同高度写入第三个坐标，使用相对地面的模型拉伸。

[坐标解析](../src/coordinates.js)只在本地提取中心、距离、角度等参数。渲染使用独立数据，未下载 Google Earth 的影像、瓦片或模型。外部链接由玩家手动打开。Google Earth 的画幅、地表高程和倾斜相机可能与本游戏略有差异。请提供 WGS84 坐标，其他地图的 GCJ-02 或 BD-09 坐标会有偏移。

### 局部坐标

地面以米表示。X 向东，Z 向南，Y 向上。`map/osm.gz` 内的 `origin` 给出局部投影参数。[地理模型](../src/geo.js)中 `fromLonLat` 的参数顺序为经度、纬度。GeoJSON 与 KML 也用经度在前。局部近似只适用于游戏周边。

```text
x = (lon - 115.21) × 87915.88368169776
z = (37.93 - lat) × 110995.24698691045
```

## 范围和精度

| 项目 | 使用方式与限制 |
| --- | --- |
| 行政范围 | [市政府发展概况](https://www.xinji.gov.cn/html/zjxj_xjjs/135580.html)公布 2025 年面积 951 km²。游戏沿用 [OSM 辛集轮廓](https://www.openstreetmap.org/relation/3290463)限制移动。近似线仅供游戏使用。旧版本保存在轮廓外沿的起点会移到附近可站立的地方。 |
| 乡镇和村街 | [市政府行政区划](https://www.xinji.gov.cn/html/zjxj_xzqh/62118.html)列 7 乡、8 镇。按[统计区划目录](https://www.xzqh.org/show/china/2023/13/130181.html)整理 344 个村街。330 个有独立点，旧垒头四村共用一点，老城十街无独立村址，仅列目录及参考信息。村名点不代表村界。 |
| 路网与公交 | 按上方近似轮廓裁切，底图路段长度之和约 3,069.14 公里，平行双幅路分别计长。游戏按连通性补绘少量引道、掉头和桥梁。2 路、503 路的方向、站序及步行换乘是近似模拟。503 路仅开放到小章村附近。[真实线路延伸至深泽](https://xinji.hebccw.cn/system/2026/08/28/102217391.shtml)。 |
| 建筑 | 地理模型有 196,302 条建筑记录，其中 49,274 个细轮廓，保留内院空洞 1,088 处。建筑记录含算法拆分和估算，不能据此统计实际房屋数。其余多用旋转矩形，沿路可能做过退让。部分住宅按多期阴影估算位置与楼高。 |
| 地表 | Sentinel-2 真彩像元为 10 米，DEM 为约 30 米级。小门、车位、路缘、小型水塘和树种难以直接辨认。色差可能来自季节、日照、云影或拍摄日期。地形作过平滑，室内有独立的地面基准。 |
| 年份 | 两期对照图分别为 2025-06-10 与 2026-11-22。另用 2024–2026 年多个时相辅助判断水色、绿地和屋顶。新闻、底图和开业图不同时，优先注明差异。 |

### 文件和来源

仓库包含可直接重建游戏的处理后数据。多期原始卫星图、底图全量下载、参考照片、调查临时文件与私人存档均未提交。完整的摄影测量或卫星预处理流程不属于游戏构建步骤。

| 输入 | 出处、处理和许可 |
| --- | --- |
| `map/osm.gz` | © [OpenStreetMap contributors](https://www.openstreetmap.org/copyright)，[ODbL 1.0](https://opendatacommons.org/licenses/odbl/1-0/)。截取并简化道路线、铁路、水系、地块和地名，转换到本地坐标。相关衍生数据库沿用原许可。 |
| `map/gba.gz`、`shape.gz`、`fill.gz`、`roof.gz` | Yang 等 [GlobalBuildingAtlas](https://github.com/zhu-xlab/GlobalBuildingAtlas)，经 [TGE Labs](https://source.coop/tge-labs/globalbuildingatlas-lod1) 分发，[CC BY-NC 4.0](https://creativecommons.org/licenses/by-nc/4.0/)。提取本地轮廓、估计高度、压缩和剔除重叠模型，屋顶颜色来自影像色系估算。另以 Zhang、Zhao、Long 的 [CMAB](https://doi.org/10.17632/b4t2wxhn2y.1)（[CC BY 4.0](https://creativecommons.org/licenses/by/4.0/)）复核部分城区轮廓。 |
| `map/dem.gz` | [Copernicus DEM GLO-30](https://dataspace.copernicus.eu/explore-data/data-collections/copernicus-contributing-missions/collections-description/COP-DEM)，重投影、裁切和平滑。Contains modified Copernicus DEM data 2021. |
| `map/cover.gz` | © [ESA WorldCover project](https://esa-worldcover.org/en/data-access) 2021 v200（CC BY 4.0）。重采样土地覆盖分类，并对特定地块调整。 |
| `media/satellite.webp`、`latecounty.webp` 及其 `-lite.webp` 版本、`map/green.gz`、`furrows.gz` | [Copernicus Sentinel-2](https://dataspace.copernicus.eu/explore-data/data-collections/sentinel-data/sentinel-2) L2A，经裁切、重投影、拼接及压缩。以绿光、红光、近红外和纹理方向辅助判断水域、植被及田垄。Contains modified Copernicus Sentinel data 2024, 2025 and 2026. |
| 画面与声音 | 天空及路面材质取自 [Poly Haven](https://polyhaven.com/license)（CC0），游戏展览图来自游戏实机。音效和音乐由 Web Audio 合成。字体 [Barlow](../licenses/Barlow.txt) 和 [Barlow Condensed](../licenses/BarlowCondensed.txt) 采用 SIL OFL。[Three.js](../licenses/Three.txt)、[fflate](../licenses/fflate.txt) 采用 MIT 许可。 |

标准版的两期影像各为 3584 × 6042 像素。兼容版将同一地理范围重采样至 1195 × 2014，约 30 米一个像素。图像四边与原图对齐，建筑轮廓、道路和导航坐标不变。下列命令可从仓库中的标准图再生兼容版，编码结果可能随 ImageMagick 和 libwebp 版本略有差异。

```sh
for layer in satellite latecounty; do
  magick "media/${layer}.webp" -filter Lanczos -resize '1195x2014!' -quality 82 -define webp:method=6 "media/${layer}-lite.webp"
done
```

请保留各层来源和许可。项目没有统一开放授权，尤其需要保留建筑数据的非商业限制。
