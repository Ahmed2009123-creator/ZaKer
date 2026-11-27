/* sw.js — مجرد تفعيل للتثبيت كبرنامج. مفيش تخزين offline لأن المنصه محتاجة النت أصلاً. */
self.addEventListener('install', () => self.skipWaiting());
self.addEventListener('activate', e => e.waitUntil(self.clients.claim()));
self.addEventListener('fetch', () => {});
