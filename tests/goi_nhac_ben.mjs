// Nhạc gọi tên: đo âm thanh THỰC SỰ phát ra (tách đường nhạc / đường hiệu ứng) và thử các tình huống xấu.
// Chạy: node tests/goi_nhac_ben.mjs [rộng] [cao]
import { createRequire } from 'node:module';
const require = createRequire(import.meta.url);
const { launch } = require('./cdp_driver.js');

const W = Number(process.argv[2] || 1366), H = Number(process.argv[3] || 860);
let pass = 0, fail = 0;
const ok = (c, n, x) => { c ? pass++ : fail++; console.log((c ? '  ✓ ' : '  ✗ ') + n + (c || x === undefined ? '' : ' — ' + JSON.stringify(x).slice(0, 600))); };

/* Chèn trước khi trang chạy: mọi đường nối ra loa đi qua hai bộ đo; đếm số đoạn nhạc đang sống. */
const SPY = `
  window.__events = []; window.__nhacLog = { push(e) { e.perf = performance.now(); window.__events.push(e); } };
  window.__live = new Set(); window.__meter = []; window.__ctxs = [];
  const realConnect = AudioNode.prototype.connect;
  const buses = new WeakMap();
  const busFor = ctx => {
    if (!buses.has(ctx)) {
      const make = () => { const gain = ctx.createGain(); const an = ctx.createAnalyser(); an.fftSize = 2048; realConnect.call(gain, an); realConnect.call(an, ctx.destination); return { gain, an, data: new Float32Array(2048) }; };
      const pair = { music: make(), fx: make() }; buses.set(ctx, pair); window.__ctxs.push(ctx);
      const timer = setInterval(() => {
        if (ctx.state === 'closed') return clearInterval(timer);
        const row = { t: performance.now() }; const sum = new Float32Array(2048);
        for (const key of ['music', 'fx']) { const b = pair[key]; b.an.getFloatTimeDomainData(b.data); let e = 0, p = 0; for (let i = 0; i < 2048; i++) { const v = b.data[i]; e += v * v; p = Math.max(p, Math.abs(v)); sum[i] += v; } row[key] = Math.sqrt(e / 2048); row[key + 'Peak'] = p; }
        row.sumPeak = sum.reduce((m, v) => Math.max(m, Math.abs(v)), 0);
        window.__meter.push(row);
      }, 40);
    }
    return buses.get(ctx);
  };
  AudioNode.prototype.connect = function (target, ...rest) {
    if (this instanceof AudioBufferSourceNode && this.loop) target.__music = true;
    if (target instanceof AudioDestinationNode) { realConnect.call(this, busFor(target.context)[this.__music ? 'music' : 'fx'].gain); return target; }
    return realConnect.call(this, target, ...rest);
  };
  const realStart = AudioBufferSourceNode.prototype.start;
  AudioBufferSourceNode.prototype.start = function (...args) { if (this.loop) { window.__live.add(this); this.addEventListener('ended', () => window.__live.delete(this)); } return realStart.apply(this, args); };
  const realFetch = window.fetch.bind(window);
  window.fetch = async (input, init) => {
    const url = typeof input === 'string' ? input : input.url; let body = null;
    if (url.includes('/assets/nhac/')) {
      if (sessionStorage.getItem('nhacLoi')) return new Response('', { status: 404 });
      const slow = Number(sessionStorage.getItem('nhacCham') || 0); if (slow) await new Promise(r => setTimeout(r, slow));
    }
    if (url.includes('/api/status')) body = { storage: 'file' };
    else if (url.includes('/api/login')) body = { token: 't' };
    else if (url.includes('/api/me')) body = { user: { role: 'teacher', username: 'gv', name: 'Cô Lan' } };
    else if (url.includes('/api/classes')) body = { classes: [] };
    else if (url.includes('/api/students')) body = { students: [] };
    else if (url.includes('/api/docs')) body = { documents: [] };
    else if (url.includes('/api/questions')) body = { questions: [] };
    if (body) return new Response(JSON.stringify(body), { status: 200, headers: { 'Content-Type': 'application/json' } });
    return realFetch(input, init);
  };`;

const browser = await launch(W, H);
const until = (expr, ms = 8000) => browser.eval(`for(let i=0;i<${Math.ceil(ms / 100)};i++){if(${expr})return true;await new Promise(r=>setTimeout(r,100))}return false`);
const run = js => browser.eval(js + ';return 1');
const click = sel => run(`document.querySelector(${JSON.stringify(sel)}).click()`);

async function openApp(flags = {}) {
  await browser.goto('giao-vien/index.html', 600);
  await run(`sessionStorage.clear(); localStorage.clear(); ${Object.entries(flags).map(([k, v]) => `sessionStorage.setItem('${k}','${v}')`).join(';')}`);
  await browser.goto('giao-vien/index.html?l=' + Math.random(), 900);
  await run(`document.querySelector('#loginPass').value='x';document.querySelector('#loginForm').requestSubmit()`);
  await until(`!document.querySelector('#app').hidden`);
  await run(`location.hash='goi-ten'`);
  await until(`document.querySelectorAll('.caller-game-card').length>=6`);
  const names = ['Lê Ngọc An', 'Trần Thảo Chi', 'Vũ Khánh Hà', 'Phạm Gia Linh', 'Hoàng Bảo My', 'Nguyễn Thảo Vy', 'Lê Minh Yến', 'Trần Ngọc Trang'];
  const boys = ['Nguyễn Minh Bình', 'Trần Gia Dũng', 'Lê Bảo Khang', 'Phạm Khánh Nam', 'Hoàng Minh Phúc', 'Vũ Gia Quân', 'Nguyễn Bảo Sơn', 'Trần Minh Long'];
  await run(`for (const [id, v] of [['#girlsNames', ${JSON.stringify(names.join('\n'))}], ['#boysNames', ${JSON.stringify(boys.join('\n'))}]]) { const el = document.querySelector(id); el.value = v; el.dispatchEvent(new Event('input')); }`);
}
async function openGame(key, { count = 1, pace = 60, sound = true } = {}) {
  await click(`[data-open-game="${key}"]`); await browser.sleep(350);
  await run(`const s=document.querySelector('#soundToggle'); if(s.checked!==${sound}) s.click();
    const c=document.querySelector('#liveCount'); c.value='${count}'; c.dispatchEvent(new Event('change'));
    const p=document.querySelector('#liveSpeed'); p.value='${pace}'; p.dispatchEvent(new Event('change'));
    document.querySelector('#roundProgress').click()`);
  await browser.sleep(900);
}
async function start() { await run(`window.__events.length=0; window.__meter.length=0`); await click('#startStory'); }
const liveCount = () => browser.eval(`return [...window.__live].filter(s => s.context.state !== 'closed').length`);
const events = () => browser.eval(`return window.__events`);
const quantile = (list, q) => { const s = list.slice().sort((a, b) => a - b); return s.length ? s[Math.min(s.length - 1, Math.floor(q * s.length))] : 0; };
const db = v => v > 0 ? Math.round(200 * Math.log10(v)) / 10 : -120;

try {
  await browser.send('Page.addScriptToEvaluateOnNewDocument', { source: SPY });

  console.log('\n— Âm lượng thực phát ra (dBFS) —');
  await openApp();
  for (const key of ['penalty', 'postal', 'ufo']) {
    await openGame(key);
    await start();
    await until(`!document.querySelector('#resultOverlay').hidden`, 120000);
    await browser.sleep(5500);
    const { meter, ev } = await browser.eval(`return { meter: window.__meter, ev: window.__events }`);
    const accent = ev.find(e => e.kind !== 'bed' && e.kind !== 'stop');
    const accentAt = accent ? accent.perf + ((accent.at - accent.now) + .0) * 1000 : Infinity;
    const stopAt = ev.findLast(e => e.kind === 'stop')?.perf ?? Infinity;
    const audible = (rows, k) => rows.map(r => r[k]).filter(v => v > .0015);
    const bed = audible(meter.filter(r => r.t < accentAt), 'music');
    const hot = audible(meter.filter(r => r.t > accentAt + 600 && r.t < stopAt), 'music');
    const fx = audible(meter, 'fx');
    const m = { bed: db(quantile(bed, .5)), accent: db(quantile(hot, .5)), fxTypical: db(quantile(fx, .6)), fxStrong: db(quantile(fx, .9)), sumPeak: Math.max(...meter.map(r => r.sumPeak)) };
    console.log('  ' + key + ': nhạc nền ' + m.bed + ' · đoạn cao trào ' + m.accent + ' · hiệu ứng thường ' + m.fxTypical + ' / mạnh ' + m.fxStrong + ' · đỉnh tổng ' + m.sumPeak.toFixed(2));
    ok(bed.length > 20 && hot.length > 5, key + ': nghe thấy cả nhạc nền lẫn đoạn cao trào');
    ok(m.fxStrong >= m.bed - 2, key + ': hiệu ứng mạnh không bị nhạc nền che (chênh ' + (m.fxStrong - m.bed).toFixed(1) + ' dB)', m);
    ok(m.accent >= m.bed + 3, key + ': cao trào to hơn nhạc nền rõ rệt (+' + (m.accent - m.bed).toFixed(1) + ' dB)', m);
    ok(m.sumPeak < .99, key + ': không vỡ tiếng (đỉnh ' + m.sumPeak.toFixed(2) + ')');
    const tail = meter.filter(r => r.t > stopAt + 5000).map(r => r.music);
    ok(Math.max(0, ...tail) < .002 && await liveCount() === 0, key + ': sau khi lắng thì im hẳn, không còn đoạn nhạc nào chạy ngầm');
    await click('#resultHome'); await browser.sleep(400);
    await run(`if (!document.querySelector('#backHome').closest('[hidden]')) document.querySelector('#backHome').click()`); await browser.sleep(400);
  }

  console.log('\n— Chơi lại ngay, đổi trò, rời trang —');
  await openGame('ufo');
  await start(); await browser.sleep(1200);
  ok(await liveCount() === 1, 'Đang diễn: đúng một bài nhạc', await liveCount());
  await click('#skipStory'); await browser.sleep(120);
  await click('#playAgain'); await browser.sleep(1500);
  ok(await liveCount() === 1, 'Bấm “Gọi tiếp” ngay khi nhạc cũ chưa tắt: không chồng hai bài', await liveCount());
  await click('#skipStory'); await browser.sleep(900);
  ok(await liveCount() === 0, 'Bấm “Hiện kết quả”: im sau dưới 1 giây', await liveCount());
  await click('#resultHome'); await browser.sleep(500);
  await openGame('postal'); await start();
  await until(`!document.querySelector('#resultOverlay').hidden`, 90000); await browser.sleep(800);
  ok(await liveCount() >= 1, 'Thẻ kết quả vừa hiện: nhạc còn đang lắng');
  await click('#resultHome'); await browser.sleep(300);
  await click('#backHome'); await browser.sleep(900);
  ok(await liveCount() === 0, 'Về màn chọn trò: đuôi nhạc bị cắt, không kêu tiếp', await liveCount());
  await openGame('ufo'); await start(); await browser.sleep(1500);
  await run(`location.hash=''`); await browser.sleep(1200);
  ok(await liveCount() === 0, 'Rời trang Gọi tên giữa chừng: nhạc tắt', await liveCount());
  ok(await browser.eval(`return window.__ctxs.every(c => c.state === 'closed')`), 'Rời trang: bộ âm thanh đã đóng hẳn', await browser.eval(`return window.__ctxs.map(c => c.state)`));
  await run(`location.hash='goi-ten'`);
  await until(`document.querySelectorAll('.caller-game-card').length>=6`);
  await openGame('ufo'); await start(); await browser.sleep(1500);
  ok(await liveCount() === 1, 'Quay lại trang vẫn phát nhạc bình thường', await liveCount());
  await click('#skipStory'); await browser.sleep(700);

  console.log('\n— Ba trò còn lại không đổi —');
  await openApp();
  await openGame('ferry'); await start(); await browser.sleep(2500);
  ok(!(await events()).length && await liveCount() === 0, 'Trò chưa có bài riêng: không tải/phát MP3');
  ok(await browser.eval(`return window.__meter.some(r => r.fx > .002)`), 'Trò chưa có bài riêng: vẫn có âm thanh cũ');
  await click('#skipStory'); await browser.sleep(500);

  console.log('\n— Mạng chậm —');
  await openApp({ nhacCham: 3500 });
  await openGame('penalty', { sound: true }); await start();
  await until(`!document.querySelector('#resultOverlay').hidden`, 90000);
  let ev = await events();
  const goal = ev.find(e => e.kind === 'goal');
  ok(ev.some(e => e.kind === 'bed') && goal, 'Nhạc tải chậm 3,5 giây vẫn vào và vẫn có cú nhấn', ev);
  ok(Boolean(goal) && goal.at - goal.now >= -.02, 'Cú nhấn không bị phát lùi giờ', goal);

  console.log('\n— Không tải được nhạc —');
  await openApp({ nhacLoi: 1 });
  const before = browser.errors.length;
  await openGame('ufo'); await start(); await browser.sleep(2500);
  ok(await liveCount() === 0 && await browser.eval(`return window.__meter.some(r => r.fx > .002)`), 'Lỗi tải tệp: quay về giai điệu cũ, vẫn có tiếng');
  const done = await until(`!document.querySelector('#resultOverlay').hidden`, 90000);
  ok(done && browser.errors.length === before, 'Lỗi tải tệp: trò vẫn diễn hết, không lỗi JS', browser.errors);
  await run(`window.__meter.length=0`); await browser.sleep(2500);
  ok(await browser.eval(`return window.__meter.slice(-20).every(r => r.fx < .002)`), 'Hết truyện thì giai điệu dự phòng cũng dừng');
  ok(!browser.errors.length, 'Không lỗi JS trong toàn bộ lượt thử', browser.errors);
} finally { await browser.close(); }
console.log('\n' + pass + ' đạt, ' + fail + ' lỗi (' + W + 'x' + H + ')');
process.exit(fail ? 1 : 0);
