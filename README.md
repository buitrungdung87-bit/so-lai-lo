# Sổ Lãi Lỗ

Phần mềm nhỏ dùng cá nhân để:
- ghi **tiền vào (nạp)** và **tiền ra (rút)** hằng ngày của trò chơi;
- xem **lãi / lỗ** theo ngày, theo tháng, cả năm, có biểu đồ;
- lưu **ảnh chụp bảng số**. Phần mềm **tự đọc các con số** trên ảnh, tìm lại được theo số;
- **dọn ảnh cũ hơn 12 tháng** bằng một nút bấm;
- xuất **Excel**, sao lưu và khôi phục dữ liệu.

Chạy được trên **máy tính Windows** và **iPhone / iPad**. Không cần cài đặt.

**Dữ liệu chỉ lưu trên máy bạn**, không gửi lên mạng. Ảnh cũng được đọc số ngay trên máy.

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

### Bảng XS Ngày (ảnh bảng số)
1. Chọn **Ngày của ảnh**, bấm **Chọn ảnh** (chọn được nhiều ảnh một lúc; trên iPhone chọn từ Thư viện ảnh hoặc chụp mới).
2. Nếu tích **Tự đọc số sau khi tải**, phần mềm tự đọc các con số trên ảnh.
   - Lần đầu cần **có mạng** để tải bộ đọc số (khoảng 10 MB). Những lần sau không cần mạng.
   - Đọc có thể sai vài chỗ với ảnh mờ. Bạn sửa được trong mục **Toàn bộ chữ đọc được**.
3. Bấm vào một ảnh để xem to. Bấm vào **một con số** để ghi nhanh số đó vào sổ: phần mềm điền sẵn ngày và số tiền, bạn chỉ chọn Vào hay Ra rồi bấm Lưu.
4. Ô **Tìm** tìm được theo con số, gõ `12500` cũng ra ảnh có `12.500`.
5. **Dọn ảnh cũ:** bấm **Xóa ảnh cũ hơn 12 tháng**. Chỉ ảnh bị xóa, số liệu tiền vẫn còn. Khi có ảnh cũ, phần mềm sẽ hiện lời nhắc.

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
- Dữ liệu lưu trong IndexedDB của trình duyệt: `tx` (giao dịch), `images` (thông tin ảnh + ảnh thu nhỏ), `files` (ảnh gốc), `settings`.
- Thư viện trong `lib/`: tesseract.js 5.1.1 (đọc chữ/số, bộ nhận dạng tải từ cdn.jsdelivr.net lần đầu), exceljs 4.4.0 (xuất Excel).
- `sw.js` giúp chạy khi không có mạng (khi mở qua địa chỉ web). Khi sửa file, tăng `CACHE` trong `sw.js` và `APP_VERSION` trong `js/app.js`.
