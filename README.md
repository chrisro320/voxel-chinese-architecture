# 体素（Voxel）风格中国古典建筑群 · Three.js

一个零后端、打开即看的 Minecraft 式体素中国古典院落场景。使用 **Three.js + Vite** 构建，
所有建筑均由 1×1 单位方块通过 `InstancedMesh` 程序化拼接，无需外部模型文件。

> 在线访问（GitHub Pages）：https://chrisro320.github.io/voxel-chinese-architecture/

## 场景内容

整体为**中轴对称的院落式布局**，中轴动线为：

> 入口甬道 → 山门 → 前庭院落 → 主殿月台 → 主殿

| 建筑 | 数量 | 位置 | 屋顶形制 | 说明 |
| --- | --- | --- | --- | --- |
| 山门 | 1 | 中轴南端 | 歇山顶 | 三开间门屋，前后台阶与门匾 |
| 主殿 | 1 | 中轴核心 | 庑殿顶 | 体量最大，高月台、大台阶、汉白玉栏杆 |
| 配殿 | 2 | 东西对称 | 歇山顶 | 面向中央庭院，前有月台小径 |
| 钟鼓楼 | 2 | 主殿后部东西对称 | 攒尖顶 | 二层楼阁，金色宝顶 |
| 石灯笼 | 8 | 中轴主路两侧 | — | 对称排列，暖红灯笼 |
| 石狮 | 4 | 山门前 / 主殿前 | — | 体素小雕塑 |

其余细节：红墙、红色立柱、柱头斗拱、额枋、门窗、金瓦/青瓦屋顶、
飞檐翘角、松柏与阔叶树、草地/石板铺装、晨昏暖阳与长阴影。

## 运行方式

环境要求：Node.js 18+（建议 20/22）。

```bash
cd voxel-chinese-architecture
npm install
npm run dev
```

浏览器打开 Vite 提示的地址（默认 `http://localhost:5173`），页面加载后即自动进入场景并缓慢环绕展示。

生产构建与预览：

```bash
npm run build
npm run preview
```

### 操作

- 鼠标/手指拖拽：旋转视角
- 滚轮/双指缩放：拉近拉远
- 页面默认开启缓慢自动环绕，拖动后会自动恢复

## 项目结构

```
voxel-chinese-architecture/
├─ index.html                     # 页面入口与 HUD
├─ package.json
├─ vite.config.js
└─ src/
   ├─ main.js                     # 渲染循环与 FPS 计数
   ├─ style.css
   └─ scene/
      ├─ materials.js             # 色板与材质参数
      ├─ voxelBuilder.js          # 按材质分组的 InstancedMesh 构建器
      ├─ roofs.js                 # 庑殿顶/歇山顶/攒尖顶、台阶
      ├─ buildings.js             # 山门、主殿、配殿、钟鼓楼
      ├─ landscape.js             # 草地、铺装、道路、树木、石灯石狮
      └─ scene.js                 # 相机、光影、天空、雾效、OrbitControls
```

## 性能设计

- 所有方块按材质归并为 `InstancedMesh`，场景约 **88 个 InstancedMesh**，
  实例约 **14,700 个**，常规帧渲染 draw call 约 **89 次**。
- 阴影使用一张 2048 PCFSoft 阴影贴图；像素比限制在 `min(devicePixelRatio, 2)`。
- 页面右上角实时显示 FPS，便于确认运行帧率。

## 实际运行结果（验证记录）

- 依赖安装成功：`three 0.180`、`vite 7.x`
- `npm run build` 构建成功，产物约 130 KB（gzip）
- 使用无头 Chrome + NVIDIA GeForce RTX 4080 实测：
  - 分辨率：1600 × 900
  - 帧率：**60 fps**（稳定达到 ≥ 30 fps 的要求）
  - draw calls：89
  - 渲染三角形：177,664
  - 控制台错误：0
- 在无 GPU 的 SwiftShader 软件渲染环境下帧率会明显下降，建议使用支持 WebGL 硬件加速的现代浏览器。
