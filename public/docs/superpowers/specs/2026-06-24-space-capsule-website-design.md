# 太空舱产品外宣网站 — 设计规格文档

> 日期: 2026-06-24 | 状态: 已确认 | 版本: v1.0

---

## 一、项目概述

为赣企海外国际（Ganqi Overseas International）旗下 VLEGI 太空舱产品线制作外宣官网。参考 awww.co 级别的高级暗黑设计语言，全黑背景，全站入场动画。

## 二、目标受众

| 受众 | 类型 | 核心关切 |
|---|---|---|
| 海外酒店/度假村/景区开发商 | B 端商业 | 产品美学、规模化能力、全球物流、投资回报 |
| 政府应急/安置部门 | G 端机构 | 快速部署、环境适应力（−40°C~+55°C）、安全可靠性、碳排放 |

**设计策略**：以 B 端美学为主导，同时通过硬数据（72h部署、全温域、60%降碳）覆盖 G 端信任需求。

## 三、设计方向：Cosmic Minimalism

### 核心原则
- **全黑背景** `#000000`，所有视觉元素从黑暗中浮现
- **极致留白** — 每个视口最多承载 1-2 个信息层级
- **字体作为视觉元素** — 超大字号、极细字重（100/200）、负字间距
- **产品作为雕塑** — 太空舱以线框/轮廓暗示，不直白展示
- **入场动画** — 所有元素从暗到亮、从下往上浮现

### 字体方案
- 西文标题: 极细无衬线 (Helvetica Neue Ultra Light / Inter Thin 等)
- 中文标题: 思源黑体 ExtraLight / 苹方极细
- 标签/导航: 全大写 + 宽字间距 `letter-spacing: 4-8px`
- 字号层级: Hero `56-80px` → 标题 `28-48px` → 标签 `8-11px`

### 色彩方案
- 主背景: `#000000`
- 文字主色: `#FFFFFF` (90% opacity)
- 文字辅色: `rgba(255,255,255, 0.2-0.5)`
- 装饰线/边框: `rgba(255,255,255, 0.04-0.12)`
- 光晕: `radial-gradient` 从 `rgba(255,255,255, 0.01-0.03)` 到 `transparent`
- **无任何彩色** — 纯黑白灰体系

---

## 四、网站信息架构（6 屏）

```
┌─────────────────────────────────────────┐
│ 01  HERO          │ 品牌宣言 + 产品轮廓   │ 全屏
├─────────────────────────────────────────┤
│ 02  PRODUCTS      │ 焦点轮播 + 系列标签   │ 全屏
├─────────────────────────────────────────┤
│ 03  ADVANTAGES    │ 6 数字矩阵           │ 全屏
├─────────────────────────────────────────┤
│ 04  SCENES        │ 四场景全屏轮播       │ 全屏
├─────────────────────────────────────────┤
│ 05  TRUST         │ 全球覆盖 + 认证 + 专利│ 全屏
├─────────────────────────────────────────┤
│ 06  CONTACT       │ 极简询价表单 + Footer │ 全屏
└─────────────────────────────────────────┘
```

导航：固定顶部，透明底 → 滚动后微显底色 `rgba(0,0,0,0.8)`，LOGO 左 + 汉堡菜单右（全屏展开）。

---

## 五、各区块详细设计

### 01 · Hero

**布局**：左右分栏
- 左侧 (60%)：大字宣言 "Beyond / Boundaries"，上方小标签 "MODULAR SPACE HABITAT"
- 右侧 (40%)：产品线框轮廓（140×100px），双层边框（外层 1px `rgba(255,255,255,0.06)`，内层 `rgba(255,255,255,0.04)`）
- 底部居中：竖线滚动提示（1×60px，渐变透明度）

**入场动画** (总时长 ~2s)：
```
0.0s  页面加载，全黑
0.2s  背景光晕 fade-in (opacity 0→1, duration 0.8s)
0.6s  "MODULAR SPACE HABITAT" 标签 fade-in + translateY(-20px→0)
0.8s  "Beyond" 文字 fade-in + translateY(30px→0)
1.0s  "Boundaries" 文字 fade-in + translateY(30px→0)
1.4s  产品线框：边框从 0 到完整（stroke-dasharray 动画勾勒）
1.8s  滚动提示竖线 grow (scaleY 0→1)
2.0s  导航条 fade-in
```

**素材映射**：使用 `海边太空舱.png` 或 `A7.png` 经过暗色处理作为线框内图像

### 02 · Products

**布局**：焦点轮播
- 顶部：系列标签切换 "VLEGI / MODULAR / OFFICE"（选中项底部 1px 白线）
- 中部：当前选中产品大图居中 (160×110px)，光晕呼吸效果；左右各露出半个相邻型号（半透明 `opacity:0.3`）
- 底部：页码指示 "1 / 5"

**数据映射**（从素材文档提取）：

| 系列 | 型号 | 面积 | 户型 | 尺寸 |
|---|---|---|---|---|
| VLEGI | A5 | 28㎡ | — | 8.5×3.3×3.2m |
| VLEGI | A6 | 33㎡ | — | 9.9×3.3×3.2m |
| VLEGI | A7 | 38㎡ | 1BR+1LR+Balcony | 11.5×3.3×3.2m |
| VLEGI | C5 | 26.25㎡ | 2BR+双人床 | 7.5×3.5×3.2m |
| VLEGI | Q5 | 27㎡ | 1BR+1LR | 7.5×3.6×3.2m |
| MODULAR | V3b | 23.76㎡ | 1BR+1LR+Balcony | 6.6×3.6×3.2m |
| MODULAR | V5 | 27.72㎡ | 1BR+1LR | 7.7×3.6×3.2m |
| MODULAR | V5b | 31.68㎡ | 1BR+1LR+1Balcony | 8.8×3.6×3.2m |
| MODULAR | V7 | 35.64㎡ | 1BR+1LR+1Bath | 9.9×3.6×3.2m |
| MODULAR | V7+ | 52㎡ | 2BR+1LR+1Bath | 9.9+4.4×3.6×3.2m |
| OFFICE | O2 | 105㎡ | 约24人办公 | 20.9×5×3.6m |

**交互**：
- 点击左右箭头切换产品（slide 动画 ease-out 600ms）
- 点击系列标签过滤产品列表
- hover 选中产品：光晕亮度增加，边框从 `0.12` → `0.3` opacity
- 动画：网格逐行淡入，数字滚动计数，轮播左右滑动

**素材映射**：使用对应型号的产品封面图（如 `A5.png`, `A6.png`...），统一在纯黑背景上展示

### 03 · Why Modular

**布局**：3×2 数字矩阵，居中排列
- 每个单元格：大数字 (48px, weight 100) + 小单位 (20px) + 底部标签 (9px, letter-spacing 2px)
- 行列间距：水平 60px，垂直 40px

**数据**：

| 数字 | 单位 | 标签 |
|---|---|---|
| 72 | h | RAPID DEPLOYMENT |
| −40 | °C | TO +55°C RANGE |
| 270 | ° | PANORAMIC VIEW |
| 40 | % | LESS ENERGY |
| 50 | % | SHIPPING SAVED |
| 60 | % | LOWER CARBON |

**入场动画**：Intersection Observer 触发，数字从 0 滚动到目标值（requestAnimationFrame 驱动，duration 1.2s，ease-out），像航天仪表盘启动。

### 04 · Scenes

**布局**：全屏图片轮播
- 图片占满视口，上方叠加渐变暗色蒙层：`linear-gradient(180deg, rgba(0,0,0,0.6) 0%, rgba(0,0,0,0.2) 40%, rgba(0,0,0,0.6) 100%)`
- 左下角：场景编号 + 场景名称（36px 粗细混排）
- 右下角：4 个圆点指示器（当前 `opacity:0.6`，其余 `0.15`）
- 右侧边：下一张箭头提示

**场景序列**：
1. Coastal Resort（海边度假 — 使用 `海边太空舱.png` 或 `海边度假.png`）
2. Mountain Retreat（山地场景 — 使用 `山地场景.png`）
3. Scenic Camp（景区营地 — 使用 `景区营地.png`）
4. Factory & Quality（工厂预制 — 使用 `工厂预制.png`）

**交互**：自动轮播（间隔 5s） + 手动点击箭头/圆点。过渡动画 fade 800ms。

### 05 · Trust

**布局**：居中堆叠
- 顶部标签 "GLOBAL TRUST"
- 三个数字单元水平排列 (gap 40px)：30+ COUNTRIES / ISO CERTIFIED / 12+ PATENTS
- 分隔线 (300px, 1px, `opacity:0.04`)
- 五大洲标签（🇪🇺 EUROPE / 🇺🇸 AMERICAS / 🇦🇺 OCEANIA / 🇯🇵 ASIA / 🇸🇦 MIDEAST）

**素材映射**：`体系证书.png`、`专利证书.png` 可作为背景纹理或 hover 浮层展示

### 06 · Contact

**布局**：居中表单区（max-width: 380px）
- 标题 "Let's Talk" (28px, weight 100)
- 分隔短线 (20px, 1px, `opacity:0.15`)
- 副标签 "REQUEST A QUOTE"
- 4 个输入行：Name / Email / Project Type / Message
  - 无边框输入框，仅底部 1px 分割线 `rgba(255,255,255,0.06)`
  - placeholder 文字 `opacity:0.15`
  - focus 时底线亮起 `opacity:0.3`
- 提交按钮：边框式 `border: 1px solid rgba(255,255,255,0.08)`，文字 "SEND INQUIRY →"
- Footer：© VLEGI SPACE CAPSULE · GANQI INTERNATIONAL

---

## 六、全局动画规范

### 入场动画顺序（首屏 Hero）

| 时间 | 元素 | 动画 |
|---|---|---|
| 0.0s | 页面 | 全黑 |
| 0.2s | 背景光晕 | opacity 0→1, duration 0.8s, ease-out |
| 0.6s | 标签文字 | opacity 0→1 + translateY(-20px→0), duration 0.4s |
| 0.8s | "Beyond" | opacity 0→1 + translateY(30px→0), duration 0.5s |
| 1.0s | "Boundaries" | 同上，delay 0.2s |
| 1.4s | 产品线框 | SVG stroke-dashoffset 动画勾勒边框，duration 0.6s |
| 1.8s | 滚动提示线 | scaleY 0→1, duration 0.3s |
| 2.0s | 导航条 | opacity 0→1, duration 0.3s |

### 滚动触发动画（02-06 区块）

- 通用: `opacity 0→1` + `translateY(40px→0)`，duration 0.8s，ease-out
- 触发点: 区块顶部进入视口 20% 时触发（IntersectionObserver, threshold 0.2）
- 每个区块只触发一次（`once: true`）

### 特殊动画
- **优势区数字滚动**：IntersectionObserver 触发，数字从 0 递增到目标值，1.2s ease-out
- **产品轮播滑动**：transform translateX，ease-out 600ms
- **场景轮播切换**：opacity crossfade，800ms
- **表单 focus**：底线 opacity 0.06→0.3，transition 300ms

### 性能约束
- 全站使用 CSS `transition` + `transform` + `opacity` 为主
- 数字滚动使用 `requestAnimationFrame`
- 不引入任何动画库（保持零依赖）
- 所有动画在 `prefers-reduced-motion` 时禁用

---

## 七、导航规范

### 桌面端
- 固定顶部 `position: fixed; top: 0; z-index: 100`
- 初始背景 `transparent` → 滚动超过 Hero 后 `rgba(0,0,0,0.8)` + `backdrop-filter: blur(20px)`
- 左侧 LOGO "VLEGI" (11px, letter-spacing 2px)
- 右侧汉堡菜单图标（两条横线，14×2px）
- 汉堡点击 → 全屏覆盖菜单（黑色 `#000`），垂直居中 6 个区块链接

### 移动端（< 768px）
- Hero 文字缩放至 36-48px
- 产品轮播改为垂直堆叠 + swipe
- 数字矩阵改为 2×3 或垂直排列
- 场景轮播保持全屏
- 表单宽度 100%

---

## 八、技术方案

### 推荐技术栈
- **纯静态 HTML + CSS + 原生 JS**（零框架依赖）
- CSS 变量管理颜色/间距
- Intersection Observer API 驱动滚动动画
- 可选：引入 GSAP ScrollTrigger 如果动画复杂度超出预期（Plan B）

### 文件结构
```
/index.html          ← 主页面（单页所有内容）
/css/
  style.css          ← 全局样式
/css/fonts/
  (本地字体文件，如 Inter + 思源黑体)
/img/
  (所有产品图 + 场景图，建议 WebP 优化)
/js/
  main.js            ← 导航、轮播、表单交互
  animations.js      ← 入场动画、滚动触发、数字计数
```

### 图片优化
- 现有 PNG 素材 → 转为 WebP（减少体积 40-60%）
- 大图（如 海边太空舱.png 51MB）→ 压缩至 2-3MB WebP
- 产品缩略图 → 统一 400×300px 尺寸

---

## 九、规格自检

### 占位符扫描
- ✅ 无 TODO / 待定项
- ✅ 所有产品数据已从素材文档提取
- ✅ 所有场景素材已有对应文件

### 内部一致性
- ✅ 6 屏架构与各区块设计一致
- ✅ 动画时间线与各区块描述一致
- ✅ 色彩方案（纯黑白灰）贯穿全文

### 范围检查
- ✅ 单页网站，6 个区块，范围可控
- ✅ 无需后端/数据库/用户系统
- ✅ 可作为纯静态站点部署

### 模糊性检查
- ✅ 导航行为明确（固定 + 汉堡全屏）
- ✅ 动画触发条件和时长明确
- ✅ 移动端适配方案明确

---

## 十、素材清单

以下为可用的本地素材映射：

| 用途 | 文件名 | 格式 |
|---|---|---|
| Hero 产品图 | `A7.png` / `海边太空舱.png` | PNG |
| 产品轮播 | `A5.png`, `A6.png`, `A7.png`, `C5.png`, `Q5.png` | PNG |
| 模块化产品 | `V3b.png`, `V5.png`, `V5b.png`, `V7.png`, `V7+.png` | PNG |
| 办公系列 | `O2.png` | PNG |
| 场景-海滩 | `海边太空舱.png`, `海边度假.png` | PNG |
| 场景-山地 | `山地场景.png` | PNG |
| 场景-营地 | `景区营地.png` | PNG |
| 场景-工厂 | `工厂预制.png` | PNG |
| 信息图 | `核心属性.png`, `材料解析.png` | PNG |
| 证书 | `体系证书.png`, `专利证书.png` | PNG |
| 拼接示意 | `拼接示意.png`, `拼接示意1.png` | PNG |
| 产品展示图 | `*展.png` (各型号展示图) | PNG |
