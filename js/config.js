// Địa chỉ kho dữ liệu Supabase dùng để đồng bộ giữa các máy.
// "key" là khóa CÔNG KHAI (Publishable / anon key) — được phép để ở đây; dữ liệu vẫn được khóa theo tài khoản đăng nhập.
// TUYỆT ĐỐI KHÔNG dán khóa "secret" hay "service_role" vào file này.
// Để trống thì phần mềm hỏi địa chỉ và khóa ở thẻ Sao Lưu.
window.SUPA = {
  url: 'https://qcswyqczyymprojrodmh.supabase.co',
  key: 'sb_publishable_R80iYyjlmVB22Viv2gNHeA_hq7WsToF',
};
