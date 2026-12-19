# 可玩版本与代码记录

[返回游戏](https://github.com/501981732/xinji-open-world) · [可玩文件历史](https://github.com/501981732/xinji-open-world/commits/archive/playable/) · [主分支代码变更](https://github.com/501981732/xinji-open-world/commits/main/) · [逐版校验值](releases.json)

项目最初在本地制作，直到第 57 版才启用 Git。旧版本的提交时间表示整理入库的时间。下面的标题按功能和代码差异整理。

- 第 1–42 版留有独立 HTML，原始源码未完整留存。标签指向可玩文件归档。
- 第 43–48 版从相邻版本源文件、差异快照及发布文件重建，测试脚本按兼容版本适配。标签指向恢复的源代码，无法还原当时未进入构建的全部注释和工程文件。
- 第 49–56 版使用保留的 `src` 与 `tools` 快照。第 57 版起直接在 Git 中开发。第 43 版起的标签指向源码，独立 HTML 保存在 `archive/playable`。
- 第 43–56 版重建时，生成的发布 HTML 均与当时的存档逐字节相同。上传之前统一去除第 36–56 版中两条公开 PDF 地址的可选查询标识，保留页码。核对后第 43–57 版入库源码仍能构建出对应的归档文件。
- 每条「试玩」链接均固定在对应的提交。用 GitHub 的 **Download raw file** 保存为 HTML 后打开。地名和模型会随修订变化，建议优先体验新版。各版文件都不含玩家进度。

## 不切分支也能取出旧版

在完整克隆的目录中执行以下命令。需要其他版本时，可从表格打开「试玩」并使用该提交的哈希。

```sh
git show v5:index.html > xinji-05.html
git show 2eb47c02df1fd6b9fc8725f19ee673c480a33794:index.html > xinji-57.html
git diff --stat v55 v56
```

## 已归档版本

| 版本 | 此次变更 | 单文件 | 源码 | SHA-256 前 12 位 |
| ---: | --- | --- | --- | --- |
| [v65](https://github.com/501981732/xinji-open-world/tree/v65) | 手机单按闪电键加速前进，松手收油，左手自由转向 | [试玩](https://github.com/501981732/xinji-open-world/blob/e4aedf75a7fc735195a3b704ba626a59897ba4ea/index.html) | [`06b9507`](https://github.com/501981732/xinji-open-world/tree/06b9507be8ba9dcd5139a4baff0585b4ca8f7025) | `98fc2a0b86a6` |
| [v64](https://github.com/501981732/xinji-open-world/tree/v64) | 带泰迪乖乖散步，换毛衣、接球和摸头 | [试玩](https://github.com/501981732/xinji-open-world/blob/8d2c5b0fc88fdf67f1d3ac47c4c7bf5d63522a46/index.html) | [`ee7529d`](https://github.com/501981732/xinji-open-world/tree/ee7529dec5262629943ce693bcccd229a3ae8fc6) | `9e97de3378a1` |
| [v63](https://github.com/501981732/xinji-open-world/tree/v63) | 画面恢复后原地继续，手机默认兼容模式，网页版可以单独重试下载失败的资源 | [试玩](https://github.com/501981732/xinji-open-world/blob/a806e163be62e1470567ab19d7fcea0218381725/index.html) | [`3b0dde8`](https://github.com/501981732/xinji-open-world/tree/3b0dde8e32168cc6200afbf0d0e8f094d10811fa) | `b893310f0ccc` |
| [v62](https://github.com/501981732/xinji-open-world/tree/v62) | 按辛集市公布面积标注地图，恢复原始轮廓并保留县道与旧存档接续 | [试玩](https://github.com/501981732/xinji-open-world/blob/79a98621966edb4f52d4099138ba734a50aa3303/index.html) | [`258b9b0`](https://github.com/501981732/xinji-open-world/tree/258b9b0559e5c37758e3450264687662e2cec173) | `a9d67645fa47` |
| [v61](https://github.com/501981732/xinji-open-world/tree/v61) | 重做主角建模、自然步态和皮贴画背包 | [试玩](https://github.com/501981732/xinji-open-world/blob/7bb65b92692cc5443247702edbfd358ea95ae48b/index.html) | [`48b68f6`](https://github.com/501981732/xinji-open-world/tree/48b68f60b3b700809aeaaeaaf65524941ad44ec3) | `f63b3cc26a00` |
| [v60](https://github.com/501981732/xinji-open-world/tree/v60) | 游戏内玩法指南、地点直达与影院提示 | [试玩](https://github.com/501981732/xinji-open-world/blob/ce6e09be40b827fad8d33948e97d7c0b81f23df0/index.html) | [`8be9459`](https://github.com/501981732/xinji-open-world/tree/8be945927de104177a44913933361c8efe0c72ed) | `1b5bd506bd5e` |
| [v59](https://github.com/501981732/xinji-open-world/tree/v59) | 跨设备迁移旅程、相册和本机备份 | [试玩](https://github.com/501981732/xinji-open-world/blob/d5ef09a814a4704d88986081a7ba0d6c1779ef36/index.html) | [`2eeb7c2`](https://github.com/501981732/xinji-open-world/tree/2eeb7c297dc8a37ca79f9cc178a9aaa81e34b786) | `905fa516fcf7` |
| [v58](https://github.com/501981732/xinji-open-world/tree/v58) | 苗家营百年梨园、四季游园与步道核对 | [试玩](https://github.com/501981732/xinji-open-world/blob/4f7a06e11cd2232768439dba91282309913cbdbb/index.html) | [`b84aa83`](https://github.com/501981732/xinji-open-world/tree/b84aa83d14ec8f053087001f3b08662ba43e2edd) | `e81a72ea0414` |
| [v57](https://github.com/501981732/xinji-open-world/tree/v57) | 二楼夹梨宝及六款车内挂件 | [试玩](https://github.com/501981732/xinji-open-world/blob/2eb47c02df1fd6b9fc8725f19ee673c480a33794/index.html) | [`06be088`](https://github.com/501981732/xinji-open-world/tree/06be0886d3352d671ebca14314cb32c690f3bd89) | `8f479cbbbbf0` |
| [v56](https://github.com/501981732/xinji-open-world/tree/v56) | 万达三层中庭、扶梯和影城 | [试玩](https://github.com/501981732/xinji-open-world/blob/93890de8ac9e6841fe7d91f31fbd278cc973b455/index.html) | [`be8bae9`](https://github.com/501981732/xinji-open-world/tree/be8bae9246e5c5466a51efb77dd96221075531ad) | `649c5b6b4d1f` |
| [v55](https://github.com/501981732/xinji-open-world/tree/v55) | 校准万达双塔、裙楼与教育路出入口 | [试玩](https://github.com/501981732/xinji-open-world/blob/48c5305f25092021f31b0a20043429c910c51b0a/index.html) | [`ec2d92e`](https://github.com/501981732/xinji-open-world/tree/ec2d92e8deffc0eb06174d01050b53e649a74cc4) | `961c6ed99db7` |
| [v54](https://github.com/501981732/xinji-open-world/tree/v54) | 新开街信誉楼商厦与步行入口 | [试玩](https://github.com/501981732/xinji-open-world/blob/7ab87c5cb694e821698f2f24f8c98d5ecabf9f84/index.html) | [`d1e295c`](https://github.com/501981732/xinji-open-world/tree/d1e295c264ff4d5ae3915b763f72109dfbf7131f) | `2abe567decf0` |
| [v53](https://github.com/501981732/xinji-open-world/tree/v53) | 2 路公交及沿途换乘 | [试玩](https://github.com/501981732/xinji-open-world/blob/c2cb26dfc5695d95408dc677ccdaa0cae8916e4d/index.html) | [`3655cf9`](https://github.com/501981732/xinji-open-world/tree/3655cf9d24e53af4248f2e257ffb91119c27f69c) | `60d87e8dc607` |
| [v52](https://github.com/501981732/xinji-open-world/tree/v52) | 驾驶门上下车和停车位置存档 | [试玩](https://github.com/501981732/xinji-open-world/blob/42ca6baff7601a5a7b443b1de328a7a4a76bbfad/index.html) | [`bb056d2`](https://github.com/501981732/xinji-open-world/tree/bb056d2224c2b00861f9be865ed3ee11e9ff5700) | `01163fc86cbb` |
| [v51](https://github.com/501981732/xinji-open-world/tree/v51) | 北国商城五楼影院与游戏短片《归途》 | [试玩](https://github.com/501981732/xinji-open-world/blob/72a4afc312a10a8788eda5097f18352301b22726/index.html) | [`334e095`](https://github.com/501981732/xinji-open-world/tree/334e0957829dec33513beb78fc68a41d183f3001) | `11f9439166f1` |
| [v50](https://github.com/501981732/xinji-open-world/tree/v50) | 农贸街住宅、门楼与院内通行 | [试玩](https://github.com/501981732/xinji-open-world/blob/a5f82a9fc4083b68a26a224dbcb329ac8baf3da6/index.html) | [`a8f8e7c`](https://github.com/501981732/xinji-open-world/tree/a8f8e7cd77b9d784cd6246563ab992311f783436) | `8551e881acef` |
| [v49](https://github.com/501981732/xinji-open-world/tree/v49) | 万达周边街区、地名依据和俯瞰视角 | [试玩](https://github.com/501981732/xinji-open-world/blob/e3bbf5b45e4a2490153cc328a5de76663c3e92bc/index.html) | [`99c19b0`](https://github.com/501981732/xinji-open-world/tree/99c19b0da2356895bbec5d805fcdcfdd6f3f8956) | `dac7c6377c3f` |
| [v48](https://github.com/501981732/xinji-open-world/tree/v48) | 商场街、皮店街和老城步行路线 | [试玩](https://github.com/501981732/xinji-open-world/blob/dada2aa61de9fca86b95b44e81a353ca22bb233c/index.html) | [`a7a68b8`](https://github.com/501981732/xinji-open-world/tree/a7a68b80d5aa652900cdf8d4a9a1944df6a9350d) | `945afc78e31b` |
| [v47](https://github.com/501981732/xinji-open-world/tree/v47) | 和小狗小麦一起散步、接球和互动 | [试玩](https://github.com/501981732/xinji-open-world/blob/fd490df919db888784d2df0b9b8952a2eb46de73/index.html) | [`21f57fb`](https://github.com/501981732/xinji-open-world/tree/21f57fb74653f4bde62f74e315cc4ed1b9ee6730) | `07c84ff04e68` |
| [v46](https://github.com/501981732/xinji-open-world/tree/v46) | 用同一相机对照三维场景与卫星图 | [试玩](https://github.com/501981732/xinji-open-world/blob/8191869323c9bc4b9427f4dd090dbef802fbadef/index.html) | [`0764fa1`](https://github.com/501981732/xinji-open-world/tree/0764fa12a24c2f1380ac6b9ca1bbc3960a84cdec) | `a327512dbe81` |
| [v45](https://github.com/501981732/xinji-open-world/tree/v45) | 按多期影像校准府北街周围楼群 | [试玩](https://github.com/501981732/xinji-open-world/blob/1ff0f86aa5ac7f5c725d9815b510021f6ab6c6b0/index.html) | [`20810a4`](https://github.com/501981732/xinji-open-world/tree/20810a41a95d0f3303aa947cf85efc0584fb5689) | `5ffbee8400d9` |
| [v44](https://github.com/501981732/xinji-open-world/tree/v44) | GT 960 跑车、车轮转向与灯光 | [试玩](https://github.com/501981732/xinji-open-world/blob/65168a70b8d4758b348c0c4f990dc1b713beec8b/index.html) | [`0ccf06b`](https://github.com/501981732/xinji-open-world/tree/0ccf06bab62957d781083def0e7336f47d90ecae) | `4b8217c057a3` |
| [v43](https://github.com/501981732/xinji-open-world/tree/v43) | 近景光照、柔光与遮挡处理 | [试玩](https://github.com/501981732/xinji-open-world/blob/86309ada89afb48a4100371a329e2334717396c3/index.html) | [`61babff`](https://github.com/501981732/xinji-open-world/tree/61babffb6331a48e19dc8ffc6433b389a5f48758) | `59b13cd62dc5` |
| [v42](https://github.com/501981732/xinji-open-world/tree/v42) | 捎你一程，十段接送和四门轿车 | [试玩](https://github.com/501981732/xinji-open-world/blob/5ebea873db79cceae694466a86e00b210b148318/index.html) | — | `22c38e319001` |
| [v41](https://github.com/501981732/xinji-open-world/tree/v41) | 多期遥感估计水面与岸边通行 | [试玩](https://github.com/501981732/xinji-open-world/blob/bddd82381fbbb469763b5d977e5feb70964453e6/index.html) | — | `8d8c0f79aa68` |
| [v40](https://github.com/501981732/xinji-open-world/tree/v40) | 东巴营村小游园、双塘和小桥 | [试玩](https://github.com/501981732/xinji-open-world/blob/d5f08e074b45a8862f80755274f012f1293ad65d/index.html) | — | `ce1cb145ab97` |
| [v39](https://github.com/501981732/xinji-open-world/tree/v39) | 乡道、村路宽度与沿线场景 | [试玩](https://github.com/501981732/xinji-open-world/blob/59dead9ab3a1d3b17c7e72515c8165f43c35e220/index.html) | — | `7b89933b67c8` |
| [v38](https://github.com/501981732/xinji-open-world/tree/v38) | 全域两期卫星对照和地物变化查看 | [试玩](https://github.com/501981732/xinji-open-world/blob/9de13450c892f1b8532fdb2e17c2fe5f51f4fbcc/index.html) | — | `435907c5c893` |
| [v37](https://github.com/501981732/xinji-open-world/tree/v37) | 润泽湖周边楼群与多期影像复核 | [试玩](https://github.com/501981732/xinji-open-world/blob/1cd3f60c020dd69773480b79b45720c0ff5af851/index.html) | — | `e696808330f7` |
| [v36](https://github.com/501981732/xinji-open-world/tree/v36) | 清河湾片区住宅楼与院落通道 | [试玩](https://github.com/501981732/xinji-open-world/blob/157f4c435ad1e2d15f74207f3913f15c9bf8a343/index.html) | — | `15dbdf3f6318` |
| [v35](https://github.com/501981732/xinji-open-world/tree/v35) | 分层路网、三〇七国道和教育路上跨桥 | [试玩](https://github.com/501981732/xinji-open-world/blob/f4c0d88bd7e0df53a89060ba3f778cca24ead8c5/index.html) | — | `fd11b7402124` |
| [v34](https://github.com/501981732/xinji-open-world/tree/v34) | 地图数据无损重排、压缩及回读校验 | [试玩](https://github.com/501981732/xinji-open-world/blob/96819875aa0668011513faa81a4be73edaf7e448/index.html) | — | `4eb52154af0c` |
| [v33](https://github.com/501981732/xinji-open-world/tree/v33) | 沿街建筑轮廓补绘及屋面颜色 | [试玩](https://github.com/501981732/xinji-open-world/blob/f06fe4577ed6a2704dd17f35fabe701f5ede7fad/index.html) | — | `a0a1be701948` |
| [v32](https://github.com/501981732/xinji-open-world/tree/v32) | 客运站和兴华路站前街景 | [试玩](https://github.com/501981732/xinji-open-world/blob/64bda75f61cf1356de5945d28d6fe1aecd722ccc/index.html) | — | `95edb401d29e` |
| [v31](https://github.com/501981732/xinji-open-world/tree/v31) | 城东路网与市一院新旧院址 | [试玩](https://github.com/501981732/xinji-open-world/blob/5ff4ee594fed46e848578a78405abd8f63410ee8/index.html) | — | `9c72053da97f` |
| [v30](https://github.com/501981732/xinji-open-world/tree/v30) | 收集皮料和制作背包皮贴画 | [试玩](https://github.com/501981732/xinji-open-world/blob/8b5d1dc7edf55614995b9a7daa7fce2e56cea8e3/index.html) | — | `d64d593b8809` |
| [v29](https://github.com/501981732/xinji-open-world/tree/v29) | 皮革城外立面、夜间灯光与周边塔楼 | [试玩](https://github.com/501981732/xinji-open-world/blob/ded09483323fc0c81389acfe55eea7d41738efbe/index.html) | — | `8e0b029bf300` |
| [v28](https://github.com/501981732/xinji-open-world/tree/v28) | 原辅材料市场和皮革城附近的住宅群 | [试玩](https://github.com/501981732/xinji-open-world/blob/49427b648af9b00a6066ffdcd420531c011ebeed/index.html) | — | `a616f804cfe5` |
| [v27](https://github.com/501981732/xinji-open-world/tree/v27) | 取景与地标角度对照 | [试玩](https://github.com/501981732/xinji-open-world/blob/ada316abfe21889edf94f95e092df5664acafe51/index.html) | — | `4901864650bb` |
| [v26](https://github.com/501981732/xinji-open-world/tree/v26) | 白玉兰酒店、百合 SOHO 和百合御景城 | [试玩](https://github.com/501981732/xinji-open-world/blob/d41bd67d7844dcf73f3cfe35225a3d68d60899ba/index.html) | — | `4eba9902c9d0` |
| [v25](https://github.com/501981732/xinji-open-world/tree/v25) | 教育路与永安街西南角的智选假日酒店 | [试玩](https://github.com/501981732/xinji-open-world/blob/ebc4a553aebaa3db95e666c46b7e0518096a52ba/index.html) | — | `8051471a4b85` |
| [v24](https://github.com/501981732/xinji-open-world/tree/v24) | 西广场停车场及引道，修正领航到达点 | [试玩](https://github.com/501981732/xinji-open-world/blob/51fe42c2260c65d475533b5d95b8659debab8b4f/index.html) | — | `10127377450e` |
| [v23](https://github.com/501981732/xinji-open-world/tree/v23) | 国际皮革城西门、四层中庭与扶梯 | [试玩](https://github.com/501981732/xinji-open-world/blob/3368314fd9c5ac25d4f7020da8f3a59a3d26a9ea/index.html) | — | `39f26995769e` |
| [v22](https://github.com/501981732/xinji-open-world/tree/v22) | 503 路乡村公交旅程 | [试玩](https://github.com/501981732/xinji-open-world/blob/4ed59492c2fa35be4a6f2217f81a739024c89147/index.html) | — | `73a605634371` |
| [v21](https://github.com/501981732/xinji-open-world/tree/v21) | 清利寺、院落、放生池和金水桥 | [试玩](https://github.com/501981732/xinji-open-world/blob/ca6daa95a55b76cd5e0a30ee8fbf39f66c1af5bf/index.html) | — | `2a4b13188c53` |
| [v20](https://github.com/501981732/xinji-open-world/tree/v20) | 辛中桥、校园骑行与桥下通行 | [试玩](https://github.com/501981732/xinji-open-world/blob/f9746ec77dc27f3c5a3bfea0939635772f56f183/index.html) | — | `952102b28855` |
| [v19](https://github.com/501981732/xinji-open-world/tree/v19) | 辛中公园球场与投篮挑战 | [试玩](https://github.com/501981732/xinji-open-world/blob/8a46b97e5e33fd36dde78fe8668bf0f937e0f5b1/index.html) | — | `42cfee6fb80d` |
| [v18](https://github.com/501981732/xinji-open-world/tree/v18) | 两期卫星影像的卷帘对照 | [试玩](https://github.com/501981732/xinji-open-world/blob/4ef205ac3752409929ac7817c948bd8408c0e97c/index.html) | — | `8772a243bf2a` |
| [v17](https://github.com/501981732/xinji-open-world/tree/v17) | 赵望云艺术馆与个人影展 | [试玩](https://github.com/501981732/xinji-open-world/blob/d87f86f4d2274120949e2e3dda4c76fd3d89a701/index.html) | — | `dbc7e9df54db` |
| [v16](https://github.com/501981732/xinji-open-world/tree/v16) | 金鹿腾飞和空闲时的节能渲染 | [试玩](https://github.com/501981732/xinji-open-world/blob/36c45dcb5c90280aabe8c6a453b6f7957c1c0472/index.html) | — | `1768fecb0b3b` |
| [v15](https://github.com/501981732/xinji-open-world/tree/v15) | 细化建筑外轮廓、内院与通勤车流 | [试玩](https://github.com/501981732/xinji-open-world/blob/83e1ab8620cea39f5042ac1b38a6b96bcbaa0738/index.html) | — | `180b31d47687` |
| [v14](https://github.com/501981732/xinji-open-world/tree/v14) | 府北街赏樱、步道和季节切换 | [试玩](https://github.com/501981732/xinji-open-world/blob/b76dd688da7167bc9c774d1a5f0caafa76d5401c/index.html) | — | `b07c86108a2b` |
| [v13](https://github.com/501981732/xinji-open-world/tree/v13) | 核对乡镇及 344 个村街，标记估算道路 | [试玩](https://github.com/501981732/xinji-open-world/blob/219a56360182dfd457b99a44cec8d2daa1319201/index.html) | — | `f48612077840` |
| [v12](https://github.com/501981732/xinji-open-world/tree/v12) | 府北街附近的视点、树木、村庄和农田纹理 | [试玩](https://github.com/501981732/xinji-open-world/blob/035424e4ceaeebdbdb31184c3a6d9cdfc907da0c/index.html) | — | `48bad1e0c484` |
| [v11](https://github.com/501981732/xinji-open-world/tree/v11) | 区分市第一中学和河北辛集中学，校订城区路名 | [试玩](https://github.com/501981732/xinji-open-world/blob/034929ed4833c607069033305407fa2ecb34cd44/index.html) | — | `06807e92df9a` |
| [v10](https://github.com/501981732/xinji-open-world/tree/v10) | 七种道路车辆和停车场 | [试玩](https://github.com/501981732/xinji-open-world/blob/a4b23942b86f775460ec0062ad6897d8eb34e25a/index.html) | — | `7669efbe1be8` |
| [v9](https://github.com/501981732/xinji-open-world/tree/v9) | 滑冰馆与离开公路后的步行导航 | [试玩](https://github.com/501981732/xinji-open-world/blob/78e572c7bb181aaacd42f53b47f13a77709b0c78/index.html) | — | `71e1e1de1930` |
| [v8](https://github.com/501981732/xinji-open-world/tree/v8) | 两个火车站、列车、河北一集与辛集中学 | [试玩](https://github.com/501981732/xinji-open-world/blob/bd7c90472a06be9699f78b47d3e9934d57a7de35/index.html) | — | `55105e79f4b7` |
| [v7](https://github.com/501981732/xinji-open-world/tree/v7) | 补绘体育场馆、润泽湖和公园水面 | [试玩](https://github.com/501981732/xinji-open-world/blob/07c530bc057dabe01f1a80e39fd115bb2ddf497e/index.html) | — | `fab5c3c1db43` |
| [v6](https://github.com/501981732/xinji-open-world/tree/v6) | 完善商圈街景与皮都国际酒店 | [试玩](https://github.com/501981732/xinji-open-world/blob/801264e8542bc871b01768b368d7b99edb75ede5/index.html) | — | `fdcf202b39bc` |
| [v5](https://github.com/501981732/xinji-open-world/tree/v5) | 校正教育路两侧的万达广场和国际皮革城 | [试玩](https://github.com/501981732/xinji-open-world/blob/1e4e82e82eb5e0bd142539a08cf115407192dc65/index.html) | — | `cbd660293c93` |
| [v4](https://github.com/501981732/xinji-open-world/tree/v4) | 驾驶舱仪表、实时后视镜与长途行驶 | [试玩](https://github.com/501981732/xinji-open-world/blob/cde796ddd46c075f26438b7ab2ffd1b9a93abbef/index.html) | — | `b57d20cfefff` |
| [v3](https://github.com/501981732/xinji-open-world/tree/v3) | 分离正式旅途与早期试玩存档 | [试玩](https://github.com/501981732/xinji-open-world/blob/4e0eba0eebe755bee0c915896f5c34e6adc9b453/index.html) | — | `9ef55219f0f4` |
| [v2](https://github.com/501981732/xinji-open-world/tree/v2) | 调整首次体验与本地存储 | [试玩](https://github.com/501981732/xinji-open-world/blob/7352ddf519184a46ff720b898b2f78a3a666b4d9/index.html) | — | `589a6e5ffab9` |
| [v1](https://github.com/501981732/xinji-open-world/tree/v1) | 初版，开放地图、驾车、骑行、步行与飞行 | [试玩](https://github.com/501981732/xinji-open-world/blob/dbf3aeaa49abc46a77bcadc1575f363e6a3f8f61/index.html) | — | `f93d309a631b` |
