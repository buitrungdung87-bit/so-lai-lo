// Mục 6. Phần mềm tự nhận định — ĐỘC LẬP với Cẩm nang (người dùng muốn thêm tính khách quan).
// Chỉ dùng thống kê trên dữ liệu đã nhập:
//   - Tần suất ("nóng"): số / bộ / càng ra nhiều nhất trong một khoảng gần đây
//   - Độ gan: số / bộ / càng lâu chưa ra nhất
//   - Kiểm tra độ công bằng (kiểm định khi-bình phương): kết quả có lệch khỏi quay ngẫu nhiên hay không
// Mọi cách chọn đều được đối chiếu với chọn ngẫu nhiên ở mục 8 (selfVerify).

const SF = { DE_DAYS: 90, LO_DAYS: 30, LO3_DAYS: 365, FAIR_DAYS: 100000 }; // kiểm tra độ công bằng: toàn bộ dữ liệu

// Hàm phân phối chuẩn (để tính p của kiểm định)
function normCdf(z) {
  const t = 1 / (1 + 0.2316419 * Math.abs(z));
  const d = 0.3989423 * Math.exp(-z * z / 2);
  const p = d * t * (0.3193815 + t * (-0.3565638 + t * (1.781478 + t * (-1.821256 + t * 1.330274))));
  return z > 0 ? 1 - p : p;
}
// p-value của khi-bình phương (xấp xỉ Wilson – Hilferty)
function chiP(chi, df) {
  const z = (Math.pow(chi / df, 1 / 3) - (1 - 2 / (9 * df))) / Math.sqrt(2 / (9 * df));
  return 1 - normCdf(z);
}

const lo3Of = (r) => lotoList(r).filter((o) => o.v.length >= 3).map((o) => o.v.slice(-3));
const NUM3 = (i) => String(i).padStart(3, '0');

// Trạng thái thống kê cộng dồn: thêm dần từng ngày (theo thứ tự thời gian), các khung 30 / 90 / 365 ngày tự trượt.
// Nhờ vậy kiểm chứng trên 800+ ngày vẫn nhanh (không phải tính lại từ đầu cho mỗi ngày).
function selfState() {
  return {
    first: null, list: [], p: { de: 0, lo: 0, l3: 0 },
    deF: {}, deLast: {}, cangF: Array(10).fill(0), cangLast: Array(10).fill(null),
    loF: {}, loLast: {}, l3F: new Int32Array(1000), l3Last: Array(1000).fill(''),
  };
}
function stAdd(st, r) {
  if (!st.first) st.first = r.date;
  st.list.push(r);
  const e = r.p.db[0].slice(-2), c = +r.p.db[0][2];
  st.deLast[e] = r.date; st.cangLast[c] = r.date; st.deF[e] = (st.deF[e] || 0) + 1; st.cangF[c]++;
  for (const n of lotos(r)) { st.loLast[n] = r.date; st.loF[n] = (st.loF[n] || 0) + 1; }
  for (const v of lo3Of(r)) { st.l3F[+v]++; st.l3Last[+v] = r.date; }
}
// Bỏ khỏi các khung những ngày đã quá xa so với ngày T
function stSlide(st, T) {
  const L = st.list;
  for (const lim = addDays(T, -SF.DE_DAYS); st.p.de < L.length && L[st.p.de].date < lim; st.p.de++) {
    const r = L[st.p.de]; st.deF[r.p.db[0].slice(-2)]--; st.cangF[+r.p.db[0][2]]--;
  }
  for (const lim = addDays(T, -SF.LO_DAYS); st.p.lo < L.length && L[st.p.lo].date < lim; st.p.lo++) for (const n of lotos(L[st.p.lo])) st.loF[n]--;
  for (const lim = addDays(T, -SF.LO3_DAYS); st.p.l3 < L.length && L[st.p.l3].date < lim; st.p.l3++) for (const v of lo3Of(L[st.p.l3])) st.l3F[+v]--;
}
function stPicks(T, st) {
  if (!st.first) return null;
  const { deF, deLast, cangF, cangLast, loF, loLast, l3F, l3Last } = st, first = st.first;
  const gapOf = (d) => (d ? dayDiff(d, T) : dayDiff(first, T) + 1);
  const byHot = (F, L) => (a, b) => (F[b] || 0) - (F[a] || 0) || (L[b] || '').localeCompare(L[a] || '') || a.localeCompare(b);
  const byGan = (L) => (a, b) => gapOf(L[b]) - gapOf(L[a]) || a.localeCompare(b);
  const deHot = [...NUMS].sort(byHot(deF, deLast)).slice(0, 10);
  const deGan = [...NUMS].sort(byGan(deLast)).slice(0, 10);
  // Bộ: tần suất chia theo số lượng số của bộ (bộ kép 4 số, bộ thường 8 số) cho công bằng
  const boRate = (b) => boSet(b).reduce((s, n) => s + (deF[n] || 0), 0) / boSet(b).length;
  const boLast = (b) => boSet(b).map((n) => deLast[n] || '').sort().pop();
  const boHot = [...BO_NAMES].sort((a, b) => boRate(b) - boRate(a) || boLast(b).localeCompare(boLast(a)))[0];
  const boGan = [...BO_NAMES].sort((a, b) => gapOf(boLast(b) || null) - gapOf(boLast(a) || null) || a.localeCompare(b))[0];
  // Đề 3 càng: chữ số hàng trăm của ĐB
  const digits = [...Array(10).keys()];
  const cangHot = [...digits].sort((a, b) => cangF[b] - cangF[a] || (cangLast[b] || '').localeCompare(cangLast[a] || '') || a - b).slice(0, 2);
  const cangGan = [...digits].sort((a, b) => gapOf(cangLast[b]) - gapOf(cangLast[a]) || a - b).slice(0, 2);
  const de3Hot = cangHot.flatMap((c) => deHot.slice(0, 4).map((n) => c + n));
  // Lô 2 số
  const btHot = [...NUMS].sort(byHot(loF, loLast))[0];
  const pairScore = (n) => (loF[n] || 0) + (n[0] !== n[1] ? loF[rev(n)] || 0 : 0);
  const stHotBase = [...NUMS].filter((n) => n[0] <= n[1]).sort((a, b) => pairScore(b) - pairScore(a) || a.localeCompare(b))[0];
  const stHot = uniq([stHotBase, rev(stHotBase)]);
  const loGan = [...NUMS].sort(byGan(loLast)).slice(0, 10);
  // Lô 3 càng: 8 số về nhiều nhất (chọn nhanh trên mảng 000–999)
  const top = [];
  for (let i = 0; i < 1000; i++) {
    if (l3F[i] <= 0) continue;
    const better = (j) => l3F[i] > l3F[j] || (l3F[i] === l3F[j] && (l3Last[i] > l3Last[j] || (l3Last[i] === l3Last[j] && i < j)));
    let k = top.length;
    while (k > 0 && better(top[k - 1])) k--;
    if (k < 8) { top.splice(k, 0, i); if (top.length > 8) top.pop(); }
  }
  const lo3Hot = top.map(NUM3);
  const l3Map = Object.fromEntries(top.map((i) => [NUM3(i), l3F[i]]));
  return { T, days: st.list.length, deF, deLast, loF, loLast, cangF, l3F: l3Map, gapOf, deHot, deGan, boHot, boGan, boRate, boLast, cangHot, cangGan, de3Hot, btHot, stHot, loGan, lo3Hot };
}
// Cách chọn của phần mềm cho ngày T, chỉ dùng dữ liệu trước T
function selfPicks(T, recs) {
  const st = selfState();
  for (const r of recs) if (r.date < T) stAdd(st, r);
  stSlide(st, T);
  return stPicks(T, st);
}

// Kiểm tra độ công bằng của kết quả (365 ngày)
function fairness(end, recs) {
  const rs = recs.filter((r) => r.date <= end && r.date > addDays(end, -SF.FAIR_DAYS));
  const N = rs.length;
  if (!N) return null;
  const de = Array(100).fill(0), lo = Array(100).fill(0);
  for (const r of rs) { de[+r.p.db[0].slice(-2)]++; for (const n of lotos(r)) lo[+n]++; }
  const test = (cnt, total) => {
    const e = total / 100;
    const chi = cnt.reduce((s, o) => s + (o - e) * (o - e) / e, 0);
    const sd = Math.sqrt(e * 0.99);
    const odd = cnt.map((o, i) => ({ n: two(i), o, z: (o - e) / sd })).filter((x) => Math.abs(x.z) >= 3.5);
    return { total, e, p: chiP(chi, 99), odd };
  };
  return { N, de: test(de, N), lo: test(lo, N * XS_TOTAL) };
}

// Đối chiếu từng cách chọn với chọn ngẫu nhiên (cho mục 8)
function selfVerify(end) {
  const recs = fullRecs(), byDate = new Map(recs.map((r) => [r.date, r]));
  const start = addDays(end, -(verifyDays() - 1));
  const rows = {};
  const add = (title, loai, k, base, hit) => { const a = rows[title] || (rows[title] = { title, loai, k, n: 0, hit: 0, base: 0, v: 0 }); a.n++; a.base += base; a.v += base * (1 - base); if (hit) a.hit++; };
  const st = selfState();
  let fed = 0;
  for (const r of recs) {
    if (r.date < start || r.date > end) continue;
    const nx = byDate.get(addDays(r.date, 1));
    if (!nx || nx.date > end) continue;
    while (fed < recs.length && recs[fed].date < nx.date) stAdd(st, recs[fed++]);
    stSlide(st, nx.date);
    const P = stPicks(nx.date, st);
    if (!P) continue;
    const e = nx.p.db[0].slice(-2), c = +nx.p.db[0][2], e3 = nx.p.db[0].slice(-3), L = lotos(nx), L3 = lo3Of(nx);
    const lp = (k) => 1 - Math.pow((100 - k) / 100, 27), l3p = (k) => 1 - Math.pow((1000 - k) / 1000, 23);
    add('Đề: 10 số nóng', 'de', 10, 0.1, P.deHot.includes(e));
    add('Đề: 10 số gan', 'de', 10, 0.1, P.deGan.includes(e));
    add('Đề: Bộ nóng nhất', 'de', boSet(P.boHot).length, boSet(P.boHot).length / 100, boSet(P.boHot).includes(e));
    add('Đề: Bộ gan nhất', 'de', boSet(P.boGan).length, boSet(P.boGan).length / 100, boSet(P.boGan).includes(e));
    add('Đề 3 càng: 2 càng nóng', 'de3', 2, 0.2, P.cangHot.includes(c));
    add('Đề 3 càng: 2 càng gan', 'de3', 2, 0.2, P.cangGan.includes(c));
    add('Đề 3 càng: 8 số (càng nóng × Đề nóng)', 'de3', 8, 0.008, P.de3Hot.includes(e3));
    add('Lô: bạch thủ nóng', 'lo', 1, lp(1), L.includes(P.btHot));
    add('Lô: song thủ nóng', 'lo', P.stHot.length, lp(P.stHot.length), P.stHot.some((n) => L.includes(n)));
    add('Lô: 10 số gan', 'lo', 10, lp(10), P.loGan.some((n) => L.includes(n)));
    if (P.lo3Hot.length) add('Lô 3 càng: 8 số nóng', 'lo3', P.lo3Hot.length, l3p(P.lo3Hot.length), P.lo3Hot.some((n) => L3.includes(n)));
  }
  return Object.values(rows);
}

// ---------- Hiển thị mục 6 ----------
function renderSelf() {
  const base = fcBase(), recs = fullRecs().filter((r) => r.date <= base);
  const T = addDays(base, 1);
  $('#selfDay').textContent = fcLabel(base);
  const P = selfPicks(T, recs);
  if (!P) { $('#selfBody').hidden = true; $('#selfEmpty').hidden = false; return; }
  $('#selfBody').hidden = false; $('#selfEmpty').hidden = true;
  // Kiểm tra độ công bằng
  const F = fairness(base, recs);
  if (!F) { $('#selfFair').innerHTML = '<p class="empty">Chưa có dữ liệu trong 365 ngày gần nhất.</p>'; }
  else {
  const verdict = (t, what, minN) => {
    const few = F.N < minN ? ` <span class="hint">(mới có ${F.N} ngày, cần khoảng ${minN} ngày để kết luận chắc chắn)</span>` : '';
    const odd = t.odd.length ? ` Số lệch rõ: ${t.odd.map((x) => `${x.n} (${x.o} lần, kỳ vọng ${t.e.toFixed(1)})`).join(',')}.` : '';
    return t.p < 0.01
      ? `<li><b>${what}:</b> <span class="neg">có dấu hiệu lệch</span> (p = ${t.p.toFixed(3).replace('.', ',')}).${odd}${few}</li>`
      : `<li><b>${what}:</b> <span class="pos">không thấy lệch</span>, phù hợp với quay ngẫu nhiên (p = ${t.p.toFixed(2).replace('.', ',')}).${odd}${few}</li>`;
  };
  $('#selfFair').innerHTML = `<h3>Kiểm tra độ công bằng của kết quả (toàn bộ ${F.N} ngày dữ liệu)</h3><ul class="why">${verdict(F.de, 'Đề (2 số cuối ĐB)', 500)}${verdict(F.lo, 'Lô (27 giải)', 30)}</ul>
    <p class="hint">"p" nhỏ hơn 0,01 mới coi là lệch thật. Nếu không thấy lệch, nghĩa là mọi số có cơ hội như nhau: các cách chọn bên dưới chỉ là <b>mô tả</b> dữ liệu gần đây, không làm tăng cơ hội; mục 8 cho biết thực tế từng cách đúng bao nhiêu.</p>`;
  }
  const gapTxt = (d) => (d ? P.gapOf(d) + ' ngày' : 'chưa ra từ đầu dữ liệu');
  // Đề
  $('#sfDe').innerHTML =
    numLine(P.deHot, '10 số nóng:') + `<p class="hint">Ra nhiều nhất trong ${SF.DE_DAYS} ngày: ${P.deHot.slice(0, 5).map((n) => `${n} (${P.deF[n] || 0} lần)`).join(',')}…</p>` +
    numLine(P.deGan, '10 số gan:') + `<p class="hint">Lâu chưa ra nhất: ${P.deGan.slice(0, 5).map((n) => `${n} (${gapTxt(P.deLast[n])})`).join(',')}…</p>` +
    numLine(boSet(P.boHot), `Bộ nóng nhất – Bộ ${P.boHot}:`) + `<p class="hint">Trung bình ${P.boRate(P.boHot).toFixed(2).replace('.', ',')} lần mỗi số trong ${SF.DE_DAYS} ngày.</p>` +
    numLine(boSet(P.boGan), `Bộ gan nhất – Bộ ${P.boGan}:`) + `<p class="hint">${P.boLast(P.boGan) ? `Cả bộ đã ${gapTxt(P.boLast(P.boGan))} chưa ra.` : 'Cả bộ chưa ra từ đầu dữ liệu.'}</p>`;
  // Đề 3 càng
  $('#sfDe3').innerHTML =
    numLine(P.cangHot.map(String), '2 càng nóng:') + `<p class="hint">Chữ số hàng trăm của ĐB ra nhiều nhất trong ${SF.DE_DAYS} ngày: ${P.cangHot.map((c) => `${c} (${P.cangF[c]} lần)`).join(',')}.</p>` +
    numLine(P.cangGan.map(String), '2 càng gan:') +
    numLine(P.de3Hot, 'Ghép 2 càng nóng × 4 số Đề nóng nhất:');
  // Lô 2 số
  const CT = cangThongKe(T, recs);
  $('#sfLo').innerHTML =
    numLine([P.btHot], 'Bạch thủ nóng:') + `<p class="hint">Về ${P.loF[P.btHot] || 0} lần trong ${SF.LO_DAYS} ngày.</p>` +
    cang3Block([P.btHot], CT, 'Càng chọn lọc: chữ số hàng trăm về nhiều nhất trên 23 giải trong 365 ngày.') +
    numLine(P.stHot, 'Song thủ nóng:') + `<p class="hint">Cặp về nhiều nhất trong ${SF.LO_DAYS} ngày (cộng cả 2 số).</p>` +
    cang3Block(P.stHot, CT) +
    numLine(P.loGan, '10 lô gan:') + `<p class="hint">Lâu chưa về nhất: ${P.loGan.slice(0, 5).map((n) => `${n} (${gapTxt(P.loLast[n])})`).join(',')}…</p>`;
  // Lô 3 càng
  $('#sfLo3').innerHTML =
    `<p><b>Từ bạch thủ ${P.btHot} và song thủ ${P.stHot.join(',')} (khung Lô 2 số):</b></p>` +
    numLine(CT.slice(0, 4).map((c) => c + P.btHot), `Bạch thủ ${P.btHot} × 4 càng ${CT.slice(0, 4).join(',')}:`) +
    numLine(CT.slice(0, 4).flatMap((c) => P.stHot.map((n) => c + n)), `Song thủ ${P.stHot.join(',')} × 4 càng:`) +
    numLine([...Array(10).keys()].map((c) => c + P.btHot), `Bạch thủ ${P.btHot} đủ 10 càng:`) +
    '<p class="hint">Càng: chữ số hàng trăm về nhiều nhất trên 23 giải trong 365 ngày.</p>' +
    (P.lo3Hot.length
      ? numLine(P.lo3Hot, '8 số 3 càng nóng:') + `<p class="hint">3 số cuối của 23 giải (ĐB đến Giải Sáu) về nhiều nhất trong ${SF.LO3_DAYS} ngày: ${P.lo3Hot.slice(0, 4).map((n) => `${n} (${P.l3F[n]} lần)`).join(',')}…</p>`
      : '');
}
