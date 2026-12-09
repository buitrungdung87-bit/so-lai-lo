// Bộ máy cầu theo "Cẩm nang số học" của người dùng (thẻ Lý Thuyết XS):
//   - Từ điển số: Chạm, Tổng, Chạm Tổng, Bóng dương/âm, 4 loại Kép, 15 Bộ (Chương I)
//   - Tín hiệu từ bảng 27 giải của một ngày (Chương II, IV)
//   - Dự báo tổng hợp cho ngày kế tiếp: dàn Đề 8x/7x/6x, Đề 12 số + cối, Đề 3 càng, Lô 2 số, Lô 3 càng (Chương III, IV)
//   - Thống kê theo nhóm, Kiểm chứng (đếm tín hiệu/dàn đã đúng bao nhiêu lần trên dữ liệu thật)
// Lưu ý: các quy tắc là kinh nghiệm dân gian; mỗi kỳ quay độc lập. Phần Kiểm chứng cho biết tỷ lệ thật so với ngẫu nhiên.

// ---------- Chương I: Từ điển số ----------
// Mục 9. Kiểm chứng: khoảng thời gian chọn ở ô #kcWin (toàn bộ dữ liệu / 800 / 365 ngày)
const verifyDays = () => { const v = ($('#kcWin') || {}).value || 'all'; return v === 'all' ? 100000 : +v; };
const NUMS = Array.from({ length: 100 }, (_, i) => String(i).padStart(2, '0'));
const B5 = (d) => (d + 5) % 10;                       // Bóng dương
const AM = [7, 4, 9, 6, 1, 8, 3, 0, 5, 2];            // Bóng âm: 0-7, 1-4, 2-9, 3-6, 5-8
const uniq = (a) => [...new Set(a)];
const rev = (n) => n[1] + n[0];
const bongN = (n) => '' + B5(+n[0]) + B5(+n[1]);
const tongOf = (n) => (+n[0] + +n[1]) % 10;
const chamSet = (k) => NUMS.filter((n) => n.includes(String(k)));
const tongSet = (k) => NUMS.filter((n) => tongOf(n) === k);
const chamTongSet = (k) => uniq([...chamSet(k), ...tongSet(k)]).sort();
const boName = (n) => [Math.min(+n[0], B5(+n[0])), Math.min(+n[1], B5(+n[1]))].sort().join('');
const BO_MEMO = {};
const boSet = (n) => { const b = boName(n); return BO_MEMO[b] || (BO_MEMO[b] = NUMS.filter((x) => boName(x) === b)); };
const BO_NAMES = uniq(NUMS.map(boName)).sort((a, b) => (a[0] === a[1]) === (b[0] === b[1]) ? a.localeCompare(b) : (a[0] === a[1] ? -1 : 1));
const KEP = {
  bang: { name: 'Kép bằng', test: (n) => n[0] === n[1] },
  lech: { name: 'Kép lệch', test: (n) => B5(+n[0]) === +n[1] },
  am: { name: 'Kép âm', test: (n) => AM[+n[0]] === +n[1] },
  sat: { name: 'Sát kép', test: (n) => [1, 9].includes((+n[0] - +n[1] + 10) % 10) },
};
const kepSet = (k) => NUMS.filter(KEP[k].test);
const WD = ['Chủ Nhật', 'Thứ Hai', 'Thứ Ba', 'Thứ Tư', 'Thứ Năm', 'Thứ Sáu', 'Thứ Bảy'];
const weekday = (s) => { const [y, m, d] = s.split('-').map(Number); return new Date(y, m - 1, d).getDay(); };
const dayDiff = (a, b) => Math.round((new Date(b + 'T00:00:00') - new Date(a + 'T00:00:00')) / 864e5);

function describeNum(n) {
  const a = +n[0], b = +n[1];
  const keps = Object.values(KEP).filter((k) => k.test(n)).map((k) => k.name);
  const cts = NUMS.slice(0, 10).map((_, k) => k).filter((k) => chamTongSet(k).includes(n));
  return [
    ['Đầu / Đuôi', `Đầu ${a} · Đuôi ${b}`],
    ['Thuộc Chạm', a === b ? `Chạm ${a}` : `Chạm ${a} và Chạm ${b}`],
    ['Tổng', `Tổng ${tongOf(n)} (${a} + ${b} = ${a + b})`],
    ['Thuộc Chạm Tổng', cts.map((k) => 'Chạm Tổng ' + k).join(', ')],
    ['Bộ', `Bộ ${boName(n)}: ${boSet(n).join(',')}`],
    ['Loại Kép', keps.length ? keps.join(', ') : 'Không phải số kép'],
    ['Số lộn', rev(n)],
    ['Bóng dương', `${bongN(n)} (${a}→${B5(a)}, ${b}→${B5(b)})`],
    ['Bóng âm', `${AM[a]}${AM[b]} (${a}→${AM[a]}, ${b}→${AM[b]})`],
  ];
}

// ---------- Dữ liệu ----------
const fullRecs = () => S.xs.filter((r) => lotos(r).length === XS_TOTAL).sort((a, b) => a.date.localeCompare(b.date));
// Danh sách lô theo thứ tự giải (ĐB trước), kèm số gốc để lấy càng (chữ số hàng trăm)
const lotoListCache = new WeakMap();
function lotoList(r) {
  if (r.upd && lotoListCache.has(r) && lotoListCache.get(r).u === r.upd) return lotoListCache.get(r).v;
  const v = lotoListRaw(r);
  if (r.upd) lotoListCache.set(r, { u: r.upd, v });
  return v;
}
function lotoListRaw(r) {
  const out = [];
  for (const [key] of PRIZES) (r.p[key] || []).forEach((v, i) => { if (/^\d{2,}$/.test(v)) out.push({ n: v.slice(-2), v, key, i }); });
  return out;
}
const mark = (s, i) => s.slice(0, i) + '[' + s[i] + ']' + s.slice(i + 1);

// ---------- Chương II & IV: tín hiệu từ bảng một ngày ----------
// loai: 'de' (Đề 2 số), 'lo' (Lô 2 số), 'de3' (càng Đề), 'lo3' (Lô 3 càng). nums: số trọng tâm; dan: dàn mở rộng; cang: chữ số càng.
const sigCache = new Map();
function signalsOf(r) {
  const key = r.date + ':' + (r.upd || r.at);
  if (sigCache.has(key)) return sigCache.get(key);
  const out = [], add = (o) => out.push({ dan: [], nums: [], cang: [], note: '', ...o });
  const D = r.p.db[0], G = r.p.g1[0], d = [...D].map(Number), g = [...G].map(Number);
  const E = D.slice(-2), G2 = r.p.g2, G7 = r.p.g7;

  // 2.1 Trục ĐB – G1
  for (const [col, label] of [[0, 'hàng vạn'], [2, 'trục giữa']]) {
    if (d[col] !== g[col]) continue;
    const x = d[col];
    add({ rule: 'truc-bang', group: 'Trục ĐB – G1', title: 'Trùng trục báo Kép bằng', from: `ĐB ${mark(D, col)}, G1 ${mark(G, col)}: ${label} ${x} – ${x}`, loai: 'de', nums: uniq(['' + x + x, '' + B5(x) + B5(x)]), dan: kepSet('bang'), note: `Dàn 10 kép bằng, kèm Chạm ${x} – ${B5(x)}`, khung: 5 });
  }
  if (B5(d[2]) === g[2]) add({ rule: 'truc-lech', group: 'Trục ĐB – G1', title: 'Đối bóng dương trục giữa báo Kép lệch', from: `ĐB ${mark(D, 2)}, G1 ${mark(G, 2)}: ${d[2]} – ${g[2]}`, loai: 'de', nums: boSet('' + d[2] + g[2]), dan: kepSet('lech'), note: `Trọng tâm Bộ ${boName('' + d[2] + g[2])}, dàn 10 kép lệch`, khung: 5 });
  for (let i = 0; i < 3; i++) {
    if (d[i] === d[i + 2] && d[i + 1] !== d[i]) {
      const p = '' + d[2] + g[2];
      const nums = boSet(p), extra = d[0] === g[0] ? boSet('' + d[0] + d[0]) : [];
      add({ rule: 'kep-sam', group: 'Trục ĐB – G1', title: 'Kẹp săm & ghép càng trục giữa', from: `ĐB ${D}: ${d[i]}-${d[i + 1]}-${d[i]}; trục giữa ĐB ${d[2]} ghép G1 ${g[2]}`, loai: 'de', nums: uniq([...nums, ...extra]), note: `Bộ ${boName(p)}` + (extra.length ? ` + Bộ kép ${boName('' + d[0] + d[0])} (cột đầu trùng ${d[0]} – ${d[0]})` : ''), khung: 5 });
      break;
    }
  }
  const t = (+E + +G.slice(-2)) % 10;
  add({ rule: 'cong-tong', group: 'Trục ĐB – G1', title: 'Cộng 2 số cuối ĐB & G1 → Tổng', from: `${E} + ${G.slice(-2)} = ${+E + +G.slice(-2)} → Tổng ${t}`, loai: 'de', nums: tongSet(t), khung: 3 });
  const h = String(Math.abs(+E - +G.slice(-2))).padStart(2, '0');
  add({ rule: 'hieu', group: 'Trục ĐB – G1', title: 'Hiệu 2 số cuối ĐB & G1 → song thủ', from: `|${E} − ${G.slice(-2)}| = ${h}`, loai: 'lo', nums: uniq([h, rev(h)]), khung: 3 });

  // 2.2 Hình học & vị trí
  const x1 = G2[0].slice(-1) + G2[1][0];
  add({ rule: 'g2-vat', group: 'Giải Nhì', title: 'Nhị hợp vắt chéo', from: `cuối G2.1 (${G2[0]}) ghép đầu G2.2 (${G2[1]})`, loai: 'lo', nums: uniq([x1, rev(x1)]), khung: 2 });
  const e1 = G2[0].slice(-2), e2 = G2[1].slice(-2);
  if (e1 !== e2 && (bongN(e1) === e2 || rev(e1) === e2)) add({ rule: 'g2-bo', group: 'Giải Nhì', title: 'Hai đuôi Giải Nhì bóng / lộn → Bộ', from: `${e1} và ${e2}`, loai: 'de', nums: boSet(e1), note: `Bộ ${boName(e1)}`, khung: 4 });
  for (const v of r.p.g4) {
    if (/^(\d)\1{3}$/.test(v)) {
      const x = +v[0], ds = [String(x), String(B5(x))];
      const keps = NUMS.filter((n) => Object.values(KEP).some((k) => k.test(n)) && ds.some((c) => n.includes(c)));
      add({ rule: 'g4-tu-quy', group: 'Giải Tư', title: 'Tứ quý báo kép', from: `G4 ${v}`, loai: 'de', nums: keps.filter(KEP.bang.test), dan: keps, note: 'Ưu tiên: Kép bằng → Sát kép → Kép lệch → Kép âm', khung: 5 });
    } else if (uniq([...v]).length === 2 && [...v].filter((c) => c === v[0]).length === 2) {
      const p = uniq([...v])[0] + uniq([...v])[1];
      add({ rule: 'g4-lap', group: 'Giải Tư', title: 'Giải Tư lặp 2 số → Bộ', from: `G4 ${v}`, loai: 'de', nums: boSet(p), note: `Bộ ${boName(p)}`, khung: 5 });
    }
  }
  for (const [key, arr] of [['G4', r.p.g4], ['G5', r.p.g5]]) for (const v of arr) {
    if (v[0] === v[3] && v[1] !== v[2] && v[1] !== v[0] && v[2] !== v[0]) add({ rule: 'loc-boc', group: 'Giải Tư, Năm', title: 'Lộc trong bọc', from: `${key} ${v}`, loai: 'lo', nums: [v.slice(1, 3), rev(v.slice(1, 3))], khung: 3 });
  }
  for (const v of r.p.g6) if (v[0] === '0') add({ rule: 'g6-dau-0', group: 'Giải Sáu', title: 'Giải Sáu đầu không → cặp lộn', from: `G6 ${v}`, loai: 'lo', nums: uniq([v.slice(1), rev(v.slice(1))]), khung: 1 });
  {
    const [A, B] = G7[1], [C, Dd] = G7[2], same = (x, y) => x === y || B5(+x) === +y;
    const X = same(B, C) ? A + Dd : same(A, Dd) ? B + C : null;
    if (X) add({ rule: 'g7-doi-xung', group: 'Giải Bảy', title: 'G7.2 – G7.3 đối xứng', from: `G7.2 ${G7[1]}, G7.3 ${G7[2]}`, loai: 'lo', nums: [X], dan: boSet(X), note: `Bạch thủ ${X}, mở rộng Bộ ${boName(X)}`, khung: 5 });
  }
  const K = G[0] + G7[3][1];
  add({ rule: 'khoa-bang-de', group: 'Toàn bảng', title: 'Khóa bảng (Đề) → 2 Chạm', from: `đầu G1 ${G[0]} ghép đuôi G7.4 ${G7[3][1]} = ${K}`, loai: 'de', dan: uniq([...chamSet(K[0]), ...chamSet(K[1])]).sort(), note: K[0] === K[1] ? `Chạm ${K[0]}` : `Chạm ${K[0]} và Chạm ${K[1]}`, chams: uniq([+K[0], +K[1]]), khung: 5 });
  add({ rule: 'khoa-bang-lo', group: 'Toàn bảng', title: 'Khóa bảng (Lô) → cặp lộn', from: `${K}`, loai: 'lo', nums: uniq([K, rev(K)]), khung: 3 });
  const t4 = (d[0] + d[4] + +G7[0][0] + +G7[3][1]) % 10;
  add({ rule: '4-goc', group: 'Toàn bảng', title: 'Ma trận 4 góc → Tổng', from: `${d[0]} + ${d[4]} + ${G7[0][0]} + ${G7[3][1]} → Tổng ${t4}`, loai: 'de', nums: tongSet(t4), tongs: [t4], khung: 5 });

  // 2.3 Bạc nhớ
  const ls = lotoList(r), cnt = {};
  for (const x of ls) cnt[x.n] = (cnt[x.n] || 0) + 1;
  const heads = new Set(ls.map((x) => x.n[0])), tails = new Set(ls.map((x) => x.n[1]));
  const deadH = [...'0123456789'].filter((c) => !heads.has(c)), deadT = [...'0123456789'].filter((c) => !tails.has(c));
  for (const c of deadH) add({ rule: 'dau-cam', group: 'Bạc nhớ', title: `Đầu ${c} câm`, from: 'Lô tô không có số đầu ' + c, loai: 'lo', nums: uniq([c + '0', c + c]), khung: 3 });
  for (const c of deadT) add({ rule: 'duoi-cam', group: 'Bạc nhớ', title: `Đuôi ${c} câm`, from: 'Lô tô không có số đuôi ' + c, loai: 'lo', nums: uniq(['0' + c, c + c]), khung: 3 });
  for (let i = 0; i < deadH.length; i++) for (let j = i + 1; j < deadH.length; j++) {
    const p = deadH[i] + deadH[j];
    add({ rule: 'hai-dau-cam', group: 'Bạc nhớ', title: 'Hai đầu cùng câm', from: `Câm đầu ${deadH[i]} và đầu ${deadH[j]}`, loai: 'lo', nums: [p, rev(p)], dan: [deadH[i] + deadH[i], deadH[j] + deadH[j]], note: `Lót kép ${deadH[i] + deadH[i]}, ${deadH[j] + deadH[j]}`, khung: 3 });
  }
  if (E[0] === E[1]) {
    const x = +E[0];
    add({ rule: 'de-kep-bang', group: 'Bạc nhớ', title: 'Đề về Kép bằng', from: `ĐB về ${E}`, loai: 'de', nums: ['' + x + (x + 9) % 10, '' + x + (x + 1) % 10], dan: chamSet(x), note: `Hôm sau giữ Chạm ${x} hoặc trượt Sát kép; ưu tiên Tổng chẵn`, khung: 1 });
  }
  const kb = ls.filter((x) => x.n[0] === x.n[1]);
  if (kb.length >= 3) {
    const big = kb.map((x) => x.n).sort().pop();
    add({ rule: 'lo-kep-no', group: 'Bạc nhớ', title: 'Lô kép nổ rộ', from: `${kb.length} lô kép bằng: ${kb.map((x) => x.n).join(',')}`, loai: 'lo', nums: [big], dan: kepSet('lech'), note: `Rơi lại kép lớn nhất ${big} hoặc chuyển sang Kép lệch`, khung: 1 });
  }
  const seenPair = new Set();
  for (const x of ls) {
    const y = rev(x.n);
    if (x.n === y || !cnt[y] || seenPair.has(x.n) || seenPair.has(y)) continue;
    seenPair.add(x.n); seenPair.add(y);
    add({ rule: 'lo-ca-cap', group: 'Bạc nhớ', title: 'Lô về cả cặp', from: `${x.n} và ${y} cùng về`, loai: 'lo', nums: uniq([x.n, bongN(x.n), bongN(y)]), note: `${x.n} ở giải cao hơn; hoặc cặp bóng ${bongN(x.n)} – ${bongN(y)}`, khung: 1 });
  }
  for (const [n, c] of Object.entries(cnt)) if (c >= 3) add({ rule: 'lo-nhieu-nhay', group: 'Bạc nhớ', title: 'Lô nhiều nháy', from: `${n} về ${c} nháy`, loai: 'lo', nums: uniq([rev(n), bongN(n)].filter((v) => v !== n)), khung: 2 });
  if (weekday(r.date) === 0) {
    const k = (d[0] + d[4]) % 10;
    add({ rule: 'chu-nhat', group: 'Cầu tuần', title: 'Đầu – Đuôi ĐB Chủ Nhật → Chạm Tổng nuôi tuần', from: `${d[0]} + ${d[4]} → ${k}`, loai: 'de', nums: chamTongSet(k), dan: uniq([...chamTongSet(k), ...chamTongSet(B5(k))]), note: `Chạm Tổng ${k} (27–28 số), lót Chạm Tổng ${B5(k)}`, khung: 7 });
  }

  // 4.1 Càng Đề
  const te = tongOf(E);
  add({ rule: 'cang-tong', group: 'Càng Đề', title: 'Càng theo Tổng Đề hôm trước', from: `Đề ${E} → Tổng ${te}`, loai: 'de3', cang: uniq([te, B5(te)]), khung: 1 });
  add({ rule: 'cang-nghin', group: 'Càng Đề', title: 'Càng từ hàng nghìn ĐB', from: `ĐB ${mark(D, 1)}`, loai: 'de3', cang: uniq([d[1], B5(d[1])]), khung: 3 });
  // 4.2 Lô 3 càng (từ ĐB đến Giải Sáu)
  const l3 = ls.filter((x) => x.v.length >= 3), c3 = {};
  for (const x of l3) (c3[x.n] = c3[x.n] || []).push(x);
  for (const [n, arr] of Object.entries(c3)) if (arr.length >= 2) {
    const cs = uniq(arr.map((x) => +x.v[x.v.length - 3]));
    const cang = uniq([...cs, ...cs.map(B5)]);
    add({ rule: 'lo3-2-nhay', group: 'Lô 3 càng', title: 'Lô 2 nháy gánh càng', from: arr.map((x) => mark(x.v, x.v.length - 3)).join(','), loai: 'lo3', cang, nums3: uniq(cang.flatMap((c) => [c + n, c + rev(n)])), pair: n, khung: 1 });
  }
  for (const v of [...r.p.g4, ...r.p.g5]) {
    const m = v.match(/^(\d)(?!\1)(\d)\2\2$/) || v.match(/^(\d)\1\1(?!\1)(\d)$/);
    if (m) { const x = /^(\d)\1\1/.test(v) ? +v[3] : +v[0]; add({ rule: 'lo3-tam-hoa', group: 'Lô 3 càng', title: 'Tam hoa lẻ bóng', from: v, loai: 'lo3', cang: uniq([x, B5(x)]), khung: 1 }); }
  }
  if (d[2] === g[2] || B5(d[2]) === g[2]) add({ rule: 'lo3-truc', group: 'Lô 3 càng', title: 'Trùng trục càng ĐB – G1', from: `ĐB ${mark(D, 2)}, G1 ${mark(G, 2)}`, loai: 'lo3', cang: uniq([d[2], g[2]]), khung: 3 });

  sigCache.set(key, out);
  return out;
}

// Tín hiệu còn hiệu lực cho ngày T (báo từ những ngày trước T, còn trong khung)
// Tín hiệu dùng cho ngày T: lấy từ cả tuần gần nhất (7 ngày trước T), có trọng số:
//   - còn trong khung nuôi: ×1; đã hết khung nhưng vẫn trong tuần: ×0,5
//   - từ ngày vừa ra kết quả (ngày ngay trước T): ×1,5
//   - từ giải ĐB của Chủ Nhật gần nhất (cầu khóa tuần): ×1,5
const DB_RULES = new Set(['truc-bang', 'truc-lech', 'kep-sam', 'cong-tong', 'hieu', '4-goc', 'de-kep-bang', 'chu-nhat', 'cang-tong', 'cang-nghin', 'lo3-truc']);
function activeSignals(T, byDate) {
  const out = [];
  for (let k = 1; k <= 7; k++) {
    const day = addDays(T, -k), r = byDate.get(day);
    if (!r) continue;
    const sunday = weekday(day) === 0;
    for (const s of signalsOf(r)) {
      const inKhung = k <= s.khung, sunDB = sunday && DB_RULES.has(s.rule);
      let w = inKhung ? 1 : 0.5;
      if (k === 1) w *= 1.5;
      if (sunDB) w *= 1.5;
      out.push({ ...s, day, age: k, inKhung, sunDB, w });
    }
  }
  return out;
}
const wTxt = (w) => (w === 1 ? '' : ` ×${String(w).replace('.', ',')}`);

// ---------- Chương III: xếp hạng 100 số cho Đề ngày T ----------
function rankDe(T, recs) {
  const byDate = new Map(recs.map((r) => [r.date, r]));
  const act = activeSignals(T, byDate).filter((s) => s.loai === 'de');
  const score = Object.fromEntries(NUMS.map((n) => [n, 0])), why = Object.fromEntries(NUMS.map((n) => [n, []]));
  for (const s of act) {
    for (const n of s.nums) { score[n] += 3 * s.w; why[n].push(s.title + wTxt(s.w)); }
    for (const n of s.dan) if (!s.nums.includes(n)) score[n] += 1 * s.w;
  }
  // Lớp 1: Bộ nổ dày (từ 5 lần trong 30 ngày) → loại cả bộ
  const last30 = recs.filter((r) => r.date < T && r.date >= addDays(T, -30));
  const boCnt = {};
  for (const r of last30) { const b = boName(r.p.db[0].slice(-2)); boCnt[b] = (boCnt[b] || 0) + 1; }
  const out = new Set();
  for (const [b, c] of Object.entries(boCnt)) if (c >= 5) for (const n of boSet(b)) { score[n] -= 100; out.add(n); why[n].push(`Bộ ${b} nổ dày ${c} lần/30 ngày`); }
  // Lớp 1: Đề gan 150 – 250 ngày (chỉ khi đã có đủ dữ liệu)
  const first = recs[0] && recs[0].date;
  let ganOk = false;
  const ganList = [];
  if (first && dayDiff(first, T) > 250) {
    ganOk = true;
    const lastSeen = {};
    for (const r of recs) if (r.date < T) lastSeen[r.p.db[0].slice(-2)] = r.date;
    for (const n of NUMS) { const g = lastSeen[n] ? dayDiff(lastSeen[n], T) : dayDiff(first, T); if (g >= 150 && g <= 250) { score[n] -= 50; out.add(n); why[n].push(`gan ${g} ngày`); ganList.push([n, g]); } }
  }
  // Lớp 4: lô về 2 nháy hôm trước được ưu tiên
  const y = byDate.get(addDays(T, -1)), loF = {};
  if (y) { const c = {}; for (const x of lotoList(y)) c[x.n] = (c[x.n] || 0) + 1; for (const [n, v] of Object.entries(c)) if (v >= 2) { score[n] += 0.5; why[n].push('lô rơi 2 nháy hôm trước'); } }
  let daysAll = 0;
  for (const r of recs) if (r.date < T) { daysAll++; for (const n of lotos(r)) loF[n] = (loF[n] || 0) + 1; }
  const ranked = [...NUMS].sort((a, b) => score[b] - score[a] || (loF[b] || 0) - (loF[a] || 0) || a.localeCompare(b));
  return { ranked, score, why, out, act, days30: last30.length, daysAll, first, ganOk, ganList, boCnt };
}

// ---------- Dự báo tổng hợp cho ngày T ----------
function forecast(T, recs) {
  const byDate = new Map(recs.map((r) => [r.date, r]));
  const R = rankDe(T, recs);
  const act = activeSignals(T, byDate);
  const de12 = R.ranked.slice(0, 12), coi = R.ranked.slice(0, 4);
  // Đề 3 càng
  const cv = Array(10).fill(0), cw = Array.from({ length: 10 }, () => []);
  for (const s of act.filter((s) => s.loai === 'de3')) for (const c of s.cang) { cv[c] += s.w; cw[c].push(s.title + wTxt(s.w)); }
  const wd = weekday(T), wn = wd === 0 ? 8 : wd + 1;
  for (const c of uniq([wn % 10, B5(wn % 10)])) { cv[c]++; cw[c].push(`Càng theo thứ (${WD[wd]} = ${wn})`); }
  const cangDe = [...Array(10).keys()].filter((c) => cv[c]).sort((a, b) => cv[b] - cv[a] || a - b);
  // Lô 2 số
  const ls = Object.fromEntries(NUMS.map((n) => [n, 0])), lw = Object.fromEntries(NUMS.map((n) => [n, []]));
  for (const s of act.filter((s) => s.loai === 'lo')) {
    for (const n of s.nums) { ls[n] += 3 * s.w; lw[n].push(s.title + wTxt(s.w)); }
    for (const n of s.dan) if (!s.nums.includes(n)) ls[n] += 1 * s.w;
  }
  const loRank = NUMS.filter((n) => ls[n] > 0).sort((a, b) => ls[b] - ls[a] || a.localeCompare(b));
  const pairs = [];
  for (const n of loRank) { const p = uniq([n, rev(n)]).sort(); if (!pairs.some((q) => q[0] === p[0])) pairs.push(p); if (pairs.length >= 3) break; }
  // Lô 3 càng: cặp song thủ tâm đắc nhất × càng (Tổng của cặp + bóng, thêm càng từ tín hiệu)
  const l3v = Array(10).fill(0);
  for (const s of act.filter((s) => s.loai === 'lo3')) for (const c of s.cang) l3v[c] += s.w;
  let lo3 = null;
  if (pairs.length) {
    const p = pairs[0], T1 = tongOf(p[0]);
    const extra = [...Array(10).keys()].filter((c) => l3v[c] && c !== T1 && c !== B5(T1)).sort((a, b) => l3v[b] - l3v[a])[0];
    const cang = uniq([T1, B5(T1), ...(extra !== undefined ? [extra, B5(extra)] : [])]);
    lo3 = { pair: p, cang, nums: cang.flatMap((c) => p.map((n) => c + n)), tong: T1 };
  }
  const lo3Sig = act.filter((s) => s.rule === 'lo3-2-nhay' && s.inKhung);
  return { T, R, de12, coi, cangDe, cw, loRank, ls, lw, pairs, lo3, lo3Sig, act, l3v };
}

// ---------- Kiểm chứng: tín hiệu và dàn đã đúng bao nhiêu lần ----------
function verify(end) {
  const recs = fullRecs(), byDate = new Map(recs.map((r) => [r.date, r]));
  const start = addDays(end, -(verifyDays() - 1));
  const rules = {}, dans = {};
  const sizes = { '8x': danSize('8x'), '7x': danSize('7x'), '6x': danSize('6x'), 'Đề 12 số': 12, 'Cối 4 số': 4 };
  for (const r of recs) {
    if (r.date < start || r.date > end) continue;
    for (const s of signalsOf(r)) {
      const days = [];
      for (let k = 1; k <= s.khung; k++) { const x = byDate.get(addDays(r.date, k)); if (x && x.date <= end) days.push(x); }
      if (!days.length) continue;
      let hit = false, k = 0, p1 = 0;
      if (s.loai === 'de') { const set = s.nums.length ? s.nums : s.dan; k = set.length; p1 = k / 100; hit = days.some((x) => set.includes(x.p.db[0].slice(-2))); }
      else if (s.loai === 'lo') { k = s.nums.length; p1 = 1 - Math.pow((100 - k) / 100, 27); hit = days.some((x) => lotos(x).some((n) => s.nums.includes(n))); }
      else if (s.loai === 'de3') { k = s.cang.length; p1 = k / 10; hit = days.some((x) => s.cang.includes(+x.p.db[0][2])); }
      else { const set = s.nums3 || []; if (!set.length) continue; k = set.length; p1 = 1 - Math.pow((1000 - k) / 1000, 23); hit = days.some((x) => lotoList(x).some((o) => o.v.length >= 3 && set.includes(o.v.slice(-3)))); }
      const title = s.rule === 'dau-cam' ? 'Đầu câm (gộp các chữ số)' : s.rule === 'duoi-cam' ? 'Đuôi câm (gộp các chữ số)' : s.title;
      const a = rules[title] || (rules[title] = { title, loai: s.loai, n: 0, hit: 0, base: 0, v: 0 });
      a.v += (1 - Math.pow(1 - p1, days.length)) * Math.pow(1 - p1, days.length);
      a.n++; if (hit) a.hit++; a.base += 1 - Math.pow(1 - p1, days.length);
    }
    const nx = byDate.get(addDays(r.date, 1));
    if (!nx || nx.date > end) continue;
    const R = rankDe(nx.date, recs.filter((x) => x.date < nx.date)), e = nx.p.db[0].slice(-2);
    for (const [name, k] of Object.entries(sizes)) {
      const a = dans[name] || (dans[name] = { name, k, n: 0, hit: 0 });
      a.n++; a.v = (a.v || 0) + (k / 100) * (1 - k / 100); if (R.ranked.slice(0, k).includes(e)) a.hit++;
    }
  }
  return { rules: Object.values(rules).sort((a, b) => b.n - a.n), dans: Object.values(dans) };
}

// ---------- Hiển thị ----------
const DAN_SIZES = { '8x': [80, 89, 89], '7x': [70, 79, 79], '6x': [60, 69, 69] };
const danSize = (k) => +(($('#dz' + k) || {}).value || DAN_SIZES[k][2]);
const LOAI = { de: 'Đề', lo: 'Lô', de3: 'Càng Đề', lo3: 'Lô 3 càng' };
// Triển khai bạch thủ / song thủ (2 số) thành dàn 3 càng:
//   - đủ 10 càng (000–900 + số)
//   - chọn lọc 4 càng (theo thứ tự càng truyền vào)
function cang3Block(nums, cangs, why) {
  nums = uniq(nums);
  const full = nums.flatMap((n) => [...Array(10).keys()].map((c) => c + n));
  const top = uniq(cangs).slice(0, 4);
  return `<div class="c3"><p class="c3t">↳ Dàn 3 càng từ ${esc(nums.join(','))}:</p>` +
    numLine(full, `Đủ 10 càng (${full.length} số):`) +
    (top.length ? numLine(top.flatMap((c) => nums.map((n) => c + n)), `Chọn lọc ${top.length} càng ${top.join(',')} (${top.length * nums.length} số):`) + (why ? `<p class="hint">${why}</p>` : '') : '') + '</div>';
}
// Càng cho Lô 3 càng theo Cẩm nang (mục 4.2.5): Tổng của con lô và bóng dương, thêm càng từ tín hiệu Lô 3 càng
function cangCamNang(n, votes) {
  const t = tongOf(n), extra = [...Array(10).keys()].filter((c) => votes[c] > 0 && c !== t && c !== B5(t)).sort((a, b) => votes[b] - votes[a] || a - b);
  return uniq([t, B5(t), ...extra.slice(0, 1), ...extra.slice(0, 1).map(B5), ...extra.slice(1)]).slice(0, 4);
}
// Càng theo thống kê: chữ số hàng trăm về nhiều nhất trên 23 giải (ĐB → Giải Sáu) trong 365 ngày
function cangThongKe(T, recs) {
  const c3 = Array(10).fill(0);
  for (const r of recs) if (r.date < T && r.date >= addDays(T, -365)) for (const o of lotoList(r)) if (o.v.length >= 3) c3[+o.v[o.v.length - 3]]++;
  return [...Array(10).keys()].sort((a, b) => c3[b] - c3[a] || a - b);
}

// Dãy số viết theo cú pháp "00, 11, 22" kèm nút Sao chép (để dán sang trò chơi)
const joinNums = (a) => a.join(',');
const numLine = (a, label = '') => a.length
  ? `<div class="nline">${label ? `<b>${label}</b> ` : ''}<span class="ntext">${esc(joinNums(a))}</span> <button class="btn sm cp" type="button" data-cp="${esc(joinNums(a))}">Sao chép</button></div>`
  : '';
const pct = (x) => (x < 0.1 ? (x * 100).toFixed(1).replace('.', ',') : (x * 100).toFixed(0)) + '%';

function sigRows(list, prefix = '') {
  return '<table class="sig"><thead><tr><th>Nhóm</th><th>Tín hiệu</th><th>Dựa vào</th><th>Báo số</th><th>Loại</th><th class="n">Theo dõi</th></tr></thead><tbody>' +
    list.map((s, i) => `<tr><td>${esc(s.group)}</td><td><b>${prefix}${i + 1}. ${esc(s.title)}</b></td><td class="hint">${esc(s.from)}</td><td>${numLine(s.nums, s.nums.length > 12 ? `${s.nums.length} số:` : '')}${s.dan.length && !s.nums.length ? numLine(s.dan, `${s.dan.length} số:`) : ''}${s.cang.length ? numLine(s.cang.map(String), 'Càng') : ''}${s.nums3 ? numLine(s.nums3) : ''}${s.note ? `<div class="hint">${esc(s.note)}</div>` : ''}</td><td>${LOAI[s.loai]}</td>` +
      `<td class="n">Theo dõi ${s.khung} ngày<div class="wt">${s.inKhung ? (s.khung - s.age > 0 ? `còn ${s.khung - s.age + 1} ngày` : 'ngày cuối') : 'đã quá hạn'}${s.w !== 1 ? ' · tính ×' + String(s.w).replace('.', ',') : ''}</div></td></tr>`).join('') + '</tbody></table>';
}
// Ngày làm gốc cho tín hiệu và dự báo: ngày GẦN NHẤT ĐÃ CÓ KẾT QUẢ, tính đến ngày đang chọn ở mục 2.
// Dự báo luôn cho ngày liền sau ngày gốc (ví dụ đang chọn 10/12 mà mới có kết quả đến 09/12 → dự báo cho 10/12).
function fcBase() {
  const sel = xsDate(), ds = fullRecs().filter((r) => r.date <= sel);
  return ds.length ? ds[ds.length - 1].date : sel;
}
const fcLabel = (base) => `· cho ngày ${vnDate(addDays(base, 1))} (${WD[weekday(addDays(base, 1))]}), dựa trên kết quả đến ngày ${vnDate(base)}`;
function renderSignals() {
  const base = fcBase(), recs = fullRecs().filter((r) => r.date <= base);
  const last = recs[recs.length - 1];
  $('#sigDay').textContent = '· tuần gần nhất đến ' + vnDate(base) + ' (ngày gần nhất đã có kết quả)';
  if (!last) { $('#sigList').innerHTML = '<p class="empty">Chưa có bảng kết quả nào.</p>'; return; }
  const T = addDays(base, 1), byDate = new Map(recs.map((r) => [r.date, r]));
  const act = activeSignals(T, byDate);
  const byDay = {};
  for (const s of act) (byDay[s.day] = byDay[s.day] || []).push(s);
  const days = Object.keys(byDay).sort().reverse();
  const sun = days.find((d) => weekday(d) === 0);
  let h = '';
  // A. Ngày vừa ra
  if (byDay[base]) h += `<div class="siggrp"><span class="gl">A</span><div>Ngày vừa ra: ${vnDate(base)} (${WD[weekday(base)]})<small>${byDay[base].length} tín hiệu · tính mạnh gấp 1,5 lần${weekday(base) === 0 ? '; hôm nay là Chủ Nhật nên tín hiệu từ giải ĐB tính gấp 2,25 lần' : ''}</small></div></div>` + sigRows(byDay[base], 'A');
  else h += `<p class="empty">Ngày ${vnDate(base)} chưa có đủ bảng kết quả 27 số.</p>`;
  // B. Chủ Nhật gần nhất (khác ngày vừa ra): tín hiệu từ giải ĐB
  if (sun && sun !== base) {
    const sDB = byDay[sun].filter((s) => s.sunDB);
    h += `<div class="siggrp"><span class="gl">B</span><div>Chủ Nhật gần nhất: ${vnDate(sun)} — tín hiệu từ giải ĐB<small>${sDB.length} tín hiệu · theo dõi đến hết Chủ Nhật ${vnDate(addDays(sun, 7))} · tính mạnh gấp 1,5 lần</small></div></div>` + sigRows(sDB, 'B');
  } else if (!sun) h += '<div class="siggrp"><span class="gl">B</span><div>Chủ Nhật gần nhất<small>Chưa có dữ liệu ngày Chủ Nhật trong tuần qua.</small></div></div>';
  else h += `<div class="siggrp"><span class="gl">B</span><div>Chủ Nhật gần nhất<small>Chính là ngày vừa ra (phần A).</small></div></div>`;
  // C. Các ngày còn lại trong tuần
  const rest = days.filter((d) => d !== base);
  if (rest.length) {
    h += '<div class="siggrp"><span class="gl">C</span><div>Các ngày khác trong tuần trước<small>Bấm từng ngày để xem · tín hiệu còn trong số ngày theo dõi tính bình thường, đã quá số ngày thì tính một nửa</small></div></div>';
    for (const d of rest) {
      const list = byDay[d].filter((s) => !(d === sun && s.sunDB));
      const live = list.filter((s) => s.inKhung).length;
      if (list.length) h += `<details class="sigday"><summary><b>C${rest.indexOf(d) + 1}. ${vnDate(d)}</b> (${WD[weekday(d)]}) · ${list.length} tín hiệu, ${live} còn trong số ngày theo dõi</summary>${sigRows(list, 'C' + (rest.indexOf(d) + 1) + '.')}</details>`;
    }
  }
  $('#sigList').innerHTML = h;
}

function renderForecast() {
  const base = fcBase(), recs = fullRecs().filter((r) => r.date <= base);
  const T = addDays(base, 1);
  $('#fcDay').textContent = fcLabel(base);
  if (!recs.length) { $('#fcBody').hidden = true; $('#fcEmpty').hidden = false; return; }
  $('#fcBody').hidden = false; $('#fcEmpty').hidden = true;
  const F = forecast(T, recs), R = F.R;
  {
    const hot = Object.entries(R.boCnt).filter(([, c]) => c >= 5).map(([b, c]) => `Bộ ${b} (${c} lần)`);
    const hotN = new Set(hot.length ? NUMS.filter((n) => R.boCnt[boName(n)] >= 5) : []);
    const ganOnly = R.ganList.filter(([n]) => !hotN.has(n)).sort((a, b) => b[1] - a[1]);
    $('#fcNote').innerHTML =
      `Dựa trên <b>toàn bộ ${R.daysAll} ngày dữ liệu</b>${R.first ? ` (từ ${vnDate(R.first)})` : ''}: tần suất và độ gan tính trên toàn bộ; ` +
      `riêng tiêu chí Bộ "nguội" theo đúng Cẩm nang là ra từ 5 lần trong 30 ngày gần nhất (đang có ${R.days30}/30 ngày); ` +
      `tín hiệu lấy trong tuần gần nhất (${R.act.length} tín hiệu Đề; ngày vừa ra ×1,5; ĐB Chủ Nhật gần nhất ×1,5; hết khung ×0,5).` +
      (R.out.size ? `<br><b>Đã tạm loại ${R.out.size} số:</b> ` +
        [hot.length ? `${hotN.size} số thuộc Bộ "nguội" (${hot.join(', ')})` : '',
         ganOnly.length ? `${ganOnly.length} số Đề gan 150–250 ngày theo Cẩm nang (${ganOnly.map(([n, g]) => `${n}: ${g} ngày`).join(',')})` : ''].filter(Boolean).join('; ') + '.'
        : ' Chưa có số nào bị loại.') +
      (R.ganOk ? '' : ' Chưa đủ 250 ngày dữ liệu nên chưa áp dụng tiêu chí "gan 150–250 ngày".');
  }
  // 3 ô dàn
  for (const k of ['8x', '7x', '6x']) {
    const n = danSize(k), dan = R.ranked.slice(0, n).sort(), cut = R.ranked.slice(n).sort();
    $('#dn' + k).innerHTML = numLine(dan, `${dan.length} số:`) + `<p class="hint">Bỏ ${cut.length} số: ${esc(joinNums(cut))}</p>`;
  }
  // Đề 12 số + cối
  $('#fcDe').innerHTML = numLine(F.coi, 'Cối (4 số):') + numLine(F.de12.filter((n) => !F.coi.includes(n)), 'Lót (8 số):') +
    '<p class="hint">Cối: 4 số hội tụ nhiều tín hiệu nhất; Lót: 8 số tiếp theo (cộng lại là dàn 12 số).</p>' +
    (F.coi.some((n) => R.why[n].length) ? '<ul class="why">' + F.coi.map((n) => `<li><b>${n}</b>: ${esc(uniq(R.why[n]).join('; ') || 'xếp theo tần suất lô trên toàn bộ dữ liệu')}</li>`).join('') + '</ul>' : '<p class="hint">Chưa có tín hiệu Đề nào; dàn đang xếp theo tần suất lô trên toàn bộ dữ liệu.</p>');
  // Đề 3 càng
  const cang = F.cangDe.slice(0, 2);
  $('#fcDe3').innerHTML = F.cangDe.length
    ? numLine(F.cangDe.slice(0, 4).map(String), 'Càng gợi ý:') + `<ul class="why">${F.cangDe.slice(0, 4).map((c) => `<li><b>${c}</b>: ${esc(uniq(F.cw[c]).join('; '))}</li>`).join('')}</ul>
       <p><b>Ghép 2 càng chính (${cang.join(',')}) × 4 số cối:</b></p>${numLine(cang.flatMap((c) => F.coi.map((n) => c + n)))}`
    : '<p class="empty">Chưa đủ dữ liệu.</p>';
  // Lô 2 số
  $('#fcLo').innerHTML = F.loRank.length
    ? numLine([F.loRank[0]], 'Bạch thủ:') + `<p class="hint">${esc(uniq(F.lw[F.loRank[0]]).join('; '))}</p>` +
       cang3Block([F.loRank[0]], cangCamNang(F.loRank[0], F.l3v), 'Càng chọn lọc theo Cẩm nang: Tổng của con lô và bóng dương, thêm càng từ tín hiệu Lô 3 càng.') +
       `<p><b>Song thủ:</b></p>${F.pairs.map((p) => numLine(p) + `<p class="hint">${esc(uniq(p.flatMap((n) => F.lw[n])).join('; '))}</p>` + cang3Block(p, cangCamNang(p[0], F.l3v))).join('')}
       ${numLine(F.pairs.flat(), 'Gộp các song thủ:')}${numLine(F.loRank.slice(1, 13), 'Các số khác đang có tín hiệu:')}`
    : '<p class="empty">Chưa có tín hiệu Lô nào còn hiệu lực.</p>';
  // Lô 3 càng
  const bt = F.loRank[0], btC = bt ? cangCamNang(bt, F.l3v) : [];
  $('#fcLo3').innerHTML = (bt ? `<p><b>Từ bạch thủ Lô ${bt} (khung Lô 2 số):</b></p>` + numLine(btC.map((c) => c + bt), `${bt} × 4 càng ${btC.join(',')}:`) + numLine([...Array(10).keys()].map((c) => c + bt), `${bt} đủ 10 càng:`) : '') + (F.lo3 ? `<p><b>Dàn ${F.lo3.nums.length} số</b> (song thủ ${F.lo3.pair.join(' – ')} × càng ${F.lo3.cang.join(',')}):</p>${numLine(F.lo3.nums)}
      <p class="hint">Càng chính = Tổng của cặp (${F.lo3.tong}) và bóng ${B5(F.lo3.tong)}${F.lo3.cang.length > 2 ? '; thêm càng từ tín hiệu Lô 3 càng và bóng' : ''}.</p>` : '<p class="empty">Chưa có song thủ Lô để ghép càng.</p>') +
    (F.lo3Sig.length ? `<p><b>Lô 2 nháy gánh càng:</b></p>${F.lo3Sig.map((s) => numLine(s.nums3) + `<p class="hint">${esc(s.from)}</p>`).join('')}` : '');
  // Gợi ý cho công cụ Chạm × Tổng
  const ch = uniq(F.act.filter((s) => s.chams).flatMap((s) => s.chams)), tg = uniq(F.act.filter((s) => s.tongs).flatMap((s) => s.tongs));
  $('#gtHint').textContent = ch.length || tg.length ? `Gợi ý từ tín hiệu: ${ch.length ? 'Chạm ' + ch.join(', ') : ''}${ch.length && tg.length ? ' · ' : ''}${tg.length ? 'Tổng ' + tg.join(', ') : ''}.` : '';
}

function renderGT() {
  const ch = [...document.querySelectorAll('#gtCham input:checked')].map((i) => +i.value);
  const tg = [...document.querySelectorAll('#gtTong input:checked')].map((i) => +i.value);
  const giao = $('#gtGiao').checked;
  const inCham = (n) => ch.some((c) => n.includes(String(c))), inTong = (n) => tg.includes(tongOf(n));
  const set = giao ? NUMS.filter((n) => (!ch.length || inCham(n)) && (!tg.length || inTong(n))) : NUMS.filter((n) => inCham(n) || inTong(n));
  const lbl = [ch.length ? 'Chạm ' + ch.join(', ') : '', tg.length ? 'Tổng ' + tg.join(', ') : ''].filter(Boolean).join(giao ? ' giao ' : ' gộp ');
  $('#gtOut').innerHTML = ch.length || tg.length ? `<p class="hint">${lbl}</p>` + numLine(set, `${set.length} số:`) : '<p class="hint">Chọn Chạm và / hoặc Tổng.</p>';
}

// Bảng kiểm chứng: dòng nào tỷ lệ thật cao hơn ngẫu nhiên thì tô đỏ, đậm; sắp theo tỷ lệ thật từ nhỏ đến lớn
function verifyTable(rows, first, firstHead) {
  if (!rows.length) return '<p class="empty">Chưa đủ dữ liệu để kiểm chứng.</p>';
  const sorted = [...rows].sort((a, b) => a.hit / a.n - b.hit / b.n || a.base / a.n - b.base / b.n);
  return `<table class="kc"><thead><tr><th>${firstHead}</th><th>Loại</th><th class="n">Số lần thử</th><th class="n">Đúng</th><th class="n">Tỷ lệ thật</th><th class="n">Ngẫu nhiên</th></tr></thead><tbody>` +
    sorted.map((a) => {
      const real = a.hit / a.n, base = a.base / a.n, win = real > base;
      const z = a.v > 0 ? (a.hit - a.base) / Math.sqrt(a.v) : 0, star = win && a.n >= 30 && z >= 3;
      return `<tr class="${win ? 'win' : ''}"><td>${star ? '★ ' : ''}${esc(first(a))}${a.n < 30 ? ' <span class="few">(ít dữ liệu)</span>' : ''}</td><td>${LOAI[a.loai]}</td><td class="n">${a.n}</td><td class="n">${a.hit}</td><td class="n">${pct(real)}</td><td class="n">${pct(base)}</td></tr>`;
    }).join('') + '</tbody></table>';
}
function renderVerify() {
  const end = $('#sd').value || today();
  const V = verify(end);
  $('#kcDan').innerHTML = verifyTable(V.dans.map((a) => ({ ...a, loai: 'de', base: a.n * a.k / 100 })), (a) => `${a.name} (${a.k} số)`, 'Dàn');
  $('#kcSig').innerHTML = verifyTable(V.rules, (a) => a.title, 'Tín hiệu');
  if (typeof selfVerify === 'function') $('#kcSelf').innerHTML = verifyTable([...selfVerify(end), ...(typeof extraVerify === 'function' ? extraVerify(end) : [])], (a) => a.title, 'Cách chọn');
}

// Thống kê theo nhóm (mục 3)
function renderGroupStats(w) {
  const recs = fullRecs().filter((r) => r.date >= w.start && r.date <= w.end);
  const s30 = addDays(w.end, -29), bo = {};
  for (const r of recs) if (r.date >= s30) { const b = boName(r.p.db[0].slice(-2)); bo[b] = (bo[b] || 0) + 1; }
  $('#gBo').innerHTML = Object.keys(bo).length
    ? BO_NAMES.map((b) => [b, bo[b] || 0]).sort((a, b) => b[1] - a[1]).map(([b, c]) => `<span class="num ${c >= 5 ? 'hot' : ''}">Bộ ${b} <small>(${c})</small></span>`).join('') + '<p class="hint" style="width:100%;margin:6px 0 0"><b class="neg">Đỏ</b>: Bộ ra từ 5 lần trong 30 ngày. Theo Cẩm nang (mục 3.1), bộ này đang "nguội", nên tạm không chơi; phần mềm đã loại các số của bộ này khỏi dàn ở mục 5.</p>'
    : '<span class="hint">Chưa có dữ liệu.</span>';
  const ch = Array(10).fill(0), tg = Array(10).fill(0), chL = Array(10).fill(null), tgL = Array(10).fill(null);
  for (const r of recs) { const e = r.p.db[0].slice(-2); for (const c of uniq([+e[0], +e[1]])) { ch[c]++; chL[c] = r.date; } tg[tongOf(e)]++; tgL[tongOf(e)] = r.date; }
  const gapN = (x) => (x ? dayDiff(x, w.end) : null);
  const gapT = (g) => (g === null ? 'chưa ra lần nào' : g === 0 ? 'ra hôm nay' : g + ' ngày');
  const tbl = (name, cnt, last) => {
    const gaps = cnt.map((_, k) => gapN(last[k]));
    const mx = Math.max(...gaps.map((g) => (g === null ? 999 : g)));
    return `<table class="mini ct"><thead><tr><th>${name}</th><th class="n">Số lần ra</th><th class="n">Lâu chưa ra</th></tr></thead><tbody>` +
      cnt.map((c, k) => `<tr><th>${name} ${k}</th><td class="n">${c}</td><td class="n${(gaps[k] === null ? 999 : gaps[k]) === mx ? ' neg' : ''}">${gapT(gaps[k])}</td></tr>`).join('') + '</tbody></table>';
  };
  if (recs.length) {
    // Câu ví dụ lấy dòng đã từng ra và lâu chưa ra nhất (dễ hình dung hơn dòng "chưa ra lần nào")
    const pick = (last) => { const ks = [...Array(10).keys()].filter((k) => last[k]); return (ks.length ? ks : [...Array(10).keys()]).sort((a, b) => (gapN(last[b]) ?? -1) - (gapN(last[a]) ?? -1))[0]; };
    const kC = pick(chL), kT = pick(tgL);
    $('#gCT').innerHTML = `<div class="ctwrap">${tbl('Chạm', ch, chL)}${tbl('Tổng', tg, tgL)}</div>
      <p class="hint"><b>Chạm X</b>: 2 số cuối giải ĐB có chứa chữ số X (ví dụ ĐB về 72 là có Chạm 7 và Chạm 2). <b>Tổng X</b>: cộng 2 số cuối ĐB, lấy hàng đơn vị (ví dụ 79: 7 + 9 = 16 → Tổng 6).</p>
      <p class="hint">Đọc ví dụ: <b>Chạm ${kC}</b> ra ${ch[kC]} lần trong ${XS_DAYS} ngày, ${gapN(chL[kC]) === null ? 'chưa ra lần nào' : `lần gần nhất cách đây ${gapN(chL[kC])} ngày`}; <b>Tổng ${kT}</b> ra ${tg[kT]} lần, ${gapN(tgL[kT]) === null ? 'chưa ra lần nào' : `lần gần nhất cách đây ${gapN(tgL[kT])} ngày`}. Chữ <span class="neg">đỏ</span> là Chạm / Tổng lâu chưa ra nhất.</p>`;
  } else $('#gCT').innerHTML = '<span class="hint">Chưa có dữ liệu.</span>';
  const wdN = Array(7).fill(0), wdK = Array(7).fill(0), wdE = Array(7).fill(0);
  for (const r of recs) { const x = weekday(r.date); wdN[x]++; wdK[x] += lotos(r).filter((n) => n[0] === n[1]).length; if (KEP.bang.test(r.p.db[0].slice(-2))) wdE[x]++; }
  $('#gWd').innerHTML = recs.length
    ? '<table class="mini"><thead><tr><th>Thứ</th><th class="n">Số ngày</th><th class="n">Lô kép bằng TB/ngày</th><th class="n">ĐB kép bằng</th></tr></thead><tbody>' +
      [1, 2, 3, 4, 5, 6, 0].map((x) => `<tr><th>${WD[x]}</th><td class="n">${wdN[x]}</td><td class="n">${wdN[x] ? (wdK[x] / wdN[x]).toFixed(1) : '—'}</td><td class="n">${wdE[x]}</td></tr>`).join('') + '</tbody></table><p class="hint">Để kiểm tra nhận định "Thứ Tư, Thứ Sáu nhiều lô kép bằng" trên dữ liệu thật.</p>'
    : '<span class="hint">Chưa có dữ liệu.</span>';
}

// Kỳ quay sắp tới (người dùng chọn độ chênh): trước 18h00 là kỳ hôm nay;
// 18h00 – 18h40 là giờ đang quay (vẫn tính kỳ hôm nay); từ 18h40 trở đi là kỳ ngày mai.
const DRAW_START = 18 * 60, DRAW_END = 18 * 60 + 40; // phút trong ngày
const minutesOf = (now) => now.getHours() * 60 + now.getMinutes();
function nextDraw(now = new Date()) {
  return minutesOf(now) >= DRAW_END ? addDays(localDate(now), 1) : localDate(now);
}
const inDrawTime = (now = new Date()) => minutesOf(now) >= DRAW_START && minutesOf(now) < DRAW_END;
// Nhắc khi dự báo đang dành cho một kỳ đã quay (chưa nhập kết quả mới), hoặc còn thiếu ngày
function renderFcWarn() {
  const box = $('#fcWarn');
  const target = nextDraw(), base = fcBase(), T = addDays(base, 1);
  // Chỉ nhắc khi đang xem ngày hiện tại (không nhắc khi người dùng cố ý chọn một ngày cũ để xem lại)
  if (xsDate() < today() || !fullRecs().length) { box.hidden = true; return; }
  if (T >= target) {
    // Đang trong giờ quay mà chưa có kết quả hôm nay: chỉ báo nhẹ, không báo lỗi
    if (inDrawTime() && T === today()) {
      box.hidden = false; box.className = 'fcwarn info';
      box.innerHTML = `<b>Đang trong giờ quay thưởng (18h00 – 18h40).</b> Kết quả ngày ${vnDate(today())} sắp có; dự báo bên dưới vẫn dành cho kỳ ${vnDate(today())}. Từ 18h40, nhập kết quả hôm nay để có dự báo cho ngày mai.`;
    } else box.hidden = true;
    return;
  }
  box.className = 'fcwarn';
  const missing = [];
  for (let d = T; d < target; d = addDays(d, 1)) missing.push(d);
  box.hidden = false;
  box.innerHTML = `<b>Dự báo bên dưới đang dành cho ngày ${vnDate(T)}, nhưng kỳ đó đã quay xong.</b> ` +
    `Kỳ quay sắp tới là <b>${vnDate(target)}</b> (sau 18h40 phần mềm tính sang kỳ ngày mai). Hãy nhập kết quả ${missing.length > 1 ? `các ngày ${missing.map((d) => vnDate(d).slice(0, 5)).join(',')}` : `ngày ${vnDate(missing[0])}`} (mục 1 – chụp ảnh hoặc Nhập nhanh nhiều ngày) để dự báo tính đúng cho ngày ${vnDate(target)}.`;
}
setInterval(() => { if (typeof renderFcWarn === 'function' && S.tab === 'anh') renderFcWarn(); }, 60 * 1000);
function renderCau() {
  renderFcWarn();
  renderSignals(); renderForecast();
  if (typeof renderSelf === 'function') renderSelf();
  if (typeof renderExtra === 'function') renderExtra();
  if (typeof renderCompare === 'function') renderCompare();
  if (!$('#kcBox').hidden) $('#kcInfo').textContent = 'Dữ liệu hoặc ngày tính đã thay đổi: bấm "Tính lại kiểm chứng" để cập nhật.';
}

// ---------- Sự kiện ----------
for (const k of ['8x', '7x', '6x']) {
  const sel = $('#dz' + k), [a, b, def] = DAN_SIZES[k];
  sel.innerHTML = Array.from({ length: b - a + 1 }, (_, i) => a + i).map((n) => `<option value="${n}"${n === def ? ' selected' : ''}>${n} số</option>`).join('');
  sel.addEventListener('change', renderForecast);
}
$('#gtCham').innerHTML = [...Array(10).keys()].map((k) => `<label class="ck"><input type="checkbox" value="${k}">${k}</label>`).join('');
$('#gtTong').innerHTML = [...Array(10).keys()].map((k) => `<label class="ck"><input type="checkbox" value="${k}">${k}</label>`).join('');
$('#gtCham').addEventListener('change', renderGT); $('#gtTong').addEventListener('change', renderGT);
document.querySelectorAll('[name=gtMode]').forEach((r) => r.addEventListener('change', renderGT));
// Nút Sao chép cho mọi dãy số
document.addEventListener('click', async (e) => {
  const b = e.target.closest('.cp'); if (!b) return;
  try { await navigator.clipboard.writeText(b.dataset.cp); toast('Đã sao chép: ' + (b.dataset.cp.length > 40 ? b.dataset.cp.slice(0, 40) + '…' : b.dataset.cp)); }
  catch (err) { toast('Máy không cho sao chép tự động, hãy bôi đen dòng số để chép.'); }
});
renderGT();
function runVerify() {
  const b = $('#kcOpen'); b.disabled = true; b.textContent = 'Đang tính… (có thể mất vài giây)';
  setTimeout(() => {
    const t0 = performance.now();
    $('#kcBox').hidden = false; renderVerify();
    const recs = fullRecs(), end = $('#sd').value || today(), start = addDays(end, -(verifyDays() - 1));
    const used = recs.filter((r) => r.date >= start && r.date <= end);
    $('#kcInfo').textContent = used.length ? `Đã tính trên ${used.length} ngày có dữ liệu, từ ${vnDate(used[0].date)} đến ${vnDate(used[used.length - 1].date)} (mất ${((performance.now() - t0) / 1000).toFixed(1).replace('.', ',')} giây).` : '';
    b.disabled = false; b.textContent = 'Tính lại kiểm chứng';
  }, 50);
}
$('#kcOpen').onclick = runVerify;
$('#kcWin').addEventListener('change', () => { if (!$('#kcBox').hidden) runVerify(); });

// Tra cứu số (thẻ Lý Thuyết XS)
function renderLookup() {
  const q = $('#tcNum').value.replace(/\D/g, '').slice(0, 2);
  $('#tcNum').value = q;
  $('#tcOut').innerHTML = q.length === 2
    ? '<table class="mini tc"><tbody>' + describeNum(q).map(([k, v]) => `<tr><th>${k}</th><td>${esc(v)}</td></tr>`).join('') + '</tbody></table>'
    : '<p class="hint">Gõ một số gồm 2 chữ số (00 – 99).</p>';
}
$('#tcNum').addEventListener('input', renderLookup);
renderLookup();
$('#tcTables').innerHTML =
  '<h3>Chạm Tổng 0 – 9</h3><table class="mini"><tbody>' + [...Array(10).keys()].map((k) => `<tr><th>Chạm Tổng ${k}<br><span class="hint">${chamTongSet(k).length} số</span></th><td>${chamTongSet(k).join(',')}</td></tr>`).join('') + '</tbody></table>' +
  '<h3>4 loại Kép</h3><table class="mini"><tbody>' + Object.keys(KEP).map((k) => `<tr><th>${KEP[k].name}<br><span class="hint">${kepSet(k).length} số</span></th><td>${kepSet(k).join(',')}</td></tr>`).join('') + '</tbody></table>' +
  '<h3>15 Bộ</h3><table class="mini"><tbody>' + BO_NAMES.map((b) => `<tr><th>Bộ ${b}<br><span class="hint">${boSet(b).length} số</span></th><td>${boSet(b).join(',')}</td></tr>`).join('') + '</tbody></table>' +
  '<p class="hint">Bóng dương: 0–5, 1–6, 2–7, 3–8, 4–9. Bóng âm: 0–7, 1–4, 2–9, 3–6, 5–8.</p>';
