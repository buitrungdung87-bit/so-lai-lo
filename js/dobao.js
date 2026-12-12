// Máy dò tín hiệu "báo" (Claude, 12/12/2026): tổng quát hoá kiểu cầu "Đề 21 – 14 ngày".
// Số báo: Đề về X (00–99) ngày D. Đánh ngày D + k (k = 1…21). 4 kiểu dự báo cho Đề ngày đánh:
//   P1: Tổng 2 chữ số đầu ĐB hôm trước + bóng (20 số)   — đúng kiểu cầu 21
//   P2: Tổng của chính số báo X + bóng (20 số)
//   P3: Bộ của số báo X (4 hoặc 8 số)
//   P4: số báo X hoặc số lộn của nó về lại (1–2 số)
// Chống "soi trúng do may": DÒ trên nửa đầu dữ liệu (60%), THỬ LẠI trên nửa sau (40%) chưa từng dùng để dò.

const DB_KMAX = 21;
const DB_KIND = {
  P1: 'Tổng 2 số đầu ĐB hôm trước + bóng (20 số)',
  P2: 'Tổng của số báo + bóng (20 số)',
  P3: 'Bộ của số báo',
  P4: 'Số báo hoặc số lộn về lại',
};
// Xác suất nhị thức P(X ≥ h) với n lần, tỷ lệ p
function binomTail(h, n, p) {
  if (h <= 0) return 1;
  let s = 0, c = 1; // c = C(n, i)
  for (let i = 0; i <= n; i++) {
    if (i > 0) c = (c * (n - i + 1)) / i;
    if (i >= h) s += c * Math.pow(p, i) * Math.pow(1 - p, n - i);
  }
  return Math.min(1, s);
}
const p4set = (x) => uniq([x, rev(x)]);
function dbPredict(kind, x, ref) {
  if (kind === 'P1') { const t = (+ref.p.db[0][0] + +ref.p.db[0][1]) % 10; return uniq([...tongSet(t), ...tongSet(B5(t))]); }
  if (kind === 'P2') { const t = tongOf(x); return uniq([...tongSet(t), ...tongSet(B5(t))]); }
  if (kind === 'P3') return boSet(x);
  return p4set(x);
}
let dbCache = { key: '', res: null };
function scanSignals(recs) {
  const key = recs.length + ':' + (recs.length ? recs[recs.length - 1].date + (recs[recs.length - 1].upd || '') : '');
  if (dbCache.key === key) return dbCache.res;
  const byDate = new Map(recs.map((r) => [r.date, r]));
  const split = recs.length ? recs[Math.floor(recs.length * 0.6)].date : '';
  const stat = {}; // key X|k|kind → {X,k,kind, dn, dh, dbase, vn, vh, vbase}
  for (const r of recs) {
    const x = r.p.db[0].slice(-2), disc = r.date < split;
    for (let k = 1; k <= DB_KMAX; k++) {
      const T = addDays(r.date, k), tr = byDate.get(T), ref = byDate.get(addDays(T, -1));
      if (!tr || !ref) continue;
      const e = tr.p.db[0].slice(-2);
      for (const kind of Object.keys(DB_KIND)) {
        const set = dbPredict(kind, x, ref), id = x + '|' + k + '|' + kind;
        const a = stat[id] || (stat[id] = { x, k, kind, dn: 0, dh: 0, dbase: 0, vn: 0, vh: 0, vbase: 0 });
        const hit = set.includes(e) ? 1 : 0, base = set.length / 100;
        if (disc) { a.dn++; a.dh += hit; a.dbase += base; } else { a.vn++; a.vh += hit; a.vbase += base; }
      }
    }
  }
  const all = Object.values(stat);
  for (const a of all) {
    a.dp = a.dn ? binomTail(a.dh, a.dn, a.dbase / a.dn) : 1;
    a.vp = a.vn ? binomTail(a.vh, a.vn, a.vbase / a.vn) : 1;
  }
  // Ứng viên: nửa đầu có ít nhất 4 lần thử, trúng nhiều bất thường (p < 0,01)
  const tested = all.filter((a) => a.dn >= 4);
  const cand = tested.filter((a) => a.dp < 0.01).sort((a, b) => a.dp - b.dp);
  // Số "cầu đẹp" dự kiến nếu hoàn toàn ngẫu nhiên: với mỗi quy tắc, xác suất may mắn đạt p < 0,01
  let expected = 0;
  for (const a of tested) {
    const p = a.dbase / a.dn;
    let h = 0; while (h <= a.dn && binomTail(h, a.dn, p) >= 0.01) h++;
    if (h <= a.dn) expected += binomTail(h, a.dn, p);
  }
  // Giữ được ở nửa sau: có ít nhất 3 lần thử, tỷ lệ trúng cao hơn ngẫu nhiên và p < 0,05
  for (const a of cand) a.keep = a.vn >= 3 && a.vh / a.vn > a.vbase / a.vn && a.vp < 0.05;
  const res = { split, nRules: all.length, nTested: tested.length, expected, cand, kept: cand.filter((a) => a.keep), first: recs[0] && recs[0].date, last: recs.length && recs[recs.length - 1].date, days: recs.length };
  dbCache = { key, res };
  return res;
}
const dbName = (a) => `Đề về ${a.x} → sau ${a.k} ngày → ${DB_KIND[a.kind]}`;

function renderScan() {
  const recs = fullRecs(), out = $('#dbOut');
  if (recs.length < 120) { out.innerHTML = `<p class="hint">Cần ít nhất khoảng 120 ngày dữ liệu (đang có ${recs.length}).</p>`; return; }
  const S0 = scanSignals(recs);
  let h = `<p><b>Đã thử ${S0.nRules.toLocaleString('vi-VN')} quy tắc</b> trên ${S0.days} ngày (${vnDate(S0.first)} – ${vnDate(S0.last)}). ` +
    `Dò trên nửa đầu (đến ${vnDate(S0.split)}), thử lại trên nửa sau.</p>` +
    `<p>Nửa đầu: <b>${S0.cand.length}</b> quy tắc "trúng đẹp bất thường" (p &lt; 0,01). Nếu kết quả hoàn toàn ngẫu nhiên, con số này vào khoảng <b>${Math.round(S0.expected)}</b> — tức là "cầu đẹp" luôn tìm được chỉ do may.</p>` +
    `<p><b>Giữ được ở nửa sau: ${S0.kept.length}</b> quy tắc.${S0.kept.length ? '' : ' Không có tín hiệu "báo" nào giữ được khi thử lại trên dữ liệu chưa dùng để dò.'}</p>`;
  const row = (a) => `<tr class="${a.keep ? 'win' : ''}"><td>${a.keep ? '★ ' : ''}${esc(dbName(a))}</td><td class="n">${a.dh}/${a.dn}</td><td class="n">${pct(a.dbase / a.dn)}</td><td class="n">${a.vn ? `${a.vh}/${a.vn}` : '—'}</td><td>${a.keep ? 'Giữ được' : a.vn < 3 ? 'Chưa đủ lần thử lại' : 'Mất ở nửa sau'}</td></tr>`;
  if (S0.cand.length) h += `<div class="scroll"><table class="mini kc"><thead><tr><th>Tín hiệu (ứng viên từ nửa đầu)</th><th class="n">Nửa đầu trúng</th><th class="n">Ngẫu nhiên</th><th class="n">Nửa sau trúng</th><th>Kết luận</th></tr></thead><tbody>` +
    [...S0.kept, ...S0.cand.filter((a) => !a.keep)].slice(0, 40).map(row).join('') + '</tbody></table></div>';
  // Cầu 21 của người chơi nằm ở đâu trong lần dò này
  const c21 = (scanSignals(recs).cand.find((a) => a.x === '21' && a.k === 14 && a.kind === 'P1'));
  h += `<p class="hint">Cầu "Đề 21 – 14 ngày" (khung H) ${c21 ? `có trong danh sách ứng viên: ${c21.keep ? 'giữ được' : 'không giữ được'} ở nửa sau.` : 'không nằm trong danh sách ứng viên của nửa đầu (xem lịch sử đầy đủ ở khung H, mục 7).'}</p>`;
  out.innerHTML = h;
}
$('#dbRun').onclick = () => { $('#dbRun').textContent = 'Dò lại'; renderScan(); renderExtra(); };

// Khung I (mục 7): các tín hiệu "giữ được" đang có hiệu lực cho ngày dự báo
function renderI(recs, T) {
  const box = $('#bsI');
  if (!box) return [];
  if (recs.length < 120) { box.innerHTML = '<h3>I. Tín hiệu báo (máy dò) <span class="hint">· Đề</span></h3><p class="hint">Cần ít nhất khoảng 120 ngày dữ liệu.</p>'; return []; }
  const S0 = scanSignals(recs), byDate = new Map(recs.map((r) => [r.date, r])), ref = byDate.get(addDays(T, -1));
  const live = [];
  for (const a of S0.kept) { const tr = byDate.get(addDays(T, -a.k)); if (tr && ref && tr.p.db[0].slice(-2) === a.x) live.push({ a, set: dbPredict(a.kind, a.x, ref).sort() }); }
  let h = '<h3>I. Tín hiệu báo (máy dò) <span class="hint">· Đề · chỉ dùng tín hiệu đã giữ được khi thử lại</span></h3>';
  if (!S0.kept.length) h += '<p class="hint">Máy dò chưa tìm được tín hiệu nào giữ được ở nửa sau dữ liệu (xem chi tiết ở thẻ Lý Thuyết XS → Máy dò tín hiệu báo). Khung này sẽ tự có số khi có tín hiệu đạt.</p>';
  else if (!live.length) h += `<p class="hint">Có ${S0.kept.length} tín hiệu đạt, nhưng ngày ${vnDate(T)} không có tín hiệu nào đến hạn.</p>`;
  else h += live.map((l) => numLine(l.set, `${esc(dbName(l.a))}:`)).join('');
  box.innerHTML = h;
  return live;
}
