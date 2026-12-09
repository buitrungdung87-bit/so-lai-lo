// Mục 8. Tổng Hợp So Sánh 3 Dự Báo: gom MỌI số đã lọt vào mục 5 (Cẩm nang), 6 (Phần mềm), 7 (Lý thuyết bổ sung)
// theo từng hệ (Đề, Đề 3 càng, Lô 2 số, Lô 3 càng), rồi xếp hạng:
//   1) số dự báo có mặt (3 → 2 → 1)
//   2) tổng điểm (bạch thủ / cối 3 · song thủ / lót / nóng / càng chọn lọc 2 · nhóm phụ 1 · dàn rộng 0,25 – 1)
//   3) tần suất về trên toàn bộ dữ liệu
// Không bỏ sót số nào.

const TH_SRC = { 5: 'Cẩm nang (mục 5)', 6: 'Phần mềm (mục 6)', 7: 'Bổ sung (mục 7)' };
const TH_HE = [['de', 'Đề (2 số cuối ĐB)'], ['de3', 'Đề 3 càng'], ['lo', 'Lô 2 số'], ['lo3', 'Lô 3 càng']];

function thCollect(base, recs) {
  const T = addDays(base, 1), last = recs[recs.length - 1];
  const B = { de: new Map(), de3: new Map(), lo: new Map(), lo3: new Map() };
  // pick = số "lọt vào" dự báo (tính vào mức chung); bonus = chỉ cộng điểm (dàn rộng)
  const add = (he, src, nums, s, tag, pick = true) => {
    for (const n of uniq(nums)) {
      const m = B[he].get(n) || { n, src: {}, bonus: 0 };
      if (pick) { const o = m.src[src] || { s: 0, tags: [] }; o.s = Math.max(o.s, s); if (!o.tags.includes(tag)) o.tags.push(tag); m.src[src] = o; }
      else m.bonus += s;
      B[he].set(n, m);
    }
  };
  const full10 = (nums) => uniq(nums).flatMap((n) => [...Array(10).keys()].map((c) => c + n));
  const x4 = (nums, cs) => uniq(cs).slice(0, 4).flatMap((c) => uniq(nums).map((n) => c + n));

  // ---- Mục 5: Cẩm nang ----
  const F = forecast(T, recs), R = F.R;
  add('de', 5, F.coi, 3, 'cối');
  add('de', 5, F.de12.filter((n) => !F.coi.includes(n)), 2, 'lót');
  for (const [k, w] of [['6x', 0.5], ['7x', 0.35], ['8x', 0.25]]) add('de', 5, R.ranked.slice(0, danSize(k)), w, 'dàn ' + k, false);
  const cang5 = F.cangDe.slice(0, 2);
  add('de3', 5, cang5.flatMap((c) => F.coi.map((n) => c + n)), 2, 'càng × cối');
  if (F.loRank.length) {
    const bt = F.loRank[0];
    add('lo', 5, [bt], 3, 'bạch thủ');
    for (const p of F.pairs) add('lo', 5, p, 2, 'song thủ');
    add('lo', 5, F.loRank.slice(1, 13), 1, 'có tín hiệu');
    add('lo3', 5, x4([bt], cangCamNang(bt, F.l3v)), 2, 'bạch thủ × 4 càng');
    add('lo3', 5, full10([bt]), 0.5, 'bạch thủ đủ 10 càng');
    for (const p of F.pairs) { add('lo3', 5, x4(p, cangCamNang(p[0], F.l3v)), 2, 'song thủ × 4 càng'); add('lo3', 5, full10(p), 0.5, 'song thủ đủ 10 càng'); }
  }
  if (F.lo3) add('lo3', 5, F.lo3.nums, 2, 'dàn Lô 3 càng');
  for (const s of F.lo3Sig) add('lo3', 5, s.nums3, 2, 'lô 2 nháy gánh càng');

  // ---- Mục 6: Phần mềm ----
  const P = selfPicks(T, recs), LR = longRank(T, recs), CT = LR.cang;
  if (P) {
    add('de', 6, P.deHot, 2, '10 số nóng');
    add('de', 6, P.deGan, 2, '10 số gan');
    add('de', 6, boSet(P.boHot), 2, 'Bộ nóng ' + P.boHot);
    add('de', 6, boSet(P.boGan), 1.5, 'Bộ gan ' + P.boGan);
    add('de3', 6, P.de3Hot, 2, 'càng nóng × Đề nóng');
    add('lo', 6, [P.btHot], 3, 'bạch thủ nóng');
    add('lo', 6, P.stHot, 2, 'song thủ nóng');
    add('lo', 6, P.loGan, 1, 'lô gan');
    add('lo3', 6, x4([P.btHot], CT), 2, 'bạch thủ × 4 càng'); add('lo3', 6, full10([P.btHot]), 0.5, 'bạch thủ đủ 10 càng');
    add('lo3', 6, x4(P.stHot, CT), 2, 'song thủ × 4 càng'); add('lo3', 6, full10(P.stHot), 0.5, 'song thủ đủ 10 càng');
    add('lo3', 6, P.lo3Hot, 2, '3 càng nóng');
  }
  for (const [k, w] of [['6x', 0.5], ['7x', 0.35], ['8x', 0.25]]) add('de', 6, LR.ranked.slice(0, lgSize(k)), w, 'dàn ' + k, false);

  // ---- Mục 7: Lý thuyết bổ sung ----
  if (last) {
    add('de', 7, LR.ranked.slice(0, 4), 3, 'D – top 4');
    add('de', 7, LR.ranked.slice(4, 12), 2, 'D – 12 số');
    add('de3', 7, LR.cang.slice(0, 2).flatMap((c) => LR.ranked.slice(0, 4).map((n) => c + n)), 2, 'D – càng × Đề');
    const pa = pascalOf(last).pair, ro = uniq([last.p.db[0].slice(-2), rev(last.p.db[0].slice(-2))]);
    const pp = posPass(recs).get(T), pos = pp && pp.nums.length ? pp.nums : [];
    add('lo', 7, [LR.ranked[0]], 3, 'D – bạch thủ');
    add('lo', 7, pa, 2, 'A – Pascal'); add('lo', 7, ro, 2, 'C – lô rơi');
    if (pos.length) add('lo', 7, pos, 2, `B – cầu vị trí ${pp.best} ngày`);
    for (const [nums, tag] of [[[LR.ranked[0]], 'D'], [pa, 'A'], [ro, 'C'], [pos, 'B']]) if (nums.length) {
      add('lo3', 7, x4(nums, CT), 2, `${tag} × 4 càng`); add('lo3', 7, full10(nums), 0.5, `${tag} đủ 10 càng`);
    }
    // E, F: dàn Đề
    const lib = featureLib(last, recs);
    const eRules = typeof growRules === 'function' ? growRules() : [], fNames = typeof dtSelected === 'function' ? dtSelected() : [];
    if (eRules.length) { const d = danWithout(lib, eRules.map((x) => x.name)); add('de', 7, d, d.length <= 20 ? 2 : 0.5, 'E – dàn người chơi khác', d.length <= 20); }
    if (fNames.length) { const d = danWithout(lib, fNames); add('de', 7, d, d.length <= 20 ? 2 : 0.5, 'F – dàn tự tạo', d.length <= 20); }
  }

  // ---- Xếp hạng ----
  const loFreq = LR.cnt; // tần suất lô 2 số trên 365 ngày, cả 27 giải
  const out = {};
  for (const [he] of TH_HE) {
    const rows = [...B[he].values()].map((m) => {
      const srcs = Object.keys(m.src).map(Number);
      const score = srcs.reduce((s, k) => s + m.src[k].s, 0) + m.bonus;
      return { ...m, srcs, k: srcs.length, score, f: loFreq[m.n.slice(-2)] || 0 };
    });
    rows.sort((a, b) => b.k - a.k || b.score - a.score || b.f - a.f || a.n.localeCompare(b.n));
    out[he] = rows;
  }
  return { T, out, F, P, LR };
}

function renderCompare() {
  const box = $('#thBody');
  const base = fcBase(), recs = fullRecs().filter((r) => r.date <= base);
  $('#thDay').textContent = fcLabel(base);
  if (!recs.length) { box.innerHTML = '<p class="empty">Chưa có bảng kết quả nào.</p>'; return; }
  const C = thCollect(base, recs);
  const srcTxt = (r) => Object.keys(r.src).map((k) => `<b>${k}</b>: ${esc(r.src[k].tags.join(', '))}`).join(' · ');
  let h = '';
  for (const [he, name] of TH_HE) {
    const rows = C.out[he].filter((r) => r.k > 0);
    const t3 = rows.filter((r) => r.k === 3), t2 = rows.filter((r) => r.k === 2), t1 = rows.filter((r) => r.k === 1);
    const pairLine = (a, b) => t2.filter((r) => r.src[a] && r.src[b]).map((r) => r.n);
    h += `<div class="box thbox"><h3>${name} <span class="hint">· ${rows.length} số đã lọt vào 3 dự báo</span></h3>` +
      (t3.length ? numLine(t3.map((r) => r.n), `★ Chung cả 3 dự báo (${t3.length}):`) : '<p class="hint">Chưa có số nào chung cả 3 dự báo.</p>') +
      (t2.length ? numLine(t2.map((r) => r.n), `Chung 2 dự báo (${t2.length}):`) +
        `<p class="hint">${[[5, 6], [5, 7], [6, 7]].map(([a, b]) => { const l = pairLine(a, b); return l.length ? `${a} + ${b}: ${esc(joinNums(l))}` : ''; }).filter(Boolean).join(' · ')}</p>` : '') +
      (t1.length ? numLine(t1.map((r) => r.n), `Chỉ 1 dự báo (${t1.length}):`) +
        `<p class="hint">${[5, 6, 7].map((k) => { const l = t1.filter((r) => r.src[k]).map((r) => r.n); return l.length ? `chỉ ${k}: ${l.length} số` : ''; }).filter(Boolean).join(' · ')}</p>` : '') +
      numLine(rows.map((r) => r.n), `Toàn bộ theo thứ tự ưu tiên (${rows.length}):`);
    if (he === 'de') {
      // Xếp đủ 100 số (kể cả số chỉ nằm trong dàn rộng) để ra dàn tổng hợp
      const all = C.out.de.map((r) => r.n), rest = NUMS.filter((n) => !all.includes(n));
      const full = [...all, ...rest];
      h += '<p class="thsub">Dàn Đề tổng hợp 3 dự báo (lấy từ trên xuống theo thứ tự ưu tiên):</p>' +
        numLine(full.slice(0, 4), '4 số:') + numLine(full.slice(0, 12), '12 số:') +
        numLine(full.slice(0, 69).sort(), '6x (69 số):') + numLine(full.slice(0, 79).sort(), '7x (79 số):') + numLine(full.slice(0, 89).sort(), '8x (89 số):');
    }
    h += `<details class="thtab"><summary>Bảng xếp hạng đầy đủ (${rows.length} số)</summary><div class="scroll"><table class="mini"><thead><tr><th class="n">#</th><th>Số</th><th class="n">Chung</th><th class="n">Điểm</th><th>Có trong (5 = Cẩm nang · 6 = Phần mềm · 7 = Bổ sung)</th></tr></thead><tbody>` +
      rows.map((r, i) => `<tr class="${r.k === 3 ? 'win' : ''}"><td class="n">${i + 1}</td><td><b>${r.n}</b></td><td class="n">${r.k}/3</td><td class="n">${r.score.toFixed(2).replace('.', ',')}</td><td class="hint">${srcTxt(r)}</td></tr>`).join('') +
      '</tbody></table></div></details></div>';
  }
  box.innerHTML = '<div class="boxes two">' + h + '</div>';
}
