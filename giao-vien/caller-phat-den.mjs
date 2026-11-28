// “Sút phạt đền”: cả lớp (nam) là đội bóng xếp hàng cuối sân; mỗi lượt một bạn bước ra đặt bóng.
// Tên được chọn đã có sẵn trước khi diễn; các cú sút hỏng (thủ môn cản, dội cột, bay lên mây) chỉ là phần diễn cho hồi hộp,
// cú sút cuối cùng của bạn được chọn luôn vào lưới.
import { el, sprite, preload, clamp, pick, shortNames, sortByGivenName, director } from './caller-kit.mjs';
import { createStage, createActor, move, nameTag, rowsLayout, useStyle } from './caller-san-khau.mjs';

useStyle('./caller-phat-den.css', import.meta.url);
const ART = '../assets/caller-sp/';
const art = name => ART + name + '.webp';
const ARTWORK = ['bg', 'ball', 'trophy', 'ref-whistle', 'ref-point', 'k-ready', 'k-taunt', 'k-dive', 'k-catch', 'k-sad', 'k-shuffle',
  ...[1, 2, 3, 4].flatMap(i => ['front', 'back', 'run', 'kick', 'cheer'].map(pose => `b${i}-${pose}`))];

/* khung thành và chấm phạt đền trên nền 1600×900 */
const GOAL = { left: 560, right: 1040, top: 326, line: 498 };
const SPOT = { x: 800, y: 606 };
const KEEPER = { x: 800, y: GOAL.line + 4 };
const KICKER_AT = { x: SPOT.x - 66, y: SPOT.y + 66 };
const BALL_H = 40;
const design = student => ((student.signature >>> 5) % 4) + 1;
const boyArt = (student, pose) => art(`b${design(student)}-${pose}`);

/* điểm đích trong khung thành: side −1..1 (trái..phải), height 0..1 (sát đất..xà ngang) */
const aim = (side, height) => ({ x: (GOAL.left + GOAL.right) / 2 + side * (GOAL.right - GOAL.left) * .42, y: GOAL.line - 24 - height * (GOAL.line - GOAL.top - 40) });

export function createPenaltyStadium(host, { sound, roster }) {
  preload(ARTWORK.map(art));
  const stage = createStage(host, { name: 'pitch', width: 1600, height: 900 });
  stage.scene.dataset.phase = 'idle';
  const KEEPER_H = { 'k-ready': 150, 'k-taunt': 150, 'k-dive': 104, 'k-catch': 176, 'k-sad': 118, 'k-shuffle': 148, default: 150 };
  const REF_H = { 'ref-whistle': 168, 'ref-point': 168, default: 168 };
  let team = [], keeper, referee, ball, net, front, tagLayer, compact = false;
  const phase = name => { stage.scene.dataset.phase = name; };

  /* ---------- dựng sân ---------- */
  function build() {
    stage.world.replaceChildren();
    team = [];
    const bg = sprite(art('bg'), 'sp-bg');
    stage.world.append(bg);
    const goal = el('div', 'sp-goal');
    Object.assign(goal.style, { left: GOAL.left + 'px', top: GOAL.top + 'px', width: GOAL.right - GOAL.left + 'px', height: GOAL.line - GOAL.top + 'px' });
    net = el('div', 'sp-net');
    goal.append(net, el('i', 'sp-post is-left'), el('i', 'sp-post is-right'), el('i', 'sp-bar'));
    stage.world.append(goal);
    const spot = el('i', 'sp-spot');
    Object.assign(spot.style, { left: SPOT.x + 'px', top: SPOT.y + 'px' });
    stage.world.append(spot);

    keeper = createActor(stage, { art, heights: KEEPER_H, className: 'sp-keeper' });
    keeper.pose('k-ready').place(KEEPER.x, KEEPER.y, 500);
    referee = createActor(stage, { art, heights: REF_H, className: 'sp-ref' });
    referee.pose('ref-whistle').place(430, 640);

    ball = sprite(art('ball'), 'sp-ball');
    stage.world.append(ball);
    putBall(SPOT.x, SPOT.y, 1);

    const boys = sortByGivenName(roster());
    const names = shortNames(boys);
    const count = Math.max(boys.length, 1);
    const rows = count <= 11 ? 1 : count <= 22 ? 2 : count <= 33 ? 3 : 4;
    const height = [0, 172, 148, 128, 112][rows];
    tagLayer = el('div', 'sp-tags');
    const slots = rowsLayout(count, { left: 250, right: 1350, top: 770, bottom: rows === 1 ? 770 : 770 + (rows - 1) * (rows === 2 ? 104 : rows === 3 ? 62 : 46), maxPerRow: Math.ceil(count / rows), minRows: rows, maxRows: rows });
    boys.forEach((student, i) => {
      const slot = slots[i];
      const actor = createActor(stage, { art: name => name, heights: { default: height * slot.scale }, className: 'sp-boy' });
      actor.pose(boyArt(student, 'back')).place(slot.x, slot.y);
      actor.node.style.setProperty('--bob', -(student.signature % 1400) + 'ms');
      const short = names.get(student.id);
      /* tên in trên lưng áo; lớp riêng nên hàng trước không che mất tên hàng sau */
      const tag = nameTag(short, student.name, short.length > 9 ? 'is-long' : '');
      tag.style.left = slot.x + 'px';
      tag.style.top = slot.y - height * slot.scale * .46 + (i % 2) * 12 + 'px';
      tag.style.setProperty('--tag-size', clamp(slot.gapX * .17, 12, 17) + 'px');
      tagLayer.append(tag);
      team.push({ student, actor, slot, short, tag, h: height * slot.scale });
    });
    stage.world.append(tagLayer);
    compact = stage.scene.clientWidth / Math.max(1, stage.scene.clientHeight) < 1.3;
    front = compact ? { x: 300, y: 270, w: 1000, h: 630 } : { x: 0, y: 0, w: 1600, h: 900 };
  }

  const putBall = (x, y, scale, depth) => {
    ball.style.left = x + 'px';
    ball.style.top = y + 'px';
    ball.style.height = BALL_H * scale + 'px';
    ball.style.zIndex = depth ?? Math.round(y) + 300;
  };
  const overview = (jump = false) => stage.shot(front, { speed: 2.6, snap: jump });
  const pitchShot = () => stage.shot({ x: 360, y: 290, w: 880, h: 600 }, { speed: 3 });
  const goalShot = () => stage.shot({ x: 470, y: 270, w: 660, h: 400 }, { speed: 3.4 });
  const who = (plot, at) => () => ({ x: plot.actor.x + (at?.dx || 0), y: plot.actor.y - plot.actor.size() - 6 + (at?.dy || 0) });

  /* ---------- hành động ---------- */
  async function shuffleKeeper(acting, times = 3) {
    for (let i = 0; i < times; i++) {
      keeper.pose('k-shuffle', { flip: i % 2 === 1 });
      await move(keeper, { x: KEEPER.x + (i % 2 ? 56 : -56), y: KEEPER.y }, acting, { ms: 380 });
    }
    keeper.pose('k-ready');
    await move(keeper, KEEPER, acting, { ms: 300 });
  }

  async function stepOut(plot, acting) {
    plot.tag.hidden = true;
    plot.walkTag = nameTag(plot.short, plot.student.name);
    plot.actor.node.append(plot.walkTag);
    const flip = plot.actor.x > KICKER_AT.x;
    plot.actor.cycle([boyArt(plot.student, 'run'), boyArt(plot.student, 'back')], 5, { flip });
    let stepAt = 0;
    await move(plot.actor, KICKER_AT, acting, {
      ms: 1500, hop: 6, hops: 5,
      onFrame: () => { if (performance.now() > stepAt) { sound('step', { surface: 'grass', strength: .35 }); stepAt = performance.now() + 240; } }
    });
    plot.actor.stop();
    plot.actor.pose(boyArt(plot.student, 'back'), { height: 176 });
  }

  /* chạy đà rồi sút; trả về khi bóng đã rời chân */
  async function strike(plot, acting) {
    plot.actor.pose(boyArt(plot.student, 'run'), { height: 176 });
    await move(plot.actor, { x: KICKER_AT.x + 24, y: KICKER_AT.y - 10 }, acting, { ms: 420, hop: 5, hops: 2 });
    plot.actor.pose(boyArt(plot.student, 'kick'), { height: 176 });
    plot.actor.place(SPOT.x - 54, SPOT.y + 52);
    stage.puff(SPOT.x - 20, SPOT.y + 6, 'is-grass');
    sound('kick');
  }

  async function flyBall(to, acting, { ms = 780, arc = 70, end = .62, depth } = {}) {
    const from = { x: SPOT.x, y: SPOT.y };
    await acting.tween(ms, k => {
      const x = from.x + (to.x - from.x) * k;
      const y = from.y + (to.y - from.y) * k - Math.sin(Math.PI * k) * arc;
      putBall(x, y, 1 - (1 - end) * k, depth ?? (k < .96 ? 1200 : Math.round(to.y) + 300));
      ball.style.rotate = k * 900 + 'deg';
    });
  }

  async function dive(side, high, acting, ms = 520) {
    keeper.pose('k-dive', { flip: side < 0 });
    const from = { x: keeper.x, y: keeper.y };
    const to = { x: KEEPER.x + side * 196, y: KEEPER.y - (high ? 74 : 8) };
    await acting.tween(ms, k => keeper.place(from.x + (to.x - from.x) * k, from.y + (to.y - from.y) * k - Math.sin(Math.PI * k) * 26, 500));
  }

  const resetBall = () => { ball.style.rotate = '0deg'; putBall(SPOT.x, SPOT.y, 1); };
  async function sendBack(plot, acting, line) {
    plot.actor.pose(boyArt(plot.student, 'front'), { height: 150 });
    stage.say('kicker', line, who(plot), { tone: 'kid' });
    await acting.beat(1500);
    stage.hush('kicker');
    await move(plot.actor, { x: plot.slot.x, y: plot.slot.y }, acting, { ms: 1100, hop: 5, hops: 4 });
    plot.actor.pose(boyArt(plot.student, 'back'), { height: plot.h });
    plot.walkTag?.remove();
    plot.tag.hidden = false;
  }

  /* một cú sút hỏng cho hồi hộp: cản phá, dội cột hoặc bay lên mây */
  async function missedKick(plot, acting, focus, status, kind, first) {
    focus(plot.student, 'is-candidate');
    status(plot.student.name + ' bước ra đặt bóng…');
    pitchShot();
    await stepOut(plot, acting);
    stage.say('kicker', pick(['Em sút nhé!', 'Em hơi run…', 'Bóng đây rồi!']), who(plot), { tone: 'kid' });
    keeper.pose('k-taunt');
    await acting.beat(first ? 1500 : 1100);
    stage.hush('kicker');
    keeper.pose('k-ready');
    sound('heartbeat');
    stage.word('shot', 'SÚT!', () => ({ x: SPOT.x, y: SPOT.y - 70 }), { life: 800 });
    await strike(plot, acting);
    const side = pick([-1, 1]);
    if (kind === 'save') {
      const target = aim(side * .8, .3);
      const flight = flyBall(target, acting, { ms: 640, arc: 36 });
      await dive(side, false, acting, 600);
      await flight;
      keeper.pose('k-catch');
      putBall(keeper.x + side * 8, keeper.y - 120, .72, 620);
      sound('catch');
      stage.word('result', 'THỦ MÔN CẢN PHÁ!', () => ({ x: 800, y: GOAL.top - 24 }), { big: true, life: 1700 });
    } else if (kind === 'post') {
      const target = aim(side * 1.03, .55);
      const flight = flyBall(target, acting, { ms: 600, arc: 30, end: .66 });
      await dive(-side, true, acting, 600);
      await flight;
      sound('post');
      stage.quake();
      stage.word('result', 'DỘI CỘT!', () => ({ x: 800, y: GOAL.top - 24 }), { big: true, tone: 'red', life: 1700 });
      await acting.tween(700, k => putBall(target.x - side * 160 * k, target.y + 130 * k + 30 * Math.sin(Math.PI * k), .66 + .2 * k, 1200));
    } else {
      const flight = flyBall({ x: SPOT.x + side * 160, y: GOAL.top - 260 }, acting, { ms: 820, arc: 10, end: .4, depth: 1300 });
      keeper.pose('k-ready');
      await flight;
      stage.word('result', 'BAY LÊN MÂY!', () => ({ x: 800, y: GOAL.top - 24 }), { big: true, life: 1700 });
    }
    await acting.beat(1500);
    stage.hush('result', 'shot');
    resetBall();
    keeper.pose(kind === 'save' ? 'k-taunt' : 'k-sad');
    await sendBack(plot, acting, kind === 'save' ? 'Thủ môn giỏi quá!' : 'Ôi… hụt mất rồi!');
    keeper.pose('k-ready');
    await move(keeper, KEEPER, acting, { ms: 400 });
    focus(null);
  }

  /* cú sút cuối của bạn được chọn: luôn vào lưới */
  async function winningKick(plot, acting, focus, status, ordinal, last, music) {
    focus(plot.student, 'is-candidate');
    status(plot.student.name + ' bước ra đặt bóng…');
    pitchShot();
    await stepOut(plot, acting);
    stage.spotlight(() => ({ x: SPOT.x - 20, y: SPOT.y - 40, r: 230 }));
    phase('decisive');
    stage.banner(last && ordinal === 0 ? 'CÚ SÚT QUYẾT ĐỊNH!' : 'CÚ SÚT TIẾP THEO!', 'red', 1300);
    sound('drumroll');
    music('hush');
    keeper.pose('k-taunt');
    await acting.beat(1300);
    stage.say('keeper', 'Không vào được đâu!', () => ({ x: keeper.x - 20, y: keeper.y - 156 }), { tone: 'kid' });
    await acting.beat(1700);
    stage.hush('keeper');
    /* còn lại tới lúc bóng vào lưới: câu nói 1700 + thủ môn nhún hai bước (380×2 + 300) + chạy đà 420 + bóng bay 560 */
    music('goal', [1700, 380, 380, 300, 420, 560].reduce((sum, ms) => sum + acting.stretch(ms), 0));
    stage.say('kicker', 'Em sẽ sút thật mạnh!', who(plot), { tone: 'hero' });
    keeper.pose('k-ready');
    sound('heartbeat');
    await acting.beat(1700);
    stage.hush('kicker');
    goalShot();
    await shuffleKeeper(acting, 2);
    stage.word('shot', 'SÚT!', () => ({ x: SPOT.x, y: SPOT.y - 70 }), { life: 800 });
    await strike(plot, acting);
    const side = pick([-1, 1]);
    const target = aim(side * .78, .72);
    const flight = flyBall(target, acting, { ms: 560, arc: 24, end: .66, depth: 1200 });
    await dive(-side, true, acting, 560);
    await flight;
    putBall(target.x, target.y + 4, .66, 460);
    net.classList.remove('is-hit'); void net.offsetWidth; net.classList.add('is-hit');
    sound('goal');
    stage.flash();
    stage.quake();
    goalShot();
    stage.unspot();
    stage.banner('VÀOOOO!', 'gold', 2000);
    stage.burst(800, GOAL.top + 40, 56);
    keeper.pose('k-sad');
    keeper.place(keeper.x, KEEPER.y + 10, 500);
    sound('cheer');
    await acting.beat(1200);
    stage.say('keeper', 'Ôi không!', () => ({ x: keeper.x, y: keeper.y - 128 }), { tone: 'kid' });
    plot.actor.pose(boyArt(plot.student, 'cheer'), { height: 190 });
    plot.actor.place(SPOT.x - 40, SPOT.y + 80);
    stage.shot({ x: SPOT.x - 360, y: GOAL.top - 40, w: 720, h: 560 }, { speed: 3 });
    stage.say('kicker', 'Em ghi bàn rồi!', () => ({ x: plot.actor.x, y: plot.actor.y - 204 }), { tone: 'gold' });
    focus(plot.student, 'is-pointed');
    status(plot.student.name + ' đã ghi bàn!');
    for (let i = 0; i < 8; i++) stage.later(() => stage.float(SPOT.x - 130 + Math.random() * 260, SPOT.y - 20 - Math.random() * 160, i % 2 ? '⚽' : '⭐'), i * 130);
    await acting.beat(1600);
    stage.hush('keeper', 'kicker'); // bóng thoại lui rồi mới hiện tên
    stage.banner(plot.student.name, 'gold', 1500); // tên to giữa màn hình: điện thoại cũng đọc được
    await acting.beat(1600);
    stage.hushAll();
    if (!last) {
      /* bạn đã ghi bàn đứng sang bên phải khung thành, bóng về chấm phạt đền */
      resetBall();
      keeper.pose('k-ready');
      keeper.place(KEEPER.x, KEEPER.y, 500);
      net.classList.remove('is-hit');
      const done = { x: 1330 + ordinal * 90, y: 640 + ordinal * 22 };
      plot.actor.pose(boyArt(plot.student, 'front'), { height: 150 });
      await move(plot.actor, done, acting, { ms: 900, hop: 5, hops: 4 });
      plot.actor.pose(boyArt(plot.student, 'cheer'), { height: 150 });
    }
  }

  function reset() {
    stage.clear();
    phase('idle');
    build();
    overview(true);
  }

  async function play(batch, decoys, { pace, wait, focus, status, music = () => {} }) {
    const acting = director({ pace, wait });
    reset();
    const byId = new Map(team.map(plot => [plot.student.id, plot]));
    const winners = batch.map(student => byId.get(student.id)).filter(Boolean);
    if (!winners.length) return;
    const chosen = new Set(batch.map(student => student.id));
    const pool = decoys.map(student => byId.get(student.id)).filter(plot => plot && !chosen.has(plot.student.id));
    const kinds = ['save', 'post', 'over'].sort(() => Math.random() - .5);
    let used = 0;
    const nextFake = () => pool[used++ % Math.max(pool.length, 1)];

    phase('opening');
    status('Trận cầu đang ở phút quyết định…');
    stage.banner('TRẬN CẦU QUYẾT ĐỊNH', 'gold', 1700);
    sound('fanfare');
    stage.shot({ x: 260, y: 310, w: 1080, h: 590 }, { speed: 2.4 });
    await acting.beat(1900);
    referee.pose('ref-whistle');
    sound('whistle');
    stage.say('ref', 'Phạt đền! Ai sẽ sút đây?', () => ({ x: referee.x, y: referee.y - referee.size() - 4 }), { tone: 'hero' });
    await acting.beat(2200);
    stage.hush('ref');
    referee.pose('ref-point');
    await shuffleKeeper(acting, 3);
    phase('kicking');

    for (let index = 0; index < winners.length; index++) {
      const fakes = pool.length ? (index === 0 ? Math.min(2, pool.length) : Math.min(1, pool.length)) : 0;
      for (let f = 0; f < fakes; f++) await missedKick(nextFake(), acting, focus, status, kinds[(used - 1) % kinds.length], index === 0 && f === 0);
      await winningKick(winners[index], acting, focus, status, index, index === winners.length - 1, music);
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
        eyebrow: 'BẢNG TỈ SỐ VỪA SÁNG',
        heading: 'VÀOOOO! Được gọi rồi!',
        caption: many ? 'Cả sân vận động đang cổ vũ cho các em!' : 'Cả sân vận động đang cổ vũ cho em!',
        again: 'Sút tiếp',
        home: 'Về sân',
        leave: 'stay',
        typed: true,
        portrait: student => boyArt(student, 'cheer')
      };
    },
    destroy() { stage.destroy(); }
  };
}
