// 按压反馈：iOS Safari 默认不触发 :active，这里用 pointer 事件补上。
// 用法：给元素加 class="pressable"，页面里调用 installPress() 一次。
export function installPress(root = document) {
  let current = null;
  let startY = 0;
  const release = () => {
    if (current) current.classList.remove('is-pressed');
    current = null;
  };
  root.addEventListener('pointerdown', (e) => {
    const el = e.target.closest('.pressable');
    if (!el) return;
    current = el;
    startY = e.clientY;
    el.classList.add('is-pressed');
  }, { passive: true });
  root.addEventListener('pointermove', (e) => {
    // 手指开始滚动或滑出元素，就取消按压态
    if (current && Math.abs(e.clientY - startY) > 8) release();
  }, { passive: true });
  ['pointerup', 'pointercancel', 'pointerleave'].forEach((t) =>
    root.addEventListener(t, release, { passive: true })
  );
  root.addEventListener('scroll', release, { passive: true, capture: true });
  // 部分旧版 iOS 需要一个 touchstart 监听才会响应 :active
  root.addEventListener('touchstart', () => {}, { passive: true });
}

// 分段控件滑块定位：第一次和窗口缩放时直接放到位，不播动画
export function placeThumb(segmented, activeBtn, animate = true) {
  const thumb = segmented.querySelector('.thumb');
  thumb.classList.toggle('no-anim', !animate);
  thumb.style.setProperty('--x', activeBtn.offsetLeft + 'px');
  thumb.style.setProperty('--w', activeBtn.offsetWidth + 'px');
}
