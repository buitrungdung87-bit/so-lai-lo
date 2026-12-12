# Sổ Lãi Lỗ

Phần mềm nhỏ dùng cá nhân để:
- ghi **tiền vào (nạp)** và **tiền ra (rút)** hằng ngày của trò chơi;
- xem **lãi / lỗ** theo ngày, theo tháng, cả năm, có biểu đồ;
- lưu **ảnh bảng kết quả** hằng ngày, phần mềm **tự đọc bảng**, tính **lô tô (2 số cuối)** và **thống kê 60 ngày**;
- **dọn ảnh cũ hơn 12 tháng** bằng một nút bấm;
- xuất **Excel**, sao lưu và khôi phục dữ liệu.

Chạy được trên **máy tính Windows** và **iPhone / iPad**. Không cần cài đặt.

Dữ liệu lưu trên máy bạn. Nếu bật **đồng bộ** (tùy chọn), **số liệu** được gửi lên kho Supabase riêng của bạn để các máy liên thông; **ảnh không gửi đi đâu** và được đọc số ngay trên máy.

---

## 1. Dùng trên iPhone / iPad

1. Mở **Safari** và vào địa chỉ: `https://buitrungdung87-bit.github.io/so-lai-lo/`
2. Bấm nút **Chia sẻ** (ô vuông có mũi tên lên), chọn **Thêm vào MH chính**, rồi bấm **Thêm**.
3. Từ đó luôn mở bằng biểu tượng **Sổ Lãi Lỗ** ngoài màn hình chính.
   - Mở theo cách này, phần mềm chạy toàn màn hình như ứng dụng thật.
   - iPhone **không tự xóa dữ liệu** của ứng dụng mở từ màn hình chính. Nếu mở bằng Safari thường, iPhone có thể xóa dữ liệu khi lâu ngày không dùng.
   - Sau lần mở đầu, phần mềm vẫn chạy được khi **không có mạng**.

## 2. Dùng trên máy tính Windows

**Cách 1: dùng địa chỉ web (giống iPhone).** Mở Edge, vào địa chỉ ở trên. Để có biểu tượng riêng: bấm dấu **⋯**, chọn **Ứng dụng → Cài đặt trang web này dưới dạng ứng dụng**.

**Cách 2: tải về máy (giống phần mềm Quản lý Văn Bản).**
1. Trên trang GitHub của kho, bấm nút xanh **Code**, chọn **Download ZIP**, rồi giải nén.
2. Nhấp đúp **`TAO-BIEU-TUONG-DESKTOP.bat`** (làm một lần). Ngoài Desktop sẽ có biểu tượng **Sổ Lãi Lỗ**.
   - Nếu Windows hiện cảnh báo, bấm **More info** rồi **Run anyway**.
3. Mỗi lần dùng: nhấp đúp biểu tượng đó.

> Chọn **một** trong hai cách và dùng cố định. Dữ liệu của cách 1 và cách 2 là **riêng nhau**, dù cùng một máy.

## 3. Cách dùng

### Sổ Nạp Rút
Phần trên: tổng hợp theo **tháng**. Phần dưới: tổng hợp theo **năm** (12 tháng, bấm tên tháng để xem chi tiết).
- **Giới hạn lỗ tháng:** gõ mức lỗ tối đa bạn chấp nhận trong tháng. Khi lỗ đạt 80% phần mềm nhắc, chạm mức thì khung chuyển đỏ. Mức này đồng bộ giữa các máy.
- Chọn **Tiền vào (nạp)** hoặc **Tiền ra (rút)**, chọn ngày, gõ số tiền, bấm **Lưu**. Ô số tiền tự thêm dấu chấm.
- **Lãi / lỗ = tiền ra − tiền vào.**
- Dùng nút **‹ ›** để chuyển tháng. Biểu đồ hiện lãi (xanh) và lỗ (đỏ) từng ngày, đường đen là cộng dồn trong tháng.
- Mỗi giao dịch có nút **Sửa** và **Xóa**.

### Bảng XS Ngày
**1. Tải ảnh bảng lên:** chọn **Ngày của ảnh**, bấm **Chọn ảnh/tệp** (chọn được nhiều ảnh một lúc). Phần mềm lưu ảnh và tự đọc bảng kết quả.
- Lần đầu đọc ảnh cần **có mạng** để tải bộ đọc số (khoảng 10 MB). Những lần sau không cần mạng.
- Phần mềm cố đọc ngày ở dòng tiêu đề ảnh. Nếu ngày đó khác ngày bạn chọn, phần mềm hỏi lưu theo ngày nào. Không đọc được ngày thì lấy ngày bạn chọn.
- Ngày đã có kết quả mà tải thêm ảnh, phần mềm hỏi có thay không.

**Nhập nhanh nhiều ngày** (trong mục 1, bấm để mở): trên máy tính mở trang sổ kết quả, ví dụ `ketqua16.net/so-ket-qua-truyen-thong/60`, bấm Ctrl + A, Ctrl + C, dán vào ô, bấm **Đọc dữ liệu**. Phần mềm tách từng ngày, đọc 8 giải (số dính liền cũng tách được, bỏ qua Mã ĐB), kiểm tra chéo với bảng Lô tô của trang, báo ngày nào mới / đã có / lỗi, rồi bấm **Lưu**.

**2. Diễn giải nội dung ảnh:** đầu mục có dòng cho biết dữ liệu cũ nhất, mới nhất, còn thiếu ngày nào, kèm **lịch dữ liệu** (xanh = đã có, viền đỏ = còn thiếu; bấm ngày để xem). Gồm 2 bảng, chọn ngày bằng nút **‹ ›**:
- **Bảng kết quả:** Đặc biệt, Giải nhất đến Giải bảy (27 số). Dòng **Mã ĐB** trên ảnh luôn được bỏ qua. Ô nào đọc sai hoặc còn trống, bấm vào ô đó để sửa hoặc tự gõ; sửa xong tự lưu. Không có ảnh thì gõ tay cả bảng cũng được.
- **Lô tô (2 số cuối):** tự tính từ bảng kết quả, xếp theo **Đầu** và **Đuôi**.

**3. Thống kê & Tra soát:** tính trong **60 ngày** gần nhất, đến ngày ở ô **Tính đến ngày** (mặc định hôm nay):
- **Số bất kỳ:** gõ số 2 chữ số (00–99), phần mềm cho biết đã ra bao nhiêu lần và những ngày nào.
- **Các số đã ra từ 05 lần trở lên:** số lần ghi trong ngoặc, ví dụ `31 (6)`.
- **Các số chưa ra** trong 60 ngày.
- **Các số ĐB đã ra từ 03 lần trở lên** (2 số cuối giải Đặc biệt), trong ngoặc là các ngày ra, ví dụ `23 (07/12; 20/11; 02/11)`.
- **Các số ĐB chưa ra**, trong ngoặc là số ngày đã chưa ra, ví dụ `45 (75)`; số chưa ra lâu nhất xếp trước. Số chưa từng có trong dữ liệu đã nhập ghi `(trên N)`.
- Một số ra 2 lần trong cùng một ngày thì tính 2 lần. Nếu chưa đủ 60 ngày dữ liệu, phần mềm ghi rõ đang có bao nhiêu ngày.

**Thống kê theo nhóm** (cuối mục 3): số ĐB theo 15 Bộ trong 30 ngày (đỏ = nổ dày từ 5 lần), Chạm & Tổng của số ĐB (số lần, số ngày chưa ra), và thống kê theo thứ trong tuần.

**4. Tín hiệu từ bảng số:** lấy từ **cả tuần gần nhất**, chia 3 phần A/ B/ C/: ngày vừa ra (trọng số ×1,5), giải ĐB Chủ Nhật gần nhất (×1,5, nuôi hết tuần sau), các ngày khác (còn khung ×1, hết khung ×0,5). Phần mềm tự quét bảng 27 giải theo Chương II, IV của Cẩm nang (trục ĐB – G1, kẹp săm, Giải Nhì vắt chéo, tứ quý, lộc trong bọc, Giải Sáu đầu 0, G7 đối xứng, khóa bảng, 4 góc, đầu/đuôi câm, bạc nhớ, cầu Chủ Nhật, càng Đề, Lô 3 càng), ghi rõ dựa vào giải nào, báo số nào, khung mấy ngày.

**5. Dự Báo Tổng Hợp Theo Cẩm Nang** (các mục 4–7 luôn dự báo cho ngày liền sau **ngày gần nhất đã có kết quả**, tính đến ngày đang chọn ở mục 2):
- **3 ô dàn Đề 8x / 7x / 6x** (mặc định 89 / 79 / 69 số, đổi được trong ô), lập từ 30 ngày theo dõi + lý thuyết: loại cứng Bộ nổ dày và số gan 150–250 ngày, rồi xếp theo tín hiệu còn hiệu lực. Mọi dãy số từ mục 4 trở xuống viết theo cú pháp `00,11,22,…` (3 càng: `373,473,…`) và có nút **Sao chép** riêng.
- **Đề** (ép dàn 12 số: dòng Cối 4 số và dòng Lót 8 số), **Đề 3 càng**, **Lô 2 số** (bạch thủ, song thủ), **Lô 3 càng** (dàn 8 số), và **công cụ Chạm × Tổng** với 2 chế độ: **Gộp – Chạm Tổng** (gộp, bỏ số trùng; Chạm 1 + Tổng 1 = 27 số) và **Giao – ép dàn**.
- Đây là tổng hợp theo lý thuyết, không làm tăng xác suất: dàn k số luôn có khoảng k% cơ hội.

**6. Dự Báo Tổng Hợp Theo Phần Mềm** (không dùng Cẩm nang): thống kê thuần trên dữ liệu đã nhập — kiểm tra độ công bằng của kết quả (toàn bộ dữ liệu), rồi theo từng hệ: Đề (10 số nóng, 10 số gan, Bộ nóng/gan nhất), Đề 3 càng (càng nóng/gan, ghép 8 số), Lô 2 số (bạch thủ, song thủ nóng, 10 lô gan), Lô 3 càng (8 số nóng). Mọi cách đều được đối chiếu ở mục 9.

**Mục 6 – 3 ô dàn Đề 8x / 7x / 6x theo phương pháp của phần mềm** (tần suất dài hạn 365 ngày trên cả 27 giải; mặc định 89 / 79 / 69 số).

**7. Dự Báo Tổng Hợp Theo Lý Thuyết Bổ Sung** (lớn dần theo bổ sung: E – tự áp dụng quy luật tìm được từ dàn người chơi khác; F – Dàn tự tạo: bạn tự chọn lý do loại số; G – ghi chú nhanh chờ Claude chuyển thành cách tính): 4 phương pháp ngoài Cẩm nang (giải thích ở thẻ Lý Thuyết XS → Lý thuyết bổ sung): A. Cầu Pascal, B. Cầu vị trí tự dò (cầu lô chạy nhiều ngày), C. Lô rơi từ Đề, D. Tần suất dài hạn. Đều được kiểm chứng ở mục 9.

**Phân tích dàn của người chơi khác** (thẻ Lý Thuyết XS): dán dàn lồng nhau 9x → 0x của một người chơi trong nhiều ngày; phần mềm tìm lý do họ loại số ở từng bước (Chạm, Tổng, Bộ, Kép, số ĐB / Giải Nhất hôm trước, lô về, gan, cầu Cẩm nang…) và lý do nào lặp lại qua nhiều ngày; cho biết Đề ngày đó trúng ở mức nào. Dữ liệu dán vào được lưu và đồng bộ.

**8. Tổng Hợp So Sánh 3 Dự Báo:** gom mọi số của mục 5, 6, 7 theo từng hệ (Đề, Đề 3 càng, Lô 2 số, Lô 3 càng); xếp theo số dự báo có mặt (3 → 2 → 1), rồi điểm (bạch thủ / cối 3 · song thủ / lót / nóng / càng chọn lọc 2 · nhóm phụ 1 · dàn rộng 0,25–1), rồi tần suất; có bảng xếp hạng đầy đủ và dàn Đề tổng hợp 4 / 12 / 6x / 7x / 8x. Kiểm chứng ở mục 9 (nút "Tính kiểm chứng mục 8").

**9. Kiểm chứng** (mục cuối): bấm **Tính kiểm chứng** để xem mỗi tín hiệu và mỗi dàn đã đúng bao nhiêu lần trên toàn bộ dữ liệu đã nhập (hoặc chọn 800 / 365 ngày gần nhất), so với chọn ngẫu nhiên cùng số lượng. Dòng nào tỷ lệ thật cao hơn ngẫu nhiên thì chữ đỏ, đậm; các dòng xếp theo tỷ lệ thật từ nhỏ đến lớn.

**Ảnh đã lưu & dọn ảnh cũ** (bấm để mở): xem lại ảnh, tìm theo số, nút **Xóa ảnh cũ hơn 12 tháng**. Dọn ảnh không làm mất bảng kết quả và thống kê.

### Lý Thuyết XS
- **Ảnh lý thuyết bổ sung:** tải ảnh chụp phương pháp, kinh nghiệm; phần mềm tự đọc chữ (sửa được, có nút Sao chép chữ), ảnh đồng bộ giữa các máy. Gửi ảnh cho Claude để chuyển thành cầu ở mục 7.
- **Tra cứu số:** gõ một số để biết số đó thuộc Chạm, Tổng, Chạm Tổng, Bộ, loại Kép nào, số lộn, bóng dương, bóng âm; kèm bảng tra Chạm Tổng, Kép, 15 Bộ.
- **File lý thuyết trên Google Drive:** trên Drive bấm **Chia sẻ → Sao chép đường liên kết**, dán vào ô **Đường dẫn file**, đặt tên, bấm **Thêm liên kết**. Từ đó bấm **Mở** là ra đúng bản mới nhất (cần mạng). Không cần để file công khai.
- **Ghi chú nhanh:** ghi ý hay bất cứ lúc nào; nút **Sao chép tất cả ghi chú** để dán gộp vào file trên Drive.
- **Bản sao để xem khi mất mạng:** chọn file Word (.docx), Excel (.xlsx) hoặc .txt; phần mềm đọc và lưu nội dung, xem và tìm chữ được khi không có mạng. Tải lại file cùng tên thì bản sao được thay bằng bản mới.
- Cả 3 phần đều đồng bộ giữa các máy. (Lần đầu cần chạy lại đoạn `supabase/cai-dat.sql` trong SQL Editor của Supabase.)

### Đồng bộ giữa các máy
- Vào thẻ **Sao Lưu**, khung **Đồng bộ giữa các máy**, nhập email và mật khẩu Supabase của bạn, bấm **Đăng nhập và bật đồng bộ**. Mỗi máy (điện thoại, iPad, máy tính) làm **một lần**.
- Từ đó **số liệu** (sổ nạp rút, bảng kết quả XS, thống kê) tự liên thông: nhập ở máy nào, máy khác mở lên đều thấy. Dưới tiêu đề có dòng nhỏ **● Đã đồng bộ lúc …**.
- **Ảnh không đồng bộ**: ảnh nằm ở máy đã tải lên. Bảng kết quả đọc từ ảnh thì có đồng bộ.
- Mất mạng vẫn nhập bình thường; có mạng lại phần mềm tự gửi lên.
- Nếu thấy báo *"Chưa kết nối được kho Supabase"* sau một thời gian dài không ai dùng: vào **supabase.com**, mở dự án, bấm **Restore**.
- Việc tự động trên GitHub (thẻ **Actions → Giữ kết nối Supabase**) "gõ cửa" kho khoảng 3 ngày một lần để kho không bị tạm ngưng.
- Cách tạo kho Supabase: xem file `supabase/HUONG-DAN.md`.

### Thời gian giữ ảnh
Trong thẻ **Bảng XS Ngày**, mở phần **Ảnh đã lưu & dọn ảnh cũ**: chọn **Giữ ảnh trong** 15 ngày / 30 ngày / 3 tháng / 12 tháng (mặc định 15 ngày). Nếu tích **Tự động xóa ảnh quá hạn**, mỗi lần mở phần mềm sẽ tự xóa ảnh cũ hơn mức đã chọn. Chỉ xóa ảnh: bảng kết quả, thống kê và sổ nạp rút giữ nguyên.

### Sao Lưu (quan trọng)
- **Sao lưu số liệu (nhẹ)**: chỉ số tiền, file rất nhỏ. Nên làm **mỗi tuần một lần**.
- **Sao lưu số liệu + ảnh**: kèm ảnh của năm đang xem, file lớn hơn. Nên làm trước khi dọn ảnh cũ.
- Trên iPhone, sau khi bấm sao lưu, chọn **Lưu vào Tệp** (iCloud Drive) hoặc gửi qua Zalo.
- **Chuyển dữ liệu giữa máy tính và iPhone:** sao lưu ở máy này, gửi file sang máy kia, bấm **Khôi phục từ bản sao lưu…**. Khôi phục là gộp thêm, không làm mất dữ liệu đang có.

> ⚠️ Dữ liệu nằm trong trình duyệt. Xóa "Dữ liệu duyệt web / Cookie và dữ liệu trang web", hoặc xóa biểu tượng ứng dụng trên iPhone, sẽ mất dữ liệu. Hãy luôn giữ bản sao lưu.

## 4. Cập nhật phiên bản mới
- **Địa chỉ web / iPhone:** tự cập nhật khi mở phần mềm lúc có mạng. Đóng hẳn rồi mở lại nếu chưa thấy thay đổi.
- **Bản tải về Windows:** tải lại file ZIP, giải nén đè lên thư mục cũ. Dữ liệu vẫn còn.

---

## Thông tin kỹ thuật
- HTML, CSS, JavaScript thuần, không cần máy chủ. Đăng lên mạng bằng GitHub Pages.
- Đồng bộ: `js/sync.js` gọi thẳng Supabase (REST + đăng nhập email/mật khẩu), bảng `items` cài bằng `supabase/cai-dat.sql`. Địa chỉ và khóa công khai ở `js/config.js`. Mỗi bản ghi có `upd` (giờ sửa), `dirty` (chưa gửi), `del` (đã xóa); bản sửa sau cùng thắng.
- Dữ liệu lưu trong IndexedDB của trình duyệt: `tx` (giao dịch), `xs` (bảng kết quả theo ngày), `images` (thông tin ảnh + ảnh thu nhỏ), `files` (ảnh gốc), `settings`.
- Thư viện trong `lib/`: tesseract.js 5.1.1 (đọc chữ/số, bộ nhận dạng tải từ cdn.jsdelivr.net lần đầu), exceljs 4.4.0 (xuất / đọc Excel), mammoth 1.8.0 (đọc Word).
- `sw.js` giúp chạy khi không có mạng (khi mở qua địa chỉ web). Khi sửa file, tăng `CACHE` trong `sw.js` và `APP_VERSION` trong `js/app.js`.
