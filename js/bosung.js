// Lý thuyết bổ sung (Claude tổng hợp, KHÔNG thuộc Cẩm nang của người dùng):
//   A. Cầu Pascal: ghép 5 chữ số ĐB + 5 chữ số G1, cộng 2 số liền kề (lấy hàng đơn vị) đến khi còn 2 chữ số → song thủ lô
//   B. Cầu vị trí tự dò: mỗi cặp vị trí (i, j) trong 107 chữ số của bảng tạo một số; cầu "chạy" n ngày nếu n ngày liền số đó về lô hôm sau
//   C. Lô rơi từ Đề: 2 số cuối ĐB hôm nay → lô hôm sau (và số lộn)
//   D. Phương pháp của Claude — "Tần suất dài hạn": xếp 100 số theo số lần về trên cả 27 giải trong 365 ngày
// Mọi phương pháp đều được đối chiếu với chọn ngẫu nhiên ở mục 9 (extraVerify).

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

// Đối chiếu với ngẫu nhiên (thêm vào bảng mục 9)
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
  // H: cầu Đề 21 – 14 ngày (đúng như người chơi), và biến thể áp dụng MỌI ngày để xem số 21 có thật sự quan trọng không
  for (const r of recs) {
    if (r.date < start || r.date > end) continue;
    const nx = byDate.get(addDays(r.date, 1));
    if (!nx || nx.date > end) continue;
    const te = tongOf(nx.p.db[0].slice(-2)), ab = r.p.db[0].slice(0, 2), t = (+ab[0] + +ab[1]) % 10;
    const c = c21For(nx.date, byDate);
    if (c) { add('Bổ sung H – Cầu Đề 21 sau 14 ngày: Tổng T + bóng (20 số)', 'de', 20, 0.2, te === c.t || te === B5(c.t)); add('Bổ sung H – Cầu Đề 21 sau 14 ngày: chỉ Tổng T (10 số)', 'de', 10, 0.1, te === c.t); }
    add('Bổ sung H (biến thể mọi ngày): Tổng 2 số đầu ĐB hôm trước + bóng (20 số)', 'de', 20, 0.2, te === t || te === B5(t));
  }
  // E: quy luật rút từ dàn người chơi khác; F: dàn tự tạo
  const eRules = growRules(), fNames = dtSelected();
  if (eRules.length || fNames.length) {
    for (const r of recs) {
      if (r.date < start || r.date > end) continue;
      const nx = byDate.get(addDays(r.date, 1));
      if (!nx || nx.date > end) continue;
      const lib = featureLib(r, recs), e = nx.p.db[0].slice(-2);
      if (eRules.length) { const d = danWithout(lib, eRules.map((x) => x.name)); if (d.length < 100) add('Bổ sung E – Theo dàn người chơi khác (Đề)', 'de', d.length, d.length / 100, d.includes(e)); }
      if (fNames.length) { const d = danWithout(lib, fNames); if (d.length < 100) add('Bổ sung F – Dàn tự tạo (Đề)', 'de', d.length, d.length / 100, d.includes(e)); }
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
  const base = fcBase(), recs = fullRecs().filter((r) => r.date <= base), T = addDays(base, 1);
  const last = recs[recs.length - 1];
  // Mục 6: 3 ô dàn theo phương pháp D
  const LR = longRank(T, recs);
  for (const k of ['8x', '7x', '6x']) {
    const n = lgSize(k), dan = LR.ranked.slice(0, n).sort(), cut = LR.ranked.slice(n).sort();
    $('#ln' + k).innerHTML = LR.days ? numLine(dan, `${dan.length} số:`) + `<p class="hint">Bỏ ${cut.length} số về ít nhất: ${esc(joinNums(cut))}</p>` : '<p class="empty">Chưa có dữ liệu.</p>';
  }
  $('#lgNote').textContent = LR.days
    ? `Tính trên ${LR.days} ngày gần nhất (tối đa 365), cả 27 giải. Số về nhiều nhất: ${LR.ranked.slice(0, 3).map((n) => `${n} (${LR.cnt[n]} lần)`).join(',')}; ít nhất: ${LR.ranked.slice(-3).map((n) => `${n} (${LR.cnt[n]} lần)`).join(',')}; trung bình mỗi số ${(LR.days * 27 / 100).toFixed(1).replace('.', ',')} lần.`
    : '';
  // Mục 7
  $('#bsDay').textContent = fcLabel(base);
  renderGrow(last, recs);
  if (!last || last.date !== base) { $('#bsBody').innerHTML = `<p class="empty">Ngày ${vnDate(base)} chưa có đủ bảng kết quả 27 số.</p>`; return; }
  const CT = LR.cang, CTwhy = 'Càng chọn lọc: chữ số hàng trăm về nhiều nhất trên 23 giải trong 365 ngày.';
  const pa = pascalOf(last);
  const ro = uniq([last.p.db[0].slice(-2), rev(last.p.db[0].slice(-2))]);
  const pp = posPass(recs).get(T);
  const posHtml = pp && pp.nums.length
    ? numLine(pp.nums, `Cầu dài nhất chạy ${pp.best} ngày liền, báo:`) +
      cang3Block(pp.nums, CT, CTwhy) +
      `<p class="hint">Có ${pp.pairs.length}${pp.pairs.length >= 50 ? '+' : ''} cầu cùng chạy ${pp.best} ngày. Ví dụ:</p><ul class="why">` +
      pp.pairs.slice(0, 4).map((x) => `<li><b>${x.n}</b>: ${esc(POS_LABEL[x.i])} ghép ${esc(POS_LABEL[x.j])}</li>`).join('') + '</ul>'
    : '<p class="hint">Chưa có cầu vị trí nào chạy từ 2 ngày liền trở lên (cần dữ liệu các ngày liên tiếp).</p>';
  $('#bsBody').innerHTML = `
    <div class="boxes two">
      <div class="box"><h3>A. Cầu Pascal <span class="hint">· Lô</span></h3>${numLine(pa.pair, 'Song thủ lô:')}<p class="hint">ĐB ${esc(last.p.db[0])} ghép G1 ${esc(last.p.g1[0])}: ${pa.steps.map(esc).join(' → ')}</p>${cang3Block(pa.pair, CT, CTwhy)}</div>
      <div class="box"><h3>B. Cầu vị trí tự dò <span class="hint">· Lô</span></h3>${posHtml}</div>
      <div class="box"><h3>C. Lô rơi từ Đề <span class="hint">· Lô</span></h3>${numLine(ro, 'Song thủ lô:')}<p class="hint">Đề hôm nay ${esc(last.p.db[0].slice(-2))} → theo dõi về lô ngày mai.</p>${cang3Block(ro, CT, CTwhy)}</div>
      <div class="box"><h3>D. Tần suất dài hạn <span class="hint">· mọi hệ</span></h3>
        ${numLine(LR.ranked.slice(0, 12), 'Đề – 12 số về nhiều nhất:')}
        ${numLine([LR.ranked[0]], 'Lô – bạch thủ:')}${cang3Block([LR.ranked[0]], LR.cang, CTwhy)}
        ${numLine(LR.cang.slice(0, 2).map(String), 'Đề 3 càng – 2 càng:')}
        ${numLine(LR.cang.slice(0, 2).flatMap((c) => LR.ranked.slice(0, 4).map((n) => c + n)), 'Đề 3 càng – ghép 8 số:')}
        <p class="hint">Dàn Đề 8x / 7x / 6x của phương pháp này ở mục 6. Lô 3 càng: xem "8 số nóng" ở mục 6 (cũng tính 365 ngày).</p></div>
    </div>`;
}

// ---------- Mục 7 lớn dần: E (từ phân tích dàn người khác), F (dàn tự tạo), G (ghi chú nhanh chờ chuyển thành cầu) ----------
const DT_ID = 'cfg-dan-tu-tao';
// Loại các số thuộc những lý do có tên trong danh sách (tên lấy từ thư viện lý do của phần "Phân tích dàn")
function danWithout(lib, names) {
  const out = new Set();
  for (const f of lib) if (names.includes(f.name)) for (const n of f.set) out.add(n);
  return NUMS.filter((n) => !out.has(n));
}
// Quy luật đủ tin cậy rút ra từ dàn người chơi khác: lặp lại ≥ 3 ngày và ≥ 60% số ngày; mỗi bước lấy 1 quy luật
function growRules() {
  if (typeof parseDans !== 'function') return [];
  const r = S.lt.find((x) => x.id === 'cfg-dan-nguoi-khac');
  if (!r || !r.text) return [];
  const days = parseDans(r.text);
  if (!days.length) return [];
  const A = analyzeDans(days, 'danh'), need = Math.max(3, Math.ceil(days.length * 0.6)), seen = new Set(), out = [];
  for (const a of A.repeat) if (a.days.size >= need && !seen.has(a.step)) { seen.add(a.step); out.push({ ...a, nDays: A.nDays }); }
  return out;
}
function dtSelected() {
  const r = S.lt.find((x) => x.id === DT_ID);
  try { return r ? JSON.parse(r.text || '[]') : []; } catch (e) { return []; }
}
let dtNamesKey = '';
function renderGrow(last, recs) {
  if (last) renderH(recs, addDays(last.date, 1)); else $('#bsH').innerHTML = '';
  if (last && typeof renderI === 'function') renderI(recs, addDays(last.date, 1));
  const lib = last ? featureLib(last, recs) : featureLib(null, recs);
  // E
  const rules = growRules();
  const rawDays = (() => { const r = S.lt.find((x) => x.id === 'cfg-dan-nguoi-khac'); return r && r.text && typeof parseDans === 'function' ? parseDans(r.text).length : 0; })();
  let eh = '<h3>E. Theo dàn người chơi khác <span class="hint">· tự động · Đề</span></h3>';
  if (!rawDays) eh += '<p class="hint">Chưa có dữ liệu. Dán dàn của người chơi khác ở thẻ <b>Lý Thuyết XS → Phân tích dàn của người chơi khác</b>; khi phần mềm tìm được quy luật đủ tin cậy, khung này tự áp dụng.</p>';
  else if (!rules.length) eh += `<p class="hint">Đã có ${rawDays} ngày dàn, nhưng chưa có quy luật loại nào lặp lại đủ tin cậy (cần lặp lại ít nhất 3 ngày và từ 60% số ngày trở lên). Khung này sẽ tự có số khi đủ điều kiện.</p>`;
  else {
    const dan = danWithout(lib, rules.map((x) => x.name));
    eh += '<ul class="why">' + rules.map((x) => `<li>${esc(x.step)}: loại <b>${esc(x.name)}</b> (gặp ${x.days.size}/${x.nDays} ngày)</li>`).join('') + '</ul>' +
      numLine(dan, `Dàn ${dan.length} số:`) + '<p class="hint">Lưu ý: quy luật được rút ra từ chính những ngày đã dán, nên kiểm chứng ở mục 9 có thể đẹp hơn thực tế; hãy xem tiếp khi có thêm ngày mới.</p>';
  }
  $('#bsE').innerHTML = eh;
  // F: danh sách lý do để chọn (chỉ dựng lại khi danh sách đổi, để không làm đóng khung đang mở)
  const sel = dtSelected();
  const names = lib.map((f) => f.name), key = names.join('|');
  if (key !== dtNamesKey) {
    dtNamesKey = key;
    const groups = [['Theo kết quả hôm trước', 0], ['Nhóm số cố định', 1], ['Cầu Cẩm nang, Pascal (đang có hiệu lực)', 2]];
    $('#dtList').innerHTML = groups.map(([g, t]) => {
      const fs = lib.filter((f) => f.tier === t || (t === 1 && f.tier === undefined));
      return fs.length ? `<p class="dtg">${g}</p><div class="dtl">` + fs.map((f) => `<label class="dtc"><input type="checkbox" value="${esc(f.name)}"${sel.includes(f.name) ? ' checked' : ''}> ${esc(f.name)} <span class="hint">(${f.set.size})</span></label>`).join('') + '</div>' : '';
    }).join('');
  } else document.querySelectorAll('#dtList input').forEach((i) => { i.checked = sel.includes(i.value); });
  $('#dtCount').textContent = sel.length ? `· đang chọn ${sel.length}` : '· chưa chọn';
  if (!sel.length) $('#dtOut').innerHTML = '<p class="hint">Chưa chọn lý do nào.</p>';
  else {
    const dan = danWithout(lib, sel);
    $('#dtOut').innerHTML = `<p class="hint">Đang loại: ${esc(sel.join('; '))}.</p>` + numLine(dan, `Dàn ${dan.length} số:`);
  }
  // G: ghi chú nhanh mới nhất
  const notes = S.lt.filter((x) => x.type === 'note').sort((a, b) => b.at - a.at).slice(0, 5);
  $('#bsG').innerHTML = '<h3>G. Từ Ghi chú nhanh và Ảnh lý thuyết <span class="hint">· chờ chuyển thành cách tính</span></h3>' + (notes.length
    ? '<p class="hint">Ghi chú là chữ tự do nên phần mềm chưa tự hiểu được. Khi muốn biến ghi chú thành cầu, gửi cho Claude; Claude sẽ thêm thành khung mới trong mục này và có kiểm chứng ở mục 9.</p><ul class="why">' +
      notes.map((x) => `<li><span class="hint">${esc(new Date(x.at).toLocaleDateString('vi-VN'))}:</span> ${esc(x.text.length > 160 ? x.text.slice(0, 160) + '…' : x.text)}</li>`).join('') + '</ul>'
    : '<p class="hint">Chưa có ghi chú nhanh nào (thẻ Lý Thuyết XS → Ghi chú nhanh).</p>') + (() => {
    const imgs = S.lt.filter((x) => x.type === 'img' && (x.fmt || 'cho') === 'cho').sort((a, b) => b.at - a.at);
    return imgs.length ? `<p class="hint" style="margin-top:8px"><b>Ảnh lý thuyết chờ phân tích (${imgs.length}):</b> ${esc(imgs.slice(0, 8).map((x) => x.name).join('; '))}${imgs.length > 8 ? '…' : ''}. Gửi các ảnh này cho Claude để chuyển thành cầu.</p>` : '';
  })();
}
$('#dtList').addEventListener('change', async () => {
  const names = [...document.querySelectorAll('#dtList input:checked')].map((i) => i.value);
  const old = S.lt.find((x) => x.id === DT_ID);
  const rec = { ...(old || { id: DT_ID, type: 'cfg', at: Date.now() }), text: JSON.stringify(names) };
  await DB.putSynced('lt', rec);
  S.lt = S.lt.filter((x) => x.id !== DT_ID).concat(rec);
  renderExtra();
});

// ---------- H. Cầu Đề 21 – chu kỳ 14 ngày (giải mã từ ảnh của người chơi khác, 12/12/2026) ----------
// Khi ĐB ngày D về 2 số cuối 21 → đánh ngày D + 14 (cùng thứ, 2 tuần sau).
// Lấy 2 chữ số đầu của ĐB ngày liền trước ngày đánh, cộng lấy hàng đơn vị = Tổng T → Đề theo Tổng T và bóng dương của T.
const C21_TRIGGER = '21', C21_GAP = 14;
function c21For(T, byDate) {
  const trig = byDate.get(addDays(T, -C21_GAP)), ref = byDate.get(addDays(T, -1));
  if (!trig || trig.p.db[0].slice(-2) !== C21_TRIGGER || !ref) return null;
  const ab = ref.p.db[0].slice(0, 2), t = (+ab[0] + +ab[1]) % 10;
  return { trig, ref, ab, t, dan10: tongSet(t), dan20: uniq([...tongSet(t), ...tongSet(B5(t))]).sort() };
}
// Lịch sử: mọi lần Đề về 21 trong dữ liệu, cầu trúng hay trượt
function c21History(recs) {
  const byDate = new Map(recs.map((r) => [r.date, r]));
  return recs.filter((r) => r.p.db[0].slice(-2) === C21_TRIGGER).map((r) => {
    const T = addDays(r.date, C21_GAP), x = byDate.get(T), ref = byDate.get(addDays(T, -1));
    if (!ref) return { d: r.date, T, pending: true };
    const ab = ref.p.db[0].slice(0, 2), t = (+ab[0] + +ab[1]) % 10;
    if (!x) return { d: r.date, T, ab, t, pending: true };
    const e = x.p.db[0].slice(-2), te = tongOf(e);
    return { d: r.date, T, ab, t, e, te, hitT: te === t, hit20: te === t || te === B5(t) };
  });
}
function renderH(recs, T) {
  const byDate = new Map(recs.map((r) => [r.date, r]));
  const now = c21For(T, byDate), hist = c21History(recs);
  const done = hist.filter((h) => !h.pending), h20 = done.filter((h) => h.hit20).length, hT = done.filter((h) => h.hitT).length;
  let h = '<h3>H. Cầu Đề 21 – chu kỳ 14 ngày <span class="hint">· từ ảnh người chơi khác · Đề</span></h3>' +
    '<p class="hint">Khi Đề về <b>21</b> vào ngày D thì đánh ngày <b>D + 14</b> (cùng thứ, 2 tuần sau): lấy <b>2 chữ số đầu</b> của ĐB ngày liền trước, cộng lấy hàng đơn vị được <b>Tổng T</b>; Đề theo <b>Tổng T và bóng dương của T</b> (20 số).</p>';
  if (now) {
    h += `<p><b class="pos">Hôm nay có cầu:</b> Đề 21 ngày ${vnDate(now.trig.date)} → ngày ${vnDate(T)} là ngày thứ 14. ĐB ngày ${vnDate(now.ref.date)} là ${esc(now.ref.p.db[0])}: ${now.ab[0]} + ${now.ab[1]} → <b>Tổng ${now.t}</b>, bóng ${B5(now.t)}.</p>` +
      numLine(now.dan10, `Tổng ${now.t} (10 số):`) + numLine(now.dan20, `Tổng ${now.t} và ${B5(now.t)} (20 số):`);
  } else {
    const next = hist.filter((x) => x.T >= T).sort((a, b) => a.T.localeCompare(b.T))[0];
    h += `<p class="hint"><b>Ngày ${vnDate(T)} không có cầu</b> (14 ngày trước đó Đề không về 21).${next ? ` Lần áp dụng tới: ngày <b>${vnDate(next.T)}</b> (Đề 21 ngày ${vnDate(next.d)}).` : ''}</p>`;
  }
  h += `<p class="hint"><b>Trên toàn bộ dữ liệu:</b> Đề về 21 có ${hist.length} lần; đã biết kết quả ${done.length} lần → trúng Tổng T + bóng ${h20}/${done.length}${done.length ? ` (${pct(h20 / done.length)}, ngẫu nhiên 20%)` : ''}; trúng đúng Tổng T ${hT}/${done.length}${done.length ? ` (${pct(hT / done.length)}, ngẫu nhiên 10%)` : ''}. Xem thêm ở mục 9.</p>`;
  if (hist.length) h += `<details class="thtab"><summary>Lịch sử từng lần (${hist.length})</summary><div class="scroll"><table class="mini kc"><thead><tr><th>Đề 21 ngày</th><th>Ngày đánh</th><th>2 số đầu → Tổng</th><th>Đề thực tế</th><th>Kết quả</th></tr></thead><tbody>` +
    hist.slice().reverse().map((x) => `<tr class="${x.hit20 ? 'win' : ''}"><td>${vnDate(x.d)}</td><td>${vnDate(x.T)}</td><td>${x.ab ? `${x.ab} → ${x.t} (bóng ${B5(x.t)})` : '—'}</td><td>${x.e ? `${x.e} (Tổng ${x.te})` : '—'}</td><td>${x.pending ? 'chưa có kết quả' : x.hitT ? 'Trúng Tổng T' : x.hit20 ? 'Trúng bóng' : 'Trượt'}</td></tr>`).join('') + '</tbody></table></div></details>';
  $('#bsH').innerHTML = h;
  return now;
}
