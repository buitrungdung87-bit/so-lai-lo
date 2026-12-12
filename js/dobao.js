// Máy dò tín hiệu "báo" nhiều dạng (Claude): nguồn báo × độ trễ × kiểu dự báo cho 4 hệ.
//   Nguồn báo (ngày D): Đề về X · Giải Nhất về X · Lô X về từ 2 nháy · Đầu d câm · Đuôi d câm · Đề có Tổng d · Càng ĐB là d
//   Dự báo cho ngày D + k (k = 1…21):
//     Đề:        Tổng 2 số đầu ĐB hôm trước + bóng · Tổng + bóng · Bộ · số / lộn · Chạm · Đầu · Đuôi
//     Lô:        số / lộn về · Bộ có về · kép
//     Đề 3 càng: càng (chữ số hàng trăm ĐB)
//     Lô 3 càng: số báo ở 3 số cuối của 23 giải (đủ 10 càng)
// Chống "soi trúng do may": DÒ trên 60% dữ liệu đầu (p < 0,01, ≥ 4 lần), THỬ LẠI trên 40% sau với ngưỡng
// Bonferroni 0,05 / (số ứng viên) — dù dò hàng chục nghìn quy tắc, tín hiệu "giữ được" vẫn rất khó là do may.

const DB_KMAX = 21;
const DB_HE = { de: 'Đề', lo: 'Lô', de3: 'Đề 3 càng', lo3: 'Lô 3 càng' };
// Nguồn báo: trả về danh sách giá trị báo của một ngày
const DB_SRC = {
  de: { name: 'Đề về', two: true, vals: (r) => [r.p.db[0].slice(-2)] },
  g1: { name: 'Giải Nhất về', two: true, vals: (r) => [r.p.g1[0].slice(-2)] },
  lo2: { name: 'Lô về từ 2 nháy:', two: true, vals: (r) => { const c = {}; for (const n of lotos(r)) c[n] = (c[n] || 0) + 1; return Object.keys(c).filter((n) => c[n] >= 2); } },
  dau: { name: 'Đầu câm', two: false, vals: (r) => { const h = new Set(lotos(r).map((n) => n[0])); return [...'0123456789'].filter((d) => !h.has(d)); } },
  duoi: { name: 'Đuôi câm', two: false, vals: (r) => { const h = new Set(lotos(r).map((n) => n[1])); return [...'0123456789'].filter((d) => !h.has(d)); } },
  tong: { name: 'Đề có Tổng', two: false, vals: (r) => [String(tongOf(r.p.db[0].slice(-2)))] },
  cang: { name: 'Càng ĐB là', two: false, vals: (r) => [r.p.db[0][2]] },
};
const memo = {};
const mz = (k, f) => memo[k] || (memo[k] = f());
const tb = (t) => mz('tb' + t, () => uniq([...tongSet(t), ...tongSet(B5(t))]));
// Kiểu dự báo: { he, name, set(v, ref) } — set là tập số (Đề, Lô: 2 số; Đề 3 càng: chữ số càng; Lô 3 càng: 3 số)
const DB_TGT_TWO = {
  dP1: { he: 'de', name: 'Tổng 2 số đầu ĐB hôm trước + bóng', set: (v, ref) => tb((+ref.p.db[0][0] + +ref.p.db[0][1]) % 10) },
  dTB: { he: 'de', name: 'Tổng của số báo + bóng', set: (v) => tb(tongOf(v)) },
  dBO: { he: 'de', name: 'Bộ của số báo', set: (v) => boSet(v) },
  dXL: { he: 'de', name: 'số báo hoặc số lộn', set: (v) => uniq([v, rev(v)]) },
  lXL: { he: 'lo', name: 'số báo hoặc số lộn về', set: (v) => uniq([v, rev(v)]) },
  lBO: { he: 'lo', name: 'có số thuộc Bộ của số báo về', set: (v) => boSet(v) },
  cX: { he: 'de3', name: 'càng là một chữ số của số báo', set: (v) => uniq([v[0], v[1]]) },
  l3X: { he: 'lo3', name: 'số báo ở 3 số cuối (đủ 10 càng)', set: (v) => mz('l3' + v, () => [...Array(10).keys()].map((c) => c + v)) },
};
const DB_TGT_DIG = {
  dP1: DB_TGT_TWO.dP1,
  dCH: { he: 'de', name: 'Chạm của chữ số báo', set: (d) => mz('ch' + d, () => chamSet(+d)) },
  dTO: { he: 'de', name: 'Tổng của chữ số báo + bóng', set: (d) => tb(+d) },
  dDA: { he: 'de', name: 'Đầu là chữ số báo', set: (d) => mz('da' + d, () => NUMS.filter((n) => n[0] === d)) },
  dDU: { he: 'de', name: 'Đuôi là chữ số báo', set: (d) => mz('du' + d, () => NUMS.filter((n) => n[1] === d)) },
  lKE: { he: 'lo', name: 'lô kép của chữ số báo và bóng', set: (d) => uniq([d + d, '' + B5(+d) + B5(+d)]) },
  cD: { he: 'de3', name: 'càng là chữ số báo hoặc bóng', set: (d) => uniq([d, String(B5(+d))]) },
};
// Tỷ lệ ngẫu nhiên của một tập (một ngày)
function dbBase(he, size) {
  if (he === 'de') return size / 100;
  if (he === 'de3') return size / 10;
  if (he === 'lo') return 1 - Math.pow((100 - size) / 100, 27);
  return 1 - Math.pow((1000 - size) / 1000, 23);
}
// Phân phối nhị thức: P(X ≥ h) và xác suất may mắn đạt p < alpha (tính một lượt O(n))
function binomPmf(n, p) {
  const out = new Array(n + 1);
  out[0] = Math.pow(1 - p, n);
  for (let i = 1; i <= n; i++) out[i] = out[i - 1] * ((n - i + 1) / i) * (p / (1 - p));
  return out;
}
function binomTail(h, n, p) { if (h <= 0) return 1; const f = binomPmf(n, p); let s = 0; for (let i = h; i <= n; i++) s += f[i]; return Math.min(1, s); }
function chanceBelow(n, p, alpha) {
  const f = binomPmf(n, p); let s = 0, best = 0;
  for (let i = n; i >= 0; i--) { s += f[i]; if (s < alpha) best = s; else break; }
  return best;
}

let dbCache = { key: '', res: null };
function scanSignals(recs) {
  const key = recs.length + ':' + (recs.length ? recs[recs.length - 1].date + (recs[recs.length - 1].upd || '') : '');
  if (dbCache.key === key) return dbCache.res;
  const byDate = new Map(recs.map((r) => [r.date, r]));
  const split = recs[Math.floor(recs.length * 0.6)].date;
  // Dữ liệu ngày đích tính sẵn
  const info = new Map(recs.map((r) => {
    const lo = new Uint8Array(100); for (const n of lotos(r)) lo[+n] = 1;
    return [r.date, { e: r.p.db[0].slice(-2), c: r.p.db[0][2], lo, l3: new Set(lo3Of(r)) }];
  }));
  const hitOf = (he, set, I) => {
    if (he === 'de') return set.includes(I.e);
    if (he === 'de3') return set.includes(I.c);
    if (he === 'lo') return set.some((n) => I.lo[+n]);
    return set.some((n) => I.l3.has(n));
  };
  const stat = new Map();
  for (const r of recs) {
    const disc = r.date < split;
    for (const [sk, src] of Object.entries(DB_SRC)) {
      const tgts = src.two ? DB_TGT_TWO : DB_TGT_DIG;
      for (const v of src.vals(r)) for (let k = 1; k <= DB_KMAX; k++) {
        const T = addDays(r.date, k), I = info.get(T), ref = byDate.get(addDays(T, -1));
        if (!I || !ref) continue;
        for (const [tk, t] of Object.entries(tgts)) {
          const set = t.set(v, ref), base = dbBase(t.he, set.length);
          if (base > 0.85) continue; // tập quá lớn, gần như luôn trúng → không có ý nghĩa
          const id = sk + '|' + v + '|' + k + '|' + tk;
          let a = stat.get(id);
          if (!a) stat.set(id, (a = { sk, v, k, tk, he: t.he, dn: 0, dh: 0, db: 0, vn: 0, vh: 0, vb: 0 }));
          const hit = hitOf(t.he, set, I) ? 1 : 0;
          if (disc) { a.dn++; a.dh += hit; a.db += base; } else { a.vn++; a.vh += hit; a.vb += base; }
        }
      }
    }
  }
  const all = [...stat.values()], tested = all.filter((a) => a.dn >= 4);
  let expected = 0;
  const cand = [];
  for (const a of tested) {
    const p = a.db / a.dn;
    expected += chanceBelow(a.dn, p, 0.01);
    a.dp = binomTail(a.dh, a.dn, p);
    if (a.dp < 0.01 && a.dh / a.dn > p) cand.push(a);
  }
  cand.sort((a, b) => a.dp - b.dp);
  const alpha = 0.05 / Math.max(1, cand.length);
  for (const a of cand) {
    a.vp = a.vn ? binomTail(a.vh, a.vn, a.vb / a.vn) : 1;
    a.keep = a.vn >= 3 && a.vh / a.vn > a.vb / a.vn && a.vp < alpha;
  }
  const byHe = {};
  for (const he of Object.keys(DB_HE)) byHe[he] = { tested: tested.filter((a) => a.he === he).length, cand: cand.filter((a) => a.he === he).length, kept: cand.filter((a) => a.he === he && a.keep).length };
  const res = { split, alpha, nRules: all.length, nTested: tested.length, expected, cand, kept: cand.filter((a) => a.keep), byHe, first: recs[0].date, last: recs[recs.length - 1].date, days: recs.length };
  dbCache = { key, res };
  return res;
}
const dbTgt = (a) => (DB_SRC[a.sk].two ? DB_TGT_TWO : DB_TGT_DIG)[a.tk];
const dbName = (a) => `${DB_SRC[a.sk].name} ${a.v} → sau ${a.k} ngày → ${DB_HE[a.he]}: ${dbTgt(a).name}`;
const dbSet = (a, ref) => dbTgt(a).set(a.v, ref).slice().sort();

function renderScan() {
  const recs = fullRecs(), out = $('#dbOut');
  if (recs.length < 120) { out.innerHTML = `<p class="hint">Cần ít nhất khoảng 120 ngày dữ liệu (đang có ${recs.length}).</p>`; return; }
  const S0 = scanSignals(recs), he = $('#dbHe').value, onlyKept = $('#dbKept').checked;
  let h = `<p><b>Đã thử ${S0.nRules.toLocaleString('vi-VN')} quy tắc</b> trên ${S0.days} ngày (${vnDate(S0.first)} – ${vnDate(S0.last)}): 7 nguồn báo × độ trễ 1–21 ngày × các kiểu dự báo cho Đề, Lô, Đề 3 càng, Lô 3 càng. Dò trên phần đầu (đến ${vnDate(S0.split)}), thử lại trên phần sau.</p>` +
    `<p>Phần đầu: <b>${S0.cand.length}</b> quy tắc "trúng đẹp bất thường" — nếu kết quả hoàn toàn ngẫu nhiên thì con số này vào khoảng <b>${Math.round(S0.expected)}</b>.</p>` +
    `<p><b>Giữ được ở phần sau: ${S0.kept.length}</b>${S0.kept.length ? '' : ' — không có tín hiệu "báo" nào giữ được khi thử lại trên dữ liệu chưa dùng để dò'}.</p>` +
    '<div class="dbsum">' + Object.entries(DB_HE).map(([k, n]) => `<span><b>${n}</b>: ${S0.byHe[k].cand} ứng viên · <b class="${S0.byHe[k].kept ? 'pos' : ''}">${S0.byHe[k].kept} giữ được</b></span>`).join('') + '</div>';
  let list = [...S0.kept, ...S0.cand.filter((a) => !a.keep)];
  if (he !== 'all') list = list.filter((a) => a.he === he);
  if (onlyKept) list = list.filter((a) => a.keep);
  h += list.length
    ? '<div class="dblist">' + list.slice(0, 20).map((a) => `<div class="dbi ${a.keep ? 'win' : ''}"><div class="dbn">${a.keep ? '★ ' : ''}${esc(dbName(a))}</div>` +
      `<div class="hint">Phần đầu trúng <b>${a.dh}/${a.dn}</b> (ngẫu nhiên ${pct(a.db / a.dn)}) · Phần sau trúng <b>${a.vn ? `${a.vh}/${a.vn}` : '—'}</b>${a.vn ? ` (ngẫu nhiên ${pct(a.vb / a.vn)})` : ''} · <b>${a.keep ? 'Giữ được' : a.vn < 3 ? 'Chưa đủ lần thử lại' : 'Không giữ được'}</b></div></div>`).join('') + '</div>' +
      (list.length > 20 ? `<p class="hint">… và ${list.length - 20} ứng viên khác (đều không giữ được hoặc chưa đủ lần thử lại).</p>` : '')
    : '<p class="hint">Không có tín hiệu nào phù hợp bộ lọc.</p>';
  out.innerHTML = h;
}
$('#dbRun').onclick = () => { $('#dbRun').textContent = 'Dò lại'; $('#dbRun').disabled = true; setTimeout(() => { renderScan(); renderExtra(); if (typeof renderCompare === 'function') renderCompare(); $('#dbRun').disabled = false; }, 30); };
$('#dbHe').addEventListener('change', () => { if ($('#dbOut').innerHTML) renderScan(); });
$('#dbKept').addEventListener('change', () => { if ($('#dbOut').innerHTML) renderScan(); });

// Tín hiệu giữ được đang đến hạn cho ngày T
function dbLive(recs, T) {
  if (recs.length < 120) return [];
  const S0 = scanSignals(recs), byDate = new Map(recs.map((r) => [r.date, r])), ref = byDate.get(addDays(T, -1));
  if (!ref) return [];
  const live = [];
  for (const a of S0.kept) { const tr = byDate.get(addDays(T, -a.k)); if (tr && DB_SRC[a.sk].vals(tr).includes(a.v)) live.push({ a, set: dbSet(a, ref) }); }
  return live;
}
// Khung I (mục 7)
function renderI(recs, T) {
  const box = $('#bsI');
  if (!box) return;
  let h = '<h3>I. Tín hiệu báo (máy dò) <span class="hint">· Đề, Lô, Đề 3 càng, Lô 3 càng · chỉ tín hiệu đã giữ được khi thử lại</span></h3>';
  if (recs.length < 120) { box.innerHTML = h + '<p class="hint">Cần ít nhất khoảng 120 ngày dữ liệu.</p>'; return; }
  const S0 = scanSignals(recs), live = dbLive(recs, T);
  if (!S0.kept.length) h += '<p class="hint">Máy dò chưa tìm được tín hiệu nào giữ được ở phần sau dữ liệu (chi tiết ở thẻ Lý Thuyết XS → Máy dò tín hiệu báo). Khung này sẽ tự có số khi có tín hiệu đạt.</p>';
  else if (!live.length) h += `<p class="hint">Có ${S0.kept.length} tín hiệu đạt, nhưng ngày ${vnDate(T)} không có tín hiệu nào đến hạn.</p>`;
  else for (const he of Object.keys(DB_HE)) {
    const ls = live.filter((l) => l.a.he === he);
    if (ls.length) h += `<p class="thsub">${DB_HE[he]}</p>` + ls.map((l) => numLine(l.set, `${esc(dbName(l.a))}:`)).join('');
  }
  box.innerHTML = h;
}
