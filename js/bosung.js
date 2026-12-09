// Lý thuyết bổ sung (Claude tổng hợp, KHÔNG thuộc Cẩm nang của người dùng):
//   A. Cầu Pascal: ghép 5 chữ số ĐB + 5 chữ số G1, cộng 2 số liền kề (lấy hàng đơn vị) đến khi còn 2 chữ số → song thủ lô
//   B. Cầu vị trí tự dò: mỗi cặp vị trí (i, j) trong 107 chữ số của bảng tạo một số; cầu "chạy" n ngày nếu n ngày liền số đó về lô hôm sau
//   C. Lô rơi từ Đề: 2 số cuối ĐB hôm nay → lô hôm sau (và số lộn)
//   D. Phương pháp của Claude — "Tần suất dài hạn": xếp 100 số theo số lần về trên cả 27 giải trong 365 ngày
// Mọi phương pháp đều được đối chiếu với chọn ngẫu nhiên ở mục 6 (extraVerify).

const POS_N = 107; // 5 + 5 + 10 + 30 + 16 + 24 + 9 + 8 chữ số
const POS_LABEL = (() => {
  const out = [];
  for (const [key, name, n, len] of PRIZES) for (let i = 0; i < n; i++) for (let k = 0; k < len; k++) out.push(`${name}${n > 1 ? ' số ' + (i + 1) : ''}, chữ số thứ ${k + 1}`);
  return out;
})();
const boardDigits = (r) => PRIZES.flatMap(([k]) => r.p[k]).join('').split('').map(Number);

// A. Cầu Pascal
function pascalOf(r) {
  let d = (r.p.db[0] + r.p.g1[0]).split('').map(Number);
  const steps = [d.join('')];
  while (d.length > 2) { d = d.slice(1).map((x, i) => (x + d[i]) % 10); steps.push(d.join('')); }
  const n = d.join('');
  return { n, pair: uniq([n, rev(n)]), steps };
}

// B. Cầu vị trí tự dò: một lượt qua toàn bộ dữ liệu (nhanh), trả về dự đoán cho từng ngày kế tiếp
let posCache = { key: '', res: null };
function posPass(recs) {
  const key = recs.length + ':' + (recs.length ? recs[recs.length - 1].date + (recs[recs.length - 1].upd || '') : '');
  if (posCache.key === key) return posCache.res;
  const P = POS_N * POS_N, streak = new Int16Array(P);
  const preds = new Map(); // ngày dự đoán → { best, pairs:[{i,j,n}], nums }
  const predictFrom = (r) => {
    const d = boardDigits(r);
    let best = 0;
    for (let p = 0; p < P; p++) if (streak[p] > best) best = streak[p];
    if (best < 2) return { best, pairs: [], nums: [] };
    const pairs = [];
    for (let p = 0; p < P && pairs.length < 50; p++) if (streak[p] === best) { const i = (p / POS_N) | 0, j = p % POS_N; pairs.push({ i, j, n: '' + d[i] + d[j] }); }
    const cnt = {};
    for (const x of pairs) cnt[x.n] = (cnt[x.n] || 0) + 1;
    const nums = Object.keys(cnt).sort((a, b) => cnt[b] - cnt[a] || a.localeCompare(b)).slice(0, 3);
    return { best, pairs, nums, cnt };
  };
  for (let t = 0; t < recs.length; t++) {
    const r = recs[t], nx = recs[t + 1];
    const tomorrow = addDays(r.date, 1);
    preds.set(tomorrow, predictFrom(r));
    if (!nx || nx.date !== tomorrow) { streak.fill(0); continue; }
    const d = boardDigits(r), hit = new Uint8Array(100);
    for (const n of lotos(nx)) hit[+n] = 1;
    for (let i = 0; i < POS_N; i++) for (let j = 0; j < POS_N; j++) {
      const p = i * POS_N + j;
      if (i === j) continue;
      streak[p] = hit[d[i] * 10 + d[j]] ? streak[p] + 1 : 0;
    }
  }
  posCache = { key, res: preds };
  return preds;
}

// D. Tần suất dài hạn (365 ngày, cả 27 giải)
function longRank(T, recs) {
  const cnt = Object.fromEntries(NUMS.map((n) => [n, 0])), c3 = Array(10).fill(0);
  let days = 0;
  for (const r of recs) {
    if (r.date >= T || r.date < addDays(T, -365)) continue;
    days++;
    for (const n of lotos(r)) cnt[n]++;
    for (const o of lotoList(r)) if (o.v.length >= 3) c3[+o.v[o.v.length - 3]]++;
  }
  const ranked = [...NUMS].sort((a, b) => cnt[b] - cnt[a] || a.localeCompare(b));
  const cang = [...Array(10).keys()].sort((a, b) => c3[b] - c3[a] || a - b);
  return { ranked, cnt, cang, c3, days };
}

// Đối chiếu với ngẫu nhiên (thêm vào bảng mục 6)
function extraVerify(end) {
  const recs = fullRecs(), byDate = new Map(recs.map((r) => [r.date, r]));
  const start = addDays(end, -(verifyDays() - 1));
  const preds = posPass(recs.filter((r) => r.date <= end));
  const rows = {};
  const add = (title, loai, k, base, hit) => { const a = rows[title] || (rows[title] = { title, loai, k, n: 0, hit: 0, base: 0, v: 0 }); a.n++; a.base += base; a.v += base * (1 - base); if (hit) a.hit++; };
  const lp = (k) => 1 - Math.pow((100 - k) / 100, 27);
  const sizes = { '8x': lgSize('8x'), '7x': lgSize('7x'), '6x': lgSize('6x') };
  for (const r of recs) {
    if (r.date < start || r.date > end) continue;
    const nx = byDate.get(addDays(r.date, 1));
    if (!nx || nx.date > end) continue;
    const L = lotos(nx), e = nx.p.db[0].slice(-2), c = +nx.p.db[0][2];
    const pa = pascalOf(r);
    add('Bổ sung A – Cầu Pascal (song thủ lô)', 'lo', pa.pair.length, lp(pa.pair.length), pa.pair.some((n) => L.includes(n)));
    const ro = uniq([r.p.db[0].slice(-2), rev(r.p.db[0].slice(-2))]);
    add('Bổ sung C – Lô rơi từ Đề (song thủ)', 'lo', ro.length, lp(ro.length), ro.some((n) => L.includes(n)));
    const pp = preds.get(nx.date);
    if (pp && pp.nums.length) add('Bổ sung B – Cầu vị trí dài nhất (1–3 số)', 'lo', pp.nums.length, lp(pp.nums.length), pp.nums.some((n) => L.includes(n)));
    const LR = longRank(nx.date, recs);
    if (LR.days >= 30) {
      for (const [k, n] of Object.entries(sizes)) add(`Bổ sung D – Dàn Đề ${k} tần suất dài hạn (${n} số)`, 'de', n, n / 100, LR.ranked.slice(0, n).includes(e));
      add('Bổ sung D – Lô bạch thủ tần suất dài hạn', 'lo', 1, lp(1), L.includes(LR.ranked[0]));
      add('Bổ sung D – 2 càng tần suất dài hạn', 'de3', 2, 0.2, LR.cang.slice(0, 2).includes(c));
    }
  }
  return Object.values(rows);
}

// ---------- Hiển thị ----------
const LG_SIZES = { '8x': [80, 89, 89], '7x': [70, 79, 79], '6x': [60, 69, 69] };
const lgSize = (k) => +(($('#lz' + k) || {}).value || LG_SIZES[k][2]);
for (const k of ['8x', '7x', '6x']) {
  const sel = $('#lz' + k), [a, b, def] = LG_SIZES[k];
  sel.innerHTML = Array.from({ length: b - a + 1 }, (_, i) => a + i).map((n) => `<option value="${n}"${n === def ? ' selected' : ''}>${n} số</option>`).join('');
  sel.addEventListener('change', () => renderExtra());
}

function renderExtra() {
  const base = xsDate(), recs = fullRecs().filter((r) => r.date <= base), T = addDays(base, 1);
  const last = recs[recs.length - 1];
  // Mục 7: 3 ô dàn theo phương pháp D
  const LR = longRank(T, recs);
  for (const k of ['8x', '7x', '6x']) {
    const n = lgSize(k), dan = LR.ranked.slice(0, n).sort(), cut = LR.ranked.slice(n).sort();
    $('#ln' + k).innerHTML = LR.days ? numLine(dan, `${dan.length} số:`) + `<p class="hint">Bỏ ${cut.length} số về ít nhất: ${esc(joinNums(cut))}</p>` : '<p class="empty">Chưa có dữ liệu.</p>';
  }
  $('#lgNote').textContent = LR.days
    ? `Tính trên ${LR.days} ngày gần nhất (tối đa 365), cả 27 giải. Số về nhiều nhất: ${LR.ranked.slice(0, 3).map((n) => `${n} (${LR.cnt[n]} lần)`).join(',')}; ít nhất: ${LR.ranked.slice(-3).map((n) => `${n} (${LR.cnt[n]} lần)`).join(',')}; trung bình mỗi số ${(LR.days * 27 / 100).toFixed(1).replace('.', ',')} lần.`
    : '';
  // Mục 8
  $('#bsDay').textContent = `· cho ngày ${vnDate(T)}`;
  if (!last || last.date !== base) { $('#bsBody').innerHTML = `<p class="empty">Ngày ${vnDate(base)} chưa có đủ bảng kết quả 27 số.</p>`; return; }
  const pa = pascalOf(last);
  const ro = uniq([last.p.db[0].slice(-2), rev(last.p.db[0].slice(-2))]);
  const pp = posPass(recs).get(T);
  const posHtml = pp && pp.nums.length
    ? numLine(pp.nums, `Cầu dài nhất chạy ${pp.best} ngày liền, báo:`) +
      `<p class="hint">Có ${pp.pairs.length}${pp.pairs.length >= 50 ? '+' : ''} cầu cùng chạy ${pp.best} ngày. Ví dụ:</p><ul class="why">` +
      pp.pairs.slice(0, 4).map((x) => `<li><b>${x.n}</b>: ${esc(POS_LABEL[x.i])} ghép ${esc(POS_LABEL[x.j])}</li>`).join('') + '</ul>'
    : '<p class="hint">Chưa có cầu vị trí nào chạy từ 2 ngày liền trở lên (cần dữ liệu các ngày liên tiếp).</p>';
  $('#bsBody').innerHTML = `
    <div class="boxes two">
      <div class="box"><h3>A. Cầu Pascal <span class="hint">· Lô</span></h3>${numLine(pa.pair, 'Song thủ lô:')}<p class="hint">ĐB ${esc(last.p.db[0])} ghép G1 ${esc(last.p.g1[0])}: ${pa.steps.map(esc).join(' → ')}</p></div>
      <div class="box"><h3>B. Cầu vị trí tự dò <span class="hint">· Lô</span></h3>${posHtml}</div>
      <div class="box"><h3>C. Lô rơi từ Đề <span class="hint">· Lô</span></h3>${numLine(ro, 'Song thủ lô:')}<p class="hint">Đề hôm nay ${esc(last.p.db[0].slice(-2))} → theo dõi về lô ngày mai.</p></div>
      <div class="box"><h3>D. Tần suất dài hạn <span class="hint">· mọi hệ</span></h3>
        ${numLine(LR.ranked.slice(0, 12), 'Đề – 12 số về nhiều nhất:')}
        ${numLine([LR.ranked[0]], 'Lô – bạch thủ:')}
        ${numLine(LR.cang.slice(0, 2).map(String), 'Đề 3 càng – 2 càng:')}
        ${numLine(LR.cang.slice(0, 2).flatMap((c) => LR.ranked.slice(0, 4).map((n) => c + n)), 'Đề 3 càng – ghép 8 số:')}
        <p class="hint">Dàn Đề 8x / 7x / 6x của phương pháp này ở mục 7. Lô 3 càng: xem "8 số nóng" ở mục 7 (cũng tính 365 ngày).</p></div>
    </div>`;
}
