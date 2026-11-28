// Nhạc nền của UFO / Sút phạt đền / Đại úy Vịt: đo độ lệch giữa cú nhấn trong bài và khoảnh khắc trên màn hình.
// Chạy: node tests/goi_nhac.mjs            (cả ba trò, nhịp Nhanh và Chậm, mỗi lượt 2 bạn; đổi bằng PACES=90 COUNT=3)
import { createRequire } from 'node:module';
const require = createRequire(import.meta.url);
const { launch } = require('./cdp_driver.js');
const { buildServer } = require('../server.js');
import fs from 'node:fs'; import os from 'node:os'; import path from 'node:path';

const GAMES = {
  penalty: { moment: `(n) => n.nodeType === 1 && n.textContent.trim() === 'VÀOOOO!'`, cue: 'goal', at: [3.55] },
  postal: { moment: `(n) => n.textContent.trim() === 'Có giấy triệu tập!'`, cue: 'paper', at: [61.18, 72.44] },
  ufo: { moment: null, cue: 'abduct', at: [18.96, 36.98, 11.36] }
};
const PACES = (process.env.PACES || '60,120').split(',');
const COUNT = Number(process.env.COUNT || 2), LIMIT = 0.25; // lệch cho phép (giây)
let pass = 0, fail = 0;
const ok = (c, n, x) => { c ? pass++ : fail++; console.log((c ? '  ✓ ' : '  ✗ ') + n + (c || x === undefined ? '' : ' — ' + JSON.stringify(x).slice(0, 600))); };

/* Máy chủ thật phải trả đúng kiểu tệp, và không phát video gốc nào trong assets */
const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'nhac-'));
const app = await buildServer({ env: {}, dataDir: dir });
const addr = await app.listen(0, '127.0.0.1');
for (const name of ['sut-phat-den.mp3', 'ufo.mp3', 'vit.mp3']) {
  const r = await fetch('http://127.0.0.1:' + addr.port + '/assets/nhac/' + name);
  ok(r.status === 200 && r.headers.get('content-type') === 'audio/mpeg' && (await r.arrayBuffer()).byteLength > 100000, 'Máy chủ phát ' + name + ' (audio/mpeg)', [r.status, r.headers.get('content-type')]);
}
await app.close(); fs.rmSync(dir, { recursive: true, force: true });

const browser = await launch(1366, 860);
const until = (expr, ms = 8000) => browser.eval(`for(let i=0;i<${Math.ceil(ms / 100)};i++){if(${expr})return true;await new Promise(r=>setTimeout(r,100))}return false`);
try {
  await browser.send('Page.addScriptToEvaluateOnNewDocument', { source: `
    window.__events = []; window.__nhacLog = { push(e) { e.perf = performance.now(); window.__events.push(e); } };
    const realFetch = window.fetch.bind(window);
    window.fetch = async (input, init) => {
      const url = typeof input === 'string' ? input : input.url; let body = null;
      if (url.includes('/api/status')) body = { storage: 'file' };
      else if (url.includes('/api/login')) body = { token: 't' };
      else if (url.includes('/api/me')) body = { user: { role: 'teacher', username: 'gv', name: 'Cô Lan' } };
      else if (url.includes('/api/classes')) body = { classes: [] };
      else if (url.includes('/api/students')) body = { students: [] };
      else if (url.includes('/api/docs')) body = { documents: [] };
      else if (url.includes('/api/questions')) body = { questions: [] };
      if (body) return new Response(JSON.stringify(body), { status: 200, headers: { 'Content-Type': 'application/json' } });
      return realFetch(input, init);
    };` });
  await browser.goto('giao-vien/index.html', 1200);
  await browser.eval(`localStorage.clear();return 1`);
  await browser.eval(`document.querySelector('#loginPass').value='x';document.querySelector('#loginForm').requestSubmit();return 1`);
  await until(`!document.querySelector('#app').hidden`);
  await browser.eval(`location.hash='goi-ten';return 1`);
  await until(`document.querySelectorAll('.caller-game-card').length>=6`);
  const girls = ['Lê Ngọc An', 'Trần Thảo Chi', 'Vũ Khánh Hà', 'Phạm Gia Linh', 'Hoàng Bảo My', 'Nguyễn Thảo Vy', 'Lê Minh Yến', 'Trần Ngọc Trang'];
  const boys = ['Nguyễn Minh Bình', 'Trần Gia Dũng', 'Lê Bảo Khang', 'Phạm Khánh Nam', 'Hoàng Minh Phúc', 'Vũ Gia Quân', 'Nguyễn Bảo Sơn', 'Trần Minh Long'];
  await browser.eval(`for (const [id, v] of [['#girlsNames', ${JSON.stringify(girls.join('\n'))}], ['#boysNames', ${JSON.stringify(boys.join('\n'))}]]) { const el = document.querySelector(id); el.value = v; el.dispatchEvent(new Event('input')); } return 1`);

  for (const [key, game] of Object.entries(GAMES)) {
    for (const pace of PACES) {
      console.log('\n' + key + ' · nhịp ' + pace);
      await browser.eval(`document.querySelector('[data-open-game="${key}"]').click();return 1`);
      await browser.sleep(500);
      await browser.eval(`const s=document.querySelector('#soundToggle'); if(!s.checked){s.click()}
        const c=document.querySelector('#liveCount'); c.value='${COUNT}'; c.dispatchEvent(new Event('change'));
        const p=document.querySelector('#liveSpeed'); p.value='${pace}'; p.dispatchEvent(new Event('change'));
        const refresh=document.querySelector('#roundProgress'); refresh.click(); return 1`);
      await browser.sleep(900);
      await browser.eval(`window.__events.length = 0; window.__moments = [];
        const cinema = document.querySelector('#callerCinema');
        const hit = ${game.moment || 'null'};
        window.__watch?.disconnect();
        window.__watch = new MutationObserver(list => {
          const now = performance.now();
          const mark = () => { if (!window.__moments.length || now - window.__moments.at(-1) > 1500) window.__moments.push(now); };
          for (const m of list) {
            if (!hit) { if (m.type === 'attributes' && m.attributeName === 'data-ufo-phase' && cinema.dataset.ufoPhase === 'abduct') mark(); continue; }
            const nodes = m.type === 'characterData' ? [m.target] : [...m.addedNodes];
            if (nodes.some(n => hit(n) || (n.nodeType === 1 && [...n.querySelectorAll('*')].some(hit)))) mark();
          }
        });
        window.__watch.observe(cinema, { subtree: true, childList: true, characterData: true, attributes: true });
        document.querySelector('#startStory').click(); return 1`);
      const done = await until(`!document.querySelector('#resultOverlay').hidden`, 150000);
      await browser.sleep(300);
      const { events, moments } = await browser.eval(`return { events: window.__events, moments: window.__moments }`);
      ok(done, 'Diễn xong tới thẻ kết quả');
      ok(events[0]?.kind === 'bed' && events[0].game === key, 'Nhạc nền riêng bật khi bắt đầu', events[0]);
      const cues = events.filter(e => e.kind === game.cue);
      ok(cues.length === COUNT && moments.length === COUNT, 'Mỗi bạn được gọi có một cú nhấn', { cues: cues.length, moments: moments.length });
      cues.forEach((e, i) => {
        const accent = game.at[i % game.at.length];
        const audible = e.perf + ((e.at - e.now) + (accent - e.offset)) * 1000;
        const off = (audible - moments[i]) / 1000;
        ok(Math.abs(off) <= LIMIT, 'Bạn thứ ' + (i + 1) + ': cú nhấn lệch ' + (off >= 0 ? '+' : '') + off.toFixed(3) + ' giây (dẫn vào từ ' + e.offset.toFixed(2) + 's)', e);
      });
      ok(events.at(-1)?.kind === 'stop' && events.at(-1).seconds > 3, 'Hết truyện thì nhạc lắng dần', events.at(-1));
      await browser.eval(`document.querySelector('#resultHome').click(); return 1`);
      await browser.sleep(400);
      if (await browser.eval(`return !document.querySelector('#backHome').closest('[hidden]')`)) await browser.eval(`document.querySelector('#backHome').click(); return 1`);
      await browser.sleep(400);
    }
  }

  /* “Hiện kết quả” cắt ngang: nhạc phải tắt nhanh; tắt Âm thanh giữa chừng cũng vậy */
  console.log('\ncắt ngang');
  await browser.eval(`document.querySelector('[data-open-game="ufo"]').click(); return 1`); await browser.sleep(500);
  await browser.eval(`document.querySelector('#roundProgress').click(); window.__events.length=0; document.querySelector('#startStory').click(); return 1`); await browser.sleep(1500);
  await browser.eval(`document.querySelector('#skipStory').click(); return 1`); await browser.sleep(600);
  let events = await browser.eval(`return window.__events`);
  ok(events.some(e => e.kind === 'stop' && e.seconds <= .5), '“Hiện kết quả” tắt nhạc ngay', events);
  await browser.eval(`document.querySelector('#resultHome').click(); return 1`); await browser.sleep(500);
  await browser.eval(`document.querySelector('[data-open-game="ufo"]').click(); return 1`); await browser.sleep(500);
  await browser.eval(`document.querySelector('#soundToggle').click(); window.__events.length=0; document.querySelector('#roundProgress').click(); return 1`); await browser.sleep(500);
  await browser.eval(`document.querySelector('#startStory').click(); return 1`); await browser.sleep(1500);
  ok(await browser.eval(`return !document.querySelector('#skipStory').hidden`), 'Lượt gọi đang diễn (âm thanh tắt)');
  events = await browser.eval(`return window.__events`);
  ok(!events.some(e => e.kind !== 'stop'), 'Tắt “Âm thanh” thì không phát nhạc', events);
  await browser.eval(`document.querySelector('#soundToggle').click(); return 1`); await browser.sleep(800);
  events = await browser.eval(`return window.__events`);
  ok(events.some(e => e.kind === 'bed'), 'Bật lại giữa chừng thì nhạc vào', events);
  await browser.eval(`document.querySelector('#soundToggle').click(); return 1`); await browser.sleep(500);
  events = await browser.eval(`return window.__events`);
  ok(events.at(-1)?.kind === 'stop', 'Tắt giữa chừng thì nhạc dừng', events);
  ok(!browser.errors.length, 'Không lỗi JS', browser.errors);
  ok(!browser.consoleMsgs.some(m => /nhạc/i.test(m)), 'Không lỗi tải nhạc', browser.consoleMsgs);
} finally { await browser.close(); }
console.log('\n' + pass + ' đạt, ' + fail + ' lỗi');
process.exit(fail ? 1 : 0);
