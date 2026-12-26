#!/usr/bin/env node
// Feel UI 检查脚本（原型，2026-12-27）
// 用法：node feel-ui-check.mjs <页面.html>
// 原则（学 Oil Video）：只提醒、不拦截。退出码恒为 0。
// 检查结果是提醒清单，不是判决：改一两轮就停，别为了消掉每条提醒
// 把原本有意思的画面改得太普通。拿不准的提醒可以放过，注明理由即可。
import { readFileSync } from "node:fs";

const file = process.argv[2];
if (!file) {
  console.log("用法：node feel-ui-check.mjs <页面.html>（只提醒，不拦截）");
  process.exit(0);
}
let src;
try {
  src = readFileSync(file, "utf8");
} catch (e) {
  console.log(`提醒：读不到文件 ${file}（${e.code || e.message}），跳过检查。`);
  process.exit(0);
}
const lines = src.split(/\r?\n/);
const results = []; // {name, hits:[{line, text}], okText}
const add = (name, hits, okText) => results.push({ name, hits, okText });
const at = (i) => ({ line: i + 1, text: lines[i].trim().slice(0, 110) });

// 追踪每行是否处在 @media (hover:hover) 块内（简易花括号栈，够原型用）
const inHoverMedia = new Array(lines.length).fill(false);
{
  const stack = []; // 每层：是否为 hover media 块
  let pendingHover = false;
  lines.forEach((raw, i) => {
    const line = raw.replace(/\/\*.*?\*\//g, "");
    if (/@media[^{]*\(\s*hover\s*:\s*hover\s*\)/.test(line)) pendingHover = true;
    inHoverMedia[i] = stack.some(Boolean) || (pendingHover && line.includes(":hover"));
    for (const ch of line) {
      if (ch === "{") { stack.push(pendingHover); pendingHover = false; }
      else if (ch === "}") stack.pop();
    }
  });
}

// 1. transition: all
{
  const hits = [];
  lines.forEach((l, i) => { if (/transition\s*:\s*all\b/.test(l)) hits.push(at(i)); });
  add("不用 transition: all（只动 transform/opacity）", hits, "没发现 transition: all");
}
// 2. hover 未包进 @media (hover:hover) and (pointer:fine)
{
  const hits = [];
  lines.forEach((l, i) => { if (/:hover\b/.test(l) && !inHoverMedia[i]) hits.push(at(i)); });
  add("hover 全部放在 @media (hover:hover) 里", hits, "hover 都在 hover media 里（或没有 hover）");
}
// 3. 整页横向裁切 overflow-x: clip
{
  const ok = /overflow-x\s*:\s*clip/.test(src);
  add("整页 overflow-x: clip（防左右晃）", ok ? [] : [{ line: 0, text: "全文未找到 overflow-x: clip" }], "已设 overflow-x: clip");
}
// 4. -webkit-tap-highlight-color: transparent
{
  const ok = /-webkit-tap-highlight-color\s*:\s*transparent/.test(src);
  add("-webkit-tap-highlight-color: transparent（iOS 按压）", ok ? [] : [{ line: 0, text: "全文未找到" }], "已设置");
}
// 5. touch-action: manipulation
{
  const ok = /touch-action\s*:\s*manipulation/.test(src);
  add("touch-action: manipulation（iOS 按压）", ok ? [] : [{ line: 0, text: "全文未找到" }], "已设置");
}
// 6. prefers-reduced-motion
{
  const ok = /prefers-reduced-motion\s*:\s*reduce/.test(src);
  add("尊重 prefers-reduced-motion", ok ? [] : [{ line: 0, text: "全文未找到 reduced-motion 处理" }], "已处理");
}
// 7. 按压缩放数值（.is-pressed / :active 里的 scale 应在 0.96–0.99）
{
  const hits = [];
  lines.forEach((l, i) => {
    if (!/(is-pressed|:active|press)/i.test(l)) return;
    for (const m of l.matchAll(/scale\(\s*(0?\.\d+)\s*\)/g)) {
      const v = parseFloat(m[1]);
      if (v < 0.96 || v > 0.99) hits.push({ line: i + 1, text: `scale(${m[1]}) 不在 0.96–0.99：${l.trim().slice(0, 80)}` });
    }
  });
  add("按压 scale 在 0.96–0.99（普通 0.97 / 大卡片 0.985）", hits, "按压 scale 数值在范围内（或用变量，静态查不到）");
}
// 8. transition 动画属性只许 transform/opacity（滑块 width 是已知例外，放行但不报）
{
  const hits = [];
  lines.forEach((l, i) => {
    const m = l.match(/transition\s*:\s*([^;}]+)/);
    if (!m || /^\s*none\b/.test(m[1])) return;
    for (const part of m[1].split(",")) {
      const prop = part.trim().split(/\s+/)[0];
      if (prop && !["transform", "opacity", "width", "all", "none"].includes(prop) && !prop.startsWith("var("))
        hits.push({ line: i + 1, text: `transition 动了 ${prop}：${l.trim().slice(0, 80)}` });
    }
  });
  add("transition 只动 transform/opacity（滑块 width 例外）", hits, "transition 属性都在允许范围");
}
// 9. 选中态黑块：.on/.active/[aria-selected] 背景纯黑
{
  const hits = [];
  lines.forEach((l, i) => {
    if (/(\.on\b|\.active\b|aria-selected|\.selected\b)/.test(l) &&
        /background(?:-color)?\s*:\s*(#000\b|#000000\b|black\b|rgb\(\s*0\s*,\s*0\s*,\s*0\s*\))/.test(l))
      hits.push(at(i));
  });
  add("选中态不用黑块（用主题色浅底）", hits, "没发现选中态纯黑背景");
}
// 10. 正文类字号/行高下限（.prose/body/main 的 font-size<16 或 line-height<1.6）
{
  const hits = [];
  lines.forEach((l, i) => {
    if (!/(\.prose\b|\bbody\b|\bmain\b|\.article\b|\.content\b)/.test(l)) return;
    const fs = l.match(/font-size\s*:\s*(\d+(?:\.\d+)?)px/);
    if (fs && parseFloat(fs[1]) < 16) hits.push({ line: i + 1, text: `正文字号 ${fs[1]}px < 16px：${l.trim().slice(0, 80)}` });
    const lh = l.match(/line-height\s*:\s*(\d+(?:\.\d+)?)\s*[;}]/);
    if (lh && parseFloat(lh[1]) < 1.6) hits.push({ line: i + 1, text: `正文行高 ${lh[1]} < 1.6：${l.trim().slice(0, 80)}` });
  });
  add("中文正文 ≥16px、行高 ≥1.6", hits, "正文字号/行高在下限之上（或未用 prose/body 选择器）");
}

console.log(`Feel UI 检查（只提醒，不拦截）：${file}\n`);
let remind = 0;
for (const r of results) {
  if (r.hits.length === 0) {
    console.log(`通过  ${r.name} —— ${r.okText}`);
  } else {
    remind += r.hits.length;
    console.log(`提醒  ${r.name}`);
    for (const h of r.hits) console.log(`      ${h.line ? "第" + h.line + "行" : "全文"}：${h.text}`);
  }
}
console.log(`\n汇总：${results.length} 项检查，${remind} 条提醒。提醒不是判决——改一两轮就停，放过的注明理由。`);
process.exit(0);
