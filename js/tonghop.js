// Mục 8. Tổng Hợp So Sánh 3 Dự Báo: gom MỌI số đã lọt vào mục 5 (Cẩm nang), 6 (Phần mềm), 7 (Lý thuyết bổ sung)
// theo từng hệ (Đề, Đề 3 càng, Lô 2 số, Lô 3 càng), rồi xếp hạng:
//   1) số dự báo có mặt (3 → 2 → 1)
//   2) tổng điểm (bạch thủ / cối 3 · song thủ / lót / nóng / càng chọn lọc 2 · nhóm phụ 1 · dàn rộng 0,25 – 1)
//   3) tần suất về trên toàn bộ dữ liệu
// Không bỏ sót số nào.

const TH_SRC = { 5: 'Cẩm nang (mục 5)', 6: 'Phần mềm (mục 6)', 7: 'Bổ sung (mục 7)' };
const TH_HE = [['de', 'Đề (2 số cuối ĐB)'], ['de3', 'Đề 3 càng'], ['lo', 'Lô 2 số'], ['lo3', 'Lô 3 càng']];

// opt.P: kết quả mục 6 tính sẵn; opt.preds: dự đoán cầu vị trí tính sẵn (dùng khi kiểm chứng nhiều ngày)
function thCollect(base, recs, opt = {}) {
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
  const P = opt.P !== undefined ? opt.P : selfPicks(T, recs), LR = longRank(T, recs), CT = LR.cang;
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
    const pp = (opt.preds || posPass(recs)).get(T), pos = pp && pp.nums.length ? pp.nums : [];
    add('lo', 7, [LR.ranked[0]], 3, 'D – bạch thủ');
    add('lo', 7, pa, 2, 'A – Pascal'); add('lo', 7, ro, 2, 'C – lô rơi');
    if (pos.length) add('lo', 7, pos, 2, `B – cầu vị trí ${pp.best} ngày`);
    for (const [nums, tag] of [[[LR.ranked[0]], 'D'], [pa, 'A'], [ro, 'C'], [pos, 'B']]) if (nums.length) {
      add('lo3', 7, x4(nums, CT), 2, `${tag} × 4 càng`); add('lo3', 7, full10(nums), 0.5, `${tag} đủ 10 càng`);
    }
    // H: cầu Đề 21 – 14 ngày
    const c21 = c21For(T, new Map(recs.map((r) => [r.date, r])));
    if (c21) { add('de', 7, c21.dan10, 2, `H – Tổng ${c21.t}`); add('de', 7, tongSet(B5(c21.t)), 1, `H – bóng Tổng ${B5(c21.t)}`); }
    // I: tín hiệu báo đã giữ được khi thử lại (máy dò)
    if (typeof scanSignals === 'function' && recs.length >= 120) {
      const S0 = scanSignals(recs), bd = new Map(recs.map((r) => [r.date, r])), rf = bd.get(addDays(T, -1));
      for (const a of S0.kept) { const tr = bd.get(addDays(T, -a.k)); if (tr && rf && tr.p.db[0].slice(-2) === a.x) add('de', 7, dbPredict(a.kind, a.x, rf), 2, `I – báo ${a.x} sau ${a.k} ngày`); }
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

// ---------- Kiểm chứng mục 8 (ở mục 9) ----------
// Mỗi ngày: dựng lại cả 3 dự báo và bảng tổng hợp chỉ bằng dữ liệu đến hết ngày đó, rồi xem ngày hôm sau có trúng không.
// Chạy từng đợt nhỏ để máy không bị đơ; onStep(đã làm, tổng) để hiện tiến độ.
function compareVerify(end, onStep) {
  return new Promise((resolve) => {
    const all = fullRecs(), byDate = new Map(all.map((r) => [r.date, r]));
    const start = addDays(end, -(verifyDays() - 1));
    const days = all.filter((r) => r.date >= start && r.date <= end && byDate.has(addDays(r.date, 1)) && addDays(r.date, 1) <= end);
    const preds = posPass(all.filter((r) => r.date <= end)); // dự đoán cho mỗi ngày chỉ dùng dữ liệu trước ngày đó
    const st = selfState();
    let fed = 0, i = 0;
    const rows = {};
    const add = (title, loai, k, base, hit) => {
      if (!k) return;
      const a = rows[title] || (rows[title] = { title, loai, n: 0, hit: 0, base: 0, v: 0, ksum: 0 });
      a.n++; a.base += base; a.v += base * (1 - base); a.ksum += k; if (hit) a.hit++;
    };
    const lp = (k) => 1 - Math.pow((100 - k) / 100, 27), l3p = (k) => 1 - Math.pow((1000 - k) / 1000, 23);
    const step = () => {
      const stop = Math.min(days.length, i + 8);
      for (; i < stop; i++) {
        const r = days[i], nx = byDate.get(addDays(r.date, 1));
        const recs = all.filter((x) => x.date <= r.date);
        while (fed < all.length && all[fed].date <= r.date) stAdd(st, all[fed++]);
        stSlide(st, nx.date);
        const C = thCollect(r.date, recs, { P: stPicks(nx.date, st), preds });
        const e = nx.p.db[0].slice(-2), e3 = nx.p.db[0].slice(-3), L = lotos(nx), L3 = lo3Of(nx);
        const tiers = (he) => {
          const rs = C.out[he].filter((x) => x.k > 0);
          return { t3: rs.filter((x) => x.k === 3).map((x) => x.n), t2: rs.filter((x) => x.k >= 2).map((x) => x.n), all: rs.map((x) => x.n), rank: C.out[he].map((x) => x.n) };
        };
        // Đề
        const D = tiers('de'), full = [...D.rank, ...NUMS.filter((n) => !D.rank.includes(n))];
        add('Đề – ★ chung cả 3 dự báo', 'de', D.t3.length, D.t3.length / 100, D.t3.includes(e));
        add('Đề – chung từ 2 dự báo trở lên', 'de', D.t2.length, D.t2.length / 100, D.t2.includes(e));
        add('Đề – toàn bộ số đã lọt vào', 'de', D.all.length, D.all.length / 100, D.all.includes(e));
        for (const k of [4, 12, 69, 79, 89]) add(`Đề – dàn tổng hợp ${k} số`, 'de', k, k / 100, full.slice(0, k).includes(e));
        // Đề 3 càng
        const D3 = tiers('de3');
        add('Đề 3 càng – ★ chung cả 3', 'de3', D3.t3.length, D3.t3.length / 1000, D3.t3.includes(e3));
        add('Đề 3 càng – chung từ 2 trở lên', 'de3', D3.t2.length, D3.t2.length / 1000, D3.t2.includes(e3));
        add('Đề 3 càng – toàn bộ', 'de3', D3.all.length, D3.all.length / 1000, D3.all.includes(e3));
        // Lô 2 số
        const Lo = tiers('lo');
        add('Lô – ★ chung cả 3 dự báo', 'lo', Lo.t3.length, lp(Lo.t3.length), Lo.t3.some((n) => L.includes(n)));
        add('Lô – chung từ 2 dự báo trở lên', 'lo', Lo.t2.length, lp(Lo.t2.length), Lo.t2.some((n) => L.includes(n)));
        add('Lô – số xếp hạng 1 (bạch thủ tổng hợp)', 'lo', Lo.all.length ? 1 : 0, lp(1), L.includes(Lo.all[0]));
        add('Lô – toàn bộ số đã lọt vào', 'lo', Lo.all.length, lp(Lo.all.length), Lo.all.some((n) => L.includes(n)));
        // Lô 3 càng
        const L3s = tiers('lo3');
        add('Lô 3 càng – ★ chung cả 3', 'lo3', L3s.t3.length, l3p(L3s.t3.length), L3s.t3.some((n) => L3.includes(n)));
        add('Lô 3 càng – chung từ 2 trở lên', 'lo3', L3s.t2.length, l3p(L3s.t2.length), L3s.t2.some((n) => L3.includes(n)));
        add('Lô 3 càng – toàn bộ', 'lo3', L3s.all.length, l3p(L3s.all.length), L3s.all.some((n) => L3.includes(n)));
      }
      if (onStep) onStep(i, days.length);
      if (i < days.length) setTimeout(step, 0);
      else resolve({ rows: Object.values(rows), days: days.length });
    };
    step();
  });
}

let kc8Busy = false;
async function runKc8() {
  if (kc8Busy) return;
  kc8Busy = true;
  const b = $('#kc8Run'), info = $('#kc8Info'), t0 = performance.now();
  b.disabled = true;
  const res = await compareVerify($('#sd').value || today(), (d, n) => { b.textContent = `Đang tính… ${n ? Math.round((d / n) * 100) : 100}%`; info.textContent = `Đã dựng lại ${d}/${n} ngày.`; });
  $('#kc8').innerHTML = verifyTable(res.rows, (a) => `${a.title} (trung bình ${(a.ksum / a.n).toFixed(1).replace('.', ',')} số)`, 'Nhóm số của mục 8');
  info.textContent = `Đã kiểm chứng ${res.days} ngày (mỗi ngày dựng lại cả 3 dự báo chỉ bằng dữ liệu trước ngày đó), mất ${((performance.now() - t0) / 1000).toFixed(1).replace('.', ',')} giây.`;
  b.disabled = false; b.textContent = 'Tính lại kiểm chứng mục 8';
  kc8Busy = false;
}
$('#kc8Run').onclick = runKc8;
