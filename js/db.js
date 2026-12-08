// Lưu trữ dữ liệu ngay trong trình duyệt trên máy người dùng (IndexedDB).
// Dữ liệu KHÔNG gửi lên mạng.
//   - "tx"      : giao dịch tiền vào (nạp) / tiền ra (rút)
//   - "images"  : thông tin ảnh bảng số (ngày, ghi chú, chữ đọc được, ảnh thu nhỏ)
//   - "files"   : ảnh gốc (để riêng cho danh sách ảnh mở nhanh)
//   - "xs"      : bảng kết quả xổ số theo ngày (đọc từ ảnh hoặc tự nhập)
//   - "lt"      : Lý Thuyết XS (liên kết Google Drive, ghi chú nhanh, bản sao file)
//   - "settings": cài đặt chung
const DB = (() => {
  const NAME = 'so-lai-lo';
  const VERSION = 3;
  let dbPromise = null;

  function open() {
    if (!dbPromise) {
      dbPromise = new Promise((resolve, reject) => {
        const req = indexedDB.open(NAME, VERSION);
        req.onupgradeneeded = () => {
          const db = req.result;
          if (!db.objectStoreNames.contains('tx')) db.createObjectStore('tx', { keyPath: 'id' });
          if (!db.objectStoreNames.contains('images')) db.createObjectStore('images', { keyPath: 'id' });
          if (!db.objectStoreNames.contains('files')) db.createObjectStore('files', { keyPath: 'id' });
          if (!db.objectStoreNames.contains('xs')) db.createObjectStore('xs', { keyPath: 'date' });
          if (!db.objectStoreNames.contains('lt')) db.createObjectStore('lt', { keyPath: 'id' });
          if (!db.objectStoreNames.contains('settings')) db.createObjectStore('settings', { keyPath: 'key' });
        };
        req.onsuccess = () => resolve(req.result);
        req.onerror = () => reject(req.error);
      });
    }
    return dbPromise;
  }

  async function run(store, mode, action) {
    const db = await open();
    return new Promise((resolve, reject) => {
      const tx = db.transaction(store, mode);
      let result;
      const req = action(tx.objectStore(store));
      if (req) req.onsuccess = () => { result = req.result; };
      tx.oncomplete = () => resolve(result);
      tx.onerror = () => reject(tx.error);
      tx.onabort = () => reject(tx.error);
    });
  }

  return {
    getAll: (store) => run(store, 'readonly', (s) => s.getAll()),
    get: (store, id) => run(store, 'readonly', (s) => s.get(id)),
    put: (store, obj) => run(store, 'readwrite', (s) => s.put(obj)),
    remove: (store, id) => run(store, 'readwrite', (s) => s.delete(id)),
    async getSetting(key, def) { const r = await this.get('settings', key); return r ? r.value : def; },
    setSetting(key, value) { return this.put('settings', { key, value }); },
    // Lưu bản ghi cần đồng bộ (sổ nạp rút, bảng kết quả): đánh dấu "đã sửa" để gửi lên kho
    async putSynced(store, obj) {
      obj.upd = Math.max(Date.now(), (obj.upd || 0) + 1);
      obj.dirty = 1;
      obj.del = !!obj.del;
      await this.put(store, obj);
      if (typeof Sync !== 'undefined') Sync.soon();
      return obj;
    },
    // Xóa bản ghi cần đồng bộ: giữ lại dấu "đã xóa" để máy khác cũng xóa theo
    delSynced(store, obj) { return this.putSynced(store, { ...obj, del: true }); },
  };
})();

function newId() {
  return Date.now().toString(36) + Math.random().toString(36).slice(2, 8);
}
