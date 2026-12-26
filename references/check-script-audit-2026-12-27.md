# Feel UI 盘点：哪些规则能沉成检查脚本

来历：2026-12-27，波艾白选了「先按 Oil 这个思路盘一遍 Feel UI」。Oil Video 的做法：入口精简到 43 行，能机器查的沉成检查脚本（只提醒、不拦截，改一两轮就停），文字只留品味判断；先按自己认为最好的办法做完，再用检查兜底。本报告只盘点和建议，不改 SKILL.md 本体，等他点头。

## 现状

- 入口 `SKILL.md`：91 行、7,586 字节，约 36 条实质规则（不含配方指针和模板段落）。
- references：`long-read.md`（63 行）、`note-spaces-long-read.md`（51 行）、`motion-recipe.css`（76 行）、`press.js`（35 行）、`demo.html`（111 行）。
- 对照 Oil 的 43 行入口：Feel UI 入口是他的两倍多，但其中不少是已在 references 里有全文的复述，以及两段与波艾白无关的模板文字（Available connectors / Alternatives 里查连接器那部分）。

## 分类总览

- **A 可机器检查（静态扫描）11 条**：扫 HTML/CSS/JS 文本即可判对错。
- **B 半自动（运行时/截图/实测）11 条**：要无头浏览器、截图或真人手测。
- **C 品味与流程判断（留文字）14 条**：机器查不了，靠判断和约定。

## 分类表

### A. 可机器检查（静态扫描）

| 规则（SKILL.md 要点） | 检查方法 |
|---|---|
| 不写 `transition: all` | 正则扫 transition 声明 |
| 只动画 transform/opacity，不动画宽高/top/left/margin/padding | 解析 transition 属性名（滑块 width 是已知例外） |
| hover 全部放 `@media (hover:hover) and (pointer:fine)` | 扫 `:hover` 是否在 hover media 块内 |
| 整页横向裁切 | 查 `overflow-x: clip` 是否存在 |
| `-webkit-tap-highlight-color: transparent` | 全文查存在 |
| `touch-action: manipulation` | 全文查存在 |
| `prefers-reduced-motion: reduce` 直接落位 | 全文查存在 |
| 按压 scale 0.97 / 大卡片 0.985 | 扫 is-pressed/:active 的 scale 数值范围 0.96–0.99 |
| 中文正文 16–18px、行高 1.6–1.75 | 扫 .prose/body/main 的 font-size/line-height 下限 |
| 选中/悬停不用黑块黑字（note-spaces 规范） | 扫 .on/.active/[aria-selected] 的纯黑背景 |
| 粘贴杂符号渲染层清掉（`*`、`**`、✅、📌 等） | 扫可见文本残留符号；输入框字号 16px、防自动放大同属此类 |

### B. 半自动（运行时 / 截图 / 实测）

| 规则 | 检查方式 |
|---|---|
| 横向溢出实际为 0 | 无头浏览器量 scrollWidth vs clientWidth（1440/1920/390 三档） |
| 控制台无报错 | 无头浏览器收集 console/pageerror |
| 长文分节落在正确段落、目录跳转、进度同步 | DOM 断言 + 点击模拟；金句逐字出自原文可服务端校验 |
| 划重点端到端（选字→浮按钮→保存→标注→列表→跳回） | 真实选字模拟或人工实测，分段测试不算（2026-12-25 事故） |
| 入场错落只播一次、切换/返回不重放 | 运行时观察 class/动画触发次数 |
| 分段滑块平移、首次直接到位 | 截图对比 + transform 值断言 |
| 返回列表停原卡片并高亮、重载恢复筛选/搜索/滚动 | 交互脚本模拟进出与重载 |
| 性能底线（列表只加载摘要、增量渲染、服务端搜索） | 接口返回字段与首屏渲染条数实测 |
| 打开文章 push history、后退能回列表 | 交互脚本模拟后退 |
| 回到顶部、月份跳转入口存在 | DOM 查按钮存在且可见 |
| 深色模式两层变量重绑 | 深色截图验证（语义层是否只重绑，静态可辅助查） |

### C. 品味与流程判断（留文字）

| 规则 | 为什么留文字 |
|---|---|
| 先问风格清单六项、create_options 先行、选项写进创建请求 | 流程约定，机器无从查 |
| 定一句视觉北极星 | 品味判断 |
| 第一屏放真内容、不放口号、不编假数字 | 内容判断 |
| 不许一整块单色黑字、关键词着色、小标题色条 | 层级是否清楚是品味（着色存在与否可静态辅助，但够不够靠看） |
| 不同来源分开排版、补充默认折叠 | 呈现判断 |
| 做减法收尾（删发光药丸、4px 竖条、三层嵌套） | 品味；4px 竖条可静态辅助扫 border-left 宽度 |
| 只做三处动效、其余安静 | 克制度判断 |
| 视图切换方向与时长、标题不做共享元素飞行 | 手感判断（时长数值可静态查，方向感靠看） |
| 验收顺序 1440→1920→iPhone、说清没验的、不说「已修好」 | 交付诚实约定 |
| 他反馈卡顿时先找根因、教训补进文件 | 流程约定 |
| 「先出几个方向」时做真不同的对比页 | 流程约定 |

## 入口精简建议（等点头，不先斩后奏）

目标：91 行 → 约 45–50 行，和 Oil 的 43 行同量级。原则：入口只留品味判断、流程约定、references 指针和「做完跑检查」一句；数值细节要么进检查脚本，要么已在配方文件里。

可删：
- 「Available connectors」整段和 Alternatives 里查连接器/技能的两行——模板文字，与 Feel UI 无关，约 8 行。
- 动效段里与 `motion-recipe.css`/`press.js` 重复的数值复述（press 时长、曲线、滑块细节）——配方里已有，入口留一句「数值以配方为准，做完跑检查脚本」，约省 10 行。
- 长文段的细节复述——`long-read.md` 已有全文，入口留指针和一句原则，约省 4 行。
- 验收段与 note-spaces 规范重复的端到端表述，留指针，约省 3 行。

必须留（删了就丢魂）：
- 一句话风格：内容优先、层级清楚、反馈即时、克制不花哨。
- 先问风格清单、选项写进创建请求（2026-11-27 返工教训）。
- 第一屏真内容、不编假数字、不许单色黑字块、做减法收尾。
- 只做三处动效、入场只播一次、标题不飞行（他亲口反馈过的手感问题）。
- 验收诚实条款：说清没验的，没在他设备确认不说「已修好」。
- 新增一句 Oil 式开篇：先按你认为最好的办法把页面做完，再跑 `feel-ui-check.mjs` 看提醒；提醒只作参考，改一两轮就停。

## 检查脚本设计

文件：`references/feel-ui-check.mjs`（Node，无第三方依赖）。用法：`node feel-ui-check.mjs <页面.html>`。

约束（写进脚本头注释）：
- **只提醒、不拦截**：退出码恒为 0，读不到文件也只提醒跳过。
- 输出格式：每项一行「通过/提醒 + 规则名」，提醒附行号与原文摘录，结尾汇总条数。
- **改一两轮就停**：提醒不是判决，放过的注明理由；别为了消掉每条提醒把有意思的画面改普通（Oil 的约束，原样保留）。

原型已实现 A 类 10 项：transition:all、hover media 包裹、overflow-x:clip、tap-highlight、touch-action、reduced-motion、按压 scale 范围、transition 属性白名单、选中态黑块、正文字号/行高下限。

### demo.html 实测（2026-12-27 真实输出）

```
Feel UI 检查（只提醒，不拦截）：demo.html

通过  不用 transition: all（只动 transform/opacity） —— 没发现 transition: all
通过  hover 全部放在 @media (hover:hover) 里 —— hover 都在 hover media 里（或没有 hover）
通过  整页 overflow-x: clip（防左右晃） —— 已设 overflow-x: clip
通过  -webkit-tap-highlight-color: transparent（iOS 按压） —— 已设置
通过  touch-action: manipulation（iOS 按压） —— 已设置
通过  尊重 prefers-reduced-motion —— 已处理
通过  按压 scale 在 0.96–0.99（普通 0.97 / 大卡片 0.985） —— 按压 scale 数值在范围内（或用变量，静态查不到）
提醒  transition 只动 transform/opacity（滑块 width 例外）
      第26行：transition 动了 color：.seg button{position:relative;z-index:1;border:0;background:none;color:var(--mut
通过  选中态不用黑块（用主题色浅底） —— 没发现选中态纯黑背景
通过  中文正文 ≥16px、行高 ≥1.6 —— 正文字号/行高在下限之上（或未用 prose/body 选择器）

汇总：10 项检查，1 条提醒。提醒不是判决——改一两轮就停，放过的注明理由。
```

如实记录：demo 有 1 条真提醒——第 26 行分段按钮 `transition:color 180ms`，严格按「只动 transform/opacity」算违规；实际效果只是选中文字颜色渐变，无性能问题，属于可以放过并注明理由的那类。这正好说明「只提醒不拦截」的必要：脚本负责指出，判断留给人。

另拿一个故意写坏的样本验过脚本能抓到问题：transition:all、裸 hover、缺 overflow-x/tap-highlight/touch-action/reduced-motion、选中黑块、正文 14px/1.4，共 9 条提醒，退出码仍为 0。

### 已知局限

- 静态扫描看不懂变量：scale 用 `var(--press-scale)` 时查不到数值，只能放行并在输出里注明。
- 花括号栈是简易实现，压缩成一行的复杂 CSS 可能误判 hover 包裹；误报成本低（只提醒），可接受。
- B 类 11 条不在原型范围，需要无头浏览器脚本，属下一步；其中划重点端到端和返回定位最值得先做，因为都真实翻过车。

## 下一步建议（等他选）

1. 按上面方案精简 SKILL.md 入口到约 45–50 行（改前给他看 diff）。
2. 给 B 类写无头浏览器检查（溢出、控制台、返回定位、划重点选字模拟）。
3. 精简后同步 GitHub（feel-ui-skill 仓库），同步前照例等他点头。
