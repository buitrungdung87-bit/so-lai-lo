# Tạo kho dữ liệu Supabase miễn phí cho Sổ Lãi Lỗ (khoảng 10 phút)

Trang Supabase bằng tiếng Anh; tên nút được giữ nguyên tiếng Anh trong **ngoặc đậm** để bạn dễ tìm. Giao diện Supabase thỉnh thoảng đổi chỗ nút; nếu không thấy đúng chỗ, tìm nút có chữ gần giống.

## Bước 1. Tạo tài khoản
1. Vào **supabase.com**, bấm **Start your project**.
2. Bấm **Continue with GitHub** (dùng luôn tài khoản GitHub bạn đang có), rồi bấm **Authorize** nếu được hỏi.

## Bước 2. Tạo dự án (kho dữ liệu)
1. Nếu được hỏi tạo **Organization**: đặt tên bất kỳ (ví dụ tên bạn), chọn gói **Free**, bấm **Create organization**.
2. Bấm **New project**, điền:
   - **Project name**: `so-lai-lo`
   - **Database Password**: bấm **Generate a password**, rồi **chép mật khẩu này cất đi** (ghi chú điện thoại). Phần mềm không dùng mật khẩu này, nhưng nên giữ.
   - **Region**: chọn **Southeast Asia (Singapore)** cho nhanh.
3. Bấm **Create new project**, đợi khoảng 1–2 phút đến khi trang báo xong.

## Bước 3. Cài bảng dữ liệu
1. Menu bên trái, bấm **SQL Editor** (biểu tượng có chữ SQL).
2. Bấm **New query** (hoặc dấu **+**).
3. Mở trang này trong tab khác: `https://github.com/buitrungdung87-bit/so-lai-lo/blob/main/supabase/cai-dat.sql`, bấm nút **Copy raw file** (biểu tượng 2 ô vuông chồng nhau, góc trên bên phải khung mã).
4. Quay lại Supabase, dán vào ô soạn thảo, bấm **Run** (hoặc Ctrl + Enter).
5. Thấy dòng **Success. No rows returned** là xong. (Nếu Supabase hỏi xác nhận vì có lệnh "drop", bấm **Run this query**: lệnh đó chỉ để chạy lại được nhiều lần, không xóa dữ liệu.)

## Bước 4. Khóa không cho người lạ đăng ký
Địa chỉ phần mềm là công khai, nên phải tắt đăng ký mới; chỉ tài khoản bạn tự tạo mới vào được.
1. Menu trái, bấm **Authentication**.
2. Bấm **Sign In / Providers** (hoặc **Settings** trong Authentication).
3. Tắt công tắc **Allow new users to sign up**, rồi bấm **Save changes**.
   (Giữ nguyên mục **Email** đang bật.)

## Bước 5. Tạo tài khoản đăng nhập cho bạn
1. Vẫn trong **Authentication**, bấm **Users**.
2. Bấm **Add user** → **Create new user**.
3. Điền **Email** của bạn và một **Password** dễ nhớ (đây là mật khẩu bạn sẽ gõ trong phần mềm trên mỗi máy).
4. **Tích ô Auto Confirm User**, rồi bấm **Create user**.

## Bước 6. Lấy địa chỉ kho và khóa công khai
1. Menu trái, bấm **Project Settings** (biểu tượng bánh răng), rồi **API Keys** (có nơi ghi **Data API**); hoặc bấm nút **Connect** trên cùng.
2. Chép 2 thứ:
   - **Project URL**: dạng `https://xxxxxxxx.supabase.co`
   - **Publishable key**: dạng `sb_publishable_...` (nếu chỉ thấy khóa cũ thì lấy **anon public**).
3. **Gửi 2 thứ này cho Claude** trong khung chat. Đây là khóa công khai, an toàn để gửi. Claude sẽ ghi vào phần mềm để mỗi máy chỉ cần gõ email + mật khẩu.

> ⚠️ **Không bao giờ** gửi hay dán khóa **secret** (`sb_secret_...`) hoặc **service_role**: khóa đó mở được toàn bộ dữ liệu.

## Bước 7. Bật đồng bộ trên từng máy
1. Mở phần mềm Sổ Lãi Lỗ, vào thẻ **Sao Lưu**, khung **Đồng bộ giữa các máy**.
2. Gõ **Email** và **Mật khẩu** ở bước 5, bấm **Đăng nhập và bật đồng bộ**.
3. Thấy dòng chữ xanh **Đã đồng bộ lúc …** là xong.

**Thứ tự nên làm:** đăng nhập trước trên **máy đang có nhiều dữ liệu nhất** (thường là iPhone), sau đó mới đến iPad, máy tính. Nếu trên máy kia bạn đã tự gõ trùng các giao dịch giống hệt, sau khi đồng bộ có thể thấy trùng 2 lần, chỉ cần xóa bớt một bản.

## Việc tự "gõ cửa" mỗi 3 ngày
Đã cài sẵn trong kho GitHub (thẻ **Actions** → **Giữ kết nối Supabase**). Sau khi Claude điền địa chỉ kho, bạn có thể vào đó bấm **Run workflow** để chạy thử; thấy dấu ✓ xanh là được.
