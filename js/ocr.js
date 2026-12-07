// Đọc số trên ảnh bảng số ngay trên máy (miễn phí, ảnh không gửi đi đâu).
// Dùng bộ nhận dạng chữ Tesseract (giống dự án Quản lý Văn Bản).
// Lần đầu cần Internet để tải bộ nhận dạng (khoảng 10 MB); các lần sau dùng lại bản đã tải.
const OCR = (() => {
  let worker = null;
  let progressFn = null;

  function getWorker() {
    if (!window.Tesseract) return Promise.reject(new Error('Thiếu bộ nhận dạng chữ.'));
    if (!worker) {
      const options = Object.assign({
        logger: (m) => { if (progressFn && m.status === 'recognizing text') progressFn(m.progress); },
      }, window.OCR_CONFIG || {});
      worker = Tesseract.createWorker('vie+eng', 1, options).catch(() => {
        worker = null;
        throw new Error('Không tải được bộ đọc số. Lần đầu dùng cần có Internet, bạn kiểm tra mạng rồi thử lại.');
      });
    }
    return worker;
  }

  // Phóng to ảnh nhỏ, chuyển sang trắng đen cho dễ đọc số
  async function prepare(blob) {
    try {
      const bm = await createImageBitmap(blob);
      const k = Math.max(1, Math.min(2.5, 1800 / Math.max(bm.width, bm.height)));
      const c = document.createElement('canvas');
      c.width = Math.round(bm.width * k); c.height = Math.round(bm.height * k);
      const g = c.getContext('2d');
      g.filter = 'grayscale(1) contrast(1.4)';
      g.drawImage(bm, 0, 0, c.width, c.height);
      return c;
    } catch (e) { return blob; }
  }

  async function read(blob, onProgress) {
    const w = await getWorker();
    progressFn = onProgress;
    try {
      const { data } = await w.recognize(await prepare(blob));
      return (data.text || '').replace(/\n{3,}/g, '\n\n').trim();
    } finally { progressFn = null; }
  }

  // Đọc riêng dòng tiêu đề trên cùng (thường chữ trắng trên nền màu) để tìm ngày: cắt phần trên, đảo màu, phóng to
  async function readTop(blob) {
    const w = await getWorker();
    const bm = await createImageBitmap(blob);
    const h = Math.max(20, Math.round(bm.height * 0.12)), k = Math.max(1, 1600 / bm.width);
    const c = document.createElement('canvas');
    c.width = Math.round(bm.width * k); c.height = Math.round(h * k);
    const g = c.getContext('2d');
    g.filter = 'grayscale(1) invert(1) contrast(1.6)';
    g.drawImage(bm, 0, 0, bm.width, h, 0, 0, c.width, c.height);
    const { data } = await w.recognize(c);
    return data.text || '';
  }

  // Lấy ra các con số trong chữ đã đọc. Hiểu được 1.500.000 / 1,500,000 / 1500000 / 12,5
  function numbers(text) {
    const out = [];
    const seen = new Set();
    for (const m of String(text || '').matchAll(/[-−+]?\d[\d.,]*\d|\d/g)) {
      let raw = m[0].replace('−', '-');
      let v;
      const body = raw.replace(/^[-+]/, '');
      if (/^\d{1,3}([.,]\d{3})+$/.test(body)) v = Number(body.replace(/[.,]/g, ''));
      else if (/^\d+[.,]\d{1,2}$/.test(body)) v = Number(body.replace(',', '.'));
      else v = Number(body.replace(/[.,]/g, ''));
      if (!isFinite(v)) continue;
      if (raw.startsWith('-')) v = -v;
      const key = String(v);
      if (seen.has(key)) continue;
      seen.add(key);
      out.push({ raw, value: v });
    }
    return out;
  }

  return { read, readTop, numbers };
})();
