// Mục 9. Phân tích dàn của người khác (dàn lồng nhau 9x → 0x).
// Với mỗi ngày: lấy nhóm số bị loại ở từng bước (100 → 9x, 9x → 8x, …), so với một thư viện "lý do loại"
// tính trên bảng kết quả hôm trước (Chạm, Tổng, Bộ, Kép, số ĐB/G1 hôm trước, lô về, gan, cầu Cẩm nang…),
// chấm mức khớp, rồi tìm lý do lặp lại qua nhiều ngày.

// ---------- Đọc dữ liệu dán vào ----------
// Chấp nhận: dòng có ngày (dd/mm/yyyy hoặc dd-mm-yyyy), các dòng "9x: 00,01,…" hoặc "Dàn 9x (95 số)" rồi các số ở dòng sau.
function parseDans(text) {
  const src = fold(String(text || '').replace(/\r/g, ''));
  const dateRe = /(\d{1,2})\s*[-/.]\s*(\d{1,2})\s*[-/.]\s*(\d{4})/g;
  const marks = [];
  let m;
  while ((m = dateRe.exec(src))) marks.push({ i: m.index, end: m.index + m[0].length, date: m[3] + '-' + two(+m[2]) + '-' + two(+m[1]) });
  const days = [];
  marks.forEach((mk, k) => {
    const block = src.slice(mk.end, k + 1 < marks.length ? marks[k + 1].i : src.length)
      .replace(/\(\s*\d+\s*so\s*\)/g, ' ').replace(/\b\d+\s*so\b/g, ' '); // bỏ "(95 số)", "95 số"
    const lab = /(?:^|[^\d])(\d)\s*x\b/g, labs = [];
    let x;
    while ((x = lab.exec(block))) labs.push({ name: x[1] + 'x', start: x.index, end: x.index + x[0].length });
    const levels = [];
    labs.forEach((l, i) => {
      const seg = block.slice(l.end, i + 1 < labs.length ? labs[i + 1].start : block.length);
      const nums = uniq(seg.match(/\b\d{2}\b/g) || []).sort();
      if (nums.length) levels.push({ name: l.name, nums });
    });
    if (levels.length) days.push({ date: mk.date, levels: levels.sort((a, b) => b.nums.length - a.nums.length) });
  });
  const best = new Map();
  for (const d of days) if (!best.has(d.date)) best.set(d.date, d);
  return [...best.values()].sort((a, b) => a.date.localeCompare(b.date));
}

// ---------- Thư viện lý do loại / chọn (tính trên dữ liệu đến hết ngày R) ----------
function featureLib(R, recs) {
  const F = [];
  const add = (name, set) => { const s = new Set(set); if (s.size && s.size < 100) F.push({ name, set: s }); };
  for (let k = 0; k <= 9; k++) {
    add(`Chạm ${k}`, chamSet(k)); add(`Tổng ${k}`, tongSet(k)); add(`Chạm Tổng ${k}`, chamTongSet(k));
    add(`Đầu ${k}`, NUMS.filter((n) => +n[0] === k)); add(`Đuôi ${k}`, NUMS.filter((n) => +n[1] === k));
  }
  for (const b of BO_NAMES) add(`Bộ ${b}`, boSet(b));
  for (const k of Object.keys(KEP)) add(KEP[k].name, kepSet(k));
  add('Số chẵn – chẵn', NUMS.filter((n) => n[0] % 2 === 0 && n[1] % 2 === 0)); add('Số lẻ – lẻ', NUMS.filter((n) => n[0] % 2 && n[1] % 2));
  add('Số chẵn – lẻ', NUMS.filter((n) => n[0] % 2 === 0 && n[1] % 2)); add('Số lẻ – chẵn', NUMS.filter((n) => n[0] % 2 && n[1] % 2 === 0));
  add('Số nhỏ 00–49', NUMS.slice(0, 50)); add('Số to 50–99', NUMS.slice(50));
  if (!R) return F;
  const rel = F.length; // các lý do thêm từ đây là "tương đối" theo bảng hôm trước
  // Lý do "tương đối" theo bảng hôm trước (tên giữ nguyên qua các ngày nên so được nhiều ngày)
  for (const [lbl, v] of [['ĐB', R.p.db[0]], ['Giải Nhất', R.p.g1[0]]]) {
    const e = v.slice(-2), a = +e[0], b = +e[1];
    add(`Số ${lbl} hôm trước (+ lộn)`, uniq([e, rev(e)]));
    add(`Bóng ${lbl} hôm trước (+ lộn)`, uniq([bongN(e), rev(bongN(e))]));
    add(`Chạm đầu ${lbl} hôm trước`, chamSet(a)); add(`Chạm đuôi ${lbl} hôm trước`, chamSet(b));
    add(`Chạm 2 chữ số ${lbl} hôm trước`, uniq([...chamSet(a), ...chamSet(b)]));
    add(`Tổng ${lbl} hôm trước`, tongSet(tongOf(e))); add(`Chạm Tổng ${lbl} hôm trước`, chamTongSet(tongOf(e)));
    add(`Bộ ${lbl} hôm trước`, boSet(e));
    add(`Đầu ${lbl} hôm trước`, NUMS.filter((n) => +n[0] === a)); add(`Đuôi ${lbl} hôm trước`, NUMS.filter((n) => +n[1] === b));
    add(`Đầu bằng đuôi ${lbl} hôm trước`, NUMS.filter((n) => +n[0] === b)); add(`Đuôi bằng đầu ${lbl} hôm trước`, NUMS.filter((n) => +n[1] === a));
  }
  const L = lotos(R), cnt = {};
  for (const n of L) cnt[n] = (cnt[n] || 0) + 1;
  add('Lô về hôm trước', L); add('Lô không về hôm trước', NUMS.filter((n) => !cnt[n]));
  add('Lô về từ 2 nháy hôm trước', Object.keys(cnt).filter((n) => cnt[n] >= 2));
  const heads = new Set(L.map((n) => n[0])), tails = new Set(L.map((n) => n[1]));
  add('Đầu câm hôm trước', NUMS.filter((n) => !heads.has(n[0]))); add('Đuôi câm hôm trước', NUMS.filter((n) => !tails.has(n[1])));
  add('Giải Bảy hôm trước (+ lộn)', R.p.g7.flatMap((v) => [v, rev(v)]));
  const past = recs.filter((r) => r.date <= R.date);
  const deIn = (days) => uniq(past.filter((r) => r.date > addDays(R.date, -days)).map((r) => r.p.db[0].slice(-2)));
  const loIn = (days) => uniq(past.filter((r) => r.date > addDays(R.date, -days)).flatMap((r) => lotos(r)));
  add('Đề đã về 7 ngày gần nhất', deIn(7)); add('Đề đã về 30 ngày gần nhất', deIn(30));
  add('Lô đã về 3 ngày gần nhất', loIn(3)); add('Lô chưa về 3 ngày gần nhất', NUMS.filter((n) => !loIn(3).includes(n)));
  const lastDe = {};
  for (const r of past) lastDe[r.p.db[0].slice(-2)] = r.date;
  if (past.length >= 30) for (const g of [30, 60, 100]) add(`Đề gan từ ${g} ngày`, NUMS.filter((n) => !lastDe[n] || dayDiff(lastDe[n], R.date) >= g));
  const pa = pascalOf(R); add('Cầu Pascal hôm trước (song thủ)', pa.pair);
  // Tín hiệu Đề của Cẩm nang còn hiệu lực cho ngày hôm sau
  const T = addDays(R.date, 1), byDate = new Map(past.map((r) => [r.date, r]));
  const seen = new Set();
  for (const s of activeSignals(T, byDate)) {
    if (s.loai !== 'de' || !s.inKhung || seen.has(s.title)) continue;
    seen.add(s.title);
    add(`Cẩm nang: ${s.title}`, uniq([...s.nums, ...s.dan]));
  }
  // Mức ưu tiên khi hai lý do cho cùng nhóm số: 0 = theo kết quả hôm trước, 1 = nhóm số cố định, 2 = cầu Cẩm nang / Pascal
  F.forEach((f, i) => { f.rel = i >= rel; f.tier = /^Cẩm nang|^Cầu Pascal/.test(f.name) ? 2 : f.rel ? 0 : 1; });
  return F;
}

// Giải thích một nhóm số X bằng các lý do: tham lam, ưu tiên lý do phủ nhiều và ít "lọt ra ngoài"
function explain(X, lib) {
  const xs = new Set(X), out = [];
  const minHit = X.length <= 3 ? 1 : 2;
  const score = lib.map((f) => { let h = 0; for (const n of f.set) if (xs.has(n)) h++; return { f, h, p: h / f.set.size, r: h / X.length }; })
    .filter((s) => s.h >= minHit && s.p >= 0.7);
  let left = new Set(X);
  for (let guard = 0; guard < 6 && left.size; guard++) {
    let best = null, bh = 0;
    const hl = score.map((s) => { let h = 0; for (const n of s.f.set) if (left.has(n)) h++; return h; });
    score.forEach((s, i) => {
      const h = hl[i];
      // ưu tiên: phủ nhiều hơn → khớp chặt hơn → lý do tương đối (theo bảng hôm trước)
      if (h > bh || (h === bh && best && (s.p > best.p || (s.p === best.p && s.f.tier < best.f.tier)))) { best = s; bh = h; }
    });
    if (!best || bh < minHit) break;
    const alts = score.filter((s, i) => s !== best && hl[i] === bh && s.p === best.p).map((s) => s.f.name);
    out.push({ name: best.f.name, alts, hit: best.h, size: best.f.set.size, p: best.p });
    for (const n of best.f.set) left.delete(n);
  }
  const covered = X.length - left.size;
  return { picks: out, covered, total: X.length, left: [...left].sort() };
}

// Phân tích toàn bộ
function analyzeDans(days, mode) {
  const recs = fullRecs(), byDate = new Map(recs.map((r) => [r.date, r]));
  const rows = [], agg = {};
  for (const d of days) {
    const refDate = mode === 'lap' ? d.date : addDays(d.date, -1);
    const playDate = mode === 'lap' ? addDays(d.date, 1) : d.date;
    const R = byDate.get(refDate), P = byDate.get(playDate);
    const lib = featureLib(R, recs);
    const steps = [];
    let prev = NUMS;
    for (const lv of d.levels) {
      const cur = new Set(lv.nums), removed = prev.filter((n) => !cur.has(n));
      const extra = lv.nums.filter((n) => !prev.includes(n));
      const label = prev === NUMS ? `100 → ${lv.name}` : `${steps[steps.length - 1].name} → ${lv.name}`;
      const ex = removed.length ? explain(removed, lib) : { picks: [], covered: 0, total: 0, left: [] };
      steps.push({ name: lv.name, label, size: lv.nums.length, removed, extra, ex });
      for (const p of ex.picks) for (const nm of [p.name, ...p.alts]) {
        const a = agg[label + '|' + nm] || (agg[label + '|' + nm] = { step: label, name: nm, days: new Set(), hits: 0, rel: lib.find((f) => f.name === nm)?.rel, tier: lib.find((f) => f.name === nm)?.tier ?? 1 });
        a.days.add(d.date); a.hits += p.hit;
      }
      prev = lv.nums;
    }
    const core = d.levels[d.levels.length - 1];
    const coreEx = explainKeep(core.nums, lib);
    const e = P ? P.p.db[0].slice(-2) : null;
    rows.push({ d, refDate, playDate, hasR: !!R, e, steps, core, coreEx, inLv: e ? d.levels.filter((l) => l.nums.includes(e)).map((l) => l.name) : [] });
  }
  const order = (st) => { const m = st.match(/(\d)x$/); return m ? 9 - +m[1] : 0; };
  const repeat = Object.values(agg).filter((a) => a.days.size >= 2).sort((a, b) => order(a.step) - order(b.step) || b.days.size - a.days.size || a.tier - b.tier || b.hits - a.hits);
  return { rows, repeat, nDays: days.length };
}
// Dàn nhỏ nhất (0x – 1x): những lý do "chứa trọn" các số được giữ
function explainKeep(keep, lib) {
  const ks = new Set(keep);
  return lib.map((f) => { let h = 0; for (const n of ks) if (f.set.has(n)) h++; return { name: f.name, h, size: f.set.size }; })
    .filter((s) => s.h >= Math.max(2, Math.ceil(keep.length * 0.6)) && s.size <= 40)
    .sort((a, b) => b.h / keep.length - a.h / keep.length || a.size - b.size).slice(0, 5);
}

// ---------- Giao diện ----------
let ptDays = [];
function renderPT() {
  const out = $('#ptOut');
  if (!ptDays.length) { out.innerHTML = ''; return; }
  const A = analyzeDans(ptDays, $('#ptMode').value);
  let h = `<p><b>Đọc được ${A.nDays} ngày.</b> ${A.nDays < 5 ? '<span class="neg">Mới có ' + A.nDays + ' ngày: quy luật tìm được chỉ là gợi ý, cần thêm ngày để chắc chắn.</span>' : ''}</p>`;
  // Tổng quan từng ngày
  h += '<div class="scroll"><table class="mini"><thead><tr><th>Ngày đánh</th><th>Các mức dàn</th><th>Đề ngày đó</th><th>Trúng ở mức</th></tr></thead><tbody>' +
    A.rows.map((r) => `<tr><td>${vnDate(r.playDate)}${r.hasR ? '' : '<div class="neg hint">thiếu bảng kết quả ngày ' + vnDate(r.refDate) + '</div>'}</td><td>${r.d.levels.map((l) => `${l.name} (${l.nums.length})`).join(' · ')}</td><td><b>${r.e || '—'}</b></td><td>${r.e ? (r.inLv.length ? `<span class="pos">${r.inLv.join(', ')}</span>` : '<span class="neg">trượt cả</span>') : 'chưa có kết quả'}</td></tr>`).join('') + '</tbody></table></div>';
  // Quy luật lặp lại
  h += '<h3 style="margin-top:14px">Quy luật lặp lại qua nhiều ngày</h3>' + (A.repeat.length
    ? '<ul class="why">' + A.repeat.filter((a, i, arr) => arr.findIndex((b) => b.step === a.step && b.days.size === a.days.size) === i || a.days.size < arr.find((b) => b.step === a.step).days.size).slice(0, 15).map((a) => `<li><b>${esc(a.step)}</b>: loại <b>${esc(a.name)}</b> — gặp <b>${a.days.size}/${A.nDays}</b> ngày${a.rel ? '' : ' <span class="hint">(lý do cố định, không phụ thuộc kết quả hôm trước)</span>'}</li>`).join('') + '</ul>'
    : '<p class="hint">Chưa thấy lý do nào lặp lại từ 2 ngày trở lên.</p>');
  // Chi tiết từng ngày
  h += A.rows.map((r) => `<details class="sigday"><summary><b>${vnDate(r.playDate)}</b> · chi tiết từng bước loại</summary>
    <table class="mini"><thead><tr><th>Bước</th><th class="n">Bỏ</th><th>Lý do khớp (số khớp / số của lý do)</th><th>Chưa giải thích</th></tr></thead><tbody>` +
    r.steps.map((s) => `<tr><td>${esc(s.label)}${s.extra.length ? `<div class="neg hint">thêm ${s.extra.length} số không có ở mức trước</div>` : ''}</td><td class="n">${s.removed.length}</td><td>${s.ex.picks.length ? s.ex.picks.map((p) => `${esc(p.name)} <span class="hint">(${p.hit}/${p.size})${p.alts.length ? ' · cũng là: ' + esc(p.alts.slice(0, 3).join('; ')) : ''}</span>`).join('<br>') : '<span class="hint">—</span>'}${s.removed.length ? `<div class="hint">giải thích được ${s.ex.covered}/${s.ex.total} số</div>` : ''}</td><td class="hint">${esc(joinNums(s.ex.left))}</td></tr>`).join('') +
    `</tbody></table><p class="hint"><b>Dàn nhỏ nhất ${esc(r.core.name)}</b> (${esc(joinNums(r.core.nums))}) nằm gọn trong: ${r.coreEx.length ? r.coreEx.map((c) => `${esc(c.name)} (${c.h}/${r.core.nums.length})`).join('; ') : 'chưa thấy lý do nào'}.</p></details>`).join('');
  out.innerHTML = h;
}
$('#ptRead').onclick = () => {
  ptDays = parseDans($('#ptText').value);
  if (!ptDays.length) toast('Không đọc được ngày nào. Mỗi ngày cần có dòng ngày (dd/mm/yyyy) và các dòng "9x: …".');
  renderPT();
};
$('#ptMode').addEventListener('change', renderPT);

// Lưu nội dung dán vào (đồng bộ giữa các máy, dạng bản ghi cài đặt trong kho "lt")
const PT_ID = 'cfg-dan-nguoi-khac';
let ptTimer = null;
$('#ptText').addEventListener('input', () => {
  clearTimeout(ptTimer);
  ptTimer = setTimeout(async () => {
    const old = S.lt.find((x) => x.id === PT_ID);
    const rec = { ...(old || { id: PT_ID, type: 'cfg', at: Date.now() }), text: $('#ptText').value.slice(0, 20000) };
    await DB.putSynced('lt', rec);
    S.lt = S.lt.filter((x) => x.id !== PT_ID).concat(rec);
  }, 1500);
});
function loadPT() {
  const r = S.lt.find((x) => x.id === PT_ID);
  if (r && document.activeElement !== $('#ptText') && $('#ptText').value !== r.text) $('#ptText').value = r.text;
}
