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
- **Mỗi máy lưu riêng** (IndexedDB), không đồng bộ qua mạng. Chuyển dữ liệu giữa máy bằng file sao lưu (gộp thêm khi khôi phục).
- Đăng bằng **GitHub Pages** (kho Công khai) để iPhone mở được và "Thêm vào MH chính". Windows dùng địa chỉ web hoặc bản tải về (biểu tượng Desktop như dự án Văn bản).
- **Đọc số trên ảnh miễn phí, ngay trên máy** (Tesseract, `vie+eng`). Không gửi ảnh lên AI.
- Lãi/lỗ = tiền ra − tiền vào.
- Ảnh cũ hơn 12 tháng: nhắc dọn (tối đa mỗi tháng một lần), xóa bằng nút; số liệu tiền không bị xóa.

## Quy ước làm việc
- Ưu tiên giải pháp đơn giản, dễ dùng cho người không chuyên; ô nhập 16px trở lên (iPhone không tự phóng to), nút bấm cao ≥ 44px.
- Không đưa dữ liệu của người dùng lên mạng.
- Mỗi lần sửa file: tăng `CACHE` trong `sw.js` và `APP_VERSION` trong `js/app.js`, để iPhone nhận bản mới.
