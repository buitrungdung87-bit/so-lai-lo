// Thẻ "Lý Thuyết XS": liên kết tới file lý thuyết trên Google Drive, ghi chú nhanh, bản sao file để xem khi mất mạng.
// Tất cả lưu trong kho "lt" (đồng bộ giữa các máy):
//   { id, type: 'link', name, url }  |  { id, type: 'note', text }  |  { id, type: 'doc', name, fmt, html, size }
const LT_MAX_HTML = 1500000; // giới hạn nội dung một bản sao (khoảng 1,5 MB chữ)

const ltOf = (type) => S.lt.filter((r) => r.type === type).sort((a, b) => b.at - a.at);
const isHttps = (u) => /^https:\/\/[^\s<>"']+$/i.test(u || '');

async function ltSave(rec) {
  rec.at = rec.at || Date.now();
  await DB.putSynced('lt', rec);
  S.lt = S.lt.filter((r) => r.id !== rec.id).concat(rec);
  renderLT();
}
async function ltDelete(rec) {
  await DB.delSynced('lt', rec);
  S.lt = S.lt.filter((r) => r.id !== rec.id);
  renderLT();
}

function renderLT() {
  // 1. Liên kết Google Drive
  const links = ltOf('link');
  $('#ltLinks').innerHTML = links.length
    ? links.map((r) => `<div class="ltrow"><a class="btn primary" href="${esc(r.url)}" target="_blank" rel="noopener">Mở: ${esc(r.name)}</a><span class="hint ltu">${esc(r.url)}</span><span class="ltact"><button class="btn sm" data-le="${esc(r.id)}">Sửa</button><button class="btn sm danger" data-lx="${esc(r.id)}">Xóa</button></span></div>`).join('')
    : '<p class="empty">Chưa có liên kết nào. Dán đường dẫn file lý thuyết trên Google Drive ở ô bên dưới.</p>';
  // 2. Ghi chú nhanh
  const notes = ltOf('note');
  $('#ltNotes').innerHTML = notes.length
    ? notes.map((r) => `<div class="ltnote"><div class="hint">${esc(new Date(r.at).toLocaleString('vi-VN', { day: '2-digit', month: '2-digit', year: 'numeric', hour: '2-digit', minute: '2-digit' }))}</div><div class="lttext">${esc(r.text)}</div><span class="ltact"><button class="btn sm" data-ne="${esc(r.id)}">Sửa</button><button class="btn sm danger" data-nx="${esc(r.id)}">Xóa</button></span></div>`).join('')
    : '<p class="empty">Chưa có ghi chú nào.</p>';
  $('#ltCopy').disabled = !notes.length;
  // 3. Bản sao để xem khi mất mạng
  const docs = ltOf('doc');
  $('#ltDocs').innerHTML = docs.length
    ? docs.map((r) => `<div class="ltrow"><button class="btn" data-dv="${esc(r.id)}">Xem: ${esc(r.name)}</button><span class="hint">${esc(new Date(r.at).toLocaleDateString('vi-VN'))} · ${Math.max(1, Math.round((r.size || 0) / 1024))} KB</span><span class="ltact"><button class="btn sm danger" data-dx="${esc(r.id)}">Xóa</button></span></div>`).join('')
    : '<p class="empty">Chưa có bản sao nào.</p>';
}

// ---------- 1. Liên kết ----------
let ltEditLink = null;
$('#ltLinkForm').addEventListener('submit', async (e) => {
  e.preventDefault();
  const name = $('#ltName').value.trim().slice(0, 80) || 'Lý thuyết', url = $('#ltUrl').value.trim();
  if (!isHttps(url)) { toast('Đường dẫn phải bắt đầu bằng https://'); return; }
  await ltSave({ ...(ltEditLink || { id: newId(), type: 'link' }), name, url });
  ltEditLink = null; $('#ltLinkForm').reset(); $('#ltLinkSave').textContent = 'Thêm liên kết';
  toast('Đã lưu liên kết.');
});
$('#ltLinks').addEventListener('click', (e) => {
  const b = e.target.closest('button'); if (!b) return;
  const r = S.lt.find((x) => x.id === (b.dataset.le || b.dataset.lx)); if (!r) return;
  if (b.dataset.le) { ltEditLink = r; $('#ltName').value = r.name; $('#ltUrl').value = r.url; $('#ltLinkSave').textContent = 'Lưu thay đổi'; $('#ltName').focus(); }
  else ask(`Xóa liên kết "${r.name}"? (File trên Google Drive không bị xóa.)`, () => ltDelete(r), 'Xóa');
});

// ---------- 2. Ghi chú nhanh ----------
let ltEditNote = null;
$('#ltNoteForm').addEventListener('submit', async (e) => {
  e.preventDefault();
  const text = $('#ltNote').value.trim().slice(0, 5000);
  if (!text) return;
  await ltSave({ ...(ltEditNote || { id: newId(), type: 'note' }), text });
  ltEditNote = null; $('#ltNote').value = ''; $('#ltNoteSave').textContent = 'Thêm ghi chú';
  toast('Đã lưu ghi chú.');
});
$('#ltNotes').addEventListener('click', (e) => {
  const b = e.target.closest('button'); if (!b) return;
  const r = S.lt.find((x) => x.id === (b.dataset.ne || b.dataset.nx)); if (!r) return;
  if (b.dataset.ne) { ltEditNote = r; $('#ltNote').value = r.text; $('#ltNoteSave').textContent = 'Lưu thay đổi'; $('#ltNote').focus(); }
  else ask('Xóa ghi chú này?', () => ltDelete(r), 'Xóa');
});
$('#ltCopy').onclick = async () => {
  const text = ltOf('note').reverse().map((r) => '- ' + r.text).join('\n');
  try { await navigator.clipboard.writeText(text); toast('Đã sao chép tất cả ghi chú, dán vào file trên Google Drive.'); }
  catch (err) { toast('Máy không cho sao chép tự động.'); }
};

// ---------- 3. Bản sao file Word / Excel ----------
// Chỉ giữ các thẻ trình bày an toàn; bỏ ảnh, liên kết lạ, mã chạy.
function cleanHTML(html) {
  const OK = new Set(['P', 'H1', 'H2', 'H3', 'H4', 'H5', 'H6', 'STRONG', 'B', 'EM', 'I', 'U', 'UL', 'OL', 'LI', 'TABLE', 'THEAD', 'TBODY', 'TR', 'TD', 'TH', 'BR', 'SUP', 'SUB', 'H2']);
  const doc = new DOMParser().parseFromString('<div>' + html + '</div>', 'text/html');
  const walk = (node) => {
    for (const c of [...node.childNodes]) {
      if (c.nodeType === 1) {
        walk(c);
        if (!OK.has(c.tagName)) { c.replaceWith(...c.childNodes); continue; }
        for (const a of [...c.attributes]) if (!(['colspan', 'rowspan'].includes(a.name) && /^\d{1,3}$/.test(a.value))) c.removeAttribute(a.name);
      } else if (c.nodeType !== 3) c.remove();
    }
  };
  const root = doc.body.firstChild; walk(root);
  return root.innerHTML;
}
async function readDocx(file) {
  if (!window.mammoth) await loadScript('lib/mammoth.browser.min.js');
  const r = await mammoth.convertToHtml({ arrayBuffer: await file.arrayBuffer() }, { convertImage: mammoth.images.imgElement(() => Promise.resolve({ src: '' })) });
  return r.value;
}
async function readXlsx(file) {
  if (!window.ExcelJS) await loadScript('lib/exceljs.min.js');
  const wb = new ExcelJS.Workbook();
  await wb.xlsx.load(await file.arrayBuffer());
  let h = '';
  wb.eachSheet((ws) => {
    h += `<h2>${esc(ws.name)}</h2><table>`;
    let n = 0;
    ws.eachRow({ includeEmpty: false }, (row) => {
      if (++n > 3000) return;
      const cells = [];
      for (let c = 1; c <= row.cellCount; c++) cells.push(`<td>${esc(row.getCell(c).text)}</td>`);
      h += '<tr>' + cells.join('') + '</tr>';
    });
    h += '</table>';
  });
  return h;
}
$('#ltFile').addEventListener('change', async (e) => {
  const file = e.target.files[0]; e.target.value = '';
  if (!file) return;
  const ext = (file.name.split('.').pop() || '').toLowerCase();
  const msg = $('#ltMsg'); msg.textContent = 'Đang đọc file…';
  try {
    let html;
    if (ext === 'docx') html = await readDocx(file);
    else if (ext === 'xlsx') html = await readXlsx(file);
    else if (ext === 'txt') html = (await file.text()).split(/\n{2,}/).map((p) => '<p>' + esc(p).replace(/\n/g, '<br>') + '</p>').join('');
    else throw new Error('Chỉ đọc được file Word (.docx), Excel (.xlsx) hoặc .txt. File .doc / .xls đời cũ: mở bằng Word/Excel, chọn Lưu thành (Save As) .docx / .xlsx.');
    html = cleanHTML(html);
    if (html.length > LT_MAX_HTML) throw new Error('File quá dài để lưu bản sao (hơn khoảng 1,5 MB chữ). Hãy tách thành nhiều file nhỏ.');
    const name = file.name.slice(0, 90);
    const old = ltOf('doc').find((r) => r.name === name && r.fmt === ext);
    await ltSave({ ...(old || { id: newId(), type: 'doc' }), name, fmt: ext, html, size: html.length, at: Date.now() });
    msg.textContent = old ? `Đã cập nhật bản sao "${name}".` : `Đã lưu bản sao "${name}".`;
  } catch (err) { msg.textContent = 'Không đọc được file: ' + err.message; }
});
let ltCur = null;
function showDoc(r) {
  ltCur = r;
  $('#ltView').hidden = false;
  $('#ltViewName').textContent = r.name;
  $('#ltBody').innerHTML = cleanHTML(r.html || '');
  $('#ltFind').value = ''; $('#ltFound').textContent = '';
  $('#ltView').scrollIntoView({ behavior: 'smooth', block: 'start' });
}
$('#ltDocs').addEventListener('click', (e) => {
  const b = e.target.closest('button'); if (!b) return;
  const r = S.lt.find((x) => x.id === (b.dataset.dv || b.dataset.dx)); if (!r) return;
  if (b.dataset.dv) showDoc(r);
  else ask(`Xóa bản sao "${r.name}"? (File gốc không bị ảnh hưởng.)`, async () => { if (ltCur && ltCur.id === r.id) $('#ltView').hidden = true; await ltDelete(r); }, 'Xóa');
});
$('#ltClose').onclick = () => { $('#ltView').hidden = true; ltCur = null; };
// Tìm chữ trong bản sao: tô vàng chỗ khớp (không phân biệt dấu, hoa thường)
const fold = (s) => s.normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/đ/g, 'd').replace(/Đ/g, 'D').toLowerCase();
$('#ltFind').addEventListener('input', () => {
  if (!ltCur) return;
  $('#ltBody').innerHTML = cleanHTML(ltCur.html || '');
  const q = fold($('#ltFind').value.trim());
  if (!q) { $('#ltFound').textContent = ''; return; }
  const tw = document.createTreeWalker($('#ltBody'), NodeFilter.SHOW_TEXT);
  const nodes = []; while (tw.nextNode()) nodes.push(tw.currentNode);
  let count = 0, first = null;
  for (const n of nodes) {
    const t = n.nodeValue, f = fold(t);
    if (f.length !== t.length) { if (f.includes(q)) { const m = document.createElement('mark'); n.replaceWith(m); m.textContent = t; count++; first = first || m; } continue; }
    let i = f.indexOf(q); if (i < 0) continue;
    const frag = document.createDocumentFragment(); let last = 0;
    while (i >= 0) {
      frag.append(t.slice(last, i));
      const m = document.createElement('mark'); m.textContent = t.slice(i, i + q.length); frag.append(m);
      first = first || m; count++; last = i + q.length; i = f.indexOf(q, last);
    }
    frag.append(t.slice(last)); n.replaceWith(frag);
  }
  $('#ltFound').textContent = count ? `Tìm thấy ${count} chỗ.` : 'Không thấy.';
  if (first) first.scrollIntoView({ behavior: 'smooth', block: 'center' });
});
