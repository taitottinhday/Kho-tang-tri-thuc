// Thám tử đi giữa lớp, ghim manh mối thật lên bảng và mở hồ sơ.
import { el, sprite, preload, shortNames, director } from './caller-kit.mjs';
import { createStage, createActor, move, nameTag, useStyle } from './caller-san-khau.mjs';
import { buildDetectiveClues } from './goi-hoc-sinh-core.mjs';

useStyle('./caller-tham-tu.css', import.meta.url);
const ART = '../assets/caller-tt/';
const art = name => ART + name + '.webp';
const poses = ['tt-walk-1', 'tt-walk-2', 'tt-lens', 'tt-search', 'tt-think', 'tt-point', 'tt-win', 'tt-oops'];
const randomIndex = length => Math.floor(Math.random() * length);
/* dáng học sinh: lẻ là nam, chẵn là nữ; chọn theo mã riêng của từng bạn */
const variantOf = student => (Math.abs(Number(student.signature) || 0) % 4) * 2 + (student.group === 'nam' ? 1 : 2);

export function createDetectiveOffice(host, { sound = () => {}, roster, avatar }) {
  const stage = createStage(host, { name: 'sleuth', width: 1600, height: 900 });
  stage.world.append(sprite(art('bg'), 'tt-bg')); // nền nằm trong thế giới để máy quay phóng/lia cùng cảnh
  const peopleLayer = el('div', 'tt-people'); stage.world.append(peopleLayer);
  const board = el('div', 'tt-board'); stage.world.append(board);
  const detective = createActor(stage, { art: pose => art(pose), heights: { default: 230, 'tt-walk-1': 230, 'tt-walk-2': 230, 'tt-lens': 230, 'tt-search': 220, 'tt-think': 230, 'tt-point': 235, 'tt-win': 235, 'tt-oops': 230 }, className: 'tt-detective' });
  let students = [], actors = new Map(), tags = new Map(), destroyed = false, compact = false;
  /* màn hẹp (điện thoại): dồn cả lớp vào giữa cho nhân vật to hơn; màn rộng thì thấy trọn căn phòng */
  const overviewRect = () => (compact ? { x: 300, y: 60, w: 1000, h: 830 } : { x: 0, y: 0, w: 1600, h: 900 });
  const countChip = el('div', 'tt-count'); stage.tools.append(countChip);
  const setPose = (pose, flip = false) => detective.pose(pose, { flip });
  const locate = actor => ({ x: actor.x, y: actor.y - actor.size() * .66, r: 260 });

  function build() {
    stage.scene.querySelectorAll('.tt-stamp,.tt-footprint').forEach(node => node.remove());
    students = roster(); actors.clear(); tags.clear();
    peopleLayer.replaceChildren(); board.replaceChildren();
    const names = shortNames(students), total = Math.max(students.length, 1);
    compact = stage.scene.clientWidth / Math.max(1, stage.scene.clientHeight) < 1.3;
    const rows = Math.max(2, Math.min(compact ? 5 : 4, Math.ceil(total / (compact ? 9 : 16))));
    const rowGap = 285 / Math.max(rows - 1, 1);
    const kidH = Math.max(82, Math.min(148, rowGap + 26)); // hàng sau không bị hàng trước che mặt
    const per = Math.ceil(total / rows);
    students.forEach((student, i) => {
      const row = Math.floor(i / per), col = i % per, n = Math.min(per, total - row * per);
      const x = (compact ? 330 : 145) + (col + .5 + (row % 2) * .18) * ((compact ? 940 : 1310) / n);
      const y = 570 + row * rowGap;
      const cell = el('div', 'tt-student');
      cell.style.left = x - 48 + 'px'; cell.style.top = y - kidH - 24 + 'px';
      cell.style.setProperty('--kid-h', kidH + 'px');
      cell.style.setProperty('--tag-size', Math.max(12, Math.min(16, (compact ? 940 : 1310) / per * .18)) + 'px');
      const variant = variantOf(student);
      const img = sprite(art(`hs-${variant}`), 'tt-kid');
      const tag = nameTag(names.get(student.id), student.name, 'tt-name');
      cell.append(img, tag); peopleLayer.append(cell);
      const actor = { student, cell, img, x, y, tag, variant, h: kidH };
      actors.set(student.id, actor); tags.set(student.id, tag);
    });
    detective.place(90, 825); setPose('tt-think');
    countChip.textContent = `Còn ${students.length} nghi phạm`;
    stage.shot(overviewRect(), { snap: true });
  }
  function reset() { stage.clear(); build(); stage.scene.dataset.phase = 'idle'; }
  function makeClues(casePool, target, wanted) {
    const { clues } = buildDetectiveClues(casePool, target, randomIndex, wanted);
    const result = clues.slice();
    const details = [
      [`Họ tên có ${target.name.trim().split(/\s+/).length} tiếng.`, s => s.name.trim().split(/\s+/).length === target.name.trim().split(/\s+/).length],
      [`Tên có ${Array.from(target.name).length} kí tự.`, s => Array.from(s.name).length === Array.from(target.name).length],
      [`Hồ sơ mang mã ${target.caseCode}.`, s => s.caseCode === target.caseCode]
    ];
    for (const [text, match] of details) {
      if (result.length >= Math.min(3, casePool.length - 1)) break;
      const before = result.at(-1)?.remaining || casePool;
      const remaining = before.filter(match);
      if (remaining.some(s => s.id === target.id) && remaining.length < before.length) result.push({ text, remaining, removed: before.filter(s => !remaining.some(r => r.id === s.id)).map(s => s.id) });
    }
    return result;
  }
  /* con dấu đóng ngay BÊN CẠNH bạn được tìm ra (bên phải, hết chỗ thì bên trái), không đè lên người và tên */
  function placeStamp(stamp, winner) {
    const body = stage.toScreen(winner.x, winner.y - winner.h * .55);
    const reach = Math.abs(stage.toScreen(winner.x + 62, winner.y).x - body.x);
    const width = stamp.offsetWidth, room = stage.scene.clientWidth;
    const right = body.x + reach + width / 2 + 8;
    const x = right + width / 2 <= room - 6 ? right : Math.max(width / 2 + 6, body.x - reach - width / 2 - 8);
    stamp.style.left = x + 'px';
    stamp.style.top = body.y + 'px';
  }
  async function play(batch, decoys, { pace = 1, wait, focus = () => {}, status = () => {}, eliminate = () => {} }) {
    const acting = director({ pace, wait });
    const called = new Set();
    stage.scene.dataset.phase = 'investigating';
    for (let caseIndex = 0; caseIndex < batch.length; caseIndex++) {
      const target = batch[caseIndex];
      const casePool = [...batch.slice(caseIndex), ...decoys].filter(s => !called.has(s.id));
      const caseIds = new Set(casePool.map(s => s.id));
      const previous = caseIndex > 0 ? batch.slice(0, caseIndex) : [];
      previous.forEach(s => { const a = actors.get(s.id); if (a) { a.cell.classList.add('is-solved'); a.cell.dataset.label = 'Đã tìm ra'; } });
      const available = casePool.filter(s => s.id !== target.id);
      stage.banner('HỒ SƠ VỤ ÁN', 'gold'); sound('paper');
      setPose('tt-walk-1');
      await move(detective, { x: 330, y: 820 }, acting, { ms: 1000, hop: 8, onFrame: (_, x) => { setPose(Math.floor(performance.now() / 180) % 2 ? 'tt-walk-1' : 'tt-walk-2', x < detective.x); if (Math.random() < .08) sound('step', { surface: 'office' }); } });
      setPose('tt-think'); stage.say('opening', 'Có một bí mật trong lớp mình…', () => locate(detective), { life: 2300 });
      await acting.beat(1900); stage.hush('opening'); stage.spotlight(() => locate(detective));
      const requested = caseIndex === 0 ? 5 : 3;
      const clues = makeClues(casePool, target, requested);
      let survivors = casePool.slice();
      for (let i = 0; i < clues.length; i++) {
        const clue = clues[i];
        const remaining = clue.remaining || survivors.filter(s => s.id === target.id);
        const removed = clue.removed || survivors.filter(s => !remaining.some(r => r.id === s.id)).map(s => s.id);
        const active = survivors.filter(s => actors.has(s.id));
        const mid = active[Math.floor(active.length / 2)] || actors.get(target.id);
        if (mid) {
          setPose('tt-walk-1');
          await move(detective, { x: Math.max(170, mid.x - 90), y: 820 }, acting, { ms: 760, hop: 5 });
          setPose('tt-search');
          for (let p = 0; p < 3; p++) { const mark = el('i', 'tt-footprint'); mark.textContent = '👣'; mark.style.left = (detective.x + 65 + p * 38) + 'px'; mark.style.top = (760 + p * 12) + 'px'; stage.world.append(mark); }
        }
        status(`Thám tử công bố manh mối ${i + 1}…`);
        stage.banner(`MANH MỐI ${i + 1}`, 'gold', 950).style.animationDuration = '.95s';
        await acting.beat(950); // chữ to lui rồi mới ghim phiếu, để không che nội dung manh mối
        const slip = el('div', 'tt-clue'); slip.innerHTML = `<small>MANH MỐI ${i + 1}</small><b></b>`; slip.querySelector('b').textContent = clue.text; board.append(slip); sound('paper');
        stage.unspot();
        stage.shot({ x: 465, y: 40, w: 770, h: 520, minW: 700 }, { speed: 3.8 }); // máy quay ghé vào bảng ghim
        stage.say('clue', clue.text, () => ({ x: 856, y: 515 }), { tone: 'gold' }); // thám tử đọc to: chữ theo cỡ màn hình
        await acting.beat(2600);
        stage.hush('clue');
        stage.shot(overviewRect(), { speed: 3.8 });
        stage.spotlight(() => locate(detective));
        const spoken = [];
        removed.forEach(id => {
          const a = actors.get(id); if (!a || !caseIds.has(id)) return;
          a.cell.classList.add('is-out'); a.img.src = art(`hs-${a.variant}-oh`);
          const j = spoken.length;
          if (j < (compact ? 1 : 3) && spoken.every(other => Math.abs(other.x - a.x) > 380)) {
            spoken.push(a); stage.say(`reaction-${i}-${j}`, ['Hú hồn!', 'Không phải em!', 'May quá!'][j], () => ({ x: a.x, y: a.y - a.h - 4 }), { tone: 'kid', life: 1150 }); }
        });
        survivors = remaining;
        countChip.textContent = `Còn ${survivors.length} nghi phạm`;
        eliminate(removed);
        survivors.forEach(s => actors.get(s.id)?.cell.classList.add('is-nervous'));
        if (survivors.length > 1) sound('heartbeat');
        await acting.beat(1350);
      }
      let remaining = survivors;
      if (caseIndex === 0 && remaining.length >= 2 && remaining.length <= 4 && remaining.some(s => s.id !== target.id)) {
        const removed = remaining.filter(s => s.id !== target.id).map(s => s.id);
        stage.banner('SOI KÍNH LÚP LẦN CUỐI', 'gold'); setPose('tt-lens');
        const wrong = remaining.find(s => s.id !== target.id), a = actors.get(wrong.id);
        if (a) { await move(detective, { x: a.x - 90, y: 820 }, acting, { ms: 650 }); stage.say('false', 'Chính là em!!', () => locate(detective), { tone: 'gold', life: 1200 }); sound('gulp'); await acting.beat(1100); setPose('tt-oops'); stage.say('oops', 'Khoan… kính lúp bị mờ!', () => locate(detective), { life: 1450 }); stage.say('relief', 'Phù…', () => ({ x: a.x, y: a.y - a.h - 4 }), { tone: 'kid', life: 1300 }); sound('oops'); await acting.beat(1400); }
        removed.forEach(id => actors.get(id)?.cell.classList.add('is-out')); eliminate(removed); remaining = [target]; countChip.textContent = 'Còn 1 nghi phạm';
      }
      if (remaining.length > 1) {
        const removed = remaining.filter(s => s.id !== target.id).map(s => s.id);
        stage.banner('SOI KÍNH LÚP LẦN CUỐI', 'gold'); setPose('tt-lens');
        removed.forEach(id => actors.get(id)?.cell.classList.add('is-out'));
        eliminate(removed); remaining = [target]; countChip.textContent = 'Còn 1 nghi phạm';
        await acting.beat(700);
      }
      const winner = actors.get(target.id);
      stage.unspot(); stage.shot({ x: winner.x - 190, y: winner.y - 330, w: 390, h: 440, minW: 310 }, { speed: 3.6 }); // chừa phần trên cho chữ to, không che mặt
      focus(target, 'is-pointed'); status(target.name + ' chính là người được tìm!'); setPose('tt-point');
      winner.cell.classList.add('is-found');
      stage.spotlight(() => ({ x: winner.x, y: winner.y - winner.h * .55, r: 165 }));
      await move(detective, { x: winner.x - 180, y: winner.y + 10 }, acting, { ms: 800 });
      winner.img.src = art(`hs-${winner.variant}-oh`);
      stage.banner('CHÍNH LÀ EM!', 'red', 1250); stage.quake(); stage.flash(); sound('drumroll');
      await acting.beat(1300); // chữ to lui rồi bạn ấy mới lên tiếng
      stage.say('winner', 'Ơ… em ạ?!', () => ({ x: winner.x, y: winner.y - winner.h - 8 }), { tone: 'kid' });
      await acting.beat(1300);
      stage.hush('winner');
      const stamp = el('div', 'tt-stamp', 'ĐÃ TÌM RA!'); stage.scene.append(stamp); placeStamp(stamp, winner); sound('stamp');
      setPose('tt-win'); stage.burst(winner.x, winner.y - 200); sound('fanfare'); sound('cheer');
      stage.banner(target.name, 'gold', 2400); // tên to giữa màn hình: điện thoại cũng đọc được
      await acting.beat(2300); called.add(target.id);
      if (caseIndex < batch.length - 1) {
        winner.cell.classList.remove('is-found'); winner.cell.classList.add('is-solved'); winner.cell.dataset.label = 'Đã tìm ra';
        stage.unspot(); board.replaceChildren(); stage.hushAll(); stage.shot(overviewRect());
        students.forEach(s => { const a = actors.get(s.id); a?.cell.classList.remove('is-out', 'is-nervous', 'is-found'); if (a && !called.has(s.id)) a.img.src = art(`hs-${a.variant}`); });
        detective.place(90, 825); setPose('tt-think'); countChip.textContent = `Còn ${casePool.length - 1} nghi phạm`;
        await acting.beat(900);
      }
    }
  }
  function celebrate() { stage.scene.dataset.phase = 'reveal'; stage.clear(); stage.scene.querySelectorAll('.tt-stamp,.tt-footprint').forEach(node => node.remove()); }
  function resultText(batch) { return { eyebrow: 'HỒ SƠ ĐÃ MỞ', heading: 'Người được gọi là…', caption: batch.length > 1 ? 'Mời các em lên bảng trả lời!' : 'Mời em lên bảng trả lời!', again: 'Mở vụ án mới', home: 'Về văn phòng', leave: 'stay', portrait: student => art(`hs-${variantOf(student)}`) }; }
  function destroy() { if (destroyed) return; destroyed = true; actors.clear(); stage.destroy(); }
  reset();
  return { reset, play, celebrate, resultText, destroy };
}
