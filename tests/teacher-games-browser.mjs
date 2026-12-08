// Trang Gọi tên của giáo viên: sáu thẻ trò, danh sách dùng chung, vòng gọi không trùng, bố cục điện thoại, khôi phục lượt đang dở.
// Hoạt cảnh từng trò được kiểm kĩ hơn ở tests/journeys_e2e.mjs; ở đây các lượt được cắt bằng nút “Hiện kết quả” cho nhanh.
import assert from 'node:assert/strict';
import { createRequire } from 'node:module';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const require = createRequire(import.meta.url);
const { launch } = require('./cdp_driver.js');
const out = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../qa-results/teacher-games');
fs.mkdirSync(out, { recursive: true });

const browser = await launch(1440, 1000);
const check = (condition, message, details) => {
  assert.ok(condition, message + (details ? ': ' + JSON.stringify(details) : ''));
  console.log('  ✓ ' + message);
};
const until = async (expression, timeout = 8000) => browser.eval(`for(let i=0;i<${Math.ceil(timeout / 100)};i++){if(${expression})return true;await new Promise(r=>setTimeout(r,100))}return false`);
const shown = `document.querySelector('#resultOverlay').classList.contains('is-shown')`;
const setCount = n => browser.eval(`document.querySelector('#liveCount').value='${n}';document.querySelector('#liveCount').dispatchEvent(new Event('change'));return 1`);
const overlaps = `const tiles=[...document.querySelectorAll('.caller-student')];let overlaps=0;for(let i=0;i<tiles.length;i++){const a=tiles[i].getBoundingClientRect();for(let j=i+1;j<tiles.length;j++){const b=tiles[j].getBoundingClientRect();if(a.width&&b.width&&a.left<b.right-1&&a.right>b.left+1&&a.top<b.bottom-1&&a.bottom>b.top+1)overlaps++}}`;
try {
  await browser.send('Page.addScriptToEvaluateOnNewDocument', { source: `
    const realFetch = window.fetch.bind(window);
    window.fetch = async (input, init) => {
      const url = typeof input === 'string' ? input : input.url;
      let body = null;
      if (url.includes('/api/status')) body = { storage: 'file' };
      else if (url.includes('/api/login')) body = { token: 'teacher-games-browser-test' };
      else if (url.includes('/api/me')) body = { user: { role: 'admin', username: 'admin', name: 'Quản trị viên' } };
      else if (url.includes('/api/classes')) body = { classes: [] };
      else if (url.includes('/api/students')) body = { students: [] };
      else if (url.includes('/api/docs')) body = { documents: [] };
      else if (url.includes('/api/questions')) body = { questions: [] };
      if (body) return new Response(JSON.stringify(body), { status: 200, headers: { 'Content-Type': 'application/json' } });
      return realFetch(input, init);
    };
  ` });
  await browser.goto('giao-vien/index.html', 1200);
  await until(`document.readyState==='complete'`, 30000);
  await browser.eval(`document.querySelector('#loginPass').value='browser-test';document.querySelector('#loginForm').requestSubmit();return 1`);
  check(await until(`!document.querySelector('#app').hidden`), 'Teacher screen opens with a local test session');
  await browser.eval(`location.hash='goi-ten';return 1`);
  check(await until(`document.querySelectorAll('.caller-game-card').length===6`), 'Six game cards render');
  await browser.shot(path.join(out, 'home.png'));

  const girls = Array.from({ length: 23 }, (_, index) => `Nguyễn Ngọc An ${index + 1}`).join('\n');
  const boys = Array.from({ length: 22 }, (_, index) => `Trần Minh Khang ${index + 1}`).join('\n');
  await browser.eval(`document.querySelector('#girlsNames').value=${JSON.stringify(girls)};document.querySelector('#girlsNames').dispatchEvent(new Event('input'));document.querySelector('#boysNames').value=${JSON.stringify(boys)};document.querySelector('#boysNames').dispatchEvent(new Event('input'));return 1`);
  check(await browser.eval(`return document.querySelector('#allCount').textContent==='45'`), 'The two lists merge into 45 students');
  const selectedByGame = {};

  for (const [key, name, tiles, requested] of [['prince', 'Hoàng tử cưỡi ngựa', 23, 1], ['penalty', 'Sút phạt đền', 22, 2], ['detective', 'Thám tử tìm nghi phạm', 45, 3]]) {
    await browser.eval(`document.querySelector('[data-open-game="${key}"]').click();return 1`);
    check(await until(`document.querySelector('#playGameName').textContent===${JSON.stringify(name)}`), name + ' opens');
    check(await until(`document.querySelectorAll('.caller-student').length>0 && document.querySelector('#callerCinema .journey-scene')`), name + ' mounts its animated stage and lays out the class roster');
    const geometry = await browser.eval(`${overlaps} return {count:tiles.length,overlaps,images:[...document.querySelectorAll('#callerCinema .journey-scene img')].filter(i=>i.complete&&!i.naturalWidth).length}`);
    check(geometry.count === tiles && geometry.overlaps === 0 && geometry.images === 0, name + ' has non-overlapping student cards and no broken pictures', geometry);
    await browser.sleep(1250);
    await browser.shot(path.join(out, key + '.png'));
    await setCount(requested);
    const doneBefore = await browser.eval('return document.querySelectorAll(".caller-student.is-done").length');
    await browser.eval(`document.querySelector('#startStory').click();return 1`);
    check(await until(`document.querySelector('#gameStage').classList.contains('is-running')`), name + ' starts its story');
    await browser.sleep(1800);
    check(await browser.eval('return document.querySelectorAll(".caller-student.is-done").length') === doneBefore, name + ' does not mark the selected name before the result');
    await browser.eval(`document.querySelector('#skipStory').click();return 1`);
    check(await until(shown, 5000), name + ' shows the result when the teacher asks for it');
    selectedByGame[key] = await browser.eval(`return [...document.querySelectorAll('.caller-result-person b')].map(item=>item.textContent)`);
    check(selectedByGame[key].length === requested && new Set(selectedByGame[key]).size === requested, name + ' reveals ' + requested + ' different student(s)', selectedByGame[key]);
    await browser.sleep(800);
    await browser.shot(path.join(out, key + '-result.png'));
    await browser.eval(`document.querySelector('#backHome').click();return 1`);
  }
  const allSelected = Object.values(selectedByGame).flat();
  check(new Set(allSelected).size === allSelected.length, 'All three games share one no-repeat roster across the session', allSelected);

  await browser.eval(`document.querySelector('[data-open-game="prince"]').click();return 1`);
  check(await until(`document.querySelector('#playGameName').textContent==='Hoàng tử cưỡi ngựa'`), 'Switching games preserves the shared no-repeat round');
  const girlsCalled = allSelected.filter(name => name.startsWith('Nguyễn Ngọc An ')).length;
  const crossStats = await browser.eval(`return {remaining:Number(document.querySelector('#remainingCount').textContent),done:document.querySelectorAll('.caller-student.is-done').length}`);
  check(crossStats.remaining === 23 - girlsCalled && crossStats.done === girlsCalled, 'A student called by another game is skipped by the princess game', { expectedGirlsCalled: girlsCalled, ...crossStats });
  await browser.eval(`document.querySelector('#roundProgress').click();return 1`);
  check(await browser.eval(`return Number(document.querySelector('#remainingCount').textContent)===23 && document.querySelector('#todayCount').textContent.includes('6 lượt')`), 'Refreshing a round restores eligibility while keeping today’s history');
  await browser.eval(`document.querySelector('#backHome').click();return 1`);

  await browser.send('Emulation.setDeviceMetricsOverride', { width: 390, height: 844, deviceScaleFactor: 1, mobile: true });
  await browser.eval(`document.querySelector('[data-open-game="detective"]').click();return 1`);
  check(await until(`document.querySelectorAll('.caller-student').length===45`), 'Mobile layout displays all 45 students');
  await browser.sleep(3200); // các thẻ tên còn đang “nảy” vào chỗ trong khoảng 2 giây đầu
  const mobile = await browser.eval(`${overlaps} return {viewport:innerWidth,page:document.documentElement.scrollWidth,count:tiles.length,overlaps}`);
  check(mobile.page <= mobile.viewport && mobile.count === 45 && mobile.overlaps === 0, 'Mobile 45-name board stays within the screen without overlapping', mobile);
  const mobileStage = await browser.eval('const frame=document.querySelector("#gameStage").getBoundingClientRect(); const cinema=document.querySelector("#callerCinema").getBoundingClientRect(); const scene=document.querySelector("#callerCinema .journey-scene").getBoundingClientRect(); return { frame:frame.right, cinema:cinema.right, scene:scene.right, height:scene.height }');
  check(mobileStage.cinema <= mobileStage.frame + 1 && mobileStage.scene <= mobileStage.frame + 1 && mobileStage.height > 250, 'Mobile animated stage fits inside the frame', mobileStage);
  await browser.shot(path.join(out, 'detective-mobile-45.png'));
  for (const key of ['penalty', 'prince']) {
    await browser.eval(`document.querySelector("#backHome").click(); document.querySelector("[data-open-game=${key}]").click()`);
    check(await until(`document.querySelector("#callerCinema .journey-scene")`), 'Mobile ' + key + ' stage mounts');
    await browser.sleep(900);
    const fit = await browser.eval('const f=document.querySelector("#gameStage").getBoundingClientRect(); const p=document.querySelector("#callerCinema .journey-scene").getBoundingClientRect(); return { inside: p.left>=f.left-1 && p.right<=f.right+1, h: p.height, page: document.documentElement.scrollWidth }');
    check(fit.inside && fit.h > 250 && fit.page <= 391, 'Mobile ' + key + ' stage fills the frame without sideways scroll', fit);
    await browser.shot(path.join(out, key + '-mobile.png'));
  }

  const longNames = ['Nguyễn Hoàng Phương Ngọc Bảo Anh', 'Trần Khánh Linh Bảo Ngọc Ánh Dương', 'Đặng Nguyễn Hoàng Bảo Ngọc Khánh Chi'];
  await browser.eval(`
    document.querySelector('#backHome').click();
    document.querySelector('#girlsNames').value = ${JSON.stringify(longNames.join('\n'))};
    document.querySelector('#boysNames').value = 'Lê Gia Bảo\\nPhạm Minh Khang';
    document.querySelector('#girlsNames').dispatchEvent(new Event('input'));
    document.querySelector('[data-open-game=prince]').click();
    document.querySelector('#liveCount').value = '3';
    document.querySelector('#liveCount').dispatchEvent(new Event('change'));
    document.querySelector('#startStory').click();
    return 1;
  `);
  check(await until('document.querySelector(".ht-chieu strong")', 240000), 'The prince unrolls a royal scroll with a name in a three-name turn');
  await browser.sleep(1800); // chờ tên viết xong và máy quay ghé sát
  const scroll = await browser.eval('const c=document.querySelector(".ht-chieu").getBoundingClientRect(); const s=document.querySelector("#gameStage").getBoundingClientRect(); const n=document.querySelector(".ht-chieu strong"); return { name: n.getAttribute("aria-label"), fits: c.left>=s.left-1 && c.right<=s.right+1 && c.top>=s.top-1 && c.bottom<=s.bottom+1, box:[Math.round(c.left),Math.round(c.right),Math.round(s.left),Math.round(s.right)], px: Math.round(c.width) }');
  await browser.shot(path.join(out, 'prince-mobile-scroll.png'));
  console.log('   scroll', JSON.stringify(scroll));
  check(longNames.includes(scroll.name) && scroll.fits && scroll.px >= 60, 'The scroll shows one of the chosen long names and fits on mobile', scroll);
  const wrap = await browser.eval(`const box=document.querySelector('.ht-chieu'), text=box.querySelector('strong'); const b=box.getBoundingClientRect(), t=text.getBoundingClientRect(); const broken=[]; let word=[]; const flush=()=>{ if (word.length && new Set(word.map(s=>Math.round(s.getBoundingClientRect().top))).size>1) broken.push(word.map(s=>s.textContent).join('')); word=[]; }; for (const s of box.querySelectorAll('.ht-letter')) { if (/\\s/.test(s.textContent)) flush(); else word.push(s); } flush(); return { broken, inside: t.left>=b.left-2 && t.right<=b.right+2 && t.top>=b.top-2 && t.bottom<=b.bottom+2, lines: Math.round(t.height) }`);
  check(wrap.broken.length === 0 && wrap.inside, 'The long name stays on the parchment and never breaks inside a word', wrap);
  await browser.eval(`document.querySelector('#skipStory').click();return 1`);
  check(await until(shown, 6000), 'The three-name prince turn can be revealed at once');
  await browser.sleep(1500);
  const longResult = await browser.eval(`return {
    names:[...document.querySelectorAll('#resultNames .caller-result-person b')].map(name => name.getAttribute('aria-label') || name.textContent),
    focus:document.activeElement.id,
    replayHidden:document.querySelector('#playAgain').hidden,
    resultExitVisible:document.querySelector('#resultHome').getBoundingClientRect().bottom <= document.querySelector('#resultOverlay').getBoundingClientRect().bottom + 1
  }`);
  check(longResult.names.length === 3 && longNames.every(name => longResult.names.includes(name)) && longResult.resultExitVisible, 'All three long names and the exit are available on mobile', longResult);
  check(longResult.focus === 'resultHeading' && longResult.replayHidden, 'Results receive keyboard focus and an exhausted group cannot implicitly restart');
  await browser.shot(path.join(out, 'prince-mobile-three-results.png'));

  const pending = await browser.eval(`
    document.querySelector('#resultHome').click();
    document.querySelector('#backHome').click();
    document.querySelector('[data-open-game=penalty]').click();
    document.querySelector('#startStory').click();
    const state = JSON.parse(localStorage.getItem(Object.keys(localStorage).find(k => k.startsWith('vuonchu.callerGames.v1')))).daily;
    return { names:state.pending.students.map(student => student.name), history:state.history.length,
      countLocked:document.querySelector('#liveCount').disabled, skipVisible:!document.querySelector('#skipStory').hidden };
  `);
  check(pending.names.length === 1 || pending.names.length === 2, 'The pending draw is saved before the animation ends', pending);
  check(pending.history === 9 && pending.countLocked && pending.skipVisible, 'The controls show the pending state and history is not consumed yet', pending);
  await browser.send('Page.reload');
  check(await until('document.querySelector("#resultOverlay")?.classList.contains("is-shown")', 12000), 'Reloading mid-round shows the saved result');
  const recovered = await browser.eval(`return { names:[...document.querySelectorAll('#resultNames .caller-result-person b')].map(name=>name.getAttribute('aria-label') || name.textContent), daily:JSON.parse(localStorage.getItem(Object.keys(localStorage).find(k => k.startsWith('vuonchu.callerGames.v1')))).daily }`);
  check(JSON.stringify(recovered.names) === JSON.stringify(pending.names) && recovered.daily.history.length === 9 + pending.names.length && recovered.daily.pending === null, 'Recovery preserves the exact names and records them once');
  const before = recovered.daily.history.length;
  const skipped = await browser.eval(`
    document.querySelector('#resultHome').click();
    document.querySelector('#backHome').click();
    document.querySelector('#refreshRound').click();
    document.querySelector('[data-open-game=detective]').click();
    document.querySelector('#liveCount').value = '1';
    document.querySelector('#liveCount').dispatchEvent(new Event('change'));
    document.querySelector('#startStory').click();
    const stored = JSON.parse(localStorage.getItem(Object.keys(localStorage).find(k => k.startsWith('vuonchu.callerGames.v1')))).daily;
    document.querySelector('#skipStory').click();
    return stored.pending.students[0].name;
  `);
  check(await until('document.querySelector("#resultOverlay").classList.contains("is-shown")'), 'Show result ends the current animation');
  check(await browser.eval(`return (document.querySelector('#resultNames .caller-result-person b').getAttribute('aria-label') || document.querySelector('#resultNames .caller-result-person b').textContent) === ${JSON.stringify(skipped)} && JSON.parse(localStorage.getItem(Object.keys(localStorage).find(k => k.startsWith('vuonchu.callerGames.v1')))).daily.history.length === ${before + 1}`), 'Skipping shows the locked result without drawing someone else');
  check(browser.errors.length === 0, 'No uncaught browser errors', browser.errors);
  console.log('Screenshots: ' + out);
} finally {
  await browser.close();
}
