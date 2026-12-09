// Thẻ "Bảng XS Ngày": đọc bảng kết quả từ ảnh, diễn giải lô tô (2 số cuối), thống kê 60 ngày.
// Mỗi ngày lưu một bản ghi trong kho "xs": { date, p: { db:[...], g1:[...], ... }, src, at }

const XS_DAYS = 60;      // số ngày tính thống kê
const XS_HOT = 5;        // ra từ bao nhiêu lần trở lên thì đưa vào mục 2
const XS_DB_HOT = 3;     // số ĐB (2 số cuối giải Đặc biệt) ra từ bao nhiêu lần trở lên

// Tên giải, số lượng số, số chữ số mỗi số (bảng kết quả Miền Bắc)
const PRIZES = [
  ['db', 'Đặc biệt', 1, 5],
  ['g1', 'Giải nhất', 1, 5],
  ['g2', 'Giải nhì', 2, 5],
  ['g3', 'Giải ba', 6, 5],
  ['g4', 'Giải tư', 4, 4],
  ['g5', 'Giải năm', 6, 4],
  ['g6', 'Giải sáu', 3, 3],
  ['g7', 'Giải bảy', 4, 2],
];
const XS_TOTAL = PRIZES.reduce((a, p) => a + p[2], 0); // 27 số

const xsMap = () => new Map(S.xs.map((r) => [r.date, r]));
const xsDate = () => $('#ud').value || today();
const addDays = (s, k) => { const [y, m, d] = s.split('-').map(Number); return localDate(new Date(y, m - 1, d + k)); };
const two = (n) => String(n).padStart(2, '0');

// ---------- Đọc bảng kết quả từ chữ đã nhận dạng ----------
// Bỏ qua dòng "Mã ĐB" (7MG 11MG …) và dòng tiêu đề; chỉ lấy số của các giải.
// Gom số theo độ dài: 10 số 5 chữ số (ĐB, nhất, nhì, ba) → 10 số 4 chữ số (tư, năm) → 3 số 3 chữ số → 4 số 2 chữ số.
function findDate(text) {
  const dm = String(text || '').match(/(\d{1,2})\s*[-/.]\s*(\d{1,2})\s*[-/.]\s*(\d{4})/);
  if (!dm || +dm[1] < 1 || +dm[1] > 31 || +dm[2] < 1 || +dm[2] > 12) return null;
  return dm[3] + '-' + two(dm[2]) + '-' + two(dm[1]);
}
function parseXS(text) {
  const date = findDate(text);
  const byLen = { 5: [], 4: [], 3: [], 2: [] };
  for (const line of String(text || '').split('\n')) {
    if (/m[aã]\s*[đd]b|\dm\s*g|mg\b|x[ổo]\s*s[ốo]|\d{1,2}\s*[-/.]\s*\d{1,2}\s*[-/.]\s*\d{4}/i.test(line)) continue;
    for (const raw of line.split(/\s+/)) {
      const t = raw.replace(/^[^\w]+|[^\w]+$/g, '');
      if (/^\d{2,5}$/.test(t)) byLen[t.length].push(t);
    }
  }
  const p = {};
  let filled = 0;
  for (const [key, , n, len] of PRIZES) {
    p[key] = Array.from({ length: n }, () => byLen[len].shift() || '');
    filled += p[key].filter(Boolean).length;
  }
  return { p, filled, date, isBoard: p.db.filter(Boolean).length > 0 && filled >= 8 };
}

// ---------- Lô tô: 2 số cuối của mọi số trong bảng ----------
// Nhớ tạm kết quả theo từng bản ghi đã lưu (có upd) để thống kê nhiều ngày chạy nhanh
const lotoCache = new WeakMap();
function lotos(rec) {
  if (rec && rec.upd && lotoCache.has(rec) && lotoCache.get(rec).u === rec.upd) return lotoCache.get(rec).v;
  const v = lotosRaw(rec);
  if (rec && rec.upd) lotoCache.set(rec, { u: rec.upd, v });
  return v;
}
function lotosRaw(rec) {
  const out = [];
  if (!rec) return out;
  for (const [key] of PRIZES) for (const v of rec.p[key] || []) if (/^\d{2,}$/.test(v)) out.push(v.slice(-2));
  return out;
}

// ---------- Lưu ----------
async function saveXS(rec) {
  rec.at = Date.now();
  await DB.putSynced('xs', rec);
  S.xs = S.xs.filter((r) => r.date !== rec.date).concat(rec);
}
const emptyRec = (date) => ({ date, p: Object.fromEntries(PRIZES.map(([k, , n]) => [k, Array(n).fill('')])), src: null });

// Lấy kết quả đọc từ ảnh làm kết quả của một ngày (hỏi trước nếu ngày đó đã có)
async function applyParsed(parsed, date, srcId) {
  const old = xsMap().get(date);
  if (old && lotos(old).length) {
    const ok = await askP(`Ngày ${vnDate(date)} đã có bảng kết quả. Thay bằng kết quả vừa đọc từ ảnh?`, 'Thay', 'Giữ bản cũ');
    if (!ok) return false;
  }
  await saveXS({ date, p: parsed.p, src: srcId || null });
  return true;
}

// ---------- Mục 2: bảng kết quả (sửa được) + bảng lô tô ----------
function renderXS() {
  const date = xsDate();
  const rec = xsMap().get(date) || emptyRec(date);
  $('#xsDay').textContent = 'Ngày ' + vnDate(date);
  // Bảng kết quả: mỗi ô là một ô nhập, sửa xong tự lưu
  let h = '';
  for (const [key, name, n, len] of PRIZES) {
    const cols = n === 6 ? 3 : n;
    h += `<tr><th>${name}</th><td><div class="cells" style="grid-template-columns:repeat(${cols},minmax(0,1fr))">` +
      (rec.p[key] || []).map((v, i) => `<input class="cell${key === 'db' ? ' db' : ''}" data-k="${key}" data-i="${i}" value="${esc(v)}" inputmode="numeric" maxlength="${len}" aria-label="${name} số ${i + 1}">`).join('') +
      '</div></td></tr>';
  }
  $('#xsTab').innerHTML = h;
  renderLoto(rec);
}

// Lô tô Đầu / Đuôi + thống kê (vẽ lại riêng, để không mất ô đang gõ trong bảng kết quả)
function renderLoto(rec) {
  const nums = lotos(rec);
  $('#xsCount').textContent = nums.length ? `${nums.length}/${XS_TOTAL} số` : 'Chưa có kết quả';
  $('#xsCount').className = 'badge' + (nums.length && nums.length < XS_TOTAL ? ' warn' : '');
  // Lô tô Đầu / Đuôi
  const head = Array.from({ length: 10 }, () => []), tail = Array.from({ length: 10 }, () => []);
  for (const v of [...nums].sort()) { head[+v[0]].push(v); tail[+v[1]].push(v); }
  for (const t of tail) t.sort();
  const fmt = (a) => (a.length ? a.join('; ') + ';' : '-');
  $('#lotoTab').innerHTML = '<thead><tr><th>Đầu</th><th>Lô tô</th><th>Đuôi</th><th>Lô tô</th></tr></thead><tbody>' +
    head.map((a, i) => `<tr><th>${i}</th><td>${fmt(a)}</td><th>${i}</th><td>${fmt(tail[i])}</td></tr>`).join('') + '</tbody>';
  renderStats();
}

$('#xsTab').addEventListener('change', async (e) => {
  const c = e.target.closest('.cell'); if (!c) return;
  const date = xsDate();
  const rec = JSON.parse(JSON.stringify(xsMap().get(date) || emptyRec(date)));
  {
    const len = PRIZES.find((p) => p[0] === c.dataset.k)[3];
    const v = c.value.replace(/\D/g, '').slice(0, len);
    if (v && v.length !== len) toast(`Ô này cần đủ ${len} chữ số.`);
    rec.p[c.dataset.k][+c.dataset.i] = v;
    c.value = v;
  }
  await saveXS(rec);
  renderLoto(rec);
});
$('#xsPrev').onclick = () => { $('#ud').value = addDays(xsDate(), -1); renderXS(); renderGallery(); };
$('#xsNext').onclick = () => { $('#ud').value = addDays(xsDate(), 1); renderXS(); renderGallery(); };
$('#ud').addEventListener('change', () => { renderXS(); renderGallery(); });
$('#xsDel').onclick = () => {
  const date = xsDate();
  if (!xsMap().has(date)) { toast('Ngày này chưa có kết quả.'); return; }
  ask(`Xóa bảng kết quả ngày ${vnDate(date)}? (Ảnh vẫn giữ nguyên.)`, async () => {
    await DB.delSynced('xs', xsMap().get(date)); S.xs = S.xs.filter((r) => r.date !== date); renderXS(); toast('Đã xóa.');
  }, 'Xóa');
};

// ---------- Mục 3: Thống kê & Tra soát ----------
function windowStats() {
  const end = $('#sd').value || today(), start = addDays(end, -(XS_DAYS - 1));
  const counts = Array(100).fill(0), byDate = Array.from({ length: 100 }, () => []);
  let days = 0;
  for (const r of S.xs) {
    if (r.date < start || r.date > end) continue;
    const ls = lotos(r); if (!ls.length) continue;
    days++;
    const c = {};
    for (const v of ls) { counts[+v]++; c[v] = (c[v] || 0) + 1; }
    for (const v in c) byDate[+v].push([r.date, c[v]]);
  }
  return { start, end, counts, byDate, days };
}
function renderStats() {
  const w = windowStats();
  $('#sRange').textContent = `Từ ${vnDate(w.start)} đến ${vnDate(w.end)} · có dữ liệu ${w.days}/${XS_DAYS} ngày` + (w.days < XS_DAYS ? ' (chưa đủ, kết quả chỉ tính trên các ngày đã có)' : '');
  // Mục 1
  const q = $('#sNum').value.replace(/\D/g, '');
  const out = $('#sOne');
  if (q.length !== 2) out.innerHTML = '<span class="hint">Gõ một số gồm 2 chữ số, từ 00 đến 99.</span>';
  else if (!w.days) out.innerHTML = '<span class="hint">Chưa có bảng kết quả nào trong 60 ngày này.</span>';
  else {
    const n = w.counts[+q], list = w.byDate[+q].sort((a, b) => b[0].localeCompare(a[0]));
    out.innerHTML = `<p class="big">Số <b>${q}</b> đã ra <b class="${n ? 'pos' : 'neg'}">${n} lần</b> trong ${XS_DAYS} ngày gần nhất.</p>` +
      (list.length ? '<p class="hint">Các ngày ra: ' + list.map(([d, c]) => `${vnDate(d).slice(0, 5)}${c > 1 ? ` (${c} lần)` : ''}`).join('; ') +
        '. ' + ((g) => g ? `Lần gần nhất cách đây ${g} ngày.` : 'Lần gần nhất là chính ngày đang tính.')(Math.round((new Date(w.end) - new Date(list[0][0])) / 864e5)) + '</p>' : '');
  }
  // Mục 2
  const hot = w.counts.map((c, i) => [two(i), c]).filter(([, c]) => c >= XS_HOT).sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0]));
  $('#sHot').innerHTML = !w.days ? '<span class="hint">Chưa có dữ liệu.</span>'
    : hot.length ? hot.map(([v, c]) => `<span class="num">${v} <small>(${c})</small></span>`).join('') : '<span class="hint">Chưa có số nào ra từ ' + XS_HOT + ' lần trở lên.</span>';
  // Mục 3
  const cold = w.counts.map((c, i) => [two(i), c]).filter(([, c]) => !c).map(([v]) => v);
  $('#sCold').innerHTML = !w.days ? '<span class="hint">Chưa có dữ liệu.</span>'
    : cold.length ? cold.map((v) => `<span class="num">${v}</span>`).join('') + `<p class="hint" style="width:100%;margin:6px 0 0">Tổng cộng ${cold.length} số.</p>` : '<span class="hint">Số nào cũng đã ra ít nhất 1 lần.</span>';
  renderDbStats(w);
  if (typeof renderGroupStats === 'function') { renderGroupStats(w); renderCau(); }
}

// Số ĐB = 2 số cuối của giải Đặc biệt
function renderDbStats(w) {
  const inWin = Array.from({ length: 100 }, () => []); // các ngày ra trong 60 ngày
  const last = Array(100).fill(null);                   // ngày ra gần nhất (tính cả trước 60 ngày)
  let first = null, dbDays = 0;
  for (const r of [...S.xs].sort((a, b) => a.date.localeCompare(b.date))) {
    const v = (r.p.db || [])[0] || '';
    if (r.date > w.end || !/^\d{5}$/.test(v)) continue;
    const n = +v.slice(-2);
    if (!first) first = r.date;
    last[n] = r.date;
    if (r.date >= w.start) { inWin[n].push(r.date); dbDays++; }
  }
  if (!dbDays) {
    $('#sDbHot').innerHTML = $('#sDbCold').innerHTML = '<span class="hint">Chưa có dữ liệu giải Đặc biệt trong 60 ngày này.</span>';
    return;
  }
  const gap = (d) => Math.round((new Date(w.end) - new Date(d)) / 864e5);
  const hot = inWin.map((ds, i) => [two(i), ds]).filter(([, ds]) => ds.length >= XS_DB_HOT)
    .sort((a, b) => b[1].length - a[1].length || a[0].localeCompare(b[0]));
  $('#sDbHot').innerHTML = hot.length
    ? hot.map(([v, ds]) => `<span class="num">${v} <small>(${ds.slice().reverse().map((d) => vnDate(d).slice(0, 5)).join('; ')})</small></span>`).join('')
    : `<span class="hint">Chưa có số ĐB nào ra từ ${two(XS_DB_HOT)} lần trở lên.</span>`;
  // Chưa ra trong 60 ngày: kèm số ngày chưa ra (lâu nhất xếp trước). Chưa từng thấy trong dữ liệu: "trên N ngày".
  const span = gap(first) + 1;
  const cold = inWin.map((ds, i) => [two(i), ds.length, last[i]]).filter(([, c]) => !c)
    .map(([v, , l]) => [v, l ? gap(l) : span, !l])
    .sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0]));
  $('#sDbCold').innerHTML = cold.map(([v, g, never]) => `<span class="num">${v} <small>(${never ? 'trên ' + (g - 1) : g})</small></span>`).join('') +
    `<p class="hint" style="width:100%;margin:6px 0 0">Tổng cộng ${cold.length} số.` + (cold.some((c) => c[2]) ? ` "trên N" là số chưa thấy trong dữ liệu đã nhập (dữ liệu mới có từ ${vnDate(first)}).` : '') + '</p>';
}
$('#sNum').addEventListener('input', (e) => { e.target.value = e.target.value.replace(/\D/g, '').slice(0, 2); renderStats(); });
$('#sd').addEventListener('change', renderStats);
