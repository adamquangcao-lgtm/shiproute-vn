const MAP_CACHE = 'shiproute-osm-tiles-v1';

self.addEventListener('install', (e) => {
  self.skipWaiting();
});

self.addEventListener('activate', (e) => {
  e.waitUntil(self.clients.claim());
});

self.addEventListener('fetch', (e) => {
  const url = e.request.url;
  // Chỉ tự động cache ảnh bản đồ OpenStreetMap
  if (url.includes('tile.openstreetmap.fr') || url.includes('tile.openstreetmap.org')) {
    e.respondWith(
      caches.open(MAP_CACHE).then(async (cache) => {
        const cached = await cache.match(e.request);
        if (cached) return cached; // Có sẵn trên máy -> trả về ngay lập tức (0 giây)

        // Chưa có -> tải về và lưu vào máy cho những lần sau
        try {
          const res = await fetch(e.request);
          if (res && res.ok) {
            cache.put(e.request, res.clone());
          }
          return res;
        } catch (err) {
          return cached || Response.error();
        }
      })
    );
  }
});

// Cho phép app gửi lệnh xóa cache khi người dùng bấm nút "Cập nhật bản đồ"
self.addEventListener('message', (e) => {
  if (e.data === 'CLEAR_MAP_CACHE') {
    caches.delete(MAP_CACHE).then(() => {
      if (e.source) e.source.postMessage('MAP_CACHE_CLEARED');
    });
  }
});
