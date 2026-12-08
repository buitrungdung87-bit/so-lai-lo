# Hướng dẫn cho Claude – Dự án "Sổ Lãi Lỗ" (kho `so-lai-lo`)

## Về người dùng
- Người dùng **không có chuyên môn lập trình**, đang học dần từng bước.
- Luôn giao tiếp bằng **tiếng Việt**, giải thích bằng ngôn ngữ đời thường, hạn chế thuật ngữ; nếu phải dùng thì giải thích kèm.
- Đi từng bước nhỏ, nói rõ đang làm gì và vì sao. Hỏi lại trước các quyết định quan trọng.
- Hướng dẫn thao tác cụ thể (bấm vào đâu, gõ gì), không mặc định người dùng biết dùng dòng lệnh.
- Cùng người dùng với dự án `quan-ly-van-ban`; giữ cách làm giống dự án đó.

## Mục tiêu phần mềm
Quản lý tiền vào (nạp), tiền ra (rút), lãi/lỗ hằng ngày, hằng tháng của một trò chơi kiếm tiền; lưu ảnh chụp bảng số (người dùng tự tải lên), đọc số trên ảnh, dọn ảnh cũ mỗi năm.

## Định hướng đã chốt
- Chạy trên **Windows** và **iPhone / iPad (iOS)**. HTML/CSS/JS thuần, không máy chủ, không bước build.
- Lưu trong máy trước (IndexedDB), chạy được khi mất mạng. **Đồng bộ SỐ LIỆU qua Supabase** (gói miễn phí, tài khoản email/mật khẩu do người dùng tạo, tắt đăng ký mới). **Ảnh không đồng bộ.** File sao lưu vẫn giữ làm dự phòng.
- Ảnh: chọn thời gian giữ 15 ngày / 30 ngày / 3 tháng / 12 tháng (mặc định 15 ngày), tự xóa ảnh quá hạn khi mở phần mềm. Xóa ảnh không ảnh hưởng bảng kết quả, thống kê.
- GitHub Actions `giu-ket-noi-supabase.yml` gọi `ping()` khoảng 3 ngày một lần để kho miễn phí không bị tạm ngưng.
- Đăng bằng **GitHub Pages** (kho Công khai) để iPhone mở được và "Thêm vào MH chính". Windows dùng địa chỉ web hoặc bản tải về (biểu tượng Desktop như dự án Văn bản).
- **Đọc số trên ảnh miễn phí, ngay trên máy** (Tesseract, `vie+eng`). Không gửi ảnh lên AI.
- Lãi/lỗ = tiền ra − tiền vào.
- Thẻ (trái sang phải): Sổ Nạp Rút Tháng, Sổ Cả Năm, Bảng XS Ngày, Lý Thuyết XS, Sao Lưu.
- Lý Thuyết XS (`js/lt.js`): liên kết Google Drive (bản gốc người dùng tự bổ sung), ghi chú nhanh, bản sao .docx/.xlsx/.txt xem khi mất mạng; đồng bộ loại `lt`. Người dùng muốn **áp dụng lý thuyết vào thống kê**: chờ người dùng gửi nội dung lý thuyết, đọc rồi biến quy tắc thành mục thống kê trong `js/xs.js` (phần mềm không tự hiểu lý thuyết).
- Bảng XS Ngày (`js/xs.js`): bảng kết quả Miền Bắc 27 số (ĐB, G1, G2×2, G3×6 số 5 chữ số; G4×4, G5×6 số 4 chữ số; G6×3 số 3 chữ số; G7×4 số 2 chữ số). Đọc ảnh bằng cách gom số theo độ dài. **Luôn bỏ qua dòng Mã ĐB** (7MG 11MG…) cả khi đọc lẫn trong bảng; chỉ lấy các giải. Ngày: đọc từ dòng tiêu đề nếu được (cắt phần trên, đảo màu), không được thì dùng ngày người dùng chọn. Lô tô = 2 số cuối, bảng Đầu/Đuôi. Thống kê 60 ngày tính đến ngày chọn, đếm cả số trùng trong cùng ngày; mục "ra từ 05 lần trở lên" ghi số lượt trong ngoặc; mục số chưa ra (00–99). Số ĐB (2 số cuối giải Đặc biệt): mục ra từ 03 lần trở lên trong 60 ngày, kèm các ngày ra trong ngoặc; mục số ĐB chưa ra trong 60 ngày, kèm số ngày chưa ra trong ngoặc (tính đến ngày ra gần nhất trong dữ liệu; chưa từng có thì ghi "trên N").

## Quy ước làm việc
- Ưu tiên giải pháp đơn giản, dễ dùng cho người không chuyên; ô nhập 16px trở lên (iPhone không tự phóng to), nút bấm cao ≥ 44px.
- Không đưa dữ liệu của người dùng lên mạng.
- Mỗi lần sửa file: tăng `CACHE` trong `sw.js` và `APP_VERSION` trong `js/app.js`, để iPhone nhận bản mới.
