// “Hoàng tử cưỡi ngựa”: cả lớp (nữ) là các công chúa trong vườn trước lâu đài; hoàng tử phi ngựa đi tìm.
// Tên được chọn đã có sẵn trước khi diễn; tặng hồng nhầm người, ngựa dẫn sang nhà bên chỉ là phần diễn cho hồi hộp.
import { el, sprite, preload, clamp, pick, shortNames, sortByGivenName, director } from './caller-kit.mjs';
import { createStage, createActor, move, nameTag, useStyle } from './caller-san-khau.mjs';

useStyle('./caller-hoang-tu.css', import.meta.url);
const ART = '../assets/caller-ht/';
const art = name => ART + name + '.webp';
const GALLOP = ['ht-gallop-1', 'ht-gallop-2', 'ht-gallop-3', 'ht-gallop-4'];
const ARTWORK = [...GALLOP, 'ht-stand', 'ht-rear', 'ht-front', 'ht-back', 'horse-stand', 'horse-sniff', 'p-walk-1', 'p-walk-2', 'p-kneel', 'p-bow', 'p-scroll', 'p-oops',
  'castle', 'arch', 'fountain', 'bush', 'topiary', 'tiara', ...[1, 2, 3, 4].flatMap(i => ['stand', 'shy', 'joy'].map(m => `pc-${i}-${m}`))];
/* kích thước vườn (đơn vị thế giới) */
const CELL = 200, LAWN = 214, PATH = 96, TOP = 360, BOTTOM = 112, EDGE = 104, VPATH = 96, GIRL = 118;
const HORSE = { 'ht-gallop-1': 150, 'ht-gallop-2': 150, 'ht-gallop-3': 150, 'ht-gallop-4': 150, 'ht-stand': 158, 'ht-rear': 178, 'ht-front': 160, 'ht-back': 160, 'horse-stand': 124, 'horse-sniff': 96, default: 150 };
const PRINCE = { 'p-walk-1': 126, 'p-walk-2': 126, 'p-kneel': 118, 'p-bow': 114, 'p-scroll': 190, 'p-oops': 128, default: 126 };
const design = student => ((student.signature >>> 4) % 4) + 1;
const princessArt = (student, mood) => art(`pc-${design(student)}-${mood}`);

export function createPrinceGarden(host, { sound, roster }) {
  preload(ARTWORK.map(art));
  const stage = createStage(host, { name: 'garden', width: 1600, height: 900 });
  stage.scene.dataset.phase = 'idle';
  let map = { width: 1600, height: 900, cols: 1, rows: 1, plots: [] };
  let horse = null, prince = null, scroll = null;

  const pathY = row => (row < 0 ? TOP - 40 : TOP + row * (LAWN + PATH) + LAWN + PATH / 2);
  const leftX = () => EDGE + VPATH / 2;
  const rightX = () => map.width - EDGE - VPATH / 2;
  const phase = name => { stage.scene.dataset.phase = name; };

  /* ---------- dựng vườn ---------- */
  function block(className, x, y, w, h) {
    const node = el('div', className);
    Object.assign(node.style, { left: x + 'px', top: y + 'px', width: w + 'px', height: h + 'px' });
    stage.world.append(node);
    return node;
  }
  function prop(name, x, y, height, className = '') {
    const node = sprite(art(name), 'ht-prop ' + className);
    Object.assign(node.style, { left: x + 'px', top: y + 'px', height: height + 'px', zIndex: Math.round(y) });
    stage.world.append(node);
    return node;
  }
  function build() {
    const students = sortByGivenName(roster());
    const names = shortNames(students);
    const count = Math.max(students.length, 1);
    const cols = clamp(Math.ceil(Math.sqrt(count * 2.3)), 5, 10);
    const rows = Math.max(2, Math.ceil(count / cols));
    const width = (EDGE + VPATH) * 2 + cols * CELL;
    const height = TOP + rows * (LAWN + PATH) + BOTTOM;
    map = { width, height, cols, rows, plots: [] };
    stage.world.replaceChildren();
    stage.resize(width, height);

    const inner = width - EDGE * 2;
    block('ht-path is-flat', EDGE, pathY(-1) - PATH / 2 + 8, inner, PATH - 14);
    for (let row = 0; row < rows; row++) block('ht-path is-flat', EDGE, TOP + row * (LAWN + PATH) + LAWN, inner, PATH);
    const down = pathY(rows - 1) + PATH / 2 - (pathY(-1) - PATH / 2 + 8);
    block('ht-path is-tall', EDGE, pathY(-1) - PATH / 2 + 8, VPATH, down);
    block('ht-path is-tall', width - EDGE - VPATH, pathY(-1) - PATH / 2 + 8, VPATH, down);

    prop('castle', width / 2, pathY(-1) - 30, 290, 'is-castle');
    for (let x = 140; x < width / 2 - 260; x += 190) { prop('topiary', x, pathY(-1) - 38, 112); prop('bush', x + 95, pathY(-1) - 34, 70); }
    for (let x = width - 140; x > width / 2 + 260; x -= 190) { prop('topiary', x, pathY(-1) - 38, 112); prop('bush', x - 95, pathY(-1) - 34, 70); }
    for (let x = 90; x < width - 60; x += 150) prop('bush', x, height - 8 - (x % 4) * 6, 68);
    for (let y = TOP + 80; y < height - BOTTOM; y += 150) { prop('topiary', 50, y, 96); prop('topiary', width - 50, y + 60, 96); }

    for (let slot = 0; slot < rows * cols; slot++) {
      const row = Math.floor(slot / cols), col = slot % cols;
      const x = EDGE + VPATH + col * CELL + CELL / 2;
      const bottom = TOP + row * (LAWN + PATH) + LAWN - 30;
      const student = students[slot];
      if (!student) {
        if ((slot - students.length) % 3 === 0) prop('fountain', x, bottom + 12, 150);
        else prop('bush', x, bottom, 82);
        map.plots.push(null);
        continue;
      }
      const decor = (slot + row) % 2 ? 'arch' : 'bush';
      if (decor === 'arch') prop('arch', x, bottom - 12, 172);
      else { prop('bush', x - 56, bottom - 18, 66); prop('bush', x + 56, bottom - 26, 58); }
      const girl = createActor(stage, { art: name => art(name), heights: { default: GIRL }, className: 'ht-girl' });
      girl.pose(`pc-${design(student)}-stand`).place(x, bottom);
      girl.node.style.setProperty('--bob', -(student.signature % 1400) + 'ms');
      const short = names.get(student.id);
      girl.node.append(nameTag(short, student.name, short.length > 9 ? 'is-long' : ''));
      map.plots.push({ student, slot, row, col, x, bottom, girl, short });
    }

    horse = createActor(stage, { art, heights: HORSE, className: 'ht-horse' });
    prince = createActor(stage, { art, heights: PRINCE, className: 'ht-prince' });
    scroll = null;
    horse.pose('ht-stand', { flip: true }).place(width / 2 + 40, pathY(-1) + 14);
    prince.pose('p-walk-1').place(width / 2, pathY(-1) + 14).hide();
  }

  const overview = (jump = false) => stage.shot({ x: 0, y: 0, w: map.width, h: map.height }, { speed: 2.6, snap: jump });
  const followHorse = () => stage.follow(() => ({ x: horse.x, y: horse.y - 70 }), { w: CELL * 4.1, h: (LAWN + PATH) * 1.75, minW: CELL * 3 });
  const closeUp = (plot, wide = false) => stage.shot({ x: plot.x - (wide ? 260 : 200), y: plot.bottom - 236, w: wide ? 520 : 400, h: 290 }, { speed: 3 });

  /* ---------- hoạt động của ngựa ---------- */
  function route(plot, { tour = false } = {}) {
    const goal = { x: plot.x + 66, y: pathY(plot.row) + 4 };
    const rowNow = horse.y < TOP ? -1 : clamp(Math.round((horse.y - pathY(0)) / (LAWN + PATH)), 0, map.rows - 1);
    const points = [];
    if (tour) {
      const far = [...Array(map.rows).keys()].sort((a, b) => (Math.abs(b - rowNow) + Math.abs(b - plot.row)) - (Math.abs(a - rowNow) + Math.abs(a - plot.row)))[0];
      if (far !== undefined && far !== rowNow && far !== plot.row) {
        points.push({ x: rightX(), y: pathY(rowNow) + 4 }, { x: rightX(), y: pathY(far) + 4 }, { x: leftX(), y: pathY(far) + 4 }, { x: leftX(), y: goal.y });
      }
    }
    if (!points.length && plot.row !== rowNow) {
      const side = (horse.x - leftX()) + (goal.x - leftX()) < (rightX() - horse.x) + (rightX() - goal.x) ? leftX() : rightX();
      points.push({ x: side, y: pathY(rowNow) + 4 }, { x: side, y: goal.y });
    }
    points.push(goal);
    return points;
  }

  async function gallop(points, acting) {
    const path = [{ x: horse.x, y: horse.y }, ...points].filter((p, i, all) => !i || Math.hypot(p.x - all[i - 1].x, p.y - all[i - 1].y) > 2);
    if (path.length < 2) return;
    const lengths = path.slice(1).map((p, i) => Math.hypot(p.x - path[i].x, p.y - path[i].y));
    const total = lengths.reduce((a, b) => a + b, 0);
    let mode = '', hoofAt = 0, dustAt = 0;
    await acting.tween(clamp(total / .62, 800, 6600), k => {
      const eased = k < .1 ? (k / .1) ** 2 * .06 : k > .86 ? .9 + (1 - (1 - (k - .86) / .14) ** 2) * .1 : .06 + (k - .1) / .76 * .84;
      let distance = eased * total, i = 0;
      while (i < lengths.length - 1 && distance > lengths[i]) distance -= lengths[i++];
      const from = path[i], to = path[i + 1], part = lengths[i] ? Math.min(1, distance / lengths[i]) : 1;
      const dx = to.x - from.x, dy = to.y - from.y;
      const next = Math.abs(dx) >= Math.abs(dy) ? (dx < 0 ? 'left' : 'right') : dy > 0 ? 'down' : 'up';
      if (next !== mode) {
        mode = next;
        horse.stop();
        if (mode === 'left' || mode === 'right') horse.cycle(GALLOP, 11, { flip: mode === 'left' });
        else horse.pose(mode === 'down' ? 'ht-front' : 'ht-back');
        horse.node.dataset.run = mode === 'left' || mode === 'right' ? 'side' : 'deep';
      }
      horse.place(from.x + dx * part, from.y + dy * part);
      const now = performance.now();
      if (now > hoofAt) { sound('hoof', { strength: .55 }); hoofAt = now + 150; }
      if (now > dustAt && mode !== 'up') { stage.puff(horse.x - (mode === 'left' ? -70 : mode === 'right' ? 70 : 0), horse.y - 8, 'is-dust'); dustAt = now + 120; }
    });
    horse.stop();
    delete horse.node.dataset.run;
    horse.pose('ht-stand', { flip: mode === 'left' });
  }

  async function walk(actor, to, acting, ms = 700) {
    const flip = to.x < actor.x;
    actor.cycle(['p-walk-1', 'p-walk-2'], 6.5, { flip });
    let stepAt = 0;
    await move(actor, to, acting, {
      ms, hop: 5, hops: 3,
      onFrame: () => { if (performance.now() > stepAt) { sound('step', { surface: 'office', strength: .3 }); stepAt = performance.now() + 260; } }
    });
    actor.stop();
  }

  /* hoàng tử xuống ngựa và đi tới đứng bên phải công chúa */
  async function dismount(plot, acting) {
    sound('paper', { strength: .4 });
    horse.pose('horse-stand', { flip: false });
    horse.place(plot.x + 118, pathY(plot.row) + 6);
    prince.show().pose('p-walk-1', { flip: true }).place(plot.x + 100, pathY(plot.row) - 4);
    stage.puff(prince.x, prince.y - 20, 'is-dust');
    await walk(prince, { x: plot.x + 70, y: plot.bottom + 12 }, acting, 760);
  }
  async function remount(acting) {
    await walk(prince, { x: horse.x - 20, y: horse.y - 6 }, acting, 620);
    prince.hide();
    horse.pose('ht-stand', { flip: true });
    stage.puff(horse.x, horse.y - 60);
    sound('fanfare', { strength: .5 });
  }

  const setGirl = (plot, mood) => plot.girl.pose(`pc-${design(plot.student)}-${mood}`);
  const girlHead = plot => () => ({ x: plot.x - 30, y: plot.bottom - GIRL - 6 });
  const princeHead = () => ({ x: prince.x + 36, y: prince.y - prince.size() - 2 });
  const horseHead = () => ({ x: horse.x, y: horse.y - horse.size() - 4 });

  /* cú nhầm 1: tặng hồng, công chúa xin tha, hoàng tử nhận ra nhầm người */
  async function wrongRose(plot, acting, focus, status) {
    await dismount(plot, acting);
    focus(plot.student, 'is-candidate');
    status('Hoàng tử đang tặng một bông hồng…');
    prince.pose('p-kneel');
    sound('chime', { strength: .6 });
    stage.say('prince', 'Bông hồng này… dành cho nàng?', princeHead, { tone: 'hero' });
    await acting.beat(1500);
    stage.hush('prince'); // lần lượt từng người nói, bóng thoại không đè nhau
    setGirl(plot, 'shy');
    plot.girl.node.classList.add('is-nervous');
    stage.say('girl', pick(['Hoàng tử ơi, em chưa thuộc bài ạ…', 'Em đang ôn bài mà…', 'Không phải em đâu ạ!']), girlHead(plot), { tone: 'kid' });
    await acting.beat(1650);
    stage.hush('prince', 'girl');
    prince.pose('p-oops');
    sound('oops');
    stage.say('prince', 'Ồ… bông hồng nhầm chủ rồi!', princeHead, { tone: 'hero' });
    await acting.beat(1400);
    stage.hush('prince');
    setGirl(plot, 'stand');
    plot.girl.node.classList.remove('is-nervous');
    await remount(acting);
    focus(null);
  }

  /* cú nhầm 2: dừng trước nhà bên, ngựa hí vang dẫn đường */
  async function horseKnows(near, target, acting, status) {
    status('Hoàng tử đang ngập ngừng…');
    stage.say('prince', 'Hừm… hương hoa này quen quen…', () => ({ x: horse.x, y: horse.y - horse.size() - 6 }), { tone: 'hero' });
    setGirl(near, 'shy');
    near.girl.node.classList.add('is-nervous');
    await acting.beat(1550);
    stage.hush('prince');
    horse.pose('ht-rear', { flip: target.x < horse.x });
    stage.word('neigh', 'HÍ HÍ!', horseHead, { big: true });
    sound('neigh');
    await acting.beat(1150);
    stage.hush('neigh');
    stage.say('prince', 'Ngựa con bảo… nàng ở nhà bên cơ!', () => ({ x: horse.x, y: horse.y - horse.size() - 6 }), { tone: 'hero' });
    await acting.beat(1500);
    stage.hush('prince');
    setGirl(near, 'stand');
    near.girl.node.classList.remove('is-nervous');
    horse.pose('ht-stand', { flip: target.x < horse.x });
  }

  /* chiếu chỉ vàng: tên viết lên đúng phần giấy trong tranh, hiện dần từng chữ */
  function unroll(plot) {
    scroll?.remove();
    const node = el('div', 'ht-chieu');
    const name = el('strong', '', plot.student.name);
    node.append(name);
    prince.node.append(node);
    const letters = window.Intl?.Segmenter ? Array.from(new Intl.Segmenter('vi').segment(plot.student.name), part => part.segment) : Array.from(plot.student.name);
    name.replaceChildren(...letters.map((letter, i) => {
      const span = el('span', 'ht-letter', letter);
      span.style.animationDelay = .25 + i * .06 + 's';
      return span;
    }));
    name.setAttribute('aria-label', plot.student.name);
    if (plot.student.name.length > 16) node.classList.add('is-long');
    /* tên quá dài thì thu cỡ chữ cho nằm gọn trên mặt giấy */
    for (let size = parseFloat(getComputedStyle(name).fontSize); size > 8 && node.clientHeight && (name.offsetHeight > node.clientHeight || name.scrollWidth > node.clientWidth); size -= 1) name.style.fontSize = size - 1 + 'px';
    scroll = node;
  }

  async function invite(plot, acting, focus, status, first) {
    phase('spotlight');
    closeUp(plot, true);
    stage.spotlight(() => ({ x: plot.x + 30, y: plot.bottom - 70, r: 190 }));
    prince.pose('p-bow', { flip: false });
    stage.say('prince', 'Thưa nàng…', princeHead, { tone: 'hero' });
    status('Cả vườn nín thở…');
    sound('heartbeat');
    await acting.beat(first ? 1300 : 700);
    prince.pose('p-kneel');
    stage.say('prince', 'Nàng có đồng ý cùng ta lên bảng trả bài không?', princeHead, { tone: 'hero' });
    await acting.beat(first ? 1900 : 1300);
    stage.hush('prince');
    setGirl(plot, 'shy');
    sound('gulp');
    stage.say('girl', 'Dạ… em ạ?!', girlHead(plot), { tone: 'kid' });
    await acting.beat(first ? 1300 : 900);
    stage.hush('prince', 'girl');
    sound('paper');
    prince.place(plot.x + 92, plot.bottom + 18);
    prince.pose('p-scroll');
    unroll(plot);
    stage.banner('CHIẾU CHỈ HOÀNG GIA!', 'gold');
    focus(plot.student, 'is-pointed');
    status('Hoàng tử mở chiếu chỉ…');
    await acting.beat(first ? 1200 : 900);
    stage.banner(plot.student.name, 'gold', 2400); // tên to giữa màn hình: điện thoại cũng đọc được
    await acting.beat(first ? 1500 : 1200);
    setGirl(plot, 'joy');
    plot.girl.node.classList.add('is-chosen');
    const crown = sprite(art('tiara'), 'ht-tiara');
    plot.girl.node.append(crown);
    sound('sparkle');
    sound('fanfare');
    stage.say('girl', 'Em đồng ý ạ!', () => ({ x: plot.x - 40, y: plot.bottom - GIRL - 30 }), { tone: 'gold' });
    stage.flash();
    stage.burst(plot.x, plot.bottom - 110, 48);
    for (let i = 0; i < 10; i++) stage.later(() => stage.float(plot.x - 90 + Math.random() * 180, plot.bottom - 20 - Math.random() * 120, i % 3 ? '💖' : '🌸'), i * 110);
    status(plot.student.name + ' được hoàng tử mời!');
    await acting.beat(2200);
  }

  function reset() {
    stage.clear();
    phase('idle');
    build();
    overview(true);
  }

  async function play(batch, decoys, { pace, wait, focus, status }) {
    const acting = director({ pace, wait });
    reset();
    const byId = new Map(map.plots.filter(Boolean).map(plot => [plot.student.id, plot]));
    const targets = batch.map(student => byId.get(student.id)).filter(Boolean);
    if (!targets.length) return;
    const chosen = new Set(batch.map(student => student.id));
    const free = plot => plot && !chosen.has(plot.student.id);
    const first = targets[0];
    const neighbours = [first.slot - 1, first.slot + 1].map(slot => map.plots[slot]).filter(plot => free(plot) && plot.row === first.row);
    const near = neighbours.length ? pick(neighbours) : null;
    const others = decoys.map(student => byId.get(student.id)).filter(plot => free(plot) && plot !== near);
    const early = others.find(plot => Math.abs(plot.slot - first.slot) > 2) || others[0];

    phase('opening');
    status('Cổng lâu đài mở!');
    stage.banner('CỔNG LÂU ĐÀI MỞ!', 'gold');
    sound('fanfare');
    stage.shot({ x: map.width / 2 - 360, y: pathY(-1) - 330, w: 720, h: 420 }, { speed: 2.6 });
    await acting.beat(1100);
    horse.pose('ht-rear', { flip: false });
    sound('neigh');
    stage.say('prince', 'Ta đi tìm nàng công chúa của hôm nay!', horseHead, { tone: 'hero' });
    await acting.beat(2000);
    stage.hush('prince');
    horse.pose('ht-stand');
    phase('riding');
    followHorse();
    await acting.beat(500);

    if (early) {
      status('Hoàng tử phi ngựa vào vườn…');
      await gallop(route(early), acting);
      closeUp(early, true);
      await wrongRose(early, acting, focus, status);
      followHorse();
    }
    if (near) {
      status('Ngựa phi một vòng quanh vườn…');
      await gallop(route(near, { tour: true }), acting);
      await horseKnows(near, first, acting, status);
    }
    followHorse();
    await gallop(route(first, { tour: !near }), acting);
    await dismount(first, acting);
    await invite(first, acting, focus, status, true);

    for (const plot of targets.slice(1)) {
      stage.hushAll();
      stage.unspot();
      scroll?.remove();
      phase('riding');
      status('Còn một lời mời nữa!');
      stage.say('prince', 'Còn một nàng công chúa nữa!', princeHead, { tone: 'hero' });
      await acting.beat(1100);
      stage.hush('prince');
      followHorse();
      await remount(acting);
      await gallop(route(plot), acting);
      await dismount(plot, acting);
      await invite(plot, acting, focus, status, false);
    }
  }

  reset();
  return {
    reset,
    play,
    celebrate() { phase('reveal'); stage.clear(); },
    resultText(batch) {
      const many = batch.length > 1;
      return {
        eyebrow: 'CHIẾU CHỈ HOÀNG GIA',
        heading: many ? 'Hoàng tử mời các nàng' : 'Hoàng tử mời nàng',
        caption: many ? 'Mời các nàng lên bảng trả lời câu hỏi!' : 'Mời nàng lên bảng trả lời câu hỏi!',
        again: 'Mời tiếp',
        home: 'Về khu vườn',
        leave: 'stay',
        typed: true,
        portrait: student => princessArt(student, 'joy')
      };
    },
    destroy() { stage.destroy(); }
  };
}
