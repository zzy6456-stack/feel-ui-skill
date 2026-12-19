# Feel UI（空间界面手感 · 波艾白版）

这份方法把波艾白在「日常随记」「嵌入式基础知识记录」等空间里反复调出来的界面要求收成一套。做任何新空间、HTML 页面或改版时照它走。一句话风格是：内容优先、层级清楚、反馈即时、克制不花哨。

## 动手之前

- 先问风格清单，再动手。用 `create_options` 或勾选小组件，按 [风格参考](~/workspace/your_files/space-style-guide/kong-jian-feng-ge-can-kao.md) 第二部分问六项：整体气质、主次强调力度、动效多少、深色模式、主要设备、有无参考。

- 先单独调用 `create_options`，拿到 token 后再在一条不调用工具的回复里写完整说明和 token。说明写在调用工具的那条回复里，用户看不到。

- 把用户勾的选项和本文件的默认规则一起写进 `artifact` 创建或编辑请求本身。规则没写进请求，做出来就是默认样式（2026-11-27 三个空间因此返工过）。

- 定一句视觉北极星，比如「书房手账」「纪念馆」「白盒日志」，字体、颜色、动效都朝它靠。方法细节见 [Oil UI](~/workspace/custom-skills/oil-ui/SKILL.md) 和 [Oil UI 学习笔记](~/workspace/custom-skills/oil-ui/BOIBYE-NOTES.md)。

## 版面和阅读

- 第一屏放真内容，不放口号，不编假数字。

- 不许出现一整块单色黑字。开头关键词加粗并着强调色，「」里的词高亮，小标题带色条，面试题、要点单独成块，表格渲染成真表格。

- 中文正文 16 到 18px，行高 1.6 到 1.75，数字和单位不拆行。

- 超过约 1500 字的长文自动分节：小标题从原文结构生成并单独存储，标注是 Boibye 加的，正文一字不动。再配目录（电脑端侧边固定，手机端顶部折叠）、顶部细阅读进度条、每两三节一张摘句卡，摘句只用原文真句。整套长文呈现（分节、摘句卡、一句话导读、进度百分比/还剩分钟、排版放松、列表长文标注、返回定位、性能底线）见 [long-read.md](references/long-read.md)——2026-12-18 他说长文单调看不进去，试点 99/100 条、推广 98/101 条后定下来的：给眼睛落点，不给页面加戏，不单调也不花哨。

- 粘贴文本里的多余符号（`*`、`**`、`--`、`---`、`>`、`#`、✅、📌）在渲染层清掉，加粗转成正式强调样式，分隔线转成真正的分节。

- 不同来源分开排版：原文摘录、他自己写的、AI 解读、Boibye 补充各用不同底色或样式，补充默认折叠。

- 长代码、图示、宽表格放进自己的横向滚动框，整页加横向裁切，滑动时页面绝不左右晃。

- 做减法收尾：删掉发光小药丸标签、4px 左侧细竖条、三层嵌套卡片、编造的统计数字。

## 动效和按压反馈

- 只做三处动效：主操作的按压反馈，一处状态切换的来路，首次打开的一次入场。其余保持安静。

- 按压反馈用 scale，普通按钮和小卡片缩到 0.97，大卡片缩到 0.985。按下约 90 到 120ms 到位，松开 160 到 200ms 回弹，曲线 `cubic-bezier(0.23,1,0.32,1)`。

- iOS Safari 默认不触发 `:active`。用 pointerdown/touchstart 给元素加一个 pressed class，pointerup、pointercancel 和开始滚动时移除，并设 `-webkit-tap-highlight-color: transparent` 和 `touch-action: manipulation`。只靠 `:active` 在 iPhone 上等于没有反馈。

- 分段控件、标签页、筛选的选中态用一块滑块平移过去，只动 transform，选项宽度不同时宽度一起过渡。首次显示直接放到位，不从 0 长出来。

- 入场错落只在第一次打开应用时播一次，单项位移约 6px，总时长不超过约 400ms。切换筛选、返回列表、重新渲染时绝不重放。

- 视图切换用简单的方向滑动，前进约 240ms，后退约 170ms，退出比进入快。打开文章时标题不做共享元素飞行，那会让人觉得文字往上飘。

- 只动画 transform 和 opacity。不写 `transition: all`，不动画宽高、top、left、margin、padding。

- hover 效果全部放在 `@media (hover:hover) and (pointer:fine)` 里，触屏上不出现粘住的悬停态。

- 系统开了「减少动态效果」（`prefers-reduced-motion: reduce`）就让所有东西直接落位。

- 可直接复用的 CSS 和 JS 配方在 [motion-recipe.css](references/motion-recipe.css) 和 [press.js](references/press.js)，效果演示在 [demo.html](references/demo.html)。

## 导航和细节

- 内容在内部滚动容器里时，保存和恢复的是那个容器的滚动位置，不是 window 的。返回列表时在渲染完成前定位，用户一滚动就取消校正。从详情退出回列表要停留在点开的那张卡片原位置并短暂高亮，不回顶部；页面重载时恢复筛选、搜索和滚动位置（2026-12-19 他明确要求）。

- 性能底线：列表只加载摘要、正文打开时再取，增量渲染，搜索走服务端，重计算缓存按需取，分节数据生成一次后存储。内容积多了不做这条就会卡（日常随记 101 条时踩过：列表一次拉回全部正文）。细节见 [long-read.md](references/long-read.md)。

- 打开文章、弹出面板时 push 一条 history，浏览器后退和安卓返回手势能回到列表或关掉面板。

- 长列表给月份跳转入口（看得见的胶囊按钮，不藏在吸顶标题里）和回到顶部按钮。新入口第一次出现时给一次性提示，看过的标记存进空间自己的 UI 状态，不用 localStorage。

- 触屏上点击区域至少 44px，输入框字号 16px 防止自动放大，弹层锁住背景滚动并处理安全区。

## 验收和交付

- 先在电脑端 1440 宽验，再看 1920，然后 iPhone（390 宽），安卓能用就行。他主要用 Windows 电脑浏览器。

- 截图检查横向溢出为 0、控制台无报错、长文分节落在正确段落。改动只在显示层时，回读存储数据确认原文没变。

- 交付时说清哪些没验过，比如深色模式、1920 宽、真机帧率。没在他自己设备上确认过，就不说「已修好」。

- 他反馈卡顿、晃动、单调时，先找根因再改，修完把教训补进本文件。

## Available connectors

- Use `connector_search` to find other connectors and `skill_search` to find related skills.

- If nothing here fits, look on the web for a maintained API or MCP server and set it up with [Custom Connectors and MCPs](/opt/muse/skills/custom-connector-setup/SKILL.md), or build a custom connector.

## Alternatives for better results

- 他说「你先出几个方向」时，按 Oil UI 做两三个真不同的方向对比页，让他挑完再完整实现。

- 需要深色模式时，用两层颜色变量（原始色板加语义角色），深色只重绑语义层，思路见 [BoardUI 笔记](~/workspace/custom-skills/_refs/BOARDUI-NOTES.md)，并且一定截图验证。

- 动效参数拿不准时，查 [Emil Kowalski 动效规则](~/workspace/custom-skills/_refs/emil-skills/) 和 Oil UI 的 `references/motion.md`。
