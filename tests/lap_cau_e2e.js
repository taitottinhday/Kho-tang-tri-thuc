// Câu hỏi không được lặp trong ba mức Dễ / Vừa / Khó. Chạy: node tests/lap_cau_e2e.js
// Dựng đề của mọi bài, mọi lớp đúng như một bé học lần lượt Dễ → Vừa → Khó (câu đã làm được ghi vào lịch sử).
'use strict';
const { launch } = require('./cdp_driver.js');

(async () => {
  const b = await launch(1366, 860);
  let pass = 0, fail = 0;
  const ok = (cond, name, detail) => { cond ? pass++ : fail++; console.log((cond ? '  ✓ ' : '  ✗ ') + name + (cond || detail === undefined ? '' : ' — ' + JSON.stringify(detail).slice(0, 500))); };
  try {
    await b.goto('index.html', 2000);
    for (let i = 0; i < 80 && !(await b.eval("return typeof buildLesson==='function' && !!window.DangBai")); i++) await b.sleep(250);
    const r = JSON.parse(await b.eval(`
      // những chữ bộ sinh câu hay đổi (ghi riêng ở đây để bài kiểm thử không phụ thuộc mã đang kiểm)
      const CHU = ['bé na', 'bé bin', 'bạn minh', 'bạn lan', 'chị mai', 'anh tú', 'bé su', 'bạn khôi', 'bé bông', 'bạn hà', 'bé mít', 'bạn nam', 'em', 'bà', 'mẹ', 'bố', 'ông', 'chị', 'cô', 'bác', 'hai', 'ba', 'bốn', 'năm', 'sáu', 'bảy', 'tám', 'chín', 'mười'];
      const doiTen = new RegExp('(?<![\\\\p{L}])(' + CHU.sort((a, b) => b.length - a.length).join('|') + ')(?![\\\\p{L}])', 'gu');
      const cauGoc = it => it.dapAnCau || (it.loai === 'timLoi' || it.loai === 'suaLoi' ? String(it.cau).replace(it.tuSai, it.tuDung) : it.loai === 'chonCau' ? it.good : it.say || (typeof it.de === 'string' ? it.de.replace('___', it.dapAn || '') : null));
      const motCau = it => !['phanLoai', 'noiTu', 'chonNhieu', 'nhinTranh', 'ngheViet', 'sapXep'].includes(it.loai);
      const chuan = s => String(s).normalize('NFC').toLocaleLowerCase('vi').replace(doiTen, '·').replace(/[.,!?;:“”"]/g, '').replace(/\\s+/g, ' ').trim();
      const tu = it => { if (!motCau(it) || it._i == null) return null; const src = itemOf(it._t + ':' + it._i); return src ? String(src.loai === 'timLoi' ? src.tuDung : itemWord(src)).toLocaleLowerCase('vi') : null; };
      const out = { lessons: 0, sameSentence: [], sameWordEasy: [], min: { de: 99, vua: 99, kho: 99 }, vuaKeys: 0, vuaRepeat: 0, topics: 0 };
      for (const grade of [1, 2, 3]) {
        S.grade = String(grade);
        for (const topic of gradeTopics(String(grade))) {
          out.topics++;
          for (let trial = 0; trial < 2; trial++) {
            S.seenQuestions = [];
            let easy = new Set();
            for (const level of ['de', 'vua', 'kho']) {
              const items = buildLesson(topic, level, grade);
              out.lessons++; out.min[level] = Math.min(out.min[level], items.length);
              const cau = items.filter(motCau).map(it => chuan(cauGoc(it)));
              cau.forEach((c, i) => { if (cau.indexOf(c) !== i) out.sameSentence.push(topic.ten + ' · ' + level + ': ' + c); });
              if (level !== 'kho') { const w = items.map(tu).filter(Boolean); w.forEach((x, i) => { if (w.indexOf(x) !== i) out.sameWordEasy.push(topic.ten + ' · lớp ' + grade + ' · ' + level + ': ' + x); }); }
              if (level === 'de') easy = new Set(cau);
              if (level === 'vua') { out.vuaKeys += cau.length; out.vuaRepeat += cau.filter(c => easy.has(c)).length; }
              items.forEach(rememberSeenQuestion);
            }
          }
        }
      }
      // câu tự sinh: các bản chỉ khác tên người có cùng một “dấu nhận diện”, kể cả khi đã đổi sang đúng–sai
      const t = ALL_TOPICS.find(x => (x.sinh || []).length);
      const k = t.sinh.findIndex(x => { if (x.loai !== 'chon') return false; const seen = new Set(); for (let i = 0; i < 25; i++) seen.add(Object.assign({}, x).de); return seen.size > 3; }); // một câu tự sinh có đổi tên người
      const ban = () => Object.assign({}, t.sinh[k], { _t: t.id, _i: 'g' + k });
      const ds = new Set(); for (let i = 0; i < 12; i++) { const a = ban(); ds.add(questionFingerprint(a)); ds.add(questionFingerprint(makeDungSai(a))); }
      out.oneKey = ds.size;
      // câu thầy cô tự thêm chỉ khác con số với câu có sẵn: vẫn phải được hỏi ở mức Khó
      S.grade = '2';
      const lop = gradeTopics('2')[0], goc = lop.baiTap.slice();
      const them = (so, extra) => Object.assign({ loai: 'chon', de: 'Cô giáo phát cho em ' + so + ' quyển ___ mới.', dapAn: 'sách', luaChon: ['sách', 'xách'] }, extra);
      lop.baiTap = goc.concat([them('hai'), them('ba', { cuaThayCo: true, _k: 'gv-thu' })]);
      let thay = 0; for (let i = 0; i < 6; i++) { S.seenQuestions = []; if (buildLesson(lop, 'kho', 2).some(it => /ba quyển/.test(cauGoc(it) || ''))) thay++; }
      lop.baiTap = goc;
      out.teacherKept = thay;
      return JSON.stringify(out);
    `));
    ok(r.lessons === r.topics * 6 && r.topics >= 40, 'Đã dựng đề cho mọi bài của 3 lớp (' + r.lessons + ' đề)', { topics: r.topics });
    ok(r.sameSentence.length === 0, 'Trong một đề không có hai câu giống nhau (kể cả chỉ khác tên người, số đếm)', r.sameSentence.slice(0, 4));
    ok(r.sameWordEasy.length === 0, 'Mức Dễ và Vừa không hỏi một từ hai lần', r.sameWordEasy.slice(0, 5));
    ok(r.min.de >= 9 && r.min.vua >= 11 && r.min.kho >= 18, 'Đề không bị ngắn đi (ít nhất 9 / 11 / 18 câu)', r.min);
    ok(r.vuaRepeat / r.vuaKeys <= 0.1, 'Mức Vừa gần như không hỏi lại câu của mức Dễ (' + (100 * r.vuaRepeat / r.vuaKeys).toFixed(1) + '%)');
    ok(r.oneKey === 1, 'Các bản của một câu tự sinh được tính là một câu', r.oneKey);
    ok(r.teacherKept === 6, 'Câu thầy cô tự thêm không bị bỏ vì giống câu khác', r.teacherKept);
    ok(b.errors.length === 0, 'Không lỗi JavaScript', b.errors.slice(0, 3));
  } finally { await b.close(); }
  console.log('\n' + pass + ' đạt, ' + fail + ' lỗi');
  process.exit(fail ? 1 : 0);
})().catch(e => { console.error(e); process.exit(1); });
