// Đồng bộ SỐ LIỆU (sổ nạp rút + bảng kết quả XS) giữa các máy qua Supabase.
// - Phần mềm vẫn lưu trong máy trước (chạy được khi mất mạng), có mạng thì tự gửi lên và lấy phần mới về.
// - Ảnh KHÔNG đồng bộ (ảnh nằm ở máy nào tải lên thì ở máy đó).
// - Bản nào sửa sau cùng thì giữ bản đó. Xóa cũng được đồng bộ.
const Sync = (() => {
  const STORES = ['tx', 'xs', 'lt'];
  const keyOf = (s, r) => (s === 'xs' ? r.date : r.id);
  let cfg = { url: '', key: '' };
  let session = null;      // { access_token, refresh_token, expires_at, user_id, email }
  let running = null, again = false, timer = null;
  let onChange = () => {}, onStatus = () => {};
  let state = { text: 'Chưa bật đồng bộ', ok: false, at: 0 };

  const status = (text, ok = false) => { state = { text, ok, at: Date.now() }; onStatus(state); };
  const configured = () => !!(cfg.url && cfg.key);
  const base = () => cfg.url.replace(/\/+$/, '');

  async function init(opts) {
    onChange = opts.onChange || onChange;
    onStatus = opts.onStatus || onStatus;
    const saved = await DB.getSetting('supa', null);
    cfg = {
      url: (saved && saved.url) || (window.SUPA && window.SUPA.url) || '',
      key: (saved && saved.key) || (window.SUPA && window.SUPA.key) || '',
    };
    session = await DB.getSetting('session', null);
    if (!configured()) status('Chưa nhập địa chỉ kho Supabase');
    else if (!session) status('Chưa đăng nhập: số liệu chỉ nằm trên máy này');
    else status('Đã đăng nhập ' + session.email, true);
    window.addEventListener('online', () => run());
    document.addEventListener('visibilitychange', () => { if (document.visibilityState === 'visible') run(); });
    setInterval(() => { if (document.visibilityState === 'visible') run(); }, 5 * 60 * 1000);
  }

  // ---------- Đăng nhập (email + mật khẩu) ----------
  async function auth(grant, body) {
    const r = await fetch(base() + '/auth/v1/token?grant_type=' + grant, {
      method: 'POST',
      headers: { apikey: cfg.key, 'Content-Type': 'application/json' },
      body: JSON.stringify(body),
    });
    const j = await r.json().catch(() => ({}));
    if (!r.ok) {
      const m = (j.error_description || j.msg || j.message || '').toLowerCase();
      if (m.includes('invalid login')) throw new Error('Sai email hoặc mật khẩu.');
      if (m.includes('not confirmed')) throw new Error('Tài khoản chưa được xác nhận (khi tạo người dùng hãy tích "Auto Confirm User").');
      throw new Error(j.error_description || j.msg || j.message || 'Không đăng nhập được (mã ' + r.status + ').');
    }
    return {
      access_token: j.access_token, refresh_token: j.refresh_token,
      expires_at: Date.now() + (j.expires_in || 3600) * 1000,
      user_id: j.user && j.user.id, email: j.user && j.user.email,
    };
  }
  async function login(url, key, email, password) {
    cfg = { url: url.trim(), key: key.trim() };
    if (!/^https:\/\/[^/]+$/.test(base())) throw new Error('Địa chỉ kho phải có dạng https://xxxx.supabase.co');
    session = await auth('password', { email: email.trim(), password });
    await DB.setSetting('supa', cfg);
    await DB.setSetting('session', session);
    // Lần đầu: gửi toàn bộ số liệu đang có trên máy lên, và lấy toàn bộ từ kho về
    await markAllDirty();
    await DB.setSetting('lastSrv', '');
    status('Đã đăng nhập ' + session.email, true);
    await run();
  }
  async function logout() {
    session = null;
    await DB.setSetting('session', null);
    status('Đã đăng xuất: số liệu chỉ nằm trên máy này');
  }
  async function token() {
    if (!session) return null;
    if (Date.now() > session.expires_at - 60000) {
      try { session = { ...(await auth('refresh_token', { refresh_token: session.refresh_token })), email: session.email }; }
      catch (e) {
        if (!navigator.onLine) throw e;
        session = null; await DB.setSetting('session', null);
        status('Phiên đăng nhập đã hết, hãy đăng nhập lại ở thẻ Sao Lưu');
        return null;
      }
      await DB.setSetting('session', session);
    }
    return session.access_token;
  }
  async function api(path, opts = {}) {
    const t = await token(); if (!t) throw new Error('Chưa đăng nhập.');
    const r = await fetch(base() + '/rest/v1/' + path, {
      ...opts,
      headers: { apikey: cfg.key, Authorization: 'Bearer ' + t, 'Content-Type': 'application/json', ...(opts.headers || {}) },
    });
    if (!r.ok) {
      const j = await r.json().catch(() => ({}));
      const e = new Error(j.message || 'Lỗi kho dữ liệu (mã ' + r.status + ').'); e.status = r.status; throw e;
    }
    return r.status === 204 ? null : r.json().catch(() => null);
  }

  async function markAllDirty() {
    for (const s of STORES) {
      for (const r of (await DB.getAll(s)) || []) {
        if (!r.upd) r.upd = r.at || Date.now();
        r.dirty = 1;
        await DB.put(s, r);
      }
    }
  }

  // Bản ghi trong máy → dữ liệu gửi lên kho
  function toRow(kind, r) {
    if (kind === 'tx') return { kind, id: r.id, upd: r.upd, del: !!r.del, data: { date: r.date, kind: r.kind, amt: r.amt, note: r.note || '', at: r.at } };
    if (kind === 'lt') return { kind, id: r.id, upd: r.upd, del: !!r.del, data: { type: r.type, name: r.name || '', url: r.url || '', text: r.text || '', fmt: r.fmt || '', html: r.html || '', img: r.img || '', size: r.size || 0, at: r.at } };
    return { kind, id: r.date, upd: r.upd, del: !!r.del, data: { p: r.p, src: r.src || null, at: r.at } };
  }
  // Dữ liệu từ kho → bản ghi trong máy (kiểm tra lại kiểu dữ liệu)
  function fromRow(row) {
    const d = row.data || {};
    const base = { upd: Number(row.upd) || 0, del: !!row.del, dirty: 0 };
    if (row.kind === 'lt') {
      const type = ['link', 'note', 'doc', 'cfg', 'img'].includes(d.type) ? d.type : 'note';
      const img = type === 'img' && /^data:image\/(jpeg|png|webp);base64,[A-Za-z0-9+\/=]+$/.test(d.img || '') && String(d.img).length <= 1500000 ? String(d.img) : '';
      const url = /^https:\/\/[^\s<>"']+$/i.test(d.url || '') ? String(d.url) : '';
      return { ...base, id: String(row.id), type, name: String(d.name || '').slice(0, 80), url, text: String(d.text || '').slice(0, type === 'cfg' || type === 'img' ? 20000 : 5000), fmt: String(d.fmt || '').slice(0, 10), html: String(d.html || '').slice(0, 1500000), img, size: Number(d.size) || 0, at: Number(d.at) || Date.now() };
    }
    if (row.kind === 'tx') {
      return { ...base, id: String(row.id), date: String(d.date || ''), kind: d.kind === 'out' ? 'out' : 'in', amt: Math.max(0, Math.round(Number(d.amt) || 0)), note: String(d.note || '').slice(0, 300), at: Number(d.at) || Date.now() };
    }
    const p = {};
    for (const [k, , n, len] of PRIZES) p[k] = Array.from({ length: n }, (_, i) => String(((d.p || {})[k] || [])[i] || '').replace(/\D/g, '').slice(0, len));
    return { ...base, date: String(row.id), p, src: d.src ? String(d.src) : null, at: Number(d.at) || Date.now() };
  }

  // ---------- Một lượt đồng bộ: lấy phần mới về, rồi gửi phần đã sửa lên ----------
  async function once() {
    let changed = false;
    // 1) Lấy về những gì máy chủ nhận sau lần trước (lùi 2 phút cho chắc)
    const last = await DB.getSetting('lastSrv', '');
    let since = last ? new Date(new Date(last).getTime() - 120000).toISOString() : '1970-01-01T00:00:00Z';
    let maxSrv = last;
    for (;;) {
      const rows = await api(`items?select=kind,id,data,upd,del,srv&srv=gt.${encodeURIComponent(since)}&order=srv.asc&limit=500`);
      for (const row of rows || []) {
        if (!STORES.includes(row.kind)) continue;
        const local = await DB.get(row.kind, String(row.id));
        if (!local || Number(row.upd) > (local.upd || 0) || (Number(row.upd) === local.upd && !local.dirty)) {
          if (!local || Number(row.upd) !== local.upd || !!row.del !== !!local.del) changed = true;
          await DB.put(row.kind, fromRow(row));
        }
        if (!maxSrv || row.srv > maxSrv) maxSrv = row.srv;
      }
      if (!rows || rows.length < 500) break;
      since = rows[rows.length - 1].srv;
    }
    if (maxSrv && maxSrv !== last) await DB.setSetting('lastSrv', maxSrv);
    // 2) Gửi lên những bản ghi đã sửa trên máy này
    for (const s of STORES) {
      const dirty = ((await DB.getAll(s)) || []).filter((r) => r.dirty);
      for (let i = 0; i < dirty.length; i += 200) {
        const batch = dirty.slice(i, i + 200);
        await api('items?on_conflict=user_id,kind,id', {
          method: 'POST',
          headers: { Prefer: 'resolution=merge-duplicates,return=minimal' },
          body: JSON.stringify(batch.map((r) => ({ user_id: session.user_id, ...toRow(s, r) }))),
        });
        for (const r of batch) {
          const cur = await DB.get(s, keyOf(s, r));
          if (cur && cur.upd === r.upd) { cur.dirty = 0; await DB.put(s, cur); }
        }
      }
    }
    return changed;
  }

  async function run() {
    if (!configured() || !session) return;
    if (running) { again = true; return running; }
    running = (async () => {
      do {
        again = false;
        if (!navigator.onLine) { status('Đang mất mạng: số liệu lưu tạm trên máy, có mạng sẽ tự gửi'); break; }
        status('Đang đồng bộ…', true);
        try {
          const changed = await once();
          status('Đã đồng bộ lúc ' + new Date().toLocaleTimeString('vi-VN', { hour: '2-digit', minute: '2-digit' }), true);
          if (changed) await onChange();
        } catch (e) {
          if (e.status === 401) status('Phiên đăng nhập đã hết, hãy đăng nhập lại ở thẻ Sao Lưu');
          else if (e instanceof TypeError) status('Chưa kết nối được kho Supabase. Nếu đã lâu không dùng, kho có thể đang tạm ngưng: vào supabase.com bấm Restore');
          else if (/items_kind_check/.test(e.message)) status('Cần chạy lại đoạn cài đặt Supabase (supabase/cai-dat.sql) để đồng bộ thẻ Lý Thuyết XS. Sổ nạp rút và bảng kết quả vẫn đồng bộ bình thường.');
          else status('Chưa đồng bộ được: ' + e.message);
          break;
        }
      } while (again);
    })();
    try { await running; } finally { running = null; }
  }
  // Gọi sau mỗi lần sửa: đợi 2 giây rồi đồng bộ (gộp nhiều lần sửa liên tiếp)
  function soon() { clearTimeout(timer); timer = setTimeout(run, 2000); }

  return {
    init, login, logout, run, soon,
    get state() { return state; },
    get cfg() { return { ...cfg }; },
    get email() { return session && session.email; },
  };
})();
