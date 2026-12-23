// 앱 파일을 노트북에 담아 두어 인터넷이 없어도 열리게 한다.
// 파일을 새로 만들면 아래 FILES 에도 넣어 주세요. (tests/run.js 가 빠진 파일이 없는지 확인해요)
// 학습 기록은 여기가 아니라 브라우저의 localStorage('math5-v1')에 따로 저장돼요.
const PREFIX = 'math5-';
const CACHE = `${PREFIX}v25`;
const FILES = [
  './',
  './index.html',
  './style.css',
  './app.js',
  './core/rand.js',
  './core/dec.js',
  './core/frac.js',
  './core/text.js',
  './core/grade.js',
  './core/engine.js',
  './core/store.js',
  './core/review.js',
  './core/guide.js',
  './core/drill.js',
  './core/homework.js',
  './templates/words.js',
  './templates/common.js',
  './templates/u1-range.js',
  './templates/u1-round.js',
  './templates/u2-frac.js',
  './templates/u3-geo.js',
  './templates/u3-cong.js',
  './templates/u3-sym.js',
  './templates/u5-box.js',
  './templates/u5-solid.js',
  './templates/u5-top.js',
  './templates/u5-think.js',
  './templates/u1-think.js',
  './templates/u2-think.js',
  './templates/u3-think.js',
  './templates/u4-think.js',
  './templates/u6-think.js',
  './templates/u1-top.js',
  './templates/u2-top.js',
  './templates/u3-top.js',
  './templates/u4-top.js',
  './templates/u6-top.js',
  './templates/u4-dec.js',
  './templates/u6-avg.js',
  './templates/b-extra.js',
  './templates/u1-more.js',
  './templates/u2-more.js',
  './templates/u3-more.js',
  './templates/u4-more.js',
  './templates/u5-more.js',
  './templates/u6-more.js',
  './templates/plus-common.js',
  './templates/u1-plus.js',
  './templates/u2-plus.js',
  './templates/u3-plus.js',
  './templates/u4-plus.js',
  './templates/u5-plus.js',
  './templates/u6-plus.js',
  './homework/sets.js',
  './draw/figure.js',
  './manifest.webmanifest',
  './icons/icon-192.png',
  './icons/icon-512.png',
  './icons/icon-maskable-512.png',
  './icons/apple-touch-icon.png',
];

// 매번 서버에 새것인지 물어본다 (바뀌지 않았으면 금방 끝난다). 그래야 고친 내용이 바로 보인다.
const fresh = (req) => fetch(req.url, { cache: 'no-cache', credentials: 'same-origin' });

self.addEventListener('install', (event) => {
  event.waitUntil(caches.open(CACHE).then((c) => c.addAll(FILES.map((u) => new Request(u, { cache: 'no-cache' })))).then(() => self.skipWaiting()));
});

// 같은 주소 아래 다른 앱들의 저장소는 건드리지 않고, 이 앱의 예전 저장소만 지운다
self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys()
      .then((keys) => Promise.all(keys.filter((k) => k.startsWith(PREFIX) && k !== CACHE).map((k) => caches.delete(k))))
      .then(() => self.clients.claim()),
  );
});

// 인터넷이 되면 새 파일을, 안 되면 담아 둔 파일을 쓴다.
self.addEventListener('fetch', (event) => {
  const req = event.request;
  if (req.method !== 'GET' || new URL(req.url).origin !== self.location.origin) return;
  event.respondWith(
    fresh(req)
      .then((res) => {
        if (res.ok) {
          const copy = res.clone();
          caches.open(CACHE).then((c) => c.put(req, copy));
        }
        return res;
      })
      .catch(() => caches.match(req, { ignoreSearch: true }).then((hit) => hit || (req.mode === 'navigate' ? caches.match('./index.html') : undefined))),
  );
});
