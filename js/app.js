// Sổ Lãi Lỗ – phần điều khiển chính.
const APP_VERSION = '1.24.0';

const $ = (s) => document.querySelector(s);
const pad = (n) => String(n).padStart(2, '0');
const localDate = (d = new Date()) => d.getFullYear() + '-' + pad(d.getMonth() + 1) + '-' + pad(d.getDate());
const today = () => localDate();
const vnDate = (s) => s.split('-').reverse().join('/');
const money = (v) => (v < 0 ? '−' : '') + Math.abs(Math.round(v)).toLocaleString('vi-VN') + ' đ';
const signed = (v) => (v > 0 ? '+' : '') + money(v);
const cls = (v) => (v > 0 ? 'pos' : v < 0 ? 'neg' : '');
const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const parseAmt = (s) => { const n = parseInt(String(s).replace(/[^\d]/g, ''), 10); return isNaN(n) ? 0 : n; };
// Thời gian giữ ảnh: '15d' | '30d' | '3m' | '12m'
const KEEP = { '15d': '15 ngày', '30d': '30 ngày', '3m': '3 tháng', '12m': '12 tháng' };
let keepImg = '15d', autoClean = true;
const keepCutoff = () => {
  const d = new Date(), n = parseInt(keepImg, 10);
  if (keepImg.endsWith('d')) d.setDate(d.getDate() - n); else d.setMonth(d.getMonth() - n);
  return localDate(d);
};
const oldImages = () => S.imgs.filter((p) => p.date < keepCutoff());

let toastTimer;
function toast(msg) {
  const t = $('#toast'); t.textContent = msg; t.classList.add('on');
  clearTimeout(toastTimer); toastTimer = setTimeout(() => t.classList.remove('on'), 2800);
}
let askFn = null;
function ask(text, fn, yes = 'Đồng ý') { askFn = fn; $('#askT').textContent = text; $('#askY').textContent = yes; $('#ask').showModal(); }
$('#askY').onclick = async () => { $('#ask').close(); const f = askFn; askFn = null; if (f) await f(); };
$('#askN').onclick = () => { $('#ask').close(); };
// Hỏi và chờ câu trả lời (Đồng ý = true, Thôi = false)
function askP(text, yes = 'Đồng ý', no = 'Thôi') {
  return new Promise((resolve) => {
    $('#askT').textContent = text; $('#askY').textContent = yes; $('#askN').textContent = no;
    const done = (v) => { $('#askY').onclick = askYes; $('#askN').onclick = askNo; $('#askN').textContent = 'Thôi'; $('#ask').close(); resolve(v); };
    $('#askY').onclick = () => done(true); $('#askN').onclick = () => done(false);
    $('#ask').showModal();
  });
}
const askYes = $('#askY').onclick, askNo = $('#askN').onclick;

// ---------- Dữ liệu trong bộ nhớ ----------
const S = { txs: [], imgs: [], xs: [], lt: [], month: today().slice(0, 7), edit: null, tab: 'so' };
const txOfMonth = (m) => S.txs.filter((t) => t.date.startsWith(m));

// ---------- Tab ----------
document.querySelectorAll('.tab').forEach((b) => b.addEventListener('click', () => showTab(b.dataset.tab)));
function showTab(name) {
  S.tab = name;
  document.querySelectorAll('.tab').forEach((x) => x.setAttribute('aria-selected', x.dataset.tab === name));
  document.querySelectorAll('.panel').forEach((p) => { p.hidden = p.id !== 'tab-' + name; });
  $('.monthbar').hidden = name === 'anh' || name === 'saoluu' || name === 'lt';
  if (name === 'anh') renderStats();
  if (name === 'so') drawChart();
  if (name === 'saoluu') showUsage();
}

// ---------- Tháng ----------
function setMonth(m) { S.month = m; resetForm(); render(); }
function shiftMonth(k) {
  const [y, mo] = S.month.split('-').map(Number);
  const d = new Date(y, mo - 1 + k, 1);
  setMonth(d.getFullYear() + '-' + pad(d.getMonth() + 1));
}
$('#prev').onclick = () => shiftMonth(-1);
$('#next').onclick = () => shiftMonth(1);
$('#month').addEventListener('change', (e) => { if (e.target.value) setMonth(e.target.value); });

// ---------- Tính toán ----------
function dayTotals(m) {
  const [y, mo] = m.split('-').map(Number);
  const n = new Date(y, mo, 0).getDate();
  const d = Array.from({ length: n }, () => ({ i: 0, o: 0 }));
  for (const t of txOfMonth(m)) { const k = +t.date.slice(8) - 1; if (d[k]) t.kind === 'in' ? (d[k].i += t.amt) : (d[k].o += t.amt); }
  return d;
}
function monthSum(m) {
  let i = 0, o = 0;
  for (const t of txOfMonth(m)) t.kind === 'in' ? (i += t.amt) : (o += t.amt);
  return { i, o, n: o - i };
}

function render() {
  const m = S.month, [y, mo] = m.split('-');
  $('#month').value = m;
  $('#title').textContent = m === today().slice(0, 7) ? 'Lãi lỗ tháng này' : 'Lãi lỗ tháng ' + +mo + '/' + y;
  const s = monthSum(m);
  const kn = $('#kNet'); kn.textContent = signed(s.n); kn.className = cls(s.n);
  $('#kIn').textContent = money(s.i);
  $('#kOut').textContent = money(s.o);
  const d = dayTotals(m);
  let v, lbl;
  if (today().startsWith(m)) { const x = d[+today().slice(8) - 1]; v = x.o - x.i; lbl = 'Hôm nay'; }
  else { const act = d.filter((x) => x.i || x.o); v = act.length ? s.n / act.length : 0; lbl = 'Trung bình mỗi ngày có chơi'; }
  $('#kDayL').textContent = lbl;
  const kd = $('#kDay'); kd.textContent = signed(v); kd.className = cls(v);
  drawChart(); renderList(); renderGallery(); renderYear(); renderBanner(); renderLimit(s.n);
  if (typeof renderXS === 'function') renderXS();
  if (typeof renderLT === 'function') renderLT();
  if (typeof loadPT === 'function') loadPT();
}

// ---------- Biểu đồ ----------
const svg = $('#chart');
function short(v) {
  const a = Math.abs(v);
  const t = a >= 1e9 ? (a / 1e9).toFixed(1) + ' tỷ' : a >= 1e6 ? (a / 1e6).toFixed(1) + ' tr' : a >= 1e3 ? Math.round(a / 1e3) + 'k' : String(Math.round(a));
  return (v < 0 ? '−' : '') + t;
}
function drawChart() {
  const W = svg.clientWidth, H = svg.clientHeight;
  if (!W) return;
  const d = dayTotals(S.month).map((x) => x.o - x.i);
  let c = 0; const cum = d.map((v) => (c += v));
  const narrow = W < 520, L = narrow ? 8 : 64, R = 10, T = 14, B = 26, iw = W - L - R, ih = H - T - B;
  const lo = Math.min(0, ...d, ...cum), hi = Math.max(0, ...d, ...cum), span = hi - lo || 1;
  const Y = (v) => T + ((hi - v) / span) * ih, bw = iw / d.length;
  let s = '';
  if (!narrow) for (const v of [hi, lo]) if (v !== 0) s += `<line x1="${L}" x2="${W - R}" y1="${Y(v)}" y2="${Y(v)}" stroke="var(--line)"/><text x="${L - 6}" y="${Y(v) + 4}" text-anchor="end" font-size="12" fill="var(--mute)">${esc(short(v))}</text>`;
  s += `<line x1="${L}" x2="${W - R}" y1="${Y(0)}" y2="${Y(0)}" stroke="var(--mute)"/>`;
  d.forEach((v, i) => {
    if (!v) return;
    const y0 = Y(0), y1 = Y(v);
    s += `<rect x="${L + i * bw + bw * 0.15}" width="${Math.max(1, bw * 0.7)}" y="${Math.min(y0, y1)}" height="${Math.max(1, Math.abs(y1 - y0))}" rx="1" fill="${v > 0 ? 'var(--gain)' : 'var(--loss)'}"><title>Ngày ${i + 1}: ${esc(signed(v))}</title></rect>`;
  });
  if (d.some((v) => v)) s += `<polyline fill="none" stroke="var(--ink)" stroke-width="2" points="${cum.map((v, i) => (L + i * bw + bw / 2).toFixed(1) + ',' + Y(v).toFixed(1)).join(' ')}"/>`;
  else s += `<text x="${W / 2}" y="${H / 2}" text-anchor="middle" font-size="15" fill="var(--mute)">Chưa có giao dịch nào trong tháng này</text>`;
  const step = narrow ? 5 : bw < 22 ? 5 : 1;
  d.forEach((v, i) => { if (i === 0 || (i + 1) % step === 0) s += `<text x="${L + i * bw + bw / 2}" y="${H - 8}" text-anchor="middle" font-size="12" fill="var(--mute)">${i + 1}</text>`; });
  svg.innerHTML = s;
}
const chartObserver = new ResizeObserver(drawChart);
chartObserver.observe(svg);

// ---------- Danh sách giao dịch ----------
function renderList() {
  const items = txOfMonth(S.month).sort((a, b) => b.date.localeCompare(a.date) || b.at - a.at);
  if (!items.length) { $('#list').innerHTML = '<p class="empty">Tháng này chưa có ghi chép. Nhập giao dịch đầu tiên ở khung <b>Ghi giao dịch</b>.</p>'; return; }
  const byDay = {};
  items.forEach((t) => (byDay[t.date] = byDay[t.date] || []).push(t));
  let h = '<table class="stack"><thead><tr><th>Loại</th><th class="n">Số tiền</th><th>Ghi chú</th><th></th></tr></thead><tbody>';
  for (const [day, arr] of Object.entries(byDay)) {
    const net = arr.reduce((a, t) => a + (t.kind === 'out' ? t.amt : -t.amt), 0);
    const nImg = S.imgs.filter((p) => p.date === day).length;
    h += `<tr class="day"><td colspan="4">Ngày ${esc(vnDate(day).slice(0, 5))} · <span class="${cls(net)}">${esc(signed(net))}</span>${nImg ? ` · <button class="btn sm" data-img="${esc(day)}">${nImg} ảnh</button>` : ''}</td></tr>`;
    for (const t of arr) {
      h += `<tr><td>${t.kind === 'in' ? 'Vào (nạp)' : 'Ra (rút)'}</td>` +
        `<td class="n ${t.kind === 'in' ? 'neg' : 'pos'}">${t.kind === 'in' ? '−' : '+'}${esc(money(t.amt))}</td>` +
        `<td class="note">${esc(t.note)}</td>` +
        `<td class="n act"><button class="btn sm" data-e="${esc(t.id)}">Sửa</button> <button class="btn sm danger" data-x="${esc(t.id)}">Xóa</button></td></tr>`;
    }
  }
  $('#list').innerHTML = h + '</tbody></table>';
}
$('#list').addEventListener('click', (e) => {
  const b = e.target.closest('button'); if (!b) return;
  if (b.dataset.img) { $('#ud').value = b.dataset.img; $('#gm').value = 'm'; $('#q').value = ''; render(); showTab('anh'); return; }
  const id = b.dataset.e || b.dataset.x;
  const t = S.txs.find((x) => x.id === id); if (!t) return;
  if (b.dataset.e) {
    S.edit = t;
    $('#fd').value = t.date; $('#fa').value = t.amt.toLocaleString('vi-VN'); $('#fn').value = t.note || '';
    $(t.kind === 'in' ? '#kin' : '#kout').checked = true;
    $('#fTitle').textContent = 'Sửa giao dịch'; $('#fs').textContent = 'Lưu thay đổi'; $('#fc').hidden = false;
    $('#f').scrollIntoView({ behavior: 'smooth', block: 'start' }); $('#fa').focus();
  } else {
    ask(`Xóa giao dịch ${money(t.amt)} ngày ${vnDate(t.date)}?`, async () => {
      await DB.delSynced('tx', t); S.txs = S.txs.filter((x) => x.id !== t.id); render(); toast('Đã xóa.');
    }, 'Xóa');
  }
});

// ---------- Ô nhập giao dịch ----------
function resetForm() {
  S.edit = null; $('#f').reset();
  $('#fd').value = today().startsWith(S.month) ? today() : S.month + '-01';
  $('#fTitle').textContent = 'Ghi giao dịch'; $('#fs').textContent = 'Lưu'; $('#fc').hidden = true;
}
$('#fa').addEventListener('input', (e) => { const n = parseAmt(e.target.value); e.target.value = n ? n.toLocaleString('vi-VN') : ''; });
$('#fc').onclick = resetForm;
$('#f').addEventListener('submit', async (e) => {
  e.preventDefault();
  const amt = parseAmt($('#fa').value), date = $('#fd').value;
  if (!amt || !date) { toast('Hãy nhập ngày và số tiền.'); return; }
  const t = {
    id: S.edit?.id || newId(), date, amt,
    kind: document.querySelector('[name=k]:checked').value,
    note: $('#fn').value.trim().slice(0, 300),
    at: S.edit?.at || Date.now(),
  };
  const wasEdit = !!S.edit;
  S.txs = S.txs.filter((x) => x.id !== t.id).concat(t);
  if (!date.startsWith(S.month)) S.month = date.slice(0, 7);
  resetForm(); render();
  try { await DB.putSynced('tx', t); toast(wasEdit ? 'Đã lưu thay đổi.' : 'Đã ghi ' + money(amt) + '.'); }
  catch (err) { toast('Chưa lưu được. Máy có thể đã hết chỗ.'); }
});

// ---------- Ảnh ----------
const thumbURLs = new Map();
function thumbURL(p) {
  if (!p.thumb) return '';
  if (!thumbURLs.has(p.id)) thumbURLs.set(p.id, URL.createObjectURL(p.thumb));
  return thumbURLs.get(p.id);
}
async function resize(file, max, quality) {
  const bm = await createImageBitmap(file);
  const k = Math.min(1, max / Math.max(bm.width, bm.height));
  const c = document.createElement('canvas');
  c.width = Math.round(bm.width * k); c.height = Math.round(bm.height * k);
  c.getContext('2d').drawImage(bm, 0, 0, c.width, c.height);
  return new Promise((r) => c.toBlob((b) => r(b), 'image/jpeg', quality));
}
function setProgress(v) { const p = $('#prog'); p.hidden = v == null; if (v != null) p.firstElementChild.style.width = Math.round(v * 100) + '%'; }

async function readImage(p, label) {
  const f = await DB.get('files', p.id);
  if (!f) throw new Error('Không thấy ảnh gốc.');
  $('#upmsg').textContent = label || 'Đang đọc số…';
  setProgress(0);
  try {
    p.ocr = await OCR.read(f.blob, setProgress);
    await DB.put('images', p);
  } finally { setProgress(null); }
}

$('#uf').addEventListener('change', async (e) => {
  const files = [...e.target.files]; e.target.value = '';
  if (!files.length) return;
  if (navigator.storage?.persist) navigator.storage.persist().catch(() => {});
  let date = $('#ud').value || today();
  let boards = 0, saved = 0;
  for (const [i, file] of files.entries()) {
    $('#upmsg').textContent = `Đang lưu ảnh ${i + 1}/${files.length}…`;
    let full = file, thumb = null;
    try { full = (await resize(file, 2000, 0.85)) || file; thumb = await resize(file, 360, 0.7); } catch (err) { /* giữ ảnh gốc */ }
    const p = { id: newId(), date, note: '', ocr: '', thumb, size: full.size, at: Date.now() + i };
    try {
      await DB.put('files', { id: p.id, blob: full });
      await DB.put('images', p);
      S.imgs.push(p); saved++;
    } catch (err) { toast('Máy hết chỗ lưu. Hãy dọn bớt ảnh cũ.'); break; }
    renderGallery();
    try { await readImage(p, `Đang đọc ảnh ${i + 1}/${files.length}…`); }
    catch (err) { toast(err.message); continue; }
    const parsed = parseXS(p.ocr);
    if (!parsed.isBoard) continue;
    if (!parsed.date) { try { parsed.date = findDate(await OCR.readTop((await DB.get('files', p.id)).blob)); } catch (err) { /* không đọc được ngày thì thôi */ } }
    if (parsed.date && parsed.date !== date && await askP(`Ảnh ghi ngày ${vnDate(parsed.date)}, còn ô "Ngày của ảnh" là ${vnDate(date)}. Lưu kết quả theo ngày nào?`, 'Theo ảnh (' + vnDate(parsed.date) + ')', 'Theo ngày đã chọn')) {
      date = parsed.date; p.date = date; await DB.put('images', p); $('#ud').value = date;
    }
    if (await applyParsed(parsed, date, p.id)) boards++;
  }
  render();
  $('#upmsg').textContent = `Đã lưu ${saved} ảnh cho ngày ${vnDate(date)}.` +
    (boards ? ` Đã đọc bảng kết quả, xem ở mục 2 bên dưới và sửa ô nào chưa đúng.` : ' Chưa đọc ra bảng kết quả từ ảnh, bạn có thể tự nhập vào bảng ở mục 2.');
});

function renderGallery() {
  const q = $('#q').value.trim().toLowerCase(), qd = q.replace(/[.,\s]/g, '');
  let arr = $('#gm').value === 'all' ? S.imgs : S.imgs.filter((p) => p.date.startsWith(($('#ud').value || today()).slice(0, 7)));
  if (q) arr = arr.filter((p) => ((p.ocr || '') + ' ' + (p.note || '')).toLowerCase().includes(q) || (qd && (p.ocr || '').replace(/[.,\s]/g, '').includes(qd)));
  arr = [...arr].sort((a, b) => b.date.localeCompare(a.date) || b.at - a.at);
  $('#gal').innerHTML = arr.length
    ? arr.map((p) => `<button class="ph" data-p="${esc(p.id)}"><img loading="lazy" src="${thumbURL(p)}" alt="Ảnh ngày ${esc(vnDate(p.date))}"><div>${esc(vnDate(p.date))}${p.ocr ? ' <em>· đã đọc số</em>' : ''}${p.note ? '<br>' + esc(p.note) : ''}</div></button>`).join('')
    : `<p class="empty" style="grid-column:1/-1">${q ? 'Không có ảnh nào khớp.' : 'Chưa có ảnh nào. Chọn ngày rồi chọn ảnh ở khung trên để tải lên.'}</p>`;
  const old = oldImages();
  const mb = (old.reduce((a, p) => a + (p.size || 0), 0) / 1048576).toFixed(1);
  const all = (S.imgs.reduce((a, p) => a + (p.size || 0), 0) / 1048576).toFixed(1);
  $('#oldInfo').textContent = `Đang lưu ${S.imgs.length} ảnh (khoảng ${all} MB). Có ${old.length} ảnh của các ngày trước ${vnDate(keepCutoff())}${old.length ? ` (khoảng ${mb} MB)` : ''}.`;
  $('#clean').textContent = 'Xóa ngay ảnh cũ hơn ' + KEEP[keepImg];
  $('#keep').value = keepImg; $('#autoClean').checked = autoClean;
  $('#clean').disabled = !old.length;
}
$('#q').addEventListener('input', renderGallery);
$('#gm').addEventListener('change', renderGallery);

// Xem một ảnh
let cur = null, curURL = null;
function fillNums() {
  const nums = OCR.numbers($('#dOcr').value).filter((n) => Math.abs(n.value) >= 1);
  $('#dNums').innerHTML = nums.length
    ? nums.map((n) => `<button class="chip" data-v="${Math.abs(n.value)}">${esc(n.raw)}</button>`).join('')
    : '<span class="hint">Chưa có số nào. Bấm "Đọc lại số".</span>';
}
$('#gal').addEventListener('click', async (e) => {
  const b = e.target.closest('[data-p]'); if (!b) return;
  cur = S.imgs.find((p) => p.id === b.dataset.p); if (!cur) return;
  const f = await DB.get('files', cur.id);
  if (curURL) URL.revokeObjectURL(curURL);
  curURL = f ? URL.createObjectURL(f.blob) : thumbURL(cur);
  $('#dImg').src = curURL;
  $('#dDate').value = cur.date; $('#dNote').value = cur.note || ''; $('#dOcr').value = cur.ocr || '';
  fillNums(); $('#dlg').showModal();
});
$('#dOcr').addEventListener('input', fillNums);
$('#dClose').onclick = () => $('#dlg').close();
$('#dXs').onclick = async () => {
  const date = $('#dDate').value || cur.date;
  try { if (!cur.ocr) await readImage(cur); } catch (err) { toast(err.message); return; }
  const parsed = parseXS($('#dOcr').value || cur.ocr);
  if (!parsed.isBoard) { toast('Ảnh này không đọc ra bảng kết quả.'); return; }
  $('#dlg').close();
  if (await applyParsed(parsed, date, cur.id)) { $('#ud').value = date; render(); toast('Đã lấy làm bảng kết quả ngày ' + vnDate(date) + '.'); }
};
$('#dRead').onclick = async () => {
  const b = $('#dRead'); b.disabled = true; b.textContent = 'Đang đọc…';
  try { await readImage(cur); $('#dOcr').value = cur.ocr; fillNums(); renderGallery(); toast('Đã đọc xong.'); }
  catch (err) { toast(err.message); }
  b.disabled = false; b.textContent = 'Đọc lại số'; $('#upmsg').textContent = '';
};
$('#dSave').onclick = async () => {
  cur.date = $('#dDate').value || cur.date;
  cur.note = $('#dNote').value.trim().slice(0, 300);
  cur.ocr = $('#dOcr').value;
  await DB.put('images', cur);
  $('#dlg').close(); render(); toast('Đã lưu.');
};
$('#dNums').addEventListener('click', (e) => {
  const b = e.target.closest('[data-v]'); if (!b) return;
  $('#dlg').close();
  resetForm();
  if (!cur.date.startsWith(S.month)) { S.month = cur.date.slice(0, 7); render(); }
  $('#fd').value = cur.date; $('#fa').value = Number(b.dataset.v).toLocaleString('vi-VN');
  $('#fn').value = cur.note || '';
  showTab('so');
  $('#f').scrollIntoView({ behavior: 'smooth', block: 'start' });
  toast('Chọn Tiền vào hay Tiền ra rồi bấm Lưu.');
});
async function removeImages(list) {
  for (const p of list) {
    await DB.remove('files', p.id); await DB.remove('images', p.id);
    if (thumbURLs.has(p.id)) { URL.revokeObjectURL(thumbURLs.get(p.id)); thumbURLs.delete(p.id); }
  }
  const ids = new Set(list.map((p) => p.id));
  S.imgs = S.imgs.filter((p) => !ids.has(p.id));
  render();
}
$('#dDel').onclick = () => ask('Xóa vĩnh viễn ảnh này?', async () => { $('#dlg').close(); await removeImages([cur]); toast('Đã xóa ảnh.'); }, 'Xóa');
$('#clean').onclick = () => {
  const old = oldImages();
  ask(`Xóa vĩnh viễn ${old.length} ảnh của các ngày trước ${vnDate(keepCutoff())}? Bảng kết quả và thống kê vẫn giữ nguyên.`, async () => {
    await removeImages(old); await DB.setSetting('lastClean', today()); toast(`Đã dọn ${old.length} ảnh.`);
  }, 'Xóa ảnh cũ');
};

// Nhắc dọn ảnh: khi có ảnh cũ hơn 12 tháng, nhắc tối đa mỗi tháng một lần
async function renderBanner() {
  const old = oldImages().length;
  const snooze = await DB.getSetting('snoozeClean', '');
  const bn = $('#banner');
  if (autoClean || !old || (snooze && snooze > today())) { bn.hidden = true; return; }
  bn.hidden = false;
  bn.innerHTML = `Có ${old} ảnh cũ hơn ${KEEP[keepImg]}. <button class="btn sm" id="bnGo">Xem và dọn</button><button class="btn sm" id="bnLater">Để sau</button>`;
  $('#bnGo').onclick = () => { showTab('anh'); $('#imgBox').open = true; $('#clean').scrollIntoView({ behavior: 'smooth' }); };
  $('#bnLater').onclick = async () => { const d = new Date(); d.setMonth(d.getMonth() + 1); await DB.setSetting('snoozeClean', localDate(d)); bn.hidden = true; };
}

// ---------- Cả năm ----------
function renderYear() {
  const y = S.month.slice(0, 4);
  $('#yTitle').textContent = 'Tổng kết năm ' + y;
  const rows = Array.from({ length: 12 }, (_, i) => {
    const m = y + '-' + pad(i + 1);
    return { m, i: i + 1, ...monthSum(m), c: S.imgs.filter((p) => p.date.startsWith(m)).length };
  });
  const mx = Math.max(1, ...rows.map((r) => Math.abs(r.n)));
  const tot = rows.reduce((s, r) => ({ i: s.i + r.i, o: s.o + r.o, c: s.c + r.c }), { i: 0, o: 0, c: 0 });
  const tn = tot.o - tot.i;
  $('#ytab').innerHTML = '<thead><tr><th>Tháng</th><th class="n">Vào (nạp)</th><th class="n">Ra (rút)</th><th class="n">Lãi / lỗ</th><th style="width:22%"></th><th class="n">Ảnh</th></tr></thead><tbody>' +
    rows.map((r) => `<tr><td><button class="btn sm" data-m="${r.m}">Tháng ${r.i}</button></td><td class="n">${money(r.i)}</td><td class="n">${money(r.o)}</td><td class="n ${cls(r.n)}"><b>${signed(r.n)}</b></td><td><div class="bar"><i style="width:${(Math.abs(r.n) / mx) * 100}%;background:${r.n < 0 ? 'var(--loss)' : 'var(--gain)'}"></i></div></td><td class="n">${r.c}</td></tr>`).join('') +
    `<tr class="total"><td>Cả năm</td><td class="n">${money(tot.i)}</td><td class="n">${money(tot.o)}</td><td class="n ${cls(tn)}">${signed(tn)}</td><td></td><td class="n">${tot.c}</td></tr></tbody>`;
}
$('#ytab').addEventListener('click', (e) => { const m = e.target.dataset.m; if (m) { setMonth(m); scrollTo({ top: 0, behavior: 'smooth' }); } });

// ---------- Lưu file ra máy (máy tính: tải về; iPhone/iPad: hiện bảng Chia sẻ để lưu vào Tệp) ----------
const isIOS = /iPad|iPhone|iPod/.test(navigator.userAgent) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
async function saveFile(blob, name) {
  if (isIOS && navigator.canShare) {
    const file = new File([blob], name, { type: blob.type });
    if (navigator.canShare({ files: [file] })) {
      try { await navigator.share({ files: [file] }); return; }
      catch (e) { if (e.name === 'AbortError') return; }
    }
  }
  const a = document.createElement('a');
  a.href = URL.createObjectURL(blob); a.download = name;
  document.body.appendChild(a); a.click(); a.remove();
  setTimeout(() => URL.revokeObjectURL(a.href), 60000);
}

// ---------- Xuất Excel ----------
function loadScript(src) {
  return new Promise((res, rej) => { const s = document.createElement('script'); s.src = src; s.onload = res; s.onerror = () => rej(new Error('Không tải được ' + src)); document.head.appendChild(s); });
}
async function exportExcel(prefix, title) {
  try {
    if (!window.ExcelJS) await loadScript('lib/exceljs.min.js');
    const items = S.txs.filter((t) => t.date.startsWith(prefix)).sort((a, b) => a.date.localeCompare(b.date) || a.at - b.at);
    const wb = new ExcelJS.Workbook();
    const ws = wb.addWorksheet('Giao dịch');
    ws.addRow([title]).font = { bold: true, size: 14 };
    ws.addRow([]);
    const head = ws.addRow(['Ngày', 'Loại', 'Tiền vào (nạp)', 'Tiền ra (rút)', 'Lãi / lỗ', 'Ghi chú']);
    head.font = { bold: true };
    for (const t of items) {
      const r = ws.addRow([new Date(t.date + 'T00:00:00'), t.kind === 'in' ? 'Vào' : 'Ra', t.kind === 'in' ? t.amt : null, t.kind === 'out' ? t.amt : null, t.kind === 'out' ? t.amt : -t.amt, t.note || '']);
      r.getCell(1).numFmt = 'dd/mm/yyyy';
    }
    const first = 4, last = 3 + items.length;
    const tr = ws.addRow(['Tổng cộng', '', items.length ? { formula: `SUM(C${first}:C${last})` } : 0, items.length ? { formula: `SUM(D${first}:D${last})` } : 0, items.length ? { formula: `SUM(E${first}:E${last})` } : 0, '']);
    tr.font = { bold: true };
    [3, 4, 5].forEach((c) => { ws.getColumn(c).numFmt = '#,##0;[Red]-#,##0'; ws.getColumn(c).width = 16; });
    ws.getColumn(1).width = 12; ws.getColumn(2).width = 8; ws.getColumn(6).width = 40;
    const buf = await wb.xlsx.writeBuffer();
    await saveFile(new Blob([buf], { type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet' }), `so-lai-lo-${prefix}.xlsx`);
  } catch (e) { toast('Chưa xuất được Excel: ' + e.message); }
}
$('#csvM').onclick = () => { const [y, m] = S.month.split('-'); exportExcel(S.month, `Sổ lãi lỗ tháng ${+m}/${y}`); };
$('#csvY').onclick = () => { const y = S.month.slice(0, 4); exportExcel(y, `Sổ lãi lỗ năm ${y}`); };

// ---------- Sao lưu / khôi phục ----------
const blobToDataURL = (b) => new Promise((res, rej) => { const r = new FileReader(); r.onload = () => res(r.result); r.onerror = rej; r.readAsDataURL(b); });
const dataURLToBlob = async (u) => (await fetch(u)).blob();

async function backup(withImages) {
  const msg = $('#bkmsg');
  const y = S.month.slice(0, 4);
  const parts = [`{"app":"so-lai-lo","version":1,"exportedAt":${JSON.stringify(new Date().toISOString())},"tx":${JSON.stringify(S.txs)},"xs":${JSON.stringify(S.xs)},"lt":${JSON.stringify(S.lt)},"images":[`];
  if (withImages) {
    const list = S.imgs.filter((p) => p.date.startsWith(y));
    for (const [i, p] of list.entries()) {
      msg.textContent = `Đang gói ảnh ${i + 1}/${list.length}…`;
      const f = await DB.get('files', p.id);
      const rec = { id: p.id, date: p.date, note: p.note, ocr: p.ocr, size: p.size, at: p.at,
        thumb: p.thumb ? await blobToDataURL(p.thumb) : null, file: f ? await blobToDataURL(f.blob) : null };
      parts.push((i ? ',' : '') + JSON.stringify(rec));
    }
  }
  parts.push(']}');
  const name = withImages ? `so-lai-lo-saoluu-kem-anh-${y}-${today()}.json` : `so-lai-lo-saoluu-${today()}.json`;
  msg.textContent = '';
  await saveFile(new Blob(parts, { type: 'application/json' }), name);
  await DB.setSetting('lastBackup', today());
  msg.textContent = `Đã tạo bản sao lưu "${name}".`;
}
$('#bkNum').onclick = () => backup(false);
$('#bkAll').onclick = () => backup(true);
$('#rf').addEventListener('change', async (e) => {
  const file = e.target.files[0]; e.target.value = '';
  if (!file) return;
  const msg = $('#bkmsg');
  try {
    msg.textContent = 'Đang đọc bản sao lưu…';
    const data = JSON.parse(await file.text());
    if (data.app !== 'so-lai-lo') throw new Error('File này không phải bản sao lưu của Sổ Lãi Lỗ.');
    let nt = 0, ni = 0, nx = 0;
    for (const r of data.lt || []) {
      if (!r || !r.id || !['link', 'note', 'doc', 'cfg', 'img'].includes(r.type)) continue;
      if (r.type === 'img' && !(/^data:image\/(jpeg|png|webp);base64,[A-Za-z0-9+\/=]+$/.test(r.img || '') && String(r.img).length <= 1500000)) continue;
      if (r.type === 'link' && !/^https:\/\//i.test(r.url || '')) continue;
      await DB.putSynced('lt', { id: String(r.id), type: r.type, name: String(r.name || '').slice(0, 80), url: String(r.url || ''), text: String(r.text || '').slice(0, r.type === 'cfg' || r.type === 'img' ? 20000 : 5000), fmt: String(r.fmt || ''), html: String(r.html || '').slice(0, 1500000), img: r.type === 'img' ? String(r.img) : '', size: Number(r.size) || 0, at: Number(r.at) || Date.now() });
    }
    for (const r of data.xs || []) {
      if (!r || !/^\d{4}-\d{2}-\d{2}$/.test(r.date) || typeof r.p !== 'object') continue;
      const p = {};
      for (const [k, , n, len] of PRIZES) p[k] = Array.from({ length: n }, (_, i) => String((r.p[k] || [])[i] || '').replace(/\D/g, '').slice(0, len));
      await DB.putSynced('xs', { date: r.date, p, src: r.src ? String(r.src) : null, at: Number(r.at) || Date.now() });
      nx++;
    }
    for (const t of data.tx || []) {
      if (!t.id || !t.date || !t.amt) continue;
      await DB.putSynced('tx', { id: String(t.id), date: String(t.date), kind: t.kind === 'out' ? 'out' : 'in', amt: Number(t.amt), note: String(t.note || ''), at: Number(t.at) || Date.now() });
      nt++;
    }
    for (const [i, p] of (data.images || []).entries()) {
      if (!p.id || !p.file) continue;
      msg.textContent = `Đang khôi phục ảnh ${i + 1}/${data.images.length}…`;
      await DB.put('files', { id: String(p.id), blob: await dataURLToBlob(p.file) });
      await DB.put('images', { id: String(p.id), date: String(p.date), note: String(p.note || ''), ocr: String(p.ocr || ''), size: Number(p.size) || 0, at: Number(p.at) || Date.now(), thumb: p.thumb ? await dataURLToBlob(p.thumb) : null });
      ni++;
    }
    await loadAll(); Sync.soon();
    msg.textContent = `Đã khôi phục ${nt} giao dịch, ${nx} bảng kết quả và ${ni} ảnh.`;
  } catch (err) { msg.textContent = 'Không khôi phục được: ' + err.message; }
});
async function showUsage() {
  let t = `Đang lưu ${S.txs.length} giao dịch, ${S.xs.length} bảng kết quả và ${S.imgs.length} ảnh.`;
  try {
    const est = await navigator.storage.estimate();
    t += ` Đã dùng khoảng ${(est.usage / 1048576).toFixed(0)} MB trên máy này.`;
  } catch (e) { /* trình duyệt không cho biết */ }
  const last = await DB.getSetting('lastBackup', '');
  t += last ? ` Lần sao lưu gần nhất: ${vnDate(last)}.` : ' Chưa sao lưu lần nào.';
  $('#usage').textContent = t;
}

// ---------- Giới hạn lỗ tháng (đồng bộ giữa các máy) ----------
const LIM_ID = 'cfg-gioi-han-lo';
const limitVal = () => { const r = S.lt.find((x) => x.id === LIM_ID); return r ? parseAmt(r.text) : 0; };
function renderLimit(net) {
  const lim = limitVal(), box = $('#limBox'), msg = $('#limMsg');
  if (document.activeElement !== $('#lim')) $('#lim').value = lim ? lim.toLocaleString('vi-VN') : '';
  box.classList.remove('over'); msg.className = ''; msg.textContent = '';
  if (!lim) return;
  const loss = Math.max(0, -net);
  if (loss >= lim) { box.classList.add('over'); msg.className = 'neg'; msg.textContent = `Đã chạm giới hạn: lỗ ${money(loss)} / ${money(lim)}. Nên dừng tháng này.`; }
  else if (loss >= lim * 0.8) { msg.className = 'neg'; msg.textContent = `Sắp chạm giới hạn: lỗ ${money(loss)} / ${money(lim)}.`; }
  else msg.textContent = loss ? `Đã lỗ ${money(loss)} / ${money(lim)}.` : 'Tháng này chưa lỗ.';
}
$('#lim').addEventListener('input', (e) => { const n = parseAmt(e.target.value); e.target.value = n ? n.toLocaleString('vi-VN') : ''; });
$('#lim').addEventListener('change', async (e) => {
  const old = S.lt.find((x) => x.id === LIM_ID);
  const rec = { ...(old || { id: LIM_ID, type: 'cfg', at: Date.now() }), text: String(parseAmt(e.target.value)) };
  await DB.putSynced('lt', rec);
  S.lt = S.lt.filter((x) => x.id !== LIM_ID).concat(rec);
  render(); toast('Đã lưu giới hạn lỗ tháng.');
});

// ---------- Thời gian giữ ảnh ----------
$('#keep').addEventListener('change', async (e) => {
  keepImg = e.target.value; await DB.setSetting('keepImg', keepImg); render();
  if (autoClean) await autoCleanImages();
});
$('#autoClean').addEventListener('change', async (e) => {
  autoClean = e.target.checked; await DB.setSetting('autoClean', autoClean); render();
  if (autoClean) await autoCleanImages();
});
async function autoCleanImages() {
  const old = oldImages();
  if (!old.length) return;
  await removeImages(old);
  toast(`Đã tự xóa ${old.length} ảnh cũ hơn ${KEEP[keepImg]}. Bảng kết quả vẫn giữ nguyên.`);
}

// ---------- Đồng bộ giữa các máy ----------
function renderSync(st) {
  const on = !!Sync.email;
  $('#syncState').textContent = st.text;
  $('#syncState').className = 'syncstate' + (st.ok ? ' ok' : '');
  $('#syncMini').textContent = on ? (st.ok ? '● ' : '○ ') + st.text : '';
  $('#syncMini').className = 'syncmini' + (st.ok ? ' ok' : '');
  $('#syncForm').hidden = on; $('#syncOn').hidden = !on;
  $('#syncEmail').textContent = Sync.email || '';
  const c = Sync.cfg;
  $('#syncCfg').hidden = !!(window.SUPA && window.SUPA.url && window.SUPA.key);
  if (!$('#supaUrl').value) $('#supaUrl').value = c.url; if (!$('#supaKey').value) $('#supaKey').value = c.key;
}
$('#syncForm').addEventListener('submit', async (e) => {
  e.preventDefault();
  const b = $('#syncLogin'); b.disabled = true; b.textContent = 'Đang đăng nhập…';
  try {
    await Sync.login($('#supaUrl').value || (window.SUPA && window.SUPA.url) || '', $('#supaKey').value || (window.SUPA && window.SUPA.key) || '', $('#supaEmail').value, $('#supaPw').value);
    $('#supaPw').value = ''; toast('Đã bật đồng bộ.');
  } catch (err) { $('#syncState').textContent = err.message; $('#syncState').className = 'syncstate'; }
  b.disabled = false; b.textContent = 'Đăng nhập và bật đồng bộ';
});
$('#syncNow').onclick = () => Sync.run();
$('#syncOut').onclick = () => ask('Đăng xuất trên máy này? Số liệu trên máy vẫn còn, chỉ ngừng đồng bộ.', () => Sync.logout(), 'Đăng xuất');

// ---------- Khởi động ----------
async function loadAll() {
  S.txs = ((await DB.getAll('tx')) || []).filter((r) => !r.del);
  S.imgs = (await DB.getAll('images')) || [];
  S.xs = ((await DB.getAll('xs')) || []).filter((r) => !r.del);
  S.lt = ((await DB.getAll('lt')) || []).filter((r) => !r.del);
  render();
}
(async () => {
  $('#ver').textContent = 'Phiên bản ' + APP_VERSION;
  $('#ud').value = today();
  $('#sd').value = today();
  resetForm();
  try {
    keepImg = await DB.getSetting('keepImg', '15d'); if (!KEEP[keepImg]) keepImg = '15d';
    autoClean = await DB.getSetting('autoClean', true);
    await loadAll();
    if (autoClean) await autoCleanImages();
    await Sync.init({ onChange: loadAll, onStatus: renderSync });
    Sync.run();
  } catch (e) { toast('Trình duyệt không cho lưu dữ liệu. Hãy tắt chế độ ẩn danh.'); render(); }
  if (location.protocol === 'https:' && 'serviceWorker' in navigator) navigator.serviceWorker.register('sw.js').catch(() => {});
})();
