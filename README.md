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

### Sổ Nạp Rút Tháng
- Chọn **Tiền vào (nạp)** hoặc **Tiền ra (rút)**, chọn ngày, gõ số tiền, bấm **Lưu**. Ô số tiền tự thêm dấu chấm.
- **Lãi / lỗ = tiền ra − tiền vào.**
- Dùng nút **‹ ›** để chuyển tháng. Biểu đồ hiện lãi (xanh) và lỗ (đỏ) từng ngày, đường đen là cộng dồn trong tháng.
- Mỗi giao dịch có nút **Sửa** và **Xóa**.

### Sổ Cả Năm
Bảng 12 tháng: tiền vào, tiền ra, lãi lỗ, số ảnh. Bấm tên tháng để xem chi tiết. Có nút **Xuất Excel cả năm**.

### Bảng XS Ngày
**1. Tải ảnh bảng lên:** chọn **Ngày của ảnh**, bấm **Chọn ảnh/tệp** (chọn được nhiều ảnh một lúc). Phần mềm lưu ảnh và tự đọc bảng kết quả.
- Lần đầu đọc ảnh cần **có mạng** để tải bộ đọc số (khoảng 10 MB). Những lần sau không cần mạng.
- Phần mềm cố đọc ngày ở dòng tiêu đề ảnh. Nếu ngày đó khác ngày bạn chọn, phần mềm hỏi lưu theo ngày nào. Không đọc được ngày thì lấy ngày bạn chọn.
- Ngày đã có kết quả mà tải thêm ảnh, phần mềm hỏi có thay không.

**2. Diễn giải nội dung ảnh:** gồm 2 bảng, chọn ngày bằng nút **‹ ›**:
- **Bảng kết quả:** Đặc biệt, Giải nhất đến Giải bảy (27 số). Dòng **Mã ĐB** trên ảnh luôn được bỏ qua. Ô nào đọc sai hoặc còn trống, bấm vào ô đó để sửa hoặc tự gõ; sửa xong tự lưu. Không có ảnh thì gõ tay cả bảng cũng được.
- **Lô tô (2 số cuối):** tự tính từ bảng kết quả, xếp theo **Đầu** và **Đuôi**.

**3. Thống kê & Tra soát:** tính trong **60 ngày** gần nhất, đến ngày ở ô **Tính đến ngày** (mặc định hôm nay):
- **Số bất kỳ:** gõ số 2 chữ số (00–99), phần mềm cho biết đã ra bao nhiêu lần và những ngày nào.
- **Các số đã ra từ 05 lần trở lên:** số lần ghi trong ngoặc, ví dụ `31 (6)`.
- **Các số chưa ra** trong 60 ngày.
- **Các số ĐB đã ra từ 03 lần trở lên** (2 số cuối giải Đặc biệt), trong ngoặc là các ngày ra, ví dụ `23 (07/12; 20/11; 02/11)`.
- **Các số ĐB chưa ra**, trong ngoặc là số ngày đã chưa ra, ví dụ `45 (75)`; số chưa ra lâu nhất xếp trước. Số chưa từng có trong dữ liệu đã nhập ghi `(trên N)`.
- Một số ra 2 lần trong cùng một ngày thì tính 2 lần. Nếu chưa đủ 60 ngày dữ liệu, phần mềm ghi rõ đang có bao nhiêu ngày.

**Ảnh đã lưu & dọn ảnh cũ** (bấm để mở): xem lại ảnh, tìm theo số, nút **Xóa ảnh cũ hơn 12 tháng**. Dọn ảnh không làm mất bảng kết quả và thống kê.

### Lý Thuyết XS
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
