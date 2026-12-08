'use strict';
/* Mã lớp theo từng người chơi + xoá học sinh khỏi lớp phải giữ nguyên sau khi tải lại.
   node tests/lop_nguoi_choi_e2e.js [rộng] [cao]      (đặt PG=1 để chạy trên PostgreSQL/PGlite)
   Lỗi cũ: (1) thầy cô xoá học sinh, máy của em tự đồng bộ mỗi phút nên em hiện lại;
           (2) bạn mới đăng kí trên cùng máy tự vào lớp của bạn trước (mã lớp lưu chung cho cả máy). */
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const { launch } = require('./cdp_driver');
const { buildServer } = require('../server');

const width = Number(process.argv[2] || 390), height = Number(process.argv[3] || 844);
let pass = 0, fail = 0;
const ok = (c, n, x) => { c ? pass++ : fail++; console.log((c ? '  ✓ ' : '  ✗ ') + n + (c || x === undefined ? '' : ' — ' + JSON.stringify(x).slice(0, 400))); };

async function until(b, expr, ms = 8000) {
  return b.eval(`for (let i = 0; i < ${Math.ceil(ms / 100)}; i++) { if (${expr}) return true; await new Promise(r => setTimeout(r, 100)); } return false;`);
}

async function main() {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'lop-nguoi-choi-'));
  const env = { TEACHER_PASSWORD: 'mat-khau-lop-nguoi-choi', SESSION_SECRET: 'bi-mat-kiem-thu-lop-theo-nguoi-choi' };
  let pgdb, socket;
  if (process.env.PG) {
    const { PGlite } = require('@electric-sql/pglite'); const { PGLiteSocketServer } = require('@electric-sql/pglite-socket');
    pgdb = await PGlite.create(); socket = new PGLiteSocketServer({ db: pgdb, port: 0, host: '127.0.0.1', maxConnections: 8 }); await socket.start();
    env.DATABASE_URL = 'postgres://postgres@127.0.0.1:' + socket.port + '/postgres';
  }
  /* PGlite trộn lẫn truy vấn khi nhiều kết nối gửi cùng lúc (lỗi “portal does not exist”) — chỉ là giới hạn của bộ mô phỏng.
     Dùng 1 kết nối: các yêu cầu vẫn xen kẽ giữa các bước (kiểm tra → ghi → kiểm tra lại) nên vẫn thử được tranh chấp. */
  const pool = process.env.PG ? new (require('pg').Pool)({ connectionString: env.DATABASE_URL, max: 1 }) : undefined;
  const app = await buildServer({ env, dataDir: dir, pool });
  const addr = await app.listen(0, '127.0.0.1');
  const base = 'http://127.0.0.1:' + addr.port + '/';
  const call = async (method, url, body, token) => {
    const r = await fetch(base.slice(0, -1) + url, { method, headers: { ...(body ? { 'Content-Type': 'application/json' } : {}), ...(token ? { Authorization: 'Bearer ' + token } : {}) }, body: body ? JSON.stringify(body) : undefined });
    return { status: r.status, body: await r.json().catch(() => ({})) };
  };
  const token = (await call('POST', '/api/login', { password: env.TEACHER_PASSWORD })).body.token;
  const classA = (await call('POST', '/api/classes', { name: 'Lớp thử 2A', grade: 2 }, token)).body.code;
  const classB = (await call('POST', '/api/classes', { name: 'Lớp thử 2B', grade: 2 }, token)).body.code;
  const names = async code => ((await call('GET', '/api/students?classCode=' + code, null, token)).body.students || []).map(s => s.name).sort();

  const teacher = await launch(width, height), student = await launch(width, height);
  try {
    /* ---------- Lỗi 2: bạn mới đăng kí trên cùng máy ---------- */
    console.log('\nBạn mới đăng kí trên cùng máy');
    await student.goto(base, 1500);
    const createPlayer = async name => {
      await until(student, `document.querySelector('#wlCreate')`, 1500);
      await student.eval(`if (!document.querySelector('#wlCreate')) switchPlayer(); return 1`); await student.sleep(200);
      await student.eval(`document.querySelector('#wlCreate').click(); return 1`); await student.sleep(300);
      await student.eval(`document.querySelector('#nameInput').value=${JSON.stringify(name)}; document.querySelector('#saveProfile').click(); return 1`); await student.sleep(500);
      await student.eval(`document.querySelector('#howToGo')?.click(); return 1`); await student.sleep(200);
      return student.eval(`return S.id`);
    };
    const joinInSettings = async code => {
      await student.eval(`go('settings'); return 1`); await student.sleep(250);
      await student.eval(`document.querySelector('#classCodeIn').value=${JSON.stringify(code)}; document.querySelector('#classJoin').requestSubmit(); return 1`);
      return until(student, `document.querySelector('.class-code')?.textContent === ${JSON.stringify(code)}`);
    };
    const mai = await createPlayer('Bé Mai');
    ok(await joinInSettings(classA), 'Bé Mai nhập mã lớp 2A trong Cài đặt');
    ok(JSON.stringify(await names(classA)) === JSON.stringify(['Bé Mai']), 'Thầy cô thấy Bé Mai trong lớp 2A', await names(classA));

    await student.eval(`go('settings'); return 1`); await student.sleep(200);
    await student.eval(`document.querySelector('#setSwitch').click(); return 1`); await student.sleep(300);
    const ti = await createPlayer('Bé Tí');
    ok(await student.eval(`return MayChu.classCode() === '' && !S.classCode`), 'Bé Tí vừa đăng kí: chưa thuộc lớp nào', await student.eval(`return { code: MayChu.classCode(), S: S.classCode }`));
    await student.eval(`go('settings'); return 1`); await student.sleep(250);
    ok(await student.eval(`return !document.querySelector('.class-code') && !!document.querySelector('#classCodeIn') && /Bé Tí/.test(document.querySelector('#classJoin').closest('.set-card').textContent)`), 'Cài đặt của Bé Tí hiện ô nhập mã lớp, không hiện lớp của Bé Mai');
    /* Bé Tí học một lượt (ghi tiến độ) + chờ chu kì đồng bộ: không được gửi vào lớp 2A */
    await student.eval(`S.xp += 5; S.history.unshift({ d: dayKey(), at: Date.now(), kind: 'lesson', title: 'Lượt của Bé Tí', correct: 3, total: 4, acc: 75 }); save(); return 1`);
    await student.sleep(1500);
    ok(!(await names(classA)).includes('Bé Tí'), 'Bé Tí học xong không bị gửi vào lớp 2A', await names(classA));
    ok(await student.eval(`return !JSON.parse(localStorage.getItem('vuonchu.syncQueue')||'[]').some(q => q.profile.id === S.id)`), 'Hàng chờ đồng bộ không có Bé Tí');
    ok(await student.eval(`return localStorage.getItem('vuonchu.classCode') === null`), 'Không còn mã lớp chung cho cả máy');

    ok(await joinInSettings(classB), 'Bé Tí tự nhập mã lớp 2B');
    ok(JSON.stringify(await names(classB)) === JSON.stringify(['Bé Tí']) && !(await names(classA)).includes('Bé Tí'), 'Bé Tí vào lớp 2B, không vào lớp 2A', { A: await names(classA), B: await names(classB) });
    await student.eval(`switchProfile(${JSON.stringify(mai)}); return 1`); await student.sleep(250);
    ok(await student.eval(`return MayChu.classCode() === ${JSON.stringify(classA)}`), 'Đổi lại Bé Mai: vẫn đúng lớp 2A');
    await student.eval(`go('settings'); return 1`); await student.sleep(200);
    await student.eval(`document.querySelector('#setSwitch').click(); return 1`); await student.sleep(300);
    await student.eval(`document.querySelector('#wlGuest').click(); return 1`); await student.sleep(400);
    ok(await student.eval(`return GUEST_MODE && MayChu.classCode() === ''`), 'Học thử không dùng lớp của ai');
    await student.goto(base, 1500);
    await student.eval(`document.querySelector('[data-pick="${mai}"]')?.click(); return 1`); await student.sleep(300);

    /* bản cũ: một mã chung cho cả máy → chuyển vào các hồ sơ đang có, hồ sơ tạo sau không tự vào lớp */
    console.log('\nChuyển dữ liệu từ bản cũ');
    await student.eval(`const d = JSON.parse(localStorage.getItem(STORE_KEY)); for (const p of Object.values(d.profiles)) delete p.classCode; localStorage.setItem(STORE_KEY, JSON.stringify(d)); localStorage.setItem('vuonchu.classCode', ${JSON.stringify(classA)}); return 1`);
    await student.goto(base, 1500);
    ok(await student.eval(`return Object.values(db.profiles).every(p => p.classCode === ${JSON.stringify(classA)}) && localStorage.getItem('vuonchu.classCode') === null`), 'Mã lớp cũ của máy được chuyển vào từng hồ sơ đang có rồi bỏ đi');
    await student.eval(`document.querySelector('[data-pick="${ti}"]')?.click(); return 1`); await student.sleep(300);
    const na = await createPlayer('Bé Na');
    ok(await student.eval(`return MayChu.classCode() === ''`), 'Hồ sơ tạo sau khi nâng cấp không tự vào lớp');
    await student.eval(`switchProfile(${JSON.stringify(ti)}); return 1`);
    await student.eval(`go('settings'); return 1`); await student.sleep(250);
    ok(await joinInSettings(classB), 'Bé Tí nối lại lớp 2B');

    /* Xoá tiến độ giữ mã PIN và lớp; xoá hồ sơ khỏi máy thì bỏ luôn hàng chờ */
    console.log('\nGóc thầy cô trên máy học sinh');
    await student.eval(`S.pin = pinHash('1234', S.id); S.xp = 99; save(); return 1`);
    await student.eval(`teacherOK = true; go('teacher'); return 1`); await student.sleep(400);
    await student.eval(`document.querySelector('#resetCurrent').click(); document.querySelector('#yesDo').click(); return 1`); await student.sleep(300);
    ok(await student.eval(`return S.xp === 0 && S.pin === pinHash('1234', S.id) && S.classCode === ${JSON.stringify(classB)}`), '“Xoá tiến độ” không xoá mã PIN và lớp', await student.eval(`return { xp: S.xp, pin: !!S.pin, code: S.classCode }`));
    /* Bé Na có bài đang chờ gửi (mất mạng) vào lớp 2B, rồi hồ sơ bị xoá khỏi máy; hồ sơ kế tiếp (Bé Mai) có mã PIN */
    await student.eval(`switchProfile(${JSON.stringify(na)}); db.profiles[${JSON.stringify(mai)}].pin = pinHash('5678', ${JSON.stringify(mai)});
      S.classCode = ${JSON.stringify(classB)}; localStorage.setItem(STORE_KEY, JSON.stringify(db));
      const q = JSON.parse(localStorage.getItem('vuonchu.syncQueue')||'[]'); q.push({ classCode: ${JSON.stringify(classB)}, profile: { id: S.id, name: S.name, grade: 2, history: [] } }); localStorage.setItem('vuonchu.syncQueue', JSON.stringify(q)); return 1`);
    await student.eval(`teacherOK = true; go('teacher'); return 1`); await student.sleep(300);
    await student.eval(`document.querySelector('#deleteCurrent').click(); document.querySelector('#yesDo').click(); return 1`); await student.sleep(300);
    ok(await student.eval(`return !!document.querySelector('#welcome')`), 'Xoá hồ sơ: hồ sơ kế tiếp có mã PIN thì phải chọn và nhập mã, không tự mở');
    await student.eval(`window.dispatchEvent(new Event('online')); return 1`); await student.sleep(800);
    ok(!(await names(classB)).includes('Bé Na'), 'Hồ sơ đã xoá khỏi máy không bị gửi lại lên lớp', await names(classB));
    await student.goto(base, 1500);
    ok(await student.eval(`return !db.profiles[${JSON.stringify(na)}] && !document.querySelector('[data-pick="${na}"]')`), 'Tải lại trang: hồ sơ đã xoá không quay lại');
    await student.eval(`delete db.profiles[${JSON.stringify(mai)}].pin; switchProfile(${JSON.stringify(mai)}); hideWelcome(); return 1`);

    /* ---------- Lỗi 1: xoá học sinh trên trang giáo viên ---------- */
    console.log('\nThầy cô xoá học sinh khỏi lớp');
    await teacher.goto(base + 'giao-vien/#hoc-sinh', 1500);
    await teacher.eval(`document.querySelector('#loginPass').value=${JSON.stringify(env.TEACHER_PASSWORD)}; document.querySelector('#loginForm').requestSubmit(); return 1`);
    const row = `document.querySelector('[data-open="${classA}|${mai}"]')`;
    ok(await until(teacher, row), 'Trang Học sinh có Bé Mai');
    await teacher.eval(`${row}.click(); return 1`);
    ok(await until(teacher, `document.querySelector('#delStudent')`), 'Mở chi tiết Bé Mai');
    await teacher.eval(`document.querySelector('#delStudent').click(); return 1`);
    await until(teacher, `document.querySelector('#cfOk')`);
    ok(await teacher.eval(`return /thôi gửi bài/.test(document.querySelector('#cfOk').closest('dialog').textContent)`), 'Hộp xác nhận nói rõ máy của em sẽ thôi gửi bài');
    await teacher.eval(`document.querySelector('#cfOk').click(); return 1`);
    ok(await until(teacher, `!${row}`), 'Bấm Xoá: Bé Mai biến khỏi danh sách');

    /* máy của Bé Mai vẫn mở và tự đồng bộ (như trước khi sửa: mỗi phút + khi mở Hồ sơ) */
    await student.eval(`S.history.unshift({ d: dayKey(), at: Date.now(), kind: 'lesson', title: 'Học tiếp sau khi bị xoá', correct: 4, total: 4, acc: 100 }); save(); return 1`);
    await student.eval(`go('profile'); return 1`);
    ok(await until(student, `MayChu.classCode() === ''`, 6000), 'Máy của Bé Mai nhận biết đã bị xoá khỏi lớp và bỏ kết nối', await student.eval(`return MayChu.classCode()`));
    await student.sleep(800);
    await teacher.goto(base + 'giao-vien/#hoc-sinh', 1500);
    await until(teacher, `document.querySelector('#sfList')`);
    await teacher.sleep(600);
    ok(await teacher.eval(`return !${row} && !document.querySelector('#sfList').textContent.includes('Bé Mai')`), 'Tải lại trang giáo viên: Bé Mai không quay lại');
    ok(!(await names(classA)).includes('Bé Mai'), 'Máy chủ không còn Bé Mai', await names(classA));
    const stale = await call('POST', '/api/sync', { classCode: classA, profile: { id: mai, name: 'Bé Mai', grade: 2, history: [] } });
    ok(stale.status === 410 && stale.body.removed === true, 'Đồng bộ tự động của học sinh đã xoá bị từ chối (410)', stale);
    ok(JSON.stringify(await names(classB)) === JSON.stringify(['Bé Tí']), 'Xoá Bé Mai không ảnh hưởng lớp 2B', await names(classB));

    /* em tự nhập lại mã lớp → vào lại lớp */
    await student.eval(`go('settings'); return 1`); await student.sleep(250);
    ok(await student.eval(`return !document.querySelector('.class-code')`), 'Cài đặt của Bé Mai hiện chưa kết nối');
    ok(await joinInSettings(classA), 'Bé Mai tự nhập lại mã lớp');
    ok((await names(classA)).includes('Bé Mai'), 'Em tự nhập mã thì vào lại lớp', await names(classA));

    /* xoá lớp thì bỏ luôn danh sách học sinh đã xoá; lớp mới không bị ảnh hưởng */
    await call('DELETE', '/api/students/' + classB + '/' + ti, null, token);
    ok((await call('POST', '/api/sync', { classCode: classB, profile: { id: ti, name: 'Bé Tí', grade: 2 } })).status === 410, 'Bé Tí bị xoá khỏi 2B: đồng bộ bị từ chối');
    ok((await call('DELETE', '/api/classes/' + classB, null, token)).status === 200, 'Xoá lớp 2B');
    const classC = (await call('POST', '/api/classes', { name: 'Lớp thử 2C', grade: 2 }, token)).body.code;
    ok((await call('POST', '/api/sync', { classCode: classC, profile: { id: ti, name: 'Bé Tí', grade: 2 } })).status === 200, 'Bé Tí vẫn vào được lớp khác');

    /* thầy cô bấm Xoá đúng lúc máy của em đang gửi liên tục: em không được tạo lại */
    const racer = { id: 'dua-xoa-1', name: 'Bé Đua', grade: 2 };
    ok((await call('POST', '/api/sync', { classCode: classC, profile: racer })).status === 200, 'Bé Đua vào lớp 2C');
    const burst = Array.from({ length: 15 }, () => call('POST', '/api/sync', { classCode: classC, profile: racer }));
    const removal = call('DELETE', '/api/students/' + classC + '/' + racer.id, null, token);
    const raced = await Promise.all([removal, ...burst]);
    ok(raced[0].status === 200 && !(await names(classC)).includes('Bé Đua'), 'Xoá chen giữa 15 lần đồng bộ: Bé Đua không bị tạo lại', { del: raced[0].status, sync: raced.slice(1).map(r => r.status), names: await names(classC) });
    ok((await call('POST', '/api/sync', { classCode: classC, profile: racer })).status === 410, 'Sau đó đồng bộ tự động của Bé Đua bị từ chối');

    /* thầy cô xoá cả lớp 2A: máy của Bé Mai (đang nối 2A) được báo và bỏ kết nối, không báo “đã kết nối” mãi */
    ok((await call('DELETE', '/api/classes/' + classA, null, token)).status === 200, 'Xoá lớp 2A');
    const gone = await call('POST', '/api/sync', { classCode: classA, profile: { id: mai, name: 'Bé Mai', grade: 2 } });
    ok(gone.status === 410 && gone.body.classDeleted === true, 'Đồng bộ vào lớp đã xoá được báo rõ (410)', gone);
    ok((await call('POST', '/api/sync', { classCode: classA, join: true, profile: { id: mai, name: 'Bé Mai', grade: 2 } })).status === 404, 'Tự nhập mã lớp đã xoá: báo mã chưa đúng, không tạo lại lớp');
    await student.eval(`go('home'); return 1`); await student.sleep(200);
    await student.eval(`go('profile'); return 1`);
    ok(await until(student, `MayChu.classCode() === ''`, 6000), 'Máy của Bé Mai bỏ kết nối lớp đã xoá');
    await student.eval(`go('settings'); return 1`); await student.sleep(250);
    ok(await student.eval(`return !document.querySelector('.class-code') && !!document.querySelector('#classCodeIn')`), 'Cài đặt mời em nhập mã lớp mới');
    /* ---------- Cùng kiểu lỗi ở trang giáo viên: hai thầy cô dùng chung một máy ---------- */
    console.log('\nHai thầy cô dùng chung máy (Gọi tên)');
    for (const [username, name] of [['co.lan', 'Cô Lan'], ['thay.minh', 'Thầy Minh']]) {
      ok((await call('POST', '/api/admin/teachers', { username, name, password: 'mat-khau-' + username + '-2026' }, token)).status === 201, 'Tạo tài khoản ' + name);
    }
    const signIn = async username => {
      await teacher.eval(`document.querySelector('#logout')?.click(); return 1`); await teacher.sleep(300);
      await until(teacher, `document.querySelector('#loginPass') && !document.querySelector('#login').hidden`);
      await teacher.eval(`document.querySelector('#loginUser').value=${JSON.stringify(username)}; document.querySelector('#loginPass').value=${JSON.stringify('mat-khau-' + username + '-2026')}; document.querySelector('#loginForm').requestSubmit(); return 1`);
      await until(teacher, `document.querySelector('#login').hidden`);
      await teacher.eval(`location.hash = '#goi-ten'; return 1`);
      return until(teacher, `document.querySelector('#girlsNames')`);
    };
    ok(await signIn('co.lan'), 'Cô Lan mở Gọi tên');
    await teacher.eval(`const box = document.querySelector('#girlsNames'); box.value = 'Nguyễn Ngọc An\\nTrần Hà Chi'; box.dispatchEvent(new Event('input')); return 1`);
    ok(await signIn('thay.minh'), 'Thầy Minh đăng nhập trên cùng máy, mở Gọi tên');
    ok(await teacher.eval(`return document.querySelector('#girlsNames').value === '' && !/Ngọc An/.test(document.querySelector('#allNamesPreview').textContent)`), 'Thầy Minh không thấy danh sách học sinh của Cô Lan', await teacher.eval(`return document.querySelector('#girlsNames').value`));
    await teacher.eval(`const box = document.querySelector('#boysNames'); box.value = 'Lê Minh Khang'; box.dispatchEvent(new Event('input')); return 1`);
    ok(await signIn('co.lan'), 'Cô Lan đăng nhập lại');
    ok(await teacher.eval(`return document.querySelector('#girlsNames').value === 'Nguyễn Ngọc An\\nTrần Hà Chi' && document.querySelector('#boysNames').value === ''`), 'Cô Lan vẫn có đúng danh sách của mình', await teacher.eval(`return [document.querySelector('#girlsNames').value, document.querySelector('#boysNames').value]`));
    await teacher.eval(`document.querySelector('#clearLists').click(); return 1`); await teacher.sleep(200);
    await teacher.goto(base + 'giao-vien/#goi-ten', 1500);
    await until(teacher, `document.querySelector('#girlsNames')`);
    ok(await teacher.eval(`return document.querySelector('#girlsNames').value === '' && document.querySelector('#boysNames').value === ''`), '“Xóa danh sách” rồi tải lại trang: danh sách vẫn trống');

    /* bấm sang trang khác khi trang trước còn đang tải (mạng chậm): trang cũ không được vẽ đè lên trang mới */
    console.log('\nĐổi trang khi trang trước còn đang tải');
    await teacher.eval(`window.__realFetch = window.fetch; window.fetch = async (...a) => { if (String(a[0]).includes('/api/')) await new Promise(r => setTimeout(r, 1500)); return window.__realFetch(...a); }; location.hash = '#lop'; return 1`);
    await teacher.sleep(200);
    await teacher.eval(`location.hash = '#huong-dan'; return 1`);
    await teacher.sleep(3200);
    const shown = await teacher.eval(`return { title: document.querySelector('#pageTitle').textContent, help: /Hai anh em dùng chung một máy/.test(document.querySelector('#view').textContent), classes: !!document.querySelector('#view .class-card, #view #newClass'), views: document.querySelectorAll('#view').length }`);
    await teacher.eval(`window.fetch = window.__realFetch; return 1`);
    ok(shown.help && !shown.classes && shown.views === 1, 'Trang Trợ giúp không bị trang Lớp học (tải chậm) vẽ đè', shown);
    await teacher.eval(`location.hash = '#hoc-sinh'; return 1`);
    ok(await until(teacher, `document.querySelector('#sfList')`), 'Sau đó mở trang Học sinh bình thường');

    ok(student.errors.length === 0 && teacher.errors.length === 0, 'Không lỗi JS', student.errors.concat(teacher.errors));
  } finally {
    await student.close(); await teacher.close(); await app.close();
    if (socket) await socket.stop(); if (pgdb) await pgdb.close();
    fs.rmSync(dir, { recursive: true, force: true });
  }
  console.log('\n' + pass + ' đạt, ' + fail + ' lỗi (' + width + 'px, ' + (process.env.PG ? 'PostgreSQL' : 'tệp') + ')');
  process.exit(fail ? 1 : 0);
}
main().catch(error => { console.error(error); process.exit(1); });
