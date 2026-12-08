// Nhập nhanh nhiều ngày: dán chữ từ trang "Sổ kết quả" (ví dụ ketqua16.net/so-ket-qua-truyen-thong/60).
// - Tách theo ngày (dd-mm-yyyy), đọc 8 giải theo tên giải; số của một giải có thể dính liền nhau
//   (ví dụ Giải nhì "2593504969" = 25935 và 04969) vì mỗi giải có số lượng và độ dài cố định.
// - Bỏ qua dòng "Mã ĐB" (…MG).
// - Nếu trang có bảng Lô tô (Đầu | Lô tô) thì dùng để kiểm tra chéo.
const NHAP_LABELS = [
  ['db', /dac\s*biet|giai\s*db\b|\bdb\b/],
  ['g1', /giai\s*nhat|giai\s*1\b|\bg1\b/],
  ['g2', /giai\s*nhi|giai\s*2\b|\bg2\b/],
  ['g3', /giai\s*ba\b|giai\s*3\b|\bg3\b/],
  ['g4', /giai\s*tu\b|giai\s*4\b|\bg4\b/],
  ['g5', /giai\s*nam\b|giai\s*5\b|\bg5\b/],
  ['g6', /giai\s*sau\b|giai\s*6\b|\bg6\b/],
  ['g7', /giai\s*bay\b|giai\s*7\b|\bg7\b/],
];
const NHAP_END = /\bdau\b|lo\s*to|\bduoi\b|thong\s*ke/;

function parseBulk(text) {
  const src = fold(String(text || '').replace(/\r/g, ''));
  const dateRe = /(\d{1,2})\s*[-/.]\s*(\d{1,2})\s*[-/.]\s*(\d{4})/g;
  const marks = [];
  let m;
  while ((m = dateRe.exec(src))) {
    const d = +m[1], mo = +m[2];
    if (d >= 1 && d <= 31 && mo >= 1 && mo <= 12) marks.push({ i: m.index, end: m.index + m[0].length, date: m[3] + '-' + two(mo) + '-' + two(d) });
  }
  const out = [];
  marks.forEach((mk, k) => {
    const block = src.slice(mk.end, k + 1 < marks.length ? marks[k + 1].i : src.length);
    const res = parseDayBlock(block);
    if (res) out.push({ date: mk.date, ...res });
  });
  // Cùng một ngày xuất hiện nhiều lần: giữ bản đọc đủ nhất
  const best = new Map();
  for (const r of out) { const o = best.get(r.date); if (!o || r.filled > o.filled) best.set(r.date, r); }
  return [...best.values()].sort((a, b) => b.date.localeCompare(a.date));
}

function parseDayBlock(block) {
  block = block.replace(/ma\s*d?b[^\n]*/g, ' '); // bỏ dòng Mã ĐB
  // Vị trí từng tên giải (lấy lần xuất hiện đầu tiên, theo đúng thứ tự)
  const pos = [];
  let from = 0;
  for (const [key, re] of NHAP_LABELS) {
    const r = new RegExp(re.source, 'g'); r.lastIndex = from;
    const m = r.exec(block);
    if (!m) return pos.length ? { p: null, filled: 0, errors: ['Không thấy "' + PRIZES.find((x) => x[0] === key)[1] + '"'] } : null;
    pos.push({ key, start: m.index, end: m.index + m[0].length });
    from = m.index + m[0].length;
  }
  const endM = NHAP_END.exec(block.slice(pos[7].end));
  const stop = endM ? pos[7].end + endM.index : block.length;
  const p = {}, errors = [];
  let filled = 0;
  pos.forEach((x, i) => {
    const seg = block.slice(x.end, i < 7 ? pos[i + 1].start : stop).replace(/\d{1,2}\s*mg/g, ' ');
    const [, name, n, len] = PRIZES.find((q) => q[0] === x.key);
    const toks = seg.match(/\d+/g) || [];
    let nums;
    if (toks.length === n && toks.every((t) => t.length === len)) nums = toks;
    else {
      const digits = toks.join('');
      nums = digits.length === n * len ? Array.from({ length: n }, (_, j) => digits.slice(j * len, (j + 1) * len)) : null;
    }
    if (!nums) { errors.push(`${name}: cần ${n} số × ${len} chữ số, đọc được "${toks.join(' ').slice(0, 40)}"`); nums = Array(n).fill(''); }
    p[x.key] = nums; filled += nums.filter(Boolean).length;
  });
  // Kiểm tra chéo với bảng Lô tô (nếu có): các dòng "chữ số đầu  …; …;"
  let check = 'none';
  if (endM) {
    const tail = block.slice(stop);
    const lt = (tail.match(/\b\d{2}(?=\s*;)/g) || []).sort();
    if (lt.length) {
      const mine = lotos({ p }).sort();
      check = lt.length === mine.length && lt.every((v, i) => v === mine[i]) ? 'ok' : 'bad';
      if (check === 'bad') errors.push('Bảng Lô tô trên trang không khớp với các giải đã đọc');
    }
  }
  return { p, filled, errors, check };
}

// ---------- Giao diện ----------
let nhapRows = [];
function renderNhap() {
  const have = xsMap();
  const box = $('#nhapOut');
  if (!nhapRows.length) { box.innerHTML = ''; $('#nhapSave').hidden = true; return; }
  let nNew = 0, nSame = 0, nDiff = 0, nBad = 0;
  const rows = nhapRows.map((r) => {
    const ok = r.filled === XS_TOTAL && !r.errors.length;
    const old = have.get(r.date);
    const same = old && PRIZES.every(([k]) => (old.p[k] || []).join() === r.p[k].join());
    r.state = !ok ? 'bad' : !old || !lotos(old).length ? 'new' : same ? 'same' : 'diff';
    if (r.state === 'new') nNew++; else if (r.state === 'same') nSame++; else if (r.state === 'diff') nDiff++; else nBad++;
    const st = { new: '<span class="pos">Mới</span>', same: 'Đã có, giống hệt', diff: '<span class="neg">Đã có, khác</span>', bad: '<span class="neg">Lỗi</span>' }[r.state];
    return `<tr><td>${vnDate(r.date)}<div class="hint">${WD[weekday(r.date)]}</div></td><td class="n"><b>${esc(r.p.db ? r.p.db[0] : '')}</b></td><td class="n">${r.filled}/${XS_TOTAL}</td><td>${r.check === 'ok' ? '<span class="pos">Khớp</span>' : r.check === 'bad' ? '<span class="neg">Lệch</span>' : '<span class="hint">Không có</span>'}</td><td>${st}${r.errors.length ? `<div class="hint">${esc(r.errors.join('; '))}</div>` : ''}</td></tr>`;
  }).join('');
  const span = nhapRows.length ? `${vnDate(nhapRows[nhapRows.length - 1].date)} – ${vnDate(nhapRows[0].date)}` : '';
  box.innerHTML = `<p><b>Đọc được ${nhapRows.length} ngày</b> (${span}): ${nNew} ngày mới, ${nSame} ngày đã có giống hệt, ${nDiff} ngày đã có nhưng khác, ${nBad} ngày lỗi.</p>
    <div class="scroll"><table class="mini"><thead><tr><th>Ngày</th><th class="n">Đặc biệt</th><th class="n">Số giải</th><th>Kiểm tra Lô tô</th><th>Trạng thái</th></tr></thead><tbody>${rows}</tbody></table></div>`;
  const toSave = nhapRows.filter((r) => r.state === 'new' || (r.state === 'diff' && $('#nhapOver').checked)).length;
  $('#nhapSave').hidden = !toSave;
  $('#nhapSave').textContent = `Lưu ${toSave} ngày`;
  $('#nhapOverRow').hidden = !nDiff;
}
$('#nhapRead').onclick = () => {
  const t = $('#nhapText').value;
  if (!t.trim()) { toast('Hãy dán chữ từ trang kết quả vào ô trước.'); return; }
  nhapRows = parseBulk(t);
  if (!nhapRows.length) toast('Không thấy ngày nào (dạng dd-mm-yyyy) trong chữ đã dán.');
  renderNhap();
};
$('#nhapOver').addEventListener('change', renderNhap);
$('#nhapClear').onclick = () => { $('#nhapText').value = ''; nhapRows = []; renderNhap(); };
$('#nhapSave').onclick = async () => {
  const list = nhapRows.filter((r) => r.state === 'new' || (r.state === 'diff' && $('#nhapOver').checked));
  const b = $('#nhapSave'); b.disabled = true;
  let n = 0;
  for (const r of list) {
    const old = xsMap().get(r.date);
    await saveXS({ ...(old || {}), date: r.date, p: r.p, src: old ? old.src : null });
    if (++n % 10 === 0) b.textContent = `Đang lưu ${n}/${list.length}…`;
  }
  b.disabled = false;
  toast(`Đã lưu ${n} ngày.`);
  render(); renderNhap();
};
