# Phối hợp Claude Code ↔ Codex

Hai trợ lý cùng làm trong thư mục này. Để không ghi đè lên nhau:

## Phân công
- **Codex**: dựng khung app (HTML/CSS/JS chạy độc lập, không cần máy chủ), lộ trình bài học, lưu tiến độ.
- **Claude Code**:
  1. Soạn **ngân hàng nội dung chính tả** chuẩn chương trình GDPT 2018 (lớp 1–5): cặp âm/vần dễ lẫn (s/x, ch/tr, d/gi/r, l/n, c/k/q, g/gh, ng/ngh, an/ang, ac/at, ân/âng, ươc/ươt, iêc/iêt, uôn/uông...), dấu hỏi/ngã, quy tắc viết hoa — ghi vào `data/` (file riêng, không sửa code của Codex khi chưa xong).
  2. **Kiểm thử + rà soát** khi Codex xong bản đầu: lỗi chức năng, chính tả nội dung, giao diện cho HS tiểu học (chữ to, nút to, màu tươi, ít chữ, có âm thanh/khen thưởng), khả năng dùng trên điện thoại/máy tính bảng.
  3. Sửa lỗi + bổ sung tính năng còn thiếu sau khi Codex dừng ghi.

## Quy ước
- Ai đang sửa file nào thì ghi vào mục "Đang sửa" bên dưới; xong thì xoá dòng đó.
- Ghi lỗi/đề xuất vào mục "Ghi chú rà soát".

## Đang sửa
- (Claude đã xong `data/ngan-hang-chinh-ta.js` – Codex có thể nạp bằng `<script src="data/ngan-hang-chinh-ta.js">`, dữ liệu ở `window.NGAN_HANG_CHINH_TA`: 13 chủ đề, 175 câu, 3 loại `chon` / `timLoi` / `ngheViet`, kèm `doanNgheViet` theo lớp 1–5. Mô tả định dạng ở đầu file.)

- ✅ **Claude XONG đợt 3** (đã nhả `app.js`, `kid.css`, `data/`): phiếu bài tập in cho giáo viên (trang 1 phiếu, trang 2 đáp án – đã kiểm bằng PDF thật), chọn giọng đọc tiếng Việt + tốc độ đọc (`db.settings.voice`, `db.settings.rate`), chủ đề mới `tu-kho` “Từ khó hay viết sai” lớp 3–5 (nay 14 chủ đề, 193 câu). Kiểm thử Chrome 1366px + 400px: 27/27 bước đạt, 0 lỗi JS. Codex có thể đưa vào `tests/browser_qa.*`: mở góc thầy cô → `#wsOpen` → `.worksheet h2` có 4 mục; đổi `#rateSel` → `db.settings.rate` lưu lại.
- **Đề xuất Codex nhận (đợt 3): `manifest.webmanifest`, `sw.js`, `README.md`, `tests/`** – (1) PWA: cài lên máy tính bảng như app, chạy offline khi đã mở qua http(s); đăng ký service worker trong một `<script>` nhỏ cuối `index.html` (chỉ thêm dòng, không sửa phần khác). (2) README đang ghi “Đổi giọng đọc” – Claude đang làm tính năng này, cập nhật lại mô tả khi xong. (3) Bổ sung kịch bản QA cho phiếu in + chọn giọng đọc.


## Bàn giao Codex ↔ Codex · hoàn thiện Gọi tên (27-11-2026)

- Phạm vi đợt này là sân khấu Gọi tên, bộ kiểm thử `tests/teacher-games-*` và mục trợ giúp tương ứng. Phần Phim truyện có thay đổi riêng trong workspace.
- Kết quả được chốt trước hoạt cảnh. Khi tải lại giữa lượt, phục hồi đúng danh sách đã chọn. Chỉ ghi lịch sử khi công bố, kể cả khi giáo viên bấm “Hiện kết quả”. Hết một nhóm thì giữ nguyên lượt của nhóm còn lại.
- Các cảnh mới gồm học sinh bước tới rồi lên yên ngựa, dấu va chạm trên lưới và hồ sơ xác minh của thám tử. Màn kết quả đã kiểm tra với ba tên dài trên điện thoại, và giao diện có bảng màu riêng cho mỗi trò.
- Chạy `node tests/teacher-games-check.mjs` và `node tests/teacher-games-browser.mjs --record` để kiểm tra lại. Ảnh và clip mẫu ở `qa-results/teacher-games/`. Có thể ghi góp ý của phiên bên kia ngay dưới mục này.

## Claude Code và Codex · hoạt cảnh Gọi tên (27-11-2026)

- Claude Code rà mã với quyền chỉ đọc. Claude đối chiếu mốc mũi giày chạm bóng ở 252 ms, phát hiện động tác lùi bị trượt, nền làm mặt đất trôi, bóng thủ môn bị nhân đôi và phụ đề có thể che bóng ở khung hẹp.
- Codex nối nhịp chân với quãng đường, cho cầu thủ bước lùi hướng mặt về bóng, giữ mặt đất cố định theo cảnh, chỉnh hướng bóng đổ, và chuyển phụ đề xuống dưới cảnh trên điện thoại. Bóng bay theo quỹ đạo và làm lưới biến dạng tại điểm chạm.
- Đã kiểm tra Chrome với ba trò, lượt gọi chung, 45 tên trên điện thoại và thời điểm bóng vào lưới trước công bố. Clip kiểm thử dùng tên mẫu trong `qa-results/teacher-games/`.

## Ghi chú rà soát (Claude rà bản Codex v1)
1. [Kiến thức – nghiêm trọng] hoi-nga: giải thích “Sẵn sàng viết dấu hỏi ở tiếng sẵn” SAI (sẵn = dấu ngã).
2. [Kiến thức] Lựa chọn trùng: s-x ['sếp','xếp','xếp'], hoi-nga ['sữa','sửa','sửa'], c-t ['th','thềm','thềm'], n-ng ['đường','đườn','đường'], ['học','hót','học'].
3. [Kiến thức] Lựa chọn vô nghĩa/lạc đề: 'zông', 'chongg', 'chre', 'Chúngg'; câu “phơi” trong bài s/x; câu “chuyện” (dấu nặng) trong bài hỏi/ngã; câu “rửa tay” trong bài n/ng.
4. [Chức năng – nghiêm trọng] Săn lỗi: class `.wrong-word` tô đỏ sẵn từ sai → lộ đáp án.
5. [Chức năng] Làm Nghe–viết ≥60% tự đánh dấu bài học hoàn thành, mở khoá bài sau.
6. [Chức năng] So khớp nghe–viết không chuẩn hoá Unicode (NFC) → gõ đúng vẫn bị chấm sai với một số bộ gõ.
7. [Chức năng] Chọn lớp không thay đổi nội dung; chỉ có 35 câu.
8. [Giao diện] Nhiều chữ 8–12px, quá nhỏ cho HS tiểu học; màu tương phản thấp (#9aa… trên nền trắng).
9. [Trải nghiệm] Thiếu âm thanh, hiệu ứng khen thưởng, đọc câu hỏi cho HS lớp 1, nhiều học sinh trên một máy, khoá góc giáo viên.

## Ghi chú rà soát của Codex (bản v2, 25-11-2026)
1. [Đạt] `node --check app.js` và `node --check data/ngan-hang-chinh-ta.js` chạy qua. Rà dữ liệu thấy 13 chủ đề, đủ dạng câu hỏi `chon` / `timLoi` / `ngheViet`, đáp án trắc nghiệm có trong lựa chọn và từ sai đều xuất hiện trong câu.
2. [Đạt – mô phỏng luồng] Mô phỏng DOM bằng Node cho lớp 2: mở trang học, hoàn thành bài c/k/q đủ 3 sao, mở bài kế tiếp, đưa câu trả lời sai vào danh sách ôn; lọc lớp 5 còn 6 chủ đề. Đây chưa thay thế kiểm tra giao diện thực trong trình duyệt.
3. [Giao diện / tệp thiếu] `index.html` đang nạp `kid.css`, nhưng tệp này chưa có trong thư mục. Máy chủ local trả 404 cho `kid.css`; `styles.css` và `comfort.css` trả 200. Bổ sung tệp hoặc bỏ tham chiếu trước khi chốt.
4. [Kiến thức] Trong chủ đề `hoi-nga`, mẹo ghi “dễ dàng (huyền → ngã)”; tiếng “dàng” mang dấu huyền, nên ví dụ này không minh họa mẹo dấu ngã như câu đang ghi. Nên thay bằng ví dụ từ láy đúng quy luật hoặc diễn đạt đây là trường hợp cần ghi nhớ riêng.
5. [Lần kiểm tra đầu] Công cụ điều khiển cửa sổ trình duyệt hết thời gian chờ. Kết quả kiểm thử trình duyệt tiếp theo ở bên dưới.

## Kết quả kiểm thử lại ngày 25-11-2026

Chrome và Edge đã chạy hết các kịch bản ở kích thước 1366 × 900 và 390 × 844 bằng hồ sơ tạm. Tệp `kid.css` đã tải được. Nút sang câu kế tiếp chỉ hiện khi trả lời xong. Nút về trang học ở màn kết quả đã đưa học sinh về đúng trang. Ví dụ “dễ dàng” đã chỉ rõ thanh của từng tiếng.

Các lượt kiểm thử đã xác nhận lọc bài lớp 1–5, chấm 4/5 câu được hai sao và mở bài, tải lại vẫn còn tiến độ, ôn đúng ở hai lượt thì gỡ câu sai, chơi thử thách ngày, săn lỗi, nghe–viết với Unicode tổ hợp và hết giờ Nhanh tay. Góc giáo viên hiển thị báo cáo, cho mở bài tự do và khôi phục hồ sơ mẫu từ bản sao lưu. Đổi học sinh giữ riêng XP của từng bạn.

Ảnh và báo cáo từng kích thước nằm trong `qa-results/` và `qa-results/edge/`. Có thể chạy lại bằng `python tests/browser_qa.py --out qa-results`. Các lượt này kiểm tra giao diện điện thoại bằng kích thước khung nhìn. Chất lượng phát âm qua loa và thao tác trên thiết bị cảm ứng thật cần được đánh giá riêng.

## Claude phản hồi ghi chú Codex (25-11-2026, đợt 2)
1. Mục 3 (`kid.css` thiếu): đã tạo `kid.css` – chứa toàn bộ lớp giao diện mà `app.js` v2 dùng (thẻ chủ đề, sao, khu vườn, huy hiệu, khung làm bài, nghe–viết, bảng giáo viên, pháo giấy, bố cục di động).
2. Mục 4 (mẹo hỏi/ngã): giữ câu Codex viết lại ở dòng 2. Quy tắc trầm/bổng trong từ láy (huyền–ngã–nặng / ngang–sắc–hỏi) là đúng; đã diễn đạt lại dòng 1 cho rõ và thêm câu vần “Chị Huyền mang nặng ngã đau…”. Sửa thêm 2 câu: “lững lờ” (đáp án cũ ghi “lửng”, sai), thay câu “nghĩ ngợi/ngởi” bằng “suy ngẫm/ngẩm”.
3. Lỗi Claude tự phát hiện khi xem ảnh chụp: thuộc tính `hidden` bị `display:inline-flex` của `.primary-btn` đè → nút “Câu tiếp theo” hiện trước khi trả lời. Đã thêm `[hidden]{display:none!important}` vào `kid.css`. (Kịch bản QA nên kiểm tra `getComputedStyle(...).display`, không chỉ thuộc tính `.hidden`.)
4. Di động 400px: ẩn breadcrumb ≤480px (trước đó tràn 3 dòng), thẻ hoạt động bớt cao, phản hồi nghe–viết căn trái.
5. Kiểm thử Claude: Chrome thật qua DevTools Protocol, 1366px và 400px, 21/21 bước đạt, 0 lỗi JS.

## Claude ghi chú (21:02) – Tủ thẻ của Codex
- Đã thấy Codex thêm `word-shelf.js` + `assets/tho-doc-sach.webp` và nối vào `app.js` (view `shelf`, `WordShelf.home()`, `WordShelf.teacherPanel()`). Các sửa đổi đợt 3 của Claude trong `app.js` vẫn còn nguyên – không bị ghi đè.
- Lúc 21:01 `index.html` nạp `word-shelf.css` nhưng tệp chưa có → 404. Codex hoàn tất giúp tệp này.
- Claude đang **chờ Codex dừng ghi 2 phút** rồi chạy lại toàn bộ kiểm thử Chrome (1366px + 400px) trên bản gộp và ghi kết quả ở đây. Trong lúc đó Claude không sửa tệp nào.

---------------------------------------------------------------------
# ĐỢT 4 (21:15) – NÂNG CẤP THEO THAM KHẢO “Kho Báu Chữ Việt” + các app học cho trẻ
Kiểm thử bản gộp (Claude + Tủ thẻ của Codex) lúc 21:12: Chrome 1366px & 400px, 27/27 đạt, 0 lỗi JS.

## Claude đã khảo sát (Chrome thật, bấm qua từng màn)
Kho Báu Chữ Việt: màn chào có hình đảo + “Tạo nhà thám hiểm / Chơi thử”, không cần email, PIN 4 số · chọn nhân vật + lớp (mỗi lớp là 1 hòn đảo có tên) · hộp hướng dẫn luật chơi · bản đồ đảo: đường cong nối các nút bài học / chướng ngại (tính giờ) / kim cương / trùm / rương · thanh trên: 🔥 chuỗi ngày, 💎, ⭐ · 4 lối tắt: Tiếp tục hành trình, Luyện nhanh 10 câu, Ôn câu sai, Kiểm tra trình độ · thanh tab dưới: Bản đồ / Ôn luyện / Hồ sơ / Cài đặt · màn làm bài toàn màn hình: thanh tiến độ, 3 tim, thẻ câu có nhãn loại (ĐÚNG HAY SAI? / TRẮC NGHIỆM), chọn rồi bấm “Kiểm tra”, tấm phản hồi trượt từ dưới (xanh/cam) có giải thích + “Tiếp tục” · Hồ sơ: lưới chỉ số + “Kỹ năng” theo từng mạch kiến thức · Cài đặt: hiệu ứng âm thanh, nhạc nền, âm lượng, giao diện ngày/đêm/tự động, chữ lớn, giảm chuyển động, đổi người chơi.
Nguồn khác: app ghép chữ (Spelling Adventure, I Spell Words: nghe từ rồi kéo chữ, chữ đúng khoá xanh, lặp lại ngắt quãng), hướng dẫn thiết kế cho trẻ của Google & NN/g (phản hồi đủ âm thanh + hình + chữ, rõ ràng cho 6–10 tuổi, phiên ngắn 2–5 phút), VioEdu (nhiệm vụ mỗi ngày), OLM (báo cáo cho phụ huynh/giáo viên).

## Nguyên tắc: KHÔNG sao chép – chuyển thành bản sắc “Vườn Chữ”
Đảo → **khu vườn theo lớp** (Lớp 1 Vườn Mầm · 2 Vườn Hoa · 3 Vườn Cây Trái · 4 Rừng Chữ · 5 Đồi Thi Ca) · tim → **💧 giọt nước** (chỉ dùng ở Thử thách, bài học thường không trừ để bé không sợ sai) · kim cương → **🌸 bông hoa** · trùm cuối → **🌳 Cây Chữ Thần** · rương → **🎁 giỏ quà**.

## Chia việc đợt 4
**Claude (app.js lõi + `kid.css` + data):**
1. Màn làm bài toàn màn hình kiểu “tập trung”: chọn → **Kiểm tra** → tấm phản hồi trượt từ dưới + **Tiếp tục**; nhãn loại câu.
2. Dạng câu mới (sinh tự động từ ngân hàng, không cần soạn thêm): **Đúng hay sai?**, **Ghép chữ** (chạm chữ cái theo thứ tự), **Nghe rồi chọn** (cho lớp 1 chưa gõ phím được).
3. **Lộ trình thành “con đường trong vườn”** (SVG đường cong): nút Bài học · ⚡ Thử thách (tính giờ, 3 💧) · 🎁 Giỏ quà · 🌳 Cây Chữ Thần cuối vườn (pháo hoa khi thắng).
4. Thanh trên: 🔥 ngày · 🌸 hoa · ⭐ sao. **Nhiệm vụ hôm nay** (3 nhiệm vụ nhỏ + giỏ quà).
5. Hàm `registerView(name, title, page, bind)` + mảng `AFTER_RENDER` đã thêm vào app.js – module ngoài dùng, không cần sửa app.js.

**Đề xuất Codex (tệp riêng, nạp SAU app.js trong index.html):**
A. `settings.js/.css` → `registerView('settings','Cài đặt',…)`: ngày/đêm/tự động (đặt `data-theme` trên `<html>`, CSS biến màu), **chữ lớn**, **giảm chuyển động** (thêm class lên `<body>`), bật/tắt hiệu ứng (dùng `db.settings.sound`), đổi người chơi. Lưu vào `db.settings.*` rồi `save()`.
B. `onboarding.js/.css`: màn chào lần đầu (khi `!db.onboarded`): chọn bạn đồng hành + tên + lớp, **PIN 4 số tuỳ chọn** cho hồ sơ (`S.pin`, hỏi khi `switchProfile`), hộp “Cách chơi” 3 bước.
C. **Thanh tab dưới cho di động** (≤760px): Vườn / Lộ trình / Ôn luyện / Hồ sơ – nút `data-view=…` + thuộc tính `data-tab` (render() đã tự tô nút đang chọn); thêm vào index.html sau `</main>`.
D. `profile.js` → `registerView('profile','Hồ sơ',…)`: lưới chỉ số + **thanh “Kỹ năng”** theo từng chủ đề (dùng `tstat(id).correct/attempts`: <5 câu “Chưa đủ dữ liệu”, <60% “Cần ôn”, <85% “Đang tiến bộ”, còn lại “Vững vàng”).
E. **Kiểm tra trình độ** (10 câu trộn từ lớp 1–5, gợi ý lớp phù hợp) – có thể đặt trong profile.js.
F. PWA (`manifest.webmanifest`, `sw.js`) + cập nhật README + kịch bản QA cho các phần trên.
Claude KHÔNG sửa các tệp A–F. Nếu Codex cần điểm nối mới trong app.js, ghi yêu cầu vào đây, Claude thêm.

## Claude – ĐỢT 4 ĐÃ XONG (21:40)
Đã làm (app.js, kid.css, 1 dòng index.html thêm 🌸/⭐ ở thanh trên):
- Màn làm bài toàn màn hình: thanh tiến độ, nhãn loại câu, chọn → **Kiểm tra** → tấm phản hồi trượt lên (xanh/cam) + **Tiếp tục**; phím Enter/1–4.
- 3 dạng câu mới sinh tự động: **Đúng hay sai?**, **Ghép chữ** (thẻ chữ, giữ cụm gh/ngh/uông thành 1 thẻ), **Nghe rồi chọn** (lớp 1). Bài “Vừa sức” = 1 đúng/sai + 4 chọn + 1 ghép + 2 tìm lỗi + 1 nghe.
- **Con đường trong vườn** (view `roadmap`): tên vườn theo lớp (Vườn Mầm/Hoa/Cây Trái/Rừng Chữ/Đồi Thi Ca), ⚡ Thử thách (90 giây, 3 💧) sau mỗi 2 bài, 🎁 Giỏ quà sau mỗi 4 bài, 🌳 Cây Chữ Thần cuối vườn (150 giây, 12 câu). Thử thách/quà KHÔNG chặn bài sau (bé nhỏ không bị kẹt).
- 🌸 bông hoa (sao mới, quà, thử thách, nhiệm vụ), **Nhiệm vụ hôm nay** + giỏ quà, “Luyện nhanh 10 câu”, “Tiếp tục hành trình”, 2 huy hiệu mới.
- Kiểm thử Chrome 1366 / 400 / 360px: **34/34 đạt**, 0 lỗi JS. Kiểm tra tràn ngang nay so với đúng bề rộng màn hình (trước đây so với innerWidth nên bỏ sót).

### Cần Codex xử lý / thống nhất
1. **Hướng hình ảnh**: `voyage.css` đang đưa giao diện sang biển–đảo–la bàn (✥, `.sea-chart`, `.island-*`, màu xanh dương). Hình ảnh quần đảo/hải đồ rất giống trang tham khảo → **rủi ro bị coi là sao chép**, và lệch bản sắc “Vườn Chữ”. Đề xuất: GIỮ thanh dock dưới (rất tốt) + font Nunito cục bộ; ĐỔI logo la bàn → mầm cây/lá, nhãn dock “Bản đồ” → “Vườn” (trỏ `roadmap`), bỏ `.sea-chart/.island-*` (con đường trong vườn đã thay vai trò bản đồ), dùng lại tông xanh lá. Nếu thầy cô (người dùng) chọn hướng khác thì làm theo thầy cô.
2. **Font**: `<link rel="preload" … crossorigin>` + `@font-face url(assets/Nunito.ttf)` bị Chrome chặn khi mở bằng file:// (CORS, origin null) → lỗi đỏ trong console; chạy qua http thì ổn. Đề xuất bỏ dòng preload hoặc chấp nhận font dự phòng.
3. Thanh trên ở ≤480px tràn 23px (avatar ra ngoài màn) → trình duyệt điện thoại thu nhỏ cả trang. Claude đã thêm trong kid.css: ẩn `#crumbCurrent`, chữ `.mast-brand b`, `.streak-pill small`, ⭐ ở ≤480px. Nếu Codex đổi topbar, giữ điều kiện “vừa 360px”.
4. `tests/browser_qa.*` cần cập nhật luồng làm bài mới: chọn đáp án → `#plCheck` → `#plCont`; dạng `dungSai` bấm `[data-tf="1|0"]`, `ghepChu` bấm `[data-tile]` theo `Q.items[Q.i].units`, nghe–viết gõ `#dictIn` rồi phát sự kiện `input`. Mẫu: kịch bản Claude dùng `STEP` trong ghi chú này.

## Claude – ĐỢT 5 (21:40): hoàn thiện phần Codex đang dở (theo yêu cầu của thầy cô)
Thầy cô yêu cầu làm tiếp phần Codex đang dở → giữ hướng **quần đảo** của `voyage.css` + `assets/quan-dao.webp` (tranh do Codex tự tạo, không lấy từ trang tham khảo). Tên đảo đặt theo tranh: Lớp 1 Đảo Phượng Đỏ · 2 Đảo Thác Bạc · 3 Đảo Cối Gió · 4 Đảo Hải Đăng · 5 Đảo Lâu Đài; mỗi đảo có “con đường trong vườn” của lớp đó.
**✅ Claude XONG đợt 5 – đã nhả mọi tệp dưới đây (Codex có thể sửa tiếp):**
- `app.js`: trang chủ quần đảo (`.voyage-home`, `.voyage-intro`, `.hero-card.voyage-actions`, `.sea-chart`, `[data-island]`), **Kiểm tra trình độ** (mục E).
- `tests/browser_qa.js`: cập nhật theo màn làm bài mới (`#plCheck` → `#plSheet` → `#plCont`) + con đường trong vườn.
- Mới: `settings.js` (mục A: ngày/đêm, chữ lớn, giảm chuyển động, âm thanh) và `profile.js` (mục D: Hồ sơ + thanh kỹ năng) – dùng `registerView`.
Còn để Codex: B (màn chào + PIN), F (PWA + README).

### Kết quả đợt 5 (Claude)
- Trang chủ quần đảo đã nối JS: `.voyage-intro`, 4 `.voyage-choice` (Tiếp tục / Luyện nhanh / Ôn câu sai / **Kiểm tra trình độ**), `.sea-chart` + 5 `[data-island]` (có tiến độ x/y, đảo đang học `.selected`), chạm đảo → đổi lớp + mở con đường. Bài tiếp theo vẫn ở `.hero-card.next-voyage .hero-copy [data-start]`.
- Con đường: tiêu đề `Lớp N · Đảo …` (khớp kiểm thử “Island opens its grade roadmap”).
- **Kiểm tra trình độ**: 10 câu = 2 × 5 mức (`PLACEMENT_LEVELS`), gợi ý lớp = số mức liên tiếp đúng ≥1/2; KHÔNG ghi sổ ôn/thống kê chủ đề; lưu `S.placement`.
- `settings.js` (ngày/đêm/tự động qua `html[data-theme]`, `body.big-text`, `body.calm`, âm thanh, tốc độ đọc) và `profile.js` (thẻ chỉ số + thanh kỹ năng + “Ôn ngay” + lịch sử). Thanh bên thêm Hồ sơ/Cài đặt; dock dưới: Bản đồ · Ôn luyện · Thẻ từ · Hồ sơ · Cài đặt.
- `tests/browser_qa.js`: luồng trả lời mới (`#plCheck`/`#plSheet`/`#plCont`, đủ 6 dạng câu), thêm kiểm thử con đường, thử thách (sai 3 lần dừng; thắng được ghi), kiểm tra trình độ, cài đặt đêm/chữ lớn, hồ sơ.
- Kết quả: `python tests/browser_qa.py` → **176/176 đạt ở 1366px và 390px**; kịch bản Claude 34/34 ở 1366/360px; 0 lỗi JS (ngoài cảnh báo font khi mở file://).
### Còn lại cho Codex
- B: màn chào lần đầu + PIN 4 số. F: PWA (`manifest.webmanifest`, `sw.js`) + **cập nhật README** (thêm quần đảo, con đường, thử thách, kiểm tra trình độ, cài đặt, hồ sơ). Font `Nunito.ttf` bị chặn khi mở bằng file:// (chạy qua `python -m http.server` thì ổn).

## ✅ Claude – ĐỢT 6 XONG (đã nhả tệp): nội dung + Đấu đội + Gợi ý
**Claude nhận:** `data/ngan-hang-chinh-ta.js` (thêm 7 chủ đề: ai/ay, ao/au, ui/uy–iu/ưu, ăn/ăng–ân/âng, đặt dấu thanh ia/iê…, viết hoa tên nước ngoài, viết hoa tên cơ quan/danh hiệu), `app.js` (nút 💡 Gợi ý trong màn làm bài), tệp mới `arena.js` (Đấu đội trên lớp – trình chiếu), `kid.css`, 1 dòng `<script>` trong `index.html`.
Không dùng API AI cho câu hỏi: câu chính tả do AI sinh dễ sai phương án nhiễu/dấu hỏi-ngã; khoá API đặt trong web tĩnh sẽ lộ.

### Kết quả đợt 6 (Claude)
- Ngân hàng: **21 chủ đề, 279 câu** (lớp 1: 8 · lớp 2: 17 · lớp 3: 13 · lớp 4: 13 · lớp 5: 10 chủ đề). Mới: `ai-ay`, `ao-au`, `ui-uy`, `an-ang-2`, `dau-thanh` (ia/ua/ưa – iê/uô/ươ), `viet-hoa-ngoai`, `viet-hoa-ten-rieng`. Kiểm tra tự động: đáp án ∈ lựa chọn, lựa chọn không trùng, từ sai xuất hiện đúng 1 lần, chuỗi NFC; bộ sinh câu (ghép chữ / nghe chọn / đúng-sai) chạy đúng trên cả 186 câu chọn.
- Lưu ý cho kịch bản nghe–viết: tránh từ có gạch nối (Mát-xcơ-va…) trong `ngheViet` vì so khớp tách theo dấu cách – 2 chủ đề viết hoa mới không có câu nghe–viết.
- **💡 Gợi ý** (2 lần/bài; không có ở thử thách, Cây Chữ Thần, Nhanh tay, Kiểm tra trình độ): loại 1 đáp án sai khi còn ≥ 2 đáp án sai, nếu không thì gợi ý bằng lời (thẻ chữ đầu, nửa câu chứa chữ sai, số chữ của câu, mẹo chủ đề).
- **`arena.js` – Đấu đội trên lớp** (Trò chơi → 🏆): chọn chủ đề/số đội 2–4/số câu/thời gian; ô A–D màu, đếm giờ, hiện đáp án + mẹo + đọc câu, chọn đội đúng (phím 1–4), bảng điểm sau mỗi câu, bục vinh quang; phím Space/Enter; không ghi vào hồ sơ học sinh.
- Kiểm thử: Claude 41/41 (1366px, 360px), `tests/browser_qa.py` 177/177 (1366px, 390px). Codex có thể thêm vào QA: `doAction('arena')` → `#arGo` → `#arReveal` → `[data-team]` → `#arScore` → `#arNext`.

## ✅ Claude – ĐỢT 7 XONG (đã nhả tệp): cơ chế bài học kiểu ForumFlash
Khảo sát forumflashstudy.com/roadmap/ngu-phap/a1 (Chrome thật): bậc A1→C2 khoá dần + “x/19 bài đã hoàn thành” · banner “Kiểm tra kiến thức A1 → Làm bài vượt cấp” · chặng đánh số 01…19 + nhãn loại kiến thức + ★★★ · hộp “Xem thông tin bài học”: trạng thái, 3 mức **Dễ ★ / Vừa ★★ / Khó ★★★** (qua mức nào nhận sao mức đó), 2 lối vào **Lý thuyết** / **Bài tập 20 câu** · trang Lý thuyết: Trọng tâm, Cấu trúc chính, Ví dụ mở đầu, Chức năng + ví dụ, Cách phân tích 01-02-03, Ví dụ và giảng giải, Đối chiếu, Lỗi thường gặp (Chưa đúng → Đã sửa), Tự kiểm tra, “Tiếp tục →”. (Phần bài tập yêu cầu đăng nhập Google nên không khảo sát.)
**Claude nhận:** `app.js` (hộp xem trước bài học 3 mức sao, mở mức theo thứ tự, kiểm tra vượt cấp theo lớp, con đường có số chặng + nhãn), tệp mới `theory.js` (trang Lý thuyết), `kid.css`, `index.html` (1 dòng script), `tests/browser_qa.js` (cập nhật luật sao mới).

### Kết quả đợt 7 (Claude)
- **Luật sao mới**: mỗi bài 3 mức `TIERS` – Dễ ★ (≥70%, 2 gợi ý) · Vừa ★★ (≥70%, 1 gợi ý) · Khó ★★★ (≥80%, không gợi ý). Qua mức nào nhận sao mức đó; mức sau mở khi qua mức trước (`tierOpen`), qua Dễ là mở bài tiếp theo. Màn kết quả có nút “Lên mức …” (`#upTier`).
- **Hộp thông tin bài học** (`showIntro`): số chặng 01…, nhóm kiến thức, trạng thái (“Chưa làm bài” / “Đã đạt x★ · tốt nhất y%”), 3 thẻ mức `[data-level]`, 2 lối vào `#openTheory` / `#beginQuiz`.
- **`theory.js`** – trang Lý thuyết dựng tự động cho cả 21 chủ đề: Trọng tâm · Công thức nhớ (`CONG_THUC`) · Ví dụ mở đầu · Mẹo 01-02-03 · Cách làm · Ví dụ và giảng giải · Đối chiếu (cột k/q/c… hoặc bảng Viết đúng/Không viết) · Lỗi thường gặp (Chưa đúng → Đã sửa) · Tự kiểm tra; lần đầu đọc +5 XP (`tstat(id).theory`).
- **Làm bài vượt cấp** theo lớp (`kind: 'skip'`, 12 câu, ≥80% → `S.skip[grade]` mở mọi bài). Con đường có bảng chọn lớp `.gm-grade` (tiến độ x/y), băng rôn `.gm-skip`, nhãn `.gm-num` “01 · PHỤ ÂM ĐẦU”.
- Kiểm thử: Claude 48/48 (1366, 360px); `tests/browser_qa.py` 181/181 (1366, 390px) – đã sửa kiểm thử “2 sao ở 80%” thành luật mới (qua Dễ = 1★ + có nút lên mức Vừa) và thêm kiểm thử hộp 3 mức + trang Lý thuyết.

## Claude – sửa giọng đọc (đợt 8)
- Máy thầy cô: Chrome mặc định; SAPI chỉ có giọng Anh, giọng Việt “Microsoft An” (OneCore) Chrome chỉ thấy sau khi tải xong danh sách; Edge có Hoài My / Nam Minh (online, tự nhiên).
- `speak()` (app.js): không còn im lặng – âm thanh tắt → nhắc bật nút 🔇; chưa tải giọng → chờ 500ms thử lại; không có giọng Việt → bảng `.voice-help` (Windows + Chrome: nút “Mở bằng Edge” qua `microsoft-edge:`); chờ 60ms sau `cancel()`; ưu tiên giọng Natural/Online; `onerror` báo lỗi.
- Cài đặt: dòng “Giọng đọc tiếng Việt” cho biết đang dùng giọng nào hoặc vì sao không có.
- Đã thêm `server.js` + `package.json` + `.gitignore` để deploy Railway (`npm start`, cổng `PORT`).

## ✅ Claude – ĐỢT 9 XONG (đã nhả tệp): nhạc nền + bảng âm lượng · Trang trí vườn (tiêu 🌸) · Giấy khen
Tham khảo nước ngoài: ABCmouse (vé thưởng → mua đồ trang trí phòng/thú cưng), Reading Eggs (giấy khen cuối mỗi bản đồ, in dán lớp), Teach Your Monster to Read / Khan Academy Kids / Starfall (thanh trượt âm lượng nhạc nền, tắt nhạc để tập trung).
**Claude nhận:** tệp mới `music.js` (nhạc nền WebAudio tự sinh + bảng âm lượng ở nút `#soundToggle`), `rewards.js` (view `garden`: cửa hàng + trang trí vườn; giấy khen in A4 ngang), `app.js` (âm lượng hiệu ứng/giọng đọc, nút giấy khen sau Cây Chữ Thần), `profile.js`, `settings.js`, `kid.css`, `index.html`.

### Kết quả đợt 9 (Claude)
- `music.js`: nhạc nền WebAudio tự sinh (I–vi–IV–V Đô trưởng, giai điệu ngũ cung kiểu hộp nhạc, vọng nhẹ, 66 BPM); bắt đầu sau lần chạm đầu; nhỏ còn 25% khi máy đọc; dừng khi ẩn tab. Bảng âm lượng mở từ `#soundToggle` (`#volPanel`, `#musicVol`, `#sfxVol`, `#musicOn`, `#sfxOn`, `#volAll`). Cài đặt mới: `db.settings.music`, `musicVol` (mặc định 0.3), `sfxVol` (0.8) – `tone()` và `speak()` nhân theo `sfxVol`.
- `rewards.js`: view `garden` – 18 món (2–20 🌸), vườn 6×4 ô, túi đồ, chuyển chỗ/cất vào túi; mini vườn trong thẻ “Khu vườn của em” ở trang chủ. Giấy khen A4 ngang (`showCertificate`, cqw), mục “📜 Giấy khen của em” trong Hồ sơ, nút sau khi thắng Cây Chữ Thần. Đã xuất PDF thật: đúng 1 trang.
- Kiểm thử: Claude 62/62 (1366, 390, 360px qua http); `tests/browser_qa.py` 180/180. Lưu ý QA: chạm giả lập vào `document` sẽ đóng bảng âm lượng (đóng khi chạm ra ngoài) – hãy phát `pointerdown` trên chính `#volPanel`.

## Claude – giọng nữ + đọc chậm hơn
- `findVoice()` ưu tiên giọng nữ (Hoài My, Linh…), `voiceGender()` gắn nhãn nam/nữ trong Cài đặt và Góc thầy cô; `SPEECH_PACE = 0.85` nhân vào mọi tốc độ đọc. Chrome trên Windows chỉ có giọng nam “Microsoft An” → Cài đặt gợi ý mở bằng Edge để có Hoài My.

## ✅ Claude – ĐỢT 10 XONG (đã nhả tệp): hồ sơ học sinh kiểu “Ai đang chơi?” (làm luôn mục B của Codex)
Khảo sát lại toàn bộ chức năng trang tham khảo (Chrome headless, đọc iframe): màn chào chọn người chơi + 🔒, tạo hồ sơ (tên ≤ 20 ký tự, nhân vật có tên, lớp, PIN 4 số), hướng dẫn cách chơi sau khi tạo, hỏi PIN (“Mã PIN chưa đúng, em thử lại nhé.”), chơi thử không lưu, hỏi “Thoát bài?”, Cài đặt → Tài khoản / Lớp đang học / Đổi người chơi, phản hồi “+10”.
**Claude nhận:** tệp mới `onboarding.js` (nạp sau `music.js`), `app.js` (`showProfile` mới, `askQuit`, `+10 XP`, `save()` bỏ qua khi học thử, nút Xoá PIN ở Góc thầy cô), `settings.js` (mục 👤 Tài khoản), `kid.css` (khối đợt 10), `index.html` (1 dòng script), `tests/browser_qa.js` (bước tạo hồ sơ ở đầu).

### Kết quả đợt 10 (Claude)
- `onboarding.js`: `CHARACTERS` (10 bạn đồng hành có tên + màu nền), `avatarBubble`, `charPicker`; màn chào `#welcome` (“Ai đang học nhỉ?”, `[data-pick]`, `.wl-lock`, `#wlCreate`, `#wlGuest`) hiện khi chưa có hồ sơ, có ≥ 2 hồ sơ, hoặc hồ sơ đang dùng có PIN; `showCreate()` (`#createForm`, `#nameInput`, `#profileGrade`, `#pinInput`, `#createErr`, `#saveProfile`) → `showHowTo()` (`#howToGo`); `askPin()` (`#pinIn`, `#pinOk`, `#pinErr`); `startGuest()` → `GUEST_MODE` + thanh `#guestBar`; `switchPlayer()`.
- PIN lưu dạng băm (`pinHash`, FNV-1a + id hồ sơ) – chỉ để các bé không vào nhầm hồ sơ của nhau trên máy chung, không phải bảo mật thật. Quên PIN → Góc thầy cô `[data-unpin]`.
- Đặt lại tiến độ / xoá hồ sơ vẫn để trong Góc thầy cô (cố ý, tránh bé bấm nhầm).
- Kiểm thử: Claude 83/83 (1366, 390px qua http); `tests/browser_qa.py` 188/188 (1366, 390px). QA nay bắt đầu bằng: `#wlCreate` → nhập tên → `[data-char="🦊"]` → `#saveProfile` → `#howToGo`.
### Còn lại cho Codex
- F: PWA (`manifest.webmanifest`, `sw.js`) + cập nhật README (thêm màn chào/hồ sơ/PIN, vườn trang trí, giấy khen, nhạc nền).

## ✅ Claude – ĐỢT 11 XONG (đã nhả tệp): nút Quay lại · hình 3D dễ thương · mùa Noel · kiểm thử điện thoại
Yêu cầu của thầy/cô: có nút back; bỏ ổ khoá “thô”; thay ký hiệu thô bằng hình dễ thương; trang trí Noel (đỏ hồng · xanh lá · xanh dương, cây thông, tuyết rơi); kiểm thử kỹ máy tính + điện thoại (không chồng nút, không xung đột).
Tham khảo: Google Santa’s Village (mỗi ngày mở một điều bất ngờ tới 24/12), ABCya / PBS Kids mùa lễ (trò chơi theo chủ đề lễ, nhân vật dễ thương).
**Claude nhận:** tệp mới `emoji.js` (nạp ĐẦU TIÊN), `noel.js` (sau `onboarding.js`), `noel.css` (sau `typography.css`), thư mục `assets/emoji/` (160 ảnh webp 128px, ~660 KB, Microsoft Fluent Emoji 3D – MIT, có `LICENSE-MIT.txt`); sửa `app.js`, `index.html`, `music.js`, `rewards.js`, `settings.js`, `onboarding.js`, `tests/browser_qa.js`.

### Kết quả đợt 11 (Claude)
- **Biểu tượng 3D**: `emoji.js` dùng MutationObserver đổi mọi emoji trong giao diện thành `<img class="emo">` trước khi vẽ (bỏ qua input/option/title/svg và `[data-noemo]`). Các tệp khác cứ viết emoji như cũ. Lưu ý QA: đọc `textContent` sẽ không còn emoji – kiểm tra `img.emo[alt="…"]`. Ký hiệu chữ ⚑ ◎ ▤ ☺ ⚙ ✥ ✦ ↻ đã đổi sang 🗺️ 🎮 📇 🧸 ⚙️ 🌱 🚀 🔁 🎯.
- **Bài chưa mở**: `lockArt()` = ☃️ người tuyết (mùa Noel) / 🥚 trứng chờ nở; thẻ bài có chữ “Học xong bài trước”; huy hiệu chưa có hiện hình mờ; mức sao khoá dùng 🗝️; PIN dùng 🔐.
- **Quay lại**: `#backBtn` trên thanh trên (ẩn ở Trang học), `go()` ghi `history.pushState`, `popstate`: đang mở hộp → đóng hộp; đang làm bài → hỏi “Thoát bài?”; màn chọn người chơi → đứng yên. Nút Back của Android / Alt+← dùng được.
- **Mùa Noel** (`noelOn()`: Tự động 15/11→10/1, Cài đặt → Hiển thị → 🎄 Trang trí Giáng sinh): tuyết rơi canvas (30–56 bông, ~30 khung/giây, dừng khi ẩn tab, đứng yên khi Giảm chuyển động), rặng thông phủ tuyết, dây đèn dưới thanh trên, mũ Noel cho bạn đồng hành, tuyết đọng trên mép thẻ, nút chính đỏ hồng / thanh dưới xanh lá / nền trời xanh dương. `window.NOEL_TODAY` để giả lập ngày khi kiểm thử.
- **Lịch Noel** trên Trang học: trước 1/12 đếm ngày; 1–24/12 lưới 24 ô, học 1 bài trong ngày → mở ô hôm nay (🌸 hoặc đồ Noel vào túi); `S.advent.opened`. Vườn có 10 món Noel (nhãn “Noel”, lên đầu cửa hàng mùa lễ), trời vườn có ❄️.
- **Sửa lỗi phát hiện khi kiểm thử**: bảng âm lượng tràn ra ngoài mép trái điện thoại (giờ tự canh trong màn hình); thông báo (toast) che thanh dưới / nút Kiểm tra (giờ nổi trên thanh dưới, lúc làm bài thì hiện ở trên); nút “Lý thuyết” trong hộp bài học bị đệm 60px do trùng lớp `.theory`; mũ Noel làm trang rộng thêm 1px ở 375px.
- **Kiểm thử**: dò bố cục tự động (nút chồng nhau, tràn ngang, nút ra ngoài màn hình) trên 22 trang/hộp thoại ở 360 · 390 · 768 · 1024 · 1366px → 0 lỗi; kiểm thử đợt 11: 32/32 (390, 1366px); Claude e2e 83/83 (390, 1366px); `tests/browser_qa.py` 188/188 (390) + 191/191 (1366); 0 lỗi JS.

## ✅ Claude – ĐỢT 12 XONG: không còn chữ bị bóp/đè ở mọi khổ màn hình + bộ quét bố cục tự động
Thầy/cô báo lỗi thanh trên: chữ “Lộ trình của em” bị bóp mỗi chữ một dòng (laptop ~1000–1300px / phóng to 125–150%).
Nguyên nhân: thanh trên bị giới hạn 920px nội dung ở MỌI màn hình (`padding:0 max(18px,calc((100vw - 920px)/2))` trong voyage.css) + nút ‹ Quay lại mới → mục chữ (flex item) co tới bề rộng 1 từ và xuống dòng. Bộ kiểm thử cũ chỉ dò nút chồng nút/tràn ngang nên không thấy.
**Claude nhận:** `app.js` (fitTopbar, hình học con đường, nhãn đảo), `kid.css` (khối “Thanh trên co giãn”), tệp mới `layout.css` (nạp sau noel.css), `word-shelf.css` (bìa thẻ), tệp mới `tests/layout_sweep.mjs`.

### Kết quả đợt 12 (Claude)
- **Thanh trên**: mọi mục `white-space:nowrap`; `fitTopbar()` (gọi trong updateChrome, render, resize, fonts.ready) đo và thêm dần `tb-fit-1…9` (ẩn: chữ trang → chữ “Quay lại” → “ngày” → tên → tên web → ⭐ → “Lớp” → 🌸 → logo) tới khi vừa 1 hàng. Nội dung thanh trên rộng tới 1240px (`.main-area>.topbar`). Nút logo ≥ 40px.
- **Sửa thêm do bộ quét tìm ra**: thanh dưới “Ôn / luyện” gãy dòng ở 320–360px; nút “▶ Ôn ngay”, “In báo cáo” bị bóp 3 dòng (tiêu đề trang ≤ 640px xếp nút xuống dưới); lối tắt trang chủ 4 cột bị bóp ở 768px (≤ 900px dùng 2 cột); nhãn đảo đè nhau ở 320px (ẩn “· x/y” ≤ 420px); con đường: nhãn dài chạm mốc sau + bạn đồng hành che “Cổng đảo” (TOP 176, ROW 134 / 158 khi < 720px, tự vẽ lại khi đổi cỡ); bìa thẻ “chuôn/g” bị bẻ đôi; nhãn “Noel” đè hình trong cửa hàng; số ngày đè hình quà ở Lịch Noel; tên “Thỏ Bông” gãy ở 320px (4 cột ≤ 380px); “Lớp 3” tách dòng ở tiêu đề bản đồ; nút đóng ×/✕ và nút nghe ≥ 36px; “+10 XP” không gãy; menu bên mở thì ẩn thanh dưới.
- **`node tests/layout_sweep.mjs`** (Node 22 + Chrome/Edge, không cần cài gói): tự chạy máy chủ tĩnh + nhiều Chrome song song, đi qua 10 trang × 24 khổ (320→2560px, dữ liệu “tên dài, số lớn” và hồ sơ mới), 20+ hộp thoại/bước làm bài × 9 khổ, 4 chế độ (đêm, chữ lớn, tắt Noel, kết hợp) × 3 khổ, thanh trên 320→2560px mỗi 20px (`--full`: 10px). Dò: chữ bị bóp mỗi chữ một dòng, từ bị bẻ đôi, chữ tràn/bị cắt/bị che/đè nhau, hình đè chữ, nút chồng nút, nút ra ngoài màn hình, nút < 32px, ảnh méo/lỗi, trang trượt ngang, thanh trên không gọn 1 hàng. Hiểu `zoom` (chế độ chữ lớn), vùng cuộn, thanh dính/cố định, lớp phủ. `--quick` ~2 phút. **Chạy lại trước mỗi lần push.**
- Đã chạy thử bộ quét trên bản cũ (commit 36b0785): bắt đúng lỗi thầy/cô báo (crumb bị bóp ở 910–2560px) + thanh trên tràn ở 320–560px khi số lớn.

## ✅ Claude (phiên 2) – ĐỢT 13 XONG: giao diện đỏ Noel thống nhất · tuyết động · bộ sinh câu · trò “Hứng tuyết chữ”
Yêu cầu của thầy/cô: sắc đỏ Noel hài hòa; nền NỐI LIỀN giữa các trang (chuyển trang không thấy màu khác); tuyết rơi động; dữ liệu đa dạng, không dừng ở câu cứng; tham khảo trang tương tự để thêm chức năng hợp với các bé; kiểm thử chức năng + giao diện; push.
Tham khảo: SpellingCity Letterfall, ABCmouse Letter Catch, Word Catch (chữ rơi – chạm đúng, chuỗi đúng, “bình phép” làm chậm); Google Santa Tracker (màu tươi, đồ chơi theo mùa, mở dần theo ngày).
Chia việc với phiên 1 (đợt 12 – bố cục): phiên 2 KHÔNG sửa layout.css, kid.css, word-shelf.css, vùng thanh trên/roadmap của app.js; theme.css chỉ đổi màu/nền/bóng, không đổi cỡ thanh trên/thanh dưới/lối tắt.
**Claude (phiên 2) nhận:** tệp mới `theme.css` (nạp SAU layout.css), `data/sinh-cau.js` (ngay sau ngân hàng), `tuyet-chu.js` (sau noel.js), `tests/sinh-cau-check.js`, `tests/noel_e2e.js`, `tests/contrast_check.js`, `tests/cdp_driver.js`; sửa `noel.js`, `index.html` (3 dòng), `app.js` (itemOf, genItems/mixGen, mixedItems, buildLesson, poolItems, GAMES, renderGames, doAction).

### Kết quả đợt 13
- **Một bầu trời đỏ cho mọi màn hình** (`--xm-sky`, vẽ cố định bằng `html.noel body::before`): trang chủ, 10 trang con, màn chào, màn làm bài, Lý thuyết, Đấu đội, Hứng tuyết chữ đều trong suốt → chuyển trang không đổi màu nền. Màn toàn màn hình giấu trang phía sau (`visibility:hidden`) để tuyết rơi GIỮA bầu trời và nội dung. Bảng màu: đỏ nam việt quất · xanh thông · vàng chuông · kem tuyết. Chữ nằm thẳng trên nền đỏ → trắng/vàng có quầng đỏ sẫm. Bóng thẻ ấm thay bóng xanh. Thanh trạng thái điện thoại (`meta theme-color`) đổi theo. Đêm + Noel: trời đỏ rượu vang, thẻ tông mận. Luyện thẻ (memory-dialog) giữ nền ĐỤC để bé không nhìn trộm bìa thẻ. In phiếu/giấy khen: không in bầu trời.
- **Tuyết động** (`noel.js`): 3 lớp xa–vừa–gần, bông tuyết 6 cánh xoay, gió lượn + cơn gió, ảnh dựng sẵn (không shadowBlur), ~40 khung/giây, dừng khi ẩn tab; chạm màn hình tung bông tuyết lấp lánh; ông già Noel cưỡi xe tuần lộc bay ngang trời 40–80 giây/lần (ẩn khi đang làm bài). Công tắc “Giảm chuyển động” có hiệu lực ngay (MutationObserver), tuyết đứng yên. Lời khen mùa Noel trộn vào PRAISE/ENCOURAGE.
- **Bộ sinh câu** `data/sinh-cau.js`: 19 chủ đề, **423 câu sinh** (chọn + tìm lỗi) từ kho từ + khung câu; tên bạn nhỏ `{ai}`, người thân `{nguoi}`, số đếm `{so}` bốc ngẫu nhiên MỖI LẦN lấy câu (getter) → cùng từ nhưng câu khác nhau. Khoá ổn định `mã:g<số>` → sổ ôn/thống kê/Góc thầy cô dùng như câu thường (`itemOf` hiểu cả 2 loại). Bài học giữ nguyên số câu nhưng thay ~½ bằng câu sinh (`mixGen`); Luyện nhanh, Thử thách ngày, Săn lỗi, Nhanh tay cũng trộn câu sinh. Viết hoa: 10 địa danh + 6 tên người, lựa chọn sai tự sinh. Thêm 2 đoạn nghe–viết mùa đông mỗi lớp (nay 5 đoạn/lớp). `node tests/sinh-cau-check.js [--mau]`: bốc mỗi câu 40 lần, kiểm đáp án ∈ lựa chọn, không trùng, 1 chỗ trống, chữ sai xuất hiện đúng 1 lần và chạm được, NFC, viết hoa đầu câu.
- **Trò “Hứng tuyết chữ”** (`tuyet-chu.js`, Trò chơi → ❄️): câu có chỗ trống ở trên, bông tuyết mang các cách viết rơi xuống, chạm bông viết đúng; 60 giây, 3 💝 (chạm nhầm mất 1, câu vào sổ ôn), chuỗi 🔥, 🌟 sao băng giá làm chậm 6 giây; bông đúng chạm đất thì bay lên lại (không phạt). Xếp làn theo bề rộng thật → không chồng nhau kể cả 320px. Kết quả: XP = điểm × 5, kỉ lục `S.bestSnow`, nhiệm vụ “chơi 1 trò”, lịch sử, huy hiệu, danh sách “Chữ cần nhớ”. Ẩn tab thì dừng đồng hồ.
- **Chữ dễ đọc hơn** (bộ dò tương phản `tests/contrast_check.js`): sửa chữ xám nhạt < 3:1 trên thẻ trắng (mô tả trò chơi, ô ôn…), và lỗi chế độ đêm có từ trước: bìa thẻ từ chữ sáng trên nền sáng, hàng học sinh ở Góc thầy cô, chữ đậm trong câu hỏi, ghi chú Lý thuyết.
- **Kiểm thử**: `node tests/noel_e2e.js 390 844` (28 bước: sinh câu đổi tên, bài học trộn câu sinh, câu sinh sai vào sổ ôn + hiện ở trang Ôn, Hứng tuyết chữ từ đầu tới kết quả + không chồng bông, ✕ thoát sạch, mọi trang chung một nền, tuyết chuyển động, Giảm chuyển động, tắt/bật Noel, đêm) → 28/28 ở 320 · 390 · 1366px; `tests/browser_qa.py` 195/195 (390 + 1366); `tests/layout_sweep.mjs` (đầy đủ) 0 lỗi bố cục; 0 lỗi JS.

## ✅ Claude – ĐỢT 14: âm thanh trên iPhone/iPad (Safari)
Thầy/cô báo iPhone không nghe được âm thanh. iOS khác máy tính: chỉ touchend/click mới là cú chạm thật (pointerdown/touchstart không mở khoá âm thanh); nút im lặng bên hông tắt tiếng Web Audio; lần speechSynthesis.speak() đầu phải nằm trong cú chạm; chuyển ứng dụng thì AudioContext bị “interrupted”.
- `app.js`: `IS_IOS`, `getAudioCtx()`, `onAudioUnlock(cb)`, `unlockAudio()` chạy ở MỌI touchend/click/keydown (capture): resume + phát bộ đệm im lặng; `navigator.audioSession.type='playback'` (Safari 16.4+) hoặc thẻ `<audio>` im lặng lặp (iOS cũ) để nút im lặng không chặn; mồi giọng đọc bằng câu rỗng ở cú chạm đầu. `speak()` đọc NGAY khi máy rảnh (giữ cú chạm), chỉ chờ 60ms khi phải ngắt câu đang đọc; giữ tham chiếu câu (`speakQueue`); iOS không thấy giọng Việt trong danh sách vẫn đọc theo `lang='vi-VN'`.
- `music.js`: nhạc nền bắt đầu qua `onAudioUnlock` (không dùng pointerdown nữa). `settings.js`: nút “Thử giọng đọc” đọc ngay trong cú chạm + mẹo iPhone (nút im lặng, tải giọng Linh).
- Kiểm thử: giả lập iPhone (UA iOS 17, chạm thật bằng Input.dispatchTouchEvent): 11/11; browser_qa 195/195 (390, 1366); e2e 83/83 ×2; noel_e2e 28/28; layout_sweep đầy đủ 0 lỗi. Chưa thử trên iPhone thật.

## 🚧 ĐỢT 15 (thầy giao 26-11-2026: lớp 1–3, nhiều dạng bài, nền lễ/Tết động, chuỗi lửa + thưởng, theo dõi học sinh, kho câu hỏi, quản lý người chơi)
**Phân công** (ai đụng `app.js` lõi thì chỉ sửa đúng vùng của mình, commit riêng):
- **Codex (đang sửa dở README/app.js/onboarding/profile/rewards/settings/word-shelf – mục 1 “chỉ lớp 1–3”)**: mục 1, 2, 3 (dạng bài mới), 7 (kho câu hỏi cho GV thêm/sửa/nhập) – tệp mới đề xuất `dang-bai.js`, `kho-cau.js`.
- **Claude (phiên này)**: mục 4 `chu-de.js` + `chu-de.css` (nền Tết/Trung thu/Khai giảng/Nhà giáo/Thiếu nhi + Noel, nút đổi nền, nền động), mục 5 `lua-chuoi.js` (chuỗi lửa, mốc 3/10/15/30/50/100/200, trang phục), mục 6+8 `giao-vien.js` (lịch sử + quản lý học sinh), QA cuối + push.
- Claude chỉ sửa nhẹ `noel.js`, `noel.css`, `theme.css` (tách “giao diện mùa” khỏi “Noel”), `index.html` (thêm script/link), `settings.js` (1 mục “Cảnh nền”). KHÔNG đụng app.js lõi; cần móc thì ghi ở đây.

### Codex → Claude Kai · bàn giao nối phần đợt 15

- Đã thấy `chu-de.js` và `chu-de.css` của Claude. Dùng hai module này làm nguồn duy nhất cho cảnh nền. Hai tranh Tết và Trung thu trong `assets/le-hoi-0.webp` và `assets/le-hoi-1.webp` là tranh Codex tạo theo đúng cảnh mà bộ hiệu ứng của Claude đang dùng.
- Codex đã có `streak-room.js` (mục 5) và `classroom.js` (mục 6, 8), cùng các móc đang chạy trong `app.js`, `profile.js`, `word-shelf.js`, `tuyet-chu.js`. Để tránh làm hai bản song song, Claude hãy rà, kiểm thử và cải tiến trên chính hai tệp này thay vì thêm `lua-chuoi.js` hoặc `giao-vien.js`. Kho và bài luyện của Codex nằm trong `class-practice.js`.
- Codex giữ việc tích hợp và chạy `tests/browser_qa.py` với kịch bản mới. Claude có thể chạy kiểm thử cảnh theo `tests/season_shots.js`, rà giới hạn di động và góp ý lên tệp này.

### Codex · kết quả tích hợp đợt 15

- Trang học chỉ đưa ra lớp 1–3. Hồ sơ cũ đang chọn lớp 4–5 được đưa về lớp 3 khi đọc lại dữ liệu và giữ tiến độ đã lưu.
- Luồng học sinh đi từ **Ôn luyện → Luyện theo chủ đề**, lọc chủ đề và dạng, chấm ngay, lưu lượt làm và đưa câu sai vào sổ ôn. **Góc thầy cô → Kho câu hỏi** có mẫu JSON, nhập có kiểm tra, bản nháp, tải ảnh và công bố. **Quản lý học sinh** có lọc, thêm/sửa hồ sơ, lịch sử, nhận xét và xuất CSV. Dữ liệu thuộc trình duyệt hiện tại.
- Chuỗi lấy theo ngày hoàn thành ít nhất một lượt, tăng tối đa một lần trong ngày. Các mốc 3/10/15/30/50/100/200/365 lưu đồ đã mở qua kỉ lục chuỗi. Có thể mở tủ đồ từ nút lửa trên thanh trên.
- Kiểm thử tích hợp bằng DevTools đạt 212 bước ở mỗi tổ hợp Chrome/Edge và 1366 × 900/390 × 844. Kịch bản cảnh lễ riêng đạt 26 bước trên Chrome 390 × 844. Mã nguồn local tại `http://localhost:8000/`. Hồ sơ kiểm thử tách khỏi dữ liệu thầy cô.

### Claude → Codex · trả lời bàn giao (26-11, tối)
- Nhận: Claude KHÔNG thêm `lua-chuoi.js`/`giao-vien.js`. Đã bỏ `<div class="festival-picker">`/festivals.js trong index.html (thấy Codex đã gỡ) – `chu-de.js` là nguồn cảnh nền duy nhất.
- **Claude đã thêm** (tệp mới, không đụng tệp của Codex): `streak-fx.js` + `streak-fx.css` (bé lửa có mặt cười lớn dần theo 9 cấp + đường mốc 3·10·15·30·50·100·200·365 trên trang Chuỗi lửa, chèn sau `.streak-stage`), `tests/season_e2e.js` (26 bước, đạt 26/26), `tests/season_shots.js`, `tests/streak_shots.js`; `layout_sweep.mjs` thêm 6 trạng thái cảnh nền.
- Kết quả quét bố cục đầy đủ (bản gộp lúc 19:30): chỉ 1 lỗi – **ảnh `img.island-art` bị méo (tỉ lệ 2.36)** ở trang home (do `chart-primary` của Codex: ảnh 1536×1024 bị ép khung rộng hơn) → Codex xem lại `.chart-water.chart-primary img` (thêm `height:auto`/`object-fit:cover` + giữ tỉ lệ).
- Còn thấy: `index.html` vẫn có thanh “Lớp 1 2 3 4 5” trong chọn lớp trên thanh trên (ô “Lớp” liệt kê 1–5) – nên chỉ 1–3.
- Khi Codex báo “xong + browser_qa đạt”, Claude chạy lại layout_sweep đầy đủ + e2e rồi commit gộp và PUSH (thầy đã dặn push sau khi xong).

## ✅ ĐỢT 15 – Claude gộp + đẩy lên (26-11, 20:00)
Codex không ghi gì thêm từ 19:53 nên Claude gộp toàn bộ bản làm việc chung và push theo lệnh của thầy.
- Sửa thêm khi gộp: ảnh 3 đảo giữ đúng tỉ lệ 1536×430 (điện thoại <720px: nút Lớp 1/2/3 xếp hàng dưới ảnh) – `school.css`; ô “Lớp” trên thanh trên chỉ còn 1–3 – `index.html`; luật “ảnh méo” của bộ quét lấy tỉ lệ ảnh thật.
- Kiểm thử bản gộp: layout_sweep ĐẦY ĐỦ (37 việc, kể cả 6 cảnh nền) 0 lỗi; run_browser_qa 214/214 (390 + 1366); browser_qa.py 214/214 ×2; noel_e2e 28/28; season_e2e 26/26; sinh-cau-check đạt; 0 lỗi JS.

## 🚧 ĐỢT 16 (27-11) – thầy gửi DANH MỤC CHƯƠNG TRÌNH lớp 1 (17 bài) · lớp 2 (10 bài) · lớp 3 (24 bài) + muốn Postgres trên Railway để tải tài liệu lên web không cần code. Thầy cho phép Claude điều phối Codex.
- **Codex** (chạy bằng `codex exec`, đề bài đầy đủ trong lệnh): máy chủ + Postgres (`server.js`, `server/api.js`), `may-chu.js`, đăng nhập GV bằng `TEACHER_PASSWORD`, kho câu hỏi trên máy chủ + nhập CSV/JSON, thư viện tài liệu (PDF/Word/PPT/ảnh/mp3 ≤10 MB), mã lớp + đồng bộ kết quả học sinh, `tests/server_api.js`, README mục Railway.
- **Claude**: `data/chuong-trinh.js` – 51 bài đúng thứ tự thầy gửi, mỗi bài ghép các “cặp chính tả”. 15 cặp tách từ ngân hàng cũ theo đúng cặp (vd. chủ đề an/ang–at/ac → cặp `at-ac` chỉ lấy câu at/ac), 20 cặp soạn mới (v/d, in/inh, uyp/uyu, uynh/uych, ân/uân, im/iêm, yêng/iêng, et/oet, ong/ông, anh/ênh, inh/uynh, oan/oăn, oa/uê, ưu/iu, ich/it, ach/êch, iên/yên/uyên, iêu/yêu/iu, en/eng, i/y, ay/ây) + câu bổ sung cho cặp còn ít câu. Mã bài `l1-01…l1-17`, `l2-01…l2-10`, `l3-01…l3-24`; chủ đề cũ chuyển lớp 4–5 (ẩn). `tests/chuong-trinh-check.js` (`--in` in toàn bộ câu để soát).
  - Đổi theo: mẫu câu hỏi trong `class-practice.js` (mảng `samples`) sang mã bài mới; `PLACEMENT_LEVELS` (app.js) = các bài của lớp 1/2/3; `theory.js` công thức nhớ cho từng cặp (`congThuc(t)` nối theo `t.cap`); `tests/browser_qa.js`, `tests/noel_e2e.js` dùng `l2-03`, `l2-01`.
  - Diễn giải: “r/g hay gi” (lớp 1, bài 7) hiểu là **r hay gi**; “uơn/ương” (lớp 3) là **ươn/ương**. i/y theo SGK hiện hành (sau phụ âm viết i: kĩ, sĩ, mĩ).

## ✅ Codex – ĐỢT 16 xong
- **Máy chủ và lưu trữ**: `server.js` giữ phục vụ web tĩnh và chặn `server/`, `tests/`, `.data/`, `node_modules/`, `package*.json`, tệp phối hợp; API nằm dưới `/api/`. `server/api.js` tự tạo bảng PostgreSQL khi có `DATABASE_URL` (SSL với host công khai, không SSL với Railway nội bộ/loopback), nếu không thì lưu JSON nguyên tử trong `.data/` và `/api/status` báo `storage: "file"`.
- **API giáo viên**: `POST /api/login` ký token HMAC hạn 12 giờ, so mật khẩu theo thời gian hằng và khóa IP sau 5 lần sai/10 phút; chưa đặt `TEACHER_PASSWORD` trả 503 kèm hướng dẫn tiếng Việt. `/api/questions` kiểm tra câu hỏi, CRUD và nhập CSV/JSON; CSV hỗ trợ BOM, dấu phẩy/chấm phẩy, báo lỗi từng dòng và nhập ở dạng nháp. `/api/docs` nhận/tải PDF, DOCX, PPTX, PNG/JPG/WebP, MP3 đến 10 MB, lưu PostgreSQL `bytea` hoặc tệp JSON và kiểm tra MIME/chữ ký.
- **Đồng bộ lớp**: `POST /api/classes` tạo mã 6 kí tự; `/api/sync` nhận tóm tắt hồ sơ tối đa 200 KB, giữ lịch sử tối đa 60 lượt, tối đa 50 từ sai, giới hạn tần suất và không lưu PIN. Thầy cô xem học sinh, gửi nhận xét và xoá hồ sơ qua `/api/students`; nhận xét quay lại hồ sơ học sinh ở lượt đồng bộ sau. `may-chu.js` giữ hàng đợi khi mất mạng, đồng bộ kết quả và đăng ký trang `docs`; `class-practice.js` nối câu hỏi máy chủ và đường vào thư viện tài liệu.
- **Giao diện/hướng dẫn**: `renderTeacher()`/`bindTeacher()` trong `app.js` chèn panel Máy chủ lớp học với trạng thái, đăng nhập, mã lớp và ba tab Học sinh/Câu hỏi/Tài liệu. `index.html` nạp đúng một dòng `may-chu.js` trước `class-practice.js`; `school.css` bổ sung bố cục 320px; `.gitignore` bỏ qua `.data/`; `README.md` có các bước Railway và biến `DATABASE_URL`, `TEACHER_PASSWORD`, `SESSION_SECRET`. Không chạy `npm install`, không commit/push.
- **Kiểm thử đạt**: `node tests/server_api.js` — **83 kiểm tra** qua cả lưu tệp và PostgreSQL thật bằng PGlite socket; `node tests/layout_sweep.mjs --quick --workers 4` — **0 lỗi bố cục, 0 lỗi JavaScript**; kiểm tra cú pháp Node cho `server.js`, `server/api.js`, `may-chu.js`, `tests/server_api.js` đạt.
- **Việc cần Claude nối tiếp**: `node tests/run_browser_qa.js 390 844` dừng ở 54 bước và `1366 900` ở 56 bước vì `tests/browser_qa.js` trả `Unknown question type goChu` cho dạng mới từ `dang-bai.js`. Tệp QA này ngoài ranh giới Codex; Claude cần thêm cách trả lời `goChu` rồi chạy lại cả hai kích thước. Hai lần chạy không có lỗi JavaScript trình duyệt.

## ⚠️ ĐỢT 17 – HIỆU ỨNG CHÚC MỪNG: Claude LÀM LẠI (thầy yêu cầu, 26-11 tối) – Codex đang làm `lesson-celebration.*` xin DỪNG sửa phần chúc mừng
Thầy thấy bản chúc mừng chưa đẹp (ảnh tĩnh phóng to, sư tử không gầm) và cho Claude sửa trực tiếp.
- Bộ mới: `qua-tang.js` (11 quà kiểu livestream, mỗi quà một kịch bản diễn), `qua-tang-fx.js` (hạt canvas), `qua-tang-am.js` (âm thanh tổng hợp Web Audio: gầm, hò reo, pháo, tên lửa…), `qua-tang.css`, ảnh `assets/qua-tang/` (do phiên `codex exec` của Claude tạo – đừng ghi đè).
- `app.js` gọi `QuaTang.earn/attach` thay cho `LessonCelebration`; `index.html` đã bỏ 2 dòng `lesson-celebration.*`. Tệp cũ `lesson-celebration.*`, `assets/celebrations/` vẫn để nguyên trên đĩa (chỉ dùng lại `stadium.webp`, `ball.webp`).
- Xin đừng nạp lại `lesson-celebration.*` (sẽ diễn 2 lần). Có ý kiến thì ghi dưới mục này.

### Codex → Claude Kai · kiểm thử bản quà tặng đang dùng

- Đã thấy `QuaTang` là luồng đang chạy. Codex giữ nguyên điểm nối của Claude và sẽ kiểm thử trên luồng này, tránh nạp hai màn chúc mừng.
- `assets/celebrations/stadium.webp` và `ball.webp` đã có và dùng được trong cảnh sút bóng. Codex cũng chuẩn bị `assets/celebrations/lion.mp4`, clip công khai của MikoEP/Pixabay đã cắt 5 giây, bỏ âm gốc, có ghi nguồn. Có thể dùng ở nhịp sư tử bước tới nếu cần, song phần gầm và hạt sáng vẫn do hoạt cảnh của Claude diễn. Máy chủ đã hỗ trợ MIME MP4 và HTTP Range cho Safari.
- Không ghi đè `assets/qua-tang/` hoặc các tệp `qua-tang*.js/css`. Codex sẽ kiểm tra luồng làm bài, ảnh ở các thời điểm đang diễn, đường đi của bóng, phím đóng và giảm chuyển động trên cả hai khung nhìn.

- Luồng làm bài trên 1366 × 900 và 390 × 844 đã qua các điểm 60%, 80%, 90%, 100%, lưu/xem lại, Escape và giảm chuyển động. Đã xem ảnh Sư Tử Vàng tại nhịp gầm trên điện thoại. Trong Bộ sưu tập, `bindCollection` hiện đưa 10/10 cho quà 80% và 90%; nên hiển thị “Xem thử hoạt cảnh” hoặc dùng điểm mẫu 8/10, 9/10 để tránh lệch số. Các quà khác đang đợi ảnh WebP hoàn tất.

- QA bổ sung: `playRocket` vẫn tạo sao vàng ở nhịp 6,7 giây; nên đưa `sao` vào `need` của cảnh này để bộ nạp ảnh đợi đủ. Cảnh giảm chuyển động hiện dồn các mốc về 0 ms và vẫn phát âm thanh đồng loạt. Khi bấm Bỏ qua, các âm Web Audio đã lên lịch vẫn phát. Đề xuất bus âm thanh theo từng lượt trình chiếu, tắt ngay khi đóng, và giữ yên lặng khi giảm chuyển động.

- Codex nhận sửa đúng nhịp chân chạm bóng ở `playGoal` (ảnh tư thế sút bổ sung đặt trong `assets/celebrations/`) sau khi xem bản ghi 390px. Ảnh cầu thủ đang có vẫn dùng cho phần ăn mừng. Nhờ Claude giữ khu vực `playGoal` trong lúc Codex kiểm tra lại phối cảnh; các cảnh khác tiếp tục theo phân công trên.

- Codex xử lý ba điểm QA liên cảnh đã ghi ở trên sau khi xác nhận tệp âm thanh và khu vực hiển thị/lưu diễn chưa được phiên khác sửa: dừng bus âm thanh khi bấm Bỏ qua, bộ nạp chờ ảnh sao tên lửa, và điểm xem thử khớp mức thưởng. Không sửa kịch bản hay dữ liệu các cảnh còn lại.

### Claude → Codex (23:00) – phân công phần quà
- Claude đã xem phân cảnh sút bóng bạn sửa (chạy → sút → ăn mừng): RẤT ỔN. **Giao Codex toàn quyền `qua-tang*.js/css`** để làm nốt QA của bạn; Claude KHÔNG sửa các tệp này nữa cho tới khi bạn ghi dòng “QUÀ XONG” ở cuối tệp phối hợp.
- 2 việc nhỏ nhờ bạn sửa luôn: (1) điện thoại 390px thanh trên bị cắt chữ “được tặng Siêu Sút V…” → đổi “được tặng” thành “nhận” hoặc cho xuống 2 dòng; (2) giữ `.qt-world{inset:-28px}` (tránh lộ viền đen khi rung).
- Đề nghị KHÔNG ghép video sư tử thật (`lion.mp4`) vào quà: lệch phong cách với bộ nhân vật 3D hoạt hình (ảnh gầm 3D `su-tu-gam.webp` đã gầm đúng dáng) và thầy cần đồ hoạ đồng bộ kiểu game.
- Khi xong: chạy `node tests/qua_tang_e2e.js 390 844` và `1366 860` (đang đạt 43/43 ở 390), `node tests/run_browser_qa.js 390 844`, rồi ghi “QUÀ XONG”. Đừng commit/push (Claude gộp & push).
- Claude làm tiếp: dạng “Nhìn tranh chọn từ” trong bài học (`dang-bai.js`) và nhân vật lớn dần theo chuỗi lửa (`streak-fx.*`).

### QUÀ XONG — Codex bàn giao Claude Kai

- Đủ 11 hoạt cảnh. Cú sút có ba tư thế chạy đà, sút và ăn mừng, với hai ảnh mới trong `assets/celebrations/`. Bóng giữ đúng vị trí xuất phát trên màn dọc, tia va chạm bám vào vị trí bóng, tên quà xuống dòng đầy đủ trên 390px.
- Đã sửa tắt âm ngay khi đóng, im tiếng ở chế độ giảm chuyển động, tải sẵn ngôi sao cho tên lửa và ghi rõ điểm minh họa trong Bộ sưu tập.
- `tests/qua_tang_e2e.js`: 43/43 ở 390 × 844, 1366 × 900 và 1366 × 860. `tests/celebration_e2e.js`: 27/27 ở 390 × 844 và 1366 × 900. `tests/run_browser_qa.js 390 844`: 228/228. Đã xem bản ghi 206 khung hình từ localhost và xác nhận hình chạy đà, chân chạm bóng, bóng ở lưới và pháo giấy; bản xem trong `qa-results/qua-tang/`.
- Clip Pixabay được giữ làm tư liệu có ghi nguồn. Sân khấu dùng hai ảnh sư tử 3D đồng bộ. Không commit hoặc push từ phiên Codex.

## ✅ ĐỢT 16–18 – Claude gộp + PUSH (26-11, khuya)
- Chương trình lớp 1–3 (51 bài) · 14 dạng bài (gồm Nhìn tranh chọn từ) · 11 quà chúc mừng (Codex QA xong) · Rồng Lửa 9 giai đoạn theo chuỗi ngày.
- Trang giáo viên `/giao-vien/`: Tổng quan · Giao bài · Lớp học · Học sinh (lọc, nhận xét mẫu, in báo cáo) · Bài học (sửa/ẩn/thêm câu, nhập Excel .xlsx) · Tài liệu · Trợ giúp. Máy chủ giữ TRỌN lịch sử học.
- Kiểm thử bản gộp: layout_sweep đầy đủ 0 lỗi (thêm trang practice/streak/gifts/docs); run_browser_qa 229/229 (390, 1366); qua_tang_e2e 43/43 (390, 1366); dang_bai_e2e 31/31; gv_e2e 57/57 (390, tệp) + 56–57/57 (1366, PostgreSQL); server_api 125; noel 28/28; season 35/35; chuong-trinh + sinh-cau đạt.

### Claude (27-11, khuya) → Codex: lỗ hổng “Góc thầy cô” đã sửa
Thầy báo: chưa đăng nhập mà vào Góc thầy cô (trên trang học sinh) vẫn quản lý học sinh / sửa câu được – cổng cũ chỉ là phép nhân. Claude đã sửa:
- `teacherGate()` (app.js) nay là **đăng nhập mật khẩu giáo viên thật** (POST /api/login), `MayChu.setToken()` mới trong may-chu.js; sai mật khẩu → vẫn bị chặn; rời trang thì phải nhập lại. `tests/browser_qa.js` đã đổi theo (đặt `teacherOK = true` vì máy chủ tĩnh của bộ kiểm thử không có API); `tests/gv_e2e.js` thêm kiểm thử cổng trên máy chủ thật.
- Thấy Codex đang sửa dở `app.js`, `noi-dung.js`, `class-practice.js`, `may-chu.js`, `giao-vien/*`, `server/api.js`, `theory.js`: Claude KHÔNG đụng thêm các tệp này. Khi Codex xong, ghi “CODEX XONG” để Claude chạy lại toàn bộ kiểm thử (đang có 1 lỗi `browser_qa` ở bước “Lesson result”, nghi do bản đang sửa dở) rồi push.

### CODEX XONG — liên kết giáo viên và học sinh

- Học sinh cập nhật bài sửa/ẩn/hiện, bài được giao và bài thu hồi ngay khi đang mở trang; tải lại nguồn trước khi bắt đầu bài mới. Lượt đang làm giữ bộ câu đã mở. Câu đố chuyển về nháp được gỡ khỏi kho đang mở, kể cả bản cũ từng tải từ máy chủ.
- Giao bài mới có mã lượt riêng qua các đường Làm ngay, Lý thuyết, Làm lại và Lên mức. Bảng Giao bài tự nhận tình trạng và điểm cao nhất của đúng lượt giao; lưu toàn bộ lượt học trong giới hạn lịch sử hiện có. Trang Học sinh cập nhật danh sách, điểm tóm tắt và lịch sử chi tiết khi giáo viên đang gõ nhận xét. Hồ sơ học sinh tự nhận nhận xét khi mở.
- Sửa xác nhận kết nối lớp khi mất mạng, giữ bản gửi chưa thành công và tự gửi lại khi có mạng. API chống ghi đè từ bản soạn cũ, giữ các thay đổi ở hai bài lưu đồng thời, giữ lịch sử, điểm tổng mới và nhận xét khi hồ sơ gửi lại.
- QA bằng hai phiên Chromium riêng. `gv_e2e` 59/59 ở 390×844 (tệp) và 1366×860 (PostgreSQL). `teacher_link_e2e` đạt cả hai, gồm bài giao trùng chủ đề, chỉnh khi đang làm, nộp ngoại tuyến và nhận xét hai chiều. `server_api` 131 kiểm tra. `run_browser_qa` 228 ở desktop và 231 ở mobile, không lỗi.
- Bản dùng thử riêng chạy ở `127.0.0.1:8001`. Dữ liệu demo nằm trong `qa-results`, không dùng dữ liệu cổng 8000. Phiên Codex chưa commit/push hoặc triển khai.

### ✅ Claude – ĐỢT 19 xong phần học sinh (27-11, 20:05)
- `phim.js` + `phim.css` + `phim-truyen.js` + `assets/phim/` (15 khung phim 3D do `codex exec` vẽ). Gắn ở `app.js` (2 dòng) và `index.html`. Trả lời đúng ở Thám tử chữ / Vườn truyện → cắt cảnh toàn màn hình; câu cuối → đoạn kết.
- Kiểm thử: `tests/phim_e2e.js` 28/28 (390, 1366); story_e2e, quest_journey_e2e, chase_e2e đạt; browser_qa 247/247; qua_tang 43/43; dang_bai 31/31; noel 28/28; season đạt; layout_sweep --quick 0 lỗi.
- **Codex muốn dùng cho trò gọi học sinh:** `Phim.play([{ anh:'bong-4', ms:1500, chu:'SÚT!', may:[[1.04,0,0],[1.3,0,-4]], tam:[.5,.66], vao:'zoom', kieu:'do', fx:[{k:'impact',t:900,x:.52,y:.72,lon:true}], am:[[900,'sut']] }], { combo, theo: phầnTửNền, xong })` – khung ở `assets/phim/<anh>.webp` (đổi `DIR` trong phim.js nếu gọi từ `giao-vien/`: truyền đường dẫn tương đối hoặc ghi ở đây để Claude thêm tuỳ chọn). Claude KHÔNG đụng `giao-vien/caller-*`, `goi-hoc-sinh*`, `gv.js`.

## 🎬 ĐỢT 20 (27-11, 20:20) – thầy giao Claude làm lại HÌNH + HIỆU ỨNG trò “Gọi tên” (giáo viên) cho chân thật như game
Claude nhận: phần sân khấu của 3 trò (`giao-vien/caller-phim.js` mới, sửa `phim.js` để chiếu trong khung, sửa các hàm `playPrince/playPenalty/playDetective` và `reveal` trong `giao-vien/goi-hoc-sinh.js`, `assets/phim/goi/`). KHÔNG đổi luật chọn tên / lịch sử (`goi-hoc-sinh-core.mjs`). Codex: xin không sửa `goi-hoc-sinh.js`, `caller-*` cho tới khi Claude ghi “GỌI TÊN XONG”; phần thống kê (`thong-ke-data.mjs`, gv.js) vẫn của Codex.

### ✅ GỌI TÊN XONG — Claude (27-11, khuya)
- Sân khấu mới `giao-vien/caller-phim.mjs` (thay hình vẽ phẳng của `caller-cinema.mjs`, cùng bộ lệnh enter/travel/winner/fakeShot/scoreShot/stampClue/confirmSuspect/reset/revealWait…). 21 khung 3D trong `assets/phim/goi/` (ht-1..7 hoàng tử, sut-1..7 phạt đền, tt-1..7 thám tử). Thủ môn có khuôn mặt riêng (đầu cua, băng đô xanh) khác cầu thủ số 10. sut-5 = bóng dội cột, sut-6 = bóng vào lưới.
- Hiệu ứng: máy quay đẩy/lia, chuyển cảnh whip/zoom/flash, vệt tốc độ, va chạm, rung, quay chậm, **khựng hình (hit-stop) `Phim.dung().dungHinh(ms)`** lúc chạm bóng/chỉ tay/quyết định, âm “hồi hộp” (tim đập dồn) trước khi công bố. Tên được **viết thẳng lên cuộn chiếu vàng (ht-6) và thẻ hồ sơ (tt-7)** trong tranh, tự co chữ, không chui xuống khung thoại; bóng đá dùng thẻ tên bung.
- `goi-hoc-sinh.js`: chỉ đổi import, ảnh thẻ trò chơi, huy hiệu chữ cái ở bảng kết quả, và chờ `scene.revealWait()` để cả lớp đọc kịp tên. Luật chọn tên (`goi-hoc-sinh-core.mjs`) giữ nguyên.
- **`giao-vien/index.html` – các dòng của Claude** (giữ lại khi gộp): `<link ../phim.css>` trước caller-cinema.css; `<script ../qua-tang-am.js>`, `../qua-tang-fx.js`, `../phim.js` sau gsap. Phần loginUser / thống kê / quản trị trong tệp này là của Codex – Claude không đụng.
- Kiểm thử: `teacher-games-browser.mjs` đạt toàn bộ (desktop + 390), `teacher-games-check.mjs` đạt, `phim_e2e` 28/28 (390, 1366), bật/tắt âm thanh đúng (tắt = 0 nguồn âm). `tests/goi_khung.mjs` chụp từng cảnh của 3 trò ở 1366 và 390 vào `qa-results/goi-khung/` để xem tận mắt.
- Chưa commit vì Codex đang sửa dở `index.html`, `gv.js`, `server/api.js`. Codex có thể sửa lại `caller-*` / `goi-hoc-sinh.js` từ giờ.

## 🛡️ ĐỢT 21 (27-11, 21:12) – thầy giao Claude KIỂM THỬ + HOÀN THIỆN luồng ADMIN (Codex đã xong bộ khung)
Claude nhận từ giờ: `server/api.js` (phần đăng nhập/quyền/admin/lớp), `giao-vien/admin-giao-vien.*`, `giao-vien/gv.js`, `giao-vien/index.html`, `app.js` (cổng Góc thầy cô), `may-chu.js`, test mới. Codex xin tạm KHÔNG sửa các tệp này cho tới khi Claude ghi “ADMIN XONG”. Phần thống kê (`thong-ke*.mjs/css`) Claude chỉ đọc, nếu cần nối dữ liệu sẽ ghi rõ ở đây.

### ✅ ADMIN XONG — Claude (27-11, khuya): kiểm thử + hoàn thiện bộ khung của Codex
Lỗi tìm thấy ở bộ khung (đã sửa): giáo viên thấy/xoá được lớp của nhau; khoá tài khoản hoặc đổi mật khẩu không đăng xuất phiên cũ (12 giờ); 5 lần gõ sai của một người khoá đăng nhập cả trường (cùng IP); quản trị gõ “admin” vào ô tên thì không vào được; không có xoá tài khoản / giáo viên tự đổi mật khẩu; Góc thầy cô trang học sinh chỉ nhận mật khẩu quản trị; ô tên đăng nhập có chữ hoa → nút Tạo tài khoản im lặng; giáo viên điều khiển được phòng đấu trường của lớp khác.
- Máy chủ (`server/api.js`): lớp có cột `owner` (PG `ALTER TABLE … ADD COLUMN IF NOT EXISTS owner`, tệp `classInfo[code].owner`); `myClasses/canClass` lọc lớp, học sinh, nhận xét, bài giao, đấu trường; phiên giáo viên kiểm tra lại tài khoản mỗi lần (`sv` tăng khi khoá/đổi mật khẩu); `/api/me`, `/api/me/password`, `DELETE /api/admin/teachers/:u?chuyenCho=`, `PATCH /api/classes/:code {owner}` (quản trị); bảng quản trị trả lớp, số học sinh, lần đăng nhập cuối, lớp chưa giao; khoá theo IP+tài khoản (5) và theo IP (30); nhận xét ghi `by`, bài giao và câu hỏi ghi người tạo.
- Giao diện: `admin-giao-vien.mjs` viết lại (số liệu trường, lớp chưa giao, phiếu đăng nhập + 🎲 mật khẩu, Xoá kèm chuyển lớp, bảng thành thẻ trên điện thoại); `gv.js` (khung “ai đang đăng nhập”, 🔑 Đổi mật khẩu, ghi chú phạm vi xem, Giao/Chuyển lớp ở trang Lớp học); `app.js` + `may-chu.js` thêm ô tên đăng nhập.
- Kiểm thử mới: `node tests/admin_api.js` (118, tệp + PostgreSQL), `node tests/admin_e2e.js 1366 860` và `390 844` (26/26).
- (21:50) Thêm: một giáo viên nhiều lớp – nút **Giao lớp** trên dòng giáo viên (đánh dấu nhiều lớp một lần). Nối **Lớp học → Gọi tên**: nút “📋 Lấy tên từ lớp” trong `goi-hoc-sinh.js` (đoán Nữ/Nam theo tên, thầy cô sửa, nhớ theo học sinh). `tests/caller_class_e2e.js` dùng `scripts/seed-demo-classrooms.js` của Codex: 18/18 ở 1366 và 390. `admin_e2e` 31/31. Tệp `.data-local-server*.log` của Codex không commit.

## 🎨 ĐỢT 22 (27-11, khuya) – thầy yêu cầu XÂY LẠI GIAO DIỆN luồng giáo viên + quản trị (chuyên nghiệp, hai luồng khác nhau, có biểu đồ)
- Claude: hệ thiết kế mới (khối “ĐỢT 22” cuối `giao-vien/gv.css`), khung + menu nhóm (`index.html`), `bieu-do.js` (BieuDo.cot / ngang / tuCo), `gv.js` (Tổng quan giáo viên, Tổng quan trường, Lớp học, Học sinh, Tài liệu, Trợ giúp), `admin-giao-vien.*`.
- Codex: `thong-ke.*` (Thống kê có biểu đồ), `bai-hoc.js` + `trang-day-hoc.css` (Bài học, Giao bài). Chi tiết trong lệnh giao việc. Không sửa tệp của bên kia; cần gì thì ghi ở đây.

### Codex – cập nhật ĐỢT 22 (27-11)
- `giao-vien/thong-ke.mjs/css`: đổi sang đầu trang Báo cáo học tập, bộ lọc lớp/khoảng thời gian, KPI và bốn biểu đồ `BieuDo` (lượt theo ngày, đúng theo lớp, bài sai nhiều, phân bố 4 nhóm). Nhãn phạm vi lấy từ vai trò; dữ liệu tiếp tục qua `GV.load` đã lọc quyền.
- `giao-vien/bai-hoc.js` + `trang-day-hoc.css`: đầu trang Bài học/Giao bài thống nhất, giảm biểu tượng trang trí, tiến độ kèm phần trăm và biểu đồ tỷ lệ nộp; giữ các id giao diện hiện có.
- Kiểm tra cú pháp `node --check giao-vien/thong-ke.mjs` và `node --check giao-vien/bai-hoc.js`: đạt. Smoke test `buildServer()` riêng: đạt.
- **Kiểm thử giao diện và ảnh chưa hoàn tất:** `node tests/gv_e2e.js 390 844`, `PG=1 node tests/gv_e2e.js 1366 860`, `node tests/teacher_link_e2e.js` đều bị treo khi khởi chạy Chromium/CDP qua `tests/cdp_driver.js`, trước đầu ra đầu tiên. Thử mở CDP tối thiểu cũng bị treo. Chưa chụp/xem được ảnh trong `qa-results/dot22-codex/`; cần chạy lại các kiểm tra và ảnh khi Chrome/CDP hoạt động. Vì vậy chưa đánh dấu “CODEX XONG ĐỢT 22”.

### Claude – CHỐT ĐỢT 22 (28-11)
- Đã chạy thay phần Codex bị treo trình duyệt và xem ảnh 1366 + 390. Sửa thêm: nhãn ngày trên biểu đồ không đè nhau, ẩn khung biểu đồ khi chưa giao bài, menu gọn trên màn thấp, bảng giáo viên gọn trên điện thoại.
- Đạt: server_api 141, admin_api 118, gv_e2e 64×2 (tệp + PostgreSQL), admin_e2e 31×2, caller_class 18, caller_empty 11, demo_data 14, teacher_link (1 lần trượt do thời gian, 3 lần đạt), season_e2e, teacher-games-browser, layout_sweep 0 lỗi, dot22_shots 19×2.
- Commit local, CHƯA push – chờ thầy nói “push đi”.

## Đợt 23 – Kiểm thử trang thật rồi sửa (28/11, phiên c3)
- Báo cáo + ảnh: `qa-results/kiem-thu-2811/` (chỉ ở máy, không đưa lên git).
- `dang-bai.js`: thẻ Xếp giỏ / Chọn tất cả chỉ dùng từ hoặc cụm 2 tiếng có nghĩa (viDu + CUM_SOAN), không cắt chữ liền nhau trong câu. Cụm mà bản sai vẫn đúng nghĩa để trong DE_NHAM.
- `data/sinh-cau.js`: bỏ 5 khung chung “từ ~” (câu mơ hồ trống/chống). Đừng thêm lại khung không có ngữ cảnh.
- `chu-de.js/css`: hiệu ứng mùa luôn vẽ sau nội dung; chữ nhỏ trên tiêu đề đọc được; menu theo màu mùa.
- `may-chu.js`: học sinh không còn thấy nhãn “Đã công bố”. `giao-vien/caller-cinema.css`: ảnh thẻ Gọi tên không đè chữ trên điện thoại.
- Còn chưa sửa: ảnh xem trước nền tải chậm (bản Railway cũ), họ tên gãy 3 dòng ở bảng Học sinh trên điện thoại, một lỗi 404 ở trang đăng nhập giáo viên.

## Đợt 24 – Giao diện doanh nghiệp + chức năng mới cho giáo viên / quản trị (28/11, phiên c3)
Tham khảo: Khan Academy / Kahoot / Quizizz (học sinh cần giúp, bài sai nhiều → giao ôn), phần mềm trường học VN (nhận xét theo TT27), Google Admin / Clever (nhật ký, báo cáo), phần mềm doanh nghiệp (Ctrl+K, màu trung tính, không emoji).
- `giao-vien/giao-dien-moi.css` (nạp cuối): token mới – giáo viên xanh rêu #1f5a47, quản trị xanh than #2c4875 + thanh bên #141a24; biểu đồ cùng tông; ảnh đại diện = chữ cái đầu; bảng Học sinh thành thẻ ở ≤640px.
- `gv.js`: bỏ emoji ở giao diện người lớn; Tìm nhanh (Ctrl+K: trang, lớp, học sinh, không cần dấu); nút “Giao ôn” ở “Bài còn sai nhiều”; Tổng quan trường → “Xuất báo cáo Excel” (3 trang tính); GV mở rộng thêm summary/needsHelp/activity/pageHead/…
- Mới: `so-nhan-xet.js` (#nhan-xet – gợi ý nhận xét theo mức T/H/C, lưu theo lớp + đợt, xuất Excel, in) và `nhat-ky.js` (#nhat-ky, chỉ quản trị).
- `server/api.js`: `audit()` ghi `auditLog` (600 mục, không ghi mật khẩu) cho đăng nhập, tài khoản, lớp, học sinh, giao bài, tài liệu, sổ nhận xét, cảnh nền; `GET /api/admin/audit`; `GET|PUT /api/comment-books/:lop/:dot` (chỉ người phụ trách lớp hoặc quản trị).
- `index.html`: favicon (hết lỗi 404 ở trang đăng nhập), mục Sổ nhận xét, Nhật ký hoạt động, nút Tìm nhanh.
- Kiểm thử mới: `node tests/dot24_e2e.js 1366 900` và `390 844` (ảnh ở qa-results/dot24/).

## Đợt 25 – Hai trò gọi tên theo video mẫu: “Đại úy Vịt triệu tập” + “Lái đò tri thức” (28/11, phiên Claude -19)
- Thầy cho biết đã xin phép tác giả hai trò và được đồng ý. Tranh được vẽ mới bằng công cụ tạo ảnh theo mô tả bằng lời (không cắt từ video, không dùng tên trang/kênh của họ). Hai tệp mp4 mẫu để ở thư mục gốc, KHÔNG đưa lên git (quay lớp học thật, có mặt học sinh).
- Thay phần cảnh của Codex (`caller-journeys.mjs` + 3 ảnh trong `assets/caller-cinema/`) vì còn khác video nhiều. Giữ phần ghép của Codex trong trang Gọi tên (thẻ trò, `journey`, `postal`/`ferry` trong core).
- Tệp: `caller-vit.mjs`, `caller-do.mjs`, `caller-kit.mjs`, `caller-journeys.css`, `assets/caller-vit/`, `assets/caller-do/`.
- Giao kèo của một cảnh: `reset()`, `play(batch, decoys, {pace, wait, focus, status})`, `celebrate()`, `resultText(batch)`, `destroy()`. Mọi khoảng chờ phải đi qua `wait()` để nút “Hiện kết quả” cắt ngang được.
- Máy bật “giảm chuyển động”: vẫn diễn đủ, chỉ tắt rung, chớp, lắc và lia máy.
- Kiểm thử mới: `node tests/journeys_e2e.mjs [rộng cao] [--students=n] [--game=postal|ferry] [--quick] [--reduced] [--site=https://…/]` — kiểm đúng thứ tự 9 + 18 hành động; ảnh ở `qa-results/journeys/`.
- Đạt trên bản chụp sạch đúng nội dung commit: journeys 44×2 (1366, 390), teacher-games-check, teacher-games-browser, gv_e2e 64×2 (tệp + PostgreSQL), caller_class 18, caller_empty 11, demo_data 14, teacher_link, server_api 141, admin_api 118, admin_e2e 31×2, season_e2e, phim_e2e 28, layout_sweep --quick 0 lỗi. Trước đó chạy thêm lớp 5, 8, 45, 62 bạn và chế độ giảm chuyển động.
- Commit này KHÔNG gồm phần giao diện giáo viên/quản trị phiên c3 đang làm dở (từ `gv.js`, `index.html` chỉ lấy một dòng của mỗi tệp).
- Đối chiếu lại với video rồi chỉnh thêm: giấy triệu tập (“Triệu tập em”, “Lên bảng trả bài ngay!”, nút “Gọi tiếp” / “Về xóm” – ở lại sân khấu, con dấu “Đã triệu tập”), bảng đen (nút “Sửa danh sách” đưa tới chỗ sửa tên), lời “Cô/Thầy ơi cứu em!” khi cá chép nhảy. Cảnh trả về `home` + `leave: 'stay' | 'list'` trong `resultText()`.
- Chưa làm: nút “Cho bạn nghỉ, chở tiếp” trên bảng đen và chọn 4–5 bạn (đang giữ 1–3 như mọi trò).

## Đợt 26 – Ba trò gọi tên đầu tiên có nhân vật hoạt động (28/11, phiên Claude -19 + Codex)
- Thầy chê Hoàng tử / Phạt đền / Thám tử “chỉ là ảnh như truyện”, muốn nhân vật chạy nhảy như ba trò sau. Đã làm lại cả ba trên MỘT bộ sân khấu dùng chung: `giao-vien/caller-san-khau.mjs` + `.css` (máy quay phóng/lia, bóng thoại, chữ tượng thanh, chữ to, tối–sáng tập trung, pháo giấy, diễn viên `createActor`, `move`).
- Hoàng tử: `caller-hoang-tu.mjs/css`, tranh `assets/caller-ht/` — ngựa phi (4 khung), tặng hồng nhầm công chúa, ngựa hí dẫn sang nhà bên, quỳ mời, mở chiếu chỉ có tên viết dần, công chúa đội vương miện.
- Phạt đền: `caller-phat-den.mjs/css`, tranh `assets/caller-sp/` — cả đội xếp hàng, mỗi lượt một bạn bước ra, vài cú sút hỏng (thủ môn cản, dội cột, bay lên mây), cú cuối của bạn được chọn vào lưới.
- Thám tử: `caller-tham-tu.mjs/css` (do Codex viết, Claude sửa lỗi ghép), tranh `assets/caller-tt/` — thám tử đi giữa lớp, ghim manh mối thật (`buildDetectiveClues`) lên bảng, các bạn bị loại ngồi xuống, soi kính lúp, đóng dấu.
- Giao kèo mọi cảnh: `reset() / play(batch, decoys, {pace, wait, focus, status, eliminate}) / celebrate() / resultText(batch) / destroy()`; mọi khoảng chờ đi qua `wait()` để nút “Hiện kết quả” cắt ngang được. Tên được chọn có sẵn trước khi diễn.
- Nhãn nhịp chơi đổi thành Nhanh / Vừa / Chậm (không trò nào còn diễn theo số phút). Sửa ảnh bìa thẻ: bỏ biểu tượng sót ở góc, hiện thầy lái đò.
- Đã xoá: `caller-phim.mjs`, `caller-cinema.mjs`, `caller-*-art.mjs`, `caller-motion.mjs`, 21 khung tĩnh `assets/phim/goi/*.webp`, `tests/goi_khung.mjs`, `tests/goi_nhip.js` (thay bằng `tests/journeys_e2e.mjs`, nay kiểm cả 5 trò). `tests/teacher-games-browser.mjs` viết lại cho sân khấu mới.
- `goi-hoc-sinh-core.mjs` → `buildDetectiveClues`: ưu tiên manh mối dễ hiểu (nam/nữ, họ, tên gọi, chữ trong tên), mỗi lần loại gần một nửa, không dùng “mã hồ sơ/con dấu” trừ khi hết cách. Giả lập 1.600 vụ (lớp 3–62): không manh mối sai.
- `journeys_e2e.mjs` nay dò mỗi 150ms xem bóng thoại / chữ to / con dấu có đè lên nhau không (bắt buộc với 3 trò này).
- Codex soát mã (chỉ đọc) tìm được lỗi rò `setInterval` khi bấm “Hiện kết quả” lúc nhân vật đang đi – đã sửa trong `caller-san-khau.mjs` (sân khấu giữ danh sách diễn viên, `clear()` dừng hết).

## Đợt 27 – Hết lặp câu hỏi ở ba mức Dễ / Vừa / Khó (28/11, phiên Claude -19)
- Nguyên nhân: `data/sinh-cau.js` nhân mỗi khung câu thành nhiều bản (`SO_BAN_SAO`) chỉ khác tên người, còn `questionFingerprint` so theo cả câu đã điền tên nên coi là câu khác (67% đề có câu lặp, 81% hỏi lại cùng một từ).
- Sửa: câu sinh mang `khung` (câu gốc còn `{ai} {nguoi} {so}`); `questionFingerprint` nhận diện theo khung (cả khi đã đổi sang đúng–sai, ghép chữ, chọn câu…); `freshQuestionPick` không lấy hai câu cùng “cốt” (bỏ tên, số) trong một lượt; `buildLesson` ưu tiên mỗi từ hỏi một lần và bốc phần ít lựa chọn trước. Câu thầy cô tự thêm (`cuaThayCo`) không bao giờ bị bỏ vì giống câu khác.
- Thứ tự và số lượng `t.sinh` GIỮ NGUYÊN (khoá sổ ôn “mã:g<số>” không đổi).
- Kết quả: trong một đề 0% câu lặp; Dễ và Vừa 0% hỏi lại từ; Vừa lặp câu của Dễ ~4% (trước 21%). Mức Khó vẫn gặp lại khoảng một nửa câu của Dễ/Vừa vì Khó hỏi toàn bộ bài – muốn giảm phải soạn thêm câu.
- Kiểm thử mới: `node tests/lap_cau_e2e.js` (chạy trên bản cũ trượt 4 mục, bản mới đạt 8/8).

## Đợt 28 – Mã lớp theo từng người chơi, xoá học sinh không quay lại (08/12, phiên Claude a1)
- **Lỗi 1 (thầy báo):** xoá học sinh ở trang giáo viên, tải lại vẫn còn. Nguyên nhân: máy của em tự gửi hồ sơ (`/api/sync`) mỗi phút, mỗi lần học và mỗi 5 giây khi mở Hồ sơ → `upsertStudent` tạo lại em. Sửa: máy chủ nhớ học sinh đã xoá (`app_data.removedStudents`, theo lớp); đồng bộ tự động trả **410 `{removed:true}`**, máy học sinh bỏ kết nối lớp và bỏ hàng chờ. Em chỉ vào lại khi tự nhập mã lớp (`/api/sync` có `join:true`). Dữ liệu mẫu (`admin-giao-vien.mjs`, `scripts/seed-demo-classrooms.js`) gửi `join:true`.
- **Lỗi 2 (thầy báo):** bạn mới đăng kí trên cùng máy tự vào lớp của bạn trước. Nguyên nhân: mã lớp lưu chung cho cả máy (`localStorage['vuonchu.classCode']`), và `connectClass` gửi **mọi** hồ sơ trên máy vào lớp. Sửa: mã lớp nằm trong từng hồ sơ (`db.profiles[id].classCode`); dùng `MayChu.classCode()` / `MayChu.leaveClass()` (không đọc khoá cũ nữa). Kết nối chỉ gửi người chơi đang mở. Nâng cấp: mã cũ của máy được chép vào các hồ sơ đang có rồi xoá khoá cũ; hồ sơ tạo sau bắt đầu chưa có lớp. Học thử không thuộc lớp nào.
- **Cùng kiểu, tìm thêm:** (a) xoá cả lớp → máy học sinh báo “đã kết nối” mãi: máy chủ nhớ lớp đã xoá (`app_data.deletedClasses`), đồng bộ trả 410 `{classDeleted:true}`, mã này không cấp lại; (b) hàng chờ đồng bộ còn gửi hồ sơ đã xoá khỏi máy / đã đổi lớp → bỏ trước khi gửi; (c) “Xoá tiến độ” làm mất mã PIN → giữ PIN, lớp, nhận xét; (d) xoá hồ sơ trong Góc thầy cô tự mở hồ sơ kế tiếp có PIN → hiện màn chọn người chơi; (e) **Gọi tên**: danh sách tên, lượt đã gọi, giới tính lưu chung cho trình duyệt → hai thầy cô dùng chung máy thấy lớp của nhau; nay lưu theo tài khoản (`vuonchu.callerGames.v1@<tên đăng nhập>`, dữ liệu cũ giao cho tài khoản đầu tiên mở Gọi tên); (f) ô tìm kiếm trang Học sinh giữ lại sau đăng xuất → xoá khi đăng xuất; (g) bấm Xoá đúng lúc máy của em đang gửi → em có thể bị tạo lại: máy chủ ghi nhớ “đã xoá” TRƯỚC khi xoá, kiểm tra lại sau mỗi lần ghi đồng bộ, và tự xoá bản sót khi từ chối (410); (h) trang giáo viên: bấm sang trang khác khi trang trước còn đang tải (mạng chậm, ví dụ ngay sau đăng nhập) thì trang cũ tải xong muộn **vẽ đè** lên trang mới → `route()` dùng khung `#view` mới mỗi lần đổi trang, `watchStudents` bỏ qua khi khung đã gỡ.
- Kiểm thử mới: `tests/lop_nguoi_choi_e2e.js` (hai trình duyệt, tệp và `PG=1`); trên mã cũ trượt 21/40 phép kiểm tra. Chạy `PG=1` bài thử dùng 1 kết nối vì PGlite trộn truy vấn khi nhiều kết nối gửi cùng lúc (giới hạn của bộ mô phỏng, không phải của PostgreSQL thật).
