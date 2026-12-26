/* =========================================================
   Hazama 狭間 (root = 没入版/逆統合) — Service Worker
   - root スコープ /hazama/ で動作（相対パスのみ）。
   - HTML は network-first（デプロイ伝播を速く）。
   - 同一オリジンのほかのファイルは exact-version cache-first。E90 から部屋の文（depths-shell.json）も同じ＝
     別の版のページに、この版の部屋を渡さない。
   - cache prefix=hazama-pwa- ＝旧 forward 版 cache(hazama-pwa-v2.45 等)を activate で掃除し更新。
   - E56: network の HTML は cache に書かない（offline の HTML は install 時の precache のみ＝同版の css/js と対）。
     install が待つのは core だけ（atomic）。視覚 asset・locales は activate 後に best-effort。
   - E57: 取り残した optional precache は SW 再起動後の最初の fetch で一回だけ再走（waitUntil で延命）。
========================================================= */

const VERSION = "hazama-pwa-e90";
const RELEASE = VERSION.replace("hazama-pwa-", "");
const CACHE_PREFIX = "hazama-pwa-";
const STATIC_CACHE = `${VERSION}-static`;

// runtime shellは原子的に更新する。coreが一つでも欠けたらinstallを失敗させ、
// 現在activeなHazama worker/cacheを温存する。視覚assetだけはbest-effort。
// E56: precache は HTTP cache（Pages の max-age=600）を経由せず再検証する＝デプロイ直後の更新でも
//   版の付かない ./ index.html manifest が旧中身のまま新版 cache に入らない（304 なら転送はほぼ増えない）。
const freshRequest = (url) => new Request(url, { cache: "no-cache" });

const CORE_PRECACHE_URLS = [
  "./",
  "index.html",
  `slice.css?v=${RELEASE}`,
  `slice.js?v=${RELEASE}`,
  `depths-shell.json?v=${RELEASE}`,
  "manifest.webmanifest"
];

const OPTIONAL_PRECACHE_URLS = [
  // すぐ閉じた人も、次に圏外で開けば同じ表紙と言葉で始まるように、この三つから保存する。
  "assets/hazama-title-e90.webp",
  "assets/hazama-title-wide-e90.webp",
  `locales/en.json?v=${RELEASE}`,
  // The passage can still be read if a picture is missing offline.
  ...["listen", "pool", "through", "span", "answer", "afterglow",
      174, 285, 396, 417, 528, 639, 741, 852, 963, "528-water_edge", "528-island_bridge-e90",
      "528-far_shore"].map(id => "assets/gardens/" + id + ".webp"),
  "icons/icon-96.png",
  "icons/icon-192.png",
  "icons/icon-512.png",
  "icons/icon-512-maskable.png",
  "icons/apple-touch-icon.png",
  "assets/hazama-body-water-e57.webp",
  "assets/hazama-body-ember-e57.webp",
  "assets/hazama-rain-door-e66.webp",
  "assets/hazama-rain-cup-e68.webp",
  "assets/hazama-park-gate-e62.webp",
  "assets/hazama-park-seat-e62.webp",
  "assets/hazama-descent-drift-e90.webp"
];

// E90: 保存した core がこの版のものか、読み返して確かめる。配信の途中で前の版がひとつ混じると、この版が続くあいだ直らないため。
//   違うものは捨てて導入をやめる＝いまの版がそのまま続き、次の訪問で取り直す。
//   部屋の文には版の印を置けない（schema を変えない）ので、中身から出した数で見る。部屋を直したら、build-consistency が新しい数を言う。
const ROOMS_SIGN = 1844491539;
const signOf = (text) => {
  let sign = 0;
  for (const letter of text.replace(/\r/g, "")) sign = (Math.imul(sign, 31) + letter.codePointAt(0)) | 0;
  return sign;
};
async function checkRelease(cache) {
  const strangers = [];
  for (const url of CORE_PRECACHE_URLS) {
    if (url === "manifest.webmanifest") continue;
    const text = await (await cache.match(url)).text();
    // 版の名前だけを探すと、色の番号（#e9ce93 など）に偶然あたる。
    const mark = (url.startsWith("slice.css") ? "release " : "?v=") + RELEASE;
    if (url.startsWith("depths-shell") ? signOf(text) !== ROOMS_SIGN : !text.includes(mark)) strangers.push(url);
  }
  if (!strangers.length) return;
  await Promise.all(strangers.map((url) => cache.delete(url)));
  throw new Error("not of this release: " + strangers.join(" "));
}

self.addEventListener("install", (event) => {
  // E56: install が待つのは core だけ（圧縮して約 290KB）。絵と英語（約 3MB）は activate 後に best-effort で埋める＝
  //   旧 SW からの takeover 待ち（inline boot の10秒）が遅い回線で偽の失敗にならない。
  event.waitUntil(
    caches.open(STATIC_CACHE)
      // E90: この版がもう揃っているなら取り直さない。前の版の頁がもう一度配られた時に、揃っているものを上書きして壊さないため。
      .then((cache) => checkRelease(cache).catch(() => cache.addAll(CORE_PRECACHE_URLS.map(freshRequest)).then(() => checkRelease(cache))))
      .then(() => self.skipWaiting())
  );
});

// Leave room for the title, text and sounds to start while the pictures load.
async function precacheOptional() {
  const cache = await caches.open(STATIC_CACHE);
  async function fill(urls) {
    let next = 0;
    async function take() {
      while (next < urls.length) {
        const url = urls[next++];
        try {
          if (!await cache.match(url)) await cache.add(freshRequest(url));
        } catch (err) {
          console.warn("[Hazama slice SW] precache miss:", url, err);
        }
      }
    }
    await Promise.all(Array.from({ length: Math.min(4, urls.length) }, take));
  }
  await fill(OPTIONAL_PRECACHE_URLS);
  // Check what actually landed. Give a partial download one more pass,
  // with no repeated batch after a total network failure.
  if (self.navigator?.onLine === false) return;
  const saved = new Set((await cache.keys()).map(request => request.url));
  const missing = OPTIONAL_PRECACHE_URLS.filter(url => !saved.has(new URL(url, self.location.href).href));
  if (missing.length && missing.length < OPTIONAL_PRECACHE_URLS.length) await fill(missing);
}

// E57: SW が idle 終了して取り残しても、次に起きた fetch で一回だけ再走し waitUntil で延命する（既存 hit は飛ばすので軽い）。
let optionalRun = null;
let optionalHeld = false;
function ensureOptional() {
  if (!optionalRun) optionalRun = precacheOptional().catch(err => {
    console.warn("[Hazama slice SW] optional cache unavailable:", err);
  });
  return optionalRun;
}

self.addEventListener("activate", (event) => {
  event.waitUntil(
    caches.keys()
      .then((keys) =>
        Promise.all(
          keys
            .filter((key) => key.startsWith(CACHE_PREFIX) && key !== STATIC_CACHE)
            .map((key) => caches.delete(key))
        )
      )
      .then(() => self.clients.claim())
      .then(() => { ensureOptional(); })   // E56/E57: 待たない＝activating 中に fetch を止めない。取り残しは次の fetch で再走
  );
});

function isHtmlRequest(request) {
  return request.mode === "navigate" ||
    (request.method === "GET" && request.headers.get("accept")?.includes("text/html"));
}

function putIfOk(cacheName, request, response) {
  if (!response || !response.ok) return response;
  const copy = response.clone();
  caches.open(cacheName)
    .then((cache) => cache.put(request, copy))
    .catch((err) => console.warn("[Hazama slice SW] cache put failed:", request.url, err));
  return response;
}

// E90: 返事の来ない通信は4秒で見切り、保存分を返す。配信側の不調（404・5xx）でも同じ。保存分が無ければ、通信の結果のまま。
const STALL_MS = 4000;
function freshOrSaved(network, saved) {
  const sound = network.then((response) => response.status < 400 ? response : saved());
  const stalled = new Promise((resolve) => setTimeout(resolve, STALL_MS)).then(saved);
  return Promise.race([sound.catch(saved), stalled]).then((response) => response || network);
}

self.addEventListener("fetch", (event) => {
  const request = event.request;
  if (request.method !== "GET") return;
  if (request.headers.get("range")) return;
  // Keep the activation's background work alive on the first GET. The
  // response below never waits for optional artwork, including on restart.
  if (!optionalHeld) {
    event.waitUntil(ensureOptional());
    optionalHeld = true;
  }

  const url = new URL(request.url);

  if (isHtmlRequest(request)) {
    // E56: network の HTML を cache に書かない＝旧 SW が新版 HTML を旧版 cache へ入れ、更新途中の offline で
    //   「新 HTML＋旧 css/js」になる経路を塞ぐ（offline の HTML は install 時の precache だけ＝同版の資産と対）。
    //   fallback は scope 直下（./ と index.html）だけ＝docs/tools の深い path に入口を返さない。
    event.respondWith(
      // E90: ブラウザの控え（max-age=600）に任せると、圏外でも「新しい頁」が返り、保存分へ下がれない。毎回たしかめる。
      freshOrSaved(fetch(request, { cache: "no-cache" }), () => {
        const dir = new URL("./", self.location.href).pathname;
        const entry = url.pathname === dir || url.pathname === dir + "index.html";
        // E57: 入口以外（lp.html・docs 等）には入口を返さない。保存分があればそれ、無ければ通信の結果のまま。
        if (!entry) return caches.match(request);
        return caches.match(request)
          .then((cached) => cached || caches.match("index.html"))
          .then((cached) => cached || caches.match("./"));
      })
    );
    return;
  }

  if (url.origin === self.location.origin) {
    event.respondWith(
      caches.match(request).then((cached) => {
        if (cached) return cached;
        // E90: 別の版の名前が付いたものは渡すだけで、保存しない（配信の途中では、名前と中身の版が違うことがある）。
        return fetch(request).then((response) => url.search && url.search !== `?v=${RELEASE}` ? response : putIfOk(STATIC_CACHE, request, response));
      })
    );
  }
});
