// Sân khấu hoạt hình dùng chung cho ba trò “Hoàng tử cưỡi ngựa”, “Sút phạt đền”, “Thám tử tìm nghi phạm”.
// Thế giới có toạ độ riêng (px); máy quay phóng/lia bằng một phép biến đổi; lời thoại và chữ to nằm trên lớp màn hình
// nên luôn đọc được. Mọi khoảng chờ của cảnh phải đi qua director() (caller-kit.mjs) để nút “Hiện kết quả” cắt ngang được.
import { el, sprite, clamp, smooth } from './caller-kit.mjs';

/* nạp tệp kiểu đi kèm một cảnh (đường dẫn tính theo chính tệp mô-đun) */
export function useStyle(file, base = import.meta.url) {
  const href = new URL(file, base).href;
  if ([...document.querySelectorAll('link[rel="stylesheet"]')].some(link => link.href === href)) return;
  const link = el('link');
  link.rel = 'stylesheet';
  link.href = href;
  document.head.append(link);
}
useStyle('./caller-san-khau.css');

/**
 * createStage(host, { name, width, height })
 *   host: phần tử #callerCinema. Trả về:
 *   scene, world (toạ độ width×height), tools (thanh nút bấm, nằm ngoài lớp trang trí)
 *   shot(rect, {speed, snap})   máy quay giữ trọn vùng rect = {x,y,w,h, minW?} (toạ độ thế giới)
 *   follow(fn, {w, h, speed})   bám theo điểm fn() trả về
 *   say(key, text, fn, {tone, life})   bóng thoại, chân bóng đặt tại điểm fn() (toạ độ thế giới)
 *   word(key, text, fn, {big, life})   chữ tượng thanh to (“CỐC CỐC!”, “HÍ HÍ!”)
 *   hush(...keys), hushAll()
 *   banner(text, tone, ms)     chữ lớn giữa phía trên (tone: '', 'gold', 'red', 'count')
 *   spotlight(fn) / unspot()   tối xung quanh, sáng vòng tròn fn() = {x, y, r}
 *   burst(x, y)                pháo giấy tại toạ độ thế giới
 *   puff(x, y, className)      đám bụi nhỏ
 *   float(x, y, text, className)  biểu tượng bay lên rồi tan (tim, nốt nhạc, hoa…)
 *   flash(), quake()           chớp sáng, rung màn
 *   later(fn, ms) → id         hẹn giờ tự dọn khi reset
 *   clear()                    xoá mọi lời thoại, chữ, hiệu ứng, hẹn giờ
 *   destroy()
 */
export function createStage(host, { name, width, height }) {
  const scene = el('div', `journey-scene gs-scene gs-${name}`);
  const world = el('div', 'gs-world');
  const shade = el('div', 'gs-shade');
  const hud = el('div', 'gs-hud');
  const bannerSlot = el('div', 'gs-banner-slot');
  const flashLayer = el('div', 'gs-flash');
  const tools = el('div', 'gs-tools');
  const size = { width, height };
  world.style.width = width + 'px';
  world.style.height = height + 'px';
  scene.append(world, shade, hud, bannerSlot, flashLayer);
  host.querySelector('.caller-cinema-setpiece').append(scene);
  host.append(tools); // nút bấm phải nằm ngoài lớp trang trí (aria-hidden)

  const still = matchMedia('(prefers-reduced-motion: reduce)');
  const camera = { x: width / 2, y: height / 2, z: .3 };
  let view = { x: 0, y: 0, w: width, h: height };
  let chase = null;
  let speed = 3.2;
  let snap = true;
  let spot = null;
  let alive = true;
  let frame = 0;
  let last = 0;
  const tags = new Map();
  const timers = new Set();
  const actors = new Set(); // mọi diễn viên: dọn sân khấu thì dừng luôn vòng đổi khung hình của họ

  function later(job, ms) {
    const id = setTimeout(() => { timers.delete(id); job(); }, ms);
    timers.add(id);
    return id;
  }

  /* khung nhìn: chứa trọn vùng cần xem; thế giới đủ rộng thì không để lộ mép */
  function frameFor(rect, vw, vh) {
    const needW = Math.min(rect.w, rect.minW || rect.w);
    const z = Math.min(vw / needW, vh / rect.h);
    let x = rect.x + rect.w / 2, y = rect.y + rect.h / 2;
    const halfW = vw / (2 * z), halfH = vh / (2 * z);
    x = size.width > halfW * 2 ? clamp(x, halfW, size.width - halfW) : size.width / 2;
    y = size.height > halfH * 2 ? clamp(y, halfH, size.height - halfH) : size.height / 2;
    return { x, y, z };
  }
  const toScreen = (x, y) => ({ x: scene.clientWidth / 2 + (x - camera.x) * camera.z, y: scene.clientHeight / 2 + (y - camera.y) * camera.z });

  function render(now) {
    if (!alive) return;
    frame = requestAnimationFrame(render);
    const dt = Math.min(.1, (now - last) / 1000 || .016);
    last = now;
    const vw = scene.clientWidth, vh = scene.clientHeight;
    if (!vw || !vh) return;
    let rect = view;
    if (chase) {
      const point = chase.at();
      rect = { x: point.x - chase.w / 2, y: point.y - chase.h / 2, w: chase.w, h: chase.h, minW: chase.minW };
    }
    const goal = frameFor(rect, vw, vh);
    const ease = snap || still.matches ? 1 : 1 - Math.exp(-dt * speed);
    snap = false;
    camera.x += (goal.x - camera.x) * ease;
    camera.y += (goal.y - camera.y) * ease;
    camera.z += (goal.z - camera.z) * ease;
    world.style.transform = `translate(${vw / 2 - camera.x * camera.z}px,${vh / 2 - camera.y * camera.z}px) scale(${camera.z})`;
    if (spot) {
      const target = spot();
      const point = toScreen(target.x, target.y);
      shade.style.setProperty('--eye-x', point.x + 'px');
      shade.style.setProperty('--eye-y', point.y + 'px');
      shade.style.setProperty('--eye-r', Math.max(60, target.r * camera.z) + 'px');
    }
    for (const tag of tags.values()) {
      const world_ = tag.at();
      const point = toScreen(world_.x, world_.y);
      const half = tag.node.offsetWidth / 2;
      tag.node.style.left = clamp(point.x, half + 6, Math.max(half + 6, vw - half - 6)) + 'px';
      tag.node.style.top = clamp(point.y, tag.node.offsetHeight + 46, vh - 6) + 'px'; // chừa dải trạng thái phía trên
    }
  }

  function tag(key, className, text, at, life) {
    hush(key);
    const node = el('div', className, text);
    hud.append(node);
    const entry = { node, at: typeof at === 'function' ? at : () => at };
    tags.set(key, entry);
    if (life) later(() => { if (tags.get(key) === entry) hush(key); }, life);
    return node;
  }
  function hush(...keys) {
    for (const key of keys) { tags.get(key)?.node.remove(); tags.delete(key); }
  }
  function hushAll() { tags.clear(); hud.replaceChildren(); }
  const say = (key, text, at, { tone = '', life = 0 } = {}) => tag(key, 'gs-bubble' + (tone ? ' is-' + tone : ''), text, at, life);
  const word = (key, text, at, { big = false, life = 0, tone = '' } = {}) => tag(key, 'gs-word' + (big ? ' is-big' : '') + (tone ? ' is-' + tone : ''), text, at, life);

  function banner(text, tone = '', ms = 1300) {
    const node = el('div', 'gs-banner' + (tone ? ' is-' + tone : ''), text);
    bannerSlot.replaceChildren(node);
    later(() => node.remove(), ms);
    return node;
  }
  function spotlight(fn) { spot = fn; scene.classList.add('is-spotlit'); }
  function unspot() { spot = null; scene.classList.remove('is-spotlit'); }

  function burst(x, y, count = 40) {
    const origin = toScreen(x, y);
    const layer = el('div', 'gs-burst');
    Object.assign(layer.style, { left: origin.x + 'px', top: origin.y + 'px' });
    const colors = ['#ff5d73', '#ffd23f', '#3ec1d3', '#8e6cef', '#63d471', '#ff9f1c'];
    for (let i = 0; i < count; i++) {
      const bit = el('i');
      const angle = Math.random() * Math.PI * 2, power = 50 + Math.random() * 160;
      bit.style.cssText = `--dx:${Math.cos(angle) * power}px;--dy:${Math.sin(angle) * power - 60}px;--spin:${Math.random() * 720 - 360}deg;background:${colors[i % colors.length]};animation-delay:${Math.random() * .14}s`;
      layer.append(bit);
    }
    hud.append(layer);
    later(() => layer.remove(), 2500);
  }
  function effect(className, x, y, text, ms = 900) {
    const node = el('i', 'gs-fx ' + className, text);
    Object.assign(node.style, { left: x + 'px', top: y + 'px', zIndex: Math.round(y) + 2000 });
    world.append(node);
    later(() => node.remove(), ms);
    return node;
  }
  const puff = (x, y, className = '') => effect('gs-puff ' + className, x, y, '', 750);
  const float = (x, y, text, className = '') => effect('gs-float ' + className, x, y, text, 1500);
  function flash() { flashLayer.classList.remove('is-on'); void flashLayer.offsetWidth; flashLayer.classList.add('is-on'); }
  function quake() { scene.classList.remove('is-quake'); void scene.offsetWidth; scene.classList.add('is-quake'); }

  function clear() {
    actors.forEach(actor => { actor.stop(); if (!actor.node.isConnected) actors.delete(actor); }); // bỏ luôn diễn viên của lần dựng cảnh trước
    timers.forEach(clearTimeout);
    timers.clear();
    hushAll();
    bannerSlot.replaceChildren();
    unspot();
    world.querySelectorAll('.gs-fx').forEach(node => node.remove());
    flashLayer.classList.remove('is-on');
    scene.classList.remove('is-quake');
  }

  const observer = new ResizeObserver(() => { snap = true; });
  observer.observe(scene);
  frame = requestAnimationFrame(render);

  return {
    scene, world, tools, actors,
    resize(nextWidth, nextHeight) {
      size.width = nextWidth;
      size.height = nextHeight;
      world.style.width = nextWidth + 'px';
      world.style.height = nextHeight + 'px';
      snap = true;
    },
    shot(rect, { speed: next = 3.2, snap: jump = false } = {}) { view = rect; chase = null; speed = next; snap = jump || snap; },
    follow(at, { w, h, minW, speed: next = 4.4 } = {}) { chase = { at, w, h, minW }; speed = next; },
    toScreen, say, word, hush, hushAll, banner, spotlight, unspot, burst, puff, float, flash, quake, later, clear,
    destroy() {
      alive = false;
      cancelAnimationFrame(frame);
      clear();
      observer.disconnect();
      tools.remove();
      scene.remove();
    }
  };
}

/**
 * createActor(stage, { art, heights, className })
 *   art(pose) → đường dẫn ảnh; heights: chiều cao từng dáng (đơn vị thế giới), heights.default dùng khi thiếu.
 *   pose(name, {flip, height}), place(x, y), cycle(poses, fps, {flip}) → stop(), stop(), show(), hide(), size(), head()
 * Chân nhân vật đặt tại (x, y); nhân vật đứng thấp hơn (y lớn hơn) che nhân vật đứng cao.
 */
export function createActor(stage, { art, heights, className = '' }) {
  const node = el('div', 'gs-actor ' + className);
  const img = sprite('', '');
  node.append(img);
  stage.world.append(node);
  let current = '';
  let cycling = 0;
  const actor = {
    node, img, x: 0, y: 0,
    get current() { return current; },
    pose(poseName, { flip = false, height } = {}) {
      if (current !== poseName) { img.src = art(poseName); current = poseName; }
      img.style.height = (height || heights[poseName] || heights.default) + 'px';
      node.classList.toggle('is-flipped', flip);
      node.dataset.pose = poseName;
      return actor;
    },
    place(x, y, z) {
      actor.x = x;
      actor.y = y;
      node.style.transform = `translate(${x}px,${y}px) translate(-50%,-100%)`;
      node.style.zIndex = Math.round(z ?? y);
      return actor;
    },
    cycle(poses, fps = 10, options = {}) {
      actor.stop();
      let i = 0;
      actor.pose(poses[0], options);
      cycling = setInterval(() => actor.pose(poses[++i % poses.length], options), 1000 / fps);
      return actor.stop;
    },
    stop() { clearInterval(cycling); cycling = 0; },
    show() { node.hidden = false; return actor; },
    hide() { actor.stop(); node.hidden = true; return actor; },
    size() { return parseFloat(img.style.height) || heights.default; },
    head(lift = 8) { return { x: actor.x, y: actor.y - actor.size() - lift }; },
    remove() { actor.stop(); stage.actors.delete(actor); node.remove(); }
  };
  stage.actors.add(actor);
  return actor;
}

/**
 * move(actor, to, director, { ms, ease, hop, hops, onFrame }) – đi/chạy tới điểm to = {x, y}.
 * hop: độ nhún (px thế giới) theo mỗi bước; onFrame(k, x, y) để thả bụi, phát tiếng.
 */
export async function move(actor, to, director, { ms = 700, ease = smooth, hop = 0, hops = 4, onFrame } = {}) {
  const from = { x: actor.x, y: actor.y };
  await director.tween(ms, k => {
    const e = ease(k);
    actor.place(from.x + (to.x - from.x) * e, from.y + (to.y - from.y) * e);
    actor.node.style.setProperty('--hop', (hop ? -Math.abs(Math.sin(k * Math.PI * hops)) * hop : 0) + 'px');
    onFrame?.(k, actor.x, actor.y);
  });
  actor.node.style.setProperty('--hop', '0px');
}

/* bảng tên gắn dưới chân nhân vật */
export function nameTag(short, full, className = '') {
  const node = el('b', 'gs-name ' + className, short);
  node.title = full || short;
  return node;
}

/* chia một nhóm người thành các hàng trong một vùng chữ nhật; hàng sau (y nhỏ) hơi nhỏ hơn */
export function rowsLayout(count, { left, right, top, bottom, maxPerRow = 14, minRows = 1, maxRows = 5 }) {
  const rows = clamp(Math.ceil(count / maxPerRow), minRows, maxRows);
  const perRow = Math.max(1, Math.ceil(count / rows));
  const gapX = (right - left) / perRow;
  const gapY = rows > 1 ? (bottom - top) / (rows - 1) : 0;
  return Array.from({ length: count }, (_, i) => {
    const row = Math.floor(i / perRow);
    const inRow = Math.min(perRow, count - row * perRow);
    const x = (left + right) / 2 + (i % perRow - (inRow - 1) / 2) * gapX + (row % 2 ? gapX * .22 : -gapX * .22);
    const y = rows > 1 ? top + row * gapY : (top + bottom) / 2;
    const depth = rows > 1 ? row / (rows - 1) : 1;
    return { x, y, row, scale: .9 + depth * .1, gapX, rows, perRow };
  });
}
