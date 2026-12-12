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
- Nhập nhanh nhiều ngày (`js/nhap.js`): dán chữ từ ketqua16.net/so-ket-qua-truyen-thong/N (số mỗi giải dính liền, tách theo độ dài cố định), kiểm tra chéo bảng Lô tô, xem trước rồi mới lưu. Dùng để bổ sung dữ liệu cũ (người dùng muốn từ tháng 6/2026).
- Ảnh: chọn thời gian giữ 15 ngày / 30 ngày / 3 tháng / 12 tháng (mặc định 15 ngày), tự xóa ảnh quá hạn khi mở phần mềm. Xóa ảnh không ảnh hưởng bảng kết quả, thống kê.
- GitHub Actions `giu-ket-noi-supabase.yml` gọi `ping()` khoảng 3 ngày một lần để kho miễn phí không bị tạm ngưng.
- Đăng bằng **GitHub Pages** (kho Công khai) để iPhone mở được và "Thêm vào MH chính". Windows dùng địa chỉ web hoặc bản tải về (biểu tượng Desktop như dự án Văn bản).
- **Đọc số trên ảnh miễn phí, ngay trên máy** (Tesseract, `vie+eng`). Không gửi ảnh lên AI.
- Lãi/lỗ = tiền ra − tiền vào.
- Thẻ (trái sang phải): Sổ Nạp Rút (trên: tháng, dưới: năm — đã gộp 2 thẻ cũ), Bảng XS Ngày, Lý Thuyết XS, Sao Lưu.
- Lý Thuyết XS (`js/lt.js`): liên kết Google Drive (bản gốc người dùng tự bổ sung), ghi chú nhanh, bản sao .docx/.xlsx/.txt xem khi mất mạng; đồng bộ loại `lt`. Lý thuyết gốc: file "Cẩm nang mới số học" (người dùng gửi 08/12/2026). Các quy tắc đã chuyển thành mã trong `js/cau.js`:
  - Chương I → từ điển số (Chạm, Tổng, Chạm Tổng, bóng dương/âm, 4 loại Kép, 15 Bộ) + "Tra cứu số" ở thẻ Lý Thuyết XS (đã kiểm chứng bảng số trong tài liệu đều đúng).
  - Chương II, IV → `signalsOf()`: tín hiệu từ bảng một ngày. Mục 4 và dự báo lấy tín hiệu của **cả 7 ngày gần nhất** (`activeSignals()`): còn khung ×1, hết khung ×0,5; ngày vừa ra ×1,5; tín hiệu từ ĐB Chủ Nhật gần nhất (`DB_RULES`) ×1,5 (người dùng yêu cầu). Bỏ cầu Quả Trám (người dùng đồng ý). Chưa làm "Cầu G6 bắc nhịp G7" (ví dụ tài liệu chưa rõ).
  - Chương III → `rankDe()`: loại Bộ nổ dày (≥5 lần/30 ngày), gan 150–250 ngày (khi đủ dữ liệu), xếp theo tín hiệu; 3 ô dàn Đề 8x/7x/6x (mặc định 89/79/69 số), ép dàn 12 số = dòng Cối 4 + dòng Lót 8 (mục 5).
  - Từ mục 4 trở xuống, mọi dãy số hiển thị dạng "00, 11, 22" (3 càng "373, 473") kèm nút Sao chép (`numLine()`), để người dùng dán sang trò chơi.
  - Công cụ Chạm × Tổng: chế độ Gộp (Chạm Tổng, mặc định) và Giao (ép dàn).
  - Dự báo tổng hợp tách Đề / Đề 3 càng / Lô 2 số / Lô 3 càng + công cụ giao Chạm × Tổng.
  - Kiểm chứng (mục 6): khoảng thời gian chọn được: toàn bộ dữ liệu (mặc định) / 800 / 365 ngày (`verifyDays()`, ô #kcWin); mục 7 tính cộng dồn (`selfState/stAdd/stSlide/stPicks`) để chạy nhanh trên 800+ ngày, tỷ lệ đúng thật so với ngẫu nhiên; dòng thật > ngẫu nhiên tô đỏ đậm, sắp theo tỷ lệ thật tăng dần.
- Mục 7 (`js/tudinh.js`): phần mềm tự nhận định, KHÔNG dùng Cẩm nang (người dùng muốn khách quan): kiểm định khi-bình phương độ công bằng, số/bộ/càng nóng & gan theo hệ Đề, Đề 3 càng, Lô, Lô 3 càng; được kiểm chứng ở mục 6 (`selfVerify`).
- Lý thuyết bổ sung (`js/bosung.js`, người dùng yêu cầu Claude tự tìm hiểu + tự đề xuất): A Cầu Pascal, B Cầu vị trí tự dò (107 chữ số, `posPass` một lượt), C Lô rơi từ Đề, D Tần suất dài hạn 365 ngày cả 27 giải (phương pháp của Claude; dùng cho 3 ô dàn 8x/7x/6x ở mục 7). Hiển thị ở mục 9 và thẻ Lý Thuyết XS; kiểm chứng ở mục 6 (`extraVerify`). Nguồn tra cứu chỉ là trang quảng cáo, không có số liệu kiểm chứng.
- Phân tích dàn của người chơi khác (`js/phantich.js`, nằm ở thẻ Lý Thuyết XS — chuyển khỏi Bảng XS Ngày cho gọn): phân tích dàn lồng nhau 9x→0x của người chơi khác (0x = 0–9 số). Mặc định ngày ghi = ngày đánh, đối chiếu bảng hôm trước. Thư viện lý do `featureLib()` + giải thích tham lam `explain()`; tìm lý do lặp lại ≥2 ngày. Dữ liệu dán lưu ở bản ghi `lt` loại `cfg` id `cfg-dan-nguoi-khac`. Người dùng đã gửi 4 ngày (03–06/12/2026, file Word "PPM10"; dòng ghi chú "Ngày 01:39=5x" là kết quả hôm trước rơi vào mức nào — bỏ qua khi đọc); người đó nói dùng cả cảm tính.
- Dấu phân cách dãy số: "," không có dấu cách (người dùng dán sang trò chơi). Luôn nói rõ với người dùng: kỳ quay độc lập, dàn k số ~k% cơ hội.
  - KHÔNG làm công cụ gấp thếp (Chương V); thay bằng "Giới hạn lỗ tháng" ở Sổ Nạp Rút (bản ghi `lt` loại `cfg`, id `cfg-gioi-han-lo`).
- Bảng XS Ngày (`js/xs.js`): bảng kết quả Miền Bắc 27 số (ĐB, G1, G2×2, G3×6 số 5 chữ số; G4×4, G5×6 số 4 chữ số; G6×3 số 3 chữ số; G7×4 số 2 chữ số). Đọc ảnh bằng cách gom số theo độ dài. **Luôn bỏ qua dòng Mã ĐB** (7MG 11MG…) cả khi đọc lẫn trong bảng; chỉ lấy các giải. Ngày: đọc từ dòng tiêu đề nếu được (cắt phần trên, đảo màu), không được thì dùng ngày người dùng chọn. Lô tô = 2 số cuối, bảng Đầu/Đuôi. Thống kê 60 ngày tính đến ngày chọn, đếm cả số trùng trong cùng ngày; mục "ra từ 05 lần trở lên" ghi số lượt trong ngoặc; mục số chưa ra (00–99). Số ĐB (2 số cuối giải Đặc biệt): mục ra từ 03 lần trở lên trong 60 ngày, kèm các ngày ra trong ngoặc; mục số ĐB chưa ra trong 60 ngày, kèm số ngày chưa ra trong ngoặc (tính đến ngày ra gần nhất trong dữ liệu; chưa từng có thì ghi "trên N").

- Thứ tự mục thẻ Bảng XS Ngày: 1 Tải ảnh, 2 Diễn giải, 3 Thống kê, 4 Tín hiệu, 5 Dự Báo Tổng Hợp Theo Cẩm Nang, 6 Dự Báo Tổng Hợp Theo Phần Mềm, 7 Dự Báo Tổng Hợp Theo Lý Thuyết Bổ Sung, 8 Tổng Hợp So Sánh 3 Dự Báo (`js/tonghop.js`: gom mọi số của mục 5–7 theo hệ, xếp: số dự báo có mặt → điểm → tần suất; không bỏ sót số nào; kiểm chứng ở mục 9 bằng `compareVerify` — dựng lại cả 3 dự báo mỗi ngày chỉ bằng dữ liệu trước đó, chạy từng đợt có tiến độ), 9 Kiểm chứng (cuối). Mục 4–7 dùng `fcBase()` = ngày gần nhất đã có kết quả ≤ ngày đang chọn; dự báo cho ngày liền sau. Mốc giờ (người dùng chọn): trước 18h00 kỳ sắp tới = hôm nay; 18h00–18h40 đang quay (vẫn hôm nay, báo nhẹ); từ 18h40 = ngày mai — `nextDraw()`, `inDrawTime()`; nếu dự báo đang cho kỳ đã quay thì hiện nhắc nhập kết quả (`renderFcWarn`).
- Mục 7 "lớn dần" (người dùng yêu cầu): mỗi lần có bổ sung từ Lý thuyết bổ sung / Phân tích dàn người khác / Ghi chú nhanh / nguồn người dùng thêm → thêm khung mới vào mục 7 và dòng kiểm chứng ở mục 9. Đang có A–D (lý thuyết bổ sung), E (tự áp dụng quy luật đủ tin cậy từ dàn người khác: lặp ≥3 ngày và ≥60%), F (Dàn tự tạo: người dùng tự chọn lý do loại, lưu `lt` cfg `cfg-dan-tu-tao`), G (liệt kê ghi chú nhanh chờ Claude chuyển thành cầu).

- Mọi bạch thủ / song thủ ở mục 5–7 đều kèm "Dàn 3 càng" (`cang3Block`): đủ 10 càng + chọn lọc 4 càng (mục 5: Tổng của con lô + bóng, thêm càng tín hiệu — `cangCamNang`; mục 6, 7: hàng trăm về nhiều nhất 23 giải 365 ngày — `cangThongKe` / `LR.cang`).

- Ảnh lý thuyết bổ sung (thẻ Lý Thuyết XS, `js/lt.js`): bản ghi `lt` loại `img` (ảnh nén ≤1400px JPEG dạng data URL, đồng bộ; `text` = chữ OCR sửa được; `fmt` = trạng thái cho/da/tk). Phần mềm chỉ đọc chữ; khi người dùng gửi ảnh, Claude đọc và chuyển thành khung mới ở mục 7 + kiểm chứng mục 9, rồi đặt trạng thái 'đã thành cầu'. Khung G mục 7 liệt kê ảnh đang chờ.

- Khung H mục 7 (`js/bosung.js`, `c21For/c21History/renderH`): cầu Đề 21 – chu kỳ 14 ngày, giải mã từ ảnh người chơi khác (12/12/2026): Đề về 21 ngày D → đánh D+14; 2 chữ số đầu ĐB ngày D+13 → Tổng T → Đề Tổng T + bóng (20 số). Ảnh gốc chỉ có các lần trúng (chọn lọc) nên kiểm chứng trên toàn bộ dữ liệu + biến thể áp dụng mọi ngày. Song thủ / bạch thủ (15,51 / 51) trong ảnh có vẻ cảm tính, chưa làm.

- Máy dò tín hiệu báo (`js/dobao.js`, thẻ Lý Thuyết XS; khung I mục 7; mục 8): 7 nguồn báo (Đề, Giải Nhất, Lô ≥2 nháy, Đầu câm, Đuôi câm, Tổng Đề, Càng ĐB) × trễ 1–21 ngày × kiểu dự báo cho Đề / Lô / Đề 3 càng / Lô 3 càng, ~50.000 quy tắc; dò 60% đầu (p<0,01, ≥4 lần), thử lại 40% sau với ngưỡng Bonferroni 0,05/số ứng viên. Danh sách hiện dạng thẻ (đọc được trên iPhone). Người dùng tin có "báo" do nhà cái; luôn trả lời trung thực bằng kiểm chứng ngoài mẫu.

## Quy ước làm việc
- Chữ hiển thị trong phần mềm: KHÔNG chỉ ghi tên mục Cẩm nang ("Lớp 1", "Chương II"…) — người dùng không nhớ hết lý thuyết; luôn giải thích bằng lời thường, có thể kèm số mục để đối chiếu.
- Ưu tiên giải pháp đơn giản, dễ dùng cho người không chuyên; ô nhập 16px trở lên (iPhone không tự phóng to), nút bấm cao ≥ 44px.
- Không đưa dữ liệu của người dùng lên mạng.
- Mỗi lần sửa file: tăng `CACHE` trong `sw.js` và `APP_VERSION` trong `js/app.js`, để iPhone nhận bản mới.
