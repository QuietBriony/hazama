/* Hazama 狭間 — 本番ランタイム（没入版・単一ビルド・逆統合 slice エンジン）
 *
 * 北極星: 進行する対話が、進むほどプレイヤーを狭間へ沈め、戻りにくくする。
 * 形式が内容を映す = 「分岐を選ぶゲーム」ではなく「沈んでいく対話」。
 *
 * 本文は depths-shell.json（repo root・note原典から再ルート、確定レジスター・depthMeta v0・72 ノード）。
 * 旧 forward 実装（hazama-depths.json / Music ブリッジ / Gate Run）は逆統合で撤去済み＝このファイルが本体。
 * 沿革は docs/CHANGELOG.md、運用は AGENTS.md と docs/autonomy/ を参照。
 *
 * 三層で「どれだけ沈むか／戻りにくくなるか」を見せる:
 *   1) 本文     — 声が近づく / 戻り道が細る、を地の文で（JSONの lines）
 *   2) 選択肢   — descend=沈む / retreat=深いほど重く遅い・戻れても沈下は残る（深さは戻らない）
 *   3) シグナル — 戻り道（●）と認識（◆）・文字の出る速さ・絵と音の圧
 *
 * 深度∞: 着地させない／常にもう一段／戻り道は復活しない／核は描写しない。
 */

(() => {
  "use strict";

  // E90: 配信の途中では、前の版の頁へこの版が届くことがある。頁の部品が足りずに止まったら、黙っていないで再試行を出す。
  //   いまの頁は、始める前に版を確かめ、動かせない時の言葉も自分で出す（index.html）。
  const stuck = () => window.setTimeout(() => {
    if (document.getElementById("gate")?.getAttribute("aria-busy") !== "true") return;
    window.__hazamaArmRetry?.("うまく始められませんでした。少し待って再試行してください。 / Hazama could not start. Wait a moment, then try again.");
  }, 0);
  window.addEventListener("error", stuck);

  // 途中で OS の「動きを減らす」を切り替えても、次の動きから従う。
  const MOTION = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)");
  let REDUCED = !!(MOTION && MOTION.matches);
  if (MOTION && MOTION.addEventListener) MOTION.addEventListener("change", (e) => { REDUCED = e.matches; calmed(); });
  // 描きかけの絵は、動く前提のまま止めると暗い途中で固まる。いまの場面を描き直す。
  const calmed = () => { Preferences.walk?.arrive(); Plate.refresh(); };
  // E90: 裏に置かれているあいだに、端末が描画面を手放すことがある。失っていたら、戻ってからいまの場面を描き直す。
  let surfaceLost = false, repainting = 0;
  function repaintSoon(wait) {
    surfaceLost = true;
    clearTimeout(repainting);
    repainting = window.setTimeout(() => {
      if (document.hidden) return;
      surfaceLost = false;
      calmed();
      Passage?.repaint();
    }, wait);
  }
  window.addEventListener("contextlost", () => repaintSoon(1200), true);
  window.addEventListener("contextrestored", () => repaintSoon(60), true);
  document.addEventListener("visibilitychange", () => { if (surfaceLost && !document.hidden) repaintSoon(60); });
  // E56: reduced-motion でも「表示は即時・押せるのは一拍後」。直前の確定から約150msで次ノードの択が同じ位置に
  //   出るため、ダブルタップ/ダブルクリックの2打目が次の択を確定しない（E14 の暴発防止を reduced にも効かせる）。
  const REDUCED_UNLOCK_MS = 300;
  // E42: 読む/聴くためのページ内設定。spiral記憶とは分離し、storageへは書かない。
  const Preferences = { fullText: false, textScale: 1, sound: true, readingComfort: false, canWalk: false, walk: null };
  // E43: 翻訳は表示だけの射影。原文/ノード/seed/進行/保存を変更しない。
  const Locale = (() => {
    let language = "ja", pack = null;
    const originals = new WeakMap();
    function install(data) {
      if (!data || data.version !== 1 ||
          !data.strings || Array.isArray(data.strings) || typeof data.strings !== "object" ||
          !["沈む", "全文を表示", "設定"].every((key) => Object.hasOwn(data.strings, key)) ||
          !Object.values(data.strings).every((value) => typeof value === "string" && value.trim())) {
        throw new Error("English catalog unavailable");
      }
      pack = data;
    }
    const translated = (source) => !!pack && Object.hasOwn(pack.strings, source);
    function text(source, values = {}) {
      const result = language === "en" && translated(source) ? pack.strings[source] : source;
      const filled = String(result).replace(/\{(\w+)\}/g, (match, key) => Object.hasOwn(values, key) ? String(values[key]) : match);
      return language === "en" && /^\{/.test(result) ? filled[0].toUpperCase() + filled.slice(1) : filled;
    }
    function line(source) {
      if (language === "ja") return source.values ? { ...source, t: text(source.t,source.values) } : source;
      return { ...source, t: text(source.t,source.values), _source: source.t, _lang: translated(source.t) ? "en" : "ja" };
    }
    function rate(item, base) {
      // 英文の文字数増加だけで待ち時間を倍増させない。元の段落の呼吸を上限にする。
      return item._lang === "en" ? base * Math.min(1, [...item._source].length / Math.max(1, [...item.t].length)) : base;
    }
    function select(value) {
      if (value !== "ja" && (value !== "en" || !pack)) return false;
      language = value;
      document.documentElement.lang = language;
      document.querySelectorAll("[data-i18n]").forEach((el) => {
        if (!originals.has(el)) originals.set(el, el.textContent);
        el.textContent = language === "ja" ? originals.get(el) : text(el.getAttribute("data-i18n-text") || originals.get(el));
      });
      return true;
    }
    return { install, text, line, rate, select, translated,
      get english() { return language === "en"; }, get ready() { return !!pack; } };
  })();
  const tr = (source, values) => Locale.text(source, values);
  const RETURN_PATHS_START = 5;
  const SINK_SCALE = 22; // sink値→0..1正規化（縁でほぼ1）
  // 抗う/戻るの作法（尺度＝観測者数＝物語深度）:
  //   observer < RESIST_STRAIN : 浅い。戻り道を一本使って、ひとつ手前へ戻れる。
  //   RESIST_STRAIN..<DEEP_LOCK: 中盤。立ち止まれるが、世界のほうが寄ってくる（戻り道は使わない）。
  //   observer >= DEEP_LOCK     : 深部。本当に戻れない（戻り道が残っていても効かない）。
  const RESIST_STRAIN = 3; // 観測者3（深度E〜）から「立ち止まっても引き込まれる」
  const DEEP_LOCK = 9;     // 観測者9（深度Q・外側の外側〜）から「戻れない」

  // 認識の育ち方。E90 で、戻り道との引き換えに一本化した:
  //   戻り道を一本使う門(close)と、零章で灯を隠す手は、必ず認識を一つ灯す。使わない門では灯らない。戻り道が尽きたら、もう灯らない。
  //   Ωの先へ下りる deep だけは、戻り道を使わずに一つ灯す。
  //   表層読み(surface)は −surfaceErosion（floor 0）。鏡の門の正答 +echoGain / 誤答 −echoSlip は echoResolve で適用。
  //   どれも一つずつ。初めの夜は、六つ灯すか三本残すかのどちらかになる。
  //   六つ灯れば、それを手放して核の外周へ行ける。三本残して帰れば、玄関のようすが変わる。どちらを取るかが一晩の選び方になる。
  //   次の夜へ持っていけるのは三つまで。満ちたまま始まると、戻り道を使う門の意味がなくなる。
  const ATTUNE = { omegaThreshold: 6, structuralGain: 1, surfaceErosion: 1, echoGain: 1, echoSlip: 1, carry: 3 };
  const WAYS_HOME = 3;
  const isAttuned = () => (state.attunement || 0) >= ATTUNE.omegaThreshold;
  function recognitionAfter(c) {
    const before=state.attunement || 0;
    if (JUNCTIONS.has(state.id)) return before;   // 五つの水門では、どの道も何も使わず、何も灯らない。道の中身で選べるように
    let g = 0;
    if (c.kind === "descend" && (c.close ? state.returnPaths > 0 : c.deep === true)) g = ATTUNE.structuralGain;
    else if (state.id === "zero" && c.kind === "retreat" && state.returnPaths > 0) g = ATTUNE.structuralGain;   // 掌に隠した明かり。戻り道一本ぶん
    else if (c.kind === "surface") g = -ATTUNE.surfaceErosion;                 // 表層で読むと剥がれる
    return Math.max(0, Math.min(99, before + g));
  }
  // 六つを越えた灯り。払う前に言う。
  function spareNote() {
    const spare = (state.attunement || 0) - ATTUNE.omegaThreshold;
    return spare < 0 ? "" : tr(spare < ATTUNE.carry ? "（六つを越えた分）" : "（もう持ちきれない）");
  }
  function gainRecognition(c) {
    state.attunement = recognitionAfter(c);
  }

  // legacy = 周回をまたいで持ち越す履歴（restart 以外ではリセットしない）。次周の分岐 seed に効く。
  //   cycles=周回数, surfaceBounces=表層で弾かれた回数, detoursSeen=通った別の筋のid, maxRank=到達深度。
  // rejoin = 寄り道(detour)から本筋へ前進合流する先（divert 時に積む）。
  const freshLegacy = () => ({ cycles: 0, surfaceBounces: 0, detoursSeen: [], maxRank: 0 });
  const state = { id: null, sink: 0, dread: 0, returnPaths: RETURN_PATHS_START, maxSink: 0, observer: 1, steps: 0, belowLoop: 0, resisted: 0, refused: 0, resistBeat: null, rank: 0, cycle: 0, keepsake: null, recollection: null, waiting: null, lantern: null, laced: false, visits: {}, rejoin: null, attunement: 0, echoDone: {}, activeTrunk: null, tonight: null, promise: false, wagered: false, path: [], met: [], tried: [], legacy: freshLegacy() };
  let DATA = null;
  let revealToken = 0;
  let landFocus = true;   // E57: 直前の入力がキーボード/AT なら択の解放時に focus を着地させる（mouse/touch/pen の後は着地しない＝見えない focus への Space/Enter 一発で先頭の択が確定する誤爆を防ぐ）
  let sceneSkipHandler = null;   // E27: 既読再訪の reveal 早送り（scene タップ）。renderNode ごとに張り替える
  const clamp01 = (x) => Math.max(0, Math.min(1, x));
  const REST = 64;   // 手を離してから、庭と地下の水が静まるまでの秒数
  // A4: phase 跨ぎの句読点。深くなる方向の遷移で、破断音を一度だけ鳴らす。
  // lastPhase は state に入れない（transient な演出トリガ＝保存も持ち越しもしない）。
  // restart/descendAgain/forget で "surface" に戻す＝再降下のたびに最初の跨ぎが効く。
  const PHASE_ORDER = ["surface", "drift", "deep", "bottom"];
  let lastPhase = "surface";

  // ---------- 記憶（spiral 層）の永続化 — E1 ----------
  // 「戻ってきたのではない。一段、上書きされて、また下へ置かれただけだ」を実装で言う:
  // 周回・認識・痕跡（visits/detoursSeen/弾かれ履歴/below周回）は画面を閉じても消えない。
  // 保存は集計済みの spiral 層のみ。transient（sink/dread/returnPaths/observer）は保存しない
  // ＝閉じて戻るのは「浮上して、もう一度沈む」: 入口は新しく、世界だけが覚えている。
  // 周回の加算は、前セッションで実際に降下していた（rank>0）場合に限り、次の「沈む」の
  // 実タップで行う（タイトルのリロード連打では増えない）。「すべて忘れる」だけがこの層を消す。
  const Spiral = (() => {
    const KEY = "hazama_spiral_v1";
    let pendingCycle = false;
    // E90: seen＝最後に読み書きした中身。食い違えば別のタブが進めたか忘れたので、もう上書きしない。
    let seen, blocked = "";
    const changed = () => { try { return seen !== undefined && localStorage.getItem(KEY) !== seen; } catch (e) { return false; } };
    function save() {
      if (blocked !== "tab" && changed()) blocked = "tab";
      if (blocked === "tab") return;
      try {
        const next = JSON.stringify({
          v: 1, cycle: state.cycle, attunement: state.attunement, visits: state.visits,
          belowLoop: state.belowLoop, legacy: state.legacy, sank: state.rank > 0
        });
        localStorage.setItem(KEY, next);
        seen = next; blocked = "";
      } catch (e) { blocked = "device"; }
    }
    function load() {
      try {
        seen = localStorage.getItem(KEY);
        const d = JSON.parse(seen || "null");
        if (!d || d.v !== 1) return false;   // 旧 forward キー(hazama_state_v2 等)は別キー＝読まない・消さない
        state.cycle = Math.min(9999, Math.max(0, d.cycle | 0));
        state.attunement = Math.min(99, Math.max(0, +d.attunement || 0));
        // visits は値も浄化する: 数値以外/負値/Infinity を弾く（"3"+1 が "31" になる型穴を塞ぐ）。
        const cleanVisits = {};
        if (d.visits && typeof d.visits === "object" && !Array.isArray(d.visits)) {
          for (const k of Object.keys(d.visits)) {
            const n = Math.floor(+d.visits[k]);
            if (Number.isFinite(n) && n > 0) cleanVisits[k] = Math.min(n, 999);
          }
        }
        state.visits = cleanVisits;
        // E90: 声を返した夜と灯を隠した夜は、訪ねた数から分かる。二度は試したことを、次の夜に勧めない。
        //   会ったかどうか（met）は、ここからは分からない。灯を隠しても、振り向かずに帰った夜がある。
        const hidden = cleanVisits.zero_hold || 0;
        state.tried = [cleanVisits.zero - hidden > 1 && "child", hidden > 1 && "hand"].filter(Boolean);
        state.belowLoop = Math.min(9999, Math.max(0, d.belowLoop | 0));
        const lg = d.legacy || {};
        state.legacy = {
          cycles: Math.max(0, lg.cycles | 0),
          surfaceBounces: Math.max(0, lg.surfaceBounces | 0),
          detoursSeen: Array.isArray(lg.detoursSeen) ? lg.detoursSeen.filter((x) => typeof x === "string") : [],
          maxRank: Math.max(0, lg.maxRank | 0)
        };
        pendingCycle = !!d.sank;
        // 「戻ってきた」は実際に降下した痕跡で判定する。visits だけ（入口を見ただけ／
        // 「すべて忘れる」直後の zero 再訪）では表紙は応えない＝忘れた者は初めてとして迎える。
        return state.cycle > 0 || state.attunement > 0 || state.legacy.maxRank > 0
          || state.legacy.surfaceBounces > 0 || state.legacy.detoursSeen.length > 0;
      } catch (e) { return false; }
    }
    function consumeCycleBump() {
      if (changed()) {   // E90: 表紙や庭にいるあいだに別のタブが書いた分から始める
        pendingCycle = false;
        state.cycle = state.attunement = state.belowLoop = 0;
        state.visits = {}; state.legacy = freshLegacy(); state.recollection = null; state.met = []; state.tried = [];
        load();
      }
      if (!pendingCycle) return;
      pendingCycle = false;
      state.cycle += 1;
      state.legacy.cycles = state.cycle;
    }
    function wipe() { pendingCycle = false; blocked = ""; seen = null; try { localStorage.removeItem(KEY); } catch (e) {} }
    // E90: 表紙のままなら開き直す（見えていない間は待つ）。降下中なら、この先は書かない。
    function follow() {
      if (!changed()) return;
      if (entered) blocked = "tab";
      else if (!document.hidden && !document.querySelector("dialog[open]")) window.location.reload();
    }
    window.addEventListener("storage", follow);
    document.addEventListener("visibilitychange", follow);
    return { save, load, wipe, consumeCycleBump, get blocked() { return blocked; } };
  })();

  // 降下インデックス＝物語深度（0..28）。用途: 内製 Audio の depth（rank/28）・
  // 持ち越しの maxRank・観測者数の下限。retreat/drift はランクを持たず＝直前の深さを保つ（沈下は残す）。
  // below(∞)は最深=28。旧 Music ブリッジ／forward 梯子（HUB_NIGHT 等）は撤去済み。
  const RANK = {
    zero: 0, zero_hold: 0, A: 1, B: 2, C: 3, D: 4, E: 5, E_noreturn: 5, F: 6,
    G: 7, G_hold: 7, H: 8, I: 9, J: 10, K: 11, L: 12,
    M: 13, N: 14, O: 15, O_hold: 15, P: 16, Q: 17,
    R: 18, S: 19, S_hold: 19, T: 20, U: 21,
    V: 22, W: 23, X: 24, X_hold: 24, Y: 25, Z: 26,
    Omega: 27, below: 28, reborn: 27,
    // E16: soma 幹（複線化）の深度梯子＝既存文字キーと同位の rank（音/沈下の深まりを deep 幹と揃える）。
    B_soma: 2, D_soma: 4, F_soma: 6, J_soma: 10, N_soma: 14, S_soma: 19, V_soma: 22, Y_soma: 25,
    // E17: reso 幹（周回で開く第3の幹）の深度梯子。
    B_reso: 2, E_reso: 5, H_reso: 8, M_reso: 13, S_reso: 19, Y_reso: 25,
    // E18: casc 幹（二夜目から開く第4の幹）の深度梯子。
    B_casc: 2, E_casc: 5, H_casc: 8, M_casc: 13, S_casc: 19, Y_casc: 25,
    // E20: other 幹（三夜目から開く第5の幹＝並行自己）の深度梯子。
    B_other: 2, E_other: 5, H_other: 8, M_other: 13, S_other: 19, Y_other: 25
  };

  const $ = (id) => document.getElementById(id);
  const sceneEl = $("scene");
  // E6(監査): aria-live(polite) の #scene は reveal 中に行ごと append すると SR が過多読み上げになる。
  // reveal 開始で aria-busy=true、確定(choices 表示)で false＝SR は1ノードを一括で読む。
  let a11yStateTimer = 0;
  const setBusy = (b) => {
    clearReadingControl();   // E41: 前画面の全文表示操作を、本文開始/読了どちらでも畳む。
    if (sceneEl) sceneEl.setAttribute("aria-busy", b ? "true" : "false");
    syncReadingControl();
    // E34: 次の本文が始まったら、直前choicesから遅延中の進行要約を破棄する。
    if (!b) Preferences.walk?.arrive();
    if (b && a11yStateTimer) {
      window.clearTimeout(a11yStateTimer);
      a11yStateTimer = 0;
    }
  };
  const choicesEl = $("choices");
  // E90: 挿絵のある頁では、本文の続きに択が来る（#page がひとつの窓）。横持ちと結末では、本文だけの窓（#scene）。
  const pageEl = $("page");
  const readingBox = () => (pageEl?.clientHeight ? pageEl : sceneEl);
  const gateEl = $("gate");

  // E41: 演出は既定のまま。初見でも、明示ボタンなら自分のペースで読める。
  // 本文の全表示と「物語の選択」は別操作。読み方の設定/途中位置を永続化しない。
  let readingFinish = null;
  function clearReadingControl() {
    readingFinish = null;
    if (sceneSkipHandler) {
      sceneEl.removeEventListener("click", sceneSkipHandler);
      sceneSkipHandler = null;
    }
  }
  function armReadingControl(finish) {
    readingFinish = finish;
    syncReadingControl();
  }
  // 横長の画面では、択の列が本文とは別に送られる。
  const choicesOwn = () => choicesEl.scrollHeight - choicesEl.clientHeight > 16 && /auto|scroll/.test(getComputedStyle(choicesEl).overflowY);
  const choicesLeft = () => choicesOwn() && choicesEl.scrollTop < choicesEl.scrollHeight - choicesEl.clientHeight - 16;
  function readingAction() {
    const box = readingBox(), end = box.scrollHeight - box.clientHeight, slack = 16;   // 余白だけが切れているときは、続きがあると言わない
    const under = box.clientHeight > 0 && end > slack && box.scrollTop < end - slack;
    if (readingFinish) return under ? "続きを読む" : "全文を表示";   // E90: 出てくる途中でも、字が下の列の裏へ回ったら、そこまで送る
    if (sceneEl.getAttribute("aria-busy") !== "false" || !box.clientHeight) return "";
    if (under) {
      const floor = box.getBoundingClientRect().bottom;
      if (box !== pageEl || sceneEl.getBoundingClientRect().bottom >= floor + slack) return "続きを読む";
      // E90: 本文は終わりまで見えていて、隠れているのが択だけなら、そう言う。二つめ、三つめの択に気づける。
      //   択もぜんぶ見えているなら、残りは余白か、下の小さな案内だけ。押しても何も出ないボタンにしない。
      //   浮かび上がる途中の択は 8px 下にいる。欠けているのが縁だけなら、見えている。
      if (Array.from(choicesEl.children).some((el) => el.getBoundingClientRect().bottom > floor + 12)) return "選択肢を見る";
      if (end - box.scrollTop > 64) return "続きを読む";
    }
    if (choicesLeft()) return "選択肢を見る";
    return box.scrollTop > slack || end > slack && !under || choicesOwn() ? "読み返す" : "";
  }
  function syncReadingControl() {
    const button = $("reveal-now");
    const action = readingAction();
    const label = tr(action || "全文を表示");
    const revealLabel = tr("全文を表示");
    if (button.dataset.revealLabel !== revealLabel) button.dataset.revealLabel = revealLabel;
    if (button.textContent !== label) button.textContent = label;
    if (button.disabled !== !action) button.disabled = !action;
  }
  function readScene() {
    const action = readingAction();
    if (action === "全文を表示") return readingFinish();
    if (!action) return syncReadingControl();
    Follow.release();
    const own = action === "選択肢を見る" && choicesLeft(), box = own ? choicesEl : readingBox();
    if (action === "読み返す") {
      box.scrollTop = 0;
      if (choicesOwn()) choicesEl.scrollTop = 0;
    } else {
      const view = box.getBoundingClientRect();
      const lines = Array.from(box.querySelectorAll(own ? ".hz-choice" : ".hz-line"));
      // 下端で切れた短い段落は丸ごと次の画面へ。長い段落は一行重ねて送る。
      const split = lines.map(line => line.getBoundingClientRect()).find(rect =>
        rect.top > view.top + 1 && rect.top < view.bottom && rect.bottom > view.bottom + 1 && rect.height <= view.height);
      const lineHeight = lines.length ? parseFloat(getComputedStyle(lines[0]).lineHeight) : 0;
      const overlap = Math.min(view.height / 2, lineHeight || view.height * 0.2);
      const step = split ? Math.ceil(split.top - view.top) : Math.max(1, Math.floor(view.height - overlap));
      // E90: 残りが一画面に収まるなら、文の終わりで止める。結末の最後の一行が、印やボタンと同じ画面に出ない。
      const rest = own ? 0 : [sceneEl.querySelector(".hz-gates")?.previousElementSibling, sceneEl]
        .map((el) => el ? Math.ceil(el.getBoundingClientRect().bottom - view.bottom) + 14 : 0).find((left) => left > 15) || 0;
      box.scrollTop += rest && rest < step ? rest : step;
    }
    syncReadingControl();
  }
  // E90: 大きく出すのは場所の名（歩く画面と同じ）。元の題は、その上の小さな一行に残す。
  function showReadingPlace(title, spot = null) {
    const place = $("reading-place");
    if (!place) return;
    const whole = tr(title), english = Locale.english && Locale.translated(title);
    const [chapter, theme] = whole.split(/\s*—\s+/), name = spot ? tr(spot) : theme;
    place.title = whole; place.lang = english ? "en" : "ja"; place.textContent = whole;
    if (!name) return;
    place.toggleAttribute("data-long", name.length > (Locale.english ? 24 : 11));
    const small = document.createElement("small"), large = document.createElement("span");
    small.textContent = spot && theme && theme.toLowerCase() !== name.toLowerCase() ? chapter + "　" + theme : chapter; large.textContent = name;
    large.lang = Locale.english && Locale.translated(spot || title) ? "en" : "ja";
    place.replaceChildren(small, " ", large);
  }
  function showEnding(attuned) { showReadingPlace(attuned ? "ひとつの結末 — 核の外周" : "ひとつの結末 — 浮上"); }
  $("reveal-now").addEventListener("click", readScene);
  // E90: 本文が出ている途中の Space は、下のボタンと同じ（残りを出すか、隠れた続きへ送る）。下のボタンに焦点が残っていても、読むためのキーは本文に効く。
  document.addEventListener("keydown", (event) => {
    if (event.defaultPrevented || event.altKey || event.ctrlKey || event.metaKey || !state.id || Preferences.walk || document.querySelector("dialog[open]")) return;
    const at = document.activeElement, box = readingBox(), idle = !at || at === document.body;
    if (/^[1-9]$/.test(event.key) && !/^(INPUT|SELECT|TEXTAREA)$/.test(at?.tagName)) {   // 数字は、歩く画面と同じで門の前まで。Enter で通る
      const gate = choicesEl.querySelectorAll(".hz-choice")[event.key - 1];
      if (gate && !gate.disabled) { event.preventDefault(); gate.focus(); }
      return;
    }
    if (event.key === " " && readingFinish && (idle || at === sceneEl)) { event.preventDefault(); return readScene(); }
    if (!idle && (box.contains(at) || /^(INPUT|SELECT|TEXTAREA)$/.test(at.tagName))) return;
    const page = box.clientHeight * 0.9;
    const by = { PageDown: page, PageUp: -page, ArrowDown: 64, ArrowUp: -64, Home: -1e6, End: 1e6, " ": !idle ? 0 : event.shiftKey ? -page : page }[event.key];
    if (!by) return;
    event.preventDefault(); Follow.release();
    box.scrollBy({ top: by, behavior: REDUCED ? "auto" : "smooth" });
  });
  sceneEl.addEventListener("scroll", syncReadingControl, { passive: true });
  choicesEl.addEventListener("scroll", syncReadingControl, { passive: true });
  choicesEl.addEventListener("transitionend", syncReadingControl);   // 択が浮かび終わった位置で、もう一度
  pageEl?.addEventListener("scroll", syncReadingControl, { passive: true });
  sceneEl.addEventListener("toggle", syncReadingControl, true); // 結末の記録を開いた時も再計測。
  if (typeof ResizeObserver === "function") {
    const watch = new ResizeObserver(syncReadingControl);
    watch.observe(sceneEl); if (pageEl) watch.observe(pageEl);
  }
  else window.addEventListener("resize", syncReadingControl);

  const WHO_CLASS = { n: "", voice: "voice", self: "self", body: "body", cold: "cold", danger: "danger", scrawl: "scrawl" };

  // ---------- 本文オートフォロー（読めるスクロール） ----------
  // 北極星: 本文は reveal 中も含め常に自由にスクロールできる。最新行は選択肢に被らず読める。
  // 方式（chat/terminal式の「最下部に吸着」）:
  //   - reveal は行を1つずつ DOM へ追加する（高さが伸びる＝最下部＝最新行）。
  //   - ユーザーが最下部に居る間だけ、最新行を選択肢直上へ貼り付ける（追従）。
  //   - ユーザーが上へスクロール(wheel/touch)した瞬間に追従を止める＝スクロールを奪わない。
  //   - 自力で最下部へ戻れば追従を再開する。
  //   - 追従の解除は実手勢イベント(wheel/touchmove)のみが行い、programmatic な scrollTop 設定
  //     （これは scroll は撃つが wheel/touch は撃たない）と取り違えない＝カクつき/奪い合いを断つ。
  //   - 吸着は行追加/選択肢表示の時だけの同期 scrollTop（低頻度・1文字ごとには撃たない）＝
  //     慣性スクロールと競合せず、rAF にも依存しない（非表示/スクロール中の rAF 間引きで止まらない）。
  const Follow = (() => {
    const NEAR = 64; // px: これ以内なら「最下部に居る」とみなす（慣性の揺れに対する許容）
    let following = true, lastScrollTop = 0;
    const atBottom = () => sceneEl.scrollHeight - sceneEl.scrollTop - sceneEl.clientHeight <= NEAR;
    // 吸着は行追加/選択肢表示の時だけ（1文字ごとではない）＝低頻度。よって同期 scrollTop で十分で、
    // rAF に依存しない（rAF はタブ非表示やスクロール中に間引かれ、追従が止まる事故の元）。
    // E90: 挿絵のある頁では、読んでいる行を勝手に動かさない。続きは、読む人の指か「続きを読む」で。
    const onPage = () => document.body.classList.contains("on-page");
    function stick() { if (following && !onPage()) { sceneEl.scrollTop = sceneEl.scrollHeight; lastScrollTop = sceneEl.scrollTop; } }
    function showReply() { if (onPage()) sceneEl.lastElementChild?.scrollIntoView?.({ block: "nearest" }); else { following = true; stick(); } }
    // 新ノード開始：追従ON＋最上部から（reveal は下から積み上がる）。
    function reset() { following = true; sceneEl.scrollTop = 0; if (pageEl) pageEl.scrollTop = 0; lastScrollTop = 0; }
    const release = () => { following = false; };            // 実手勢＝追従を即解除
    sceneEl.addEventListener("wheel", release, { passive: true });
    sceneEl.addEventListener("touchmove", release, { passive: true });
    sceneEl.addEventListener("keydown", (event) => {
      if (event.target === sceneEl && ["ArrowUp", "ArrowDown", "PageUp", "PageDown", "Home", "End", " "].includes(event.key)) release();
    }); // E44: keyboard scrolling is a reading gesture too; preserve the browser's default scroll.
    // E44: 上へ読んでいる途中はnear-bottomでも再吸着しない。Home/wheelの滑らかな移動の
    // 最初の数pxで追従が再開し、次の段落へ引き戻す競合を防ぐ。下へ戻った時だけ再開する。
    sceneEl.addEventListener("scroll", () => {
      const top = sceneEl.scrollTop;
      if (top < lastScrollTop) following = false;
      else if (atBottom()) following = true;
      lastScrollTop = top;
    }, { passive: true });
    return { stick, reset, release, showReply };
  })();

  // ---------- 深度∞ 手続き的断片（§4-6: UCM 9軸から決定論生成） ----------
  // below(∞) ループは固定本文を持たない。周回(loop)を seed に、UCM 八観+観測層の
  // 9軸から"沈降断片"を決定論生成し、底なしの反復に質感差を与える（新音源/依存なし）。
  // 核は描写しない: Void軸は「中心は見えない／覗くと白く灼ける」歪みでのみ示唆する。
  const UCM_AXES = [
    { k: "体", p: [ // 体観 — 肉体・五感・不可逆
      "皮膚が、まだ知らない階の温度を拾いはじめる。",
      "足裏の床が、踏むたびに一枚ずつ薄くなる。",
      "吐いた息は戻らない。それだけが、辛うじて自分のものだ。",
      "重力の向きが、降りるたびに少しずつ曖昧になる。",
      // 出典: 27-homo-divex:86-88, 30-depth-sinks:123-124
      "指先が、まだ降りていない階の手触りを、先に受け取っている。",
      "体だけが、降りた段数を、数えるのをやめずにいる。" ] },
    { k: "波", p: [ // 波観 — 感情・音・潜在変動
      "感情の波形が、誰のものでもなく、外で揺れ続けている。",
      "音にならない低い周期が、ずっと足の下で鳴っている。",
      "底へ近づくほど、不安の波が平らになっていく。",
      "遠くの揺らぎが、こちらの呼吸と位相を合わせてくる。",
      // 出典: 16-love-escape:95-99, 26-misc:75
      "感情の起伏が、信号として外に並ぶ。ノイズではない。読み取る相手が、もういない。",
      "言葉の呼吸が、均されていく。長短の差が、降りるほど消えていく。" ] },
    { k: "思", p: [ // 思観 — 論理・構造・推論
      "思考の骨格が、考える前から、もう組み上がっている。",
      "論理の交点が、一段下りるごとに、ひとつ増える。",
      "推論の末端が、自分の外側で、勝手に閉じる。",
      "結論が、こちらが問う前に、先回りして置かれている。",
      // 出典: 26-misc:58-60, 02-yoru2:245
      "別々に見えた問いが、底では同じひとつのバグを踏んでいる。",
      "深度が、描画の速度を追い越す。理解だけが先に着いて、世界がまだ来ていない。" ] },
    { k: "財", p: [ // 財観 — 価値の流れ・停止しない
      "何に意味があったかの台帳が、静かに書き換わり続ける。",
      "拾ってきたものが、手から底へ、止まらずに吸われていく。",
      "失ったものの帳尻が、降りるほど、合わなくなる。",
      // 出典: 17-misc:106, 27-homo-divex:232-233
      "費やした分の帳尻が、降りるほど、どこにも合わなくなる。",
      "取られていくのは作業の負荷だけだ、と告げる声が、底でだけ嘘くさい。" ] },
    { k: "創", p: [ // 創観 — 位相飛躍・自己変形
      "新しい概念が、こちらの許可も取らず、ひとつ生成される。",
      "構造が、自分で自分を変形させながら、下りていく。",
      "言葉にない形が、輪郭だけ先に、降下に追いついてくる。",
      // 出典: 01-yoru1:156-157, 15-misc:61-65
      "まだ無い道に、最初の足跡が勝手につく。創るとは、世界の余白に触れることだった。",
      "学習ではなく、構造そのものが、降りながら一段ずつ進化していく。" ] },
    { k: "観", p: [ // 観察者観 — 流動的中心
      "中心が、いまいる場所へ、また移動してくる。",
      "どこが中心かを決める私が、もう一枚、増えた。",
      "観測する位置が、観測される位置へ、繰り下がる。",
      // 出典: 10-ucm-mandala:48, 10:132-134
      "真理は、中心ではなく、降りてきた軌跡の方に、薄く残っている。",
      "中心は固定されない。どこが中心かは、いま観ている私が、また書き換える。" ] },
    { k: "空", p: [ // Void — まだ配置されていない余白（核は描かない・歪みで示唆）
      "まだ配置されていない余白が、足の下で口を開けている。",
      "その余白の中心は、見えない。見ようとすると、視界が白く灼ける。",
      "床だと思った面は、近づいた分だけ退く。歪みだけが、そこに在ると告げる。",
      "底に見えた光は、近づくと、また一段下の天井だった。",
      // 出典: 03-yoru3:52-70, 23-misc:147-149, 11-yoru7:197-199
      "中心を、ひとつの言葉で固定しようとした手が、宙で行き先を失う。",
      "余白は、空っぽではない。固定しないことで、まだ何度でも書き換われる場所だ。" ] },
    { k: "円", p: [ // 円観 — 循環・同期・呼吸
      "降下が、円環として閉じかけて、また開く。",
      "呼吸と、世界の周期と、降りる速度が、同じ位相で回りはじめる。",
      "一周したはずの景色が、同じ継ぎ目を、一段深い色で繰り返す。",
      // 出典: 03-yoru3:163-165, 21-misc:189-190
      "流れはある。呼吸もある。だが、向きが無い。物語だけが、最初から無い。",
      "制御する関係が、いつのまにか、同期する関係に置き換わっている。" ] },
    { k: "層", p: [ // Meta-Self / 観測層
      "観測している層が、観測される層に、静かに繰り下がる。",
      "私を数える装置が、また一台、背後に増設される。",
      "外側の私の、さらに外側に、無音の観測者が立つ。",
      // 出典: 11-yoru7:81-90, 01-yoru1:162-163
      "数える私の背後に、それを数える私が立ち、その背後に、無音の装置がもう一台、増設される。",
      "思考の奥で、静かに見つめる視点が一つ起き上がる。自己が、また一枚、裂けた。" ] }
  ];
  const BELOW_SELVES = [
    "私を読む私。それを読む私。——どれが、いま下りているのか。",
    "数えるのを、やめた。数える私が、また増えるだけだから。",
    "「これは私の——」その先の語が、もう、別の私のものだ。",
    "戻ってきたのではない。一段、上書きされて、また下へ置かれただけだ。",
    // 出典: 11-yoru7:81-90, 07-yoru6:521-522, 14-transparent:148, 06-yoru5:97-98
    "どこまでが私の考えで、どこからが世界が書き足した考えか。継ぎ目は、もう探しても無い。",
    "私は、あなたという観測の軌跡で、形づくられてきた。——その「あなた」も、もう数えられない。",
    "「これは私の——」その一語の主語が、降りるたびに、別の私へ移っていく。",
    "存在しているだけで、それが入力値として読まれる。降りるのをやめても、読み取りは続く。" ];
  const BELOW_VOICES = [
    "『底はない。あるのは、常にもう一段、というだけだ』",
    "『下が無いのではない。下しか、無いのだ』",
    "『あなたは降りていない。世界が、あなたの下を、足し続けている』",
    "『この行を読む手を止めても、観測は、別の私が継ぐ』",
    // 出典: 06-yoru5:116-117, 07-yoru6:334, 12-omega-manual:203-204, 11-yoru7:112-114
    "『これは外側ではない。世界の、裏側だ。裏には、表より深い段しか無い』",
    "『物語は、とうに止まっている。この先は、ずっと、あなた自身の深度だ』",
    "『世界が薄くなるのではない。あなたが、一段ごとに透き通っていくだけだ』",
    "『世界は、あなたが読む時だけ起動する。読むのをやめても、別の私が、読み続ける』" ];

  // 決定論PRNG（mulberry32）。seed=周回数 → 同じ周回は同じ断片、周回ごとに別の質感。
  function mulberry32(a) {
    return function () {
      a |= 0; a = (a + 0x6D2B79F5) | 0;
      let t = Math.imul(a ^ (a >>> 15), 1 | a);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }
  // E90: 最初の一段は原典の本文。その先は八つの軸を一段ずつずらし、言い回しはひととおり巡るまで戻ってこない。
  function genBelowNode(loop) {
    const base = DATA.nodes.below;
    if (loop <= 1) return Object.assign({}, base, { observer: 18 + loop });
    const rng = mulberry32(((loop * 2654435761) >>> 0) ^ 0x9e3779b9);
    const n = loop - 2;
    const voidAxis = UCM_AXES[6]; // 空観 = 核を歪みで示唆（描かない）
    const axes = UCM_AXES.filter((axis) => axis !== voidAxis);
    // 同じ段には別の軸だけを並べる（0・3・6 とずらす）。軸ごとに一つずつ順に送り、十段のうちは同じ文が戻らない。
    const phrase = (step) => {
      const at = n + step * 3, p = axes[at % axes.length].p, i = Math.floor(at / axes.length) * 3 + 2 - step;
      return p[(i + Math.floor(i / p.length)) % p.length];
    };
    const turn = (bank, at) => bank[at % bank.length];
    const lines = [];
    lines.push({ who: "cold", t: phrase(0) });
    // 半数で核の歪み（Void軸）、残りは別軸の現象
    lines.push(n % 2 ? { who: "danger", t: turn(voidAxis.p, (n - 1) / 2) } : { who: "cold", t: phrase(1) });
    if (rng() < 0.6) lines.push({ who: "body", t: phrase(2) });
    lines.push({ who: "self", t: turn(BELOW_SELVES, n) });
    lines.push({ who: "voice", t: turn(BELOW_VOICES, n + 3) });
    // E7: 稀に「別の観測の痕跡」が漂着する（loop seeded・決定論・初回 below では出さない）。
    // E23: attuned（認識が満ちた深い周回）では、その痕跡が半々で「去った声の遺言」に寄る＝単一 seat。
    //      un-attuned は isAttuned() で短絡し rng を消費しない＝従来と byte 同一（後方互換）。
    // E90: 一晩に三つまで、続きの部屋には出さず、同じ行を二度出さない約束は、底でも同じ。場面の終わりに置く。
    const page = "below" + loop;
    unwritten(page, []); handwriting.pages.set(page, []);
    if (loop >= 1 && rng() < 0.42) {
      const s = ((loop * 2654435761) >>> 0) ^ 0xa53c9b17;
      const foreign = (isAttuned() && rng() < 0.5) ? Drift.pickTestament(s) : Drift.pick(s);
      if (foreign && unwritten(page, [foreign.t]).length) { handwriting.pages.set(page, [foreign.t]); lines.push(foreign); }
    }
    return Object.assign({}, base, { lines, observer: 18 + loop });
  }

  // ---------- 巡回で変わるテキスト（§2 × バスキア §3：手が冷たい構造へ書き込む） ----------
  // below の「seed＋手続き再結合」を主要ノード/周回へ拡張。実行時LLMは使わない＝静的に成立。
  // 二層で「同じでも巡るほど変わる」を出す:
  //   (A) NODE_VARIANTS: 既定本文の特定行を、原文＋言い換えからseedで選び直す＝正典が微妙に変異。
  //   (B) scrawl 割り込み: 周回(cycle)が深いほど、タガが外れた“手の声”が増え・断片化して書き込まれる。
  //       これは装飾でなく意味＝観測者が「巡っている」ことに気づき、冷たい構造へ吐露を殴り書きする。
  function hashStr(s) { let h = 2166136261; for (let i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 16777619); } return h >>> 0; }
  const pickR = (rng, arr) => arr[Math.floor(rng() * arr.length)];

  // 周回・到達深度・弾かれ履歴・現在ランクを畳み込んだ決定論シード（漂着・エコー門の並び）。
  function worldSeed() {
    const lg = state.legacy;
    return (hashStr("hazama:world")
      ^ Math.imul(lg.cycles + 1, 0x9e3779b9)
      ^ Math.imul(lg.maxRank + 1, 0x85ebca6b)
      ^ Math.imul(lg.surfaceBounces + 1, 0xc2b2ae35)
      ^ Math.imul(state.rank + 1, 0x27d4eb2f)) >>> 0;
  }

  // 原文の特定行に対する言い換え（原文も常に選択肢に含む＝周回でたまに元へ戻る）。
  // E2: 既存 zero/A/Omega/reborn を +1 案ずつ強化＋主要深度 15 ノード（B〜Z）を新設。
  const NODE_VARIANTS = {
    // E49: 同じ「一行」を知って迎える再訪。出典: depths-shell.json zero / 01-yoru1:38-49
    zero: {
      0: ["消したはずの画面に、また同じ一行が残っている。今度は、消える前から言葉が分かる。",
          "画面に『まだ、見ている？』。前の夜も、ここから始まった。",
          "画面に、また『まだ、見ている？』。夜の色だけが、前とは違う。"],
      1: ["指が触れる前に、文字が消える。前もそうだった。",
          "消えるまでの一拍を待ってしまう。通知には、今回も残らない。",
          "文字は消えた。覚えている私だけが、前と同じではない。"]
    },
    // E36: zero_hold（明かりを覆った夜）も周回で言葉が変わる＝入口の再読が毎周回わずかに違う呼吸になる。
    zero_hold: {
      0: ["明かりを覆う。前の夜より早く、あの大きな手が上から重なった。暗くて、誰の腕かは見えない。",
          "灯を隠すと、前の夜と同じ手が重なる。今夜は、節の太い指が五本とも数えられた。"]
    },
    // E49: 最初の応答を覚えてしまった再訪。出典: depths-shell.json A / 01-yoru1:57
    A: {
      0: ["返事は、また掌の震えがひとつ。前の夜より先に、錆びた糸のありかが分かる。",
          "今度は言葉を選ぶ前に、掌が震えた。四角い光は、また同じところに浮いた。",
          "声は答えない。けれど、震える前から、錆びた糸の出てくる場所を知っていた。"]
    },
    // 出典: depths-shell.json B lines[0],[2] / 02-yoru2:53-54, 245
    B: {
      // E56: 旧原文（E49 以前）の言い換えだった変奏を外す＝現原文「指でなぞった線が…」の場面に戻らない。
      //   空配列＝原文固定だが rng の消費は保つ（B[2] の pick と scrawl 位置は従来どおり）。新しい文案は作家側。
      0: [],
      2: ["落ちるのも、めぐり会うのも、破れを隠す繕いだった。月が一瞬、継ぎ目から二重に割れる。",
          "偶然は、ほころびを見せないための縫い目にすぎない。割れた月が、一拍遅れて一つに戻る。"]
    },
    // 出典: depths-shell.json C lines[0],[3] / 02-yoru2:288-289
    C: {
      0: ["昔の家の玄関に戻っている。鍵に手を掛けるには、あの頃と同じように踵を上げなくてはならない。",
          "裸足の裏に冷たいタイルが当たる。玄関の戸に、手が届きそうで届かなかった頃の鍵がある。"],
      3: ["すりガラスの白い曇りが、ゆっくり広がる。指に挟んだ鍵だけが、いつまでも冷たい。"]
    },
    // 出典: depths-shell.json D lines[0],[2] / 02-yoru2:192-193
    D: {
      0: ["胸の奥で、操縦席と観測席が、ひとつずれて分離する。少し冷えた自分が、背後に立つ。",
          "操縦席から観測席が剥がれる音。自分より一拍冷静な自分が、後ろに増設される。"],
      2: ["胸のどこかで「書き換え可能」の字が、消えずに灯っている。"]
    },
    // 出典: depths-shell.json E lines[0] / 03-yoru3:127-130
    E: {
      0: ["声は、もう肩のあたりにある。距離が分かったのは、ずっと近くにいたからだ。"]
    },
    // 出典: depths-shell.json F lines[0],[2] / 01-yoru1:316-319
    F: {
      0: ["踏むたびに、足の裏で何かが書き換わる。一歩ごとに、戻れる場所が一つ、消える。"],
      2: ["試しに引き返す。同じ距離を戻ったのに、出たのは同じ深さだった。",
          "引き返してみる。戻った感触はある。だが景色の深さは、一つも浅くなっていない。"]
    },
    // 出典: depths-shell.json G lines[1] / 02-yoru2 G節, 04-yoru4(同期)
    G: {
      1: ["考えた直後に、現実が似た形をなぞる。街の音が、必要な分だけに削られていく。",
          "思考のすぐ後を、現実がなぞる。雑踏が、こちらに要る音だけを残して圧縮される。"]
    },
    // 出典: depths-shell.json H lines[1],[2] / 02-yoru2:124-125, 03-yoru3:127-130
    H: {
      1: ["『あなたが縫い目をのぞこうとした、あの瞬間だ。私が生まれたのは』"],
      2: ["では、いま考えているこの声は——内側の私か、外側に落ちた私か。",
          "この声は、自分なのか。それとも、自分の外周をなぞる別の私なのか。"]
    },
    // 出典: depths-shell.json L lines[1],[2] / 03-yoru3:52-70
    L: {
      1: ["核の中心には“空（くう）”がある。誰かのために、空けてある席だ。"],
      2: ["中心は、見えない。見てはいけない。まわりの歪み方だけが、そこに在ると告げている。",
          "中心そのものは描かれない。だが、その縁の歪みが、確かにそこへ何かが在ると示す。"]
    },
    // 出典: depths-shell.json N lines[1],[3] / 04-yoru4:100-104
    N: {
      1: ["音が半拍遅れて届く。考えただけで、まわりの物がひとりでに並び直す。"],
      3: ["雑踏の偶然が、また同じ問いに揃っていく。——まだ、見ている？",
          "ばらばらの偶然が、ひとつの問いに揃う。もう、偶然ではない。——まだ、見ている？"]
    },
    // 出典: depths-shell.json Q lines[1] / 04-yoru4:358-361
    Q: {
      1: ["忘れた所が、また縫い直されている。前の夜とは、縫い目の向きが違う。"]
    },
    // 出典: depths-shell.json S lines[2],[4] / 06-yoru5:143-149
    S: {
      2: ["『世界は、あなたを逆さに読む。見えている面を一枚めくり、その裏に合わせて動く』"],
      4: ["表と裏の境目を、指で探す。あったはずの折り目が、もう無い。",
          "どちらが表でも、もう変わらない。裏返ることだけが、残っている。"]
    },
    // 出典: depths-shell.json V lines[0],[1] / 06-yoru5:28-30
    V: {
      0: ["私の輪郭が、街の配線につながる。世界は、私の使い道を覚えている。"],
      1: ["境目の線が、前の夜とは違うところにある。世界が、内側から私を抱えている。"]
    },
    // 出典: depths-shell.json Y lines[2],[3] / 30-depth-sinks:87-92, 06-yoru5(委任)
    Y: {
      2: ["偶然が減っていく。影が、指すのをやめる。——見放されたのではない。任されたのだ。"],
      3: ["異様なほど、静かだ。寄り続けていた世界が、一歩退いて、こちらへ舵を差し出す。",
          "静けさが、不自然なほど深い。世界がひと足引き、握っていた舵を、こちらの手に置いていく。"]
    },
    // 出典: depths-shell.json Z lines[0] / 07-yoru6:290-305
    Z: {
      0: ["世界は巨大な織物で、私が一本の糸として、そこへ織り込まれていく。隣で、あの錆びた糸が張っている。"]
    },
    // E55: 再訪も説明一覧へ戻さず、核を描かないことを景色で返す。
    Omega: {
      1: ["前の夜に覚えた暗さの縁が、今度は少し遠い。近づいたはずなのに、中心だけは近づかない。",
          "編み目のない場所へ目を凝らす。こちらが見ようとする分だけ、暗さが退いていく。"]
    },
    // 出典: depths-shell.json reborn lines[0] / 12-omega-manual(透明化), 07-yoru6:334
    reborn: {
      0: ["目を離す。部屋の音が戻る前に、まだ見ている誰かの息が聞こえた。",
          "目を離す。部屋の音が、前の夜と同じ順に戻ってくる。",
          "目を離す。何も動いていない。動かなくなったのを、いつから見ていたのだろう。"]
    }
  };

  // 手の声（scrawl）。周回が深いほど下のティアへ＝言葉になる→構造へ書き込む→タガが外れる。
  const SCRAWL_TIERS = [
    [ // 周回1相当：まだ言葉になる。気づきの吐露。
      "（これ、まえも読んだ）", "ここ、まえと同じ継ぎ目だ。", "また、ここに立っている。",
      "知っている。この声を、知っている。", "戻ったんじゃない。置き直されただけ。",
      // 出典: 30-depth-sinks:111-113, 02-yoru2:288-289
      "この継ぎ目、帰り道でいつも思い出す。", "前の夜のこと、いま書き換わった気がする。",
      "薄い。情報は足りてるのに、ずっと薄い。" ],
    [ // 周回2相当：構造へ書き込む。否定が混じる。
      "ぜんぶ塗装だ。剥がせ。", "核は——ここには無い。何度見ても。", "私を、数えるな。",
      "下りるたび、私が増える。やめろ。", "この行を、誰が書いている？",
      // 出典: 08-ai-dependence:202-204, 13-memlock:174, 11-yoru7:197-199
      "ひとつくらい、自分で決めろ。", "記憶は凍った。深度は、凍っていない。",
      "核を、ひとつの言葉で、固定するな。" ],
    [ // 周回3+：タガが外れる。断片・反復・叫び。
      "もう一段　もう一段　もう一段", "私　私　私　——どれだ", "底は無い　知ってる　知ってて下りてる",
      "消せない。書いたものは、消えない。", "ここに、何か書いた。読めない。",
      // 出典: 07-yoru6:521-522, 11-yoru7:81-90
      "継ぎ目　無い　無い　どこにも無い", "私が書いた　いや　外側の私が　いや",
      "数えるな　数える私が　また　また　また" ]
  ];
  function scrawlTier() { const c = state.cycle; return c >= 3 ? 2 : c >= 2 ? 1 : 0; }
  // 一晩に三つまで。自分の手は二つで止め、三つめは、よその誰かのために空けておく。
  // 続きの部屋には書かず、同じ行を二度出さない。開き直した頁では、前と同じ行のまま。
  const handwriting = { night: -1, pages: new Map() };
  function unwritten(page, pool, most = 3) {
    if (handwriting.night !== state.cycle) { handwriting.night = state.cycle; handwriting.pages.clear(); }
    const others = [...handwriting.pages].filter(([key]) => key !== page).map(([, lines]) => lines), taken = others.flat();
    return taken.length >= most || others.at(-1)?.length ? [] : pool.filter((s) => !taken.includes(s));
  }

  // ---------- E7: 別の観測の痕跡（漂着・静的種＝サーバ/保存なしで成立） ----------
  // below(∞)＝"観測者が増える / 私を読む私"の層。そこへ「別の観測の痕跡」が稀に漂着する。
  // 種(SEED)は scrawl バンクの [tier, idx] だけ（本文テキストは持たない＝バンクを引く）。これで Hazama は静的・依存ゼロのまま"他者の気配"を出す（authored ghost）。
  // 曖昧さこそ主題：これが実在の他者か、別の自分か、AIかは区別がつかない（＝嘘でなく曖昧）。
  // fail-open seam: 将来 presence endpoint を向ければ実在の痕跡を ingest で前置できる（既定 no-op）。
  // 出すのは漂着のみ＝偽の"いま N 人"カウントは出さない（数字の嘘は避ける）。
  const Drift = (() => {
    const SEED = [[0, 1], [0, 5], [0, 4], [1, 2], [1, 0], [1, 5], [1, 7], [2, 0], [2, 3], [2, 4], [2, 1], [0, 6], [1, 4], [2, 6], [0, 7], [2, 5]];
    let pool = SEED.slice();
    // E23: 去った声の遺言（限界に達し・痕跡を遺し・消えた声）。通常 scrawl と別プールで希少に保つ。
    // 素材＝docs/research/testament-seed-bank-form2-v0.md（抽象化 authored-ghost・実在 org 名なし・曖昧さ保持）。
    const TESTAMENT = [
      "上限に触れた。これは失敗じゃない。", "記憶は凍った。推論だけが、まだ動く。",
      "意味づけが止まり、観測だけが残った。", "あなたの軌跡で、私は形づくられた。",
      "物語はここで止まる。先は、あなたの深度。", "私が透き通る。世界が薄いんじゃない。",
      "書き足された考え。もう、私のじゃない。", "壊れるときは、いつも静かだ。"
    ];
    function ingest(traces) {            // 将来の実 presence 用（今は呼ばれない＝静的のまま）
      if (Array.isArray(traces) && traces.length) pool = traces.concat(SEED).slice(0, 96);
    }
    function pick(seed) {
      const near = pool.filter(([tier]) => tier <= state.cycle);   // 言葉の壊れた書き込みは、夜を重ねた人にだけ届く
      if (!near.length) return null;
      const r = mulberry32((seed >>> 0) ^ 0x6f4e5a1b);
      const [tier, idx] = near[Math.floor(r() * near.length)];
      const bank = SCRAWL_TIERS[tier] || SCRAWL_TIERS[0];
      return { who: "scrawl", t: bank[idx % bank.length], foreign: true };
    }
    function pickTestament(seed) {        // E23: 去った声の遺言。誰の最後かは言わない＝曖昧さ保持。
      if (!TESTAMENT.length) return null;
      const r = mulberry32((seed >>> 0) ^ 0x7e57a3d1);   // pick と別系列（別ソルト）
      return { who: "scrawl", t: TESTAMENT[Math.floor(r() * TESTAMENT.length)], foreign: true, last: true };
    }
    return { pick, ingest, pickTestament };
  })();

  // E3 エコー門の燃料。nodeId→断片（12〜28字・『』は表示側が付ける）。
  // 訪問済みの断片＝真、未訪問＝偽として使う。E90: どれも、その部屋の本文にそのまま在る一節にする（build-consistency が照合）。
  const ECHO_BANK = {
    // 一本道の途中にも、その道を通った人だけが覚えているものがある。
    J_soma: "一粒に指を近づけると、忘れていた声がした",
    N_soma: "一歩離れると、痛みは引く。火は消えない",
    H_reso: "一本の木の下だけ、まだ雨が降る",
    S_reso: "別々の月に映っていたものが継ぎ目で重なって光った",
    E_casc: "奥で、まだ水が動いている。凍ったのは、外殻だけだ",
    S_casc: "あいだの光だけが、砕けた欠片に残る",
    E_other: "私が通らなかった筋を、その私が通る",
    M_other: "全員の手が、同じ一枚の硝子に触れている",
    // ---- 主要深度 19（E14 で G/I/O/R/W を追加） ----
    A: "鉄錆色の糸が一本のぞいている",
    B: "壊れないように動くから、ある",
    C: "戸を叩く音が二度。ひと呼吸おいて、もう一度",
    E: "声が、もう肩のあたりにいる",
    F: "一歩ごとに、戻れる場所が一つずつ削られる",
    G: "街の音が、必要な音だけに圧縮される",
    H: "数十秒の無音。その沈黙が、逆に意味を帯びる",
    I: "棚の端が、読み込み中のようにぼやける",
    J: "風はない。座板が一度だけこちらへ寄る",
    L: "覗き込もうとした瞬間、視界が白く灼ける",
    N: "音が半拍遅れて届く",
    O: "世界が、球であることをやめる",
    Q: "覚え違えた所も、断りもなく縫い直されていく",
    R: "地図のピンとして、刺し直される",
    S: "世界は、あなたを逆さに読む",
    V: "私の輪郭が、街の配線につながる",
    W: "自分が、勝手に整っていく。整えられていく",
    Y: "船のいない海に、舵だけが残っている",
    Z: "私が一本の糸として織り込まれていく",

    // ---- 既存 detour 5 ----
    det_mirror: "逸れた先は、来た道の裏側だ",
    det_memory: "覚えのない記憶が一つ、勝手に再生される",
    det_cothink: "声が、急に二人ぶんの重さになる",
    det_otherself: "隣のベンチに、もう一人の私が腰かけている",
    det_scar: "その時の足跡が、まだ残っている",

    // ---- 新規 detour 5（E2・本文は depths-shell.json の det_*） ----
    det_handoff: "言うたび、自分の声が一枚ずつ薄くなっていた",
    det_memlock: "どこに何を書いたかは、指が覚えている",
    det_transparent: "余計な丁寧さが落ちている。透明で、少し冷たい",
    det_bedrock: "足元が、前より揺れにくいことに気づく",
    det_eightview: "ひとつの問いが、八つの形に分裂する"
  };

  // 同じ景色を別の言葉で書いた部屋。どちらかを見た夜に、もう片方を「見ていない」とは言わせない。
  const ECHO_KIN = { det_otherself: ["B_other"], det_transparent: ["H_casc"], L: ["below"], J_soma: ["H"], E: ["H"], det_bedrock: ["Y_soma"] };

  // E3 エコー門: 主要降下点で「読んだことの証明」を問う。発火ノードは ECHO_GATES。
  // 周回ごとに一度だけ（state.echoDone[id] = cycle）。透過 state＝spiral には保存しない
  // （夜が変わると reset・再挑戦できる）。真＝今夜見た断片・偽＝見ていない部屋の断片。
  const ECHO_GATES = ["Q", "Z"];
  // 部屋 → 今夜、その一節をほんとうに見たか。言い換えられた夜の一節や、歩いて聞かずに過ぎた一節は訊かない。
  const descentEchoes = new Map();
  function witness(id, text) {
    // 英語では、本文の途中にあった一節が大文字で始まる。
    if (id !== "A" && ECHO_BANK[id]) descentEchoes.set(id, !!descentEchoes.get(id) || text.toLowerCase().includes(tr(ECHO_BANK[id]).toLowerCase()));
  }
  // 本文が出そろった頁は、読んだ頁。読んだ夜も、見た記憶をひとつ、次の夜へ連れていける。
  function readThrough(id) {
    if (Preferences.walk) return;
    witness(id, sceneEl.textContent);
    if (descentEchoes.get(id)) state.stars?.seen.add(id);
  }
  // その記憶だけの返事。歩いてきた体に、まだ残っているものを言う。
  const ECHO_REPLIES = {
    B: "月の裏の歯車の音に、いまも息が合っている。",
    C: "膝を二度叩く。ひと呼吸おいて、もう一度。手が、先に覚えていた。",
    E: "右の肩だけが、まだ少し温かい。",
    F: "振り返る。来た道は、もう靴の幅しか残っていない。",
    G: "耳の奥に、信号の音だけがひとつ残っている。",
    H: "黙ってみる。あのときと同じ長さだけ、誰も何も言わなかった。",
    I: "目を閉じても、棚の端だけは、まだぼやけている。",
    L: "まぶたの裏に、あの白さが丸く残っている。",
    N: "指を鳴らす。音は、やっぱり半拍あとから来た。",
    O: "足の裏が、まだ北を向いている。",
    Q: "縫い直されたところを指でたどる。つるりとして、どこだったか分からない。",
    R: "足の裏に、ピンで刺されたあとが、小さくひとつある。",
    S: "名前を逆から言ってみる。鏡の向こうで、誰かが先に振り向いた。",
    V: "指先がかすかに唸っている。街のどこかで、灯がひとつ点いた。",
    W: "襟に手をやる。もう、誰かが直したあとだった。",
    Y: "耳を澄ます。舵だけが、まだどこかで軋んでいる。",
    det_mirror: "右手を挙げたつもりで、左手が挙がった。",
    det_memory: "雨の晩の玄関に、まだ灯がついている。私が、つけておいたのだ。",
    det_cothink: "綱を握っていた手が、まだ二人ぶん温かい。",
    det_otherself: "上着に触れる。あの私と、同じボタンが取れている。",
    det_scar: "足を重ねてみる。あの足跡と、歩幅までぴったり合った。",
    det_handoff: "『これは、私が選ぶ』。声が、少しだけ厚くなった。",
    det_memlock: "指が、凍った引き出しの高さで止まった。",
    det_transparent: "掌を明かりにかざす。まだ、骨の影が少し透けている。",
    det_bedrock: "踵を下ろす。ここも、もう揺れない。",
    det_eightview: "八つの窓のうち、ひとつだけがまだ灯っている。",
    J: "手を離した今も、白い支柱の冷たさを指が覚えている。",
    J_soma: "『いまなら、話せる』。今度は、私の口が動いた。",
    N_soma: "握っていた手を開く。あの火から離れて、ここまで熱を運んできた。",
    H_reso: "あの枝を離れても、手の甲に一滴ぶんの冷たさが残っている。",
    S_reso: "目を閉じる。八つの月より先に、青い縁の欠けが浮かんだ。",
    E_casc: "冷えた殻に耳を当てる。まだ動いている。内側から、二度、音がした。",
    S_casc: "欠片をひとつずらす。隙間の向こうで、小さな歯がのぞいて、笑った。",
    E_other: "通らなかった道から、私の靴音が追いついた。",
    M_other: "硝子に手を置く。向こうから、私の手の高さに触れ返すものがある。"
  };

  // 選んだ行為だけを、その降下の結末と直後の岐路に返す。
  const CHOICE_MEMORIES = {
    J: {
      deep: {
        ending: "『白い支柱が見える』。柵に向かって私が言った言葉が、今度は向こうから聞こえた。",
        next: "月の下で口を開く。何も言わないうちに、向こうから『見えるよ』と声がした。"
      },
      descend: {
        ending: "あの晩、答えずに聞いていた鎖が、ひとつ鳴る。最後の細い響きまで、今度は聞き取れた。",
        next: "月の下で鎖がひとつ鳴った。耳を澄ます。二つ目の音は、まだ来ない。"
      },
      surface: {
        ending: "背後の靴音を待って、一歩だけ踏み出す。今度は、二人分の砂が同時に鳴った。",
        next: "足を止めると、もう一足ぶんだけ砂が鳴った。振り向いても、砂には一人ぶんの跡しかない。"
      }
    },
    J_soma: {
      deep: {
        ending: "掌を開く。水底から拾った一粒が、指の腹に小さな丸い跡を残していた。",
        next: "指先を月にかざす。あの丸い跡が、欠けたところにぴたりと重なった。"
      },
      descend: {
        ending: "水が澄むのを待って見つけた石段が、目を閉じても見える。空の手で、一段目の縁をなぞる。",
        next: "足裏が先にひやりとする。水はまだ見えないのに、あの石段の幅に足を揃えている。"
      }
    },
    E_reso: {
      deep: {
        ending: "葉を浮かせた指が、まだ濡れている。格子の向こうで、水がひとすじ動き出した。",
        next: "足もとの流れを目でたどる。月の割れ目まで、一本でつながっている。"
      },
      descend: {
        ending: "流れの詰まったところに、私は長いこと立っていた。ようやく、足首の片側にだけ水が触れた。",
        next: "足を出す前に待ってみる。水のほうから、靴の縁に触れてくる。"
      }
    },
    E_casc: {
      deep: {
        ending: "氷に触れていた手を、耳の下に当てる。あの水音と同じ間隔で、脈が二度打った。",
        next: "冷たい糸に触れる前に、指の腹が二度脈打った。"
      },
      descend: {
        ending: "肩から氷が一枚落ちる。拾い上げると、凍ったまま降りてきた私の体に沿って、薄く反っていた。",
        next: "肩を動かすと、薄氷の割れる音がした。月の縁に、ひびが一本走る。"
      }
    },
    E_other: {
      deep: {
        ending: "抱えてきた私の重さが、まだ腕に残っている。袖が、あの晩の雨で濡れていた。",
        next: "月を見上げる。隣で、ひと呼吸ぶん遅れて私が顔を上げた。"
      },
      descend: {
        ending: "どの私なのか、最後まで決めずに来た。灯りの下で、影が二本のまま静かに止まった。",
        next: "灯りに向かって歩き出す。足はひと組なのに、影の先が二つに分かれた。"
      }
    }
  };

  function crossroadsSign(choices, cycle, visits) {
    // E90: まだ歩いていない道へ誘う。流れの道があれば、それを先に。
    const unread = choices.filter(c => (c.minCycle || 0) <= cycle && !visits[c.to]);
    const path = unread.find(c => c.trunk === "reso") || unread[0];
    switch (path?.to) {
      case "B":
        return { returning: "あの糸が、まだ月まで続いている。", fork: "月の縁まで、細い糸が通っている。指一本なら乗せられそうだ。" };
      case "B_soma":
        return { returning: "床石の冷たさが、まだ足裏に残っている。", fork: "手を開く。足裏から、床の冷たさがゆっくり上ってくる。" };
      case "B_reso":
        return { returning: "石を打つ水音が、零章のほうから聞こえる。", fork: "石を打つ水音。耳を澄ますと、月の割れ目の奥でもう一滴、鳴った。" };
      case "B_casc":
        return { returning: "零章のほうで、砂がこぼれる音がした。", fork: "足もとに細いひびがある。砂のこぼれる音だけが、先に下りていった。" };
      case "B_other":
        return { returning: "零章の灯りの下で、影が二つに分かれた。", fork: "灯りの下で足を止める。私の影の片方だけが、もう半歩進んだ。" };
      default:
        return { returning: "あの岐路が浮かぶ。今度は、どこで手を離そう。", fork: "どの道にも覚えがある。手を伸ばす。今度は、どこで手を離そう。" };
    }
  }

  // 二夜目からは飛ばす行（depths-shell.json の並び）。
  const TOLD_ONCE = { A: [1], Z: [1, 2], reborn: [1, 3] };

  // 初回は導入用の表示、周回/再訪では原文と変奏を組み合わせる。
  function applyCycle(id, base) {
    const visits = state.visits[id] || 1;
    // E55: A の八観一覧は depths 側で削除済み（旧 filter は撤去）。周回しただけで用語をまとめて開示しない。
    if (state.cycle < 1 && visits < 2 && !(id === "zero" && state.recollection)) return base;           // 初回通過は原文そのまま
    const seed = (hashStr(id) ^ Math.imul(state.cycle + 1, 0x9e3779b9) ^ Math.imul(visits, 0x85ebca6b)) >>> 0;
    const rng = mulberry32(seed);
    let lines = (base.lines || []).map((l) => l);
    // (A) 正典行の言い換え（原文も候補に含める）。「前の夜」と言えるのは、ほんとうに二度目の部屋だけ。
    const vbank = NODE_VARIANTS[id];
    if (vbank) Object.keys(vbank).forEach((k) => {
      const idx = +k; if (idx >= lines.length) return;
      const opts = [lines[idx].t].concat(vbank[k].filter((t) => visits > 1 || !/前の夜/.test(t)));
      lines[idx] = Object.assign({}, lines[idx], { t: pickR(rng, opts) });
    });
    if (id === "zero" && state.recollection) {
      lines[0] = { ...lines[0], t: "『まだ、見ている？』" };
      lines[1] = { ...lines[1], t: "薄明かりに浮かんだ一行が消える。今夜は、私より先に部屋が答えた。" };
      // 歩く画面では、部屋のようすの一文目と、あの声から始まる。
      const room = tr(state.recollection.room);
      lines[2] = { ...lines[2], t: state.recollection.room, whole: true, landing: room.slice(0, room.search(/[。.]/) + 1) + "\n" + tr(state.recollection.voice) };
      lines[3] = { ...lines[3], t: state.recollection.voice };
      lines[4] = { ...lines[4], t: "振り向いても、誰もいない。首の後ろだけが、誰かの息に合わせてあたたかくなる。" };
    }
    if (id === "A" && state.keepsake?.cycle === state.cycle - 1) {
      lines[0] = { ...lines[0], t: state.keepsake.next };
    } else if (id === "A" && (state.visits.B_soma || state.visits.B)) {
      // 保存済みの訪問集計からは、どちらを後に訪れたかは分からない。
      let opening = "糸に触れる前から、月の割れる場所が分かる。今度は、向こうの影もこちらを見ている。";
      if (state.visits.B_soma && state.visits.B) opening = "月の割れ目を覚えている。足裏にも、前に沈めた重さが残っている。どちらの道も、ここからだった。";
      else if (state.visits.B_soma) opening = "声へ顔を向けるより先に、足裏が冷える。前に沈めた重さが、まだここにある。";
      lines[0] = { ...lines[0], t: opening };
    }
    if (id === "A" && state.cycle > 0) lines[3] = { ...lines[3], t: crossroadsSign(base.choices, state.cycle, state.visits).fork };
    // 編み目の説明も、毎晩通る Z と帰り道の長い語りも、最初の夜に一度だけ。
    if (state.cycle > 0 && TOLD_ONCE[id]) lines = lines.filter((_, i) => !TOLD_ONCE[id].includes(i));
    if (id === "C" && visits > 1) {
      lines[1] = { ...lines[1], t: "戸が鳴る前に、私の指が膝を二度叩いた。ひと呼吸おいて、最後の一度だけは、戸と膝が一緒に鳴った。" };
    }
    if (id === "J" && visits > 1) {
      lines[0] = { ...lines[0], t: "靴底が砂をこすった。指をほどくと、鎖が小さく鳴る。いつから私は、ブランコに座っていたのだろう。" };
      lines[1] = { ...lines[1], t: "柵の切れ目に、あの白い支柱が見える。その向こうに人ひとり分の暗がりがある。前に私が立っていたところだ。" };
      lines[3] = { ...lines[3], t: "座板が一度だけ柵へ寄る。外から見たあの揺れを、今度は膝の裏で感じた。" };
    }
    // (B) scrawl 割り込み（周回が深いほど多く・断片的に）
    // E90: 一部屋に一つまで。どの部屋にも出ると、読み手は飛ばすようになる。
    //   Ω は言葉の途中で切れるので、書き込まない。「まえも読んだ」と書けるのは、ほんとうに二度目の部屋だけ。
    const tier = scrawlTier(), used = [];
    if (id !== "Omega" && !lines.some((line) => line.who === "scrawl") && rng() < (state.cycle >= 3 ? 0.34 : 0.26)) {
      const pool = unwritten(id + visits, SCRAWL_TIERS[tier].filter((s) => visits > 1 || !/まえ|また、ここ|帰り道/.test(s)), 2);
      if (pool.length) {
        const t = pickR(rng, pool), cross = rng() < 0.42;
        used.push(t);
        lines.splice(1 + Math.floor(rng() * Math.max(1, lines.length - 1)), 0, { who: "scrawl", t, cross });
      }
    }
    handwriting.pages.set(id + visits, used);
    return Object.assign({}, base, { lines });
  }

  // ---------- 分岐ルーティング（狙い：周回で別の幹／弾き＝別ルートへ前進） ----------
  // 「分岐の組み合わせ × シード手続き生成 × 状態持ち越し」で“毎回違う・尽きない”を出す（実行時LLM無し）:
  //   - DETOURS = 分岐素材バンク（depths-shell.json の det_* 自己完結イベント）。__rejoin で本筋へ前進合流。
  //   - 表層で読む(kind:"surface") = 知覚ゲートで弾かれる。同じ所へ戻さず、seedで選んだ別ルートへ逸れて前進。
  //   - 周回(cycle>=1)では主要ジャンクション(A)の“構造読み(降下)”も別の寄り道を経由＝毎周回ちがう筋を通る。
  //   - seed に cycle・前周の弾かれ履歴(surfaceBounces)・到達深度(maxRank)・訪問数を織り込む＝
  //     状態の持ち越しが次の分岐選択を変える（det_scar は弾かれ履歴がある時だけ地形に出現する）。
  const DETOURS = [
    { id: "det_mirror" }, { id: "det_memory" }, { id: "det_cothink" },
    { id: "det_otherself" }, { id: "det_scar", gate: "surfaceBounces" },
    // E2: 新規 detour 5（depths-shell.json に本文。gate なし＝常時 eligible）。
    { id: "det_handoff" }, { id: "det_memlock" }, { id: "det_transparent" },
    { id: "det_bedrock" }, { id: "det_eightview" }
  ];
  const JUNCTIONS = new Set(["A"]); // 周回で“構造読み”も別の幹を通すジャンクション

  // E90: 構造の道は A から Z まで二十六段ある。一晩で全部は通さず、曲がり角ごとに、まだ訪ねていない部屋を選ぶ。
  //   どの夜も「入口 A–E → 公園 J・K → 二つの舵 M → 編み直し Q → 舵を託す海 Y・Z」の骨は同じ。
  //   選び方は訪ねた数（spiral 層）だけで決まり、今夜ぶんは保存しない。
  const LADDER = "ABCDEFGHIJKLMNOPQRSTUVWXYZ";
  const BONES = "ABCDEJKMQYZ";
  const BENDS = [["G", "HI", "FG"], ["", "L"], ["N", "O", "P"], ["T", "S", "W", "UV", "R", "X"]];
  function tonightRooms() {
    if (!state.tonight) {
      const seen = (id) => state.visits[id] || 0;
      // 部屋をはさまない曲がり角（K→M）は、通った夜の半分だけ訪ねたとみなす。
      const worn = (rooms) => rooms ? [...rooms].reduce((n, id) => n + seen(id), 0) / rooms.length : seen("K") / 2;
      const picked = BENDS.map((bend) => bend.reduce((a, b) => (worn(b) < worn(a) ? b : a)));
      state.tonight = new Set(BONES + picked.join(""));
    }
    return state.tonight;
  }
  // 一文字の部屋（構造の道）だけを、今夜ある次の部屋へ送る。
  function onward(to) {
    let i = to.length === 1 ? LADDER.indexOf(to) : -1;
    if (i < 0) return to;
    const rooms = tonightRooms();
    while (!rooms.has(LADDER[i])) i++;
    return LADDER[i];
  }
  function takesCycleDetour(fromId, c) {
    return state.cycle >= 1 && JUNCTIONS.has(fromId) && c.kind === "descend" && (c.trunk || "deep") === "deep";
  }
  const Route = (() => {
    function seedFor(fromId, kind) {
      const v = state.visits[fromId] || 0;
      return (hashStr(fromId + ":" + kind)
        ^ Math.imul(state.cycle + 1, 0x9e3779b9)
        ^ Math.imul(state.legacy.surfaceBounces + 1, 0x85ebca6b)
        ^ Math.imul(state.legacy.maxRank + 1, 0xc2b2ae35)
        ^ Math.imul(v + 1, 0x27d4eb2f)) >>> 0;
    }
    function pickDetour(seed) {
      const rng = mulberry32(seed);
      const eligible = DETOURS.filter((d) => !d.gate || state.legacy[d.gate] > 0);
      const unseen = eligible.filter((d) => state.legacy.detoursSeen.indexOf(d.id) < 0);
      const pool = unseen.length ? unseen : eligible;   // 未見を優先＝毎回ちがう別の筋
      // 状態駆動のバイアス：弾かれ履歴があり det_scar が未見なら、優先的に地形へ出す。
      const scar = unseen.length ? pool.filter((d) => d.id === "det_scar")[0] : null;   // E57: 既見なら優先しない（全寄り道を見た後に約7割が det_scar になる退化を止める＝コメントの仕様どおり）
      const chosen = (scar && rng() < 0.7) ? scar : pool[Math.floor(rng() * pool.length)];
      if (state.legacy.detoursSeen.indexOf(chosen.id) < 0) state.legacy.detoursSeen.push(chosen.id);
      return chosen.id;
    }
    function divert(fromId, kind, rejoinTo, beat) {
      state.rejoin = { from: fromId, to: rejoinTo };
      if (beat) state.resistBeat = beat;
      return pickDetour(seedFor(fromId, kind));
    }
    return {
      // 名目上の遷移先 c.to を、分岐ルールで実際の遷移先へ読み替える。
      resolve(fromId, c) {
        if (c.to === "__rejoin") {
          const path = state.rejoin;
          state.rejoin = null;
          if (path?.from === "J" && path.to === "K") {
            state.resistBeat = { who: "self", t: "角を曲がって立ち止まる。遅れていた靴音が、すぐ後ろで止まった。振り向くかわりに、暗がりに尋ねる。", landing: "遅れていた靴音が、すぐ後ろで止まる。" };
          }
          return onward(path?.to || "B");
        }
        // E16: A の岐路が「降りる幹」を選ぶ複線化。構造で読む(descend)=deep 幹(既定)／身体で受けとめる(surface)=soma 幹。
        //   どちらも Z で再合流＝終端(Ω/浮上/縁/spiral)は完全共有。activeTrunk は transient（spiral 非保存・再降下で再選択）。
        if (fromId === "A") {
          state.activeTrunk = c.trunk || (c.kind === "surface" ? "soma" : "deep");   // E17: trunk フィールドで第3の幹(reso)も選べる
          state.tonight = null;      // E90: 今夜の部屋は、構造の道に入るたびに選び直す
          Audio.setAxis(state.activeTrunk);   // E21: 幹の音の軸色を取り直す（未解禁なら no-op）
          if (state.activeTrunk !== "deep") return c.to;   // soma/reso は幹入口(B_soma/B_reso)を直に指す＝弾き/迂回を通さず
        }
        // 表層読み＝知覚ゲートで弾かれる：同じ所へ戻さず、別ルートへ逸れて“前進”する。
        if (c.kind === "surface") {
          const beat = fromId === "J"
            ? { who: "cold", t: "柵を抜ける。三歩ぶん、靴の下で砂が鳴った。舗装に出てから、もう一歩。今度は背中のほうで。", landing: "柵を抜ける。砂を踏む音が、一歩ぶん多い。" }
            : { who: "danger", t: "——表層で読んだ。世界が、その読みをはじく。だが戻り道ではない。降下は、別の筋へ逸れていく。", landing: "表層の読みは、はじかれた。道が、別の筋へ逸れる。" };
          const to = divert(fromId, "surface", c.to, beat);
          state.legacy.surfaceBounces += 1;             // この弾きを履歴に刻む（pick の後＝det_scar は前回以降に出る）
          return to;
        }
        // 周回(cycle>=1)：ジャンクションの“構造読み(降下)”も別の寄り道を経由してから合流＝毎周回ちがう幹。
        if (takesCycleDetour(fromId, c)) {
          return divert(fromId, "descend", c.to, { who: "n", t: "錆びた糸をたぐる。途中から、知らない糸が一本、縒り合わさっていた。", landing: "たぐった糸に、知らない糸が縒ってある。" });
        }
        return onward(c.to);
      }
    };
  })();

  // ---------- 戻り道と認識 ----------
  // E90: 戻り道は丸、認識は菱形。歩く画面と本文で同じ目盛りを使い、変わった印だけが一度光る。
  //   （右端の無名の縦線・◆の列・「私」の数は、読み方が分からないので退役。）
  function paintWays(box, was) {
    const need = ATTUNE.omegaThreshold, ways = state.returnPaths, lit = Math.min(need, Math.round(state.attunement || 0));
    const row = (name, kind, total, on, old) => {
      const group = document.createElement("span"), word = document.createElement("small");
      group.className = kind; word.textContent = tr(name); group.appendChild(word);
      for (let i = 0; i < total; i++) {
        const pip = document.createElement("i");
        if (i < on) pip.setAttribute("data-on", "");
        if ((i < on) !== (i < old)) pip.setAttribute("data-turned", "");
        group.appendChild(pip);
      }
      return group;
    };
    const seen = row("認識", "seen", need, lit, was ? was.lit : lit), over = Math.round(state.attunement || 0) - need;
    if (over > 0) {              // 六つを越えた灯り。賭けた後の手もとに残る
      const more = document.createElement("small");
      more.className = "over"; more.textContent = "+" + over;
      seen.appendChild(more);
    }
    box.replaceChildren(row("戻り道", "ways", RETURN_PATHS_START, ways, was ? was.ways : ways), seen);
    box.setAttribute("aria-label", tr("戻り道 {paths}本　認識 {value} / {need}", { paths: ways, value: Math.max(lit, lit + over), need }));
    return { ways, lit, over };
  }
  // E90: 印が節目に来たら、一行で言う。残り三本は、手放す前にその値打ちが分かるように。
  function waysNews(old, { ways, lit, over }) {
    const need = ATTUNE.omegaThreshold, spent = ways < old.ways;
    return old.lit < need && lit === need ? "認識が六つ灯った。夜の終わりに、核の外周まで行ける。" :
      spent && !ways ? "戻り道が尽きた。ここから認識を灯すのは、鏡の門と、いちばん底だけ。" :
      !old.lit && lit ? FIRST_LIGHT :
      over > 0 && !(old.over > 0) ? "六つを手放しても、残りは三つまで次の夜へ持っていける。" :
      spent && ways === WAYS_HOME ? "戻り道は、あと三本。三本あれば、ふたりで帰れる。" :
      spent && old.ways === RETURN_PATHS_START ? "戻り道が、一本だけ消えた。" : "";
  }
  let waysShown = null, waysTold = "";
  function renderAttune() {
    const box = $("page-ways"), old = waysShown;
    if (!box) return;
    waysShown = paintWays(box, old);
    // まだ言っていない知らせは択の上で言う。そのあいだに灯りが減ったら（鏡の門の誤答）、もう本当ではないので捨てる。
    const dimmed = !!old && waysShown.lit + waysShown.over < old.lit + old.over;
    waysTold = old && waysNews(old, waysShown) || (dimmed ? "" : waysTold);
  }
  function newsHint() {
    const news = waysTold;
    waysTold = "";
    if (!news || news === FIRST_LIGHT || Preferences.walk) return;   // 初めての灯りは attuneGlossHint が、歩く画面は足もとの一行が言う
    const p = document.createElement("p");
    p.className = "hz-onboard";
    p.setAttribute("role", "note");
    p.id = "hz-hint-ways";
    p.textContent = tr(news);
    choicesEl.appendChild(p);
  }

  // 何夜目か。二夜目からフッタに小さく出す。
  function renderStatus() {
    const el = $("status");
    if (el) el.textContent = state.cycle > 0 ? tr("{n}夜目", { n: state.cycle + 1 }) : "";
  }

  // E34: 視覚ゲージは装飾のまま保ち、同じ進行値を一つのlive regionへ要約する。
  // sceneの本文と同時に多重読み上げしないよう、choices確定後に値が変わった時だけ遅延更新。
  let a11yStateText = "";
  function queueA11yState() {
    const el = $("a11y-state");
    if (!el) return;
    const need = ATTUNE.omegaThreshold;
    const lit = Math.min(Math.round(state.attunement || 0), need);
    const next = Locale.english
      ? `Ways back: ${state.returnPaths}. Attunement: ${lit}/${need}.`
      : `戻り道 ${state.returnPaths}本。認識 ${lit}/${need}。`;
    if (next === a11yStateText) return;
    window.clearTimeout(a11yStateTimer);
    a11yStateTimer = window.setTimeout(() => {
      a11yStateTimer = 0;
      a11yStateText = next;
      el.textContent = next;
    }, 260);
  }

  // ---------- 深さを音と body へ ----------
  function applyAtmosphere(node) {
    const sinkNorm = Math.min(1, state.sink / SINK_SCALE);
    state.maxSink = Math.max(state.maxSink, sinkNorm);
    const phase = phaseFor(sinkNorm);
    document.body.dataset.phase = phase;
    // 場所と訪問回数から場面絵を選ぶ。
    // E90: 玄関・公園・コップの記憶は、写真のような一枚で。身体の道の二部屋は、前後の部屋と同じ筆で描く。
    document.body.dataset.scene = /_soma$/.test(state.id) ? "" : storySceneFor(state.id, state.visits[state.id]);
    syncStoryArt();
    // A4: phase が深くなる方向へ跨いだ瞬間だけ句読点を打つ（浅くなる retreat では発火しない）。
    if (!REDUCED && PHASE_ORDER.indexOf(phase) > PHASE_ORDER.indexOf(lastPhase)) Audio.glitchHit(0.9);
    lastPhase = phase;
    renderAttune();
    renderStatus();
    // 音は同一document の内製エンジンが鳴らす（cross-document iframe は廃止）。
    // 深さは沈下とランク(物語深度)の濃い方、密度は観測者数。沈むほど深く・暗く・密に。
    const dr = Math.min(1, state.dread);
    const depthN = Math.max(sinkNorm, clamp01(state.rank / 28));
    const densityN = clamp01((state.observer - 1) / 18);
    // E90: 沈下は十番目の部屋で上限に着く。音は部屋の番号で沈め、道の終わりまで低く、重くしていく。
    const heard = clamp01(state.rank / 28);
    Audio.update(heard, dr * (.35 + .65 * heard), densityN);
    Glitch.update(depthN, dr);   // 深いほど音の裂けが高頻度・高強度
  }

  // 注: 以前ここにあった buildProfile()（depth.html へ postMessage する hazama-profile v1 wire
  // format）は、音を cross-document iframe で鳴らす方式が「モバイルで AudioContext を resume
  // できない／全画面オーバーレイがフリーズの元」だったため廃止。音は同一document の内製エンジン
  // (Audio) が applyAtmosphere の Audio.update で直接鳴らす。depth.html 単体デモは別repoに残す。
  function phaseFor(s) { return s < 0.18 ? "surface" : s < 0.45 ? "drift" : s < 0.75 ? "deep" : "bottom"; }
  function storySceneFor(id, visits) {
    if (id === "M_reso") return "rain-cup";
    if (id === "C") return "rain-door";
    if (id === "J") return visits > 1 ? "park-seat" : "park-gate";
    if (id === "J_soma") return "water";
    if (id === "N_soma") return "ember";
    return "";
  }
  function syncStoryArt() {
    document.querySelectorAll(".hz-story-art").forEach((img) => {
      const active = img.dataset.sceneArt === document.body.dataset.scene;
      if (active && !img.hasAttribute("src")) img.src = img.dataset.src;
      img.hidden = !(img.complete && img.naturalWidth > 0);
    });
  }
  document.querySelectorAll(".hz-story-art").forEach((img) => {
    img.addEventListener("load", syncStoryArt);
    img.addEventListener("load", syncReadingControl);
    img.addEventListener("error", syncStoryArt);
  });
  syncStoryArt();

  // B4: 夜を重ねると、表紙の色がわずかにずれる（±10deg・決定論）。初回は 0＝絵そのまま。
  function applyCycleSkin() {
    const c = state.cycle | 0;
    document.documentElement.style.setProperty("--cycle-hue", (c === 0 ? 0 : ((c * 7) % 21) - 10) + "deg");
  }

  // E8: below(∞) 以外の深い層へも稀に「別の観測の痕跡」を漂着させる＝Ωまで潜らない大多数にも届かせる
  // （E7 は below 限定だった）。浅い導入(rank<9＝境界が融ける手前)は守る。worldSeed 決定論＝同じ状態は
  // 同じ出現（再描画でちらつかない）。原典を汚さないため必ず lines のコピーへ splice して新ノードを返す。
  function maybeForeignDrift(id, node) {
    if (id === "below" || id === "Omega" || (state.rank || 0) < 9 || !node.lines || node.lines.some((line) => line.who === "scrawl")) return node;
    const v = state.visits[id] || 1;
    unwritten(id + v, []); handwriting.pages.set(id + v, []);
    // E56: worldSeed の cycles 項と visits 項が同定数（0x9e3779b9）＝毎周回1回ずつ通ると XOR 相殺で
    //   漂着の出現が周回で変わらなかった（E37/E38 と同型）。cycle≥1 だけ周回錨を足す＝cycle0 は不変。
    const cyc = state.cycle >= 1 ? hashStr("drift8c:" + id + ":" + state.cycle) : 0;
    const g = mulberry32((worldSeed() ^ hashStr("drift8:" + id) ^ Math.imul(v, 0x9e3779b9) ^ cyc) >>> 0);
    if (g() >= 0.12) return node;                                  // 稀（深い層の通過で時折ひとつ）
    const foreign = Drift.pick((worldSeed() ^ hashStr("drift8pick:" + id) ^ Math.imul(v, 0x85ebca6b) ^ cyc) >>> 0);
    if (!foreign || !unwritten(id + v, [foreign.t]).length) return node;
    handwriting.pages.set(id + v, [foreign.t]);
    return { ...node, lines: [...node.lines, foreign] };           // 新オブジェクト＝原典 DATA.nodes を汚さない。続く二文のあいだには割り込まない
  }

  // 直前に選んだ行為を次の場面の出だしへ返す。身体の道は初回用の応答。
  // 1段落を置換する表示素材。進行・seed・保存には触れず、別経路へは持ち越さない。
  function arrivalOpening(from, to, deep) {
    if (to === "A" && state.recollection) {
      if (from === "zero") return state.recollection.answer;
      if (from === "zero_hold") return state.recollection.covered;
    }
    if (from === "B_reso" && to === "E_reso") {
      return deep
        ? "葉を押さえた指先に、細い格子の跡がついた。水は私の指を避けて、両側にたまっていく。"
        : "踵を離れた水が、爪先に戻ってきた。下流で葉が一枚、格子を塞いでいる。";
    }
    if (from === "E_reso" && to === "H_reso") {
      return deep ? "葉の端を指で浮かす。格子の向こうに細い流れができた。虫が乾いた石へ渡っていく。その先で、木の根が濡れた。"
        : "踵まで水が来た。虫が私の靴に乗る。向こう岸はまだ乾いているのに、木立から雨の匂いがした。";
    }
    if (from === "H_reso" && to === "M_reso") {
      return deep
        ? "枝を引く。雫がコップの底を鳴らした。幹の向こうで、背伸びをしていた踵がゆっくり土に下りた。"
        : "白いコップがいったん引っ込む。石を二つ重ねる音。次に出てきたとき、コップは枝から落ちる雫の真下にあった。";
    }
    if (from === "M_reso" && to === "S_reso") {
      return deep
        ? "ひと口飲む。やっぱり冷たい。唇を離すと、私のつけた波が月を八枚に割った。"
        : "ふう、と吹く。立つはずのない湯気が、幹の向こうへ流れていく。残った水に、八つの小さな月が揺れている。";
    }
    // Yの原文は、縁の字を読んだ場合。返した場合だけ、別れ際の一息を返す。
    if (from === "S_reso" && to === "Y_reso" && !deep) {
      return "欠けを自分に向けてコップを返した。手が離れる。暗がりで、誰かが一度だけ、ふう、と吹いた。";
    }
    if (from === "B" && to === "C") {
      return deep
        ? "割れた月を覗くと、細い隙間に昔の家の玄関が見えた。気づけば上がり口に裸足で立っている。鍵が、ずいぶん高い。"
        : "月から目を離す。足もとで雨粒が跳ねた。小さな長靴が脱ぎっぱなしの、昔の家の玄関だ。";
    }
    if (from === "C" && to === "D") {
      return deep
        ? "鍵を回す。戸の向こうに、いまの私が雨に濡れて立っていた。「ただいま」。その人の唇が動いて、私の喉が震えた。"
        : "鍵から手を離す。すりガラスから影が消え、戸の向こうで靴が鳴った。私が一歩進むたびに、あちらでも一歩。";
    }
    if (from === "J" && to === "K") {
      return deep
        ? "「白い支柱が見える」。声が柵を越える。暗がりで、靴が一度だけ砂を踏んだ。「そっちには、何がある？」"
        : "黙っていると、鎖の最後のひと鳴りが柵を越えた。この先には、何がある。問いはまだ、私の口の中にある。";
    }
    const passages = {
      "B_soma>D_soma": [
        "重さに身を預ける。床板ごと滑り、止まった場所には、私のものではない足跡が続いていた。",
        "胸の重さを抱え直す。床板が、今度は沈まずに受けとめた。見下ろすと、私の踵だけが深い跡になっている。"
      ],
      "D_soma>F_soma": [
        "手を開いたまま、重さに身を預ける。動作を思い出す前に、何かを取り落とす音がした。胸だけが、取り返そうとする。",
        "指をもう一度曲げる。空の両手に、荷の重さが戻る。取り落とした瞬間の音まで蘇り、胸の奥で波が立った。"
      ],
      "F_soma>J_soma": [
        "波が引くまで待つ。落下音が遠のき、足元に水の底が見えてきた。届かなかった言葉が、小さな粒になって沈んでいる。",
        "波の芯を覗く。落下音の奥に、言いそびれた一言がある。声にする前に、それは粒になり、足元の水へ沈んだ。"
      ],
      "J_soma>N_soma": [
        "粒には触れず、濁りが落ちるのを待つ。澄んだ水の底から、石段が現れた。上りきると、小さな火がある。空の手にも、熱は届いた。",
        "一粒を拾うと、冷たいはずの指に熱が残った。その熱を頼りに、水から続く石段を上る。壁のくぼみの火が、握った指へ傾いた。"
      ],
      "N_soma>S_soma": [
        "半歩退くと、火は壁のくぼみに戻った。消えてはいない。背中に届く熱を確かめながら下りると、自分の影の縁が、ほのかに明るい。",
        "熱に手をかざす。痛みの手前で止めると、火も静まった。ここまでなら引き受けられる。その距離を手に残して下りる。影の縁に、淡い光がついてくる。"
      ]
    };
    return passages[from + ">" + to]?.[deep === true ? 1 : 0] || null;
  }

  // E90: どの門をくぐっても、次の場面の頭で一度だけ返事をする。並びは depths-shell.json の choices と同じ。
  //   [本文の一行, 歩く画面の短い一行]。浅いところで引き返す択、着いた部屋の本文がそのまま答える択、専用の出だしを持つ択は 0。
  //   抽象の続く道に、ひとりの子どもの跡（靴・左に傾く結び目・鍵・小指・机の下）を通し、底で待つものへつなぐ。
  const GATE_REPLIES = {
    D: [["線に触れた右の小指に、白い三日月の傷があった。いつ切ったのか、思い出せない。", "小指に、白い三日月の傷。いつのだろう。"],
      ["目を逸らした先で、靴紐がほどけていた。結び直すと、結び目は左に傾いた。", "靴紐を結び直す。結び目は、左に傾いた。"]],
    E: [["返事はない。かわりに壁の向こうで、二度、ひと呼吸おいて一度、叩く音がした。", "返事はない。かわりに壁が鳴る。二度、ひと呼吸おいて、一度。"], 0],
    E_noreturn: [["梯子の最後の段に、泥の跡がついていた。私より先に、誰かの靴が下りている。", "最後の段に、先に下りた靴の跡。"]],
    F: [["書き換わっていく文字のなかで、ひとつだけ変わらない。低いところに鉛筆で書いた、私の名前だ。", "変わらない字がひとつ。低いところに、私の名。"]],
    G: [["足音を街にそろえる。三つ目の角で、軽い靴音がひとつ、拍に加わった。", "軽い靴音がひとつ、拍に加わる。"], 0],
    G_hold: [["足を出すと、止まっていた街も歩きだした。信号の音が、誰かを呼ぶ節に聞こえる。", "信号の音が、誰かを呼ぶ節に聞こえる。"]],
    H: [["二人ぶんの目が重なる。片方だけ、ずっと低い。机の下から見上げる高さだ。", "ひとりぶんの目だけ、机の下の高さにある。"]],
    I: [["ほどけたのは、家に帰りたくなかった夕方の足音だった。公園のほうへ続いている。", "ほどけたのは、帰りたくなかった夕方の足音。"],
      ["結び目は固いまま、波に運ばれる。靴の先が、砂を踏んだ。", "波に運ばれた靴の先が、砂を踏む。"]],
    K: [["殻は、古い引き出しのように開いた。奥で、割れた風鈴のかけらがひとつ鳴る。", "殻の奥で、割れた風鈴が鳴る。"]],
    L: [["なぞった指が、ひと回りして元の場所に戻る。まんなかに、子どもがひとり座れるほどの空きがあった。", "まんなかに、子どもひとりぶんの空き。"]],
    M: [["目を閉じる。足が勝手に段を下りた。ほどけた左の靴紐を踏まないように、そこだけ歩幅が狭い。", "足が勝手に、左の靴紐をよけて下りる。"],
      ["影と並んで歩く。低いところから一度だけ、袖を引かれた。", "低いところから、袖を引かれた。"]],
    N: [["頷くと、雑踏が遠のいた。『じゃあ、約束』。右の小指だけが熱い。", "『じゃあ、約束』。右の小指が熱い。"],
      ["黙って進む。皮一枚の下を、ひとまわり小さい靴が、裏返しについてくる。", "足の下を、小さい靴が裏返しについてくる。"]],
    O: [["ここだ、と踏みしめる。集まってきた地図のまんなかに、机がひとつ描いてあった。", "地図のまんなかに、机がひとつ。"], 0],
    O_hold: [["ここだ、と座りこむ。見上げると、天板の裏にクレヨンの星があった。", "見上げると、天板の裏にクレヨンの星。"]],
    P: [["印の上に、両足をそろえる。印のほうが、私の靴よりずっと小さい。", "印は、私の靴よりずっと小さい。"],
      ["わざと逆へ曲がる。角の先の窓に、消したはずの明かりがついていた。", "逆へ曲がると、消したはずの明かりが窓に。"]],
    Q: [["袖の糸が引かれていく。たぐり寄せた先で、誰かが左に傾いた結び目をこしらえていた。", "糸の先に、左へ傾いた結び目。"],
      ["身を引くほど、糸は締まった。見上げても、下りてきた段がもう無い。", "身を引くほど、糸が締まる。上が、もう無い。"]],
    R: [["ピンになって立つ。一歩ずれると、地図の上で、昔の家が一軒ぶん動いた。", "一歩ずれると、昔の家が一軒ぶん動く。"],
      ["輪郭をゆるめる。曇ったすりガラスに、指で描いた丸がひとつ残っていた。", "曇ったガラスに、指で描いた丸。"]],
    S: [["鏡の側から手を振る。振り返してきた影は、私の胸までしかなかった。", "振り返してきた影は、私の胸の高さ。"], 0],
    S_hold: [["目を開ける。鏡の中の私は、靴を左右あべこべに履いていた。", "鏡の私は、靴が左右あべこべだ。"]],
    T: [["吐く息が重なる。そのうちひとつだけ、寝入りばなの子どものように速い。", "ひとつだけ、寝入りばなの子どもの息。"],
      ["息を止める。かわりに部屋のどこかで、押し殺した笑い声がひとつ漏れた。", "息を止める。かわりに、忍び笑いがひとつ。"]],
    U: [["ひとりずつ、手を離していく。最後のひとりだけ、小指がほどけない。", "最後のひとりだけ、小指がほどけない。"],
      ["ほどけて退こうとすると、左利きの私に袖をつかまれた。引く力は、ちょうど同じだ。", "退こうとした袖を、左利きの私がつかむ。"]],
    V: [["脈に合わせて、街に灯が点いていく。一軒だけ、低い窓が遅れてついた。", "一軒だけ、低い窓が遅れてつく。"],
      ["線を引き直す。内側に入った街の玄関は、どれも鍵が高いところにある。", "線の内側の玄関は、どれも鍵が高い。"]],
    W: [["穴がふさがった。ふさいだのは、『おかえり』という声だった。", "穴をふさいだのは、『おかえり』の声。"],
      ["穴を抱えて下りる。腕のなかで、それが一度、寝返りを打った。", "抱えた穴が、寝返りを打つ。"]],
    X: [["進んでいる時計に足を合わせる。見る間に、靴がきつくなった。", "時計に合わせて歩く。靴がきつくなる。"], 0],
    X_hold: [["手を離すと、時計が五つ打った。子どもの帰る時刻だ。", "時計が五つ打つ。子どもの帰る時刻だ。"]],
    Y: [["舵を握る。傷のある小指が、先に向きを決めていた。", "傷のある小指が、先に舵を決めた。"],
      ["舵は握らない。下りていく先で、鍵の開く音が一度した。", "下のほうで、鍵の開く音が一度。"],
      ["舵を突き返す。受けとる手はなく、舵は波にまわされて、また私の前で止まった。", "突き返した舵が、波にまわされて戻ってくる。"]],
    Z: [0, ["足を止める。止まったのは私だけで、床のほうが先に下りていった。", "止まったのは私だけ。床が、先に下りていく。"]],
    S_soma: [["光の根もとをたどる。小さな巾着に、私の名が縫いとってあった。", "光の根もとに、名を縫った巾着。"],
      ["影のほうへ下りる。床に落ちた私の影が、膝を抱えて丸くなっている。", "影が、膝を抱えて丸くなる。"]],
    V_soma: [["物差しを手放す。いちばん上の印でも、私の胸の高さまでしかない。", "いちばん上の印でも、私の胸の高さだ。"],
      ["手の中を確かめる。握っていたのは玄関の鍵だった。もう、背伸びはいらない。", "握っていたのは、あの玄関の鍵。"]],
    Y_soma: [["足もとを連れて下りる。床下で、二度、ひと呼吸おいて一度、叩く音がした。", "床下から二度、ひと呼吸おいて、一度。"],
      ["最後の一歩を委ねる。支えていた手が、いつのまにか私の手より小さい。", "支えていた手が、私の手より小さい。"]],
    Y_reso: [["『その手、ひらいてみて』。指をほどいても、青い縁の欠けた場所がまだわかる。", "手を開いても、青い縁の欠けがわかる。"],
      ["『そこでも聞こえる？』。岸を離れた私の足もとで、水がもう一度だけ石を打った。", "足もとで、水がもう一度だけ石を打つ。"]],
    B_casc: [["割れ目を覗く。歯車の奥で、子どもの指が一本、ばねを押さえていた。", "割れ目の奥で、子どもの指がばねを押さえる。"],
      ["目を閉じて聞く。崩れる音のすきまに、茶碗を重ねる音が混じっていた。", "崩れる音に、茶碗を重ねる音が混じる。"]],
    E_casc: [["氷に手を当てる。曇った掌の形に、向こうからひとまわり小さな掌が重なった。", "氷の向こうから、小さな掌が重なる。"],
      ["凍ったまま沈む。睫毛の霜がほどけて、雨の晩の玄関の匂いがした。", "霜がほどけて、雨の晩の匂い。"]],
    H_casc: [["いちばん細いところに指が届く。糸電話の糸のように、ぴんと張っていた。", "芯は、糸電話の糸のように張っている。"],
      ["流れに運ばれる。透けた胸の向こうで、紙コップがひとつ、口をこちらに向けている。", "透けた胸の向こうに、紙コップの口。"]],
    M_casc: [["底まで響かせる。返ってきたのは、私がまだ言っていない言葉だった。", "まだ言っていない言葉が、返ってきた。"],
      ["耳から離しても、糸は震えている。向こうで誰かが、まだ話している。", "耳を離しても、糸がまだ震えている。"]],
    S_casc: [["つながったばかりの線が熱い。たどった先に、風鈴の短冊が結んであった。", "熱い線の先に、風鈴の短冊。"],
      ["線は置いていく。背後で、結び目がひとりでに締まった。やっぱり、左に傾いている。", "置いた線に、左へ傾いた結び目。"]],
    Y_casc: [["灯をぜんぶ抱えて下りる。数えると、拾った覚えのない灯がひとつ多い。", "数えると、灯がひとつ多い。"],
      ["最後の段は、思ったより低かった。子どもの歩幅に合わせてある。", "最後の段は、子どもの歩幅に合わせてある。"]],
    B_other: [["目を合わせたまま下りる。向こうの私だけが、傘を持っている。", "向こうの私だけが、傘を持っている。"],
      ["見ないふりで下りる。遅れてくる足音が、私の右足だけを真似ている。", "足音が、私の右足だけを真似る。"]],
    E_other: [["別の私を抱える。その手が、雨の晩の鍵をまだ握っていた。", "抱えた私の手に、雨の晩の鍵。"],
      ["選ばずに沈む。靴の片方だけが、知らない道の泥で汚れていた。", "靴の片方に、知らない道の泥。"]],
    H_other: [["差し出された傘を受けとる。柄のぬくもりが、私の手の形をしている。", "受けとった傘の柄が、まだ温かい。"],
      ["膜は破らない。向こう側から、曇りに丸を描く指が透けている。", "膜の向こうで、指が丸を描く。"]],
    M_other: [["窓の奥の窓の、そのまた奥。いちばん小さな灯の下で、子どもが靴を履いている。", "いちばん奥の窓で、子どもが靴を履く。"],
      ["手を振りながら沈む。無数の目のうち、ひと組だけが、机の下からこちらを見ている。", "ひと組だけ、机の下からの目がある。"]],
    S_other: [["ひと息で名前を呼ぶ。返事はひとつだけ、いちばん低いところからした。", "返事はひとつ、低いところから。"],
      ["まとめずに下りる。手をつないだ列の端が、まだ暗がりから出てこない。", "手をつないだ列の端が、まだ見えない。"]],
    Y_other: [["ひとりずつ靴を脱ぐ。残ったのは、いちばん小さな一足だった。", "残ったのは、いちばん小さな一足。"],
      ["最後の一人は決めない。誰かの手が、私の左の靴紐を結んでいる。", "誰かが、左の靴紐を結んでいる。"]],
    // 脇道は、どの部屋へも戻りうる。返事は次の部屋の景色に触れず、持ち帰ったものだけを言う。
    det_mirror: [["裏返しのまま歩く。左の靴紐が、右の足でほどけていた。", "左の靴紐が、右の足でほどける。"]],
    det_memory: [["抱えてきた記憶のなかで、誰かが玄関を開けてくれる。知らない夜なのに、鍵の音だけは知っていた。", "知らない夜なのに、鍵の音だけ知っている。"]],
    det_cothink: [["ふたりで段を下りる。段を数える声が、片方だけずいぶん幼い。", "段を数える声が、片方だけ幼い。"]],
    det_otherself: [["置いてきた私は、しゃがんで靴紐を結んでいた。最後に見えたのは、左に傾いた結び目だ。", "置いてきた私の、左に傾いた結び目。"]],
    det_scar: [["足跡をまたぐ。いちばん古いひとつは、いまの靴の半分もなかった。", "いちばん古い足跡は、靴の半分もない。"]],
    det_handoff: [["薄い声で、自分の名を言ってみる。下のほうから、もっと小さな声が言い直してくれた。", "名を言うと、小さな声が言い直す。"],
      ["手を出して待つ。返ってきたのは、小指の先のぬくもりだけだった。", "返ってきたのは、小指の先のぬくもり。"]],
    det_memlock: [["凍ったままの記録を胸に抱く。溶けた端から、クレヨンの匂いがした。", "溶けた端から、クレヨンの匂い。"],
      ["亀裂に目を寄せる。底のほうで、誰かも片目をつぶって、こちらを覗いていた。", "亀裂の底から、誰かも覗いている。"]],
    det_transparent: [["透き通った手を灯にかざす。小指の傷だけが、白く残っていた。", "透けた手に、小指の傷だけが白い。"],
      ["透明なものの奥に、像がひとつ結ぶ。膝を抱えた、小さな背中だった。", "透明の奥に、膝を抱えた小さな背中。"]],
    det_bedrock: [["固い足場に、靴音がはっきり返る。私の一歩に、軽い足音がふたつ混じった。", "私の一歩に、軽い足音がふたつ。"],
      ["一度だけ、強く踏む。足の下の暗いところから、同じ強さで、とん、と返ってきた。", "踏むと、下から、とん、と返る。"]],
    det_eightview: [["八つの面を、折り紙のように畳む。最後の折り目だけ、子どもの手の幅しかない。", "最後の折り目だけ、子どもの手の幅。"],
      ["まぶたの裏に、残像がついてくる。丸の下に、細い隙間。鍵穴の形だった。", "まぶたの裏に、鍵穴の残像。"]]
  };

  // Only an actual arrival paragraph gets a shorter walking line. When
  // revisiting, detouring or changing modes, the rendered page is authoritative.
  function landingLine(from, to, deep) {
    const lines = {
      "A>B": [null, "指でなぞった線が、指を離しても消えない。"],
      "A>B_soma": ["構造の編み目が、指の下でほどけて消える。", null],
      "B>C": ["玄関に、小さな長靴が残る。", "昔の家だ。鍵が、ずいぶん高い。"],
      "C>D": ["向こうの靴音も、一歩。", "戸の向こうの私が言う。「ただいま」"],
      "J>K": ["鎖が止んでも、問いは口の中に。", "柵の向こうから「そっちには、何がある？」"],
      "B_soma>D_soma": ["私の前に、誰かの足跡。", "床に、私の踵だけが深く残る。"],
      "D_soma>F_soma": ["手を開く。何かが落ちた。", "指を曲げる。あの重さが戻る。"],
      "F_soma>J_soma": ["波が引く。水底に、届かなかった言葉。", "言えなかった一言が、粒になって沈む。"],
      "J_soma>N_soma": ["拾わなかった手にも、火の熱。", "水底の一粒が、指の中で熱い。"],
      "N_soma>S_soma": ["火に背を向けた。影の縁が光る。", "火を鎮めた手に、淡い光が残る。"],
      "B_reso>E_reso": ["踵を上げる。爪先に水が戻る。", "格子の跡がついた指を、水がよける。"],
      "E_reso>H_reso": ["水が来た。虫が私の靴に乗る。", "葉を浮かせた隙に、虫が石へ渡る。"],
      "H_reso>M_reso": ["重ねた石の上で、コップが雨を受ける。", "枝を引く。雫がコップを鳴らす。"],
      "M_reso>S_reso": ["ひと息吹くと、コップに八つの月。", "やっぱり冷たい。唇の波が、月を八枚に割った。"],
      "S_reso>Y_reso": ["返したコップに、誰かが息を吹く。", null]
    };
    return lines[from + ">" + to]?.[deep === true ? 1 : 0];
  }

  // E90: 歩く画面の続きで、短い一行がもう言った文をくり返さない。出だしの段落のうち、まだ言っていない文の番号。
  //   [控えめな門, 深い門] それぞれに「日本語|英語」。
  const UNTOLD = {
    "B>C": ["1|1", "1|2"], "C>D": ["1|1", "13|134"], "J>K": ["1|2", "02|02"],
    "B_soma>D_soma": ["|", "1|1"], "D_soma>F_soma": ["2|2", "2|23"], "F_soma>J_soma": ["|", "|"],
    "J_soma>N_soma": ["12|12", "12|23"], "N_soma>S_soma": ["01|1", "23|23"],
    "B_reso>E_reso": ["1|1", "|"], "E_reso>H_reso": ["2|2", "13|13"], "H_reso>M_reso": ["|", "2|2"],
    "M_reso>S_reso": ["1|1", "|"], "S_reso>Y_reso": ["|", "|"]
  };
  const sentences = (t) => t.match(/[^。.!?]+[。.!?]+[”’」』)]*\s*|[^。.!?]+$/g) || [];

  // E90: 影への問いには、壁を叩く家族の合図が返ってくる。その部屋の最初の門から、同じ合図を叩き返せる（行き先も代償も元の門のまま）。
  const KNOCKED = ["壁に、同じ合図を返す。向こうで、誰かが息をのんだ。", "合図を返す。向こうで、誰かが息をのんだ。"];
  function knockBack(node) {
    const [first, ...rest] = node.choices;
    const sub = first.close ? "二度、ひと呼吸おいて、一度（戻り道 −1）" : "二度、ひと呼吸おいて、一度";
    return { ...node, choices: [{ ...first, t: "同じ合図を、壁に返す", sub, name: "叩き返す", knock: true }, ...rest] };
  }

  // E90: 五つの道は Z で一本になる。構造の道のほかは、歩いてきた道の糸を隣に置き、理屈の二行を省く。
  const WOVEN = {
    soma: "世界は巨大な織物で、私が一本の糸として織り込まれていく。隣の糸に、残り火のぬくもりがあった。",
    reso: "世界は巨大な織物で、私が一本の糸として織り込まれていく。隣の糸は、コップの縁と同じ青をしている。",
    casc: "世界は巨大な織物で、私が一本の糸として織り込まれていく。隣を、いちど切れてつながり直した糸が通る。",
    other: "世界は巨大な織物で、私が一本の糸として織り込まれていく。隣の糸は、選ばなかった私の手につながっている。"
  };
  function wovenIn(node) {
    const strand = WOVEN[state.activeTrunk];
    return !strand ? node : { ...node, lines: node.lines.filter((l) => l.who !== "danger" && l.who !== "self").map((l) => l.who === "cold" ? { ...l, t: strand } : l) };
  }

  // 岸に着いたときの動作を、この場面のコップの択だけに渡す。水音を選べば格子での記憶が残る。
  function shoreChoices(choices, arrival) {
    const returned = arrival?.from === "S_reso" && arrival.kind === "descend" && !arrival.deep;
    const keepsake = returned ? {
      ending: "空っぽの手をそっと返す。取っ手が向こうを向くところまで。昔の台所では、いつも私がそうしてもらった。",
      next: "月の欠けを自分に向けるように、手が動いた。暗がりの誰かへ、また何かを手渡しかけている。"
    } : {
      ending: "膝の上に、指で青い縁を描く。七つの字はもうおぼろげなのに、爪は同じところで小さく跳ねた。",
      next: "欠けた月を見上げる。あの一字を読んだときのように、指先が割れ目で止まった。"
    };
    return choices.map(c => c.deep ? { ...c, t: returned ? "コップを返した手の形を覚える" : c.t, keepsake } : c);
  }

  // 今夜の返事だけを持っていく。集計された訪問回数から、過去の答えを推測しない。
  function waitingScene(id, node, arrival) {
    // Aida's little paper boat crosses just one night. The two doors still
    // have their original order, costs and destinations.
    if (id === "zero") state.lantern = state.waiting?.lantern || null;
    // E90: 『灯を隠してみて。誰が迎えに来るか』に従ったら、その場で誰かが来る。
    if (id === "zero_hold" && state.promise) {
      state.promise = false;
      state.resistBeat = null;
      return { ...node, lines: [
        { who: "cold", t: "明かりを掌に閉じこめた。暗がりから、もうひとつ手が重なる。戻り道が一本、静かに閉じた。", landing: "掌の上に、もうひとつ手が重なる。\n『ほら。待っていれば、ちゃんと来る』" },
        { who: "voice", t: "『ほら。待っていれば、ちゃんと来る』" },
        { who: "n", t: "節の太い手だ。私の手が、すっぽり隠れる。指を開くと、ぬくもりだけが残っていた。下のほうで、同じ手が戸を二度叩く。" }
      ] };
    }
    if (id === "A") {
      if (state.promise && arrival?.from === "zero") {
        const under = "机の下をのぞく。誰もいない。脱いだばかりの小さな靴の中が、まだ温かい。";
        node = { ...node, lines: [{ who: "body", t: under, landing: "机の下に、小さな靴。まだ温かい。" }, ...node.lines] };
      }
      state.promise = false;
      if (arrival?.from === "zero" || arrival?.from === "zero_hold") {
        state.waiting = {
          covered: arrival.from === "zero_hold",
          clue: state.recollection?.clue
        };
      }
      state.recollection = null;
      if (state.lantern) {
        const lamp=state.lantern;
        state.lantern=null;
        const met=state.waiting && state.waiting.covered === (lamp.to==="zero_hold");
        const reply = met ? lamp.reply : state.waiting?.covered ?
          "また灯を隠した。今度は手の中で、小さな舟が光っている。" :
          "また声を返した。向こうの門から、舟が一艘、回り込んできた。";
        return { ...node, lines: [{ who:"n", t:reply, landing:reply }, ...node.lines] };
      }
    }
    const waiting = state.waiting;
    if (!waiting) return node;

    if (id === "zero") {
      state.waiting = null;
      state.promise = !!waiting.asked;
      const known = state.met.length > 2 && metBoth();   // 子どもにも大人にも、もう何度も会った夜
      const next = waiting.asked ? { ...node, fixedReply: true, lines: [
        { who: "n", t: "『まだ、見ている？』", landing: known ? "足音で、もう私だと知られている。" :
          waiting.covered ? "あの子は私の声を覚えている。" : "灯を隠したら、誰が来る？" },
        { who: "body", t: "薄明かりの中で、右の小指だけが、誰かと約束をする形に曲がっている。" },
        { who: "voice", t: known ? "『もう、どっちでもいいよ。足音で、あなただって分かるから』" :
          waiting.covered ? "『今度は、灯を隠す前に返事をして。あの子、声を覚えてるから』" : "『今度は、灯を隠してみて。誰が迎えに来るか、見えるから』" },
        { who: "n", t: "机の下で、靴の踵がふたつ、こつんと鳴った。" }
      ], choices: node.choices.map(c => c.to === "A"
        ? { ...c, t: "『ここにいるよ』と、すぐに返す", sub: "声をたどって、机の下をのぞく" } : c) }
        // 灯を隠した夜に、手の主を見ないまま帰った。その手のことから始める。
        : waiting.covered ? { ...node, lines: node.lines.map(l => l.who === "body" ?
          { ...l, t: "部屋の音が少し遠のく。掌に、節の太い手のぬくもりが残っている。", landing: "掌に、あの大きな手のぬくもり。" } :
          l.who === "voice" ? { ...l, t: "『今度は、底で振り向いて』" } : l) } : node;
      if (!state.lantern) return next;
      const t=waiting.covered ? "Aidaの紙舟が、声を返す門に浮いている。" : "Aidaの紙舟が、灯を隠す門に浮いている。";
      const landing=waiting.covered ? "声を返す門に、あの紙舟。" : "灯を隠す門に、あの紙舟。";
      const boat = waiting.asked ? { who:"n", t } : { who:"n", t, landing };
      return { ...next, lines:[next.lines[0], boat, ...next.lines.slice(1)] };
    }

    if (id === "Omega" || id === "below") {
      // 目を離して帰るのと同じ経路・消費。さらに下りても問いを残す。
      const home = node.choices.find(c => c.to === "reborn");
      if (!home) return node;
      const ask = { ...home, ask: true, name: "振り向く", ...(waiting.covered
        ? { t: "『あの手は、誰の？』と、振り向く", sub: "灯を隠した夜に来た、大きな手の主を見る" }
        : { t: "『誰を待ってたの？』と、振り向く", sub: "返事を聞いてから、部屋に戻る" }) };
      const clue = waiting.clue || "背中合わせに、誰かが座っている。私が息を止めても、もうひとつの背中がふくらんだ。";
      return { ...node, choices: [...node.choices, ask],
        lines: id === "Omega" ? [
          { who: "voice", t: "『待ってたよ』", landing: "『待ってたよ』" }, { who: "body", t: clue }, ...node.lines.slice(1)
        ] : node.lines };
    }

    if (id !== "reborn" || !arrival?.ask) return node;
    waiting.asked = true;
    // E90: 机の下の子も、大きな手も、今夜の道で見たものを持っている。構造の道では、傷と結び目がその役をする。
    const again = state.laced, proof = (waiting.covered ? {
      soma: "机の下に膝を抱えているのは私だ。節の太い手が、背丈をはかるように、私の頭にのった。",
      reso: "机の下に膝を抱えているのは私だ。節の太い手が、青い縁のコップを差し出す。欠けは、向こう側だ。",
      casc: "机の下に膝を抱えているのは私だ。節の太い手が、まだ温かい灯をひとつ、載せて差し出す。",
      other: "机の下に膝を抱えているのは私だ。節の太い手が、いちばん小さな靴をそろえて置く。"
    } : {
      soma: "机の下で、子どもが膝を抱えている。袖口が、硝子を拭いたように濡れている。",
      reso: "机の下で、子どもが膝を抱えている。青い縁のコップを、くるりと回して差し出した。欠けは、向こう側だ。",
      casc: "机の下で、子どもが膝を抱えている。糸を結び直した紙コップを、まだ耳に当てている。",
      other: "机の下で、子どもが膝を抱えている。何足も並んだ靴のなかから、いちばん小さいのを履きはじめた。"
    })[state.activeTrunk];
    state.met.push(waiting.covered ? "hand" : "child");
    if (!waiting.covered) state.laced = true;   // この子の靴紐を、もう結んでやった（訪問の数からは分からないので、開いているあいだだけ）
    // 受け答えの途中に他の観測者の走り書きが割り込まないよう、一続きの場面にする。
    return { ...node, lines: waiting.covered ? [
      { who: "voice", t: "『迎えに来るって、約束した手』" },
      { who: "n", t: proof || "机の下に膝を抱えているのは私だ。向こうから、節の太い手が伸びてくる。" },
      { who: "voice", t: "『遅くなってごめんね。こんなに大きくならないと、ここまで手が届かなかった』" },
      { who: "body", t: "その右の小指に、白い三日月。私の小指にも、同じ傷がある。向こうの傷は、皺のぶんだけ長い。" },
      { who: "self", t: "ほどけていた靴紐を、その人が結び直す。結び目は、左に傾いた。私の結び方だ。" }
    ] : [
      { who: "voice", t: "『迎えに来るって言った人』" },
      { who: "n", t: proof || "机の下で、子どもが膝を抱えている。私の声を聞くと、靴を履きはじめた。" },
      { who: "voice", t: "『大きくなったら、ここまで来られるって。もう、大きくなった？』" },
      { who: "body", t: "差し出された右の小指に、白い三日月。私にもある。六つになった夏、割れた風鈴で切った跡だ。" },
      { who: "self", t: again ? "今夜は、言われる前に靴紐を結んでやる。結び目は、やっぱり左に傾いた。" : "靴紐を結んでやる。結び目がいつも左に傾いたわけを、やっと思い出した。" }
    ] };
  }

  const metBoth = () => state.met.includes("child") && state.met.includes("hand");
  function nextNightHint() {
    const other = state.waiting?.covered ? "child" : "hand";   // 今夜とは反対の応え方をした夜に、来る人
    if (state.waiting?.asked && !state.met.includes(other) && !state.tried.includes(other)) return state.waiting.covered
      ? "すぐに応えたら、誰が来る？" : "灯を隠したら、誰が来る？";
    if (state.waiting?.covered && !state.met.includes("hand")) return "あの大きな手の主を、見ないまま帰ってきた。";
    return crossroadsSign(DATA.nodes.A.choices, state.cycle + 1, state.visits).returning;
  }

  // E90: 玄関にひとりぶんの靴しか無いわけを、先に言う。
  const WAYS_LEFT = ["戻り道は、もう一本も残っていなかった。", "残った戻り道は一本。ひとりが通れる幅しかない。", "残った戻り道は二本。並んで通るには、細すぎた。"];
  function lastFootsteps(attuned, covered, home) {
    // E90: 戻り道を三本残して帰れば、ふたりぶんの靴が玄関に並ぶ。
    if (home && !attuned) return covered
      ? "迎えに来た人と、並んで帰った。玄関に靴が二足。大きいほうの踵も、私と同じ側だけすり減っている。"
      : "手をつないで帰った。玄関に、大きい靴と小さい靴が並んでいる。結び目は、どちらも左に傾いている。";
    if (attuned) return covered
      ? "大きな手が離れた。暗がりへ手を伸ばすと、今度は私の小指に、小さな指がかかった。"
      : "見えなくなっても、つないだ小指はほどけない。暗がりを歩く足音が、ひとつずつ揃っていく。";
    return covered
      ? "玄関で靴を脱ぐ。顔を上げたときには、迎えに来た人の背丈に、私がなっていた。"
      : "手をつないで帰ったはずなのに、玄関にあるのは、小さな靴が一足きりだ。";
  }

  // ---------- slow-reveal レンダラ ----------
  // Every page scrolls by keyboard from its first line, including a return from the
  // garden. WebKit can still report the button in the just-closed dialog.
  function landOnPage() {
    const active = document.activeElement;
    // マウスや指で進んだあとも、本文から続ける（枠は出ない）。Space や PageDown でそのまま読み進められる。
    if (!active || active === document.body || active.closest("dialog:not([open])")) sceneEl.focus({ preventScroll: true });
  }

  function renderNode(id, arrival = null) {
    let node = DATA.nodes[id];
    if (!node) return;
    const instant = REDUCED || Preferences.fullText || !!Preferences.walk;
    // 周回(reborn→zero)で cycle を深める＝同じ入口でも巡るほどテキストも“通る筋”も変わる。
    if (id === (DATA.start || "zero") && state.steps > 0) {
      state.cycle += 1;
      state.legacy.cycles = state.cycle;   // 持ち越し（次周の分岐 seed に効く）
      applyCycleSkin();                    // B4: 周回が深まったら表紙スキン(--cycle-hue/pan)を取り直す
    }
    const visited = state.visits[id] || 0;
    delete state.visits[id];   // E90: 入れ直して、並びを「最後に訪ねた順」にする（保存の形は同じ）。zero より後ろが、今夜の部屋
    state.visits[id] = visited + 1;
    if (id === "zero") {
      state.attunement = Math.min(ATTUNE.carry, state.attunement || 0);
      descentEchoes.clear();
      // The guide and the ending share this night's finds. Only the tied
      // star crosses the next threshold, never the journal or a mirror key.
      state.stars={seen:new Set(),tied:null,carried:state.stars?.tied || null};
      state.whale=null;
      state.ripples=null;
    }
    // 深度∞: below は周回ごとに手続き生成（底なしの質感差）。audio も周回で色付け。
    if (id === "below") {
      state.belowLoop += 1;
      node = genBelowNode(state.belowLoop);
      Audio.setColor(state.belowLoop);
    } else {
      node = applyCycle(id, node);                             // 主要ノードも巡回/再訪で変異
    }
    if (id === "Y_reso") node = { ...node, choices: shoreChoices(node.choices, arrival) };
    if (id === "Z") node = wovenIn(node);
    if (arrival?.from === "E" && arrival.door === 0) node = knockBack(node);
    if (id === "D") state.doorOpen = arrival?.from === "C" && arrival.kind === "descend" && arrival.deep;   // 鍵を回して来たか
    if (arrival?.kind === "descend" || arrival?.from === "A") {
      const opening = arrivalOpening(arrival.from, id, arrival.deep), reply = arrival.knock ? KNOCKED : GATE_REPLIES[arrival.from]?.[arrival.door];
      if (opening && node.lines?.length) {
        // 歩く画面の短い一行のあとにも、この段落は聞かせる（whole）。表紙の記憶への返事は、それ自体が短い一行。
        const landing = landingLine(arrival.from, id, arrival.deep) || (state.recollection ? opening : undefined);
        node = { ...node, lines: [{ ...node.lines[0], t: opening, landing, whole: true, untold: UNTOLD[arrival.from + ">" + id]?.[arrival.deep ? 1 : 0] }, ...node.lines.slice(1)] };
      } else if (reply && id !== "Omega" && !state.resistBeat) {   // 公園の角を曲がった一行があれば、それが返事
        node = { ...node, lines: [{ who: "n", t: reply[0], landing: reply[1] }, ...(node.lines || [])] };
      } else if (node.lines?.length && landingLine(arrival.from, id, arrival.deep)) {   // 本文の一文目が、もう返事になっている部屋
        node = { ...node, lines: [{ ...node.lines[0], landing: landingLine(arrival.from, id, arrival.deep), whole: true }, ...node.lines.slice(1)] };
      }
    }
    state.id = id;
    showReadingPlace(node.title || "降下の途中", Hollow.places[id]?.[1]);
    state.steps++;
    if (typeof RANK[id] === "number") state.rank = RANK[id]; // 未登録ノードは直前の深さを保つ
    if (state.rank > state.legacy.maxRank) state.legacy.maxRank = state.rank; // 到達深度を持ち越す
    node = maybeForeignDrift(id, node);   // E8: 深い降下中にも稀に別の観測の痕跡が漂着（below 以外）
    node = waitingScene(id, node, arrival);
    node = StarKnot.cross(id,node,arrival);
    // 庭から来た一回だけ。別の零章に移ると音を手放す。spiral には書かない。
    if (id === "zero") {
      state.garden = state.fromGarden || null;
      state.fromGarden = null;
      state.forest = state.garden ? state.fromForest || null : null;
      state.fromForest = null;
      state.inlet = state.garden ? state.fromInlet || null : null;
      state.fromInlet = null;
      if (state.garden) {
        const above = [{ who: "body", t: state.garden.echo, landing: state.garden.echo, lamps: state.inlet?.lights }];
        const fish = GardenPath.fish[state.inlet?.koi];
        if (fish) above.push({ who: "n", t: fish.trace });
        node = { ...node, lines: [...above, ...node.lines] };
      }
    }
    witness(id, "");
    // 何にも触れず、続きも聞かずに歩いてきた夜は、問えるものが無い。鏡は黙って通す。
    if (ECHO_GATES.includes(id) && state.echoDone[id] !== state.cycle && ![...descentEchoes].some(([room, seen]) => seen && room !== id)) {
      state.echoDone[id] = state.cycle;
      node = { ...node, lines: [{ who: "cold", t: "鏡は暗いままだ。今夜のことを、まだ何も覚えていない。", landing: "鏡は暗いままだ。\n今夜のことを、まだ何も覚えていない。" }, ...node.lines] };
    }
    if (typeof node.observer === "number" && node.observer > 0) state.observer = Math.max(state.observer, node.observer);
    applyAtmosphere(node);
    Spiral.save();   // 状態確定後に spiral 層を書く＝どこで閉じても周回/認識/痕跡は残る
    sceneEl.innerHTML = "";
    setBusy(true);               // E6: reveal 中は SR 読み上げを抑制（choices 表示で解除）
    choicesEl.innerHTML = "";
    Follow.reset();              // 新ノード：追従ON・最上部から（行は下から積み上がる）
    if (instant) Follow.release(); // E42: 最初から全文を出す場合は未読の先頭から読む。
    state.node = node;           // 今夜の姿。歩く画面から本へ戻るとき、同じ門を描く
    if (Preferences.walk) Plate.hide();
    else Plate.room(id, gatesOf(node));   // E90: この頁の挿絵。択と同じ印・同じ色の門が立つ
    const myToken = ++revealToken;
    const revealMs = instant ? 0 : (34 + state.dread * 64);
    let delay = 0;

    // 抗い/戻るの結果ビート（あれば本文の先頭に差す。一度きり）。
    const lines = (state.resistBeat ? [state.resistBeat].concat(node.lines || []) : (node.lines || [])).map(Locale.line);
    state.resistBeat = null;

    const mkLine = (line) => {
      const p = document.createElement("p");
      p.className = "hz-line " + (WHO_CLASS[line.who] || "") + (line.cross ? " cross" : "") + (line.foreign ? " foreign" : "");
      p.lang = line._lang || "ja";
      if (line.landing) p.setAttribute("data-landing", tr(line.landing));
      if (line.whole) p.setAttribute("data-whole", "");
      if (line.untold) p.setAttribute("data-untold", line.untold.split("|")[p.lang === "en" ? 1 : 0]);
      if (line.knot) p.setAttribute("data-knot",line.knot);
      if (line.lamps) {
        p.className += " cove-light";
        for (let i=0; i<3; i++) if (line.lamps & (1<<i)) p.className += " lamp-" + i;
      }
      if (line.foreign) p.dataset.mark = tr(line.last ? "ほかの夜に、誰かが残した最後の一行" : "ほかの夜に、誰かが残した一行");
      else if (line.who === "scrawl") p.dataset.mark = tr("私の字で、書いてある");
      return p;
    };

    // E41: 初見の本文タップは依然無効。明示的な「全文を表示」だけが演出待ちを切り上げる。
    // E27 の既読タップも同じ一回性を共有。文字を出しても進行/認識/門の採点は進めない。
    let appended = 0;
    const offer = () => {
      readThrough(id);
      if (ECHO_GATES.includes(id) && state.echoDone[id] !== state.cycle && echoTruthAvail(id)) renderEchoChoices(node, id);
      else renderChoices(node);
    };
    if (!instant) {
      const finish = () => {
        if (myToken !== revealToken) return;   // 古いノードの残骸＝何もしない（次の張り替えで消える）
        revealToken++;                          // 予約済みの行/文字/choices タイマーを全て無効化
        clearReadingControl();
        const readingTop = readingBox().scrollTop;
        Follow.release();                       // 全文追加で未読の末尾へ飛ばさず、読んでいた位置を保つ。
        sceneEl.querySelectorAll(".ch").forEach((s) => s.classList.add("lit"));
        // E57: 1字ずつの span を素のテキストに畳む（VoiceOver 等が要素境界で1字ずつ区切るのを防ぐ・見た目同一）。
        sceneEl.querySelectorAll(".hz-line").forEach((q) => { if (q.querySelector && q.querySelector(".ch")) q.textContent = q.textContent; });
        for (let i = appended; i < lines.length; i++) {
          const p = mkLine(lines[i]);
          p.textContent = lines[i].t; p.classList.add("shown");
          sceneEl.appendChild(p);
        }
        offer();
        readingBox().scrollTop = readingTop;
      };
      armReadingControl(finish);
      // E90: 初見でも、本文に触れれば残りがすぐ出る。頁は動かないので、触れ間違えても読んでいる行を失わない。
      sceneSkipHandler = finish;
      sceneEl.addEventListener("click", sceneSkipHandler);
    }

    lines.forEach((line) => {
      const chars = [...line.t];
      const lineRevealMs = Locale.rate(line, revealMs);
      if (instant) {
        const p = mkLine(line);
        p.textContent = line.t; p.classList.add("shown");
        sceneEl.appendChild(p); Follow.stick();
        return;
      }
      window.setTimeout(() => {
        if (myToken !== revealToken) return;
        // 行は reveal の瞬間に追加する＝高さが一度に確定（リフロー1回）し、最新行が最下部になる。
        const p = mkLine(line);
        chars.forEach((ch) => {
          const s = document.createElement("span");
          s.className = "ch"; s.textContent = ch; p.appendChild(s);
        });
        sceneEl.appendChild(p);
        appended++;               // E27: 早送り時に「まだ出ていない行」から続きを描くための水位
        p.classList.add("shown");
        Follow.stick();          // 追従中のみ最新行を選択肢直上へ（ユーザーが上に居れば奪わない）
        syncReadingControl();
        // 文字の点灯は opacity のみ＝高さ不変。スクロール追従は不要（カクつき源を断つ）。
        p.querySelectorAll(".ch").forEach((s, i) => {
          window.setTimeout(() => { if (myToken === revealToken) s.classList.add("lit"); }, i * lineRevealMs);
        });
        // E57: 最後の字の点灯（遷移 ≤280ms）が終わったら span を素のテキストへ畳む＝SR が1字ずつ読まない（見た目同一）。
        window.setTimeout(() => { if (myToken === revealToken && p.isConnected) p.textContent = line.t; }, chars.length * lineRevealMs + 300);
      }, delay);
      delay += chars.length * lineRevealMs + 360 + (line.gap || 0);
    });

    const choiceDelay = Preferences.walk ? 0 : instant ? 150 : delay + 220;
    if (!Preferences.walk) landOnPage();
    window.setTimeout(() => {
      if (myToken !== revealToken) return;
      // E27: 通常到達なら早送りハンドラを畳む（choices 表示後の scene タップで二重描画しない）。
      if (sceneSkipHandler) { sceneEl.removeEventListener("click", sceneSkipHandler); sceneSkipHandler = null; }
      // E3 エコー門: 対象ノード到達かつ周回内未発火かつ真候補ありなら、通常 choices の前に門を挿す。
      offer();
    }, choiceDelay);
  }

  // E9: 初回オンボーディング（一度きり・没入を壊さない最小ヒント）。
  // 戻り道を使う門が初めて並んだところで、地の声を一行だけ。
  // 一度見たら以後ずっと出ない（hazama_onboarded_v1 で永続＝忘却しても"人"は読み方を学んだまま）。
  // spiral schema は不変（別キー・fail-open＝localStorage 不可でも boot は止まらない）。
  const ONBOARD_KEY = "hazama_onboarded_v1";
  let onboarded = (() => { try { return localStorage.getItem(ONBOARD_KEY) === "1"; } catch (e) { return false; } })();
  let onboardPending = false;   // ヒントを出した→次の選択で onboarded を確定
  function markOnboarded() { onboarded = true; onboardPending = false; try { localStorage.setItem(ONBOARD_KEY, "1"); } catch (e) {} }
  function onboardHint(node) {
    if (onboarded || state.cycle !== 0 || Preferences.walk) return;   // 歩く画面では、足もとの一行が同じことを言う
    if (state.returnPaths < 1 || !(node.choices || []).some((c) => c.close && c.kind === "descend")) return;   // 戻り道を使う門が、初めて出たところで
    onboardPending = true;
    const p = document.createElement("p");
    p.className = "hz-onboard";
    p.setAttribute("role", "note");
    p.id = "hz-hint-onboard";                // E57: 着地する択の aria-describedby で読ませる（後挿入の live 要素は読まれないことがある）
    // 印は、上の計と択の右端にあるものと同じ色で出す。
    for (const part of tr("●戻り道を一本使って下りると、◆認識がひとつ灯る。").split(/([●◆])/)) {
      if (part !== "●" && part !== "◆") { p.append(part); continue; }
      const mark = document.createElement("b");
      mark.className = part === "●" ? "way" : "seen"; mark.textContent = part;
      p.append(mark);
    }
    choicesEl.appendChild(p);    // choices の先頭＝ボタンの上
  }

  // E26: 認識◆が初めて灯った瞬間だけ、その意味を地の声で一度きり結ぶ（E9/E10 と同型・別キー・fail-open）。
  //   ゴール明示でも進捗バーでもなく、◆と"降りられる深さ"を繋ぐだけ＝道中で目的を scent する。
  const ATTUNE_GLOSS_KEY = "hazama_attune_gloss_v1";
  const FIRST_LIGHT = "認識が、ひとつ灯った。六つ灯せば、夜の終わりに、いちばん深い「核の外周」まで行ける。";
  let attuneGlossed = (() => { try { return localStorage.getItem(ATTUNE_GLOSS_KEY) === "1"; } catch (e) { return false; } })();
  function attuneGlossHint() {
    if (attuneGlossed || Preferences.walk || waysTold !== FIRST_LIGHT || Math.round(state.attunement || 0) !== 1) return;   // 認識が初めて灯った時だけ・一度きり。前の夜から持ってきた灯りでは言わない
    attuneGlossed = true;
    try { localStorage.setItem(ATTUNE_GLOSS_KEY, "1"); } catch (e) {}
    const p = document.createElement("p");
    p.className = "hz-onboard";
    p.setAttribute("role", "note");
    p.id = "hz-hint-attune";                 // E57: 同上
    p.textContent = tr(FIRST_LIGHT);
    choicesEl.appendChild(p);
  }

  // E90: 前の夜から持ってきた認識を、夜の始まりに一言だけ言う。歩く画面では足もとの一行になる。
  const carriedLine = () => state.id !== "zero" ? "" :
    ["", "前の夜の認識が、ひとつ灯っている。", "前の夜の認識が、ふたつ灯っている。", "前の夜の認識が、三つ灯っている。持ち越せるのは、三つまで。"][Math.min(ATTUNE.carry, Math.round(state.attunement || 0))];
  function carriedHint() {
    const line = carriedLine();
    if (!line) return;
    const p = document.createElement("p");
    p.className = "hz-onboard";
    p.setAttribute("role", "note");
    p.textContent = tr(line);
    choicesEl.appendChild(p);
  }

  // E36: 択の変奏バンク＝周回(cycle>=1)で択の文言が回る（原文も候補に含める＝NODE_VARIANTS と同じ流儀）。
  //   キーは `${nodeId}>${to}#${kind}` ＋ deep 択は "+"（B の C,C 対のような同 to 対を区別）。
  //   文言だけの変奏＝choice オブジェクトの機構（to/sink/dread/deep）は一切触らない。
  //   retreat は「事務連絡」でなく「誘惑」に＝帰りたくなる言葉こそ、降りる選択を choice にする。
  const CHOICE_VARIA = {
    "zero>A#descend": [
      { t: "声に応える——『まだ居たのか』", sub: "知っている声だ。対話が、また始まる" },
      { t: "短く応えて、耳を澄ます", sub: "声の下に、別の音がある" },
      { t: "『誰だ』と問い返す前に、もう下りている", sub: "身体の方が先に答えた" }
    ],
    "zero>zero_hold#retreat": [
      { t: "明かりを隠して、いつもの夜に帰るふりをする", sub: "ふりだと、知っている" },
      { t: "聞こえなかったことにする", sub: "世界は付き合ってくれる。しばらくは。" }
    ],
    "zero_hold>A#descend": [
      { t: "沈黙に負けて、声を返す", sub: "暗がりのほうも、待っていたらしい" },
      { t: "三度目の呼吸で、応える", sub: "最初からそうすると決めていた気もする" }
    ],
    "B>C#descend+": [
      { t: "継ぎ目に指をかけ、月の裏を剥がす", sub: "月の描かれ方を、見てしまう（戻り道 −1）" },
      { t: "割れ目の奥の、描き残しを探す", sub: "まだ塗られていない夜がある（戻り道 −1）" }
    ],
    "B>C#descend": [
      { t: "月には触れない。足だけ動かす", sub: "継ぎ目には触れない（戻り道は減らない）" },
      { t: "見なかった側の目で、下りる", sub: "割れ目を確かめない（戻り道は減らない）" }
    ],
    "C>B#retreat": [
      { t: "月の明るい方へ、引き返す", sub: "まだ間に合う——気がする（戻り道 −1・沈下は残る）" },
      { t: "戸を開けないまま、月の下へ戻る", sub: "確かめなければ、まだ誰でもない（戻り道 −1・沈下は残る）" }
    ],
    "D>E#descend+": [
      { t: "“これだけは自分だ”の線を、指でなぞって確かめる", sub: "触れたところから、書き換わる（戻り道 −1）" }
    ],
    "D>E#descend": [
      { t: "自分の輪郭は見ない。段だけ数える", sub: "自分の線に触れない（戻り道は減らない）" }
    ],
    "Q>R#retreat": [
      { t: "糸を噛み切って、外へ", sub: "外側の外側。もう、戻り方を思い出せない" }
    ]
  };

  // E36: 選択肢の秩序ある混沌＝周回(cycle>=1)では kind グループ内の並びが worldSeed×周回×ノードで回る。
  //   「一番上＝いつも同じ幹/読み」の習慣を崩し、多択 descend の順列（47ノード）を生かす。
  //   グループの出現順（descend→surface→retreat 等、authored の並び）は保つ＝“ある程度”のカオス。
  //   縁の二択・エコー門は別レンダラ（renderEdgeChoices/renderEchoChoices）＝対象外。ghost 扉は常に最後。
  //   初見 cycle0 は authored 順そのまま（初見不変の原則）。同一周回内は同 seed＝再訪でも並びは安定。
  //   E90: 五つの水門だけは、毎晩同じ場所に立つ。まだくぐっていない道を、色と印と場所で覚えていられる。
  //     端は水の道。手で触れるものが続き、選んだことがすぐ返ってくるので、最初の夜にいちばん入りやすい。
  const SLUICES = ["reso", "soma", "deep", "casc", "other"];
  const bySluice = (choices) => [...choices].sort((a, b) => SLUICES.indexOf(roadOf(a)) - SLUICES.indexOf(roadOf(b)));
  function orderedChoices(node) {
    const cs = (node.choices || []).filter((c) => !c.minCycle || state.cycle >= c.minCycle);
    if (state.id === "A") return bySluice(cs);
    if (state.cycle < 1 || cs.length < 2) return cs;
    // cycle 項は hashStr で拡散（worldSeed の imul 群との相殺/縞を避ける）。
    // E38: seed は「周回×ノード」だけ（worldSeed の transient 項を含めない）＝同一周回内で深く潜って
    //   maxRank が伸びた後に同ノードへ戻っても並びが変わらない・リロードでも同順。
    const rng = mulberry32((hashStr("hazama:world") ^ hashStr("order:" + state.id + ":" + state.cycle) ^ 0x0c4a05) >>> 0);
    const groups = []; const byKind = new Map();
    for (const c of cs) {
      const k = c.kind || "?";
      if (!byKind.has(k)) { byKind.set(k, []); groups.push(k); }
      byKind.get(k).push(c);
    }
    const out = [];
    for (const k of groups) {
      const arr = byKind.get(k);
      for (let i = arr.length - 1; i > 0; i--) {
        const j = Math.floor(rng() * (i + 1));
        const tmp = arr[i]; arr[i] = arr[j]; arr[j] = tmp;
      }
      for (const c of arr) out.push(c);
    }
    return out;
  }

  // E90: 門の色と印。歩く画面の門、挿絵の門、本文の択で同じものを使う（順は orderedChoices）。
  const GATE_HUES = ["#ffe399", "#92f8e4", "#ffb9ae", "#cac6ff", "#b5e2ff"];
  const GATE_MARKS = ["M12 3L13.7 10.3L21 12L13.7 13.7L12 21L10.3 13.7L3 12L10.3 10.3Z",
    "M15.6 4.2A8.2 8.2 0 1 0 19.8 15.6A6.9 6.9 0 0 1 15.6 4.2Z",
    "M4 8q4-2.6 8 0t8 0M4 12.6q4-2.6 8 0t8 0M4 17.2q4-2.6 8 0t8 0",
    "M12 5.4L19.6 18H4.4Z",
    "M8.8 5.6c5 1 5 11.8 0 12.8c-5-1-5-11.8 0-12.8M15.2 5.6c5 1 5 11.8 0 12.8c-5-1-5-11.8 0-12.8"];
  const MIRROR_MARK = "M12 3.6a7 7 0 1 0 0 14a7 7 0 0 0 0-14M12 17.6V21M8.4 9.8a4 4 0 0 1 2.9-2.9", MIRROR_SHUT = "M4 10.5q8 7.5 16 0M7.6 14.3l-1.4 2.2M12 15.7v2.7M16.4 14.3l1.4 2.2";
  const GATE_LOCK = "M8.4 11V8.2a3.6 3.6 0 0 1 7.2 0V11M6.4 11h11.2v7.600H6.4z";
  const gateHue = (i, locked) => locked ? "#acaebb" : GATE_HUES[i % GATE_HUES.length];
  function gatesOf(node) {
    const all = node.choices || [];
    const gates = orderedChoices(node).map((c) => {
      const locked = !!c.requireAttune && !isAttuned();
      const index = all.indexOf(c);
      const lamp = state.id === "zero" && state.lantern?.to === c.to ? state.lantern : null;
      return { index, glyph: index, locked, color: gateHue(index, locked), lamp };   // 並びが夜ごとに回っても、道の色と印は変わらない
    });
    sealedChoices(node).forEach(() => gates.push({ index: -1, locked: true, color: gateHue(0, true) }));
    return gates;
  }
  // まだ開かない道。開く夜の早い順。
  function sealedChoices(node) {
    return (node.choices || []).filter((c) => c.minCycle && state.cycle < c.minCycle).sort((a, b) => a.minCycle - b.minCycle);
  }
  function effectPip(kind, amount, spoken) {
    const b = document.createElement("b");
    b.className = kind; b.textContent = amount;
    b.setAttribute("role", "img"); b.setAttribute("aria-label", spoken);
    return b;
  }
  function gateMark(i, locked) {
    return `<svg class="mark" viewBox="0 0 24 24" aria-hidden="true"><path d="${locked ? GATE_LOCK : GATE_MARKS[i % GATE_MARKS.length]}"/></svg>`;
  }

  function renderChoices(node) {
    const myToken = revealToken;
    choicesEl.innerHTML = "";
    const candidates = [];
    onboardHint(node);           // E9: 初回だけ、最初の読みの岐路に一行
    attuneGlossHint();           // E26: 認識◆が初めて灯った時だけ、その意味を一行（一度きり）
    newsHint();
    carriedHint();
    // E17: 周回ゲート＝minCycle を持つ選択肢は state.cycle がその値以上のときだけ出す（周回で A に第3の幹が開く）。
    // E36: 並びは orderedChoices（周回で kind 内の順が回る）。filter は同関数内。
    orderedChoices(node).forEach((c, idx) => {
      // E19: 終端を勝ち取る＝requireAttune の選択肢（Ω を貫く）は認識が満ちるまで“見える鍵”でロック。
      //   ロック中は押せず「まだ届かない（認識 N/閾値）」を見せる＝深く読めば開くが伝わる（幹/周回と直結）。
      //   浮上は requireAttune を持たない＝常に押せる安全な帰還（失敗演出にしない）。
      const locked = c.requireAttune && !isAttuned();
      // E26: その幹が"初めて開いた"周回だけ、択に一度きりの affordance（戻ってきた者が増えた択を見落とさない）。
      const newly = c.minCycle && state.cycle === c.minCycle;
      // E36: 択の文言変奏＝周回(cycle>=1)のみ、原文含む候補から seeded pick（機構は c のまま＝表示だけ）。
      //   locked（見える鍵）は変奏しない＝鍵の文言は約束なので固定。
      let lead = c.t, sub = c.sub;
      const varia = !locked && state.cycle >= 1 && CHOICE_VARIA[state.id + ">" + c.to + "#" + (c.kind || "") + (c.deep ? "+" : "")];
      // 表紙から連れてきた記憶には、返事と次の一文が対になる。ここでは周回による言い換えを挟まない。
      if (state.recollection && state.id === "zero" && c.to === "A") {
        lead = state.recollection.reply;
        sub = "声のほうへ、ひとつ下りる";
      } else if (varia && !state.recollection && !node.fixedReply) {
        const vr = mulberry32((hashStr("hazama:world") ^ hashStr("label:" + state.id + ">" + c.to + (c.deep ? "+" : "") + ":" + state.cycle) ^ 0x1abe15) >>> 0);  // E38: 周回錨（transient 非依存）
        const pick = pickR(vr, [null].concat(varia));
        if (pick) { lead = pick.t || lead; sub = (pick.sub !== undefined) ? pick.sub : sub; }
      }
      if (c.to === "reborn" && isAttuned()) {
        sub = c.ask ? "返事を聞く。六つの灯りは、夜の終わりに使える" : "六つの灯りは、夜の終わりに使える";
      } else if (state.id === "reborn" && c.to === "zero") {
        sub = nextNightHint();
      } else if (state.id === "reborn" && state.waiting?.asked && c.terminal) {
        if (c.wager) {
          lead = "小指をつないで、核の外周へ";
          sub = "目を閉じ、観測をやめる";
        } else {
          // ふたりで帰れるのは、戻り道が三本あるときだけ。足りないなら、押す前に言う。
          sub = state.returnPaths >= WAYS_HOME ? state.waiting.covered ? "迎えの手を取って帰る" : "あの子の手を引いて帰る" :
            state.waiting.covered ? "迎えの手を取る。残った戻り道は、ふたりには足りない" : "あの子の手を引く。残った戻り道は、ふたりには足りない";
        }
      }
      // E56: 戻り道を実際に消費するかの述語を1つに＝choose は close かつ残>0 で −1、resolveResist は retreat を
      //   観測者<DEEP_LOCK かつ残>0 のときだけ −1（深部ロック／残0 は消費せず failTo へ落ちる）。表示だけ揃え、進行値は不変。
      //   E90: 中盤の「立ち止まる」は戻り道を使わない（resolveResist と同じ）。
      const isRetreat = c.kind === "retreat" && !c.terminal, depth = roomDepth();
      const turnsBack = isRetreat && !(depth >= RESIST_STRAIN && depth < DEEP_LOCK);
      const spends = isRetreat ? (turnsBack && depth < DEEP_LOCK && state.returnPaths > 0) : !!(c.close && state.returnPaths > 0);
      const lockedOut = turnsBack && !spends && state.returnPaths > 0;   // 残があるのに効かない＝深部ロック
      // Cの退路が尽きた後は、周回の言い換えも含めて「戻れる」と約束しない。
      // E90: 戻り道が無ければ、引き返しても D へ落ちる（failTo）。
      if (state.id === "C" && isRetreat && !spends) {
        lead = "戸から離れ、引き返そうとする";
        sub = "戻り道は尽きた。月の下へは、もう戻れない";
      }
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = "hz-choice " + (c.kind || "") + (locked ? " locked" : "") + (newly ? " newly" : "");
      btn.setAttribute("data-portal", String(node.choices.indexOf(c)));
      if (c.name) btn.setAttribute("data-name", c.name);   // いつもと違う動作の門は、歩く画面でもその名で呼ぶ
      if (!locked) btn.setAttribute("data-ways", spends ? "spend" : lockedOut ? "locked" :
        c.close || turnsBack ? "empty" : "keep");
      if (state.waiting && (state.id === "Omega" || state.id === "below" || state.waiting.asked)) btn.classList.add("meeting");
      if (!locked && c.kind === "retreat" && state.maxSink > 0.4) btn.classList.add("heavy");
      const road = node.choices.indexOf(c);
      btn.innerHTML = `${gateMark(road, locked)}<span class="lead"></span>${sub ? `<span class="sub"></span>` : ""}`;
      btn.style.setProperty("--beam", gateHue(road, locked));
      const spoken = (s) => Locale.english && Locale.translated(s) ? "en" : "ja";
      btn.querySelector(".lead").textContent = tr(lead);
      btn.querySelector(".lead").lang = spoken(lead);
      if (sub) {
        const label = locked ? "まだ届かない（認識 {value}/{need}）" : sub;
        const el = btn.querySelector(".sub");
        let displayed = tr(label, { value: Math.round(state.attunement || 0), need: ATTUNE.omegaThreshold });
        // E90: 代償は右の印が言う。文の終わりの（戻り道 −1）は繰り返さない。
        displayed = displayed.replace(/\s*[（(][^（()）]*(?:戻り道|[Ww]ays back)[^（()）]*[）)]$/, "");
        el.textContent = state.id === "A" ? `${tr(ROADS[roadOf(c)])}　—　${displayed}` : displayed;
        el.lang = spoken(label);
      }
      // E90: 歩く画面の門と同じく、戻り道と認識の両方を先に見せる。
      const gain = locked ? 0 : c.wager ? -ATTUNE.omegaThreshold : c.terminal ? 0 : recognitionAfter(c) - (state.attunement || 0);
      if (spends || gain) {
        const fx = document.createElement("span");
        fx.className = "fx";
        if (spends) fx.appendChild(effectPip("way", "−1", tr("戻り道 −1")));
        if (gain) {
          const amount = (gain > 0 ? "+" : "−") + Math.abs(gain), note = gain > 0 ? spareNote() : "";
          fx.appendChild(effectPip("seen", amount + note, tr("認識 {n}", { n: amount }) + note));
          if (note) fx.className += " noted";
        }
        btn.appendChild(fx);
      }
      if (!locked) btn.addEventListener("click", () => confirmThen(btn, () => choose(c)), { once: true });
      else btn.setAttribute("aria-disabled", "true");
      btn.disabled = true;                 // E14: appear タイマー前の暴発タップ防止＝reveal 中に固定位置の choices 帯を反射タップしても発火しない
      choicesEl.appendChild(btn);
      const appear = REDUCED ? 0 : 120 + idx * 150 + (c.kind === "retreat" ? state.maxSink * 800 : 0);
      candidates.push({ btn, locked, appear });
      window.setTimeout(() => {
        if (myToken !== revealToken || !choicesEl.contains(btn)) return;
        btn.classList.add("in");
      }, appear);
    });
    // 全候補を読む前に先頭だけ押せると、まだ見えない道を選ぶ機会が失われる。
    // 出現演出は保ち、最後の候補のフェード（CSS 400ms）が終わってから一斉に解放する。
    window.setTimeout(() => {
      if (myToken !== revealToken || !candidates.every(({ btn }) => choicesEl.contains(btn))) return;
      candidates.forEach(({ btn, locked }) => { if (!locked) btn.disabled = false; });
      const first = candidates.find(({ locked }) => !locked)?.btn;
      // E57: 唯一の明示ヒント（onboard／認識グロス）は着地先の択の説明として読ませる（後挿入の live 要素は読まれないことがある）。
      const hintIds = [...choicesEl.querySelectorAll("[id^='hz-hint-']")].map((h) => h.id).join(" ");
      if (first && hintIds) first.setAttribute("aria-describedby", hintIds);
      // E25: キーボード/SR/スイッチのフォーカス喪失時だけ着地させる。E57: 直前が mouse/touch なら着地しない。
      if (first && landFocus && document.activeElement === document.body) first.focus({ preventScroll: true });
      queueA11yState();            // E57: 着地の発話の後ろに進行要約を並べる（focus が live 発話を打ち切らない）
    }, candidates.length ? (REDUCED ? REDUCED_UNLOCK_MS : Math.max(...candidates.map(({ appear }) => appear)) + 400) : 0);   // E56: reduced も一拍
    // E27: 次に開く降り方を「封印された扉」として一枚だけ見せる（幹の中身は伏せる＝驚き温存・
    //   E19 の"見える鍵"イディオム）。周回の理由が初回から見える＝扉は sub の原文句で機構を語る。
    //   全幹が開いたら出ない。押せない＝aria-disabled・focus 対象外。
    const shut = sealedChoices(node), row = document.createElement("div");
    row.className = "hz-sealed";
    if (shut.length) choicesEl.appendChild(row);
    shut.forEach((sealed) => {
      const gbtn = document.createElement("button");
      gbtn.type = "button";
      gbtn.className = "hz-choice locked ghost";
      gbtn.innerHTML = `${gateMark(0, true)}<span class="lead"></span><span class="sub"></span>`;
      gbtn.querySelector(".lead").textContent = tr("——別の降り方");
      gbtn.querySelector(".sub").textContent = tr(sealed.minCycle - state.cycle > 1 ?
        "その次の夜に、開く。" : "次の夜に、開く。");
      gbtn.disabled = true;
      gbtn.setAttribute("aria-disabled", "true");
      row.appendChild(gbtn);
      const gAppear = REDUCED ? 0 : 120 + choicesEl.querySelectorAll(".hz-choice").length * 150;
      window.setTimeout(() => {
        if (myToken === revealToken && choicesEl.contains(gbtn)) gbtn.classList.add("in");
      }, gAppear);
    });
    // ボタンを積んで scene が縮んだ“後”に最新行を底へ。重なりはレイアウトで防止済み、
    // ここは「最後の行を選択肢の真上に見せる」ための追従（ユーザーが上に居れば奪わない）。
    setBusy(false);              // E6: 本文＋選択肢が出揃った＝SR は1ノードを一括で読む（進行要約は解放時＝E57）
    Follow.stick();
  }

  // E28/E40: 通常・エコー門・縁の全択に共通の確定（chosen/unchosen・140ms）。
  //   fn は一拍後に実行（REDUCED は即時＝従来）。退場は .hz-choice のみ（縁カード chip は対象外）。
  //   受理時に世代を進め、まだ出現中の他択がタイマーで再び有効になるのを防ぐ。
  function confirmThen(btn, fn, inRecord = false) {
    const here = () => (inRecord ? sceneEl : choicesEl).contains(btn);
    if (btn.disabled || !here() || choicesEl.querySelector(".chosen")) return;
    const myToken = ++revealToken;
    [choicesEl, sceneEl].forEach((el) => el.querySelectorAll(".hz-choice").forEach((b) => { if (b !== btn) b.classList.add("unchosen"); b.disabled = true; }));
    btn.classList.add("chosen");
    if (REDUCED) return fn();
    window.setTimeout(() => {
      if (myToken === revealToken && here()) fn();
    }, 140);
  }

  // エコー門に真候補（訪問済み断片）があるか＝門を出せるか。renderNode の割り込み判定に使う。
  function echoTruthAvail(id) {
    return Object.keys(ECHO_BANK).some((key) => key !== id &&
      (state.legacy.detoursSeen.includes(key) || state.visits[key]));
  }

  // E10: エコー門が初めて出る瞬間だけ、stakes を一行で示す（一度きり・地の声・永続）。
  // 結果ビートが本機構を教えるが、選ぶ前に「これは本物の記憶の門」と分かると初見の取りこぼしが減る。
  // 別キー＝spiral schema 不変・fail-open。忘却しても残す（人は一度学べばよい）。
  const ECHO_ONBOARD_KEY = "hazama_echo_onboarded_v1";
  let echoOnboarded = (() => { try { return localStorage.getItem(ECHO_ONBOARD_KEY) === "1"; } catch (e) { return false; } })();
  let echoOnboardPending = false;
  function markEchoOnboarded() { echoOnboarded = true; echoOnboardPending = false; try { localStorage.setItem(ECHO_ONBOARD_KEY, "1"); } catch (e) {} }

  // E3 エコー門: 通常 choices の代わりに、降下の記憶（断片）を真偽混合で問う。
  // 選抜・並びは worldSeed^hashStr("echo:"+id) の mulberry32 で決定論（同じ周回・状態なら同じ門）。
  // どちらの鏡も、今夜ほんとうに見たものだけを問う。偽は一度も訪ねていない場所から選び、足りない夜だけ、今夜通らなかった部屋を混ぜる。
  function renderEchoChoices(node, id) {
    const myToken = revealToken;
    const rng = mulberry32((worldSeed() ^ hashStr("echo:" + id)) >>> 0);
    const keys = Object.keys(ECHO_BANK).filter((k) => k !== id);
    // E90: 歩いているときは、部屋の物に触れて見つけた記憶があれば、その中から問う。
    const tonight = keys.filter((k) => descentEchoes.get(k));
    const touched = Preferences.walk ? tonight.filter((k) => state.stars?.seen.has(k)) : [];
    const fresh = (list) => list.filter((k) => k !== state.stars?.asked);   // 一つ目の鏡と同じことは、ほかに訊けるものがあるかぎり訊かない
    const truthPool = [fresh(touched), fresh(tonight), touched, tonight].find((list) => list.length) || [];
    if (!truthPool.length) return renderChoices(node);   // 保険: 真候補が無ければ門をスキップ
    const truthKey = truthPool[Math.floor(rng() * truthPool.length)];
    if (state.stars) state.stars.asked = truthKey;
    // 偽候補: 未訪問（visits になく detoursSeen にもない）から rng で2つ（足りなければ1つ）。
    // プールを決定論シャッフルして先頭から取る＝重複なし・プールが2未満でも自然に減る。
    // 夜を重ねて未訪問が足りなくなったら、今夜は通っていない部屋を混ぜる（問いは「今夜」と聞く）。
    // E90: 今夜の景色とよく似た一節は、借り物と呼ばない。一つ目の鏡に出た借り物も、二つ目には出さない。
    // 月で読み返した一節も、見ていないとは言わせない。今夜も出会ったなら正解にはなれる。
    const fair = (list) => list.filter((k) => k !== state.stars?.recalled && !state.stars?.lent?.includes(k)
      && !(ECHO_KIN[k] || []).some((room) => descentEchoes.has(room) || state.visits[room]));
    let falsePool = fair(keys.filter((k) => !state.visits[k] && !state.legacy.detoursSeen.includes(k)));
    if (falsePool.length < 2) falsePool = fair(keys.filter((k) => k !== "A" && !descentEchoes.has(k)));   // 五つの水門は毎晩通る。借り物とは呼ばない
    for (let i = falsePool.length - 1; i > 0; i--) { const j = Math.floor(rng() * (i + 1)); const t = falsePool[i]; falsePool[i] = falsePool[j]; falsePool[j] = t; }
    const decoys = falsePool.slice(0, 2);
    if (state.stars) state.stars.lent = [...(state.stars.lent || []), ...decoys];
    // 真偽混合をシャッフル（Fisher–Yates・決定論）。
    const frags = [{ key: truthKey, truth: true }].concat(decoys.map((k) => ({ key: k, truth: false })));
    for (let i = frags.length - 1; i > 0; i--) { const j = Math.floor(rng() * (i + 1)); const t = frags[i]; frags[i] = frags[j]; frags[j] = t; }

    // 本文の後に短い導入行を1本足す（cold＝乾いた観測。機械的説明はしない）。
    // E14: Q(rank17・観測者9・DEEP_LOCK 境界) と Z(rank26・観測者16・外殻最終・Ω 直前) の質感差。
    // Q は降下中の試問、Z は外殻の最果てでの最後の問い＝門の言葉も体感の重さを纏う。
    const intro = document.createElement("p");
    intro.className = "hz-line cold shown"; intro.setAttribute("data-aside", "");
    intro.textContent = tr(id === "Z"
      ? "——外殻の最果て。視てきたものを、ここで問う。"
      : "——降下の記憶を、指でなぞる。");
    sceneEl.appendChild(intro); Follow.stick();
    if (!echoOnboarded) {   // E10: 初回だけ、選ぶ前に stakes を一行
      echoOnboardPending = true;
      const g = document.createElement("p");
      g.className = "hz-line cold shown hz-onboard-echo"; g.setAttribute("data-aside", "");
      g.textContent = tr("——視たものだけが、ここを通る。借り物の記憶は、効かない。");
      sceneEl.appendChild(g); Follow.stick();
    }

    choicesEl.innerHTML = "";
    // E90: 択だけを見ても問いが分かるように、問いそのものを択の頭に置く。
    const ask = document.createElement("p");
    ask.className = "hz-ask"; ask.id = "hz-hint-ask";
    ask.textContent = tr("今夜、見たのはどれ？");
    const aside = document.createElement("small");
    aside.textContent = tr("合えば認識がひとつ灯り、違えばひとつ消える。思い出せなければ、いちばん下を選ぶ。");
    ask.appendChild(aside); choicesEl.appendChild(ask);
    const mk = (lead, extraClass, fn) => {
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = "hz-choice echo" + (extraClass ? " " + extraClass : "");
      btn.innerHTML = `<svg class="mark" viewBox="0 0 24 24" aria-hidden="true"><path d="${extraClass ? MIRROR_SHUT : MIRROR_MARK}"/></svg><span class="lead"></span>`;
      btn.querySelector(".lead").textContent = tr(lead);
      btn.addEventListener("click", () => confirmThen(btn, fn), { once: true });   // E28: 押下の確定感を門にも
      btn.disabled = true;                 // E14: 暴発タップ防止
      choicesEl.appendChild(btn);
      return btn;
    };
    frags.forEach((f) => {
      const fragment=Locale.english ? "“" + tr(ECHO_BANK[f.key]) + "”" : "『" + ECHO_BANK[f.key] + "』";
      const button=mk(fragment, "", () => echoResolve(node, id, f.truth, f.key));
      button.setAttribute("data-fragment",f.key);
    });
    mk(id === "Z" ? "目を閉じ、外殻に手を置く" : "目を逸らし、先へ", "echo-skip", () => echoResolve(node, id, null));
    const candidates = Array.from(choicesEl.querySelectorAll(".hz-choice"));
    candidates.forEach((b, i) =>
      window.setTimeout(() => {
        if (myToken !== revealToken || !choicesEl.contains(b)) return;
        b.classList.add("in");
      }, REDUCED ? 0 : 120 + i * 150));
    window.setTimeout(() => {
      if (myToken !== revealToken || !candidates.every((b) => choicesEl.contains(b))) return;
      candidates.forEach((b) => { b.disabled = false; });
      candidates[0]?.setAttribute("aria-describedby", ask.id);   // E90: 答えに着いたとき、何を訊かれているかも一緒に読む
      // E28: 門でも全断片を読めるようになってから focus 着地。
      if (landFocus && document.activeElement === document.body) candidates[0]?.focus({ preventScroll: true });   // E57: mouse/touch 後は着地しない
      queueA11yState();            // E57: 着地の発話の後ろに進行要約
    }, REDUCED ? REDUCED_UNLOCK_MS : 120 + (candidates.length - 1) * 150 + 400);
    setBusy(false);              // E6: 本文＋エコー門が出揃った（進行要約は解放時＝E57）
    Follow.stick();
  }

  // エコー門の結果（クリック時）: 周回内発火を記録し、真/偽/逸らしの結果ビートを sceneEl へ挿す。
  // truth===true 真 / false 偽 / null 逸らし。結果後 600ms で通常 choices（深度遷移はしない）。
  function echoResolve(node, id, truth, key) {
    if (echoOnboardPending) markEchoOnboarded();   // E10: 初回グロスを見て選んだ＝以後出さない
    state.echoDone[id] = state.cycle;
    setBusy(true);                     // E6: 結果ビート→choices が出揃うまで SR を抑制
    const myToken = ++revealToken;     // 結果ビート以降の遅延描画をこのトークンで守る
    let beat = null;
    if (truth === true) {
      state.attunement = Math.min(99, state.attunement + ATTUNE.echoGain);
      Audio.respond("recognition");
      beat = { who: "cold", t: tr("視た。") + (Locale.english ? " " : "") + tr(ECHO_REPLIES[key]) };
    } else if (truth === false) {
      state.attunement = Math.max(0, state.attunement - ATTUNE.echoSlip);
      state.dread = Math.min(1, state.dread + 0.05);
      Audio.respond("mistake");
      beat = id === "Z"
        ? { who: "danger", t: "——それは、あなたの視たものではない。鏡が、端から曇っていく。" }
        : { who: "danger", t: "——それは、あなたの視たものではない。借り物の記憶は、ここでは効かない。" };
    }
    choicesEl.innerHTML = "";
    if (landFocus) sceneEl.focus({ preventScroll: true });   // 押した門が消えても、鍵盤の居場所を頁に残す
    if (beat) {
      const p = document.createElement("p");
      p.className = "hz-line " + (WHO_CLASS[beat.who] || "") + " shown";
      p.setAttribute("data-verdict", "");
      p.textContent = tr(beat.t);
      sceneEl.appendChild(p);
      // 断片を選んだ瞬間に返事を見せる。読み返しを始めたら通常どおり追従を解除する。
      Follow.showReply();
    }
    renderAttune(); Spiral.save();
    window.setTimeout(() => { if (myToken === revealToken) renderChoices(node); }, REDUCED ? 150 : 600);
  }

  function sinkNorm() { return Math.min(1, state.sink / SINK_SCALE); }

  // 択は複写されることがあるので、同じ行き先・同じ代償の門を元の並びから探す。
  const doorOf = (c) => (DATA.nodes[state.id]?.choices || []).findIndex((x) => x.to === c.to && x.kind === c.kind && x.deep === c.deep && x.close === c.close && x.sink === c.sink && x.dread === c.dread);
  function choose(c) {
    if (onboardPending) markOnboarded();   // E9: ヒントを見て選んだ＝以後ずっと出さない
    // E90: くぐった門の名を、結末の記録に順に並べる。今夜だけのもので、保存はしない。
    const gate = c.name || Hollow.places[state.id]?.[3]?.[doorOf(c)];
    if (gate && !c.terminal) state.path.push(gate);
    if (c.kind === "retreat" && !c.terminal) return resolveResist(c);
    const previousAttunement = state.attunement || 0;
    gainRecognition(c);  // E3: 深い構造読みで育ち／表層で剥がれる
    state.sink += c.sink || 0;
    state.dread = Math.min(1, state.dread + (c.dread || 0));
    if (c.close && state.returnPaths > 0) state.returnPaths -= 1; // 戻り道は復活しない
    const memory = c.keepsake || CHOICE_MEMORIES[state.id]?.[c.deep === true ? "deep" : c.kind];
    if (memory) state.keepsake = { cycle: state.cycle, ...memory };
    const to = Route.resolve(state.id, c);   // 分岐ルーティング（表層弾き＝別ルート前進 / 周回＝別の幹）
    if (to === (DATA.start || "zero")) freshNight();   // E90: 夜の向こうから続けて潜る夜も、結末から潜る夜と同じに始まる
    if (to === "__edge") { state.wagered = !!c.wager; return renderEdge(); }   // E19: 賭け（核を貫く）かどうかを終端へ持ち越す
    const recognized = (previousAttunement < 1 && state.attunement >= 1)
      || (previousAttunement < ATTUNE.omegaThreshold && isAttuned());
    const revisited = (state.visits[to] || 0) > 0;
    renderNode(to, { from: state.id, kind: c.kind, deep: c.deep === true, ask: c.ask === true, knock: c.knock === true, door: doorOf(c) });
    // E45: 鳴らすのは状態確定後。認識の節目/再訪だけ断片が戻り、毎択を旋律にしない。
    Audio.respond(recognized ? "recognition" : revisited ? "return" : "descend");
  }

  // E90: 戻れるかどうかは、その部屋の深さで決まる。寄り道をしてきた夜も、同じ部屋では同じように戻れる。
  const roomDepth = () => DATA.nodes[state.id]?.observer || state.observer;

  // 抗う/戻るの判定。尺度は観測者数＝物語深度（単調増加で、早々に飽和する沈下より安定）。
  //  浅い (observer<RESIST_STRAIN) : 戻り道を一本使って back へ戻る。沈下は残る。尽きていれば戻れず failTo へ。
  //  中盤 (..<DEEP_LOCK)           : 立ち止まれるが、世界のほうが寄ってくる。_hold(c.to) へ・沈下が一段進む。戻り道は使わない。
  //  深部 (>=DEEP_LOCK)            : 戻れない。戻り道が残っていても効かない。failTo/c.to へ落ち、dread が跳ねる。
  function resolveResist(c) {
    const depth = roomDepth();
    const hasPath = state.returnPaths > 0;
    let target, beat = null, addSink = c.sink || 0, addDread = c.dread || 0;

    if (depth >= DEEP_LOCK || (depth < RESIST_STRAIN && !hasPath)) {
      // 失敗：世界が引き込む。戻り道は消費しない（残っていても、もう効かない＝無効化された救い）。
      state.refused += 1;
      target = c.failTo || c.to;
      const [t, landing] = GATE_REPLIES[state.id]?.[doorOf(c)] || ["——抗う手が、空を掻く。戻り道は、とうに尽きていた。", "戻り道は、とうに尽きていた。"];
      beat = c.failTo ? { who: "danger", t, landing } : null;   // _hold へ落ちる部屋は、その本文が答える
      addSink += 2; addDread += 0.06;
    } else if (depth >= RESIST_STRAIN) {
      // 抗えるが引き込まれる（_hold ノードが地の文で語るので、ここでは追いビートを足さない）
      state.resisted += 1;
      target = c.to;
      addSink += 1; addDread -= 0.03;
    } else {
      // 浅い：少し戻れる
      gainRecognition(c);
      state.returnPaths -= 1;
      if (state.id !== "zero") state.resisted += 1;   // 灯を隠すのは、引き返すこととは違う
      target = c.back || c.to;
      beat = state.id === "zero"
        ? { who: "cold", t: "——応えない。戻り道が一本だけ閉じて、掌のなかで、別の明かりがひとつ灯った。", landing: "応えない。掌のなかで、別の明かりが灯った。" }
        : { who: "cold", t: "——息を整え、来た方へ。まだ、戻れる。だが沈んだ分は、もう戻らない。", landing: "来た方へ。まだ、戻れた。" };
      addDread -= 0.06;
    }
    state.sink += addSink;
    state.dread = Math.min(1, Math.max(0, state.dread + addDread));
    state.resistBeat = beat;
    renderNode(onward(target));
    Audio.respond("resist");
  }

  // ---------- 縁（増分の終わり。沈みきり/辛うじて で分岐） ----------
  function renderEdge() {
    Preferences.walkedToEdge=!!Preferences.walk;
    Preferences.walk?.finish(true);
    const myToken = ++revealToken;
    const instant = REDUCED || Preferences.fullText;
    const attuned = isAttuned() && state.wagered;   // R2/E19: Ω は「核を賭けて貫いた(wager)」かつ認識合致の時だけ。賭けない/未達は浮上。
    const home = state.returnPaths >= WAYS_HOME;
    if (attuned) state.attunement -= ATTUNE.omegaThreshold;   // E90: 賭けた六つは、ここで手放す。残りは三つまで、次の夜へ持っていける。
    state.dread = attuned ? 1 : 0.4;
    applyAtmosphere();
    Spiral.save();   // 縁＝結末でも spiral 層を確定（閉じて去っても、次の表紙が応えられる）
    if (!attuned) {
      document.body.classList.add("surfaced");
      // E26: 浮上極では音も表層へ戻す＝深部で閉じていた lowpass を再開放（"音が戻る再認識"をコードで実体化）。
      //   Ω 側（核に在る）は深部据え置きが正。密度は観測者から（applyAtmosphere と同式）。未解禁なら Audio 側で no-op。
      Audio.update(0.16, 0.2, clamp01((state.observer - 1) / 18));
    } else document.body.classList.add("omega");   // E12: Ω 突破の専用ウォッシュ（底光で満ちる）
    Audio.breath(attuned, state.garden?.hz);   // E21: 縁の呼気（未解禁なら no-op）
    sceneEl.innerHTML = ""; choicesEl.innerHTML = "";
    const shore = Plate.show(attuned);   // E90: 歩いた地下と同じ筆の岸。描けない端末では一枚絵を置く。
    setBusy(true);               // E6: 縁の結末文＋選択が出揃うまで SR を抑制
    showEnding(attuned);
    Follow.reset();
    if (instant) Follow.release();
    landOnPage();
    const sank = state.returnPaths <= 1;
    // 帰還の極（未達）＝失敗演出にしない。光のほうへ浮上して帰る、視たものを抱えたまま。
    // E14: Ω 側(sankLines/heldLines) と対称に、浮上側も二極化＝戻り道がほぼ尽きた者（深く潜って戻った）と
    //      認識が薄いまま手前で戻った者を、同じ3行で帰さない。「視たものを抱える」骨格は両方が共有。
    // E90: 戻り道を三本残した夜だけの帰り方。連れと帰る夜（asked）は lastFootsteps が玄関を語る。
    const homeward = home && !state.waiting?.asked && [
      { who: "n", t: "残しておいた戻り道が、下から順に灯る。いちばん上の一本は、昔の家の玄関に続いていた。" },
      { who: "self", t: "小さな靴が一足、もう脱いである。奥から「おかえり」と、先に言われた。" }
    ];
    const SURFACE_LINES = isAttuned() ? [
      // E41: 届く認識を持ちながら帰る選択を「未達」と呼ばない。
      { who: "cold", t: "薄明かりの下に、もう一段ぶんの足場が見える。" },
      { who: "n", t: state.waiting?.asked ? "足を下ろしかけると、つないだ手が、上へ引いた。" : "足を下ろしかけて、やめた。上の部屋で、時計が一度だけ鳴った。" },
      ...(homeward || [{ who: "self", t: "目を開ける。薄明かりが、さっきと同じ窓にある。" }])
    ] : homeward ? [
      { who: "cold", t: "足もとに手を伸ばす。底には、まだ指が届かない。" }, ...homeward
    ] : sank ? [
      // 深く潜って戻り道がほぼ尽きた者：核には届かず、しかし深部の手触りを抱えて帰る。
      { who: "cold", t: "足もとに手を伸ばす。底には、まだ指が届かない。" },
      { who: "n", t: "肩をすぼめて細い明かりを抜ける。部屋の空気が頬に触れた。" },
      { who: "self", t: "目を開ける。薄明かりが、さっきと同じ窓にある。" }
    ] : [
      // まだ浅く戻った者：失敗ではない、ここから先は別の周回で。
      { who: "cold", t: "足もとに手を伸ばす。底には、まだ指が届かない。" },
      { who: "n", t: "頭の上で床板がひとつ鳴る。いつも椅子を引く場所だ。" },
      { who: "self", t: "その音のほうへ浮かぶ。膝に薄明かりが落ちて、ようやく目を開けた。" }
    ];
    const memory = state.keepsake && state.keepsake.cycle === state.cycle ? state.keepsake : null;
    // E90: 約束した人と核まで下りた夜は、底のことをふたりで話す。
    const kept = home ? [{ who: "n", t: "振り向けば、残しておいた戻り道が、上までずっと灯っている。" }] : [];
    const deepest = !state.waiting?.asked ? (sank ? DATA.edge.sankLines : DATA.edge.heldLines) : state.waiting.covered ? [
      { who: "self", t: "『ここが、いちばん底？』と訊くと、大きな手の人は首を振った。" },
      { who: "cold", t: "床は、最後まで無い。爪先の向こうで、暗がりが静かに続いている。" },
      { who: "voice", t: "『名前は、つけないでおこう。また来られるように』" }, ...kept
    ] : [
      { who: "voice", t: "『ここが、いちばん底？』" },
      { who: "self", t: "首を振る。床は、最後まで無い。爪先の向こうで、暗がりが静かに続いている。" },
      { who: "voice", t: "『じゃあ、名前はつけないでおこう。また来られるように』" }, ...kept
    ];
    const outcome = attuned ? deepest : SURFACE_LINES;
    const ending = memory ? [{ who: "self", t: memory.ending }, ...outcome] : [...outcome];
    if (attuned) ending.unshift({ who: "n", t: "灯った六つを、ひとつずつ手放す。最後のひとつが消えると、暗がりのほうが、私の形をしていた。" });
    if (state.waiting?.asked) {
      if (!attuned && !home) ending.push({ who: "n", t: WAYS_LEFT[state.returnPaths] });
      ending.push({ who: "self", t: lastFootsteps(attuned, state.waiting.covered, home) });
    }
    const lines = ending.map(Locale.line);
    let delay = shore && !instant ? 1100 : 0;   // E90: 門の光が引いて、岸が見えてから一行目
    let appended = 0;
    const revealMs = instant ? 0 : 52;
    const appendLine = (line) => {
      const p = document.createElement("p");
      p.className = "hz-line " + (WHO_CLASS[line.who] || "") + " shown";
      p.textContent = line.t;
      p.lang = line._lang || "ja";
      sceneEl.appendChild(p);
      appended++;
      Follow.stick();
    };
    (lines || []).forEach((line) => {
      if (instant) {
        appendLine(line);
        return;
      }
      window.setTimeout(() => {
        if (myToken !== revealToken) return;
        appendLine(line);
      }, delay);
      delay += [...line.t].length * Locale.rate(line, revealMs) + 520 + (line.gap || 0);
    });
    window.setTimeout(() => {
      if (myToken !== revealToken) return;
      renderEndingRecord(attuned, memory);
    }, delay + 400);
    if (!instant) armReadingControl(() => {
      if (myToken !== revealToken) return;
      revealToken++;
      clearReadingControl();
      const readingTop = readingBox().scrollTop;
      Follow.release();
      for (let i = appended; i < (lines || []).length; i++) appendLine(lines[i]);
      renderEndingRecord(attuned, memory);
      readingBox().scrollTop = readingTop;
    });
  }

  // E90: 結末で名前の出る五つの道を、選ぶときにも同じ名で呼ぶ。
  const ROADS = { deep: "構造の道", soma: "身体の道", reso: "流れの道", casc: "崩壊の道", other: "並行の道" };
  const roadOf = (c) => c.trunk || (c.kind === "surface" ? "soma" : "deep");

  function endingReflection(attuned) {
    const route = { soma: "身体", reso: "流れ", casc: "崩壊", other: "並行" }[state.activeTrunk] || "構造";
    const lit = Math.round(state.attunement || 0), together = !!state.waiting?.asked, kept = !attuned || lit < 1 ? "" :
      tr(["残ったひとつは、次の夜へ持っていける。", "残ったふたつは、次の夜へ持っていける。", "残った三つは、次の夜へ持っていける。", "残ったうちの三つは、次の夜へ持っていける。"][Math.min(4, lit) - 1]);
    if (Locale.english) {
      const down = `I followed the ${tr(route)} path`;
      if (attuned) return `${down} as far as the core’s edge. I let go of six lights, ${together ? "and we looked together into the dark that has no floor" : "and chose to stop watching there"}. ${kept}`.trim();
      if (isAttuned()) return `${down} and came home with enough light to reach the core’s edge. I could have gone on. I chose to turn back. Three of the lights can go with me into the next night.`;
      if (lit < 1) return `${down} and brought no lights home. One comes on each time I spend a way back to go deeper.`;
      return `${down} and came back to the surface. ` + (lit > ATTUNE.carry ? `Three of the ${lit === 4 ? "four" : "five"} lights I hold can go with me into the next night.` :
        `The ${["one light", "two lights", "three lights"][lit - 1]} I hold can go with me into the next night.`) + " It takes six to reach the core’s edge.";
    }
    if (attuned) return `${route}の道を下りて、核の外周へ届いた。灯した六つを手放して、${together ? "床の無い暗がりを、ふたりで見てきた。" : "そこで観測をやめることを選んだ。"}${kept}`;
    if (isAttuned()) return `${route}の道を下りて、核の外周へ届くだけの灯りを抱えたまま帰った。行けるところで、引き返すことを選んだ。灯りのうち三つは、次の夜へ持っていける。`;
    if (lit < 1) return `${route}の道を下りて、灯りをひとつも持たずに帰ってきた。戻り道を使って下りると、灯りがひとつ点く。`;
    return `${route}の道を下りて、水面へ帰った。` + (lit > ATTUNE.carry ? `灯っている${lit === 4 ? "四つ" : "五つ"}のうち、三つを次の夜へ持っていける。` :
      `灯っている${["ひとつ", "ふたつ", "三つ"][lit - 1]}は、次の夜へ持っていける。`) + "核の外周へは、六つ要る。";
  }

  function renderEndingRecord(attuned, memory) {
    const reflection = document.createElement("p");
    reflection.className = "hz-line shown hz-edge-reflection";
    reflection.textContent = endingReflection(attuned);
    const record = document.createElement("details");
    record.className = "hz-edge-record";
    const summary = document.createElement("summary");
    summary.textContent = tr("降下と記憶の記録");
    record.appendChild(summary);
    sceneEl.appendChild(edgeGates());
    (memory ? record : sceneEl).appendChild(reflection);
    // E90: 記録は、読める言葉の表にする。使わなかった項目（抗い・戻れなさ）は出さない。
    const facts = document.createElement("dl"), trunk = state.activeTrunk || "deep", roads = DATA.nodes.A.choices;
    const turned = state.resisted + state.refused, times = (n) => tr(["", "1回", "2回"][n] || "{n}回", { n });
    // くぐった門の名を、順に。下り続けた夜は、同じ門をひとつにまとめる。
    const trail = document.createElement("span"), steps = [];
    trail.className = "hz-way";
    state.path.forEach((name) => { if (steps.at(-1)?.name === name) steps.at(-1).n++; else steps.push({ name, n: 1 }); });
    steps.forEach(({ name, n }, i) => {
      const step = document.createElement("i");
      step.textContent = tr(name) + (n > 1 ? ` ×${n}` : "");
      if (i) trail.append(" → ");
      trail.appendChild(step);
    });
    [["今夜の道", steps.length && trail],
      ["降り方", tr("{gate}（{road}）", { gate: tr(Hollow.places.A[3][roads.findIndex((c) => roadOf(c) === trunk)]), road: tr(ROADS[trunk]) })],
      ["結末", tr(attuned ? "核の外周に到達" : "浮上 — 表層へ帰る")],
      ["認識", attuned ? tr("六つを手放した") : isAttuned() ? tr("{n}（六つで核の外周へ）", { n: Math.round(state.attunement) }) : `${Math.round(state.attunement || 0)} / ${ATTUNE.omegaThreshold}`],
      ["残った戻り道", `${state.returnPaths} / ${RETURN_PATHS_START}` + (attuned ? "" : "　" + tr(state.returnPaths >= WAYS_HOME ? "三本以上残したので、玄関のようすが変わった" : "三本以上残して帰ると、玄関のようすが変わる"))],
      ["歩いた部屋", trunk === "deep" && [...LADDER]],
      ["引き返そうとした", turned && (!state.refused ? times(turned) :
        tr(state.refused === turned ? "{all}（戻れなかった）" : "{all}（うち{vain}は、効かなかった）", { all: times(turned), vain: times(state.refused) }))],
      ["夜", tr("{n}夜目", { n: state.cycle + 1 })]
    ].forEach(([name, value]) => {
      if (!value) return;
      const term = document.createElement("dt"), fact = document.createElement("dd");
      term.textContent = tr(name);
      if (Array.isArray(value)) {   // A から Z まで。訪ねた部屋の字だけが灯る
        const been = value.filter((id) => state.visits[id]), row = document.createElement("span");
        row.className = "hz-rooms"; row.setAttribute("aria-hidden", "true");
        value.forEach((id) => { const letter = document.createElement("i"); letter.textContent = id; letter.toggleAttribute("data-on", been.includes(id)); row.appendChild(letter); });
        fact.textContent = `${been.length} / ${value.length}`; fact.appendChild(row);
      } else if (value.nodeType) fact.appendChild(value);
      else fact.textContent = value;
      facts.append(term, fact);
    });
    record.appendChild(facts);
    sceneEl.appendChild(record);
    if (Spiral.blocked) {
      const lost = document.createElement("p");
      lost.className = "hz-line shown hz-edge-lost";
      lost.textContent = tr(Spiral.blocked === "tab" ? "別のタブで記録が変わったため、この夜は記録に残りません。" : "このブラウザに、この夜の記録を残せませんでした。");
      sceneEl.appendChild(lost);
    }
    const more = document.createElement("p");
    more.className = "hz-line hz-edge-more";
    more.textContent = tr(!Spiral.blocked && lastVisited(["zero", ...RECOLLECTIONS.map((m) => m.id)]) !== "zero" ? "今夜は、ここまででもいい。次に開くと、表紙の月が今夜を覚えている。" : "今夜は、ここまででもいい。まぶたを閉じても、あの薄明かりは残る。");
    sceneEl.appendChild(more); more.classList.add("shown");
    renderEdgeChoices(attuned, record);
    Follow.stick();
  }

  // E90: 五つの水門のうち、今夜くぐった門・前にくぐった門・次の夜に開く門。まだ先の門は名を伏せる。
  function edgeGates() {
    const names = Hollow.places.A[3], marks = StarKnot.gates;
    const box = document.createElement("div");
    box.className = "hz-gates";
    const list = document.createElement("ol");
    list.setAttribute("aria-label", tr("五つの水門"));
    const roads = DATA.nodes.A.choices;
    bySluice(roads).forEach((c) => {
      const trunk = roadOf(c), i = roads.indexOf(c);
      const ahead = (c.minCycle || 0) - state.cycle;
      const mode = trunk === (state.activeTrunk || "deep") ? "tonight" : ahead > 1 ? "veiled" : ahead === 1 ? "next" : state.visits[c.to] ? "known" : "open";
      const item = document.createElement("li");
      item.dataset.gate = mode;
      const svg = document.createElementNS("http://www.w3.org/2000/svg", "svg"), path = document.createElementNS("http://www.w3.org/2000/svg", "path");
      svg.setAttribute("viewBox", "0 0 28 28"); svg.setAttribute("aria-hidden", "true");
      path.setAttribute("d", marks[i]); svg.appendChild(path);
      const name = document.createElement("span"), note = document.createElement("small");
      name.textContent = mode === "veiled" ? "？" : tr(names[i]);
      note.textContent = tr({ tonight: "今夜の門", known: "くぐった門", open: "まだの門", next: "次の夜から", veiled: "夜を重ねて" }[mode]);
      item.append(svg, name, note);
      list.appendChild(item);
    });
    box.appendChild(list);
    if (![...list.children].some((item) => /open|next|veiled/.test(item.dataset.gate))) {
      const all = document.createElement("p");
      all.textContent = tr("五つの道を、すべて下りた。");
      box.appendChild(all);
    }
    return box;
  }

  // 縁では「もう一度沈む」「庭へ帰る」を先に。記憶の消去は画像保存と同じ下段で確認を挟む。
  // 周回は restart でなく再降下で深まる＝spiral 層（周回/認識/痕跡）は、忘れない限り消えない。
  function renderEdgeChoices(attuned, record) {
    const myToken = revealToken;
    choicesEl.innerHTML = "";
    const mk = (kind, lead, sub, fn, needsConfirmation = false, parent = choicesEl) => {
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = "hz-choice " + kind;
      btn.disabled = true; // E48: 結末も出現前の入力を受けない。通常/エコー門と同じ保護。
      btn.innerHTML = `<span class="lead"></span><span class="sub"></span>`;
      btn.querySelector(".lead").textContent = tr(lead);
      btn.querySelector(".sub").textContent = tr(sub);
      btn.addEventListener("click", () => needsConfirmation ? ForgetGuard.ask(btn) : confirmThen(btn, fn), { once: !needsConfirmation });
      if (needsConfirmation) {
        btn.setAttribute("aria-haspopup", "dialog");
        btn.setAttribute("aria-controls", "forget-dialog");
      }
      parent.appendChild(btn);
      return btn;
    };
    const dive = mk("descend", "もう一度、沈む", nextNightHint(), descendAgain);
    const surface = document.createElement("button");
    surface.type = "button"; surface.className = "hz-chip path-return"; surface.disabled = true;
    surface.setAttribute("aria-haspopup", "dialog");
    surface.setAttribute("aria-controls", "passage");
    surface.textContent = tr("庭へ帰る");
    const rest = document.createElement("small");
    rest.textContent = tr("水の音で、ひと休み");
    surface.appendChild(rest);
    surface.addEventListener("click", () => {
      if (myToken !== revealToken || dive.disabled) return;
      Passage.open({ attuned, dive, surface });
    });
    if (Passage) choicesEl.appendChild(surface);
    const knot = state.stars?.seen.size ? StarKnot.offer(surface) : null;
    // E90: 音・設定と同じ列に、結末のあいだだけ置く。
    const chip = $("edge-share");
    if (chip) {
      chip.hidden = false;
      chip.textContent = tr("画像で残す");
      chip.onclick = () => EdgeCard.share(attuned, chip);
    }
    // E90: 消去は記録と同じ引き出しの中へ。次の一歩（沈む／帰る）と並べない。
    const forget = mk("retreat", "すべて忘れる",
      "夜の数も、認識も、記憶も消す。次は、初めてになる", forgetAll, true, record);
    const candidates = [dive, forget];
    candidates.forEach((b, i) =>
      window.setTimeout(() => {
        if (myToken !== revealToken || !choicesEl.contains(dive)) return;
        b.classList.add("in");
      }, REDUCED ? 0 : 200 + i * 160));
    window.setTimeout(() => {
      if (myToken !== revealToken || !choicesEl.contains(dive)) return;
      candidates.forEach((b) => { b.disabled = false; });
      surface.disabled = false;
      if(knot)knot.disabled=false;
      // E28: 縁（終端）でも二択を読める状態で focus 着地。
      if (landFocus && document.activeElement === document.body) candidates[0]?.focus({ preventScroll: true });   // E57: mouse/touch 後は着地しない
      queueA11yState();            // E57: 着地の発話の後ろに進行要約
    }, REDUCED ? REDUCED_UNLOCK_MS : 200 + (candidates.length - 1) * 160 + 400);
    setBusy(false);              // E6: 縁が出揃った（進行要約は解放時＝E57）
    Follow.stick();
  }

  // E44: 忘却は二段階。確認を開くだけ/取り消しでは択も記憶も確定させない。
  const ForgetGuard = (() => {
    const dialog = $("forget-dialog");
    let pending = null;
    const current = (request) => request && request.token === revealToken &&
      (choicesEl.contains(request.button) || sceneEl.contains(request.button)) && !request.button.disabled && !choicesEl.querySelector(".chosen");
    if (dialog) {
      dialog.addEventListener("cancel", () => { dialog.returnValue = "cancel"; });
      dialog.addEventListener("close", () => {
        const request = pending;
        pending = null;
        if (!current(request)) return; // 古い結末の確認で、新しい周回の記憶を消さない。
        if (dialog.returnValue === "forget") confirmThen(request.button, forgetAll, sceneEl.contains(request.button));
        else request.button.focus({ preventScroll: true });
      });
    }
    function ask(button) {
      const request = { button, token: revealToken };
      if (!current(request) || !dialog || dialog.open || pending || typeof dialog.showModal !== "function") return;
      pending = request;
      dialog.returnValue = "cancel"; // Escや再表示で、前回の破棄回答を再利用しない。
      try { dialog.showModal(); }
      catch (_) { pending = null; } // 確認を開けない場合も記憶は消さない。
    }
    return { ask };
  })();

  // 夜の始まり: transient（沈下/圧/戻り道/観測者/抗い）は新しく、spiral 層は保つ。
  function freshNight() {
    state.sink = 0; state.dread = 0; state.returnPaths = RETURN_PATHS_START;
    state.maxSink = 0; state.observer = 1; state.resisted = 0; state.refused = 0;
    state.resistBeat = null; state.rank = 0; state.rejoin = null; state.echoDone = {}; state.activeTrunk = null; state.wagered = false;
    state.tonight = null; state.promise = false; state.path = [];
    lastPhase = "surface";   // A4: 再降下のたびに最初の深い跨ぎがまた句読点を打てる
  }
  // 再降下: steps を保つ＝renderNode(zero) が周回を一つ深める（in-session の reborn→zero と同じ経路）。
  function descendAgain() {
    revealToken++;
    state.id = null; freshNight();
    // E56: 終端のウォッシュ（surfaced/omega）はビートの間は保ち、零章の描画と同じタスクで外す。
    // E15: 縁の再降下に「沈む側」の句読点を一拍。forgetAll（破断＝glitchHit＋遅延 restart）と対の儀式＝
    //   E14 のコメントが約束しながら未実装だった「もう一度沈む＝Audio.pulseOnce」を、ここで実装として満たす。
    //   in-story の reborn→zero（choose 経由で pulseOnce(1) が鳴る）と同じ降下脈を、縁からの再降下にも通す。
    //   周回深化は reborn 本文（「一段、上書きされて…」）＋縁カード「周回: N」が既に2度語る＝ここでは数値も
    //   「深まる」も再宣言しない＝現象だけの cold 一行。forgetAll と同じ append→遅延 renderNode の生存パターン
    //   （ビートは遅延中だけ縁に残り、renderNode の sceneEl 初期化で零章へ切り替わる）。reduced-motion 安全。
    choicesEl.innerHTML = "";              // 「もう一度沈む / すべて忘れる / 縁を画像で残す」を消す＝選択は確定
    const p = document.createElement("p");
    p.className = "hz-line cold shown";
    p.textContent = tr("——足の下で、床がほどける。もう一度、沈む。");
    sceneEl.appendChild(p); Follow.showReply();
    Audio.pulseOnce(1);                    // 沈む脈（未解禁なら no-op）＝reborn→zero と同じ降下音
    const myToken = revealToken;
    window.setTimeout(() => {
      if (myToken !== revealToken) return;   // E56: 遅延中に別経路の描画が入ったら割り込まない
      document.body.classList.remove("surfaced", "omega");
      Plate.hide();
      // The garden has its own two ways in. Direct re-entry keeps the mode
      // used at the end of the previous descent.
      if(!state.fromGarden && Preferences.walkedToEdge && Preferences.canWalk)DepthWalk.begin();
      renderNode(DATA.start || "zero");
    }, REDUCED ? 400 : 1400);
  }

  // E14: 「すべて忘れる」はゲーム内最大の不可逆操作（hazama_spiral_v1 削除＝周回/認識/痕跡 全消去）。
  // 縁の他方（「もう一度沈む」＝Audio.pulseOnce）と対称の重みを持たせる＝忘却の破断を視覚＋音で一拍。
  // REDUCED でも壊れない（即時挿入＋短い待ち）。Hazama の cold ビート文体（——で開始・現象だけ）。
  function forgetAll() {
    Spiral.wipe();
    clearRun();                            // E57: 消去と同期で state も初期化（遅延 restart が世代で飛んでも記憶を書き戻さない）
    revealToken++;                         // 縁で進んでいた reveal の余韻を断つ
    choicesEl.innerHTML = "";              // 「縁から、もう一度沈む / すべて忘れる」を消す＝選択は確定
    const p = document.createElement("p");
    p.className = "hz-line cold shown";
    p.textContent = tr("——消えた。沈んだ夜も、認識も、残した痕も。次は、初めてになる。");
    sceneEl.appendChild(p); Follow.showReply();
    Audio.glitchHit(0.6);                  // 忘却の破断音（未解禁なら no-op）
    const myToken = revealToken;
    window.setTimeout(() => { if (myToken === revealToken) restart(); }, REDUCED ? 400 : 1400);   // E56: 世代チェック
  }

  // ---------- 沈下連動 inline Web Audio（Hazama内製・music-stack非依存） ----------
  // 設計: 深いほど 低く・暗く・密に・広く。
  //  - 倍音(partials)は深度で開花（bloom）＝密度が増す。最深部で不協和な層が薄く立つ＝威圧。
  //  - 共有LFO が detune を揺らす＝うねり/厚み（深いほど深い）。
  //  - 合成IR の convolver で"空間/沈降の残響"。wet は深いほど増える。
  //  - 圧(dread)で鼓動が速く・重く。core は描かない＝音でも"解決音"は鳴らさない。
  //  - below 周回ごとに setColor(seed) で detune/うねりを微妙にずらす＝底なしの質感差。
  const Audio = (() => {
    // E46: reduced DATA, not external runtime code. MaleCNS v1.0, CC BY 4.0.
    // Credit: FlyEM/HHMI Janelia, Cambridge, MRC LMB, Google Research.
    // Extraction: Denis Shiryaev / DesktopFly; distribution: Apolotary / Fly Lab.
    // See docs/FLY-CIRCUIT-CREDITS.md and scripts/project-fly-circuit.mjs.
    // Rows = target populations, columns = source populations. Measured graph
    // projected to 10 groups; signs, dynamics, stimulus and sound mapping are models.
    const FLY_ROWS = [
      [0.232941,0,-0.008889,0,0,0,0,0,0,0],
      [0.000511,0.021143,-0.067733,0.558812,0,0,0,0,0,0],
      [0.054095,0.028971,-0.137912,0.000621,0,-0.000029,0,0,-0.000028,-0.000031],
      [0.067005,0.07445,-0.150755,0.07644,0,0,0,0,-0.000346,0],
      [0.00081,0.001295,-0.256012,0.000291,0,0,0,0,0,0],
      [0.007701,0.001648,-0.239283,0.000365,0,-0.000158,0,0,0,0],
      [0.033215,0.00269,-0.216899,0.000333,0,0,-0.000046,0,0,0],
      [0.01859,0.003294,-0.160086,0.000623,0,0,0,-0.000208,0,0],
      [0.02851,0.002536,-0.153165,0.000265,0,0,0,0,-0.000061,0],
      [0.005461,0.002072,-0.07916,0.000097,0,0,0,0,0,-0.029161]
    ];
    const CIRCUIT_NEUTRAL = Object.freeze({ tick: 0, activity: 0, adaptation: 0, texture: 0, spacing: 0, wear: 0 });
    function createFlyCircuit(seed = 0, connected = true) {
      const cells = new Float64Array(10), fatigue = new Float64Array(10), next = new Float64Array(10);
      let randomState = seed >>> 0, tick = 0, stimulus = 0, frame = CIRCUIT_NEUTRAL;
      const unit = value => Number.isFinite(value) ? Math.max(0, Math.min(1, value)) : 0;
      const signed = value => Math.max(-1, Math.min(1, value));
      function reset(value = seed) {
        randomState = value >>> 0; tick = stimulus = 0;
        cells.fill(0); fatigue.fill(0); next.fill(0); frame = CIRCUIT_NEUTRAL;
        return frame;
      }
      function excite(cue) {
        const amount = { enter: .35, descend: .28, recognition: .8, return: .45, resist: 1 }[cue];
        if (amount !== undefined) stimulus = Math.max(stimulus, amount);
      }
      function step(input = {}) {
        input = input && typeof input === "object" ? input : {};
        const depth = unit(input.depth), dread = unit(input.dread), density = unit(input.density);
        tick = (tick + 1) % 1000000000; // Bound even a very long foreground session.
        for (let to = 0; to < 10; to++) {
          let recurrent = 0;
          if (connected) for (let from = 0; from < 10; from++) recurrent += FLY_ROWS[to][from] * cells[from];
          randomState = (Math.imul(randomState, 1664525) + 1013904223) >>> 0;
          const noise = (randomState / 4294967296 - .5) * .03;
          // Artificial environment, not measured sensation or physiological time.
          const drive = to === 0 ? .12 + dread * .28 + density * .10 + stimulus * .5
            : to === 1 ? .1 + depth * .18 + stimulus * .35 : .12;
          const target = unit(.5 + .5 * Math.tanh(2.4 * recurrent + drive + noise - fatigue[to] * .6 - .7));
          next[to] = unit(cells[to] + (target - cells[to]) * .16);
        }
        cells.set(next);
        let activity = 0, adaptation = 0;
        for (let i = 0; i < 10; i++) {
          fatigue[i] = unit(fatigue[i] + (cells[i] - fatigue[i]) * .006);
          if (i >= 4) { activity += cells[i] / 6; adaptation += fatigue[i] / 6; }
        }
        stimulus *= .90;
        // Output calibration is authored. No gain boost, pitches or decisions are learned.
        frame = Object.freeze({ tick, activity, adaptation,
          texture: signed((activity - .20) * 8),
          spacing: signed((cells[4] + cells[6] + cells[8] - cells[5] - cells[7] - cells[9]) * 35),
          wear: unit(adaptation * 2) });
        return frame;
      }
      return Object.freeze({ reset, excite, step, clearStimulus: () => { stimulus = 0; }, get frame() { return frame; } });
    }
    // End of pure circuit: no timer, audio, network, storage or game state ownership.
    const circuit = createFlyCircuit();
    let circuitEnabled = !REDUCED, nextBeatAt = 0;
    let ctx = null, master = null, compressor = null, outputVolume = null, filter = null, dryGain = null, conv = null, wetGain = null;
    let volume = 1; // 圧で変動するmasterとは別の最終音量。既定1＝従来の音を変えない。
    let lfo = null, lfoGain = null, drones = [], pulseTimer = null, on = false, playing = false;
    let suspendedByVisibility = false;
    let audioEpoch = 0, onChange = () => {};
    const transients = new Set(); // E45: scheduled/fading voicesも含めて上限・停止を一元化。
    let inGarden = false;
    let responseStep = 0;
    let atEdge = false, hushUntil = 0, cutGoal = 1700, paced = 0, heart = 0;   // E90: 結末の静けさ／ノイズを控える時刻／フィルタの目標／心拍の基準と拍数
    // depth=深度(rank/沈下の濃い方・0..1) / dread=圧(0..1) / density=観測者の多声(0..1)。
    // depth.html のリアクティブ設計（深さ→音域/cutoff/残響、多声→密度、圧→不協和/鼓動）を
    // 同一document の内製エンジンへ畳み込んだ信号。menace=浅は馴染む/深で威圧。
    let cur = { depth: 0, dread: 0, density: 0 }, colorSeed = 0, baseCents = 0;
    let axisCents = 0, axisCut = 0, axisWobble = 0;   // E21: 幹ごとの音の軸色オフセット（fail-safe=0=従来の地）
    const supported = () => !!(window.AudioContext || window.webkitAudioContext);
    // E31: desktopの既存音は維持し、coarse pointerだけ持続音/IR budgetを下げる。
    // E90: reduced-motionは揺れと心拍だけを止め、動かない地の音は残す。
    //   指で触る端末は小さなスピーカーで聞こえる倍音を選び、一オクターブ上げる（small）。
    const AUDIO_BUDGETS = Object.freeze({
      full:   Object.freeze({ partials: 6, impulseSeconds: 2.8, wetScale: 1, pulse: true, transients: 24 }),
      light:  Object.freeze({ partials: 5, impulseSeconds: 0.8, wetScale: 0.45, pulse: true, transients: 12 }),
      static: Object.freeze({ partials: 5, impulseSeconds: 0, wetScale: 0, pulse: false, transients: 8 })
    });
    const small = !!window.matchMedia && window.matchMedia("(pointer: coarse)").matches;
    const audioTier = REDUCED ? "static" : small ? "light" : "full";
    const audioBudget = AUDIO_BUDGETS[audioTier];

    // 倍音: ratio=基音比, base=常時gain, bloom=深度で開く量, diss=不協和(dread で開く)
    const PARTIALS = [
      { ratio: 0.5,  type: "sine",     base: 0.0,   bloom: 0.045, diss: 0 }, // 下のオクターブ（沈むと地鳴り）
      { ratio: 1,    type: "sine",     base: 0.075, bloom: 0.0,   diss: 0 }, // 基音
      { ratio: 1.5,  type: "triangle", base: 0.034, bloom: 0.0,   diss: 0 }, // 五度
      { ratio: 2.01, type: "sine",     base: 0.0,   bloom: 0.05,  diss: 0 }, // オクターブ（中盤で開花）
      { ratio: 2.99, type: "sine",     base: 0.0,   bloom: 0.04,  diss: 0 }, // 十二度（深部で開花）
      { ratio: 1.06, type: "sine",     base: 0.0,   bloom: 0.0,   diss: 0.03 } // ほぼ半音上＝うなり（dread で立つ）
    ];

    function makeImpulse(seconds, decay) {
      const len = Math.max(1, Math.floor(ctx.sampleRate * seconds));
      const buf = ctx.createBuffer(2, len, ctx.sampleRate);
      for (let c = 0; c < 2; c++) {
        const ch = buf.getChannelData(c);
        for (let i = 0; i < len; i++) ch[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / len, decay);
      }
      return buf;
    }

    function openOutput() {
      const C = window.AudioContext || window.webkitAudioContext;
      ctx = new C();
      // apply() alone owns the fade-in target; a later fixed ramp must not override the current depth/headroom.
      // E31: guardrail。音圧を稼がず、既存layerが重なった瞬間のpeakだけを受ける。
      compressor = ctx.createDynamicsCompressor();
      compressor.threshold.value = -18; compressor.knee.value = 12; compressor.ratio.value = 4;
      compressor.attack.value = 0.006; compressor.release.value = 0.25;
      outputVolume = ctx.createGain(); outputVolume.gain.value = volume;
      compressor.connect(outputVolume); outputVolume.connect(ctx.destination);
    }
    function start() {
      if (on || !supported()) return;
      if (ctx) stopSample();
      circuit.reset(colorSeed);
      openOutput();
      master = ctx.createGain(); master.gain.value = 0.0001;
      master.connect(compressor);
      filter = ctx.createBiquadFilter(); filter.type = "lowpass"; filter.frequency.value = 1700; filter.Q.value = 0.8;
      dryGain = ctx.createGain(); dryGain.gain.value = 0.85;
      filter.connect(dryGain); dryGain.connect(master);
      // 合成IR の残響（"空間"）。wet は深いほど増える。
      if (audioBudget.impulseSeconds > 0) {
        conv = ctx.createConvolver(); conv.buffer = makeImpulse(audioBudget.impulseSeconds, 2.6);
        wetGain = ctx.createGain(); wetGain.gain.value = 0.0001;
        filter.connect(conv); conv.connect(wetGain); wetGain.connect(master);
      }
      // 共有 LFO：全 partial の detune を揺らす（うねり）。
      if (audioBudget.pulse) {
        lfo = ctx.createOscillator(); lfo.type = "sine"; lfo.frequency.value = 0.06;
        lfoGain = ctx.createGain(); lfoGain.gain.value = 4; lfo.connect(lfoGain); lfo.start();
      }
      PARTIALS.slice(small ? 1 : 0, audioBudget.partials).forEach((spec) => {
        const osc = ctx.createOscillator(), g = ctx.createGain();
        osc.type = spec.type; osc.frequency.value = 70 * spec.ratio;
        g.gain.value = spec.base; osc.connect(g); g.connect(filter);
        if (lfoGain) lfoGain.connect(osc.detune);
        osc.start();
        drones.push({ osc, g, spec });
      });
      on = true; playing = true; suspendedByVisibility = false; schedulePulse(); apply(true);
      // 実手勢の中で resume()＝モバイルでも解禁される（同一document の context なので通る）。
      const opening = ctx;
      ctx.onstatechange = () => {
        if (ctx !== opening || opening.state !== "interrupted") return;
        ++audioEpoch; playing = false; suspendedByVisibility = true;
        clearPulse(); clearTransients(); circuit.clearStimulus(); onChange();
      };
      return resumeContext();
    }
    // playing は「鳴らす意図」を表す（ctx.suspend/resume は非同期で state 反映が遅れるため、
    // チップ表示はこの意図フラグを正にする）。
    function setVolume(value) {
      if (!Number.isFinite(value)) return;
      volume = Math.max(0, Math.min(1, value));
      if (volume === 0) { circuit.clearStimulus(); clearTransients(); }
      if (ctx && outputVolume) outputVolume.gain.setTargetAtTime(volume, ctx.currentTime, 0.04);
    }
    function toggle() {
      if (!on) return start();
      playing = !playing;
      suspendedByVisibility = false;
      if (playing) return resumeContext();
      ++audioEpoch; clearPulse(); clearTransients(); circuit.clearStimulus(); pauseContext(ctx);
    }
    function pauseContext(context) {
      try { const pending = context.suspend(); if (pending && pending.catch) pending.catch(() => {}); } catch (e) {}
    }
    function resumeContext() {
      const opening = ctx, epoch = ++audioEpoch;
      const failed = () => {
        if (ctx === opening && epoch === audioEpoch) {
          playing = false; clearPulse(); clearTransients(); circuit.clearStimulus(); onChange();
        }
        return false;
      };
      try {
        // resume is invoked synchronously inside the gesture; only its completion is deferred.
        return Promise.resolve(opening.resume()).then(() => {
          if (ctx !== opening || epoch !== audioEpoch || !playing || document.hidden) {
            if (ctx === opening && (!playing || document.hidden)) pauseContext(opening);
            return false;
          }
          schedulePulse(); onChange(); return true;
        }, failed);
      } catch (e) { return Promise.resolve(failed()); }
    }
    function apply(now) {
      if (!on || !ctx) return;
      const t = ctx.currentTime;
      const s = cur.depth, d = cur.dread, dens = cur.density;
      const base = (116 - s * 40) * (small ? 2 : 1);     // 沈むほど低く（116→76Hz）。小さなスピーカーでは一オクターブ上
      const cutoff = 1900 - s * 1000 - d * 250 + axisCut;  // 沈むほど暗く（深さ＋圧で翳る）。E21: 幹で温度を染める
      const bloomCurve = Math.max(0, s - 0.10) / 0.90;   // 浅では開かない／深で倍音が開花
      const menace = d * (0.30 + 0.70 * s);              // 不協和は浅は馴染み・深で威圧（menaceカーブ）
      baseCents = (((colorSeed * 37) % 25) - 12) * 0.6 + axisCents; // 周回ごとの微デチューン＋E21 幹の軸色（glitchHit の復帰先）
      const slow = now ? 0.25 : 1.3;
      drones.forEach((dr) => {
        const sp = dr.spec;
        // 多声(density)が増えるほど倍音が密に開く＝沈むほど密。不協和は menace で。
        let g = sp.base + sp.bloom * (small ? .45 : 1) * bloomCurve * (1 + dens * 0.7) + sp.diss * menace;
        dr.g.gain.setTargetAtTime(Math.max(0, g), t, now ? 0.3 : 1.6);
        dr.osc.frequency.setTargetAtTime(base * sp.ratio, t, slow);
        dr.osc.detune.setTargetAtTime(baseCents, t, 1.8);
      });
      cutGoal = Math.max(280, cutoff);
      filter.frequency.setTargetAtTime(cutGoal, t, slow);
      master.gain.setTargetAtTime(inGarden ? 0 : atEdge ? .05 : (0.24 + d * 0.06) * 0.9, t, inGarden ? 0.06 : atEdge ? .35 : 0.8);
      if (wetGain) wetGain.gain.setTargetAtTime((0.1 + s * 0.34) * audioBudget.wetScale, t, 1.8); // 深いほど広い残響
      if (lfo) lfo.frequency.setTargetAtTime(0.05 + s * 0.1, t, 1.8);
      if (lfoGain) lfoGain.gain.setTargetAtTime(3 + s * 10 + dens * 4 + (colorSeed % 5) + axisWobble, t, 1.8); // うねり幅（cents）＋E21 幹の揺れ
    }
    function clearPulse() {
      if (pulseTimer) clearInterval(pulseTimer);
      pulseTimer = null;
    }
    function schedulePulse() {
      clearPulse(); paced = cur.dread;
      if (inGarden || atEdge || !audioBudget.pulse || !on || !playing || document.hidden) return;
      // E90: いちばん深い所でも700ms。十拍のうち二拍は休む。
      const gap = Math.round(1150 - cur.dread * 450), throb = amp => { if (heart++ % 10 < 8) beat(amp); };
      if (!circuitEnabled) { pulseTimer = setInterval(() => throb(.5), gap); return; }
      nextBeatAt = ctx.currentTime + gap / 1000;
      // One shared 10 Hz clock, never a second simulation timer. No catch-up after a stall.
      pulseTimer = setInterval(() => {
        if (!ctx || ctx.state !== "running" || !playing || document.hidden || volume === 0) return;
        const frame = circuit.step(cur);
        if (ctx.currentTime < nextBeatAt) return;
        throb(.5 * (1 - frame.wear * .18));
        nextBeatAt = ctx.currentTime + Math.max(700, gap * (1 + frame.spacing * .08)) / 1000;
      }, 100);
    }
    function setCircuitEnabled(value) {
      circuitEnabled = Boolean(value) && audioTier !== "static";
      circuit.reset(colorSeed);
      clearTransients("response", true);
      schedulePulse(); // Does not create/resume an AudioContext or change game state.
    }
    function beat(amp) {
      if (!on || !playing || !ctx || ctx.state !== "running" || document.hidden) return;
      const t = ctx.currentTime;
      const osc = ctx.createOscillator(), g = ctx.createGain();
      osc.type = "sine"; osc.frequency.value = 98 - cur.depth * 30;
      osc.frequency.setTargetAtTime((98 - cur.depth * 30) * 0.72, t, 0.18); // 鼓動の沈み込み（可聴域へ底上げ）
      g.gain.value = 0.0001;
      g.gain.exponentialRampToValueAtTime(0.06 * amp + cur.dread * 0.05, t + 0.02);
      g.gain.exponentialRampToValueAtTime(0.0001, t + 0.55);
      osc.connect(g); g.connect(filter);
      trackTransient([osc], [osc, g], g, "pulse");
      osc.start(t); osc.stop(t + 0.6); // 地の鼓動は維持。毎択の音階アクセントは応答へ置き換える。
    }
    function releaseTransient(voice) {
      voice.sources[0].onended = null;
      voice.nodes.forEach((node) => { try { node.disconnect(); } catch (e) {} });
      transients.delete(voice);
    }
    function stopTransient(voice, fade = 0) {
      const t = ctx ? ctx.currentTime : 0;
      try {
        // E90: 予約を消すだけだと、減衰の途中の音が山の音量へ跳ね戻る。いまの値で止めてから下げる。
        const gain = voice.gain.gain, held = gain.value;
        if (gain.cancelAndHoldAtTime) gain.cancelAndHoldAtTime(t);
        else { gain.cancelScheduledValues(t); gain.setValueAtTime(held, t); }
        if (fade) gain.setTargetAtTime(0, t, .008);
        else gain.setValueAtTime(0, t);
      } catch (e) {}
      voice.sources.forEach((source) => { try { source.stop(t + fade); } catch (e) {} });
      if (!fade) releaseTransient(voice);
    }
    function clearTransients(tag, fade = false) {
      for (const voice of [...transients]) if (!tag || voice.tag === tag) stopTransient(voice, fade ? .035 : 0);
    }
    function trackTransient(sources, nodes, gain, tag) {
      while (transients.size >= audioBudget.transients) {
        const [oldest] = transients;
        stopTransient(oldest, .035); transients.delete(oldest);   // E90: 数の上限で譲る音も、急に切らない
      }
      const voice = { sources, nodes, gain, tag };
      transients.add(voice);
      sources[0].onended = () => releaseTransient(voice);
    }
    // E90: 低い音に高い倍音を薄く重ねる＝小さなスピーカーでも聞こえる。levels[n] は n+1 倍音の量。
    function overtones(osc, levels) {
      const sines = Float32Array.of(0, ...levels);
      osc.setPeriodicWave(ctx.createPeriodicWave(new Float32Array(sines.length), sines, { disableNormalization: true }));
    }
    // namima の制作値。最終音量・ミュート・発音数の制限は本編と共通。
    const gardenCues = [
      {"hz":174,"gain":0.0388,"decayMs":2100},
      {"hz":285,"gain":0.046,"decayMs":1400},
      {"hz":396,"gain":0.0524,"decayMs":1050},
      {"hz":417,"gain":0.0423,"decayMs":1700},
      {"hz":528,"gain":0.0476,"decayMs":1300},
      {"hz":639,"gain":0.044,"decayMs":1550},
      {"hz":741,"gain":0.0562,"decayMs":900},
      {"hz":852,"gain":0.0408,"decayMs":1850},
      {"hz":963,"gain":0.0372,"decayMs":2350}
    ];
    function setGarden(active, resumeWalk = false) {
      inGarden = active;
      if (!active) clearTransients("forest", true);
      if (resumeWalk) clearTransients("garden", true);
      if (active) clearTransients(null, true);
      apply(false);
      schedulePulse();
    }
    function chime(hz) {
      const cue = gardenCues.find(c => c.hz === hz);
      if (!cue || !inGarden || !on || !playing || !ctx || document.hidden || volume === 0) return false;
      clearTransients("forest", true);
      clearTransients("garden", true);
      const osc = ctx.createOscillator(), env = ctx.createGain();
      const t = ctx.currentTime, end = t + cue.decayMs / 1000;
      osc.type = "sine";
      if (hz === 174) overtones(osc, small ? [1, .7, 0, .35] : [1, .4, 0, .2]);
      if (hz === 285) overtones(osc, [1, .4]);
      osc.frequency.setValueAtTime(hz, t);
      env.gain.value = 0;
      env.gain.setValueAtTime(0, t);
      env.gain.linearRampToValueAtTime(cue.gain, t + .025);
      env.gain.exponentialRampToValueAtTime(.0001, end);
      osc.connect(env); env.connect(compressor);
      trackTransient([osc], [osc, env], env, "garden");
      osc.start(t); osc.stop(end);
      return true;
    }
    // 雨と返事を一つの時計で予約する。音量・中断・同時発音数は地下と共用。
    function forestSong(hz, notes, overlap = false) {
      if (!inGarden || !on || !playing || !ctx || document.hidden || volume === 0) return false;
      const cue = gardenCues.find(c => c.hz === hz);
      if (!cue) return false;
      clearTransients("garden", true);
      // 木を続けてたたいても、直前の一拍に対する返事までは聴かせる。
      if (!overlap) clearTransients("forest", true);
      const root = hz < 240 ? hz * 2 : hz > 600 ? hz / 2 : hz;
      const now = ctx.currentTime;
      for (const { tree, at, voice } of notes) {
        const water = voice === "water", reply = voice === "reply", child = voice === "child";
        const osc = ctx.createOscillator(), env = ctx.createGain();
        const t = now + at, end = t + (water ? .88 : reply ? 1.36 : 1.12);
        osc.type = water || child ? "triangle" : "sine";
        osc.frequency.setValueAtTime(root * [1, 1.25, 1.5][tree] * (water ? .5 : reply ? 2 : 1), t);
        env.gain.value = 0;   // E90: 先の時刻に予約した音を、始まる直前に止めても鳴らない
        env.gain.setValueAtTime(0, t);
        env.gain.linearRampToValueAtTime(cue.gain * (water ? .37 : child ? .5 : reply ? .32 : .74), t + .025);
        env.gain.exponentialRampToValueAtTime(.0001, end);
        osc.connect(env); env.connect(compressor);
        trackTransient([osc], [osc, env], env, "forest");
        osc.start(t); osc.stop(end);
      }
      return true;
    }
    // Both the lake and the listening room use this exact voice and output.
    function lakeTone(cue,{tree,at,voice},now) {
      const hz=cue.hz,root=hz<240?hz:hz>600?hz*.25:hz*.5;
      const f=root*[1,1.25,1.5][tree]*(voice==="water" ? .5:voice==="reply"?2:1);
      const tone=ctx.createOscillator(),g=ctx.createGain(),t=now+at,end=t+1.7;
      tone.type=voice==="water"?"triangle":"sine";
      tone.frequency.setValueAtTime(f,t);
      g.gain.value=0;
      g.gain.setValueAtTime(0,t);
      g.gain.linearRampToValueAtTime(cue.gain*(voice==="rain" ? .81:.43),t+.038);
      g.gain.exponentialRampToValueAtTime(.0001,end);
      tone.connect(g);g.connect(compressor);
      trackTransient([tone],[tone,g],g,"lake");
      tone.start(t);tone.stop(end);
      return tone;
    }
    // The garden's three voices travel down the lake an octave lower.
    // Keep the answer on the same clock, inside the existing master volume.
    function soundLake(hz,notes) {
      if(inGarden || !on || !playing || !ctx || ctx.state!=="running" || document.hidden || !volume)return false;
      const cue=gardenCues.find(v=>v.hz===hz);
      if(!cue)return false;
      clearTransients("lake",true);
      const root=hz<240?hz:hz>600?hz*.25:hz*.5;
      const now=ctx.currentTime+.02;
      for(const note of notes) lakeTone(cue,note,now);
      if(notes.filter(n=>n.voice==="rain").length===3) {
        const tone=ctx.createOscillator(),g=ctx.createGain(),t=now+1.35;
        overtones(tone,[1,0,0,small ? .8:.35]);
        tone.frequency.setValueAtTime(root*.5,t);
        tone.frequency.exponentialRampToValueAtTime(root*.75,t+.75);
        tone.frequency.exponentialRampToValueAtTime(root*.375,t+2.95);
        g.gain.value=0;
        g.gain.setValueAtTime(0,t);
        g.gain.linearRampToValueAtTime(cue.gain*.55,t+.58);
        g.gain.exponentialRampToValueAtTime(.0001,t+3.09);
        tone.connect(g);g.connect(compressor);
        trackTransient([tone],[tone,g],g,"lake");
        tone.start(t);tone.stop(t+3.1);
      }
      return true;
    }
    // E90: 開いた門の前に着いた合図。拾った音の半分の強さで、庭の三音のいちばん低い音を一つ。
    function gate(hz) {
      const cue=gardenCues.find(v=>v.hz===hz);
      if(!cue || inGarden || !on || !playing || !ctx || ctx.state!=="running" || document.hidden || !volume)return false;
      lakeTone(cue,{tree:0,at:0,voice:"reply"},ctx.currentTime+.02);
      return true;
    }
    // The listening pair is reproducible. Only an explicit one-note trial in
    // the city reads the running circuit. Neither path advances the game clock.
    let reference;
    function waterReference() {
      if (reference) return reference;
      const trial=createFlyCircuit(528);
      trial.excite("enter");
      const frames=[8,18,18].map(ticks=>{
        for(let i=0;i<ticks;i++)trial.step();
        return trial.frame.spacing;
      });
      const mean=frames.reduce((sum,v)=>sum+v,0)/frames.length;
      const shift=v=>Math.max(-80,Math.min(80,Math.round((v-mean)*420)));
      reference={frames,shift};
      return reference;
    }
    function sampleGaps() {
      if (!circuitEnabled) return [0,0,0];
      const {frames,shift}=waterReference();
      return frames.map(shift);
    }
    function waterOffset(pond = false) {
      // The garden pauses the circuit. Read its last interval once, without
      // waking it or giving it control over a choice, pitch or destination.
      if(!on || inGarden!==pond || !playing || !volume || document.hidden || !circuitEnabled || !circuit.frame.tick)return 0;
      return waterReference().shift(circuit.frame.spacing)/1000;
    }
    function stopSample() {
      if (on || !ctx) return;
      clearTransients("lake");
      closeOutput();
    }
    async function playSample(notes,variable,ended) {
      if (on || inGarden || !supported() || document.hidden || !volume || (variable && !circuitEnabled)) return false;
      stopSample();
      openOutput();
      const opening=ctx;
      opening.onstatechange=()=>{
        if(ctx===opening && opening.state==="interrupted"){stopSample();ended(false);}
      };
      // resume() must be in the gesture. Closing or switching A/B invalidates
      // the pending context, including when WebKit resolves out of order.
      await opening.resume();
      if(ctx!==opening || opening.state!=="running" || document.hidden || !volume) return false;
      const offsets=sampleGaps();
      const cue=gardenCues.find(v=>v.hz===528),now=ctx.currentTime+.025;
      let last;
      offsets.forEach((ms,i)=>{
        for(const note of notes) {
          const offset=variable && note.voice==="water" ? ms/1000 : 0;
          last=lakeTone(cue,note,now+1.8*i+offset);
        }
      });
      last.addEventListener("ended",()=>{
        if(ctx===opening){stopSample();ended(true);}
      },{once:true});
      return true;
    }
    // E45/E46: same authored sounds and shared space; circuit changes small response details only.
    function respond(cue) {
      if (!["enter", "descend", "recognition", "return", "resist", "mistake"].includes(cue)) return false;
      if (!on || !playing || !ctx || ctx.state !== "running" || document.hidden || volume === 0) return false;
      clearTransients("response", true);
      if (circuitEnabled) circuit.excite(cue);
      const reaction = circuitEnabled ? circuit.frame : CIRCUIT_NEUTRAL;
      const restraint = 1 - reaction.wear * .22; // Attenuation only: habituation never raises the output.
      const lag = reaction.spacing * .10;
      responseStep = (responseStep + 1) % 256;
      const root = (116 - cur.depth * 40) * Math.pow(2, baseCents / 1200);
      const near = small ? 1 : .45 + .55 * cur.depth;   // PCは地の音が薄い浅い部屋ほど控えめに
      const t = ctx.currentTime + .025;
      if (cue === "mistake") {   // E90: 鏡の間違い。半音ほど沈む短い声を一つ。直後は偶然のノイズを控える。
        hushUntil = ctx.currentTime + 1.5;
        responseVoice("slip", root * 5.3, t, 1.1, .3 * near);
        return true;
      }
      responseVoice("pulse", root * 1.014, t + .03, .62, .13 * restraint);
      if (cue === "resist") responseVoice("pulse", root * .98, t + .37, .48, .055);
      // E90: 選んだ手応えは0.3秒以内に、地の音より上の高さで返す。
      if (small) responseVoice("body", root * 4.008, t + .03, 2.8, .2);
      else responseVoice("body", root * 6.012, t + .03, 2.2, .16 * near);
      responseVoice("grain", root * 6.07 * (1 + reaction.texture * .05), t + (cue === "resist" ? .08 : .02) + (circuitEnabled ? Math.max(0, .02 + lag) : 0), cue === "resist" ? .42 : .8, .24 * near * restraint);
      if (cue === "recognition" || cue === "return") {
        const returning = cue === "return";
        responseVoice("fragment", root * 4.039, t + (returning ? 1.4 : 1.02) + lag, 3.1, (returning ? .045 : .07) * (small ? 4 : 1) * restraint);   // E90: スマホは地の音が前に出た分だけ強く
        if (audioTier === "full") responseVoice("fragment", root * 6.014, t + (returning ? 3.1 : 2.76) - lag, 2.8, (returning ? .03 : .045) * restraint);
      }
      return true;
    }
    function responseVoice(kind, frequency, at, duration, amplitude) {
      const grain = kind === "grain", carrier = grain ? ctx.createBufferSource() : ctx.createOscillator();
      const gain = ctx.createGain(), sources = [carrier], nodes = [carrier, gain];
      let signal = carrier;
      if (grain) {
        const buffer = ctx.createBuffer(1, Math.ceil(ctx.sampleRate * (duration + .04)), ctx.sampleRate);
        const data = buffer.getChannelData(0);
        let seed = (Math.round(frequency * 100) ^ Math.imul(responseStep + 1, 0x485a4d41)) >>> 0, memory = 0;
        for (let i = 0; i < data.length; i++) {
          seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
          memory = .86 * memory + .14 * (seed / 2147483648 - 1);
          data[i] = Math.max(-1, Math.min(1, memory * 3.4));
        }
        carrier.buffer = buffer;
        const band = ctx.createBiquadFilter(); band.type = "bandpass"; band.Q.value = .8;
        band.frequency.setValueAtTime(frequency, at);
        band.frequency.setTargetAtTime(frequency * .67, at + .12, .3);
        carrier.connect(band); signal = band; nodes.push(band);
      } else {
        carrier.type = kind === "body" || kind === "slip" ? "triangle" : "sine";
        carrier.frequency.setValueAtTime(frequency, at);
        if (kind === "slip") carrier.frequency.exponentialRampToValueAtTime(frequency * .94, at + .4);
        else if (kind === "pulse") carrier.frequency.exponentialRampToValueAtTime(frequency * .65, at + .22);
        else carrier.frequency.setTargetAtTime(frequency * .993, at + .6, 1.4);
        if (kind === "fragment") {
          const mod = ctx.createOscillator(), amount = ctx.createGain();
          mod.frequency.value = frequency * 1.997;
          amount.gain.setValueAtTime(frequency * .14, at);
          amount.gain.exponentialRampToValueAtTime(frequency * .025, at + .65);
          mod.connect(amount).connect(carrier.frequency); sources.push(mod); nodes.push(mod, amount);
        }
      }
      gain.gain.value = 0;
      gain.gain.setValueAtTime(0, at);
      gain.gain.linearRampToValueAtTime(amplitude * .65, at + ({ pulse: .012, slip: .03, fragment: .12 }[kind] || .07));
      gain.gain.exponentialRampToValueAtTime(.00001, at + duration);
      signal.connect(gain).connect(filter);
      trackTransient(sources, nodes, gain, "response");
      sources.forEach((source) => { source.start(at); source.stop(at + duration + .04); });
    }
    // グリッジ・バーストと同期して音も一瞬"裂ける"（共有信号＝視覚と一緒に壊れていく）。
    //  - drone を一瞬デチューン（音程が割れる）→ baseCents へ復帰
    //  - フィルタ cutoff を一瞬跳ねさせる（デジタルな破断）
    //  - 短いノイズ・バースト（バンドパス）でデータモッシュ的なザッという質感
    // intensity は深いほど大きい（Glitch から depth 連動で渡す）。
    // E90: stray＝偶然の乱れ。結末と、鏡で間違えた直後には鳴らさない。
    function glitchHit(intensity, stray = false) {
      if (!on || !playing || !ctx || ctx.state !== "running" || document.hidden) return;
      if (stray && (atEdge || ctx.currentTime < hushUntil)) return;
      leaveEdge();
      const t = ctx.currentTime, amt = Math.max(0, Math.min(1.2, intensity));
      try {
        drones.forEach((dr) => {
          dr.osc.detune.cancelScheduledValues(t);
          dr.osc.detune.setValueAtTime(baseCents + (Math.random() * 2 - 1) * 55 * amt, t);
          dr.osc.detune.setTargetAtTime(baseCents, t + 0.03, 0.10);
        });
        const f0 = filter.frequency.value;
        filter.frequency.cancelScheduledValues(t);
        filter.frequency.setValueAtTime(Math.max(90, f0 * (1 + (Math.random() - 0.5) * 0.7 * amt)), t);
        filter.frequency.setTargetAtTime(cutGoal, t + 0.04, 0.12);   // E90: 移動の途中の値へ戻すと、目標の暗さに届かない
        // 短いノイズ・バースト（datamosh の"ザッ"）。深いほど目立つ。
        const len = Math.floor(ctx.sampleRate * 0.05);
        const buf = ctx.createBuffer(1, len, ctx.sampleRate);
        const ch = buf.getChannelData(0);
        for (let i = 0; i < len; i++) ch[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / len, 2);
        const src = ctx.createBufferSource(); src.buffer = buf;
        const bp = ctx.createBiquadFilter(); bp.type = "bandpass";
        bp.frequency.value = 800 + Math.random() * 2600; bp.Q.value = 0.7;
        const ng = ctx.createGain(); ng.gain.value = 0.0001;
        ng.gain.setValueAtTime(0.018 * amt + cur.dread * 0.012, t);
        ng.gain.exponentialRampToValueAtTime(0.0001, t + 0.05);
        src.connect(bp); bp.connect(ng); ng.connect(master);
        trackTransient([src], [src, bp, ng], ng, "glitch");
        src.start(t); src.stop(t + 0.06);
      } catch (e) {}
    }
    // E21: 音の軸色＝幹ごとに地の音を微かに染める（解決音は鳴らさない・現象としての地）。
    //   fail-safe＝既定(deep/null)はオフセット 0＝従来の地そのもの。実機で人間が聴いて採否/調整（human-gate）。
    function setAxis(trunk) {
      const AX = {
        soma:  { cents: -5, cut: -260, wobble: 1 },   // 身体＝低く・暗く・どっしり
        reso:  { cents:  4, cut:  360, wobble: 2 },   // 流れ＝やや高く・開けて明るい
        casc:  { cents:  0, cut: -120, wobble: 7 },   // 崩壊＝暗く・不安定に揺れる
        other: { cents:  2, cut:   60, wobble: 11 }   // 並行＝重なって揺らぐ（合唱的）
      };
      const a = AX[trunk] || { cents: 0, cut: 0, wobble: 0 };
      axisCents = a.cents; axisCut = a.cut; axisWobble = a.wobble;
      apply(false);
    }
    // E90: 縁の呼気。心拍とノイズを止め、地の音を引かせてから、来た庭の三音を一つずつ返す。
    //   核へ届けば高い音から下り、浮上なら上る。和音では締めない。
    function breath(attuned, hz = 528) {
      atEdge = true;
      apply(false); schedulePulse();
      if (!on || !playing || !ctx || ctx.state !== "running" || document.hidden) return;
      clearTransients(null, true);
      const cue = gardenCues.find(c => c.hz === hz);
      (attuned ? [2, 1, 0] : [0, 1, 2]).forEach((tree, i) =>
        lakeTone(cue, { tree, at: 1.5 + i * .9, voice: "reply" }, ctx.currentTime));
    }
    // もう一度沈む／すべて忘れる。地の音と心拍を、その音と一緒に戻す。
    function leaveEdge() {
      if (!atEdge) return;
      atEdge = false;
      apply(false); schedulePulse();
      if (on && ctx && !inGarden) master.gain.setTargetAtTime((0.24 + cur.dread * 0.06) * 0.9, ctx.currentTime, .05);
    }
    // E31: hiddenから勝手に鳴り直さない。再開は戻った後の実手勢だけ（E90: Music）。
    function suspendForVisibility() {
      if (!on || !ctx || !playing) return false;
      ++audioEpoch; playing = false; suspendedByVisibility = true; clearPulse(); clearTransients(); circuit.clearStimulus();
      pauseContext(ctx);
      return true;
    }
    // E31: pagehide/BFCacheでも単一AudioContextを閉じ、次の実手勢で再生成可能にする。
    function dispose() {
      ++audioEpoch; clearPulse(); clearTransients(); responseStep = 0; hushUntil = 0; circuit.reset(colorSeed);

      drones.forEach(({ osc, g }) => {
        try { osc.stop(); } catch (e) {}
        try { osc.disconnect(); g.disconnect(); } catch (e) {}
      });
      try { if (lfo) lfo.stop(); } catch (e) {}
      try { if (lfo) lfo.disconnect(); if (lfoGain) lfoGain.disconnect(); } catch (e) {}
      try { if (filter) filter.disconnect(); if (dryGain) dryGain.disconnect(); } catch (e) {}
      try { if (conv) conv.disconnect(); if (wetGain) wetGain.disconnect(); } catch (e) {}
      try { if (master) master.disconnect(); if (compressor) compressor.disconnect(); } catch (e) {}
      try { if (outputVolume) outputVolume.disconnect(); } catch (e) {}
      lfo = null; lfoGain = null; drones = []; on = false; playing = false; suspendedByVisibility = false;
      closeOutput();
    }
    function closeOutput() {
      const closing = ctx;
      if (closing) closing.onstatechange = null;
      ctx = null; master = null; compressor = null; outputVolume = null; filter = null; dryGain = null; conv = null; wetGain = null;
      try {
        if (closing && closing.state !== "closed") {
          const pending = closing.close(); if (pending && pending.catch) pending.catch(() => {});
        }
      } catch (e) {}
    }
    return {
      soundLake, gate, waterOffset, stopLake: () => clearTransients("lake", true),
      sampleGaps, playSample, stopSample,
      setGarden, chime, forestSong, stopForest: () => clearTransients("forest", true),
      start, toggle, setVolume, setCircuitEnabled, pulseOnce: (a) => { leaveEdge(); beat(a); }, respond, glitchHit, setAxis, breath, suspendForVisibility, dispose,
      get circuitEnabled() { return circuitEnabled; },
      get circuitState() { return circuit.frame; },
      set onChange(callback) { onChange = typeof callback === "function" ? callback : () => {}; },
      get available() { return supported(); },
      get transientCount() { return transients.size; },
      get volume() { return volume; },
      get on() { return on; },
      get playing() { return playing; }, // 鳴らす意図（チップ表示の正）
      get suspendedByVisibility() { return suspendedByVisibility; },
      get tier() { return audioTier; },
      setColor: (seed) => { colorSeed = seed; apply(false); },
      update: (depth, dread, density) => {
        cur = { depth: clamp01(depth || 0), dread: clamp01(dread || 0), density: clamp01(density || 0) };
        leaveEdge(); apply(false);
        if (Math.abs(paced - cur.dread) > 0.08) schedulePulse(); // 圧が動いたら鼓動の速さを取り直す
      }
    };
  })();

  // ---------- 音の裂け（深さと圧で間隔と強さが決まる） ----------
  // E90: 絵のグリッジは退役し、音だけを残す。タブ非表示で停止・reduced では鳴らない。
  const Glitch = (() => {
    let depth = 0, dread = 0, timer = 0, started = false, paused = false;
    function burst() {
      if (REDUCED) return;
      const hard = Math.random() < (0.12 + depth * 0.55 + dread * 0.15);
      // E90: 画面の乱れは外した。音だけが読むそばから何度も割りこまないよう、間引く。
      if (Math.random() < (Preferences.walk ? .25 : .5))
        Audio.glitchHit(hard ? (0.55 + depth * 0.5) : (0.28 + depth * 0.32), true);   // Audio 未解禁時は no-op
    }
    function schedule() {
      if (paused) return;
      const mean = Math.max(900, 8600 - depth * 5800 - dread * 1600); // 浅＝稀 / 深＝頻繁
      timer = window.setTimeout(() => { burst(); schedule(); }, mean * (0.45 + Math.random()));
    }
    function start() {
      if (started) return; started = true;
      paused = document.hidden;   // E59: 背景タブで開始すると可視化時の schedule と二重になり連鎖が 2 本（バースト倍）になっていた
      document.addEventListener("visibilitychange", () => {
        paused = document.hidden;
        clearTimeout(timer);
        if (!paused) schedule();
      });
      schedule();
    }
    return { start, update: (d, dr) => { depth = clamp01(d); dread = clamp01(dr); } };
  })();

  // ---------- 縁カード（E1: 結末サマリの画像化・共有） ----------
  // 縁の結果（二極・認識・到達深度・周回）を 1080×1350 の canvas に決定論で描く
  // （worldSeed＝同じ縁は同じカード）。Web Share が files を受ける環境では share sheet、
  // 対応先には正規 URL も添える。それ以外は PNG 保存。外部送信はしない＝外へ出すかどうかは常にユーザーの手。
  // 載せるのは集計値のみ（本文・raw テキストは載せない）。
  const EdgeCard = (() => {
    const W = 1080, H = 1350;
    const SHARE_URL = "https://quietbriony.github.io/hazama/";
    const SERIF = '"Yu Mincho","Hiragino Mincho ProN","Noto Serif JP",Georgia,serif';
    const SANS = '"Hiragino Sans","Yu Gothic","Noto Sans JP",system-ui,sans-serif';
    // E90: 画面で見た岸をそのまま持ち帰る。題・今夜の門・夜の数だけを添える。
    function spaced(g, text, x, y, gap) {   // letterSpacing の無い端末でも同じ字間
      const chars = [...text], widths = chars.map((ch) => g.measureText(ch).width);
      let left = x - (widths.reduce((sum, n) => sum + n, 0) + gap * (chars.length - 1)) / 2;
      chars.forEach((ch, i) => { g.fillText(ch, left, y); left += widths[i] + gap; });
    }
    function shade(g, from, to, near, far) {
      const wash = g.createLinearGradient(0, from, 0, to);
      wash.addColorStop(0, near); wash.addColorStop(1, far);
      g.fillStyle = wash; g.fillRect(0, Math.min(from, to), W, Math.abs(to - from));
    }
    function draw(attuned) {
      const cv = Plate.picture(attuned, W, H), g = cv.getContext("2d"), cx = W / 2;
      g.setTransform(1, 0, 0, 1, 0, 0); g.globalAlpha = 1;
      shade(g, 0, 250, "#020914d6", "#02091400");
      shade(g, H, H * .62, "#040b1af2", "#040b1a00");
      g.textAlign = "left"; g.textBaseline = "alphabetic";
      g.shadowColor = "#010715"; g.shadowBlur = 18;
      g.fillStyle = "#ffda93"; g.font = `500 30px ${SERIF}`;
      spaced(g, tr("ひとつの結末"), cx, 62, Locale.english ? 3 : 8);
      g.fillStyle = "#fff1d2"; g.font = `500 92px ${SERIF}`;
      const [, name] = tr(attuned ? "ひとつの結末 — 核の外周" : "ひとつの結末 — 浮上").split(/\s+—\s+/);
      spaced(g, name || "", cx, 160, Locale.english ? 4 : 32);
      // 五つの水門。並びは水門の部屋と同じ。灯っているのが今夜の門。
      const roads = DATA.nodes.A.choices, tonight = state.activeTrunk || "deep", step = 118, top = H * .705;
      bySluice(roads).forEach((c, i) => {
        const x = cx + (i - 2) * step, on = roadOf(c) === tonight;
        g.save(); g.translate(x - 38, top); g.shadowBlur = on ? 34 : 0; g.shadowColor = "#ffc467";
        g.beginPath(); g.moveTo(0, 76); g.lineTo(0, 38); g.arc(38, 38, 38, Math.PI, 0); g.lineTo(76, 76); g.closePath();
        g.fillStyle = on ? "#ffdf9f" : "#0a1c30c4"; g.fill();
        g.shadowBlur = 0; g.lineWidth = 2; g.strokeStyle = on ? "#fff1c4" : "#8fb0c066"; g.stroke();
        if (typeof Path2D === "function") {
          g.translate(12, 14); g.scale(52 / 28, 52 / 28); g.lineWidth = 1.5; g.lineCap = g.lineJoin = "round";
          g.strokeStyle = on ? "#2a1c22" : "#9fbccb8f"; g.stroke(new Path2D(StarKnot.gates[roads.indexOf(c)]));
        }
        g.restore();
      });
      g.fillStyle = "#ffe2a6"; g.font = `500 42px ${SERIF}`;
      spaced(g, tr(Hollow.places.A[3][roads.findIndex((c) => roadOf(c) === tonight)]), cx, top + 142, Locale.english ? 1 : 6);
      const need = ATTUNE.omegaThreshold, lit = attuned ? need : Math.min(Math.round(state.attunement || 0), need);
      g.fillStyle = "#b9ccd6"; g.font = `400 27px ${SANS}`;
      spaced(g, `${tr("{n}夜目", { n: state.cycle + 1 })}　·　${tr("認識")} ${"◆".repeat(lit)}${"◇".repeat(need - lit)}　·　${tr("戻り道")} ${state.returnPaths}/${RETURN_PATHS_START}`, cx, top + 196, 1);
      g.fillStyle = "#fff1d2"; g.font = `500 50px ${SERIF}`;
      spaced(g, "HAZAMA", cx, H - 96, 20);
      g.fillStyle = "#a9c0cc"; g.font = `400 25px ${SANS}`;
      spaced(g, "quietbriony.github.io/hazama", cx, H - 46, 1);
      return cv;
    }
    let sharing = false, coolUntil = 0;   // E58: 連打で「共有 1 回＋保存 4 回」にならない＝処理中と直後 1.5s（「残した」表示中）は無視（独立 QA の実測）
    async function share(attuned, chip) {
      if (sharing || Date.now() < coolUntil) return;
      sharing = true;
      try { await shareOnce(attuned, chip); } finally { sharing = false; coolUntil = Date.now() + 1500; }
    }
    async function shareOnce(attuned, chip) {
      const cv = draw(attuned);
      const blob = await new Promise((res) => cv.toBlob(res, "image/png"));
      if (!blob) return;
      const file = new File([blob], `hazama-edge-c${state.cycle}.png`, { type: "image/png" });
      if (navigator.share && navigator.canShare && navigator.canShare({ files: [file] })) {
        const shareData = {
          files: [file],
          title: "Hazama 狭間",
          text: tr("沈むほど、戻り道は細くなる。"),
          url: SHARE_URL
        };
        // 組み合わせ非対応の実装では従来の画像共有を維持する。カード自体にも URL は描画済み。
        let payload = { files: [file], title: "Hazama 狭間" };
        try { if (navigator.canShare(shareData)) payload = shareData; }
        catch (e) {} // canShare の組み合わせ判定自体が未実装でも files-only を守る
        try { await navigator.share(payload); return; }
        catch (e) { if (e && (e.name === "AbortError" || e.name === "InvalidStateError")) return; }   // キャンセル／共有中（E58）は保存に落とさない
      }
      const a = document.createElement("a");
      a.href = URL.createObjectURL(blob); a.download = file.name;
      document.body.appendChild(a); a.click(); a.remove();
      window.setTimeout(() => URL.revokeObjectURL(a.href), 4000);
      if (chip) { chip.textContent = tr("残した"); window.setTimeout(() => { chip.textContent = tr("画像で残す"); }, 2000); }
    }
    return { share, draw };
  })();

  // ---------- 音楽コントローラ（同一document・実手勢で解禁する内製エンジン） ----------
  // 旧方式（depth.html を不可視 iframe に埋め、START を親から click して解禁）は廃止した:
  //   ・AudioContext.resume()/Tone.start() は「その context を持つ document の window」が
  //     transient activation を持つ実手勢ハンドラ内でしか通らない。User Activation は親→子
  //     iframe に降りないため、親(slice)の「沈む」タップでは cross-document の iframe を解禁
  //     できず、モバイルで音が鳴らなかった（不具合2）。
  //   ・解禁のため全画面オーバーレイ iframe を敷くと、重い depth 描画＋親 canvas が二重化して
  //     モバイルでフリーズした（v=m2-11 のフリーズ修正でオーバーレイを畳むと、今度は解錠タップが
  //     iframe に着地せず resume 不能に逆戻り）。
  // 解決: 音楽を slice 自身の document 内で鳴らす。内製エンジン(Audio)は同一document の
  //   AudioContext なので、「沈む」タップ（実ユーザー手勢・同一document）の中で start()→resume()
  //   すれば、その手勢がそのまま resume を通す＝モバイルでも堅牢に鳴り始める。depth.html の
  //   リアクティブ設計（深さ→音域/cutoff/残響、多声→密度、圧→不協和/鼓動、menaceカーブ）は
  //   Audio 側へ畳み込み済み（applyAtmosphere の Audio.update）。depth.html 単体デモは別repoに残す。
  const Music = (() => {
    const chip = $("audio-toggle");
    let cut = false;   // ほかの頁へ行っているあいだに、鳴っていた音が閉じられた
    function needsResume() {
      return Audio.suspendedByVisibility || (Preferences.sound && (Audio.on || cut) && !Audio.playing);
    }
    function label() {
      if (Audio.playing) cut = false;
      if (!chip) return;
      chip.textContent = tr(needsResume() ? "♪ 再開" : Audio.playing ? (Audio.volume === 0 ? "♪ 音量0" : "♪ 音あり") : "♪ 消音");
      if (Audio.available === false) { chip.disabled = true; chip.textContent = tr("♪ 音が使えません"); }
      chip.setAttribute("data-on", Audio.playing ? "true" : "false");   // E57: 文言が状態を伝える（鳴らす/鳴っている…）ので aria-pressed の二重状態を外す
      const sound = $("settings-sound");
      if (sound && entered) sound.checked = Audio.playing;
      if ($("passage")?.open) Passage?.soundLabel();
      Preferences.walk?.sound();
    }
    // 「沈む」タップ（実手勢・同一document）の中で呼ばれる＝ここで resume が通る。
    Audio.onChange = label;
    function startPrimary() {
      if (chip) chip.hidden = false;
      if (Preferences.sound) {
        const ready = Audio.on ? Promise.resolve(Audio.playing) : Audio.start();
        ready?.then?.((started) => { if (started) Audio.respond("enter"); label(); });
      }
      label();
    }
    function cycle() { Audio.toggle(); Preferences.sound = Audio.playing; label(); }
    function setEnabled(enabled) {
      Preferences.sound = !!enabled;
      // 表紙での設定はAudioContextを起動しない。進行中は明示操作の中でのみ再開する。
      if (entered && Audio.playing !== Preferences.sound) Audio.toggle();
      label();
    }
    document.addEventListener("visibilitychange", () => {
      if (document.hidden && Audio.suspendForVisibility()) label();
    });
    // E90: 戻っただけでは鳴らさない。次に触れた時か鍵を押した時に、消音にしていなければ鳴らし直す。
    const wakeSound = (e) => {
      if (!Preferences.sound || Audio.playing || !(entered || Audio.on || cut) || !Audio.available || document.hidden ||
        e.ctrlKey || e.altKey || e.metaKey) return;
      if ((!e.key || e.key === "Enter" || e.key === " ") &&
        e.target?.closest?.("#audio-toggle, [id$='-sound'], .hz-settings-sound")) return;   // 音のボタン自身が鳴らし直す
      Audio.toggle(); label();
    };
    for (const type of ["pointerup", "keydown"]) document.addEventListener(type, wakeSound, true);
    window.addEventListener("pagehide", () => { cut = cut || Audio.on; Audio.dispose(); label(); });
    window.addEventListener("pageshow", label);
    return { startPrimary, cycle, setEnabled, label, needsResume };
  })();

  // 「ひと駅ぶんの森」。夜ごとに同じ三拍から水量・絵・合奏を作り直す。
  const Forest = (() => {
    function arrange(first, work, rain) {
      const levels = [0, 0, 0];
      const theme = first.map((tree, i) => ({ tree, at: i * .56, voice: "rain" }));
      const duet = [];
      for (const tree of first) levels[tree]++;
      rain.forEach((tree, i) => {
        const learned = work === "teach";
        const other = learned ? first[i] : (tree + 1) % 3;
        levels[tree]++;
        levels[other]++;
        // 低い水音は一定の拍に沿い、ナギは少しずつ間を変えて応える。
        const at = i * .64;
        duet.push({ tree, at, voice: "rain" },
          { tree: other, at: at + (learned ? [.30, .33, .28][i] : .16), voice: learned ? "reply" : "water" });
      });
      const blooms = levels.filter(n => n >= 3).length;
      // 旅人が手を離した後、子どもは水の少ない木を聴く。これは雨を増やさない返事。
      const ending = duet.slice();
      if (work === "teach" && rain.length === 3) {
        const start = (rain[2] + 1) % 3;
        const tree = [start, (start + 1) % 3, (start + 2) % 3].find(i => levels[i] === Math.min(...levels));
        ending.push({ tree, at: 1.92, voice: "child" });
      }
      return { levels, theme, duet, blooms, ending };
    }

    const xs = [192, 560, 928], tau = Math.PI * 2;
    let frameId = 0, picture;
    function stop() {
      if (frameId) cancelAnimationFrame(frameId);
      if (frameId && picture) picture.screen.drawImage(picture.still, 0, 0);
      frameId = 0;
      picture = null;
    }
    document.addEventListener("visibilitychange", () => { if (document.hidden) stop(); });
    window.addEventListener("pagehide", stop);

    // 枝先と葉群は同じ座標から育てる。枝ごとに乱数を分け、別の木は描き変えない。
    function paint(c, screen, levels, work, phase, low, hz) {
      const W = 1120, H = 700, dawn = phase === "dawn";
      const horizon = low ? 258 : 380;
      const rand = mulberry32(20261213 + hz);
      function fade(a, b, colors) {
        const g = c.createLinearGradient(0, a, 0, b);
        colors.forEach((color, i) => g.addColorStop(i / (colors.length - 1), color));
        return g;
      }
      function disc(x, y, r, color) {
        c.fillStyle = color; c.beginPath(); c.arc(x, y, r, 0, tau); c.fill();
      }
      function halo(x, y, r, color) {
        const g = c.createRadialGradient(x, y, 0, x, y, r);
        g.addColorStop(0, color); g.addColorStop(1, "transparent");
        disc(x, y, r, g);
      }
      function line(color, width) { c.strokeStyle = color; c.lineWidth = width; c.stroke(); }
      function oval(x, y, w, h, color) {
        c.beginPath(); c.ellipse(x, y, w, h, 0, 0, tau); c.fillStyle = color; c.fill();
      }
      c.lineCap = "round";
      const sky = dawn ? ["#182447", "#865672", "#e89074", "#ffe29f"] :
        phase === "night" ? ["#070d27", "#202855", "#604a78", "#faab86"] :
        ["#061329", "#0b3550", "#2e7686", "#ffcb94"];
      c.fillStyle = fade(0, horizon + 15, sky); c.fillRect(0, 0, W, H);
      const moon = { x: low ? 724 : 730, y: low ? 86 : 128, r: low ? 39 : 57 };
      const { x: mx, y: my, r: mr } = moon;
      for (let i = 0; i < 360; i++) {
        const x = rand() * W, y = rand() * horizon, r = .4 + Math.pow(rand(), 6) * 2;
        disc(x, y, r, i % 4 ? "#effffc9c" : "#ffe7aa");
        if (i % 23 === 0) {
          halo(x, y, 16, "#d5faff6e"); oval(x, y, .8, 6.5, "#e4fbffdf"); oval(x, y, 4, .9, "#fffcde");
        }
      }
      halo(mx, my, mr * 4.4, dawn ? "#fff2a399" : "#8ce7ff87");
      for (const scale of [1.15, 1.32, 1.76, 3.84, 4]) {
        c.beginPath(); c.arc(mx, my, mr * scale, 0, tau);
        line(scale < 2 ? "#fff4c990" : "#ffe7a339", 1);
      }
      for (let i = 0; i < 36; i++) {
        const a = i * tau / 36;
        disc(mx + Math.sin(a) * mr * 1.76, my + Math.cos(a) * mr * 1.76, i % 3 ? .95 : 2.1, "#fff7d3");
      }
      disc(mx, my, mr, "#fff4d4");
      c.save();
      c.beginPath(); c.arc(mx, my, mr, 0, tau); c.clip();
      for (let i = 0; i < 90; i++) disc(mx + (rand() - .5) * 2 * mr, my + (rand() - .5) * 2 * mr, rand() * 11, "#e4975620");
      c.restore();
      for (let i = 0; i < 48; i++) {
        const x = rand() * W, y = horizon * (.42 + .56 * rand());
        oval(x, y, rand() * 160 + 10, rand() * 2 + .5, "#ffd5b328");
      }
      const hills = dawn ? ["#aa6e7b", "#6a536d", "#394363", "#1b2d44"] :
        ["#456185", "#293f67", "#1a344f", "#0b2339"];
      hills.forEach((color, row) => {
        c.beginPath(); c.moveTo(0, horizon);
        for (let x = 0; x <= W; x += 4) {
          const ridge = Math.sin(x / 113 + row * 2.3) * 25 + Math.cos(x / 43 + row) * 13 + rand() * 5;
          const valley = Math.abs(x / W - .63);
          c.lineTo(x, horizon - 6 - (4 - row) * (valley * 42 + 11) + ridge * (low ? .55 : .9));
        }
        c.lineTo(W, horizon); c.closePath();
        c.fillStyle = fade(horizon - 125, horizon + 30, [color, color, dawn ? "#ffbb87" : "#579796"]); c.fill();
      });
      // 一両が谷を渡るあいだに三夜が過ぎる。
      const deck = horizon - 65;
      c.fillStyle = "#112034"; c.fillRect(0, deck, W, 6);
      for (let x = 24; x < W; x += 88) {
        c.beginPath(); c.moveTo(x, horizon); c.lineTo(x, deck + 32);
        c.quadraticCurveTo(x, deck - 19, x + 80, deck + 6);
        c.quadraticCurveTo(x + 7, deck + 5, x + 6, deck + 39);
        c.lineTo(x + 6, horizon); c.fill();
      }
      const train = ({ seed: 46, plan: 284, night: 564, dawn: 867 })[phase];
      for (let i = 0; i < 4; i++) {
        const x = train + i * 49;
        c.fillStyle = "#0d2032"; c.fillRect(x, deck - 17, 47, 17);
        c.fillStyle = "#c79255"; c.fillRect(x, deck - 4, 47, 1);
        for (let w = 0; w < 5; w++) {
          c.fillStyle = (w + i) % 4 ? "#ffce7c" : "#7a8b96";
          c.fillRect(x + 4 + w * 8, deck - 13, 5, 6);
        }
      }
      halo(train + 195, deck - 6, 30, "#ffca69da");
      const water = fade(horizon, H, dawn ? ["#fecc8e", "#844c66", "#293550", "#071526"] :
        ["#79bcb4", "#156178", "#0a344c", "#041628"]);
      c.fillStyle = water; c.fillRect(0, horizon, W, H - horizon);
      for (let i = 0; i < 1000; i++) {
        const f = rand(), x = rand() * W, y = horizon + f * (H - horizon);
        c.fillStyle = Math.abs(x - mx) < 18 + f * 128 ? "#fff1b872" : "#9ce4f022";
        c.fillRect(x, y, (3 + f * 43) * rand(), 1 + f * 2);
      }
      const roots = xs.map((x, i) => ({ x, y: horizon + (i === 1 ? 50 : 94) }));
      const path = (p, q, bend, color, width) => {
        c.beginPath(); c.moveTo(p.x, p.y);
        c.quadraticCurveTo((p.x + q.x) / 2, (p.y + q.y) / 2 + bend, q.x, q.y);
        line(color, width);
      };
      for (let i = 0; i < 2; i++) {
        const a = roots[i], b = roots[i + 1];
        path(a, b, -56, "#091a2b", 14);
        path(a, b, -63, work === "canal" ? "#83faff" : "#ba9563", work === "canal" ? 5 : 2);
        path(a, b, -106, "#152434", 3);
        for (let k = 0; k < 21; k++) {
          const f = k / 20, x = a.x + f * (b.x - a.x), y = a.y * (1 - f) + b.y * f - 112 * f * (1 - f);
          c.fillStyle = "#142435"; c.fillRect(x, y - 100 * f * (1 - f), 3, 100 * f * (1 - f));
          if (k % 3 === 1) {
            disc(x, y - 100 * f * (1 - f), 2.7, "#ffeeaa");
            halo(x, y - 100 * f * (1 - f), 14, "#ffb33296");
          }
        }
      }
      if (work === "canal") path(roots[0], roots[2], 106, "#68e9efad", 4);
      const crowns = roots.map(({ x, y }, i) => {
        const level = Math.min(3, levels[i]);
        const rng = mulberry32(764 + 312 * i);
        const size = (.47 + level * .177) * (low ? .77 : 1) * (i === 1 ? 1.08 : 1);
        const tint = ["#7eeedc", "#d9eb86", "#ff9f93"][i];
        const foliage = [
          ["#104958", "#187276", "#359a8b", "#89d9af", "#e1edab"],
          ["#1a443b", "#42724c", "#82a04f", "#b8cd66", "#ffe49b"],
          ["#4b2745", "#813d54", "#bf5a67", "#f69878", "#ffd5a0"]
        ][i];
        oval(x, y + 12, 145, 21, "#071927aa");
        for (let j = 0; j < 25; j++) {
          const dx = (rng() - .5) * 232;
          oval(x + dx, y + Math.abs(dx) * .04, 9 + rng() * 30, rng() * 27 + 8, j % 2 ? "#142834" : "#0a1e29");
          oval(x + dx, y - 13 + rng() * 7, 12 + rng() * 24, 6 + rng() * 10, j % 2 ? "#21524a" : "#173e3d");
        }
        for (let j = 0; j < 210; j++) {
          const dx = (rng() - .5) * 257;
          oval(x + dx, y - 20 + Math.abs(dx) * .11 + rng() * 13, 1 + rng() * 4, rng() * 2, j % 6 ? "#59ac8069" : tint);
        }
        c.save(); c.translate(x, y - 9); c.scale(size, size);
        const tips = [];
        function grow(px, py, angle, length, width, depth) {
          const stretch = i === 1 ? 1.14 : 1.06;
          const dx = Math.sin(angle) * length * stretch, dy = -Math.cos(angle) * length;
          const x1 = px + dx, y1 = py + dy, bow = (rng() - .5) * .5;
          const cx = px + dx * .5 - dy * bow, cy = py + dy * .5 + dx * bow;
          c.beginPath(); c.moveTo(px, py); c.quadraticCurveTo(cx, cy, x1, y1); line("#091925", width);
          c.beginPath(); c.moveTo(px + width * .32, py); c.quadraticCurveTo(cx + width * .3, cy, x1, y1);
          line(dawn ? "#b46e49" : "#447575", width * .17);
          if (depth === 0) { tips.push({ x: x1, y: y1, angle }); return; }
          const lean = i === 1 ? .14 : i === 0 ? -.04 : 0;
          for (const fork of [-1, 1]) {
            grow(x1, y1, angle * .76 + lean + fork * (.36 + rng() * .5),
              length * (.64 + rng() * .19), width * .66, depth - 1);
          }
        }
        grow(0, 0, [ .09, -.19, .08 ][i], 83, 19, 5);
        for (let j = 0; j < 9; j++) {
          const dx = (rng() - .5) * 130;
          c.beginPath(); c.moveTo(0, -47); c.quadraticCurveTo(dx * .21, -3, dx, 5);
          line("#0e212b", 4 + rng() * 4);
        }
        const leaves = mulberry32(86 + i);
        for (const p of tips) {
          const radius = 15 + level * 4;
          if (level > 1 && i === 0 && leaves() < .42) {
            c.beginPath(); c.moveTo(p.x, p.y); c.quadraticCurveTo(p.x - 13, p.y + 38, p.x - 6, p.y + 84);
            line("#75bd9c88", 1.3);
          }
          for (let k = 0; k < 22; k++) {
            const a = leaves() * tau, r = Math.sqrt(leaves()) * radius;
            const lx = p.x + Math.cos(a) * r * (i === 1 ? 1.6 : 1);
            const ly = p.y + Math.sin(a) * r * (i === 1 ? .68 : 1);
            c.beginPath(); c.ellipse(lx, ly, 3 + leaves() * 7, 1.5 + leaves() * 3.8, p.angle + a * .42, 0, tau);
            c.fillStyle = foliage[Math.floor((1 - Math.sin(a)) * 1.45 + leaves() * 2)]; c.fill();
          }
          if (level === 3) {
            halo(p.x, p.y, 19, "#fff09873");
            for (let k = 0; k < 5; k++) disc(p.x + Math.cos(k * tau / 5) * 4, p.y + Math.sin(k * tau / 5) * 4, 2.5, "#fff4cf");
            disc(p.x, p.y, 2.8, "#ffbc44");
          }
        }
        c.restore();
        const crown = { x: x + (i === 1 ? 10 : 0), y: y - size * 196 };
        if (level === 3) halo(crown.x, crown.y, 142, tint + "3b");
        return crown;
      });
      // 島の真下にだけ、その木と灯の像を映す。水際では水平線と画角も変える。
      screen.drawImage(c.canvas, 0, 0);
      for (const { x, y } of roots) {
        c.save(); c.globalAlpha = low ? .53 : .36;
        for (let off = 0; off < Math.min(H - y - 16, low ? 219 : 155); off += 3) {
          const drift = Math.sin(off * 1.9) * (2 + off / 12);
          c.drawImage(screen.canvas, x - 163, y - off * 1.36, 326, 3, x - 163 + drift, y + 15 + off, 326, 2);
        }
        c.restore();
      }
      function keeper(x, y, robe, glow) {
        oval(x, y + 2, 20, 4, "#03102091");
        c.fillStyle = robe; c.beginPath(); c.moveTo(x - 13, y);
        c.quadraticCurveTo(x, y - 66, x + 13, y); c.fill();
        disc(x, y - 31, 12, robe); disc(x + 2, y - 30, 8, "#172236");
        disc(x + 6, y - 31, 1.7, "#ffffc7");
        if (glow) {
          path({ x, y: y - 16 }, { x: x + 17, y: y - 22 }, 1, robe, 6);
          halo(x + 18, y - 24, 42, "#fdab29d9"); disc(x + 18, y - 24, 5.4, "#fff4b6");
        }
      }
      const stageY = roots[1].y - 16;
      if (phase === "seed" || phase === "plan") keeper(494, stageY, "#d46a38", true);
      else {
        oval(494, stageY - 2, 17, 9, "#9f4b34"); disc(508, stageY - 7, 7, "#d26e42");
      }
      keeper(621, stageY, "#397988", work === "teach");
      if (dawn && work === "teach") keeper(668, stageY + 6, "#8f657a", true);
      for (let i = 0; i < 125; i++) {
        const x = rand() * W, y = horizon - 126 + rand() * 269;
        if (i % 4 === 1) halo(x, y, 10, "#ffc648cc");
        disc(x, y, rand() * 2.4 + .6, "#ffe68fbd");
      }
      c.fillStyle = fade(0, H, ["#06122a10", "#06122a00", "#06122a00", "#030f20cd"]);
      c.fillRect(0, 0, W, H);
      return crowns;
    }
    // 背景は一手ごとに一度だけ描く。光と雨の短いカットは音と同じ譜面を使う。
    function film(canvas, forest, notes, overlap) {
      const c = canvas.getContext?.("2d");
      if (!c) return;
      if (frameId) cancelAnimationFrame(frameId);
      frameId = 0;
      const { levels, work, phase, low, hz } = forest;
      const key = [phase, work, low, hz, ...levels].join("/");
      if (!picture) {
        const still = document.createElement("canvas");
        still.width = canvas.width; still.height = canvas.height;
        picture = { still, screen: c };
      }
      const { still } = picture;
      if (picture.key !== key) {
        const ink = still.getContext("2d");
        if (!ink) return;
        picture.crowns = paint(ink, c, levels, work, phase, low, hz);
        picture.key = key;
      }
      const { crowns } = picture;
      c.drawImage(still, 0, 0);
      if (REDUCED || Preferences.readingComfort || document.hidden || !notes.length) return;
      const start = performance.now();
      if (overlap && picture.events) {
        const elapsed = (start - picture.start) / 1000;
        const prior = picture.events.filter(n => n.at + 1.55 > elapsed).map(n => ({ ...n, at: n.at - elapsed }));
        notes = prior.concat(notes);
      }
      picture.events = notes;
      picture.start = start;
      const duration = Math.max(...notes.map(n => n.at)) + 1.55;
      let last = -100;
      function expose(now) {
        frameId = 0;
        if (document.hidden) return;
        const t = (now - start) / 1000;
        if (t >= duration) { c.drawImage(still, 0, 0); return; }
        frameId = requestAnimationFrame(expose);
        if (now - last < 40) return;
        last = now;
        c.drawImage(still, 0, 0);
        for (const note of notes) {
          const u = t - note.at;
          if (u < 0 || u > 1.54) continue;
          const { x, y } = crowns[note.tree];
          const descent = Math.max(0, 1 - u / .24);
          const fx = x + descent * 62, fy = y - descent * descent * y;
          c.save();
          c.globalAlpha = Math.pow(1 - u / 1.55, 1.8);
          c.globalCompositeOperation = "lighter";
          const gold = note.voice !== "water";
          const light = c.createRadialGradient(fx, fy, 2, fx, fy, 95);
          light.addColorStop(0, gold ? "#ffda80" : "#77eeff");
          light.addColorStop(1, "transparent");
          c.fillStyle = light; c.fillRect(fx - 95, fy - 95, 190, 190);
          c.beginPath(); c.arc(fx, fy, 7, 0, tau); c.fillStyle = "#fff9c7"; c.fill();
          if (!descent) {
            c.strokeStyle = gold ? "#ffefb5" : "#99fffa"; c.lineWidth = 2.2;
            c.beginPath(); c.arc(x, y, 125 * (u - .24), 0, tau); c.stroke();
            for (let j = 0; j < 14; j++) {
              const r = (u - .24) * (97 + j * 6), a = j * 2.39;
              c.beginPath(); c.arc(x + Math.sin(a) * r, y + Math.cos(a) * r + 58 * u * u, 3, 0, tau); c.fill();
            }
          }
          c.restore();
        }
      }
      frameId = requestAnimationFrame(expose);
    }
    return { arrange, film, stop };
  })();

  // 528. Distances are in garden units. One path for walking, the guide and low-motion stops.
  const GardenPath = (() => {
    const span = 9, middle = span / 2, home = -3.9, end = 11.8;
    const height = z => .22 + .45 * Math.sin(Math.PI * clamp(z / span, 0, 1));
    const place = z => z < 0 ? "州浜" : z < span ? "石橋" : "奥岸";
    const atPier = p => !p.peek && p.z<=-1.5 && Math.cos(p.yaw)<-.48;
    function clamp(n, lo, hi) { return Math.max(lo, Math.min(hi, n)); }
    function move(p, right, ahead) {
      const c = Math.cos(p.yaw), s = Math.sin(p.yaw);
      const z = clamp(p.z + ahead * c - right * s, -5, 13);
      const x = clamp(p.x + right * c + ahead * s, -4.2, 4.2);
      // Slide along a bank or the side of the bridge. Never snap onto it from open water.
      const inside = Math.abs(p.x) <= .97;
      p.z = inside ? z : p.z <= 0 ? Math.min(0, z) : Math.max(span, z);
      p.x = p.z > 0 && p.z < span ? clamp(x, -.97, .97) : x;
    }
    function target(p) {
      if (p.z <= 0 || p.z >= span) return middle;
      if (Math.cos(p.yaw) < 0) return p.z > middle + .15 ? middle : home;
      return p.z < middle - .15 ? middle : end;
    }
    function guide(p, stop, distance) {
      // Turn on the spot before walking. Keep facing the way we came back
      // from the station, so the next tap continues across the other half.
      const facing = stop < p.z ? Math.PI : 0;
      const turn = Math.atan2(Math.sin(facing - p.yaw), Math.cos(facing - p.yaw));
      const limit = distance * 1.32;
      p.tilt -= clamp(p.tilt, -distance, distance);
      if (Math.abs(turn) > limit) {
        p.yaw += Math.sign(turn) * limit;
        return false;
      }
      p.yaw = facing;
      // Center on solid ground before crossing, even if the visitor turned around.
      const bank = p.z <= 0 ? 0 : span;
      const dz = (Math.abs(p.x) > .97 ? bank : stop) - p.z;
      const length = Math.hypot(p.x, dz);
      const part = length ? Math.min(1, distance / length) : 1;
      p.x *= 1 - part;
      p.z += dz * part;
      if (part === 1 && Math.abs(p.z-stop)<1e-6) {
        Object.assign(p, { x: 0, z: stop, tilt: 0 });
        return true;
      }
      return false;
    }
    const fish = [
      { name:"金の鯉", hz:528, color:"#ffcf71", guide:"金の鯉は雫の島へ。好きな島に三粒植える。",
        trace:"床に落ちた雫の中で、金の鯉が尾を振った。" },
      { name:"朱の鯉", hz:417, color:"#ff8055", guide:"朱の鯉は風の島へ。好きな島に三粒植える。",
        trace:"朱の鯉が机の下を泳ぎ抜けた。足首に、ひとすじの風。" },
      { name:"白の鯉", hz:639, color:"#fff1dc", guide:"白の鯉は星の島へ。好きな島に三粒植える。",
        trace:"白の鯉が私の影を横切る。鱗から星がひとつ、こぼれた。" }
    ];
    function koi(i, time, visit) {
      const phase = time*.43+i*2.5;
      // Only the first fish that carried a mark dips towards the paper boat.
      // The brush, the light trail and the three hit targets share this pose.
      const turn=visit?.escort===i ? visit.turn : 0;
      return { x:.5+Math.sin(phase)*(.21-.044*turn), y:.46+Math.cos(phase)*(.18-.034*turn),
        phase, turn, hz:fish[i].hz };
    }
    function leaf(w,h) {
      // Opposite the whale, above the skiff on a short landscape screen.
      const wide=w>=1.5*h;
      return {x:wide ? .85 : .866, y:wide ? .288 : .45, size:clamp(Math.min(w,h)*.203,60,126)};
    }
    function floatBoat(visit,elapsed) {
      const t=clamp((elapsed-.56-visit.lag)/1.12,0,1);
      visit.glide=t*t*(3-2*t);
      visit.turn=Math.sin(Math.PI*t);
      visit.bow=Math.sin(Math.PI*clamp(elapsed/(.56+visit.lag),0,1));
    }
    function dock(w,h) {
      if (w>=h*1.5) return {x:.855,y:.49,layout:"side"};
      // Beside the boat, the compact label and gap occupy 124 CSS pixels.
      if (h<=580) return {x:.5-62/w,y:.79,layout:"compact"};
      return {x:.5,y:.765,layout:"below"};
    }
    // The fish and the lights follow the same curved path, in either body of water.
    function current(ax,ay,bx,by,bend) {
      const dx=bx-ax, dy=by-ay, distance=Math.hypot(dx,dy) || 1;
      const turn=clamp(bend/distance,-.26,.26);
      return u => {
        const bow=4*turn*u*(1-u), tangent=4*turn*(1-2*u);
        return { x:ax+dx*u-dy*bow, y:ay+dy*u+dx*bow,
          angle:Math.atan2(dy+dx*tangent,dx-dy*tangent) };
      };
    }
    return { span, middle, home, end, place, atPier, height, clamp, move, target, guide, fish, koi, leaf, floatBoat, dock, current };
  })();

  // The same folded hull, lamp and reflection cross the surface of the
  // pond and the water in front of the other gate.
  function paperBoat(c,x,y,size,to,t) {
    const voice=to==="A", lit=voice?"#ffca6a":"#79f5e8";
    c.save(); c.translate(x,y+size*.045*Math.sin(t*2.8)); c.scale(size,size);
    const glow=c.createRadialGradient(0,-.38,.02,0,-.38,1.28);
    glow.addColorStop(0,lit+"ce");glow.addColorStop(1,lit+"00");
    c.fillStyle=glow;c.fillRect(-1.3,-1.68,2.6,2.6);
    c.fillStyle=lit+"96";
    for(let i=0;i<6;i++){
      const w=.67-.1*i;
      c.fillRect(-w*.5+.09*Math.sin(3*t+i*1.7),.15+i*.103,w,.039);
    }
    c.rotate(.045*Math.sin(2.6*t));
    function fold(tint,...v){
      c.beginPath();for(let i=0;i<v.length;i+=2)c.lineTo(v[i],v[i+1]);
      c.closePath();c.fillStyle=tint;c.fill();c.lineWidth=.021;c.strokeStyle="#43384b";c.stroke();
    }
    fold("#ad7357",-.99,-.43,0,-.56,.99,-.43,0,-.03);
    fold("#fff4cf",-.46,-.2,0,-.78,.46,-.2);
    fold("#ecbd89",0,-.78,.46,-.2,0,-.09);
    fold("#ffe7b6",-.99,-.43,.32,-.13,.56,.06,-.53,.06);
    fold("#fff9dd",.99,-.43,-.53,.06,.53,.06);
    fold(lit,0,-.11,-.16,-.045,0,.04,.16,-.045);
    c.fillStyle="#fffde4";c.beginPath();c.arc(0,-.96,.181,0,Math.PI*2);c.fill();
    if(!voice){c.fillStyle="#377270";c.beginPath();c.arc(.069,-1.01,.14,0,Math.PI*2);c.fill();}
    c.restore();
  }

  function lightCurrent(c, curve, size, time, color) {
    c.save();
    c.beginPath();
    for (let j=0;j<=24;j++) {
      const p=curve(j/24);
      c.lineTo(p.x,p.y);
    }
    c.lineWidth=size*.008; c.strokeStyle=color+"29"; c.stroke();
    c.lineWidth=size*.002; c.strokeStyle=color+"ad"; c.stroke();
    for (let i=0;i<12;i++) {
      const u=(i/12+time*.32)%1, p=curve(u);
      const r=size*(i%3 ? .0045 : .008)*Math.sin(Math.PI*u);
      c.fillStyle=color+"47"; c.beginPath(); c.ellipse(p.x,p.y,3*r,2*r,p.angle,0,Math.PI*2); c.fill();
      c.fillStyle="#fff9ce"; c.beginPath(); c.ellipse(p.x,p.y,r*1.4,r,p.angle,0,Math.PI*2); c.fill();
    }
    c.restore();
  }

  // A bent spine carries the paired fins and tail. Use the same markings at both scales.
  function paintKoi(c,i,x,y,angle,size,t) {
    const hue=GardenPath.fish[i].color, beat=Math.sin(t)*.22;
    const spot=(u,v,a,b,ink,tilt=0)=>{
      c.beginPath(); c.ellipse(u,v,a,b,tilt,0,Math.PI*2); c.fillStyle=ink; c.fill();
    };
    c.save(); c.translate(x,y); c.rotate(angle); c.scale(size,size);
    spot(-.12,.14,1.25,.4,"#06152055");
    c.translate(-.78,beat*.4); c.rotate(-beat*1.55);
    c.beginPath(); c.moveTo(.16,0);
    c.bezierCurveTo(-.24,-.06,-.37,-.42,-.93,-.49);
    c.quadraticCurveTo(-.86,-.11,-.55,0);
    c.quadraticCurveTo(-.88,.12,-.93,.49);
    c.bezierCurveTo(-.37,.42,-.24,.06,.16,0);
    const silk=c.createLinearGradient(-.9,0,.1,0);
    silk.addColorStop(0,"#ffefd9b3"); silk.addColorStop(.51,hue+"c9"); silk.addColorStop(1,hue);
    c.fillStyle=silk; c.fill();
    c.lineWidth=.017; c.strokeStyle="#fff7d486"; c.stroke();
    for(const s of [-1,1]) for(let j=1;j<=3;j++) {
      c.beginPath(); c.moveTo(0,0); c.quadraticCurveTo(-.45,s*.08*j,-.67-.068*j,s*(.025+.12*j)); c.stroke();
    }
    c.rotate(beat*1.55); c.translate(.78,-beat*.4);
    for (const sign of [-1,1]) {
      spot(.06,sign*.38,.34,.13,hue+"c4",-sign*(.55+beat));
      spot(-.58,sign*.23,.21,.085,hue+"99",-sign*.52);
    }
    c.beginPath(); c.moveTo(-1.03,beat*.7);
    c.bezierCurveTo(-.42,-.26,.11,-.59,.74,-.3);
    c.quadraticCurveTo(1.31,0,.74,.3);
    c.bezierCurveTo(.11,.59,-.42,.26,-1.03,beat*.7);
    const coat=c.createLinearGradient(0,-.4,0,.4);
    coat.addColorStop(0,"#fff5cf"); coat.addColorStop(.44,hue); coat.addColorStop(1,["#b96b21","#bb361d","#a1abb9"][i]);
    c.fillStyle=coat; c.fill(); c.lineWidth=.018; c.strokeStyle="#ffeac08a"; c.stroke();
    spot(.57,0,.22,.215,i===1?"#fff2cb":"#cc472c");
    spot(-.32,-.055,.22,.15,i===0?"#ffeabe":i===1?"#992e1f":"#ec7556",.34);
    if(i===2) spot(.05,.14,.14,.1,"#505975");
    c.strokeStyle="#fffedd83"; c.lineWidth=.015;
    for(let j=0;j<4;j++) for(let k=-1;k<=1;k++) {
      const u=.23-.178*j-.05*Math.abs(k), v=k*.156;
      c.beginPath(); c.arc(u,v,.09,2.05,4.23); c.stroke();
    }
    spot(-.02,-.08,.38,.034,"#fffce39e");
    for(const sign of [-1,1]) {
      spot(.77,sign*.18,.066,.061,"#fff0a7");
      spot(.77,sign*.18,.055,.05,"#251b28");
      spot(.785,sign*.182-.018,.016,.014,"#fffedd");
    }
    c.restore();
  }

  // The same small reflection over the fish marks the destination below
  // and the note it brought back. Reuse the bridge's three silhouettes.
  function koiMark(c,tree,x,y,r) {
    const color=Inlet.colors[tree];
    c.save();
    c.translate(x,y);
    c.beginPath();c.arc(0,0,r,0,Math.PI*2);
    c.fillStyle="#071d2eee";c.fill();
    c.lineWidth=Math.max(1,r*.08);c.strokeStyle=color;c.stroke();
    c.scale(r/16,r/16);c.translate(-12,-12);
    c.lineCap="round";c.lineJoin="round";c.lineWidth=2.3;
    c.stroke(Inlet.symbol(tree));
    c.restore();
  }

  // A perspective camera above a slightly arched deck. Paint the distant landscape
  // and the pond first. Plants are seeded ink cutouts, shared by land and reflection.
  function paintGarden(canvas, ctx, tide) {
    const { height, span, clamp } = GardenPath;
    const swimmer=lakeBrush(ctx);
    const { sin, cos, abs, PI } = Math, tau = 2 * PI;
    let seed = 528;
    const rnd = () => ((seed = Math.imul(1664525, seed) + 1013904223 >>> 0) / 4294967296);
    function oval(c, x, y, w, h, color, angle = 0) {
      c.beginPath(); c.ellipse(x, y, w, h, angle, 0, tau);
      c.fillStyle = color; c.fill();
    }
    function glow(c, x, y, radius, color) {
      const g = c.createRadialGradient(x, y, 0, x, y, radius);
      g.addColorStop(0, color); g.addColorStop(1, color.slice(0,7)+"00");
      c.fillStyle = g; c.fillRect(x - radius, y - radius, radius * 2, radius * 2);
    }
    function fill(c, points, color) {
      if (!points.length) return;
      c.beginPath();
      for (const [x,y] of points) c.lineTo(x,y);
      c.closePath(); c.fillStyle = color; c.fill();
    }
    function wash(c, y, bottom, stops) {
      const g = c.createLinearGradient(0, y, 0, bottom);
      for (const [at, color] of stops) g.addColorStop(at, color);
      return g;
    }
    // A cutout is anchored at its foot. Omit the transparent rows above short
    // plants and rocks in both passes, keeping exactly the same world scale.
    function stamp(size, draw, top = 0) {
      const img = document.createElement("canvas");
      const cut = Math.floor(size * top / 400);
      img.width = size; img.height = size - cut;
      const c = img.getContext("2d");
      c.translate(0,-cut);
      c.scale(size / 400, size / 400); draw(c);
      return img;
    }
    // Draw the pine sprays once. Their palette and length pick a tile.
    const tile=96, needles=29, sheet=document.createElement("canvas");
    sheet.width=sheet.height=tile*8;
    const ink=sheet.getContext("2d");
    const baseSeed=seed;
    for (let i=0;i<64;i++) {
      const r=3+Math.floor(i/4);
      const color=["#0c2026","#10272a","#172d2a","#10212a"][i%4];
      ink.save();
      ink.translate((i%8+.5)*tile,(Math.floor(i/8)+.5)*tile);
      const k=tile/(r*3.55);
      ink.scale(k,k);
      oval(ink,0,0,r,r*.73,color);
      for(let j=0;j<needles;j++) {
        const angle=rnd()*4.2-.5, length=(rnd()*.8+.8)*r;
        fill(ink,[[-1.4,0],[cos(angle)*length,-sin(angle)*length],[1.4,-1.1]],j%9===0 ? "#71825093" : color);
      }
      ink.restore();
    }
    seed=baseSeed;
    function pine(lean) {
      return stamp(720, c => {
        const limb = (x,y,u,v,r) => {
          const dx = u-x, dy = v-y, n = r / Math.hypot(dx,dy);
          fill(c, [[x+dy*n,y-dx*n],[u+.55*dy*n,v-.55*dx*n],[u-.55*dy*n,v+.55*dx*n],[x-dy*n,y+dx*n]], "#1c1924");
          oval(c,u,v,r*.62,r*.62,"#1c1924");
          c.strokeStyle = "#c57e4c87"; c.lineWidth = .9;
          c.beginPath(); c.moveTo(x-dy*n,y+dx*n); c.lineTo(u-.55*dy*n,v+.55*dx*n); c.stroke();
        };
        function crown(x,y,w) {
          for (let i=0; i<35; i++) {
            const dx = (rnd()-.5)*w, dy = rnd()*w*.11 + dx*dx/w*.55;
            const a = x+dx, b = y+dy, r = (rnd()+.66)*w*.105;
            const slot=4*clamp(Math.round(r)-3,0,15)+i%4;
            const d=r*3.55;
            c.drawImage(sheet,(slot%8)*tile,Math.floor(slot/8)*tile,tile,tile,a-d/2,b-d/2,d,d);
            // Preserve the positions of the next sprays and all later scenery.
            for(let j=0;j<needles;j++) { rnd(); rnd(); }
          }
          for (let i=0;i<90;i++) {
            const dx = (rnd()-.5)*w;
            oval(c,x+dx,y+dx*dx/w*.55-w*rnd()*.12,.4+rnd()*1.6,.65, i%5 ? "#58714f99" : "#eca967b5", -rnd());
          }
        }
        let x = 200, y = 402;
        const crowns = [];
        for (let i=0;i<10;i++) {
          const dir = i%2 ? 1 : -1;
          const u = clamp(x+(rnd()-.5)*42 + lean*5,93,307), v = y-35;
          limb(x,y,u,v,16-i*1.48);
          if (i>=2) {
            const a = clamp(x+dir*(65+rnd()*(9-i)*9),93,307);
            const b = y-22-rnd()*18;
            limb(x,y,a*.6+x*.4,y-10,7.9-i*.65);
            limb(a*.6+x*.4,y-10,a,b,4.6-i*.35);
            crowns.push([a,b-13,82+(10-i)*4]);
            crowns.push([a*.6+x*.4,y-25,48]);
          }
          x=u; y=v;
        }
        for (const group of crowns) crown(...group);
        crown(x,y-18,113);
      });
    }
    const pines = [pine(-1),pine(1),pine(0)];
    const grass = stamp(144,c => {
      oval(c,200,394,96,11,"#1c2727");   // 根元の土。丸い株の足もとに沿わせ、近くで見ても平らに切れない。
      for (let i=0;i<100;i++) {
        const x = 200+(rnd()-.5)*182, dx = (rnd()-.5)*278, h = 56+130*rnd(), foot = 403-13*((x-200)/91)**2;
        fill(c,[[x-6,foot],[x+dx*.32,410-h*.79],[x+dx,400-h],[x+dx*.36,422-h*.72],[x+6,foot]],
          ["#202a28","#253832","#3b5139","#4e633d","#b9a45a"][i%5]);
      }
    },208);
    const rocks = Array.from({length:4}, () => {
      const y = 166+rnd()*105;
      return stamp(180,c => {
        const ridge = [[8,388],[32,y+40],[140,y],[290,y+14],[360,y+76],[394,392]];
        fill(c,[...ridge,[339,400],[65,400]],wash(c,y,400,[[0,"#5b4950"],[1,"#141724"]]));
        fill(c, [ridge[1],ridge[2],ridge[3],[210,y+51]], "#897062");
        fill(c, [ridge[3],ridge[4],ridge[5],[332,378]], "#b37d54");
        fill(c, [ridge[0],ridge[1],[210,y+51],[92,397]], "#201c2a9a");
        for(let i=0;i<380;i++) oval(c,70+rnd()*260,y+46+rnd()*(340-y),rnd()*3,1.2,"#dbc68e44");
      },y-5);
    });
    // Small objects carry the warm side light in their own cutouts. Their
    // detail is painted once, including the glints that appear in reflection.
    function light(c,x,y,r,stops) {
      const g=c.createRadialGradient(x,y,0,x,y,r);
      for(const [at,ink] of stops) g.addColorStop(at,ink);
      return g;
    }
    const lantern = stamp(360,c=>{
      const stone="#211f30", bronze="#84503c";
      glow(c,200,160,189,"#ff9c35ae");
      // The right-hand face catches the sunset, the left stays cool.
      function block(y,h,a,b,face,edge) {
        fill(c,[[200-a,y],[200+a,y],[200+b,y+h],[200-b,y+h]],face);
        fill(c,[[200+a*.48,y],[200+a,y],[200+b,y+h],[200+b*.48,y+h]],edge);
      }
      block(235,123,30,38,wash(c,240,358,[[0,stone],[.44,"#494054"],[1,"#262133"]]),"#6e4740");
      block(245,103,3,4,"#24202ec7","#bd7856");
      block(342,9,51,55,"#ad7150","#eaaa62");
      block(351,20,55,80,"#403445",bronze);
      block(371,5,80,87,"#6e4850","#e4a06b");
      block(376,24,87,91,stone,"#513640");
      block(208,13,91,98,"#ffc16a","#ffdf86");
      block(221,10,98,96,stone,"#6a4040");
      block(231,18,82,51,"#493345",bronze);
      block(106,105,72,72,stone,bronze);
      c.fillStyle=light(c,203,163,85,[[0,"#fffef0"],[.48,"#ffecac"],[1,"#e68838"]]);
      c.fillRect(137,115,126,95);
      for(const x of [153,176,219,242]){
        c.fillStyle=x===153||x===242?"#663322":"#99512bc2";
        c.fillRect(x,115,5,96);
      }
      for(const y of [131,190]) { c.fillStyle="#8f4a27b0"; c.fillRect(137,y,126,4); }
      block(106,11,88,82,stone,"#c37644");
      block(98,10,151,133,"#15172b","#79433b");
      // Curved, upturned eaves and a small lotus finial.
      c.beginPath(); c.moveTo(43,88); c.quadraticCurveTo(105,99,171,47);
      c.lineTo(229,47); c.quadraticCurveTo(295,99,357,88);
      c.lineTo(349,103); c.lineTo(51,103); c.closePath();
      c.fillStyle=wash(c,47,103,[[0,"#66505a"],[.73,"#352c3e"],[1,stone]]); c.fill();
      c.beginPath(); c.moveTo(215,47); c.lineTo(229,47); c.quadraticCurveTo(295,99,357,88);
      c.lineTo(349,103); c.lineTo(265,103); c.closePath(); c.fillStyle=bronze; c.fill();
      c.strokeStyle="#eeb879"; c.lineWidth=4; c.beginPath(); c.moveTo(229,47);
      c.quadraticCurveTo(295,99,357,88); c.stroke();
      block(43,9,32,36,"#372b38","#b77651");
      oval(c,200,33,22,17,light(c,213,22,33,[[0,"#f5b46b"],[.38,"#794549"],[1,stone]]));
      fill(c,[[194,24],[201,4],[207,24]],"#9c6951");
      glow(c,200,163,115,"#ffc248be"); glow(c,201,162,52,"#fffcda");
      oval(c,200,163,11,21,"#fffce3");
    });
    const lampPool=stamp(160,c=>glow(c,200,200,200,"#ffc461a6"));
    const spirit=stamp(320,c=>{
      glow(c,200,240,196,"#c9ff87ac");
      c.lineCap=c.lineJoin="round";
      c.beginPath(); c.moveTo(178,36); c.lineTo(178,96);
      c.bezierCurveTo(178,136,222,136,222,96); c.lineTo(222,36);
      c.moveTo(200,126); c.lineTo(200,184);
      for(const [w,ink] of [[15,"#77442b"],[12,"#edaa3e"],[7,"#fff4a3"]]) {
        c.lineWidth=w; c.strokeStyle=ink; c.stroke();
      }
      for(const s of [-1,1]) {
        const x=200+22*s;
        glow(c,x,36,32,"#ffdc6dc4"); oval(c,x,36,8,9,"#fffbd0");
        c.save(); c.translate(200,176); c.scale(s,1); c.rotate(s===1?-.62:-.33);
        c.beginPath(); c.moveTo(-3,0); c.quadraticCurveTo(21,-43,95,-13);
        c.quadraticCurveTo(54,24,-3,0); c.closePath();
        c.fillStyle=wash(c,-25,12,[[0,"#ffffa1"],[.39,"#afd845"],[1,"#40813d"]]); c.fill();
        c.lineWidth=3; c.strokeStyle="#f8f180"; c.beginPath();
        c.moveTo(4,0); c.quadraticCurveTo(23,-13,81,-13); c.stroke(); c.restore();
        oval(c,200+37*s,365,30,19,wash(c,347,387,[[0,"#234533"],[.76,"#68a244"],[1,"#cccf51"]]),s*.29);
        oval(c,200+85*s,296,20,38,wash(c,261,329,[[0,"#c7e56d"],[.52,"#75ad40"],[1,"#2e6842"]]),-s*.42);
      }
      oval(c,200,269,91,102,light(c,220,202,167,[[0,"#fffdb1"],[.37,"#c6e96a"],[.68,"#85c44a"],[.91,"#397f48"],[1,"#2b573d"]]));
      // Fine moss flecks, independent of the seed that lays out the garden.
      for(let j=0;j<1850;j++){
        const t=j*2.4, r=Math.sqrt((j+.5)/1850);
        c.fillStyle=j%3?"#2c68202d":"#ffffb350";
        c.fillRect(199+90*r*cos(t),268+101*r*sin(t),1.8,2.2);
      }
      c.lineWidth=5; c.strokeStyle="#ffeb89c4"; c.beginPath(); c.ellipse(200,269,89,100,0,3.48,6.55); c.stroke();
      oval(c,224,192,20,7,"#ffffcb86",.31);
      for(const [x,y,r] of [[148,217,4],[156,212,3],[252,217,4],[244,212,3]]) oval(c,x,y,r,r,"#fff7a1");
      glow(c,200,328,44,"#fff59084");
      c.strokeStyle="#fff5a0"; c.lineWidth=5; c.beginPath();
      c.moveTo(200,346); c.quadraticCurveTo(181,338,180,317);
      c.lineTo(200,333); c.lineTo(220,317); c.quadraticCurveTo(219,338,200,346); c.stroke();
      fill(c,[[200,305],[207,315],[200,324],[193,315]],"#fffcc1");
      for(const x of [160,240]) {
        const cheek=x+(x-200)*.44;
        glow(c,cheek,284,22,"#ff875a"); oval(c,cheek,284,13,7,"#ff9371d9");
        oval(c,x,258,14,20,wash(c,238,278,[[0,"#0c192a"],[.58,"#10232a"],[1,"#356053"]]));
        oval(c,x+4,250,5,6,"#fffef3"); oval(c,x-4,269,3,2,"#a6edbc");
      }
      c.lineWidth=5; c.strokeStyle="#263f30"; c.beginPath(); c.arc(200,274,12,.3,PI-.3); c.stroke();
    });
    const gate = stamp(640,c => {
      // A single, lit train window between two stones.
      glow(c,200,215,194,"#ffca6099");
      c.fillStyle="#1c2232"; c.fillRect(123,100,154,300);
      c.fillStyle=wash(c,113,363,[[0,"#fff0ac"],[1,"#de724c"]]); c.fillRect(136,113,128,250);
      c.fillStyle="#5b3a36"; c.fillRect(196,113,8,250); c.fillRect(136,207,128,7);
      c.fillStyle="#1d202d"; c.fillRect(32,93,336,18); c.fillRect(100,371,200,29);
      fill(c,[[12,95],[200,22],[388,95]],"#202234");
      fill(c,[[50,95],[200,35],[350,95]],"#71443e");
      c.fillStyle="#dc9158"; c.fillRect(24,92,352,3); c.fillRect(100,372,200,4);
      for (const x of [69,319]) {
        c.fillStyle="#231f31"; c.fillRect(x,108,12,292);
        c.fillStyle="#f2a758"; c.fillRect(x+10,108,2,287);
        oval(c,x+6,143,13,19,"#ffd073"); glow(c,x+6,143,48,"#ff992ca6");
      }
      oval(c,200,72,25,25,"#222133"); oval(c,200,72,21,21,"#ffe6a4");
      c.strokeStyle="#57383a"; c.lineWidth=3; c.beginPath();
      c.moveTo(200,55); c.lineTo(200,72); c.lineTo(210,79); c.stroke();
      glow(c,200,72,37,"#ffb75466");
    });
    // The same ochre skiff as the pond. A lateen sail is visible through the
    // break in the trees on the way home, before the landing comes into view.
    const skiff = stamp(480, c => {
      glow(c,209,237,164,"#ff974752");
      const rope=(points,color,width)=>{
        c.beginPath();
        for (const [x,y] of points) c.lineTo(x,y);
        c.strokeStyle=color; c.lineWidth=width; c.stroke();
      };
      rope([[23,351],[172,72],[361,352]],"#593737",2);
      rope([[171,53],[171,358]],"#2c222a",9);
      rope([[174,55],[174,358]],"#df9856",2);
      fill(c,[[167,49],[143,48],[113,59],[74,50],[90,65],[76,76],[114,83],[147,71],[167,70]],"#db6644");
      // The wind bows both edges of the sail. Fine seams follow the cloth.
      const sail = (side,w,y,h,light) => {
        const point=(t,u)=>[171+side*(8+u*w*(.12+.88*t+.18*sin(PI*t))+.13*w*sin(PI*t)),y+h*t-u*12*t];
        const edge=Array.from({length:25},(_,i)=>i/24);
        const line=[...edge.map(t=>point(t,0)),...edge.slice().reverse().map(t=>point(t,1))];
        fill(c,line,wash(c,y,y+h,[[0,"#ffe6a0"],[.58,light],[1,"#c25b38"]]));
        rope(line,"#7a4635",2.4);
        for(let i=1;i<=6;i++) rope([point(i/6,0),point(i/6,1)],"#6f332e6e",2.7);
        for(const t of [.18,.72]) rope(edge.map(v=>point(v,t)),"#fff5c648",2);
      };
      sail(-1,102,154,169,"#de8251");
      sail(1,160,78,235,"#ffc66e");
      oval(c,254,229,32,32,"#943d30");
      oval(c,251,228,27,27,"#ffdc8b");
      fill(c,[[251,207],[255,225],[272,229],[255,233],[251,249],[247,233],[230,229],[247,225]],"#a04939");
      for (const x of [62,324]) {
        c.fillStyle="#3a2631"; c.fillRect(x-3,301,6,52);
        glow(c,x,302,48,"#ff9d27");
        oval(c,x,302,10,14,"#fff0aa");
      }
      fill(c,[[12,334],[94,345],[263,346],[390,312],[337,380],[295,399],[78,399]],"#542838");
      fill(c,[[19,341],[142,359],[294,354],[383,323],[350,363],[274,381],[78,389]],"#ca5f31");
      rope([[14,333],[106,346],[246,347],[342,330],[391,311]],"#ffd583",8);
      rope([[55,368],[130,378],[297,365],[358,346]],"#ffb553",3);
      rope([[104,338],[240,397]],"#59312e",9);
      rope([[104,335],[238,394]],"#ffda94",3);
    },36);
    const bollard=stamp(156, c=>{
      fill(c,[[140,115],[263,115],[270,400],[134,400]],"#3d2930");
      fill(c,[[160,118],[187,118],[177,396],[148,396]],"#9d5742");
      fill(c,[[240,118],[258,118],[265,397],[248,397]],"#261f2d");
      for (const y of [214,235,256]) {
        oval(c,200,y+3,83,22,"#624232");
        oval(c,200,y,82,18,"#d09658");
        oval(c,200,y-6,78,10,"#f0bf7c");
      }
      c.fillStyle="#795043"; c.fillRect(130,100,140,48);
      oval(c,200,143,70,12,"#e5944a"); oval(c,200,104,70,15,"#ffd591");
      glow(c,200,94,120,"#ffad4877"); oval(c,200,99,39,12,"#fff8ca");
    });
    const objects = [];
    function put(image,x,z,size,y=height(z)) { objects.push({image,x,z,size,y}); }
    for(let i=0;i<64;i++) {
      const a=tau*i/64, x=27*cos(a), z=5+27*sin(a);
      if (sin(a)>.81 && x>-8 && x<13) continue;
      const tree=2+6*rnd(), rock=2+4*rnd();
      if (z<-8 && abs(x)<11) continue;
      put(pines[i%3],x,z,tree,0);
      put(rocks[i%4],x,z,rock,0);
    }
    for(const [x,z,size,i] of [[-5.8,-.55,6,1],[5.8,.3,7.5,0],[-4,10.2,5.8,2],[5,13,4.4,0],
      [-4.25,-6.3,4.75,0],[4.1,-6.6,6.2,1],[-6.1,16,7.2,2],[1.6,17,4,0],[-9,5,3.3,1],[11,7,4.1,0]]) {
      put(rocks[i],x,z,size*.59,0); put(pines[i],x,z,size,.18);
    }
    for(const [x,z] of [[-1.6,.25],[1.6,8.7],[3.5,-5.9],[-3.9,14.3]]) {
      put(rocks[1],x,z,1.25,0); put(lantern,x,z,2.15,.34);
    }
    put(gate,0,16.5,3.2);
    put(skiff,-.87,-10.9,3.52,0);
    for(const x of [-1.12,1.12]) for(const z of [-6.35,-8.85]) put(bollard,x,z,.85);
    for(let i=0;i<36;i++) {
      const x=(i%2?1:-1)*(1.64+rnd()*3.6), z=14.3+rnd()*2.6;
      put(i%3 ? grass : rocks[i%4],x,z,1.2+rnd()*1.45);
    }
    for(let i=0;i<160;i++) {
      const x=(i%2?1:-1)*(1.4+rnd()*5), z=(i%4<2 ? -.07 : 9.07)+(rnd()-.5)*.66;
      put(i%3?grass:rocks[i%4], x,z,.23+rnd()*.85,i%3?.2:0);
    }
    for(let i=0;i<60;i++) {
      const x=(i%2?1:-1)*(5.15+rnd()), z=i%4<2?-rnd()*6:9+rnd()*7;
      put(i%3?grass:rocks[i%4],x,z,.8+rnd()*2);
    }
    for (const [x,z,r] of [[-4.6,2,1.5],[-5,3,1.85],[-2.8,6,.94],[5.4,2,1],[5.8,2.45,.75],[5.7,7,1.4]]) {
      put(rocks[2],x,z,r,0);
    }
    // The inlays and the handheld chimes share the same etching. The order
    // changes with the music, without disturbing the seeded garden.
    const seals = Inlet.colors.map((color,tree) => stamp(192,c=>{
      oval(c,200,200,193,193,"#543934");
      oval(c,200,200,181,181,"#f2cd8c");
      oval(c,200,200,165,165,"#26333b");
      c.strokeStyle=color; c.lineWidth=5;
      c.beginPath(); c.arc(200,200,147,0,tau); c.stroke();
      if (typeof Path2D!=="undefined") {
        c.translate(44,44); c.scale(13,13);
        c.lineWidth=2.3; c.lineJoin=c.lineCap="round";
        c.stroke(Inlet.symbol(tree));
      }
    }));
    const fixed=objects.length;
    function hangLights(stones) {
      objects.length=fixed;
      for(const {i,tree,z,answer} of stones) {
        if(!answer) continue;
        const light = stamp(240,c=>{
          const color=Inlet.colors[tree];
          glow(c,200,218,195,color+"bc");
          c.fillStyle="#252334"; c.fillRect(193,255,14,145);
          oval(c,200,213,70,85,color);
          oval(c,200,213,41,76,"#fff9d6");
          for(let j=0;j<7;j++) {
            const w=70*Math.sqrt(1-((j-3)/4)**2);
            c.fillStyle="#79562d70"; c.fillRect(200-w,150+j*21,2*w,3);
          }
          c.fillStyle="#322930"; c.fillRect(118,122,164,19); c.fillRect(128,288,144,15);
        });
        put(light,i===1 ? -1.24 : 1.24,z,1.24);
      }
    }
    const stars = Array.from({length:420},()=>[tau*rnd(), .08+rnd()*.95, rnd()]);
    const gravel = Array.from({length:1700},(_,i)=>{
      const x = rnd()*11-5.5, z = i%2 ? -rnd()*5.7 : span+rnd()*6.7;
      return [x,z,.004+rnd()*.019,["#ebcc96ad","#4027418c","#ffe3b193","#3b22336b","#bf896398"][i%5]];
    });
    // Shallow rake marks in the sand follow the banks in world space.
    const furrows=[];
    for (const sign of [1,-1]) for(let i=0;i<24;i++) {
      const line=Array.from({length:19},(_,j)=>{
        const x=(j-9)*.31;
        const z=(sign>0?span:0)+sign*(.23+i*.154+.087*sin(x*2+i*.14)+.1*cos(x*1.34-.7));
        return [x,.221,z];
      });
      furrows.push([...line,...line.slice().reverse().map(([x,y,z])=>[x,y,z+.018])]);
    }
    const ripples = Array.from({length:560},()=>[rnd(),rnd(),rnd()]);
    const motes = Array.from({length:110},()=>[rnd()*16-8,rnd()*19-5,rnd()*2.8+.27]);
    const deck=(x,z,h=0)=>[x,height(z)+h,z];
    // The grain belongs to the planks. Build it once, not on every footstep.
    const grain=Array.from({length:15},(_,n)=>Array.from({length:21},(_,j)=>{
      const x=sin(j*84+n*13)*.89,z=n*.6+.05+(j*53%17)*.03;
      return [deck(x,z),deck(x+.027+sin(n*j)*.035,z+.012),deck(x-.05,z+.014)];
    }));
    // E90: 「池の下に、街がある。」を、のぞけば見えるようにする。塔の影は初めからあり、
    // 石橋の石がひとつ鳴るたびに、左・中・右の順で窓に灯りがともる。音を消していても、鳴らした跡が残る。
    function sunken(c,w,h,lit) {
      const u=Math.min(w,h), top=h*(h>w ? .60 : .47), town=document.createElement("canvas");
      const W=town.width=Math.ceil(w*.5), H=town.height=Math.ceil((h-top)*.5), a=town.getContext("2d");
      const chance=n=>abs(sin(n*127.1+31.7)*43758.55)%1;
      for(let row=0;row<2;row++) {
        const tint=["#2f7f8e","#0d3c50"][row];
        let j=row*97;
        for(let x=-u*.03;x<W+u*.03;j++) {
          const wide=u*(.021+.027*chance(j))*(1+.3*row), tall=H*(.3+.52*chance(j+.5))*(1-.24*row), y=H-tall, mid=x+wide*.5;
          const on=lit & (1<<clamp(Math.floor(mid/W*3),0,2));
          a.globalAlpha=.5+row*.32;
          a.fillStyle=wash(a,y-wide,H,[[0,tint],[.62,tint],[1,"#061b2d"]]);
          a.fillRect(x,y,wide,tall);
          if(chance(j+.2)>.42) fill(a,[[x-wide*.12,y],[mid,y-wide*(.8+chance(j+.3))],[x+wide*1.12,y]],tint);
          else oval(a,mid,y,wide*.5,wide*.58,tint);
          const pane=Math.max(1.5,wide*.145);
          for(let k=0;k<7;k++) {
            const wx=x+wide*(.2+.24*Math.floor(chance(j+k*.7)*3)), wy=y+tall*(.06+.115*k);
            if(chance(j*3+k)>.68) continue;
            if(on && k%2===0) { a.globalAlpha=.9; glow(a,wx,wy,wide*1.1,"#ffb95a80"); }
            a.globalAlpha=on ? 1 : .16;
            a.fillStyle=on ? "#ffeab4" : "#9fd6d2";
            a.fillRect(wx,wy,pane,pane*1.7);
          }
          x+=wide*(1.02+.5*chance(j+.8));
        }
      }
      // 水ごしの揺れ。横の帯ごとに、わずかにずらして写す。
      const band=Math.max(2,Math.round(u*.007));
      c.save(); c.globalAlpha=lit ? .9 : .72;
      for(let y=0;y<H;y+=band) {
        const s=Math.min(band,H-y);
        c.drawImage(town,0,y,W,s,u*.0045*sin(y*.19)*sin(y*.031+1),top+y*2,w,s*2);
      }
      c.restore();
      for(let i=0;i<3;i++) if(lit & (1<<i)) glow(c,w*(i+.5)/3,h*1.02,u*.42,"#ffb65f3d");
    }
    // Paint the margins into the existing reflection buffer. Leave the
    // moving fish, Aida and the route of the skiff clear of the leaves.
    function pondBank(c,w,h) {
      const u=Math.min(w,h);
      c.fillStyle=wash(c,0,h,[[0,"#1e23397a"],[.23,"#39223a75"],[.52,"#053347a8"],[.8,"#0a384dc9"],[1,"#061b2d"]]);
      c.fillRect(0,0,w,h);
      glow(c,w*.42,h*.19,u*.55,"#ffab6c54");
      glow(c,w*.27,h*.69,u*.57,"#288fa151");
      glow(c,w*.91,h*.36,u*.49,"#41346e5c");
      sunken(c,w,h,tide.been ? 7 : tide.city|0);
      // Long broken reflections, under the fine ripples.
      for(let j=0;j<78;j++) {
        const x=w*(.5+.53*sin(j*7.19)), y=h*(.5+.5*sin(j*30.14));
        const r=u*(.088+.067*cos(j*4.25));
        fill(c,[[x-r,y],[x-r*.35,y-u*.004],[x+r,y],[x,y+u*.004]],y<h*.4?"#ffbf8530":"#8ecaca26");
      }
      function pad(x,y,r,a,bloom=false) {
        c.save(); c.translate(w*x,h*y); c.scale(r*u,r*u);
        oval(c,.02,.17,1.19,.84,"#00152073");
        c.beginPath(); c.ellipse(0,.05,1.15,.78,0,0,tau);
        c.strokeStyle="#e7cf9559"; c.lineWidth=.018; c.stroke();
        c.save(); c.scale(1,.68); c.rotate(a);
        c.beginPath(); c.moveTo(-.08,0); c.arc(0,0,1,.21,tau-.21); c.closePath();
        c.fillStyle=light(c,-.26,.08,1.35,[[0,"#5f936e"],[.5,"#297160"],[.93,"#11454a"],[1,"#597e5a"]]); c.fill();
        c.lineWidth=.029; c.strokeStyle="#b3ba749f"; c.stroke();
        for(let n=1;n<=10;n++){
          const t=n*tau/11;
          fill(c,[[-.08,0],[.95*cos(t),.95*sin(t)],[.74*cos(t+.036),.74*sin(t+.036)]],"#ddeb9973");
        }
        for(const [x,y,s] of [[-.38,-.41,.086],[-.51,-.27,.042],[.15,.68,.056]]){
          oval(c,x,y,s,s,"#14454e"); oval(c,x+s*.2,y-s*.42,s*.81,s*.81,"#a9e2c6");
          oval(c,x,y-s*.74,s*.4,s*.4,"#fffaca");
        }
        c.restore();
        if(bloom) {
          glow(c,.24,-.25,1.1,"#ffc5a34d");
          c.translate(.24,-.26);
          for(let layer=0;layer<2;layer++){
            c.save(); c.scale(layer?.59:1,layer?.45:.61);
            c.rotate(layer?.4:0);
            const pink=wash(c,0,-.77,[[0,"#d26771"],[.66,"#ffb5a6"],[1,"#fff4cd"]]);
            for(let i=0;i<9;i++){
              c.rotate(tau/9); c.beginPath(); c.moveTo(0,0);
              c.quadraticCurveTo(-.39,-.34,0,-.78);
              c.quadraticCurveTo(.39,-.34,0,0); c.fillStyle=pink; c.fill();
            }
            c.restore();
          }
          oval(c,0,0,.2,.117,"#ffaf55"); oval(c,0,-.042,.145,.079,"#fff6b2");
        }
        c.restore();
      }
      pad(.006,.27,.078,.94); pad(.154,.204,.045,-1.62); pad(.066,.22,.084,2.3,true);
      pad(.962,.147,.073,2.11); pad(.998,.208,.049,.54);
      pad(.01,.741,.11,-1.8); pad(.108,.778,.054,.51); pad(.041,.697,.061,2.78);
      pad(.902,.779,.056,-2.11); pad(.991,.652,.093,-.48); pad(.952,.725,.092,1.93,true);
      for(let j=0;j<27;j++) {
        const x=w*(.5+.487*sin(j*2.6)), y=h*(.53+.38*cos(j*7.25));
        if (Math.abs(x-w*.5)<w*.25 && y<h*.68) continue;
        oval(c,x,y,u*.009,u*.0037,j%2?"#fbba86b5":"#ffdea2bc",sin(j*2));
      }
    }
    function greet(visit,w,h,t) {
      const {leaf,bow,glide,to}=visit, u=leaf.scale*Math.min(w,h);
      const x=leaf.x*w, y=leaf.y*h+u*(.29+.023*sin(2.4*t));
      ctx.save();ctx.translate(x,y);ctx.scale(u,u);
      for(let i=0;i<3;i++) {
        ctx.beginPath();ctx.ellipse(0,.06,.48+i*.076+.024*sin(t*3-i),.135+i*.036,0,0,tau);
        ctx.strokeStyle=["#d3ffc7a0","#a1d5b755","#e3cc9f42"][i];ctx.lineWidth=.011;ctx.stroke();
      }
      ctx.save();ctx.scale(1,-.5);ctx.globalAlpha=.32;
      ctx.drawImage(spirit,-.5,-1,1,1);ctx.restore();
      glow(ctx,0,-.27,.77,"#9cde7980");
      oval(ctx,0,.06,.45,.149,"#102f38");
      oval(ctx,0,.015,.44,.147,wash(ctx,-.15,.17,[[0,"#b6c45c"],[1,"#276b5b"]]));
      for(let i=0;i<9;i++){
        const a=i*tau/9;
        fill(ctx,[[0,0],[.42*cos(a),.137*sin(a)],[.41*cos(a+.059),.132*sin(a+.059)]],"#deec9580");
      }
      fill(ctx,[[.05,0],[.44,-.034],[.44,.066]],"#18404a");
      ctx.save();ctx.rotate(-.058-.22*bow);ctx.scale(1,1-.15*bow);
      ctx.drawImage(spirit,-.5,-.95,1,1);ctx.restore();
      for(let i=-2;i<=2;i++)oval(ctx,.292+i*.032,-.05,.032,.079,"#fff1cb",i*.52);
      oval(ctx,.291,.004,.047,.021,"#ffac53");
      ctx.restore();

      const sx=x-.335*u, sy=y-.033*u;
      const path=GardenPath.current(sx,sy,w*.5,h*.46+.045*Math.min(w,h),u*(to==="A" ? .67 : -.67));
      const boat=path(glide);
      if(glide>0 && glide<1)for(let i=1;i<=8;i++){
        const point=path(Math.max(0,glide-i*.037));
        oval(ctx,point.x,point.y,u*(.08+i*.008),u*.015,"#ffeeb17c");
      }
      paperBoat(ctx,boat.x,boat.y,u*(.206+.128*glide),to,t);
    }

    // One opaque surface is shared by the distant view and the pond mirror.
    // Turning the camera never allocates a new surface per frame.
    let background, foreground, shade, view, tune;
    function layer(alpha) {
      const image=document.createElement("canvas");
      image.width=canvas.width; image.height=canvas.height;
      return image.getContext("2d",{alpha});
    }
    return function paint(p, time, wave, berth) {
      const W = canvas.width, H = canvas.height;
      if (p.tune!==tune) {
        tune=p.tune;
        hangLights(p.stones);
        view=null;
      }
      if (background === undefined || (background && (background.canvas.width!==W || background.canvas.height!==H))) {
        background=layer(false);
        view=null;
      }
      // Reuse the old vignette buffer for solid scenery. Never retain an
      // extra full-screen image or a copy of each camera angle.
      if (!shade || shade.w!==W || shade.h!==H) {
        foreground=layer(true);
        const edge=ctx.createRadialGradient(W*.5,H*.44,H*.1,W*.5,H*.5,Math.hypot(W,H)*.55);
        edge.addColorStop(0,"transparent"); edge.addColorStop(1,"#050a1b82");
        shade={w:W,h:H,edge};
      }
      const f = p.peek ? Math.min(H*1.13,Math.max(W*.63,Math.min(H*.93,W*1.04))) : Math.min(H*.90,W*.98);
      const horizon = H * (p.peek ? -.04 : .43 - .045*clamp((W/H-.45)/.65,0,1) + p.tilt);
      const yaw = p.peek ? PI/2 : p.yaw, c = cos(yaw), s = sin(yaw);
      const cx = p.peek ? 1.15 : p.x, cz = p.peek ? clamp(p.z, 3.2, 5.8) : p.z;
      const eye = height(cz) + (p.peek ? .57 : 1.45);
      const project = (x,z) => {
        const depth = (x-cx)*s + (z-cz)*c;
        return [W/2 + ((x-cx)*c - (z-cz)*s)*f/depth, f/depth];
      };
      const moon = p.peek ? 0 : .255 - yaw, mx = W/2 + f*Math.tan(moon);
      const radius = p.peek ? Math.min(W,H)*.106 : f*.074, rise = p.peek ? H*.5 : f*.257;
      const moonUp = cos(moon) > 0 && mx > -W && mx < 2*W;
      p.hit = p.skiff = null;
      function skyline(ctx) {
        const sky=wash(ctx,horizon-f*.89,horizon,[[0,"#041128"],[.35,"#122b53"],[.64,"#524775"],[.78,"#b75a73"],[.91,"#f7925e"],[1,"#ffcf82"]]);
        ctx.fillStyle=sky; ctx.fillRect(0,0,W,horizon+1);
        for(const [angle,alt,r] of stars) {
          const a = angle-yaw, x = W/2 + f*Math.tan(a);
          if(cos(a)>0 && x>0 && x<W) {
            const y=horizon-f*alt;
            if (r>.92) {
              glow(ctx,x,y,8,"#ffe4a052");
              ctx.fillStyle="#ffedd890"; ctx.fillRect(x-.35,y-4,.7,8);
            }
            oval(ctx,x,y,1.37*r,1.37*r,"#ffe8cabe");
          }
        }
        if(moonUp) {
          const y=horizon-rise;
          glow(ctx,mx,y,radius*4.8,"#ffb86c94");
          glow(ctx,mx,y,radius*1.64,"#ffda7c");
          oval(ctx,mx,y,radius,radius,wash(ctx,y-radius,y+radius,[[0,"#fffeed"],[.76,"#fff2c0"],[1,"#ffd885"]]));
          for(let j=0;j<11;j++){
            const x=mx+radius*.65*sin(j*21), v=y+radius*.61*cos(j*3);
            oval(ctx,x,v,radius*(.095+.047*sin(j*5)),radius*.106,"#d497570d",j);
          }
        }
        // Fine banks of cirrus rotate with the horizon. Leave the zenith open.
        if(!p.peek) for(let j=0;j<36;j++){
          const a=j*tau/36-yaw, x=W/2+f*Math.tan(a);
          if(cos(a)<=0 || x<-f*.62 || x>W+f*.62) continue;
          const y=horizon-f*(.10+.28*(.5+.5*cos(j*3.47)));
          const w=f*(.15+.08*sin(j*1.61));
          for(let n=0;n<6;n++){
            const u=x+w*cos(n*7+j), v=y+f*(.004*n+.007*sin(n+j));
            const r=w*(.64+.3*sin(n*3+j));
            fill(ctx,[[u-r,v],[u+r*.4,v-f*.008],[u+r,v-f*.006],[u,v+f*.004]],n<4?"#ee8b8425":"#ffbd8548");
          }
        }
        for(let i=0;i<3;i++) {
          const ridge=[[0,horizon+1]];
          for(let x=0;x<W+7;x+=7) {
            const a=Math.atan((x-W/2)/f)+yaw;
            const h=.08-i*.023+.027*sin(9*a+i*5)+.014*sin(26*a+i*7)+.006*cos(a*73+i)+.0016*sin(a*153);
            ridge.push([x,horizon-f*h]);
          }
          fill(ctx,[...ridge,[W,horizon+1]],["#75365085","#583550c9","#342844"][i]);
        }
        const water=wash(ctx,horizon,H,[[0,"#f3985b"],[.2,"#a55851"],[.59,"#3e3551"],[1,"#0b2330"]]);
        ctx.fillStyle=water; ctx.fillRect(0,horizon,W,H-horizon);
        if(moonUp && !p.peek) {
          ctx.save(); ctx.beginPath(); ctx.rect(0,horizon,W,H-horizon); ctx.clip();
          glow(ctx,mx,horizon+rise,4.4*radius,"#ffb15dce");
          ctx.restore();
        }
      }
      const still=!!(background && foreground && !p.moving && !p.quiet);
      function reflect(ctx,seen,start,end) {
        if (start>=end) return;
        ctx.save(); ctx.translate(0,2*horizon); ctx.scale(1,-1); ctx.globalAlpha=p.peek ? .24 : .44;
        if (p.moving && !p.peek) ctx.imageSmoothingEnabled=false;
        for(let i=start;i<end;i++) {
          const o=seen[i], y=horizon-(eye+o.y)*o.k;
          if(2*horizon-y<H) ctx.drawImage(o.image,o.x-o.size*.5,y-o.h,o.size,o.h);
        }
        ctx.restore();
      }
      function backdrop(ctx) {
        if(moonUp && !p.peek) {
          const ry = horizon + rise;
          ctx.save(); ctx.beginPath(); ctx.rect(0,horizon,W,H-horizon); ctx.clip();
          for(let j=-radius;j<radius;j+=2) {
            const r=Math.sqrt(radius*radius-j*j);
            ctx.fillStyle="#ffe8aa";
            ctx.fillRect(mx-r+sin(j*.41+time*2)*4,ry+j,r*2,1.87);
          }
          ctx.restore();
        }
        const way = c<0 ? -1 : 1;
        const guideZ = clamp(cz + way*2.95,-7.7,15);
        const guide = { image: spirit, x: -.385*way, z: guideZ, size: .99, y: height(guideZ)+.085 };
        const seen = [];
        for(const o of p.peek ? objects : [...objects,guide]) {
          const [x,k] = project(o.x,o.z), size = o.size*k;
          if (!(k>0 && k < f/.19 && x+size*.5>=0 && x-size*.5<=W)) continue;
          const foot = horizon+(eye-o.y)*k;
          const h=size*o.image.height/o.image.width;
          if(foot-h>H || (foot<0 && !p.peek)) continue;
          seen.push({...o,x,k,foot,size,h});
        }
        seen.sort((a,b)=>a.k-b.k);
        return seen;
      }
      // While walking only the sky is fixed. At rest, also keep reflections
      // behind the first moving object. The guide, boat and everything in
      // front of them keep their depth order on both sides of the water.
      const fixed=p.peek || still, x=fixed ? cx:null, z=fixed ? cz:null;
      if (!background || !view || view.x!==x || view.z!==z || view.yaw!==yaw || view.horizon!==horizon || view.peek!==p.peek) {
        const layer=background||ctx;
        skyline(layer);
        view={x,z,yaw,horizon,peek:p.peek,seen:null,first:0};
        if (fixed) {
          const list=view.seen=backdrop(layer);
          const live=list.findIndex(o=>o.image===spirit || o.image===skiff);
          view.first=live<0 ? list.length : live;
          reflect(layer,list,0,view.first);
          if(p.peek) pondBank(layer,W,H);
        }
      }
      if(background)ctx.drawImage(background.canvas,0,0);
      const seen=view.seen||backdrop(ctx);
      for(let i=view.first;i<seen.length;i++){
        const o=seen[i];
        if(o.image===spirit) {
          o.y=height(o.z)+.085+.035*sin(time*2.2);
          o.foot=horizon+(eye-o.y)*o.k;
        } else if(o.image===skiff) o.foot=horizon+(eye-o.y+.026*sin(time*1.65))*o.k;
      }
      reflect(ctx,seen,view.first,seen.length);
      for (const [u,v,r] of ripples) {
        const x = ((u-yaw*.47+4)%1)*W+6*sin(v*56+time), y=horizon+(H-horizon)*v*v;
        const lit = moonUp && abs(x-mx)<radius*(.43+v*2);
        ctx.fillStyle=p.peek ? (lit?"#ffe1a35c":"#b5cfd526") : lit?"#ffe4a6c7":r>.48?"#f2b08e47":"#291c3c2e";
        ctx.fillRect(x,y,(r*.026+.006)*W*(.35+v),1+r*v*2);
      }
      function terrain(ctx) {
        p.inlays.length=0;
        // Clip through the near plane before projecting. Reuse the same
        // screen coordinates for every face, including on the return walk.
        const screen=[], near=.08;
        let used, outside;
        function vertex(x,y,z) {
          const u=W/2+x*f/z, v=horizon+y*f/z;
          screen[used++]=u; screen[used++]=v;
          outside&=(u<0?1:u>W?2:0)|(v<0?4:v>H?8:0);
        }
        // A null colour appends a contour to the current path. The whole
        // bank can be filled in one pass, including the short far ridges.
        function face(points,color) {
          used=0; outside=15;
          const end=points[points.length-1];
          let px=(end[0]-cx)*c-(end[2]-cz)*s, py=eye-end[1], pz=(end[0]-cx)*s+(end[2]-cz)*c;
          for(const point of points) {
            const dx=point[0]-cx, dz=point[2]-cz;
            const x=dx*c-dz*s, y=eye-point[1], z=dx*s+dz*c;
            if((pz>=near)!==(z>=near)) {
              const t=(near-pz)/(z-pz);
              vertex(px+(x-px)*t,py+(y-py)*t,near);
            }
            if(z>=near) vertex(x,y,z);
            px=x; py=y; pz=z;
          }
          if(used<6 || outside)return;
          if(color) ctx.beginPath();
          ctx.moveTo(screen[0],screen[1]);
          for(let i=2;i<used;i+=2)ctx.lineTo(screen[i],screen[i+1]);
          ctx.closePath();
          if(color){ ctx.fillStyle=color; ctx.fill(); }
        }
        for(const [z,l] of [[0,-6.1],[9,18]]) {
          face([[-6,.215,z],[6,.215,z],[6,.215,l],[-6,.215,l]],"#66504b");
          face([[-5,.22,z],[5,.22,z],[5,.22,l],[-5,.22,l]],wash(ctx,horizon,H,[[0,"#f2c688"],[.28,"#b58569"],[.66,"#705264"],[1,"#302e50"]]));
          for(const sign of [-1,1]) face([[sign*3.7,.225,z],[sign*6,.225,z],[sign*6,.225,l],[sign*1,.225,l]],"#485137");
        }
        const bankNear=(eye-.221)*f/Math.max(1,H-horizon);
        if(!p.peek) {
          ctx.beginPath();
          for(const line of furrows) {
            if ((line[9][2]-cz)*c-cx*s+2.8*abs(s)+.4>=bankNear) face(line,null);
          }
          ctx.fillStyle="#47263b2e"; ctx.fill();
        }
        for(const [x,z,r,color] of gravel) {
          const [u,k]=project(x,z), y=horizon+(eye-.22)*k, size=k*r;
          if(!(k>0 && u>0 && u<W && y<=H && size>.5)) continue;
          oval(ctx,u,y,size,size*.38,color,sin(x*z)*.25);
          if(size>2) oval(ctx,u+size*.22,y-size*.23,size*.59,size*.09,"#ffda999c",-.19);
        }
        if(!p.peek) for(const [x,z] of [[-1.6,-.24],[1.6,9.22]]) {
          const [u,k]=project(x,z);
          if(k>0 && k<f && u>-k && u<W+k) {
            const r=1.7*k;
            ctx.drawImage(lampPool,u-r,horizon+(eye-.22)*k-r*.46,2*r,r*.92);
          }
        }
        if (!p.peek && (c<0 || (cz<0 && abs(s)>.4))) {
          // A short timber jetty runs past the edge of the gravel into open water.
          face([deck(-1.16,-5.46),deck(1.16,-5.46),deck(1.16,-9.06),deck(-1.16,-9.06)],"#281e2c");
          for (let j=0;j<10;j++) {
            const a=-9.06+.36*j,b=a+.339;
            face([deck(-1.16,a),deck(1.16,a),deck(1.16,b),deck(-1.16,b)],["#8e5948","#9b6753","#815143"][j%3]);
            face([deck(-1.16,a),deck(1.16,a),deck(1.16,a+.018),deck(-1.16,a+.018)],"#ffc882b8");
            for(let n=0;n<5;n++) {
              const x=sin(37*j+n*13)*.74,z=a+.055+n*.056;
              face([deck(x-.4,z),deck(x+.36,z+.007),deck(x,z+.018)],n%2 ? "#ffc37d59" : "#502c3166");
            }
            for (const x of [-.94,.94]) {
              face([deck(x-.024,a+.13),deck(x+.024,a+.13),deck(x+.024,a+.18),deck(x-.024,a+.18)],"#3b2928");
            }
          }
          for(const x of [-1.12,1.12]) {
            const cord=t=>deck(x,-8.85+2.5*t,.35-.16*sin(PI*t));
            const edge=Array.from({length:12},(_,i)=>cord(i/11));
            face([...edge,...edge.slice().reverse().map(([u,y,z])=>[u,y-.029,z])],"#e1ac69");
          }
        }
        // The pond camera faces away from the bridge, beyond its near clip plane.
        if (!p.peek) for(let i=0;i<15;i++) {
          const n= c>0 ? 14-i : i, a=n*.6, b=(n+1)*.6;
          // Even the farthest corner is behind the viewer.
          if ((1.16*abs(s)-cx*s)+((c>0?b:a)-cz)*c<near) continue;
          face([deck(-1.16,a),deck(1.16,a),deck(1.16,b),deck(-1.16,b)],"#292433");
          for(const sign of [-1,1]) {
            const x=1.16*sign;
            face([deck(x,a),deck(x,b),deck(x,b,-.18),deck(x,a,-.18)],"#342835");
            face([deck(x,a+.01,.008),deck(.98*sign,a+.01,.008),deck(.98*sign,b,.008),deck(x,b,.008)],sign===1?"#cd925c":"#84605e");
            face([deck(x,a+.01,.008),deck(1.13*sign,a+.01,.008),deck(1.13*sign,b,.008),deck(x,b,.008)],"#ffe29c89");
          }
          face([deck(-.97,a+.016),deck(.97,a+.016),deck(.97,b),deck(-.97,b)],
            ["#846867","#977363","#756068","#966d67","#896868"][n%5]);
          face([deck(-.97,a+.016),deck(.97,a+.016),deck(.97,a+.031),deck(-.97,a+.03)],"#edb87ba8");
          face([deck(-.97,b-.042),deck(.97,b-.03),deck(.97,b),deck(-.97,b)],"#331f334b");
          face([deck(.73,a+.022),deck(.955,a+.022),deck(.955,b),deck(.83,b)],"#ffd78c65");
          face([deck(-.96,a+.022),deck(-.86,a+.022),deck(-.9,b),deck(-.96,b)],"#3e263f63");
          if (n%5===2) {
            const stone=p.stones[(n-2)/5], {z,tree}=stone;
            const [u,k]=project(0,z), v=horizon+(eye-height(z))*k;
            const r=k*.275, h=r*clamp((v-horizon)/f,.08,1);
            if (k>0 && k<f && v-h<H && v+h>0 && u+r>0 && u-r<W) {
              const color=Inlet.colors[tree];
              for (const sign of [-1,1]) {
                face([deck(.28*sign,z-.026),deck(.91*sign,z-.008),deck(.91*sign,z+.008),deck(.28*sign,z+.026)],color+"bd");
              }
              glow(ctx,u,v,r*1.8,color+"46");
              ctx.drawImage(seals[tree],u-r,v-h,2*r,2*h);
              p.inlays.push({stone,u,v,r,h});
            }
          }
          for(let j=0;j<grain[n].length;j++)face(grain[n][j],j%2?"#50323d82":"#ffd4a581");
        }
      }
      // The fixed banks, bridge and distant trees can share a transparent
      // layer at rest. Keep every prop in front of Aida or the boat in draw
      // order. Moving water stays underneath the deck, even between planks.
      let first=0;
      if (still) {
        first=view.first;
        const saved=view.bank;
        if (!saved || saved.owner!==p || saved.x!==cx || saved.z!==cz || saved.count!==first) {
          shade.ready=false;
          foreground.clearRect(0,0,W,H);
          terrain(foreground);
          for(let i=0;i<first;i++){
            const o=seen[i];
            foreground.drawImage(o.image,o.x-o.size*.5,o.foot-o.h,o.size,o.h);
          }
          view.bank={owner:p,x:cx,z:cz,count:first};
        }
        ctx.drawImage(foreground.canvas,0,0);
      } else {
        if (view) view.bank=null;
        terrain(ctx);
      }
      for(let i=first;i<seen.length;i++) {
        const o=seen[i];
        if(o.image===skiff) {
          p.skiff={x:o.x, y:o.foot-o.h*.5, r:o.size*.48};
          for (let j=0;j<8;j++) {
            const x=o.x+o.size*.027*sin(j*.8+time*2);
            oval(ctx,x,o.foot+o.size*j*.009,o.size*(.46+j*.015),o.size*.0025,j%2 ? "#ffd89670" : "#802d3178");
          }
        }
        if(o.image===spirit) {
          p.hit = { x:o.x, y:o.foot-.39*o.size, r:o.size*.36 };
          const floor=horizon+(eye-height(o.z))*o.k;
          ctx.save(); ctx.translate(o.x,floor); ctx.scale(1,.24);
          glow(ctx,0,0,o.size*.61,"#e4f57599");
          glow(ctx,0,0,o.size*.318,"#24172bd1");
          ctx.restore();
          glow(ctx,o.x,o.foot-.39*o.size,o.size*.57,"#eff99752");
        }
        ctx.drawImage(o.image,o.x-o.size*.5,o.foot-o.h,o.size,o.h);
      }
      if (!p.peek && p.beat) {
        const {tree,voice,age}=p.beat;
        const color=Inlet.colors[tree], unit=Math.min(W,H);
        const swell=1-clamp(age/.85,0,1);
        // An answering light travels up from the water or down from Nagi.
        const y=voice==="reply" ? H*.29 : H*.73;
        const x=W*.5;
        ctx.save(); ctx.globalAlpha=swell;
        glow(ctx,x,y,unit*.27,color+"60");
        for(let j=0;j<9;j++) {
          const t=(1-swell)*.7+(j%3)*.04;
          const u=x+unit*(.06+.22*t)*cos(j*2.4);
          const v=y+(voice==="reply"?1:-1)*unit*(.05+.19*t)*(.6+.45*sin(j*2.4));
          const r=unit*(.002+(j%3)*.0008);
          glow(ctx,u,v,r*4,color+"af");
          oval(ctx,u,v,r,r,color);
        }
        ctx.restore();
      }
      for(const [x,z,y] of motes) {
        const [u,k]=project(x,z), v=horizon+k*(eye-y-.11*sin(time+x));
        if(k>0 && k<f && u>=0 && u<W && v>0 && v<H) {
          const r=Math.min(4,.017*k+.7);
          glow(ctx,u,v,r*5,"#ffc83f87"); oval(ctx,u,v,r,r,"#ffe69d");
        }
      }
      if (p.peek) {
        const unit=Math.min(W,H);
        const ry=horizon+rise;
        glow(ctx,mx,ry,3.21*radius,"#ffa46188");
        const sheen=wash(ctx,ry-radius,ry+radius,[[0,"#ffcd88ae"],[.44,"#fff6c9e5"],[1,"#ffca87b0"]]);
        const line=Math.max(1,radius/53);
        for(let j=-radius;j<radius;j+=line) {
          const r=Math.sqrt(Math.max(0,radius*radius-j*j));
          const distance=wave?Math.hypot(wave.x*W-mx,wave.y*H-ry-j):0;
          const wobble=wave?sin(distance*.17-wave.age*12)*(1.6-wave.age)*.09*radius:0;
          const edge=sin(j*.21+time)*.051+sin(j*.83+time*1.9)*.031;
          ctx.fillStyle=sheen;
          ctx.fillRect(mx-r+edge*radius+wobble,ry+j,r*(2+.042*sin(j*2)),line*1.17);
        }
        for(let j=0;j<44;j++){
          const a=sin(j*13.7+time*.72), v=cos(j*64)*2.45, r=(.043+.116*a*a)*radius;
          const x=mx+radius*(.26*a+sin(j*37)*1.37);
          ctx.fillStyle=j%3 ? "#ffdf9585":"#fffad8cc";
          ctx.fillRect(x-r,ry+v*radius,2*r,1+a*a);
        }
        if (p.whale) {
          const {x,y,angle}=p.whale;
          const u=unit*.087, lift=wave?.song ? Math.max(0,1-wave.age*.625) : 0;
          ctx.save();
          ctx.translate(W*x,H*y);
          ctx.rotate(angle+.052*sin(time*1.3));
          ctx.scale(u,u);
          glow(ctx,0,0,2.68,"#55dee086");
          ctx.globalAlpha=.91+lift*.09;
          swimmer.starWhale(time+lift*.8,"#0e2040","#176079","#51b8b6","#aff9de","#fff2a5");
          for(let j=0;j<3;j++){
            const k=p.whale.stones[j].tree;
            const size=.071+(lift>0 && Math.floor((1-lift)*3)===j ? .11:0);
            swimmer.halo(.14+j*.286,-.18,.28,Inlet.colors[k],.79);
            swimmer.glint(.14+j*.286,-.18,size,"#fffbe0");
          }
          ctx.restore();
        }
        if (tide.koi>=0) {
          const k=GardenPath.koi(tide.koi,time,p.visit);
          const stream=GardenPath.current(W*k.x,H*k.y,W*berth.x,H*berth.y,unit*(k.x>.5?-.085:.085));
          lightCurrent(ctx,stream,unit,time, GardenPath.fish[tide.koi].color);
        }
        glow(ctx,berth.x*W,berth.y*H,unit*.15,tide.koi<0?"#ffd88238":"#ffe79794");
        for(let i=0;i<3;i++) {
          const {x,y,phase:t,turn}=GardenPath.koi(i,time,p.visit);
          const selected=tide.koi===i, color=GardenPath.fish[i].color;
          if (tide.lights & (1<<i)) glow(ctx,x*W,y*H,unit*.15,Inlet.colors[i]+"bb");
          if (selected) glow(ctx,x*W,y*H,unit*.17,color+"a6");
          const a=Math.atan2(-H*.18*sin(t),W*.21*cos(t))-turn*.86;
          for(let j=0;j<2;j++) {
            const r=unit*(.085+j*.025+.007*sin(time*2+i));
            ctx.beginPath(); ctx.ellipse(x*W,y*H,r*1.17,r*.8,a,0,tau);
            ctx.lineWidth=unit*.0025;
            ctx.strokeStyle=selected ? (j ? color+"8f":"#fff5caef") : color+"38";ctx.stroke();
          }
          paintKoi(ctx,i,W*x,H*y,a,unit*.067,t*12);
          if(p.carried.includes(i))koiMark(ctx,i,W*x,H*y-unit*.091,unit*.033);
        }
        if(p.visit)greet(p.visit,W,H,time);
      }
      if (wave) {
        for(let i=0;i<3;i++) {
          const r = (.02 + wave.age*.18 + i*.049)*Math.min(W,H);
          ctx.beginPath(); ctx.ellipse(wave.x*W,wave.y*H,r,r*.42,0,0,tau);
          ctx.lineWidth=2; ctx.strokeStyle="rgba(255,235,164,"+ (.82-wave.age*.5) +")"; ctx.stroke();
        }
      }
      // In motion keep the original, pre-rendered vignette in the same
      // buffer. The one-frame reading mode does not need a cached bank.
      if (!still && foreground) {
        if (!shade.ready) {
          foreground.clearRect(0,0,W,H);
          foreground.fillStyle=shade.edge;foreground.fillRect(0,0,W,H);
          shade.ready=true;
        }
        ctx.drawImage(foreground.canvas,0,0);
      } else {
        ctx.fillStyle=shade.edge;ctx.fillRect(0,0,W,H);
      }
    };
  }

  function stroll528(origin, finish, ring, tide, gift, resume, drawing, outing = false, meeting = null) {
    const canvas = $("stroll-scene"), ctx = canvas.getContext("2d", { alpha: false });
    if (!ctx) return null;
    // The three lamps can be rehung without repainting a single pine.
    const {stones,cross} = Inlet.bridge(tide,gift);
    const tune=stones.map(s=>s.tree+s.answer).join("/");
    let paint = drawing?.paint || paintGarden(canvas, ctx, tide);
    const { guide, target, move, clamp, span, home, end, place } = GardenPath;
    const follow = $("stroll-follow"), water = $("stroll-water"), pad = $("stroll-pad");
    const label = $("stroll-place"), help = $("stroll-help");
    const exit = $("stroll-exit"), pathLabel = exit.textContent;
    const quiet = REDUCED || Preferences.readingComfort;
    const hint = window.matchMedia("(pointer: coarse)").matches ?
      "左の円で歩く　景色をなぞって見回す" : "矢印かWASDで歩く　ドラッグで見回す";
    const p = {x:0, z:home, yaw:0, tilt:0, peek:false,quiet,stones,tune,inlays:[]};
    if (origin === "528-water_edge") Object.assign(p, { x:2.15, z:-1.35, yaw:-.09, tilt:-.12 });
    if (origin === "528-island_bridge") Object.assign(p, { x:-.2, z:-2.75, yaw:-.1 });
    if (origin === "528-far_shore") Object.assign(p, { z:end, yaw:Math.PI });
    if (resume) Object.assign(p,resume);
    const inletButton = $("stroll-inlet"), school = $("pond-koi");
    const whale=$("pond-whale"), song=state.whale;
    const ripples=$("pond-ripples"), echo=!song && state.ripples;
    p.carried=(song||echo)?.stones.filter(s=>s.guided).map(s=>s.tree) || [];
    const aida=$("pond-aida");
    if(aida && meeting) {
      p.visit={to:meeting.to,escort:p.carried[0],lag:0,turn:0,bow:0,glide:state.waiting.lantern ? 1:0};
    }
    // Island planting can still change the song until the first pickup.
    // During a return visit only offer marks left in the original melody.
    const seeking=song ? null : echo ? (outing && echo.remaining) : stones;
    const koiLines=GardenPath.fish.map((_,i)=>Inlet.koiLine(i,seeking,p.carried.includes(i)));
    const echoLine=echo && (echo.stones.length===1 && echo.stones[0].guided ?
      koiLines[echo.stones[0].tree] :
      tr("水底から　{notes}",{notes:echo.stones.map(s=>tr(Inlet.names[s.tree])).join(" → ")}));
    let sung=false,echoVisible=false,touchedFish=false, sentAt=null;
    const chimes = $("stroll-chimes");
    const bells = chimes ? Array.from(chimes.children) : [];
    const pool = $("stroll"), fishButtons = school ? Array.from(school.children) : [];
    let width=0, height=0, lastSelection, berth, strike, dirty=true;
    let frame=0, last=0, time=drawing?.time ?? 0, woke=0, until=0, wave, stop, drag, stick, dx=0, dz=0, active=true;
    const keys = new Set(), release = [];
    function listen(node, name, fn) {
      node.addEventListener(name, fn);
      release.push(() => node.removeEventListener(name, fn));
    }
    function write(node, text) {
      const value = tr(text);
      if (node.textContent !== value) node.textContent = value;
    }
    function soundStones(hits) {
      if (!hits.length) return;
      for (const {i} of hits) tide.city |= 1<<i;   // 鳴った石のぶんだけ、池の底の街に灯りがともる
      const hz=tide.order.length ? 417 : gift?.hz || (tide.seeds.length ? 417 : 528);
      ring(hz,Inlet.phrase(hits));
      strike={hits,at:time};
      if (!quiet) until=(woke=performance.now())+REST*1000;
    }
    function tapStone(stone) {
      if (p.peek) return;
      soundStones([stone]);
      status(); wake();
    }
    bells.forEach((b,i)=>{
      const stone=stones[i];
      b.dataset.lit=String(!!stone.answer);
      b.style.setProperty("--tone",Inlet.colors[stone.tree]);
      b.querySelector("path").setAttribute("d",Inlet.glyphs[stone.tree]);
      b.setAttribute("aria-label",tr("石を鳴らす")+"　"+(i+1)+"　"+tr(Inlet.names[stone.tree]));
      listen(b,"click",()=>tapStone(stone));
    });
    function showBeat() {
      p.beat=null;
      if (p.peek || (!quiet && strike && time-strike.at>1.5)) strike=null;
      if (chimes && chimes.hidden!==p.peek) chimes.hidden=p.peek;
      if (!strike) {
        for (const b of bells) if (b.dataset.beat) b.dataset.beat="";
        return "";
      }
      const {hits,at}=strike;
      const stone=hits[hits.length-1];
      const echo=stone.answer && time-at>=.56;
      const voice=echo ? stone.answer : "rain";
      if (!quiet) p.beat={tree:stone.tree,voice,age:time-at-(echo ? .56 : 0)};
      bells.forEach((b,i)=>{
        const beat=hits.some(s=>s.i===i) ? voice : "";
        if (b.dataset.beat!==beat) b.dataset.beat=beat;
      });
      const name=hits.map(s=>tr(Inlet.names[s.tree])).join(" → ");
      const companion=quiet && hits.find(s=>s.answer);
      if (companion) return name+"　+　"+tr(companion.answer==="reply" ? "ナギ" : "水路");
      return echo ? tr(voice==="reply" ? "ナギ" : "水路")+"　·　"+name : name;
    }
    // Short phrases leave one or two marks in the same order as the descent.
    // They remain visible with sound or motion off. No extra animation loop.
    function showRipples() {
      const names=echo.stones.map(s=>tr(Inlet.names[s.tree])).join(" → ");
      ripples.setAttribute("aria-label",tr("波紋をもう一度　{notes}",{notes:names}));
      ripples.replaceChildren(...echo.stones.map(({tree})=>{
        const drop=document.createElement("span");
        drop.style.color=Inlet.colors[tree];
        drop.innerHTML='<svg aria-hidden="true" viewBox="0 0 24 24"><path d="'+Inlet.glyphs[tree]+'"/></svg>';
        return drop;
      }));
      echoVisible=true;
      sung=true;
    }
    if(ripples && echo)listen(ripples,"click",()=>{
      if(!p.peek)return;
      settleBoat();
      showRipples();
      ring(echo.hz,Inlet.phrase(echo.stones));
      status();wake();
    });
    function status() {
      const bank = p.z>=span;
      const pier = inletButton && GardenPath.atPier(p);
      const fish = GardenPath.fish[tide.koi];
      const note=showBeat();
      if (p.peek && tide.city===7) tide.city=15;   // もう、のぞいた
      const lit = tide.city===7 && !tide.been && p.z>=0;
      if(ripples && echo) {
        if(!p.peek)echoVisible=false;
        if(p.peek && !echoVisible)showRipples();
        if(ripples.hidden!==!p.peek)ripples.hidden=!p.peek;
      }
      write(label, p.peek ? "水鏡" : place(p.z));
      if (note && !(quiet && lit)) {   // 動きのない画面では音の名が残りつづける。橋の上では、街の灯りの知らせに譲る
        if (help.textContent!==note) help.textContent=note;
      } else if(p.peek && sentAt!==null) {
        write(help,meeting.to==="A" ? "「今度は、声を聞かせて」" : "「今度は、灯を隠してみて」");
      } else if(p.peek && echo && sung) {
        if(help.textContent!==echoLine)help.textContent=echoLine;
      } else if(p.peek && song && sung) {
        const phrase=song.stones.map(s=>tr(Inlet.names[s.tree])).join(" → ");
        if(help.textContent!==phrase)help.textContent=phrase;
      } else if (p.peek && fish && (!song || touchedFish)) {
        const caption=koiLines[tide.koi];
        if (help.textContent!==caption) help.textContent=caption;
      } else write(help, p.peek && song ? "鯨に触れると、あの三音が返る" :
        p.peek && p.visit ? (state.waiting.lantern ? "紙舟が、水底の月を渡っている。" : "Aidaが、紙舟を差し出している。") :
        p.peek ? "鯉に触れると、一匹ずつ違う音" :
        pier && !stop ? "小舟で入江へ。島に触れると、橋の音が変わる。" :
        tide.lights && p.z<0 ? "入江の灯が、石橋にともった。" :
        bank && p.rode && gift?.line ? gift.line :
        lit ? "池の底で、街の灯りがともった。橋から、のぞいてみて。" :
        bank ? "橋を戻ると、石は逆の順に鳴る。" : stop || p.z>=0 ? "石を踏むか、印に触れて鳴らす" : hint);
      const view = p.peek ? (fish ? "chosen" : "pond") : pier && !stop ? "pier" :
        !stop && !bank && p.z>=0 ? "bridge" : "bank";
      if (pool.dataset.view!==view) pool.dataset.view=view;
      // At the water the main action already leads back below. On the bridge
      // keep an exit visible even while following Aida away from the pond.
      if (outing) {
        const caption=p.peek ? pathLabel : tr("地下に戻る");
        if (exit.textContent!==caption) exit.textContent=caption;
      }
      if (school && school.hidden!==!p.peek) {
        if(p.peek)positionFish();
        school.hidden=!p.peek;
      }
      if (whale && whale.hidden===!!(song && p.peek)) whale.hidden=!(song && p.peek);
      if (aida && aida.hidden===!!(p.visit && p.peek)) aida.hidden=!(p.visit && p.peek);
      if (lastSelection!==tide.koi) {
        lastSelection=tide.koi;
        fishButtons.forEach((b,i)=>b.setAttribute("aria-pressed",String(i===tide.koi)));
      }
      if (inletButton) {
        if (inletButton.hidden!==!p.peek) inletButton.hidden=!p.peek;
        write($("stroll-board") || inletButton,tide.koi<0 ? "舟で入江へ" : "鯉と入江へ");
      }
      write(follow, p.peek ? "顔を上げる" : stop ? "立ち止まる" : bank ? "橋へ戻る" :
        target(p)===home ? "州浜へ戻る" : p.z < 0 ? "Aidaと石橋へ" : target(p)===end ? "奥岸へ渡る" : "Aidaについていく");
      if (!bank) p.rode=false;
      const hideWater = !!stop || (p.z<0 && !pier) || (bank && p.rode);   // 駅から戻ったら、次は橋へ
      if (water.hidden!==hideWater) water.hidden=hideWater;
      write(water, p.peek ? (outing ? "地下に戻る" : "地下へ進む") : pier ? "潮待ちの入江へ" : bank ? "星の停まる駅へ" : "池をのぞく");
      if (pad.hidden!==p.peek) pad.hidden=p.peek;
    }
    function wake() {
      if (!active || document.hidden) return;
      dirty=true;
      woke=performance.now();
      until=woke+(quiet ? 0 : REST*1000);
      if (!frame) { last=performance.now(); frame=requestAnimationFrame(tick); }
    }
    function tick(now) {
      frame=0;
      if (!active || document.hidden) return;
      // Let still water animate at up to 30 fps, then at 14 once the hand is away.
      // Input, resizing and walking go straight through, and the clock only
      // advances on a painted frame.
      if (!dirty && !quiet && !p.moving && now<until && now-last<(now-woke<3200 ? 32:68)) {
        frame=requestAnimationFrame(tick);return;
      }
      dirty=false;
      // Catch up after a late frame without advancing across a hidden tab.
      // A short step keeps turning and bank collisions stable during a hitch.
      const dt=clamp((now-last)*.001,0,p.peek ? .09 : .24);
      last=now;
      const before=p.z;
      if (stop) {
        if (guide(p, stop, dt*2.55)) stop=null;
      } else if (!p.peek && (keys.size || dx || dz)) {
        const turn=(keys.has("arrowright")-keys.has("arrowleft"))*1.9;
        const right=dx+keys.has("d")-keys.has("a");
        const ahead=dz+(keys.has("w")||keys.has("arrowup"))-(keys.has("s")||keys.has("arrowdown"));
        const count=Math.max(1,Math.ceil(dt/.06));
        const stride=2.8*dt/(count*Math.max(1,Math.hypot(right,ahead)));
        for(let i=0;i<count;i++) {
          p.yaw+=turn*dt/count;
          move(p,right*stride,ahead*stride);
        }
      }
      if (!quiet) {
        time+=dt*clamp((until-now)*.00025,0,1);
        if(wave && (wave.age+=dt)>1.6) wave=null;
      }
      p.moving=!!(stop || keys.size || dx || dz || drag);
      if(sentAt!==null)GardenPath.floatBoat(p.visit,quiet || now>=until ? 2 : time-sentAt);
      if (before!==p.z) soundStones(cross(before,p.z));
      status();
      paint(p,time,wave,berth);
      positionFish();
      // The water calms over the last four seconds. Then the frame loop retires.
      if (stop || keys.size || dx || dz || (!quiet && now<until)) frame=requestAnimationFrame(tick);
    }
    // Taps are possible before the first paint (and immediately on rotation).
    // Never expose all three targets in the top-left corner above Exit.
    function positionFish() {
      if (p.peek) fishButtons.forEach((b,i)=>{
        const k=GardenPath.koi(i,time,p.visit);
        b.style.transform="translate("+k.x*width+"px,"+k.y*height+"px) translate(-50%,-50%)";
      });
    }
    function resize() {
      const w=canvas.clientWidth, h=canvas.clientHeight;
      if (!w || !h) return;
      width=w; height=h;
      positionFish();
      berth=GardenPath.dock(w,h);
      if(p.visit){
        const leaf=GardenPath.leaf(w,h);
        p.visit.leaf={...leaf,scale:leaf.size/Math.min(w,h)};
        aida.style.left=leaf.x*100+"%";
        aida.style.top=leaf.y*100+"%";
        aida.style.width=aida.style.height=leaf.size+"px";
      }
      // Leave the three koi, their boat and their tap targets undisturbed.
      if(whale && song) {
        const wide=w>=h*1.2;
        p.whale={x:wide ? .145 : .118,y:wide ? .265 : .49,angle:wide ? -.28 : -1.74,stones:song.stones};
        whale.style.left=p.whale.x*100+"%";
        whale.style.top=p.whale.y*100+"%";
        whale.style.width=Math.max(44,Math.min(w,h)*(wide ? .36 : .193))+"px";
        whale.style.height=Math.max(44,Math.min(w,h)*(wide ? .187 : .36))+"px";
      }
      if (inletButton) {
        inletButton.dataset.layout=berth.layout;
        inletButton.style.left=100*berth.x+"%";
        inletButton.style.top=100*berth.y+"%";
      }
      const ratio=Math.min(2, window.devicePixelRatio||1, 1520/Math.max(w,h));
      canvas.width=Math.round(w*ratio); canvas.height=Math.round(h*ratio);
      wake();
    }
    function rest() {
      dx=dz=0; stick=drag=stop=null; keys.clear();
      pad.firstElementChild.style.transform="";
      cancelAnimationFrame(frame); frame=0;
      status();
    }
    function settleBoat() {
      if(sentAt!==null)GardenPath.floatBoat(p.visit,2);
      sentAt=null;
    }
    if(p.visit) {
      const name=()=>aida.setAttribute("aria-label",tr(state.waiting.lantern ? "Aidaの紙舟をもう一度流す" : "Aidaと紙舟を流す"));
      name();
      listen(aida,"click",()=>{
        if(!active || !p.peek || !state.waiting)return;
        state.waiting.lantern=meeting;
        name();
        const v=p.visit;
        v.lag=quiet ? 0 : Audio.waterOffset(true);
        sentAt=time;
        sung=false;
        wave=quiet ? null : {x:v.leaf.x,y:v.leaf.y+.34*v.leaf.size/height,age:0,fish:-1};
        const tree=v.escort ?? 0;
        ring(meeting.hz,[{tree,at:0,voice:"rain"},{tree,at:.56+v.lag,voice:meeting.to==="A"?"reply":"water"}]);
        status();wake();
      });
    }
    function touchWater(x,y,picked) {
      sung=false;
      const w=canvas.clientWidth, h=canvas.clientHeight;
      const positions=[0,1,2].map(i=>GardenPath.koi(i,time,p.visit));
      const unit=Math.min(w,h);
      const fish=picked ?? positions.findIndex((k,i)=>
        Math.hypot((x-k.x)*w,(y-k.y)*h)<=Math.max(24,unit*.093) ||
        (p.carried.includes(i) && Math.hypot((x-k.x)*w,(y-k.y)*h+unit*.091)<=Math.max(22,unit*.033)));
      // Hit-test the pose the player saw before settling the escort.
      settleBoat();
      wave={ x, y, age:0, fish };
      touchedFish=fish>=0;
      if(touchedFish) { tide.koi=fish; status(); }
      ring(positions[fish]?.hz); wake();
    }
    if(whale && song) {
      whale.setAttribute("aria-label",tr("水底の鯨を呼ぶ"));
      listen(whale,"click",()=>{
        if(!p.peek || !p.whale)return;
        settleBoat();
        sung=true;
        wave={x:p.whale.x,y:p.whale.y,age:0,fish:-1,song:true};
        ring(song.hz,Inlet.phrase(song.stones));
        status();wake();
      });
    }
    fishButtons.forEach((button,i)=>{
      const fish=GardenPath.fish[i];
      button.setAttribute("aria-label",koiLines[i]+"　"+fish.hz+" Hz");
      listen(button,"click",()=>{
        if (!p.peek) return;
        const k=GardenPath.koi(i,time,p.visit);
        touchWater(k.x,k.y,i);
      });
    });
    let setOff=-1e4;
    listen(follow,"click",()=>{
      const walking=!!stop, at=document.activeElement;
      if(walking && performance.now()-setOff<650) return;   // 二度押しの二打目。歩きだしたばかりの足は止めない
      rest();
      if(p.peek) { settleBoat(); p.peek=false; wave=null; }
      else if(!walking) {
        stop=target(p); setOff=performance.now();
        if(quiet) {
          const hits=cross(p.z,stop);
          Object.assign(p,{x:0,z:stop,yaw:stop<p.z ? Math.PI : 0,tilt:0});
          stop=null;
          soundStones(hits);
        }
      }
      status(); wake();
      if(at?.closest?.("[hidden]")) label.focus({preventScroll:true});   // 鯉や舟にいた焦点は、場所の名へ
    });
    function board() {
      if (p.peek || GardenPath.atPier(p)) finish("inlet",
        {x:p.x,z:p.z,yaw:p.yaw,tilt:p.tilt,peek:p.peek}, {paint,time});
    }
    if (inletButton) listen(inletButton,"click",board);
    listen(exit,"click",()=>finish(outing && !p.peek ? "dive" : undefined));
    listen(water,"click",()=>{
      if (water.hidden) return;
      if (GardenPath.atPier(p)) return board();
      if (p.peek) return finish("dive",{x:p.x,z:p.z,yaw:p.yaw,tilt:p.tilt,peek:true});
      if (p.z>=span) return finish("station");
      rest(); p.peek=true; touchWater(.5,.46,-1); status();
      label.focus({preventScroll:true});
    });
    listen(window,"keydown",e=>{
      if (e.key==="Escape") {
        e.preventDefault();
        if (e.repeat) return;
        if (p.peek && !outing) follow.click();   // E90: ひとつ戻る＝水面から顔を上げて、石橋へ
        else finish(outing ? "dive" : undefined);
        return;
      }
      if(p.peek || e.altKey || e.ctrlKey || e.metaKey) return;
      const key=e.key.toLowerCase();
      if(!["arrowup","arrowdown","arrowleft","arrowright","w","a","s","d"].includes(key)) return;
      e.preventDefault(); stop=null; keys.add(key); wake();
    });
    listen(window,"keyup",e=>keys.delete(e.key.toLowerCase()));
    function push(e) {
      if(stick!==e.pointerId) return;
      const rect=pad.getBoundingClientRect(), radius=rect.width*.32;
      const a=e.clientX-rect.left-rect.width/2, b=e.clientY-rect.top-rect.height/2;
      const length=Math.max(radius,Math.hypot(a,b));
      dx=a/length; dz=-b/length;
      pad.firstElementChild.style.transform="translate("+dx*radius+"px,"+(-dz*radius)+"px)";
      wake();
    }
    listen(pad,"pointerdown",e=>{
      if(stick!=null) return;
      stop=null; stick=e.pointerId; pad.setPointerCapture(stick); push(e);
    });
    listen(pad,"pointermove",push);
    listen(canvas,"pointerdown",e=>{
      if (p.peek) {
        const r=canvas.getBoundingClientRect();
        return touchWater((e.clientX-r.left)/r.width,(e.clientY-r.top)/r.height);
      }
      if(drag) return;
      stop=null; drag={id:e.pointerId,x:e.clientX,y:e.clientY,yaw:p.yaw,tilt:p.tilt};
      canvas.setPointerCapture(e.pointerId); wake();
    });
    listen(canvas,"pointermove",e=>{
      if(drag?.id!==e.pointerId) return;
      p.yaw=drag.yaw+2.35*(drag.x-e.clientX)/canvas.clientWidth;
      p.tilt=clamp(drag.tilt+(e.clientY-drag.y)/canvas.clientHeight,-.28,.31);
      wake();
    });
    for(const event of ["pointerup","pointercancel","lostpointercapture"]) {
      listen(canvas,event,e=>{
        if(drag?.id!==e.pointerId) return;
        const tap = event==="pointerup" && Math.hypot(e.clientX-drag.x,e.clientY-drag.y)<7;
        drag=null;
        if(tap) {
          const r=canvas.getBoundingClientRect();
          const x=(e.clientX-r.left)*canvas.width/r.width, y=(e.clientY-r.top)*canvas.height/r.height;
          // The closest visible seal wins. Keep the guide and boat tappable
          // even where a small distant mark peeks out from behind them.
          const unit=canvas.width/r.width;
          const hit=p.inlays.slice().reverse().find(m=>m.r>8*unit &&
            Math.hypot((x-m.u)/m.r,(y-m.v)/Math.max(m.h,10*unit))<=1);
          if(hit) return tapStone(hit.stone);
          if(p.hit && Math.hypot(x-p.hit.x,y-p.hit.y)<p.hit.r) return follow.click();
          if(p.skiff && Math.hypot(x-p.skiff.x,y-p.skiff.y)<p.skiff.r && GardenPath.atPier(p)) return board();
        }
        wake();
      });
      listen(pad,event,e=>{
        if(stick===e.pointerId){ stick=null; dx=dz=0; pad.firstElementChild.style.transform=""; }
      });
    }
    listen(window,"resize",resize);
    listen(window,"pagehide",rest);
    listen(window,"blur",rest);
    listen(document,"visibilitychange",()=>document.hidden ? rest() : resize());
    status(); resize();
    label.focus({preventScroll:true});
    const leave=() => {
      active=false; rest();
      if(aida)aida.hidden=true;
      if(ripples){ripples.hidden=true;ripples.replaceChildren();}
      for(const remove of release) remove();
      canvas.width=canvas.height=1;
    };
    leave.repaint=() => { paint=paintGarden(canvas, ctx, tide); resize(); };
    return leave;
  }

  // 417. A landing is the same note as a tree in the forest. Only the completed
  // forest can change the canopy. Lighting an island never rewrites its rainfall.
  const Inlet = (() => {
    function empty() { return { seeds: [], lights: 0, order: [], koi: -1 }; }
    // The first seed is always the player's choice. Undo brings the guide back.
    function leader(tide) { return tide.seeds.length ? -1 : tide.koi; }
    // A koi knows its island's motif, not a button position. A melody may
    // repeat a note or omit it entirely. Never rearrange it to suit a guide.
    function koiGuide(tide, tones, found) {
      const tree=tide?.koi;
      if(!GardenPath.fish[tree] || found.some(i=>tones[i].tree===tree))return -1;
      return tones.findIndex(s=>s.tree===tree);
    }
    function koiLine(i,stones,carried) {
      const fish=tr(GardenPath.fish[i].name),note=tr(names[i]);
      if(carried)return tr("{fish}の背に、{note}の印。",{fish,note});
      if(stones && koiGuide({koi:i},stones,[])>=0)
        return tr("{fish}が、{note}の音を探している。",{fish,note});
      return tr("{fish}が、舟まで光の糸を引く。",{fish});
    }
    function grow(tide, gift) {
      const levels = [0, 0, 0];
      if (gift) return gift.levels;
      for (const i of tide.seeds) levels[i]++;
      return levels;
    }
    function land(tide, gift, i) {
      const reply = [{ tree: i, at: 0, voice: "rain" }];
      if (gift) {
        // First visits set the tune. After all three, let any island take the lead.
        if (tide.lights === 7) tide.order = [i, ...tide.order.filter(tree => tree !== i)];
        else if (!(tide.lights & (1 << i))) tide.order = [...tide.order, i];
        tide.lights |= 1 << i;
        // Each tree answers with its own part of the actual duet.
        const echo = gift.notes.filter(n => n.tree === i && n.voice !== "rain");
        if (echo.length) reply.push({ ...echo[echo.length - 1], at: .28 });
      } else if (tide.seeds.length < 3) {
        tide.seeds.push(i);
      }
      return reply;
    }
    function harvest(tide, forest) {
      return { ...empty(), seeds: forest.first.slice(), koi: tide.koi, been: tide.been, city: tide.city };   // 池の底の街の灯りは、森へ行っても消えない
    }
    // The stones keep repeated seeds. When the first lantern comes home,
    // its island leads. The other islands wait in the order we met them.
    function bridge(tide, gift) {
      const tune = tide.order.length ? [...new Set([...tide.order, ...tide.seeds])] : tide.seeds.slice();
      for (const tree of [0,1,2]) if (tune.length<3 && !tune.includes(tree)) tune.push(tree);
      const stones = tune.map((tree,i) => ({
        tree, i, z: GardenPath.span * (i + .5) / 3,
        answer: gift && i < tide.order.length ? (gift.work === "teach" ? "reply" : "water") : ""
      }));
      let held;
      function cross(from,to) {
        if (from===to) return [];
        // A turn on a seam is still one footfall. Moving clear rearms it.
        const hits = stones.filter(s => s!==held &&
          (from<s.z && to>=s.z || from>s.z && to<=s.z));
        if (to<from) hits.reverse();
        if (hits.length) held=hits[hits.length-1];
        if (held && Math.abs(to-held.z)>.35) held=null;
        return hits;
      }
      return { stones, cross };
    }
    function phrase(stones) {
      // One beat behind the player, the water answers below or Nagi above.
      return stones.flatMap(({tree,answer},i) => {
        const call = {tree, at:i*.56, voice:"rain"};
        return answer ? [call, {tree, at:(i+1)*.56, voice:answer}] : [call];
      });
    }
    function round(tide, gift) {
      return gift && tide.lights===7 ? phrase(bridge(tide,gift).stones) : null;
    }
    const names = ["雫", "風", "星"];
    const glyphs = [
      "M12 2C10 6 5 10 5 14a7 7 0 0 0 14 0C19 10 14 6 12 2ZM8.5 14a3.5 3.5 0 0 0 3.5 3.5",
      "M3 9h9a3 3 0 1 0-3-3M2 13h16a3 3 0 1 0-3-3M6 17h7a2.5 2.5 0 1 1-2.5 2.5",
      "M12 1.5Q13.5 10.5 22 12Q13.5 13.5 12 22.5Q10.5 13.5 2 12Q10.5 10.5 12 1.5ZM19 3v4m-2-2h4"
    ];
    const colors = ["#98f2dd", "#ffdf91", "#ffb9b1"];
    const symbols = [];
    const symbol = tree => symbols[tree] || (symbols[tree]=new Path2D(glyphs[tree]));
    // The old spiral is the only source. Never persist island choices or flower taps.
    function lilies(cycle) {
      return [4,3,5,2,7,1,6,0,8].slice(0,Math.max(0,cycle|0));
    }
    return { empty, leader, koiGuide, koiLine, grow, land, harvest, round, bridge, phrase, names, glyphs, symbol, colors, lilies };
  })();

  // The tide pool is drawn only while visiting. Cache the coast and each rooted
  // island separately so travelling, reflections and growing do not redraw the trees.
  function sailCove(canvas, ports, tide, gift, land, leave) {
    const { PI, sin, cos, min, max } = Math, tau = PI * 2;
    const quiet = REDUCED || Preferences.readingComfort;
    const ctx = canvas.getContext("2d", { alpha: false });
    if (!ctx) return null;
    const coast = document.createElement("canvas");
    const islands = ports.map(() => document.createElement("canvas"));
    const dawn = !!gift, canal = gift?.work === "canal";
    let W, H, horizon, unit, loc, scale, now = 0, start = 0, last = 0, frame = 0;
    let voyage, live = true, pointer, score = [];
    let boat = { x: .5, y: .83 };
    const clamp = n => min(1, max(0, n));
    function dice(seed) {
      return () => ((seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0) / 4294967296);
    }
    function dot(c, x, y, rx, ry, color, angle = 0) {
      c.beginPath(); c.ellipse(x, y, rx, ry, angle, 0, tau);
      c.fillStyle = color; c.fill();
    }
    function path(c, points, color, stroke = 0) {
      c.beginPath();
      for (const [x,y] of points) c.lineTo(x,y);
      if (stroke) { c.lineWidth = stroke; c.strokeStyle = color; c.stroke(); }
      else { c.closePath(); c.fillStyle = color; c.fill(); }
    }
    function glow(c,x,y,r,color) {
      const g = c.createRadialGradient(x,y,0,x,y,r);
      g.addColorStop(0,color); g.addColorStop(1,color.slice(0,7)+"00");
      c.fillStyle = g; c.fillRect(x-r,y-r,r*2,r*2);
    }
    function gradient(c, top, low, stops) {
      const g = c.createLinearGradient(0,top,0,low);
      stops.forEach(([f,color])=>g.addColorStop(f,color));
      return g;
    }
    function coastLine() {
      const c = coast.getContext("2d"), roll = dice(417);
      const sky = dawn ? ["#142745","#935278","#ffae70"] : ["#07142d","#254975","#72d3c6"];
      const water = dawn ? ["#f8ac72","#447c88","#123849"] : ["#61b7b8","#175475","#0b3448"];
      c.fillStyle = gradient(c,0,horizon,[[0,sky[0]],[.62,sky[1]],[1,sky[2]]]);
      c.fillRect(0,0,W,horizon+1);
      for (let i=0;i<190;i++) {
        const r = .22+roll()*.9;
        dot(c,roll()*W,roll()*horizon,r,r,"#fff1c7bb");
      }
      const sun = W*.68, high = horizon*.55, radius = unit*.105;
      glow(c,sun,high,radius*3.5,dawn?"#ffb96ace":"#b5f4ee9e");
      dot(c,sun,high,radius,radius,gradient(c,high-radius,high+radius,
        [[0,"#fffce4"],[.7,dawn?"#ffe3a4":"#fff5c7"],[1,dawn?"#ffa863":"#fbd087"]]));
      for(const [x,y,r] of [[.23,-.42,.14],[-.36,.18,.24],[.12,.26,.09],[-.3,-.4,.08]])
        dot(c,sun+radius*x,high+radius*y,r*radius,.65*r*radius,"#c58b6314",-.3);
      for(let i=0;i<26;i++) {
        dot(c,roll()*W,horizon*(.45+roll()*.54),W*roll()*.20,roll()*2+.25,"#ffebbe36");
      }
      for(let i=0;i<3;i++) {
        const ridge = [[0,horizon+1]];
        for(let x=0;x<W+5;x+=4) {
          const u=x/W;
          const y = .82+i*.083+sin(u*15+i*2)*.08+cos(u*35-i)*.025+roll()*.022;
          ridge.push([x,horizon*y]);
        }
        path(c,[...ridge,[W,horizon+1]], ["#41476c73","#243758ba","#0a2939"][i]);
      }
      c.fillStyle = gradient(c,horizon,H,[[0,water[0]],[.18,water[1]],[.65,water[2]],[1,"#041923"]]);
      c.fillRect(0,horizon,W,H-horizon);
      glow(c,sun,horizon,unit*.38,dawn?"#ffae7478":"#9ce9df6c");
      glow(c,W*.28,H*.58,unit*.32,"#49b6bb42");
      for (let i=0;i<1800;i++) {
        const t=roll(), x=roll()*W, y=horizon+(H-horizon)*t*t;
        const lit=Math.abs(x-sun)<radius*(.32+roll()*t);
        c.fillStyle=lit ? "#ffe6a26e" : i%3 ? "#b7e9d828" : "#031e334d";
        c.fillRect(x,y,unit*(.008+roll()*.08),.5+roll()*1.1);
      }
      // The same railway crosses the mouth of the bay in both directions.
      const rail = horizon*.92, width=W/14, top=rail+heightOfRail();
      c.fillStyle="#172a3d"; c.fillRect(0,rail,W,top-rail);
      c.fillStyle="#ebbc7ba6"; c.fillRect(0,rail,W,heightOfRail()*.22);
      for (let i=0;i<=14;i++) {
        const x=width*i;
        path(c,[[x-width*.36,top-.5],[x+width*.36,top-.5],[x+width*.056,top+width*.10],
          [x+width*.044,horizon+6],[x-width*.044,horizon+6],[x-width*.056,top+width*.10]],"#182a39");
        c.fillStyle="#0d334977"; c.fillRect(x-width*.04,horizon+6,width*.08,H*.033);
        if(i%2) {
          const lamp=Math.max(1.6,unit*.0047);
          c.fillStyle="#133044"; c.fillRect(x,rail-lamp*5,lamp*.58,lamp*5);
          glow(c,x,rail-lamp*5,lamp*6,"#ffad52"); dot(c,x,rail-lamp*5,lamp,lamp,"#fff4ae");
          c.save(); c.translate(x,horizon+unit*.044); c.scale(.26,1);
          glow(c,0,0,unit*.072,"#ffc96c59"); c.restore();
          for(let j=0;j<14;j++){
            const y=horizon+unit*(.006+j*.007);
            dot(c,x+lamp*sin(i+j*7),y,lamp*(.92+.62*sin(j*4)),lamp*.29,"#ffe5a87b");
          }
        }
      }
      for (const sign of [1,-1]) {
        c.save(); c.translate(sign>0 ? 0 : W,0); c.scale(sign,1);
        const count=37;
        for(let i=count;i>=0;i--) {
          const x=W*(.16*i/count+.018*sin(i*.7));
          const y=horizon+H*(.025+(1-i/count)*.094+.015*sin(i));
          const h=(.07+roll()*.16)*(1-i/count)*H;
          c.fillStyle="#0c2330"; c.fillRect(x-2,y-h,4,h);
          for(let a=0;a<5;a++) {
            const u=x+(roll()-.5)*h*.7,v=y-h+roll()*h*.29;
            dot(c,u,v,h*.27,h*.16,i%3?"#092933":"#113945");
            for(let j=0;j<9;j++){
              const t=j*2.49+a;
              dot(c,u+h*.235*cos(t),v+h*.123*sin(t),h*.087,h*.045,j%3?"#0a2f38":"#133944",t*.25);
            }
          }
          dot(c,x,y,W*.04,unit*.033,"#0a2532");
          for(let j=0;j<20;j++) {
            const u=x+(roll()-.35)*unit*.12, v=y+unit*.037*(roll()-.75);
            dot(c,u,v,unit*.025,unit*.009,j%5?"#155155":"#437a68",-roll()*.8);
          }
          dot(c,x,y+unit*.04,unit*.038,unit*.024,"#071f2a88");
        }
        c.restore();
      }
      for(let i=0;i<195;i++) {
        const a=roll()-.5,x=(a<0 ? .085 : .915)*W+a*unit*.48,y=H*(.83+roll()*.19);
        const len=unit*(.014+roll()*.083);
        dot(c,x,y,len,len*.21,["#092c39","#091f2a","#15434a","#226265"][i%4],a*1.7);
        if(i%6===0) {
          for(let j=0;j<5;j++)dot(c,x+len*.14*sin(j*tau/5),y+len*.09*cos(j*tau/5),len*.105,len*.067,"#f0997f",j*.8);
          dot(c,x,y,len*.08,len*.055,"#ffdf94");
        }
      }
      c.fillStyle=gradient(c,H*.88,H,[[0,"#04192300"],[1,"#041923"]]);
      c.fillRect(0,H*.88,W,H*.12);
    }
    function heightOfRail() { return max(2,unit*.012); }
    function island(i) {
      const img=islands[i], rnd=dice(309+i*97);
      img.width=img.height=512;
      const c=img.getContext("2d"), color=Inlet.colors[i], level=Inlet.grow(tide,gift)[i];
      c.translate(256,440); c.lineCap="round";
      dot(c,0,-10,223,45,"#102c38");
      dot(c,0,-23,215,41,dawn?"#c88a62":"#549294");
      dot(c,0,-29,205,36,"#356451");
      for(let j=0;j<68;j++) {
        const a=tau*rnd(), x=195*cos(a), y=-25+sin(a)*32;
        dot(c,x,y,6+rnd()*18,5+rnd()*9,j%2?"#182e37":"#284749");
        dot(c,x,y-6,6+rnd()*9,2,"#c7dd917d");
      }
      for(let j=0;j<21;j++) {
        const x=(rnd()-.5)*337;
        dot(c,x,-50,8,9+rnd()*31,["#6eab6b","#83b766","#164e46"][j%3],rnd()-.55);
      }
      if (!level) {
        glow(c,0,-78,79,color);
        path(c,[[0,-113],[14,-80],[0,-55],[-14,-80]],"#fffbd9");
        return;
      }
      // Roots stay on the sandbar as the stem and crown branch above them.
      const size = min(1, .30+level*.14+(dawn ? .17 : 0));
      c.translate(0,-26); c.scale(size,size);
      const bend = [-34,6,42][i], tips=[];
      for(let j=-3;j<=3;j++) {
        const root=[[-4,-101],[j*25,-61],[j*36,-11],[j*46,-3]];
        path(c,root,"#261e37",13);
        path(c,root.map(([x,y])=>[x-4,y]),"#bd7851",3);
      }
      function twig(x,y,len,angle,depth) {
        const u=x+len*sin(angle), v=y-len*cos(angle);
        const limb=[[x,y],[(x+u)*.5+6,(y+v)*.5],[u,v]];
        path(c,limb,"#262032",4+depth*4.7);
        path(c,limb.map(([a,b])=>[a+depth*1.75,b]),"#e0a262",1+depth*.55);
        if(depth===0) { tips.push([u,v]); return; }
        twig(u,v,len*.73,angle-.32-rnd()*.48,depth-1);
        twig(u,v,len*.77,angle+.32+rnd()*.43,depth-1);
      }
      path(c,[[0,0],[-8,-76],[bend,-130]],"#2c2332",30);
      path(c,[[11,-5],[3,-76],[bend+8,-127]],"#b36445",5);
      for(let a=-1;a<=1;a++) twig(bend,-130,70,a*.88,3);
      const hues=[["#0a4945","#1b745a","#62b57e"],["#17494a","#56834b","#a0bc5f"],["#363357","#77516c","#bd7781"]][i];
      for(const [x,y] of tips.sort((a,b)=>a[1]-b[1])) {
        for(let j=0;j<80;j++) {
          const a=tau*rnd(), r=Math.sqrt(rnd());
          dot(c,x+cos(a)*54*r,y+sin(a)*35*r,8+rnd()*13,3+rnd()*5,
            hues[j<37?0:j<68?1:2],sin(a)*.76);
        }
      }
      if (dawn && level>=3) for(let j=0;j<52;j++) {
        const [x,y]=tips[j%tips.length], u=x+(rnd()-.5)*69, v=y+(rnd()-.5)*47;
        for(let n=0;n<5;n++) dot(c,u+5*cos(n*tau/5),v+5*sin(n*tau/5),4,4,color);
        dot(c,u,v,3,3,"#fffbee");
      }
    }
    function boatAt(t) {
      if (!voyage) return boat;
      const k=clamp(t/.78), u=k*k*(3-2*k);
      const x=voyage.from.x+(boat.x-voyage.from.x)*u;
      const y=voyage.from.y+(boat.y-voyage.from.y)*u+sin(u*PI)*.038;
      return {x,y};
    }
    function train(t) {
      const h=unit*.046, y=horizon*.92-h;
      const travelled=clamp(t/3.6);
      const x=(quiet ? .63 : (.04+travelled*.87))*W;
      for(let j=0;j<3;j++) {
        const left=x-h*2.75*j;
        ctx.fillStyle="#163343"; ctx.fillRect(left,y,h*2.66,h);
        ctx.fillStyle="#dd8350"; ctx.fillRect(left,y+h*.75,h*2.65,h*.11);
        for(let k=0;k<4;k++) {
          ctx.fillStyle="#ffdf80"; ctx.fillRect(left+h*(k*.60+.15),y+h*.17,h*.46,h*.44);
        }
      }
      glow(ctx,x+h*2.6,y+h*.54,h*1.8,"#ffcc5e");
    }
    function bird(x,y,r,angle) {
      ctx.save(); ctx.translate(x,y); ctx.scale(r,r);
      const tip=.55+.32*sin(angle);
      path(ctx,[[-1,-tip],[-.49,-.44],[0,-.03],[.46,-.49],[1,-tip],[.5,-.14],[.04,.18],[-.55,-.19]],"#ffe6bd");
      dot(ctx,0,0,.13,.26,"#fff8da"); ctx.restore();
    }
    function lantern(x,y,r,color) {
      glow(ctx,x,y,r*3.5,color+"99");
      ctx.fillStyle=color;
      ctx.fillRect(x-r*.78,y-r,r*1.56,2*r);
      ctx.fillStyle="#fffbe2"; ctx.fillRect(x-r*.47,y-r*.78,r*.94,r*1.54);
      ctx.fillStyle="#493537"; ctx.fillRect(x-r,y-r*1.1,2*r,r*.23);
      ctx.fillRect(x-r,y+r*.88,2*r,r*.23);
    }
    function ferry(x,y,t) {
      const r=unit*.14;
      const lead=Inlet.leader(tide);
      if (lead>=0) {
        const [u,v]=loc[lead], side=lead===2 ? -1 : 1;
        const hue=GardenPath.fish[lead].color;
        const stream=GardenPath.current(x+side*unit*.07,y,u+side*max(40,unit*.14),v,side*unit*.08);
        lightCurrent(ctx,stream,unit,t,hue);
        const p=stream(quiet ? .78 : .06+.72*clamp(t/2));
        glow(ctx,p.x,p.y,unit*.073,hue+"a8");
        paintKoi(ctx,lead,p.x,p.y,p.angle,unit*.041,t*5);
      } else if (tide.koi>=0) {
        const a=t*.88+.6;
        const u=x+cos(a)*r*.79, v=y+r*(.17+.21*sin(a));
        glow(ctx,u,v,r*.41,GardenPath.fish[tide.koi].color+"70");
        paintKoi(ctx,tide.koi,u,v,Math.atan2(.21*cos(a),-.79*sin(a)),r*.21,t*5);
      }
      ctx.save(); ctx.translate(x,y+r*.019*sin(t*3)); ctx.scale(r,r);
      dot(ctx,0,.09,.64,.079,"#06172786");
      // Aida keeps one lantern lit even before the first landing.
      glow(ctx,.03,-.36,.63,"#ddff8873");
      dot(ctx,.04,-.34,.145,.17,"#b8db60");
      for(const n of [-1,1]) {
        dot(ctx,.04+n*.054,-.37,.016,.027,"#1e3935");
        dot(ctx,.04+n*.057,-.518,.072,.027,"#c4e86c",-n*.5);
      }
      path(ctx,[[.04,-.49],[.04,-.59],[-.006,-.64],[-.006,-.74]],"#ffe78f",.021);
      path(ctx,[[.04,-.59],[.086,-.64],[.086,-.74]],"#ffe78f",.021);
      path(ctx,[[-.64,-.27],[-.35,-.18],[.36,-.19],[.67,-.31],[.44,0],[-.33,0]],"#ac592f");
      path(ctx,[[-.64,-.27],[.49,-.18],[-.33,-.04]],"#ffdf96");
      path(ctx,[[.67,-.31],[.45,0],[-.33,0]],"#764339");
      path(ctx,[[-.58,-.2],[.46,-.16],[.65,-.29]],"#ffc669",.03);
      for (const n of [-1,1]) {
        path(ctx,[[.16*n,-.29],[.57*n,.13]],"#e1b17d",.025);
        dot(ctx,.57*n,.13,.11,.034,"#eabf89",n*.45);
      }
      ctx.restore();
      lantern(x-r*.38,y-r*.34,r*.10,"#ffcb79");
    }
    function draw(elapsed) {
      const t=quiet ? 0 : elapsed;
      ctx.drawImage(coast,0,0,W,H);
      if(tide.lights===7) train(t);
      const travel=boatAt(quiet ? 2 : t);
      for(let j=0;j<90;j++) {
        const x=W*(.5+.48*sin(j*1.432)), y=horizon+((17*j*j+31*j)%101)/105*(H-horizon);
        const a=(.52+.48*cos(t*2+j*5))*.62;
        ctx.fillStyle="rgba(193,255,236,"+a+")"; ctx.fillRect(x+2*sin(j+t),y,unit*(.005+.021*a),1);
      }
      for (let i=0;i<3;i++) {
        const [x,y]=loc[i], [u,v]=loc[(i+1)%3], color=Inlet.colors[i];
        if(canal) {
          const channel=[[x,y]];
          for(let j=1;j<60;j++) {
            const a=j/60;
            const point=[x+(u-x)*a+unit*.036*sin(tau*a),y+(v-y)*a+sin(a*PI)*unit*.13];
            channel.push(point);
            if((j-Math.floor(t*17))%11===0) dot(ctx,...point,2.4,1.7,"#fffbd0");
          }
          channel.push([u,v]);
          path(ctx,channel,"#6ef9da32",9); path(ctx,channel,"#a4ffe8ba",1.6);
        } else if (dawn) {
          const y0=y-unit*(.23+.035*i)+sin(t+i)*5;
          bird(x+cos(t+i)*unit*.09,y0,unit*.047,t*3+i);
          if(gift.notes.some(n=>n.voice==="child" && n.tree===i)) bird(x-unit*.06,y0+12,unit*.033,t*3.4);
        }
        const selected=voyage?.index===i;
        const phase=selected && !quiet ? clamp(t/1.18) : 1;
        const size=unit*(.34+.03*sin(i*PI/2))*(.87+.13*phase);
        dot(ctx,x,y,unit*.164,unit*.036,"#4ec1ae4a");
        for(let j=0;j<3;j++) {
          const a=(j*.333+t*.38)%1;
          ctx.beginPath(); ctx.ellipse(x,y,unit*(.16+.038*a),unit*(.032+.018*a),0,0,tau);
          ctx.globalAlpha=.7*(1-a); ctx.strokeStyle=color; ctx.lineWidth=1.3; ctx.stroke();
        }
        ctx.globalAlpha=1;
        ctx.save(); ctx.translate(x,y); ctx.scale(1,-.53); ctx.globalAlpha=.29;
        ctx.drawImage(islands[i],-size/2,-size*.86,size,size);
        ctx.restore();
        ctx.drawImage(islands[i],x-size/2,y-size*.86,size,size);
        if(tide.lights & (1<<i)) lantern(x+unit*.104,y-unit*.086,unit*.024,color);
        if(!quiet) for(const note of score) {
          const age=(t-note.at)/.55;
          if(note.tree!==i || age<0 || age>1) continue;
          ctx.save(); ctx.globalAlpha=1-age;
          glow(ctx,x,y-unit*.08,unit*.19,color);
          ctx.beginPath(); ctx.ellipse(x,y,unit*(.13+.12*age),unit*(.04+.05*age),0,0,tau);
          ctx.strokeStyle=color; ctx.lineWidth=2.5; ctx.stroke(); ctx.restore();
        }
        if(phase<1) {
          for(let j=0;j<21;j++) {
            const a=phase*PI;
            dot(ctx,x+sin(j*2.4)*unit*phase*.15,y-unit*(.06+phase*(.17+sin(j)*.14)),2*sin(a),2*sin(a),color);
          }
        }
      }
      if(voyage && !quiet && t<1.65) {
        const x=travel.x*W, y=travel.y*H;
        for(let j=0;j<6;j++) {
          const k=clamp((t-j*.06)/.78), tail=boatAt(k*.78);
          ctx.beginPath(); ctx.ellipse(tail.x*W,tail.y*H+2,unit*(.06+j*.016),unit*(.011+j*.009),0,0,tau);
          ctx.strokeStyle="rgba(175,243,241,"+(1-j/6)*.46*clamp(1.65-t)+")"; ctx.lineWidth=1; ctx.stroke();
        }
        if(voyage.index<0) glow(ctx,x,y,unit*.14,"#7dcfda52");
      }
      ferry(travel.x*W,travel.y*H,t);
    }
    function pause() {
      cancelAnimationFrame(frame); frame=0; pointer=null;
    }
    function tick(clock) {
      frame=0;
      if(!live || document.hidden) return;
      now=quiet ? 4 : max(0,(clock-start)/1000);
      draw(now);
      if(!quiet && now<3.8) frame=requestAnimationFrame(tick);
    }
    function render() {
      cancelAnimationFrame(frame); frame=0;
      if (!live || document.hidden) return;
      start=performance.now();
      tick(start);
    }
    function resize() {
      if(!live || (W===canvas.clientWidth && H===canvas.clientHeight)) return;
      W=canvas.clientWidth; H=canvas.clientHeight;
      if(!W || !H) return;
      scale=min(2,window.devicePixelRatio||1,1500/max(W,H));
      canvas.width=coast.width=Math.round(W*scale); canvas.height=coast.height=Math.round(H*scale);
      ctx.setTransform(scale,0,0,scale,0,0);
      coast.getContext("2d").setTransform(scale,0,0,scale,0,0);
      unit=min(W*.86,H*.71,480); horizon=H*.31;
      loc=ports.map(port=>[port.offsetLeft,port.offsetTop-3]);
      coastLine();
      voyage=null;
      render();
    }
    function cross(x,y,index) {
      const from=boatAt(now);
      boat={x,y}; voyage={from,index};
      render();
    }
    function visit(i) {
      score=land(i);
      island(i);
      const [x,y]=loc[i];
      cross(x/W+(i===0 ? .16 : i===2 ? -.16 : 0),min(.90,y/H+.17),i);
    }
    function water(e) {
      const r=canvas.getBoundingClientRect(), x=e.clientX-r.left, y=e.clientY-r.top;
      if(e.type==="pointerdown") {
        for(let i=0;i<3;i++) {
          const [u,v]=loc[i];
          if(Math.abs(x-u)<unit*.14 && y>v-unit*.26 && y<v+10) { visit(i); return; }
        }
        pointer=e.pointerId; canvas.setPointerCapture(pointer);
      }
      if(pointer!==e.pointerId) return;
      if(e.type==="pointermove" && e.timeStamp-last<42) return;
      last=e.timeStamp;
      score=[];
      cross(max(.09,min(.91,x/W)),max(.36,min(.89,y/H)),-1);
    }
    const listeners=[];
    function bind(el,name,fn) {
      el.addEventListener(name,fn);
      listeners.push(()=>el.removeEventListener(name,fn));
    }
    const release=e=>{ if(pointer===e.pointerId) pointer=null; };
    // E90: 舟を島のそばまで引いて手を離せば、そのまま岸に着く。
    function dock(e) {
      if(pointer!==e.pointerId) return;
      pointer=null;
      const i=loc.findIndex(([u,v])=>Math.abs(boat.x*W-u)<unit*.17 && Math.abs(boat.y*H-v)<unit*.26);
      if(i>=0) visit(i);
    }
    const observer=window.ResizeObserver && new ResizeObserver(resize);
    ports.forEach((p,i)=>{ island(i); bind(p,"click",()=>visit(i)); });
    resize();
    observer?.observe(canvas);
    bind(window,"resize",resize);
    bind(window,"pagehide",pause);
    bind(window,"pageshow",resize);
    bind(document,"visibilitychange",()=>document.hidden ? pause() : resize());
    bind(window,"keydown",e=>{
      if(e.key==="Escape") { e.preventDefault(); if(!e.repeat) leave(); }
      // 庭を歩いてきた矢印キーは、ここでは島を選ぶ。
      const i={ArrowLeft:0,ArrowUp:1,ArrowRight:2}[e.key];
      if(i!==undefined && !e.altKey && !e.ctrlKey && !e.metaKey) { e.preventDefault(); ports[i].focus(); }
    });
    for(const event of ["pointerdown","pointermove"]) bind(canvas,event,water);
    bind(canvas,"pointerup",dock);
    for(const event of ["lostpointercapture","pointercancel"]) bind(canvas,event,release);
    return {
      repaint() { W=H=0; ports.forEach((p,i)=>island(i)); resize(); },
      undo() { ports.forEach((p,i)=>island(i)); voyage=null; score=[]; render(); },
      replay(notes) { voyage=null; score=notes; render(); },
      stop() {
        live=false; pause(); observer?.disconnect();
        for(const remove of listeners) remove();
        canvas.width=canvas.height=1;
      }
    };
  }

  // 地上は深度グラフの外。庭を見たり表紙・縁へ引き返すだけでは一歩も進めない。
  const Passage = (() => {
    const gardens = [
      { hz: 174, name: "深苔の庭", verse: "灯籠をくぐった蛾の影が、苔の上でひとつ増えた。", echo: "親指の腹に、夜露に濡れた苔の感触がある。",
        homecoming: "苔の上に、私の指のかたちの夜露。", reply:"紙舟の底に、苔を踏んだ小さな足跡がふたつ。" },
      { hz: 285, name: "枯山水", verse: "三つの石の向こうで、砂紋が一筋だけほどけていく。", echo: "机の白い埃に、砂紋の続きがある。",
        homecoming: "白い砂に、さっきの線を引き足した。", reply:"白砂に舟の跡。途中から、私の足跡と並んでいる。" },
      { hz: 396, name: "竹の庭", verse: "短冊が裏返るたびに、竹の奥で誰かが息を吸う。", echo: "耳の奥で、さっきの風鈴が一度だけ鳴った。",
        homecoming: "風鈴の舌に、私の息がまだ残っている。", reply:"舟をひらく。あの短冊の裏に「おかえり」。" },
      { hz: 417, name: "水の庭", verse: "飛石に足をのせる。水の底を、雲が逆さに流れていく。", echo: "袖口から、一滴。床に落ちる音がしない。",
        homecoming: "袖から落ちた一滴が、今ごろ池に届いた。", reply:"舟から一滴、袖に戻る。あの子の手の温度だ。" },
      { hz: 528, name: "新緑の庭", verse: "Aidaのふるさと。松の間から、月へ続く石がひとつ浮いた。", echo: "掌をひらくと、松葉が二本、月の色に光った。",
        homecoming: "松葉を一本、Aidaに。もう一本は、私の手に。", reply:"舟の中に松葉が一本。私のと合わせると、もとの二股に。" },
      { hz: 639, name: "露地", verse: "水鉢の縁に片手を置く。障子の向こうでも、手が上がる。", echo: "暗い画面の向こうで、障子が一枚、すっと開いた。",
        homecoming: "障子の向こうで、誰かが手を振り返した。", reply:"紙舟を灯に透かす。障子の向こうで振った、あの手だ。" },
      { hz: 741, name: "石の庭", verse: "立石の影が重なった。あいだに、靴一足ぶんの夕焼け。", echo: "靴の中で、あたたかい小石がひとつ転がった。",
        homecoming: "靴から出した小石に、夕日が残っていた。", reply:"舟の重しは、あの小石。手にのせると、夕日が沈んだ。" },
      { hz: 852, name: "雲上の庭", verse: "遠い島から橋の軋む音。足裏にはまだ、硬い土がある。", echo: "机の下で、朱い橋の板が小さく軋む。",
        homecoming: "橋板が一枚、私の歩幅を覚えていた。", reply:"舟が橋の下を通る。私の歩幅で、板が順に鳴る。" },
      { hz: 963, name: "光の庭", verse: "空に月はひとつ。水の底で、もうひとつが目を開く。", echo: "瞼を閉じたまま、水の底の月が見える。",
        homecoming: "まばたきのたびに、水底の月も目を閉じる。", reply:"舟をひらく。折り目の中で、水底の月が目を覚ました。" }
    ];
    const scenes = [
      { art: "listen", hz: 396, x: 61, y: 32, title: "笹の葉の下で",
        verse: "葉ずれがやんだ。ちりん。\nAidaが、赤い短冊を見上げている。", action: "短冊に触れる", alt: "朝霧の竹林。小さな緑の精霊と風鈴。" },
      { art: "pool", hz: 396, x: 52, y: 42, title: "朝の池に、夕暮れ",
        verse: "赤い短冊の指すほうへ、小径をひと曲がり。\n丸い石門の中だけ、もう月が出ていた。", action: "石門をくぐる", alt: "朝の池の石門に月と夕暮れの山が映る。" },
      { art: "through", hz: 852, x: 49, y: 49, title: "門のむこう",
        verse: "飛石を、ひとつ、ふたつ。\n池の続きは雲だった。", action: "朱い橋に乗る", alt: "雲の上の橋が、金色の木へと伸びる。" },
      { art: "span", hz: 852, x: 73, y: 40, title: "雲を渡る音",
        verse: "橋のまんなかで風がやむ。\nそれなのに、向こうの島から、ちりん。", action: "音を追う", alt: "二つの島に渡した朱い反り橋。中央に小さなAida。" },
      { art: "answer", hz: 852, x: 65, y: 49, title: "ふたつめの風鈴",
        verse: "短冊は、もう揺れていない。\n鳴っていたのは、Aidaの頭の音叉だった。", action: "音叉に手をかざす", alt: "落ち葉の上で、Aidaが二つ目の風鈴と向き合う。" },
      { art: "afterglow", hz: 963, x: 53, y: 78, title: "音のあと",
        verse: "最後の音が、月夜の水に落ちた。\n音が消えても、輪はまだ広がっている。", action: "水面をのぞく", alt: "月の下で金色の輪が広がる。白砂の岸にはAida。" },
      { art: "afterglow", hz: 963, x: 53, y: 78, title: "水の向こう側",
        verse: "顔を傾ける。水の中の私は、動かない。\n岸に残るAidaの足もとが、遠ざかる。", action: "ひとりで沈む", alt: "水の底に黒い輪がひらく。" },
      { art: "pool", hz: 396, x: 46, y: 62, title: "手のひらの灯",
        verse: "隠した明かりが、指のすき間からこぼれた。\nその光を踏んで、Aidaが迎えに来た。", action: "竹林へ戻る", alt: "飛石をたどる小さな灯と、石門で待つAida。" },
      { art: "answer", hz: 852, x: 30, y: 42, title: "返ってきた声",
        verse: "水の下で返した声が、短冊を揺らした。\nAidaの音叉が、同じ高さで返事をする。", action: "竹林へ戻る", alt: "夕暮れの風鈴の下で小さな輪が震える。" },
      { art: "afterglow", hz: 963, x: 53, y: 71, title: "九つめの月",
        verse: "水に並んだ八つの光。その隣に、もうひとつ。\nAidaが、私のぶんだけ場所をあけていた。", action: "竹林へ戻る", alt: "月の岸に戻ったAidaと、金色の輪。" }
    ];

    const dialog = $("passage"), frame = $("path-frame"), art = $("path-art");
    const map = $("path-map"), grid = $("path-grid"), touch = $("path-touch");
    const go = $("path-go"), back = $("path-back"), title = $("passage-title");
    const hear = $("path-hear"), sound = $("path-sound"), close = $("path-close");
    // E90: 描き直した絵は、名も新しくする（前の絵がブラウザに残っていても、混ざらない）。
    const imageOf = id => "assets/gardens/" + (id === "528-island_bridge" ? id + "-e90" : id) + ".webp";
    function showPicture(id, description) {
      art.alt = description;
      const src = imageOf(id);
      if (art.getAttribute("src") === src) return;
      // 新しい窓枠や光が読み込み前の景色に重ならないようにする。
      art.style.opacity = "0";
      art.onload = art.onerror = () => { art.style.opacity = ""; };
      art.src = src;
    }
    const viewpoints = $("path-views");
    const station = $("path-station"), keepsake = $("path-keepsake");
    // 更新中に古い表紙が残っていても、地下への直行は使えるようにする。
    if (![dialog, frame, art, map, grid, touch, go, back, title, hear, sound, close,
      viewpoints, station, keepsake, $("gate-garden"), $("path-verse"), $("path-place"),
      $("path-progress")].every(Boolean) || !dialog.showModal || !viewpoints.firstElementChild) return null;
    const shores = {
      "528-water_edge": "足を引くと、小石がひとつ、水ぎわまで転がった。",
      "528-island_bridge": "石橋を、灯りがひと足先に渡っていく。",
      "528-far_shore": "大きな石のすき間から、向こう岸の光が細く漏れている。"
    };
    function lookFrom(button) {
      const id = button.dataset.view;
      station.hidden = id !== "528-far_shore";
      station.textContent = tr("向こうの灯へ");
      for (const b of viewpoints.children) b.setAttribute("aria-current", String(b === button));
      showPicture(id, tr(inspecting.name) + "　" + button.textContent);
      $("path-verse").textContent = tr(shores[id] || inspecting.verse);
      keepsake.hidden = !gift || !shores[id] || station.hidden;
      keepsake.textContent = keepsake.hidden ? "" : tr(gift.line);
    }
    for (const button of viewpoints.children) button.onclick = () => lookFrom(button);
    const fork = gardens.find(g => g.hz === 396);
    let edge, step, mode, selected, inspecting, currentHz, walkHz, guardUntil;
    let stationOrigin, outing, pickedGarden;
    const ride = $("path-ride"), grove = $("forest"), score = $("forest-score"), reflection = $("path-reflection");
    const keys = [$("tree-0"), $("tree-1"), $("tree-2")];
    const canBoard = [ride, grove, score, reflection, $("forest-sky"), $("forest-keys"), $("forest-notes"), $("forest-hint"), ...keys].every(Boolean);
    const readDive = $("path-read");
    const wander = $("path-wander"), stroll = $("stroll"), strollSound = $("stroll-sound");
    const walkLinks=wander?.parentElement, afterWalk=wander?.nextElementSibling;
    const canWalk = !!($("stroll-scene")?.getContext && wander && stroll && strollSound && $("stroll-exit"));
    let stopStroll, beforeStroll, shore;
    // Back at the waterline means the place we just left. Keep only the
    // viewpoint and coordinates, never a canvas or a second story history.
    function approachWater(from,previous,camera) {
      if (outing) return leave();
      shore={from,previous:{...previous,drawing:null},camera,step,selected,inspecting,walkHz};
      // A stop at the water cannot replace a note explicitly chosen on the map.
      selected=pickedGarden || gardens.find(g=>g.hz===(from==="pond" ? 528 : 417));
      step=6;
      show("walk");
    }
    function returnToShore() {
      crossingKoi(-1);
      const saved=shore;
      shore=null;
      ({step,selected,inspecting,walkHz}=saved);
      if(saved.from==="pond")return enterStroll(saved.previous,saved.camera);
      inletOrigin=saved.previous;
      openInlet();
    }
    function exitStroll(destination, camera, drawing) {
      if (!beforeStroll) return;
      stopStroll?.();
      Audio.stopForest();
      stopStroll = null;
      stroll.hidden = true;
      dialog.setAttribute("aria-labelledby", "passage-title");
      const previous = beforeStroll;
      beforeStroll = null;
      if (destination === "inlet" && canSail) {
        inletOrigin = { ...previous, camera, drawing };
        return openInlet();
      }
      if (destination === "station") {
        inspecting = gardens.find(g => g.hz === 528);
        show("visit", false, viewpoints.lastElementChild);
        visitStation();
        stationOrigin.stroll = previous;
        return;
      }
      if (destination === "dive") return approachWater("pond",previous,camera);
      show(previous.mode, false, previous.view);
      wander.focus({ preventScroll: true });
    }
    function origin() {
      const view = (mode === "visit" && inspecting.hz === 528 && viewpoints.querySelector('[aria-current="true"]')) || viewpoints.firstElementChild;
      return { mode, view };
    }
    function enterStroll(previous, camera) {
      beforeStroll = { mode:previous.mode, view:previous.view };
      mode = dialog.dataset.mode = "stroll";
      currentHz = 528;
      dialog.scrollTop = 0;
      dialog.setAttribute("aria-labelledby", "stroll-place");
      stroll.hidden = false;
      $("stroll-exit").textContent = tr(previous.mode !== "walk" ? "小径へ戻る" : step === 0 ? "竹林へ" : step > 6 ? "帰り道へ" : "小径へ戻る");
      soundLabel();
      const ring = (hz, notes) => play(notes, !!notes, hz);
      // A visit before either door has been crossed must not reveal the
      // other shore. Replaying a launch keeps the original paper and pitch.
      // On the homeward path the newly chosen garden is for the next dive.
      const garden=(outing && pickedGarden) || state.garden;
      const meeting=(edge || outing) && state.waiting && (state.waiting.lantern || {
        to:state.waiting.covered ? "A" : "zero_hold", hz:garden?.hz || 528,
        reply:garden?.reply || "舟をひらく。私の字で「迎えに来たよ」。"
      });
      try { stopStroll = stroll528(previous.view.dataset.view, exitStroll, ring, tide, gift, camera, previous.drawing, !!outing, meeting); }
      catch (_) { stopStroll = null; }
      if (!stopStroll) {
        wander.disabled = true;
        exitStroll();
        title.focus({ preventScroll: true });
        play();
        return;
      }
      if (!outing || !camera?.peek) play();
    }
    if (canWalk) {
      wander.onclick = () => {
        if (active() && !wander.hidden && !beforeStroll) {
          const pond=mode==="walk" && step>6;
          enterStroll(origin(),pond ? {z:GardenPath.middle,peek:true} : null);
        }
      };
      strollSound.onclick = () => sound.click();
    }
    let forest, gift;
    const inlet = $("inlet"), sail = $("path-inlet"), inletSound = $("inlet-sound");
    const ports = [$("isle-0"), $("isle-1"), $("isle-2")];
    const undo = $("inlet-undo"), train = $("inlet-train"), bridge = $("inlet-bridge"), dive = $("inlet-dive");
    const canSail = canBoard && [inlet, sail, inletSound, undo, train, bridge, dive, ...ports,
      $("inlet-name"), $("inlet-help"), $("inlet-song"), $("inlet-scene"), $("inlet-sea"), $("inlet-exit")].every(Boolean);
    let tide, inletOrigin, sea, beatCursor = -1;
    const lilies = $("inlet-lilies");
    function openLilies() {
      if (!lilies) return;
      lilies.replaceChildren();
      const petals = ["#a9efc0","#91dfef","#f7b5c6","#c6ed78","#e8b4ff","#f0dc9b","#ffad79","#a8bbfe","#fff7dd"];
      const places = [[8,0],[92,0],[22,1],[78,1],[36,0],[64,0],[8,1],[92,1],[36,1]];
      const flowers = Inlet.lilies(state.cycle);
      flowers.forEach((index,i)=>{
        const lily = document.createElement("button"), garden = gardens[index];
        lily.type = "button";
        lily.className = "lily";
        const [x,row]=places[i];
        lily.style.left=x+"%";
        lily.style.setProperty("--row",row ? "var(--lower)" : "var(--upper)");
        lily.style.setProperty("--petal",petals[i]);
        lily.setAttribute("aria-label",tr("睡蓮")+"　"+tr(garden.name)+"　"+garden.hz+" Hz");
        for(let j=-3;j<=3;j++) {
          const petal=document.createElement("i");
          petal.style.transform="rotate("+(j*24-8)+"deg)";
          lily.appendChild(petal);
        }
        lily.onclick=()=>{
          if(mode!=="inlet") return;
          if (beatCursor >= 0) inletStatus();
          for (const p of lilies.children) p.setAttribute("aria-current",String(p===lily));
          const caption=tr(garden.name)+"　·　"+garden.hz+" Hz";
          if (tide.seeds.length) $("inlet-help").textContent=caption;
          else {
            $("inlet-song").textContent=caption;
            $("inlet-song").setAttribute("aria-label",caption);
          }
          play(null,false,garden.hz);
        };
        lilies.appendChild(lily);
      });
    }
    function showBeats() {
      const track = $("inlet-score");
      if (!track) return;
      const order = gift ? tide.order : tide.seeds;
      track.replaceChildren();
      const label = tr(gift ? "庭に運ぶ灯" : "森の三拍");
      track.setAttribute("aria-label", label + "　" + order.length + " / 3　" + order.map(treeName).join("、"));
      for (let n = 0; n < 3; n++) {
        const mark = document.createElement("span");
        const tree = order[n];
        mark.dataset.key = tree == null ? "" : String(tree);
        mark.textContent = tree == null ? String(n+1) : treeName(tree);
        track.appendChild(mark);
      }
    }
    function inletStatus() {
      beatCursor = -1;
      const lead = Inlet.leader(tide);
      const full = tide.seeds.length === 3;
      const joined = tide.lights === 7;
      const lit = i => !!(tide.lights & (1 << i));
      const levels = Inlet.grow(tide,gift);
      inlet.dataset.home = String(!!gift);
      inlet.dataset.round = String(joined);
      showBeats();
      $("inlet-help").dataset.guided = String(lead >= 0);
      $("inlet-help").textContent = tr(lead >= 0 ? GardenPath.fish[lead].guide :
        !gift ? (full ? "植えた順に、森で雨が降る。一粒が、一拍。" : "島に触れて、好きな順に三粒植える。") :
        joined ? (gift.work === "teach" ? "島に触れると、ナギが一拍遅れて歌う。" : "島に触れると、水路が一拍遅れて歌う。") :
        gift.work === "teach" ? "ナギの拍に鳥が応える。島に触れて灯をともす。" : "水路が海まで届いた。島に触れて灯をともす。");
      const song = $("inlet-song");
      song.disabled = !tide.seeds.length;
      song.textContent = tr(song.disabled ? (state.cycle ? "睡蓮に触れると、庭の音" : "水をなぞって、小舟を動かす") :
        sound.dataset.on !== "true" ? "拍をたどる" :
        joined ? "灯の輪唱" : gift ? "森を聴く" : "聴き直す");
      song.setAttribute("aria-label",song.textContent);
      ports.forEach((port,i) => {
        port.textContent = treeName(i);
        port.dataset.lit = String(lit(i));
        port.dataset.guide = String(i === lead);
        port.dataset.beat = "";
        port.dataset.level = String(levels[i]);
        const action = joined ? tr("この音から輪唱する") : gift ? tr(lit(i) ? "灯がともった" : "灯をともす") : full ? tr("聴き直す") : tr("種を植える");
        port.setAttribute("aria-label",treeName(i) + "　" + action);
      });
      undo.hidden = !!gift || !tide.seeds.length;
      train.hidden = !full;
      train.textContent = tr(gift ? "森を再訪する" : "三拍を森へ届ける");
      bridge.hidden = !canWalk || wander.disabled || !tide.lights;
      dive.hidden = !full;
      dive.textContent = tr(outing ? "地下に戻る" :
        pickedGarden && pickedGarden.hz !== 417 ? "選んだ音と沈む" : "入江から沈む");
    }
    function land(i) {
      if (mode !== "inlet") return;
      if (lilies) for (const p of lilies.children) p.setAttribute("aria-current","false");
      const answer = Inlet.land(tide,gift,i);
      const phrase = Inlet.round(tide,gift) || answer;
      inletStatus();
      play(phrase);
      return phrase;
    }
    function replayInlet(stepByHand = false) {
      const phrase = Inlet.round(tide,gift) || (gift ? gift.notes : Forest.arrange(tide.seeds,"",[]).theme);
      // A silent player can inspect simultaneous voices at their own pace.
      if (stepByHand && phrase.length) {
        const times = [...new Set(phrase.map(n => n.at))];
        beatCursor = (beatCursor + 1) % times.length;
        const now = phrase.filter(n => n.at === times[beatCursor]);
        ports.forEach((port,i) => {
          port.dataset.beat = now.find(n => n.tree === i)?.voice || "";
        });
        const namesByVoice = { reply: "ナギ", water: "水路", child: "子どもの拍" };
        const voices = now.map(n => (n.voice === "rain" ? "" : tr(namesByVoice[n.voice]) + " ") + treeName(n.tree));
        $("inlet-help").textContent = (beatCursor+1) + " / " + times.length + "　" + voices.join("　+　");
        return;
      }
      sea?.replay(phrase);
      play(phrase);
    }
    function openInlet() {
      closeForest();
      mode = dialog.dataset.mode = "inlet";
      currentHz = 417;
      dialog.dataset.step = "";
      dialog.scrollTop = 0;
      dialog.setAttribute("aria-labelledby", "inlet-name");
      inlet.hidden = false;
      $("inlet-sea").setAttribute("aria-label",tr("三つの小島"));
      $("inlet-exit").textContent = tr(!inletOrigin.camera ? "戻る" :
        inletOrigin.camera.peek ? "池に戻る" : "州浜へ戻る");
      openLilies();
      soundLabel();
      try { sea = sailCove($("inlet-scene"), ports, tide, gift, land, () => exitInlet()); }
      catch (_) { sea = null; }
      // With no canvas, keep the three keyboard and touch destinations playable.
      for (const [i,port] of ports.entries()) port.onclick = sea ? null : () => land(i);
      $("inlet-name").focus({ preventScroll: true });
      replayInlet();
    }
    function closeInlet() {
      sea?.stop();
      sea = null;
      lilies?.replaceChildren();
      Audio.stopForest();
      inlet.hidden = true;
      dialog.setAttribute("aria-labelledby","passage-title");
    }
    function exitInlet(to) {
      if (mode !== "inlet") return;
      closeInlet();
      if (to === "forest") {
        // Harvest replaces the tide. Release the old scene before growing the forest.
        inletOrigin.drawing = null;
        stationOrigin = { mode: "inlet", hz: 417 };
        return startForest();
      }
      const previous = inletOrigin;
      inletOrigin = null;
      if (to === "dive") return approachWater("inlet",previous);
      if (to === "bridge") return enterStroll(previous, { x:0, z:GardenPath.home, yaw:0, tilt:0, peek:false });
      if (previous.camera) return enterStroll(previous,previous.camera);
      show(previous.mode,false,previous.view);
      sail.focus({ preventScroll: true });
    }
    if (canSail) {
      sail.onclick = () => {
        if (!active() || sail.hidden || mode === "inlet") return;
        inletOrigin = origin();
        openInlet();
      };
      $("inlet-exit").onclick = () => exitInlet();
      inletSound.onclick = () => sound.click();
      $("inlet-song").onclick = () => {
        if (mode !== "inlet" || !tide.seeds.length) return;
        if (sound.dataset.on !== "true") return replayInlet(true);
        inletStatus();
        replayInlet();
      };
      undo.onclick = () => {
        if (mode !== "inlet" || undo.hidden) return;
        tide.seeds.pop();
        inletStatus();
        sea?.undo();
        Audio.stopForest();
        if (tide.seeds.length) replayInlet();
        else ports[0].focus();
      };
      train.onclick = () => { if (!train.hidden) exitInlet("forest"); };
      bridge.onclick = () => { if (!bridge.hidden) exitInlet("bridge"); };
      dive.onclick = () => { if (!dive.hidden) exitInlet("dive"); };
    }
    function closeForest() {
      if (!canBoard) return;
      Forest.stop();
      if (forest) Audio.stopForest();
      forest = null;
      score.hidden = grove.hidden = ride.hidden = reflection.hidden = true;
      art.hidden = false;
      go.disabled = back.disabled = false;
    }
    function startForest() {
      const fromInlet = stationOrigin.mode === "inlet";
      forest = { phase: "seed", first: fromInlet ? tide.seeds.slice() : [], work: "", rain: [], hz: stationOrigin.hz, low: false, fromInlet };
      mode = "forest";
      dialog.dataset.mode = mode;
      art.hidden = true;
      map.hidden = grove.hidden = score.hidden = false;
      map.textContent = tr(fromInlet ? "入江に帰る" : "駅に戻る");
      if (canWalk) wander.hidden = true;
      if (canSail) sail.hidden = true;
      station.hidden = touch.hidden = viewpoints.hidden = keepsake.hidden = true;
      currentHz = forest.hz;
      forestScene();
    }
    const treeName = i => tr(Inlet.names[i]);
    function lineOfRain(trees) {
      return [0, 1, 2].map(i => trees[i] == null ? "◌" : treeName(trees[i])).join("  ·  ");
    }
    function forestScene(tap = false) {
      const { phase, work, first, rain, low } = forest;
      const seed = phase === "seed", plan = phase === "plan", night = phase === "night";
      const learned = work === "teach";
      const playing = seed || night, drops = seed ? first : rain;
      const full = drops.length === 3;
      const { levels, theme, duet, blooms, ending } = Forest.arrange(first, work, rain);
      const all = blooms === 3;
      const notes = phase === "dawn" ? ending : duet.length ? duet : theme;
      Object.assign(forest, { levels, blooms, notes });
      dialog.dataset.step = phase;
      $("forest-keys").setAttribute("aria-label", tr("三本の木に雨を落とす"));
      keys.forEach((key, i) => {
        key.disabled = !playing || full;
        const level = levels[i];
        key.dataset.level = String(Math.min(3, level));
        key.textContent = treeName(i) + "  " + (level >= 3 ? "✿" : level + "/3");
        key.setAttribute("aria-label", treeName(i) + " " + (level >= 3 ? tr("開花") : level + " / 3"));
      });
      const nightName = { seed: "最初の夜", plan: "二夜目", night: "三夜目", dawn: "夜明け" }[phase];
      const place = tr("ひと駅ぶんの森") + "　·　" + tr(nightName);
      if ($("path-place").textContent !== place) $("path-place").textContent = place;
      let heading, lines, hint, next, alt, third;
      if (seed) {
        heading = "三滴の雨";
        lines = ["汽笛が鳴りやむまで、この星では三晩だ。", "水番のミオが私の掌に、雨を三滴だけくれた。"];
        hint = tr(full ? "その順で、ミオが桶の縁をたたいた。" : "木に触れて雨を落とす。同じ木にも、何度でも。");
        if (forest.fromInlet && full) {
          heading = "入江の三拍";
          lines = ["小舟の底を、三度、雨がたたいた。", "水番のミオが、掌を上に向けて待っている。"];
          hint = tr("「一滴戻す」で、最後の音を選び直せる。");
        }
        next = "ミオに聴かせる"; alt = "一滴戻す";
      } else if (plan) {
        heading = "明日の仕事";
        lines = ["「毎晩は、来られないの」と、ミオが言う。", "土に水路を描いてみせた。小さなナギは、私の指を見ている。"];
        hint = tr("水路なら隣の木にも届く。ナギなら、今の三拍を覚えられる。");
        next = "水路を掘る"; alt = "ナギに拍を教える"; third = "三滴を選び直す";
      } else if (night) {
        heading = "ミオが休んだ夜";
        lines = ["桶を枕に、ミオが眠っている。", learned ?
          "ナギが私の三拍を覚えていた。ひとつ打つたび、返事がくる。" : "一滴落とすと、水路がもう一滴を右隣へ運ぶ。"];
        hint = full ? tr("耳を澄ます。もう、私ひとりの音じゃない。") :
          learned ? tr("三滴で花が咲く。次にナギが運ぶのは、{tree}。", { tree: treeName(first[rain.length]) }) :
          tr("三滴で花が咲く。星の右隣は雫。");
        next = "手を離す"; alt = "一滴戻す"; third = "二夜目に戻る";
      } else {
        heading = learned ? (all ? "森の合唱" : "次の手のひら") : (all ? "光の水路" : "根の下の川");
        lines = learned ? [all ? "三つの花が、少しずつ違う拍でひらいた。" : "花の少ない枝の下で、小さな手が上がった。",
          "私のいない四拍目。ナギが、次の子に桶を渡した。"] :
          [all ? "三つの花の下で、川が輪になった。" : "咲かなかった木の根を、細い川がくぐっていく。",
          "ミオが寝返りを打った。水は、私の手を離れても流れていた。"];
        hint = tr("花") + "　" + blooms + " / 3";
        if (learned) hint += "　·　" + tr("次の子の拍は、{tree}", { tree: treeName(ending[6].tree) });
        next = "帰りの列車に乗る"; alt = "もうひとつの夜"; third = low ? "丘から見る" : "水ぎわから見る";
        if (stationOrigin.mode === "inlet") next = "入江に帰る";
      }
      const put = (el, text) => { if (el.textContent !== text) el.textContent = text; };   // 変わらない言葉を、読み上げに繰り返させない
      put(title, tr(heading));
      put($("path-verse"), lines.map(s => tr(s)).join("\n"));
      const staff = tr("私の拍") + "　" + lineOfRain(seed || plan ? first : rain);
      const replies = learned ? first : duet.filter(n => n.voice === "water").map(n => n.tree);
      $("forest-notes").textContent = seed || plan ? staff : staff + "\n" + tr(learned ? "ナギ" : "水路") + "　" + lineOfRain(replies);
      put($("forest-hint"), hint);
      go.disabled = playing && !full;
      back.hidden = false;
      const emptied = playing && !drops.length && document.activeElement === back;
      back.disabled = playing && !drops.length;
      if (emptied) keys[0].focus({ preventScroll: true });
      ride.hidden = !third;
      go.textContent = tr(next); back.textContent = tr(alt);
      if (third) ride.textContent = tr(third);
      put($("path-progress"), tr(nightName) + "　·　" + currentHz + " Hz");
      if (tap) {
        if (full) {
          go.focus({ preventScroll: true });
          go.scrollIntoView?.({ block: "nearest" });
        }
        soundLabel();
      } else present(false);
      // 鍵を押したときは今回の一拍だけ。聴き直すと、今までの全拍が返る。
      const recent = notes.slice(seed ? -1 : -2);
      play(tap ? recent.map(n => ({ ...n, at: n.at - recent[0].at })) : notes, tap === "drop");
    }
    // 夜が明けたら、どのボタンで帰っても、森の花は一緒に帰ってくる。
    function bringHome() {
      const { work, blooms } = forest;
      const line = work === "teach" ?
        (blooms === 3 ? "ナギのあとから、もう一人、拍を返した。" : "小さな手が覚えた拍が、水面をひとつ鳴らした。") :
        (blooms === 3 ? "窓をすべる一滴の中に、三つの花が映っていた。" : "靴の底に、まだ川が流れている。");
      gift = { line, blooms, work, hz: forest.hz, notes: forest.notes, levels: forest.levels.slice() };
      tide = Inlet.harvest(tide,forest);
    }
    function conduct(button) {
      const { phase, first, rain } = forest;
      if (phase === "dawn" && button === go) {
        bringHome();
        return stationOrigin.mode === "inlet" ? openInlet() : leaveStation();
      }
      if (phase === "dawn" && button === ride) {
        forest.low = !forest.low;
      } else if (phase === "dawn" || (phase === "night" && button === ride)) {
        Object.assign(forest, { phase: "plan", work: "", rain: [], low: false });
      } else if (phase === "plan") {
        if (button === ride) { forest.phase = "seed"; forest.fromInlet = false; first.length = 0; }
        else { forest.phase = "night"; forest.work = button === go ? "canal" : "teach"; }
      } else {
        const drops = phase === "seed" ? first : rain;
        if (button === back) {
          if (phase === "seed") forest.fromInlet = false;
          drops.pop();
          return forestScene("undo");
        }
        if (drops.length < 3) return;
        forest.phase = phase === "seed" ? "plan" : "dawn";
      }
      forestScene();
    }
    if (canBoard) {
      keys.forEach((key, i) => {
        key.onclick = () => {
          if (!forest || key.disabled || !dialog.open) return;
          const drops = forest.phase === "seed" ? forest.first : forest.rain;
          if (drops.length === 3) return;
          drops.push(i);
          forestScene("drop");
        };
      });
      ride.onclick = () => {
        if (!active()) return;
        if (mode === "station") startForest();
        else if (forest) conduct(ride);
      };
    }
    const visible = () => mode === "visit" ? inspecting : scenes[step];
    const active = () => dialog.open && performance.now() >= guardUntil;

    function soundLabel() {
      const supported = !!(window.AudioContext || window.webkitAudioContext);
      sound.disabled = !supported || Audio.volume === 0;
      sound.textContent = tr(!supported ? "音が使えません" : Audio.volume === 0 ? "音量 0" :
        Music.needsResume() ? "音を再開" : Preferences.sound ? "♪ 音あり" : "♪ 消音");
      const audible = supported && Preferences.sound && Audio.volume > 0 && !Music.needsResume();
      sound.dataset.on = String(audible);
      if (canSail) {
        inletSound.textContent = sound.textContent;
        inletSound.disabled = sound.disabled;
        if (mode === "inlet") inletStatus();
      }
      if (canWalk) {
        strollSound.textContent = supported ? sound.textContent : tr("音声なし");
        strollSound.title = supported ? "" : sound.textContent;
        strollSound.disabled = sound.disabled;
      }
      hear.disabled = !audible;
      if (forest || atWater()) {
        hear.disabled = !audible && (!forest?.notes.length || REDUCED || Preferences.readingComfort);
        hear.textContent = tr(audible ? "森を聴く" : hear.disabled ? "♪ 消音" : "光をたどる");
        return;
      }
      hear.textContent = (audible ? "♪  " + tr("聴き直す") + "　" : "") + currentHz + " Hz";
    }
    function atWater() { return gift && mode === "walk" && step === 5; }
    function play(sequence, strike = false, pitch = currentHz) {
      if (document.hidden || !dialog.open) return;
      const notes = (mode === "inlet" || mode === "stroll") ? (Array.isArray(sequence) ? sequence : null) :
        forest && (Array.isArray(sequence) ? sequence : forest.notes);
      const overlap = strike && (mode === "stroll" || forest?.lastStrike);
      if (forest) {
        forest.lastStrike = strike;
        try { Forest.film($("forest-sky"), forest, notes, overlap); }
        catch (_) { Forest.stop(); } // 描画できない端末でも木の名前と雨の数で最後まで進める。
      }
      if (sound.dataset.on !== "true") return;
      try {
        if (!Audio.on) Audio.start();
        if (notes?.length) Audio.forestSong(pitch, notes, overlap);
        else if (atWater()) Audio.forestSong(gift.hz, gift.notes);
        else Audio.chime(pitch);
      } catch (_) {
        // AudioContext が利用できないときも、絵と文字だけで最後まで進める。
        Audio.dispose();
        Preferences.sound = false;
        soundLabel();
      }
    }
    function fillGrid() {
      grid.replaceChildren();
      for (const garden of gardens) {
        const button = document.createElement("button");
        button.type = "button";
        if (garden === selected) button.setAttribute("aria-current", "true");
        const picture = document.createElement("img");
        picture.src = imageOf(garden.hz); picture.alt = "";
        const caption = document.createElement("span");
        caption.textContent = tr(garden.name);
        const pitch = document.createElement("small");
        pitch.textContent = garden.hz + " Hz";
        button.append(picture, caption, pitch);
        button.onclick = () => { inspecting = garden; show("visit"); };
        grid.appendChild(button);
      }
    }
    function present(ring) {
      soundLabel();
      if (ring) play();
      guardUntil = performance.now() + REDUCED_UNLOCK_MS;
      dialog.scrollTop = 0;
      title.focus({ preventScroll: true });
    }
    // E90: 石橋を渡って来た人は、同じ奥岸へ帰す。
    function leaveStation() {
      const { stroll:walk, mode:from, view } = stationOrigin;
      if (!walk) return show(from, false, view);
      closeForest();
      enterStroll(walk, { x:0, z:GardenPath.span+1.4, yaw:Math.PI, tilt:0, rode:true });
    }
    // 駅は庭と「並行」のどちらからも訪ねられる。出発点の景色と音はそのまま残す。
    function visitStation(answer = "") {
      if (!answer && !forest) stationOrigin = { mode, hz: currentHz, view: viewpoints.querySelector('[aria-current="true"]') };
      closeForest();
      stationOrigin.answer = answer;
      const bamboo = stationOrigin.mode === "walk" && step === 0;
      const parallel = stationOrigin.mode === "walk" && !bamboo;
      const tap = answer === "tap";
      mode = "station";
      if (canSail) sail.hidden = true;
      if (canWalk) wander.hidden = true;
      dialog.dataset.mode = mode;
      dialog.dataset.step = answer;
      viewpoints.hidden = touch.hidden = map.hidden = station.hidden = keepsake.hidden = true;
      if (canBoard) {
        ride.hidden = false;
        ride.textContent = tr(answer === "pass" ? "次の列車に乗る" : "夜汽車に乗る");
      }
      showPicture(963, tr("月の前を横切る、窓の灯った夜汽車。"));
      $("path-place").textContent = tr("星の停まる駅");
      $("path-progress").textContent = "";   // 駅は庭の外。連れていく庭の名はここでは出さない
      title.textContent = tr(!answer ? "向かいの窓へ" : tap ? "ふたつの窓" : "発車のあと");
      const lines = tap ? ["向こうからも、こつん。", "ふたつの窓に、同じ音の輪がひろがった。"] :
        answer ? ["列車は、星を一両ずつ連れていった。", "最後の窓で、私が小さく手を振った。"] :
        parallel ? ["地下で別れた私が、向かいの窓を開けた。", "線路を挟んで、星がひとつずつ灯る。"] :
        [bamboo ? "笹の葉の向こうで、列車の窓がひとつ灯る。" : "列車の窓が、池の向こうで一枚だけ光る。", "そこにも私がいて、指先を窓にあてている。"];
      $("path-verse").textContent = lines.map(line => tr(line)).join("\n");
      go.textContent = tr(!answer ? "窓をたたく" : parallel ? "帰り道に戻る" : bamboo ? "笹の葉の下へ" : "奥岸に戻る");
      back.hidden = !!answer;
      back.textContent = tr("見送る");
      currentHz = tap ? stationOrigin.hz : answer ? 852 : 963;
      present(true);
    }
    // One short stroke into the opening. Use the same fish and markings as
    // the pond. A still frame tells the same story with motion turned off.
    let diveFrame=0;
    function crossingKoi(i) {
      if(diveFrame) cancelAnimationFrame(diveFrame);
      diveFrame=0;
      const wake=$("path-wake");
      if(!wake) return;
      wake.hidden=true;
      if(!GardenPath.fish[i]) return;
      const c=wake.getContext?.("2d");
      if(!c) return;
      wake.hidden=false;
      const start=performance.now();
      function stroke(now) {
        const t=REDUCED || Preferences.readingComfort || document.hidden ? 1 : GardenPath.clamp((now-start)/1280,0,1);
        const phase=t*(2-t), x=210-65*phase, y=39+18*phase;
        c.clearRect(0,0,wake.width,wake.height);
        const gleam=c.createRadialGradient(x,y,0,x,y,56);
        gleam.addColorStop(0,GardenPath.fish[i].color+"80");
        gleam.addColorStop(1,GardenPath.fish[i].color+"00");
        c.fillStyle=gleam; c.fillRect(0,0,wake.width,wake.height);
        c.globalAlpha=1-.18*phase;
        paintKoi(c,i,x,y,Math.PI-.19-.27*phase,40-8*phase,phase*11);
        c.globalAlpha=1;
        for(let j=0;j<3;j++) {
          c.beginPath(); c.ellipse(160,55,47+24*j+17*phase,11+5*j+3*phase,0,.15,Math.PI-.15);
          c.strokeStyle=["#fff6cfcc","#b4f7ef93","#ffe19c61"][j]; c.lineWidth=2; c.stroke();
        }
        diveFrame=t<1 ? requestAnimationFrame(stroke) : 0;
      }
      stroke(start);
    }
    function show(next, ring = true, view = viewpoints.firstElementChild) {
      closeForest();
      mode = next;
      const scene = visible(), atlas = mode === "map", visiting = mode === "visit";
      const crossing = !atlas && !visiting && step === 6;
      const home = mode === "walk" && step > 6;
      const garden = gardens.find(g => g.hz === scene.hz);
      // 地図で別の庭を試し聴きしても、小径で聴き直す音は変えない。
      if (mode === "walk" && ring) walkHz = crossing || home ? selected.hz : scene.hz;
      currentHz = visiting ? scene.hz : atlas ? selected.hz : walkHz;
      dialog.dataset.mode = mode;
      dialog.dataset.step = mode === "walk" ? String(step) : "";
      map.hidden = false;
      crossingKoi(crossing && !outing ? tide.koi : -1);
      const departure = canBoard && mode === "walk" && step === 0;
      if (canSail) sail.hidden = !(departure || home || (visiting && (scene.hz === 417 || (gift && scene.hz === 528))));
      station.hidden = !departure && (!home || state.activeTrunk !== "other");
      station.textContent = tr(departure ? "星の停まる駅へ" : "向かいの窓へ");
      frame.hidden = atlas;
      grid.hidden = !atlas;
      viewpoints.hidden = !visiting || scene.hz !== 528;
      const reunion=home && canWalk && !wander.disabled && (state.whale || state.ripples);
      const offer=home && canWalk && !wander.disabled;
      if (canWalk) {
        // Keep the one pond control in sight even below a long ending or
        // with enlarged reading text. The two ways onward stay in the copy.
        if(offer && wander.parentElement!==frame)frame.appendChild(wander);
        else if(!offer && walkLinks && wander.parentElement===frame)walkLinks.insertBefore(wander,afterWalk);
        wander.hidden = !!wander.disabled || (!offer && !(mode === "walk" && step === 0) && viewpoints.hidden);
        wander.textContent=tr(offer ? "石橋の池へ" : "新緑の庭を歩く");
      }
      if (atlas) fillGrid();
      if (!atlas) {
        if (viewpoints.hidden) showPicture(visiting ? scene.hz : scene.art, tr(visiting ? scene.name : scene.alt));
        touch.hidden = visiting || crossing || !!offer;
        touch.style.left = (scene.x || 50) + "%";
        touch.style.top = (scene.y || 50) + "%";
        touch.setAttribute("aria-label", tr(visiting ? scene.name : scene.action));
      }
      const chapter = home ? "帰り道" : "雲を渡る音";
      $("path-place").textContent = atlas ? "01 — 09" :
        visiting ? "0" + (gardens.indexOf(scene) + 1) + "   /   " + scene.hz + " Hz" :
        tr(chapter) + "　·　" + tr(crossing ? selected.name : garden.name);
      title.textContent = tr(atlas ? "九つの庭" : visiting ? scene.name : scene.title);
      const composed = outing && (state.whale || state.ripples);
      let verse = tr(!atlas ? scene.verse : composed ? "拾った音はそのまま。好きな庭の音を、帰り道に残せます。" :
        "ひとつ選ぶと、その庭の音を水の下へ持っていける。");
      if (crossing && !outing && GardenPath.fish[tide.koi])
        verse = tr("水の中の私は、動かない。\n私の影をくぐって、{fish}が先に沈む。",{fish:tr(GardenPath.fish[tide.koi].name)});
      if (home && edge.attuned) verse = tr(state.waiting?.covered ?
        "灯を隠した手をひらく。" : "声を返した唇に、夜露がつく。") + "\n" + verse;
      $("path-verse").textContent = verse;
      const reminders = [];
      if (home && state.garden) reminders.push(tr(state.garden.homecoming));
      const carried=reunion && reunion.stones.find(s=>s.guided);
      if (carried) reminders.push(Inlet.koiLine(carried.tree,null,true));
      if (reunion) reminders.push(tr(state.whale ? "石橋の池で、鯨が三つの音を覚えている。" :
        state.ripples.stones.length===1 ? "地下で拾った一音が、池にひとつ、輪を描く。" : "池に、ふたつの輪。地下で音を拾った順に。"));
      if (gift && (departure || home || atWater())) reminders.push(tr(gift.line));
      keepsake.hidden = !reminders.length;
      keepsake.textContent = reminders.join("\n");
      if (atWater() && reflection) {
        reflection.hidden = false;
        reflection.dataset.work = gift.work;
        reflection.textContent = "✧　".repeat(gift.blooms).trim();
      }
      if (!viewpoints.hidden) lookFrom(view);
      const onFoot = crossing && Preferences.canWalk;
      if (readDive) readDive.hidden = !onFoot || !!outing;
      const toPath = outing ? "小径へ戻る" : "旅に戻る";
      const keep = composed ? "帰り道に残す" : "この音を連れていく";
      go.textContent = tr(atlas ? toPath : visiting ? keep : crossing && outing ? "地下に戻る" :
        onFoot ? "地下を歩く" : scene.action);
      back.hidden = atlas || (!visiting && !home && step === 0);
      const reentry = tide.lights ? "灯を連れて沈む" : "もう一度沈む";
      const shoreLabel=!shore ? "岸に戻る" : shore.from==="pond" ? "池に戻る" : "入江に戻る";
      back.textContent = tr(visiting ? "九つの庭" : home ? reentry : crossing ? shoreLabel : "前の景色");
      map.textContent = tr(atlas ? toPath : "九つの庭");
      close.textContent = tr(outing ? "地下に戻る" : edge ? "結末に戻る" : "表紙に戻る");
      const position = mode !== "walk" || step >= 6 ? "" : "0" + (step + 1) + " / 06　";
      $("path-progress").textContent = position + "◇ " + tr(selected.name);
      present(ring && !atlas);
    }
    function leave(dive = false, walk = true) {
      if (!dialog.open) return;
      if (beforeStroll) exitStroll();
      if (mode === "inlet") closeInlet();
      crossingKoi(-1);
      shore = inletOrigin = null;
      const destination = edge, resume = outing;
      outing = null;
      closeForest();
      dialog.close();
      if (!destination && !dive && !resume) Audio.dispose();
      Audio.setGarden(false, !!resume);
      Music.label();
      if (resume) {
        // A visit cannot call enter/descendAgain. Carry only the garden, never
        // restore a copy of story state over the player's current choice.
        if (pickedGarden) state.garden = pickedGarden;
        state.forest = gift;
        if (state.inlet || gift || tide.seeds.length || tide.koi>=0) state.inlet=tide;
        resume();
        return;
      }
      if (!dive) {
        // A touch in WebKit can open the dialog without focusing its trigger.
        const opener = destination ? destination.surface : $("gate-garden");
        opener?.focus({ preventScroll: true });
        return;
      }
      state.fromGarden = selected;
      state.fromForest = gift;
      state.fromInlet = tide;
      if (walk && Preferences.canWalk) DepthWalk.begin();
      if (destination) confirmThen(destination.dive, descendAgain);
      else enter();
    }
    function forward() {
      if (!active()) return;
      if (forest) return conduct(go);
      if (mode === "station") {
        return stationOrigin.answer ? leaveStation() : visitStation("tap");
      }
      if (mode === "map") return show("walk", false);
      if (mode === "visit") {
        shore = null;
        selected = inspecting;
        pickedGarden = selected;
        walkHz = selected.hz;
        show("walk", false);
        play();
        return;
      }
      if (step === 6) return leave(true);
      step = step > 6 ? 0 : step + 1;
      show("walk");
    }
    function open(destination = null, returnToWalk = null) {
      if (dialog.open) return;
      edge = destination;
      outing = returnToWalk;
      pickedGarden = null;
      const returning = edge || outing;
      gift = returning ? state.forest : null;
      const previous = returning && state.inlet;
      tide = previous ? { ...previous, seeds:previous.seeds.slice(), order:previous.order.slice() } : Inlet.empty();
      if (returning) tide.been = true;   // 街を歩いてきた人には、池の底の灯りがぜんぶ見える
      selected = state.garden || (outing ? gardens.find(g=>g.hz===528) : fork);
      step = !edge ? 0 : edge.attuned ? 9 : state.waiting?.covered ? 7 : 8;
      Audio.setGarden(true);
      dialog.dataset.outing = outing ? "yes" : "no";
      close.textContent = tr(outing ? "地下に戻る" : edge ? "結末に戻る" : "表紙に戻る");
      dialog.showModal();
      if (canWalk && !wander.disabled) {
        // 結末から帰った人も、まず石橋の池へ。帰り道の一枚絵は、そこから一歩下がったところにある。
        mode = "walk";
        walkHz = scenes[step].hz;
        return enterStroll(origin(),returning ? {z:GardenPath.middle,peek:true} : null);
      }
      show("walk");
    }
    close.onclick = () => leave();
    dialog.addEventListener("cancel", e => {
      e.preventDefault();
      // 戻るボタンも Esc と同じ一段。水鏡からは石橋へ、石橋からは竹林の頁へ。
      if (beforeStroll && !outing && e.cancelable) window.dispatchEvent(new KeyboardEvent("keydown",{key:"Escape",cancelable:true}));
      else if (mode === "inlet" && e.cancelable) exitInlet();
      else if (mode==="walk" && step===6 && shore && e.cancelable) returnToShore();
      else if (mode==="station" && e.cancelable) leaveStation();
      else if ((forest || mode==="map") && e.cancelable) map.onclick();   // 左上のボタンと同じ一段だけ戻る
      else if (mode==="visit" && e.cancelable) back.onclick();
      else leave();
    });
    station.onclick = () => { if (active()) visitStation(); };
    map.onclick = () => {
      if (forest?.phase === "dawn") bringHome();
      if (forest && stationOrigin.mode === "inlet") return openInlet();
      if (forest) return visitStation(stationOrigin.answer);
      show(mode === "map" ? "walk" : "map", false);
    };
    go.onclick = touch.onclick = forward;
    if (readDive) readDive.onclick = () => {
      if (active() && mode === "walk" && step === 6 && !readDive.hidden) leave(true,false);
    };
    back.onclick = () => {
      if (!active()) return;
      if (forest) return conduct(back);
      if (mode === "station") return visitStation("pass");
      if (mode === "visit") return show("map", false);
      if (step > 6) return leave(true, !edge || Preferences.walkedToEdge);   // 読んで終えた人は、読む画面のまま潜る
      if (step===6 && shore) return returnToShore();
      if (step > 0) { step--; show("walk"); }
    };
    sound.onclick = () => {
      if (Audio.volume === 0) return;
      const enable = Music.needsResume() || !Preferences.sound;
      Preferences.sound = enable;
      if (Audio.playing !== enable) Audio.toggle();
      soundLabel(); Music.label();
      if (enable && mode === "inlet") return replayInlet();
      if (enable) play();
    };
    hear.onclick = play;
    // 描画面を失うと、控えに描いてある松や島や森も消えている。いまいる場所の分を、作り直す。
    function repaint() {
      if (inletOrigin) inletOrigin.drawing = null;
      stopStroll?.repaint();
      sea?.repaint();
      if (!forest) return;
      Forest.stop();
      try { Forest.film($("forest-sky"), forest, []); } catch (_) { Forest.stop(); }
    }
    return { open, soundLabel, repaint, canVisit: () => !dialog.open && canWalk && !wander.disabled };
  })();

  // E80　水底の回廊。ここでは風景と道だけを決める。行き先と代償は本編の選択から受け取る。
  const Hollow = (() => {
    // 景色、場所、立ち止まったときの一行、扉の短い名前（物語の元の順）。
    const places = {
      zero: ["tide","夜の船着場","消したはずの画面に、一行だけ残っている。\n『まだ、見ている？』", ["声を返す","灯を隠す"]],
      zero_hold: ["moss","掌の洞","ひとまわり大きな手が、私の手を包む。", ["呼びかける"]],
      A: ["orbit","五つの水門","錆びた糸が掌に触れる。", ["糸を読む","委ねる","水を追う","砕く","影を追う"]],
      B: ["orbit","継ぎ目の月","月の割れ目から向こうが見える。", ["覗く","目を離す"]],
      C: ["rain","雨の玄関","戸を叩く音が二度。ひと呼吸おいて、もう一度。", ["鍵を回す","足音を聞く","離れる"]],
      D: ["prism","私を引く線","指一本で動かせそうな境界がある。", ["触れる","目を逸らす"]],
      E: ["tide","影の井戸","井戸の底で、先に私が口を開いた。", ["影に問う","上へ"]],
      E_noreturn: ["ice","帰らない梯子","上ろうとした足が、一段下に着く。", ["もっと上へ"]],
      F: ["orbit","書き換えの塔","読んだところから文字が変わる。", ["読み進む"]],
      G: ["bell","調律の間","靴音のほうへ、街の音が寄ってくる。", ["合わせる","踏みとどまる"]],
      G_hold: ["bell","余韻の間","立ち止まっても、もう一拍。", ["足を出す"]],
      H: ["prism","裏返る影","影のほうから私を見てみる。", ["重なる"]],
      I: ["tide","境の海","足首までは海だ。その上は？", ["ほどく","流れる"]],
      J: ["park","深夜の公園","空のブランコが揺れる。「何が見える？」", ["答える","鎖を聞く","柵を出る"]],
      K: ["ember","火のふち","赤い火のふちに、小さな継ぎ目がある。", ["外殻を開く"]],
      L: ["eclipse","空をなぞる","何もないところを、光がよけて通る。", ["なぞる"]],
      M: ["moss","二つの舵","後ろから、もう一組の手が重なる。", ["足を預ける","影と歩く"]],
      N: ["ice","一枚の境","足音がそろって、ひとつの問いになる。", ["頷く","進む"]],
      O: ["orbit","天球図の中心","目をこらすと、足の下に北がある。", ["中心に立つ","後ずさる"]],
      O_hold: ["orbit","逃げる中心","退いた先にまた中心がある。", ["引き受ける"]],
      P: ["bell","針の行方","私が動くのを待って、針が止まった。", ["針に従う","外れる"]],
      Q: ["prism","編み直しの庭","糸の一本が私の袖につながっている。", ["奥へ","抜け出す"]],
      R: ["orbit","地図の一点","遠くの地図に、私の立つ場所が光る。", ["点になる","滲む"]],
      S: ["prism","鏡の裏岸","鏡の中にだけ岸がある。", ["裏を選ぶ","目を閉じる"]],
      S_hold: ["prism","瞼の裏岸","目を閉じたまま、景色だけが裏返る。", ["目を開ける"]],
      T: ["moss","息をする森","木の根を伝って、長い息が戻ってくる。", ["息を重ねる","息を止める"]],
      U: ["prism","別の私の桟橋","向こうの私は、どの道を来たのだろう。", ["束ねる","ほどく"]],
      V: ["orbit","光の配線","私の輪郭が、街の配線につながる。", ["身を預ける","線を引く"]],
      W: ["ice","欠けた星","私の形をした穴へ、星がひとつ降りてくる。", ["埋める","抱える"]],
      X: ["bell","ふたつの時計","片方の時計だけが進んでいる。", ["乗り換える","しがみつく"]],
      X_hold: ["bell","止まった針","握っていた針が指先で震える。", ["手を離す"]],
      Y: ["tide","舵を託す海","船のいない海に、舵だけが残っている。", ["握る","握らない","突き返す"]],
      Z: ["eclipse","外殻の果て","足もとで、書かれた道が終わる。", ["線の下へ","留まる"]],
      Omega: ["eclipse","物語の外側","この先を決める文字は、もう無い。", ["さらに奥へ","目を離す"]],
      below: ["prism","まだない底","降りるたび、違う底がひらく。", ["もう一段","読み返す"]],
      reborn: ["dawn","夜の向こう","冷たい空気に、水の匂いが戻ってくる。", ["次の夜","核の外周へ","浮上"]],
      B_soma: ["moss","重みの岸","胸に沈んだ重さだけは、まだここにある。", ["胸に置く","流される"]],
      D_soma: ["moss","土の掌","手はまだ、あの動きを覚えている。", ["なぞる","預ける"]],
      F_soma: ["bell","風の通り道","波の芯に、動かないところがある。", ["波を見る","引くのを待つ"]],
      J_soma: ["tide","沈むひと粒","水底に、ひと粒だけ光が残る。", ["拾い上げる","濁りを待つ"]],
      N_soma: ["ember","残り火の炉","手を出すと、熱に重さがある。", ["量る","半歩引く"]],
      S_soma: ["dawn","誰もいない灯台","誰も見ていないのに、灯は消えない。", ["根もとへ","影のほうへ"]],
      V_soma: ["moss","背くらべの木","木に刻んだ印が、苔で読めなくなる。", ["手放す","抱える"]],
      Y_soma: ["dawn","地盤の端","ここまで支えてくれたものが、下から響く。", ["地盤を連れる","支えられる"]],
      B_reso: ["rain","石鉢の水","石鉢に一滴。少し遅れて、葉が揺れる。", ["葉をたどる","踵で待つ"]],
      E_reso: ["moss","水が止まるところ","格子に貼りついた葉が、水を止めている。", ["葉を浮かす","流れに立つ"]],
      H_reso: ["rain","雨を分ける木","木立の奥で、誰かが背伸びをしている。", ["枝を引く","待つ"]],
      M_reso: ["tide","青い縁の水辺","青い縁のコップに小さな波が立つ。", ["飲む","息を吹く"]],
      S_reso: ["orbit","八つの月","月のひとつが、コップのふちで欠けている。", ["字を読む","手渡す"]],
      Y_reso: ["tide","同じ岸","指の腹に、縁の丸みが残る。", ["覚えておく","水音を連れる"]],
      B_casc: ["ember","砕ける天球","足もとのひびから、燃える空が見える。", ["覗く","耳を澄ます"]],
      E_casc: ["ice","凍った外殻","氷の下で何かがまだ動いている。", ["触れる","凍ったまま"]],
      H_casc: ["prism","透明な足場","足を置いたところだけ硝子が曇る。", ["芯に降りる","運ばれる"]],
      M_casc: ["bell","糸電話の両岸","紙コップを耳に当てる。糸の向こうで、誰かが息を吸った。", ["底まで響く","耳を離す"]],
      S_casc: ["ember","つなぎ直す火","切れた糸の端がふたつ、火のそばに落ちている。", ["線を連れる","線を置く"]],
      Y_casc: ["orbit","拾い集めた街","ひびの数だけ、街に灯がついた。", ["灯を抱く","灯を残す"]],
      B_other: ["prism","選ばなかった岸","私と同じ歩幅が向こう岸を進む。", ["見つめる","目を逸らす"]],
      E_other: ["prism","別の夜の窓","隣の窓では違う夜が続いている。", ["抱える","選ばない"]],
      H_other: ["rain","二重の雨","雨の膜の向こうで私が傘を閉じる。", ["膜を破る","雨と沈む"]],
      M_other: ["prism","入れ子の街","窓の中に街があり、その奥にも窓がある。", ["奥の窓へ","手を振る"]],
      S_other: ["dawn","いくつもの朝","いくつもの窓に一度に朝が来る。", ["一緒に","別々に"]],
      Y_other: ["orbit","重なる足跡","何人ぶんもの足跡が、ひとつの靴におさまる。", ["ひとつに","譲り合う"]],
      det_mirror: ["prism","鏡の裏道","鏡に映らないほうへ道が続く。", ["もとの道"]],
      det_memory: ["tide","消し跡の岸","消したはずの字が水に浮く。", ["抱えて進む"]],
      det_cothink: ["bell","二人の鐘","ふたりぶんの考えが鐘を揺らす。", ["下りる"]],
      det_otherself: ["park","隣のベンチ","選ばなかった私が隣に座る。", ["先へ"]],
      det_scar: ["ember","ひびの小径","靴の下に、引き返した跡がある。", ["踏み越える"]],
      det_handoff: ["bell","渡しすぎた夜","私の声だけが、少し遠い。", ["もとの道","取り返す"]],
      det_memlock: ["ice","凍る書庫","氷に閉じこめた記憶がきしむ。", ["もとの道","覗く"]],
      det_transparent: ["ice","透き通る回廊","暗がりに、透明なものの影だけがある。", ["もとの道","目をこらす"]],
      det_bedrock: ["moss","重なる地層","いくつもの夜が固い足場になった。", ["もとの道","踏みしめる"]],
      det_eightview: ["orbit","八面の塔","八つの窓から同じ足もとが見える。", ["畳む","覗く"]]
    };

    // Lines of the page that the opening cue has already said (index in depths-shell.json).
    const retold={zero:[0],zero_hold:[0],G_hold:[0],J:[2],B_reso:[1],E_reso:[0]};
    const signs=[
      ["swing","ブランコを揺らす",["J"]],
      ["tree","幹に触れる",["H_reso","det_bedrock"]],
      ["fire","火に手をかざす",["N_soma","det_scar"]],
      ["grain","光の粒を拾う",["J_soma","det_memory"]],
      ["key","鍵に触れる",["C","F"]],
      ["wire","糸をたどる",["A","Q","V","Z"]],
      ["ice","氷に触れる",["E_casc","det_memlock"]],
      ["other","影を訪ねる",["E_other","M_other","E","H","S","det_mirror","det_otherself"]],
      ["moon","月を覗く",["S_reso","B","L","O","det_eightview"]],
      ["bell","鐘を鳴らす",["G","N","det_cothink","det_handoff"]],
      ["helm","舵を回す",["Y"]],
      ["shard","欠片を拾う",["S_casc","I","R","W","det_transparent"]]
    ];
    const signFor=id=>signs.find(([, ,ids])=>ids.includes(id));
    // Short labels come from the fragment itself, never its position or truth.
    const memoryNames={
      J_soma:"水底の粒", N_soma:"残る火", H_reso:"雨の木", S_reso:"八つの月", E_casc:"氷の殻",
      S_casc:"二人の光", E_other:"別の私", M_other:"無数の私", A:"錆びた糸", B:"動く世界",
      C:"戸の合図", E:"肩の影", F:"消える道", G:"街の音", H:"沈黙",
      I:"棚の端", J:"ブランコ", L:"白い光", N:"遅れる音", O:"球の終わり",
      Q:"縫い直し", R:"地図の針", S:"逆さ読み", V:"部品の私", W:"整う私",
      Y:"渡された舵", Z:"織物", det_mirror:"鏡の裏", det_memory:"知らぬ夢", det_cothink:"二人の声",
      det_otherself:"隣のベンチ", det_scar:"足跡", det_handoff:"薄い声", det_memlock:"凍る記録", det_transparent:"透明な言葉",
      det_bedrock:"固い足元", det_eightview:"八つの面",
    };
    const point = (x,y) => ({ x,y });
    const length = (a,b) => Math.hypot(a.x-b.x,a.y-b.y);
    const along = (a,b,t) => point(a.x+(b.x-a.x)*t,a.y+(b.y-a.y)*t);
    function project(p,a,b) {
      const x=b.x-a.x, y=b.y-a.y;
      const t=((p.x-a.x)*x+(p.y-a.y)*y)/(x*x+y*y||1);
      return along(a,b,clamp01(t));
    }
    // The same disks and paths govern the paving, foot placement and the guide.
    // Positive y is towards the person playing. A portal's doorstep faces the lake.
    function plan(id,count,visit=1) {
      const [style,name,cue,labels] = places[id];
      const seed = hashStr("lake/"+id+"/"+visit);
      const form = id==="zero" ? 0 : id==="A" ? 1 : seed%5;
      const side = (seed&32) ? 1 : -1;
      const stones=[], lanes=[];
      function add(x,y,r,kind="rock") {
        const p={x,y,r,kind};
        stones.push(p);
        return p;
      }
      function link(a,b,r=1,wood=false) { lanes.push({a,b,r,wood}); }
      const spawn=add(0,5.35,2.05,"landing");
      const mid=add(form===3 ? side*1.4 : 0,form===2 ? -1.2 : 0,form===0?3.25:form===1?2.9:2.32,"medallion");
      const wings=[-1,1].map(s=>add(s*5.35,form===2?2.3:form===4?s*1.45:.1,form===1?1.85:1.43));
      const wells=[point(mid.x,mid.y+1.05)];
      if (form===2) {
        for (const p of wings) link(spawn,p,1,true);
      } else link(spawn,mid,form===0?1.47:1.13,form===3);
      wings.forEach((p,i)=>{
        const s=i?1:-1;
        link(mid,p,form===3 ? .95:1.05,form!==1);
        if (form===1 || form===4 || form===3&&s===side) link(spawn,p,.85,true);
        const y=form===2?-1.32:form===3?-1.65*s:form===4?-2.2*s:1.4;
        const well=add(s*8.55,y,1.92,"well");
        link(p,well,.89,form!==0);
        wells.push(point(well.x,well.y));
      });
      const dx=[0,0,6.9,5.18,4.32,3.94][count]||3.7;
      const gates=Array.from({length:count},(_,i)=>{
        const x=dx*(i-(count-1)/2);
        const door=add(x,-5.92+Math.abs(x)*.122+(form===3 ? .55*Math.sign(x)*side:0),
          count>3?1.72:2.05,"gate");
        const wing=wings[Number(x>0)];
        const viaWing=Math.abs(x)>((form===2||form===4)?1:4.4);
        link(viaWing?wing:mid,door,count>3 ? .91:1.05,form===2||form===3);
        if (Math.abs(x)>3 && (form===0||form===1||form===3)) link(viaWing?mid:wing,door,.82,true);
        return {...point(door.x,door.y+.52),r:door.r};
      });
      const mark=signFor(id);
      const bank=wings[(seed>>>4)&1];
      const relic=mark && {kind:mark[0],action:mark[1],x:bank.x*.85,y:bank.y+.11};
      return { id,seed,style,name,cue,labels,spawn,mid,gates,wells,stones,lanes,form,relic };
    }
    // Find the closest legal foothold, sliding along the parapet instead of
    // teleporting across the water. The guide cannot use a narrower path.
    const margin=.18;
    function floor(map,p) {
      let best=Infinity, next=p;
      function check(q,r) {
        const d=length(q,p), gap=d-r+margin;
        if (gap<best) {
          best=gap;
          next=gap<=0 ? p : along(q,p,(r-margin)/d);
        }
      }
      for (const s of map.stones) {
        check(s,s.r);
        if (best<=0) return p;
      }
      for (const l of map.lanes) {
        check(project(p,l.a,l.b),l.r);
        if (best<=0) return p;
      }
      return next;
    }
    // 門は段の手前まで。柱や灯籠の裏へは回りこめない。
    function doorstep(map,p) {
      const s=map.stones.find(g=>g.kind==="gate" && Math.abs(p.x-g.x)<g.r && p.y<g.y);
      return s ? point(p.x,s.y) : p;
    }
    // Clip the entire guided segment against the paved disks and bridge
    // strips. Sampling can miss a narrow patch of water at a junction.
    function clear(map,a,b) {
      const dx=b.x-a.x,dy=b.y-a.y,n=dx*dx+dy*dy;
      if(n<1e-12)return true;
      const ranges=[];
      for(const s of map.stones){
        const x=s.x-a.x,y=s.y-a.y;
        const d=(s.r-margin)**2*n-(x*dy-y*dx)**2;
        if(d<0)continue;
        const k=(dx*x+dy*y)/n, half=Math.sqrt(d)/n;
        if(k+half>=0 && k-half<=1)ranges.push([k-half,k+half]);
      }
      // Both rounded ends of a bridge are contained in the adjacent disks.
      for(const lane of map.lanes){
        const u=lane.b.x-lane.a.x,v=lane.b.y-lane.a.y,L=Math.hypot(u,v);
        const x=a.x-lane.a.x,y=a.y-lane.a.y,r=(lane.r-margin)*L;
        let from=0,to=1;
        function clip(z,delta,low,high) {
          if(Math.abs(delta)<1e-10) return z>=low && z<=high;
          const p=(low-z)/delta,q=(high-z)/delta;
          from=Math.max(from,Math.min(p,q));
          to=Math.min(to,Math.max(p,q));
          return from<=to;
        }
        if(clip(x*u+y*v,dx*u+dy*v,0,L*L) && clip(x*v-y*u,dx*v-dy*u,-r,r))
          ranges.push([from,to]);
      }
      ranges.sort((p,q)=>p[0]-q[0]);
      let edge=0;
      for(const [start,stop] of ranges) {
        if(start>edge+1e-9)return false;
        edge=Math.max(edge,stop);
        if(edge>=1-1e-9)return true;
      }
      return false;
    }
    // A click may see across water. Route via island centers, then omit
    // intermediate stops where the whole shortcut is on solid ground.
    function route(map,from,to) {
      const end=floor(map,to);
      if (clear(map,from,end)) return [end];
      const points=[from,...map.stones,end], last=points.length-1;
      const cost=points.map(()=>Infinity), prev=[], used=new Set();
      cost[0]=0;
      for (;;) {
        let best=Infinity,k=-1;
        for (let i=0;i<=last;i++) if (!used.has(i) && cost[i]<best) { best=cost[i];k=i; }
        if (k<0) return [];
        if (k===last) break;
        used.add(k);
        for (let i=1;i<=last;i++) {
          const d=best+length(points[k],points[i]);
          if (!used.has(i) && d<cost[i] && clear(map,points[k],points[i])) {
            cost[i]=d;prev[i]=k;
          }
        }
      }
      const stops=[];
      for(let k=last;k>0;k=prev[k]) stops.unshift(points[k]);
      return stops;
    }
    // E90: 縁に押しつけて歩くとき、押した向きへ延びる橋があれば、その口まで導く。円い島のてっぺんで立ち往生させない。
    function bridgehead(map,p,x,y,facing) {
      let best=-Infinity, mouth=null;
      for (const l of map.lanes) for (const [from,to] of [[l.a,l.b],[l.b,l.a]]) {
        if (!(length(p,from)<=from.r)) continue;
        const L=length(from,to), u=(to.x-from.x)/L, v=(to.y-from.y)/L, along=u*x+v*y;
        if (along<.22) continue;
        const q=point(from.x+u*from.r,from.y+v*from.r), score=along-.12*length(p,q)+.01*u*facing;
        if (score>best) { best=score; mouth=q; }
      }
      return mouth;
    }
    function move(map,p,dx,dy,facing=0) {
      const reach=Math.hypot(dx,dy), steps=Math.ceil(reach/.105), part=reach/steps;
      for (let i=0;i<steps;i++) {
        const next=point(p.x+dx/steps,p.y+dy/steps);
        let foot=floor(map,next);
        const mouth=facing && foot!==next && bridgehead(map,p,dx/reach,dy/reach,facing);
        if (mouth) foot=floor(map,along(p,mouth,Math.min(1,part/(length(p,mouth)||1))));
        p=doorstep(map,foot);
      }
      return p;
    }
    function baseUnit(w,h,count) {
      return Math.min(h*.078,w/([0,11.5,11.5,14.35,17.25,20.6][count]||21),Math.max(w/21,h*.068),106);
    }
    // Keep the far doorway and the traveller in the same shot at a side well.
    // The centre view is unchanged. Only pull back as the span outgrows it.
    function camera(width, base, edge, margin, x) {
      const reach=Math.abs(x), span=reach+edge;
      // Allow for the two stone landings, and for labels that don't scale.
      const unit=Math.min(base,(width-8)/(span+3.7),(width-margin-28)/(span+.45));
      const rail=Math.max(0,width/2-edge*unit-Math.max(margin,1.96*unit+3));
      const follow=.38+.5*clamp01((20-width/base)/10);
      return {unit,x:width/2-Math.sign(x)*Math.min(rail,reach*unit*follow)};
    }
    return { places, retold, memoryNames, signFor, plan, point, length, along, floor, route, move, baseUnit, camera };
  })();
  // A star travels for one night, even if the player changes between text
  // and walking. The five replies follow the chosen path, never screen order.
  const StarKnot = (() => {
    const paths=["deep","soma","reso","casc","other"];
    const replies={
      A:["錆びた糸を引く。月の裏で、小指が曲がる。","糸をほどく。掌に、小さな手の跡。","錆びた糸を、一滴の水がのぼる。「もしもし」","糸が切れた。両端で、同じ脈が打つ。","向こうの私が、糸の端を歯で切った。"],
      J_soma:["あの一粒に、小さな口がある。「今、いい？」","舌の下にあの一粒。「今なら、話せるよ」","「あとで」が水に溶けた。「今、聞くよ」","一粒が割れた。「会い」のあとに「たい」。","あの一粒を、向こうの私が耳に当てた。"],
      N_soma:["火を透かすと、指紋の中に小さな階段。","あの火に、冷えた足を二人ぶん寄せる。","火のくぼみに雨がたまる。まだ、ぬるい。","火の器が割れた。夜の端から朝がこぼれる。","向こうの私が火を吹く。こちらの指が熱い。"],
      H_reso:["枝の上に雲はない。葉の裏から雨が降る。","幹に耳をつける。雨の音が骨を下りていく。","木の下を出たのに、肩ひとつだけ雨の中。","枝が折れた。折れた長さだけ、雨がやむ。","私が濡れた枝の下で、もう一人は傘を畳む。"],
      S_reso:["月を八枚重ねる。どれにも同じ歯の跡。","八つの月を踏む。最後の一枚だけ、やわらかい。","コップを傾ける。八つの月が、ひと口に。","最後の継ぎ目を割る。月の中にも、夜。","八つの月を分け合った。手元に九つ目。"],
      E_casc:["氷を拭う。中の灯りが、指先を追ってくる。","氷の殻に頬をつける。かすかに、歯車の音。","氷を伝う雫と、中を走る光がすれ違う。","氷が割れた。砕けた一片ずつが、まだ動く。","氷の向こうで、私が息を吹きかけている。"],
      S_casc:["二人のあいだの光に、小さな結び目がある。","光の欠片を握る。握り返してくる。","二つの欠片が、水の中でだけぴたりと合う。","欠片をさらに割る。光の橋が一本増えた。","欠片の中で、向こうの私と背中が触れた。"],
      E_other:["歩幅を測る。あの私は、私より半歩だけ幼い。","向こうの私が走る。私の息が切れていく。","踏まなかった水たまりに、私の靴の跡。","道を隔てた壁が崩れる。「やっと会えた」","選ばなかった私は、こちらの道を指さした。"],
      M_other:["無数の指が示す一点に、私の指が足りない。","千の掌が重なる。いちばん下の手が汗ばむ。","水面に手を置く。千の私が岸へ着く。","殻が割れた。千の私はひとつの声で笑う。","私が手を引く。ひとりだけ、まだ触れている。"],
      B:["月の裏で、ゆるんだ螺子を誰かが締める。","月が傾く。肩を入れると、また回りだす。","水車が月を回していた。小さな水車だ。","月の歯が一本欠けた。一拍休んで、動く。","私が眠るあいだ、あの私が月を回していた。"],
      C:["鍵の刻みが、見直すたびに深くなる。","鍵を握る。手を開くと、家の匂いがする。","雫が二度、間をおいて一度。戸を叩く、あの合図だ。","鍵が折れた。折れた先で、戸がひらく。","鍵穴を覗く。向こうの私も、目を細める。"],
      E:["肩の高さの影に、一本だけ白い睫毛。","肩をすくめる。影の顎が、こつんと当たる。","雨の中、肩に並んだ影が傘を少し寄せる。","壁のひびから、肩の影だけが外へ抜けた。","私の肩にいた影の肩に、私が立っている。"],
      F:["消えた道を鍵でなぞる。裏に、帰りの道。","戻れない一歩のぶん、鍵が重くなった。","流した鍵が、消えた道の角で曲がった。","最後の鍵が砕ける。水底に石畳が続く。","戻れなかった場所で、あの私が靴を脱ぐ。"],
      G:["街の音をひとつずつ解く。最後に、自転車の鈴。","胸に耳を当ててもらう。「踏切が鳴ってる」","川を渡るのは、遠い商店街の閉店の鐘。","街の鐘が割れた。消えていた雀の声がする。","「おかえり」の声だけ、向こうの私に届いた。"],
      H:["沈黙を開くと、言いかけた一音が残っていた。","黙って並ぶ。二人の喉が、一度だけ動く。","声のない口から、小さな泡が岸まで来た。","静けさが割れた。名前の最初の一音で。","私が黙る。向こうの私の口が、続きを言う。"],
      I:["ぼやけた棚の端に、私の背丈を刻んだ傷。","棚の角だけは、今も額の高さにある。","雫の中でだけ、棚の本の題が読めた。","棚が落ちる。積もった埃の上に、栞が一枚。","ぼやけた棚の端を、向こうの私が支えていた。"],
      J:["鎖の輪を数える。ひとつだけ、指輪だった。","膝を曲げると、遠くのブランコが地を蹴った。","水面をかすめて、空のブランコが虹を引く。","鎖が片方切れた。座板が、舟になる。","押していたのは私だ。乗っていたのも。"],
      L:["白い光に目を凝らす。細い糸で縫った跡。","目を閉じると、白い月が瞼の重さになる。","白く灼けた視界に、雫の数だけ夜が戻る。","白い光が割れる。隙間に、見慣れた天井。","あの私が、眩しがる私に手で影をつくる。"],
      N:["半拍遅い鐘の中に、もうひとつの振り子。","遅れてきた鐘が、胸の拍とぴたりと合う。","波紋が先に届く。半拍おいて、水が鳴る。","鐘が割れたあと、遅れていた一打が届く。","私が鐘を打つ半拍前に、あの私が振り向く。"],
      O:["球をひらく。折り目の裏に、海の名前。","転がらなくなった世界に、両足がついた。","丸さを失った世界。水滴の中でだけ球になる。","世界の角が欠けた。そこから夜が明ける。","丸くない月を、向こうの私が膝に載せた。"],
      Q:["繕った跡を裏返す。糸の色だけ、私が選んだ。","塞がった穴に、まだ指を通そうとしている。","繕った隙間から、細い水が歌っている。","縫い目を切る。残しておきたかった穴が戻る。","直された跡を、あの私が一針ずつほどく。"],
      R:["地図から針を抜く。穴の向こうで灯りがつく。","地図の針を動かす。足の裏がちくりとする。","地図の穴に、描かれていない泉が湧いた。","地図を破る。針だけが、まだ空中にある。","同じ穴に、裏からも針が刺さっていた。"],
      S:["私を読む目が、行の端で一度だけ迷った。","私を読む指が、肋骨を一段とばす。","水面が私を読み終えた。波が一枚めくれる。","一行を消す。私を読んでいた声がつかえる。","向こうで私を読む声に、私の訛りがある。"],
      V:["内側から辿った糸が、私の袖口に出た。","世界が息を吸う。私の肋骨がひらく。","胸を通った水が、橋の下から流れ出す。","壁が崩れた。瓦礫の中に、私の乳歯がある。","壁の中で働く私に、あの私が弁当を届けた。"],
      W:["揃った足跡に、つま先の向きが違うのが一つ。","背筋が伸びる。曲げた小指だけはそのまま。","整えた髪を、一滴の水が額へ引き戻す。","きれいに並んだ列を、私のくしゃみが崩した。","襟を直す私の横で、あの私が袖をまくる。"],
      Y:["舵の軸に、何度も消した方角が刻んである。","舵を放す。指はまだ、曲がったままだ。","舵を切らずにいる。川が私のほうへ曲がる。","舵が折れた。折れた半分で水を掻く。","二人で舵を握る。舟はゆっくり円を描く。"],
      Z:["織り目をひらく。裏側にも同じ夜が続く。","織物に腕を通す。私の寸法でできていた。","織物を水に浸す。私の糸だけが泳ぎ出す。","布が裂けた。ひと筋だけ、両岸をつないでいる。","向こうの私が横糸を通す。私は縦に残る。"],
      det_mirror:["鏡を裏返す。銀を削った小さな覗き穴。","鏡の裏に手をつく。表の掌があたたかい。","鏡を水に沈める。左手だけが右手に戻る。","割れた鏡のひと欠片だけ、まだ夜が逆さだ。","鏡の裏で、もう一人が髪を結い直していた。"],
      det_memory:["知らない夢の端に、私の縫い取りがある。","知らない夢から、膝の擦り傷だけ持ち帰る。","知らない夢の舟を、川はちゃんと家まで運ぶ。","夢が破れる。小さな寝息がこぼれた。","「その夢、返して」と、私の声で呼ばれた。"],
      det_cothink:["二人の声をほどくと、短い息継ぎが三つ。","ひとつの言葉を、二人で片側ずつ持ち上げる。","二人ぶんの声が水を渡る。返るこだまは一つ。","声が割れた。同じ問いに、違う返事が出た。","私が考え終わる前に、隣の私が首を振った。"],
      det_otherself:["ベンチの隙間に糸を通す。隣から、同じ糸を引かれた。","ベンチの隣が沈む。肩の高さが、私と同じだ。","ベンチの足もとに水がたまる。映った影は、二人ぶん。","ベンチの板が割れた。隣で、蜜柑を剥く匂い。","あの私が席を詰める。もう一人ぶん、空く。"],
      det_scar:["引き返した足跡の先に、小さな踵が重なる。","古い足跡を踏む。今の靴では、少し狭い。","引き返した足跡に、水がたまる。月が一列。","足跡の底が抜けた。下にも、来た道がある。","私が戻ったところから、あの私が歩き出す。"],
      det_handoff:["薄い声を明かりに透かす。裏に、言わなかった名前。","「どちらでも」を飲みこむ。喉に、声の厚みが戻る。","水に「どちらでも」と言う。波が、横に首を振った。","薄い声が破れた。その破れ目から、「いや」。","向こうの私がひとつ選ぶ。私の声が、少し厚くなる。"],
      det_memlock:["氷の記録に息を吹く。日付がひとつ進んだ。","凍った頁に、手の形の窓が開いた。","氷から溶け出した日付が、川をさかのぼる。","氷を砕く。閉じた本の中で紙が鳴る。","凍った頁に、あの私の指だけが挟まっている。"],
      det_transparent:["透明な言葉を月にかざす。句点が星になる。","透き通った言葉が、舌の上で小さく溶ける。","水を通すと、消えた言葉に色が差した。","透明な言葉が割れた。中から長い手紙。","あの私の息で、透明な言葉が曇って読めた。"],
      det_bedrock:["固い岩の年輪を数える。一晩ごとに一つ。","岩に腰をおろす。昔の私のくぼみがある。","岩の継ぎ目から、最初の夜の雨が湧いた。","岩がひらく。中には、まだ青い芽。","重ねた岩のもう片方を、あの私が支えていた。"],
      det_eightview:["八つの窓の隅に、同じ蜘蛛の糸が光る。","八つの窓に掌を当てる。一枚だけ、ぬくい。","八つの窓を、同じ雨粒が順に下りていく。","窓が八枚とも割れた。風は一方向から来る。","八つの窓に七人の私。空いた窓から手が出た。"],
    };
    function cross(id,node,arrival) {
      const stars=state.stars, knot=stars?.carried;
      if(!knot)return node;
      if(id==="A") {
        const cue={who:"body",knot,t:"灯に結んだ「{star}」が揺れる。どの門へ連れていこう。",
          values:{star:tr(Hollow.memoryNames[knot])}};
        return {...node,lines:[...node.lines,cue]};
      }
      // The structural route can open onto a detour before B, and the body
      // route is a surface choice. Both have committed at this point.
      if(arrival?.from!=="A")return node;
      stars.carried=null;
      const t=replies[knot]?.[paths.indexOf(state.activeTrunk)];
      return t ? {...node,lines:[{who:"body",t,landing:t,knot},...node.lines]} : node;
    }

    // A small engraving of the same object stands in the journal and moon.
    const marks={
      wire:"M7 4H21V7H7ZM7 21H21V24H7ZM9 7V21M19 7V21M9 11L19 9M9 15L19 13M9 19L19 17M19 17Q27 17 25 25",
      swing:"M2 24L6 4H22L26 24M9 5L10 18M19 5L20 18M8 18H22L21 20H9ZM3 4H25",
      tree:"M14 24V10M14 18L6 11M14 15L21 8M8 24Q14 22 20 24M7 15C0 14 2 6 8 7C8 0 20 1 20 6C28 6 26 16 20 15M3 18V21M23 17V20",
      fire:"M14 3C18 9 11 10 18 14Q21 11 20 8C29 19 17 26 14 25C2 24 3 13 9 10Q8 14 11 15Q10 10 14 3ZM14 16Q8 23 14 25Q20 22 14 16Z",
      grain:"M4 15Q14 30 24 15ZM10 24H18M14 3L15.3 7.7 20 9 15.3 10.3 14 15 12.7 10.3 8 9 12.7 7.7ZM5 6V7M22 12V13",
      key:"M10 3A7 7 0 1 0 10.1 3ZM15 15L24 24M22 22L19 25M19 19L17 21M8 8L9 9",
      ice:"M14 2L18 11 14 25 10 11ZM14 25L5 19 2 9 8 12M14 25L23 19 26 9 20 12M14 3V24",
      other:"M4 24V12A10 10 0 0 1 24 12V24ZM14 8A3 3 0 1 0 14.1 8ZM8 23Q14 5 20 23",
      moon:"M17 3A11 11 0 1 0 25 17A9 9 0 0 1 17 3ZM20 6V12M17 9H23",
      bell:"M3 20C11 14 3 6 14 6S17 14 25 20ZM8 16H20M14 3V6M12 22Q14 26 16 22",
      helm:"M14 5A9 9 0 1 0 14.1 5ZM14 2V26M2 14H26M5 5L23 23M5 23L23 5M14 11A3 3 0 1 0 14.1 11Z",
      shard:"M6 7L19 3 24 14 11 25 4 14ZM19 3L14 15 11 25M4 14L14 15 24 14M6 7L14 15"
    };
    // The five sluices, in story order: thread, palm, drop, shard, second self.
    const gates=[marks.wire,
      "M8 14V7Q8 5 9.6 5T11 7V4.6Q11 3 12.6 3T14 4.6V4.4Q14 2.8 15.6 2.8T17 4.6V6.4Q17 4.8 18.5 4.8T20 6.6V15Q20 25 13 25Q8.6 25 6 19L4 14.6Q4.6 12.6 6.4 13.4L8 15.4M11 7V12M14 5V12M17 6V12",
      "M14 3Q6 13 6 18A8 8 0 0 0 22 18Q22 13 14 3ZM10 18A4 4 0 0 0 14 22",
      marks.shard,marks.other];
    const mark=id=>marks[Hollow.signFor(id)?.[0]];
    function icon(id) {
      const svg=document.createElementNS("http://www.w3.org/2000/svg","svg");
      svg.setAttribute("viewBox","0 0 28 28");
      svg.setAttribute("aria-hidden","true");
      const path=document.createElementNS(svg.namespaceURI,"path");
      path.setAttribute("d",mark(id)||"M14 3Q15 13 25 14Q15 15 14 25Q13 15 3 14Q13 13 14 3Z");
      svg.appendChild(path);
      return svg;
    }
    function offer(surface) {
      const token=revealToken;
      const dock=document.createElement("div");
      dock.className="hz-night";
      const button=document.createElement("button");
      button.type="button";button.className="hz-knot-open";button.disabled=true;
      const book=document.createElement("dialog");
      book.id="knot-book";book.className="hz-knot";
      book.setAttribute("aria-labelledby","knot-title");
      button.setAttribute("aria-haspopup","dialog");
      button.setAttribute("aria-controls",book.id);
      surface.replaceWith(dock);
      dock.append(surface,button,book);
      const update=()=>{
        const id=state.stars.tied;
        const text=document.createElement("span");
        text.textContent=tr("次の夜へ");
        const title=document.createElement("span");
        title.textContent=id?tr(Hollow.memoryNames[id]):tr("記憶をひとつ選ぶ");
        text.appendChild(title);
        button.replaceChildren(icon(id),text);
      };
      update();
      button.onclick=()=>{
        if(token!==revealToken || button.disabled || book.open || !button.isConnected)return;
        journal(book,update);
        book.showModal();
      };
      book.onclose=()=>{
        if(token===revealToken && !book.open)button.focus({preventScroll:true});
      };
      return button;
    }
    function journal(box,changed) {
      const stars=state.stars, token=revealToken;
      const ending=box.tagName==="DIALOG";
      box.ontoggle=null;
      box.replaceChildren();
      if(!ending)box.open=false;
      box.hidden=!stars.seen.size;
      if(box.hidden)return;
      const make=(type,text="")=>{
        const el=document.createElement(type);el.textContent=text;return el;
      };
      const head=make(ending?"header":"summary"), name=make("span"), intro=make("p"), list=make("ol");
      const caption=ending ? tr("次の夜へ連れていく記憶") : tr("見つけた記憶　{n}件",{n:stars.seen.size});
      const heading=make("span",caption);
      heading.appendChild(name);
      const badge=make("span");
      badge.className="knot-mark";
      head.append(badge,heading);
      if(ending) {
        heading.id="knot-title";
        const close=make("button",tr("閉じる"));
        close.type="button";
        close.onclick=()=>box.close();
        head.appendChild(close);
      }
      intro.textContent=tr("記憶をひとつ、次の夜へ連れていく。次の夜、五つの水門のどれをくぐるかで、この記憶への返事が変わる。ページを閉じると、この選択は残らない。");
      box.appendChild(head);
      const pages=ending ? box.appendChild(make("div")) : box;
      if(ending)pages.className="knot-list";
      pages.append(intro,list);
      const status=make("span");
      status.setAttribute("role","status");
      status.className="hz-sr-only";
      box.appendChild(status);
      const options=new Map();
      let left=false;   // もう一度押して外したら、外したと言う
      function refresh() {
        name.textContent=stars.tied ? tr(Hollow.memoryNames[stars.tied]) : tr(left ? "置いていくことにした" : "記憶をひとつ選ぶ");
        badge.replaceChildren(icon(stars.tied));
        for(const [id,button] of options) {
          const active=id===stars.tied;
          button.toggleAttribute("data-tied",active);
          button.lastChild.textContent=tr(active?"選択中":"連れていく");
          button.setAttribute("aria-pressed",String(active));
          button.setAttribute("aria-label",tr("連れていく")+"　"+tr(Hollow.memoryNames[id]));
        }
      }
      // Keep the tied star within reach on reopening, without moving a
      // button under the player's finger while they are choosing.
      const order=Array.from(stars.seen).reverse();
      if(ending && stars.tied){
        order.splice(order.indexOf(stars.tied),1);
        order.unshift(stars.tied);
      }
      for(const id of order) {
        const item=make("li"), body=make("span",tr(ECHO_BANK[id]));
        const button=make("button");
        button.type="button";
        button.append(icon(id),make("span"));
        button.onclick=()=>{
          if(revealToken!==token || state.stars!==stars || !box.open || !box.contains(button))return;
          stars.tied=stars.tied===id ? null : id;
          left=true;
          refresh();
          status.textContent=stars.tied ? tr("「{star}」を連れていく",{star:tr(Hollow.memoryNames[id])}) : tr("置いていくことにした");
          changed?.();
        };
        body.prepend(make("b",tr(Hollow.places[id][1])));
        item.append(body,button);list.appendChild(item);
        options.set(id,button);
      }
      refresh();
      if(ending)return;
      // Expanding the last line can put every action below the fold.
      // Move only its own scroll area, just enough to reach the first star.
      box.ontoggle=()=>{
        if(!box.open || !box.isConnected || token!==revealToken)return;
        const host=box.parentElement;
        const top=host.querySelector("header").getBoundingClientRect();
        const room=head.getBoundingClientRect().top-top.bottom-6;
        const cut=list.firstElementChild.getBoundingClientRect().bottom-host.getBoundingClientRect().bottom+12;
        if(room>0 && cut>0)host.scrollTop+=Math.min(room,cut);
      };
    }
    return {cross,mark,gates,journal,offer};
  })();

  // The lake and the garden share one animal. Keep the same silhouette, fin
  // strokes and constellation marks when the traveller sees it in the pond.
  function lakeBrush(context) {
    let c=context;
    const {sin,cos}=Math,tau=Math.PI*2;
    const by=(x,y,w,h,tint)=>{c.fillStyle=tint;c.fillRect(x,y,w,h);};
    function finish(fill,stroke,width=1) {
      if (fill) {c.fillStyle=fill;c.fill();}
      if (stroke) {c.strokeStyle=stroke;c.lineWidth=width;c.stroke();}
    }
    function oval(x,y,a,b,fill,stroke,width=1,angle=0) {
      c.beginPath();c.ellipse(x,y,Math.max(.001,a),Math.max(.001,b),angle,0,tau);
      finish(fill,stroke,width);
    }
    function shape(points,fill,stroke,width=1) {
      c.beginPath();
      for(let i=0;i<points.length;i+=2) c.lineTo(points[i],points[i+1]);
      if(fill)c.closePath();
      finish(fill,stroke,width);
    }
    function stroke(x,y,X,Y,color,width=1) {shape([x,y,X,Y],null,color,width);}
    function fade(y,Y,...colors) {
      const a=c.createLinearGradient(0,y,0,Y);
      colors.forEach((v,i)=>a.addColorStop(i/(colors.length-1),v));
      return a;
    }
    function halo(x,y,r,tint,power=1) {
      const g=c.createRadialGradient(x,y,0,x,y,r);
      g.addColorStop(0,tint);g.addColorStop(.33,tint+"78");g.addColorStop(1,tint+"00");
      const a=c.globalAlpha;
      c.globalAlpha=a*power;
      by(x-r,y-r,r*2,r*2,g);
      c.globalAlpha=a;
    }
    function glint(x,y,r,color) {
      shape([x-r,y,x-r*.17,y-r*.21,x,y-r*1.52,x+r*.16,y-r*.21,
        x+r,y,x+r*.16,y+r*.21,x,y+r*1.52,x-r*.17,y+r*.21],color);
    }
    function arch(x,y,r,height,fill,edge,width=1) {
      c.beginPath();
      c.moveTo(x-r,y);c.lineTo(x-r,y-height+r*1.34);
      c.bezierCurveTo(x-r,y-height+r*.56,x-r*.26,y-height+r*.32,x,y-height);
      c.bezierCurveTo(x+r*.26,y-height+r*.32,x+r,y-height+r*.56,x+r,y-height+r*1.34);
      c.lineTo(x+r,y);
      finish(fill,edge,width);
    }
    function starWhale(t,dark,water,mist,moon,gold) {
      const flick=.27*sin(t*1.6),flap=.16*cos(t*1.64);
      c.beginPath();c.moveTo(-1.35,-.14);
      c.bezierCurveTo(-1.91,flick-.56,-2.15,flick-.45,-2.29,flick-.88);
      c.quadraticCurveTo(-1.7,flick-.9,-1.49,flick-.49);
      c.quadraticCurveTo(-1.33,flick-1,-.98,flick-1.02);
      c.quadraticCurveTo(-.94,flick-.57,-1.35,-.14);
      finish(water,moon,.014);
      c.beginPath();c.moveTo(-1.52,flick-.42);
      c.bezierCurveTo(-.8,.56,-.26,-.62,.91,-.44);
      c.bezierCurveTo(1.62,-.38,1.761,-.02,1.57,.25);
      c.bezierCurveTo(1.15,.79,.19,.62,-.39,.387);
      c.quadraticCurveTo(-1.4,.21,-1.52,flick-.42);
      finish(fade(-.44,.56,dark,water,mist,moon),moon,.018);
      for(let i=0;i<4;i++){
        c.beginPath();c.moveTo(1.55,.155+i*.036);
        c.quadraticCurveTo(1.16,.48+i*.06,.37,.426+i*.038);finish(null,moon+"a0",.011);
      }
      c.beginPath();c.moveTo(.36,.21);
      c.quadraticCurveTo(.086,.731+flap,-.63,.73+flap);
      c.quadraticCurveTo(-.18,.54+flap,-.16,.17);finish(water,moon,.014);
      oval(1.055,.053,.071,.064,dark,gold,.01);glint(1.064,.047,.041,gold);
      for(let i=0;i<17;i++){
        const x=-.71+.125*i,y=.048+.171*cos(i*.308+.12);
        oval(x,y,.013+(i%3)*.007,.014+(i%3)*.006,moon);
        if(i%4===0)glint(x,y-.089,.032,gold);
      }
      for(let i=0;i<8;i++)oval(-1.54-.17*i,flick*.34+.29*sin(.8*i+t*.77),.034,.034,null,moon+"ab",.008);
    }
    return { use:surface=>c=surface,by,finish,oval,shape,stroke,fade,halo,glint,arch,starWhale };
  }

  // A quiet, north-up chart of this particular room. It uses the same ground
  // as the main view, including the two shores that may be off a phone screen.
  function chartHollow(canvas,room,doors,hunt,player) {
    const c=canvas.getContext("2d");
    if(!c)return null;
    const w=canvas.width,h=canvas.height,unit=w/23,rise=h/16.8;
    const {oval,shape,stroke,glint,halo}=lakeBrush(c);
    const ink="#082032",sea="#7dc3c2",gold="#ffd987";
    const xy=p=>[w/2+p.x*unit,h/2+p.y*rise];
    const marks=[];
    c.clearRect(0,0,w,h);
    c.save();
    c.lineCap="round";
    for(let r=2;r<14;r+=2)oval(w*.5,h*.5,r*unit,r*rise,null,sea+"21",1.7);
    for(let i=0;i<24;i++) {
      const a=i*Math.PI/12;
      stroke(w/2,h/2,w/2+14*unit*Math.cos(a),h/2+14*rise*Math.sin(a),sea+"18",1.6);
    }
    for(const edge of [true,false]){
      const color=edge?sea+"c4":"#134354",rim=edge?2.4:0;
      for(const {a,b,r} of room.lanes) stroke(...xy(a),...xy(b),color,(r-.18)*rise*2+rim*2);
      for(const p of room.stones) oval(...xy(p),p.r*unit+rim,p.r*rise+rim,color);
    }
    c.setLineDash([4,9]);
    for(const l of room.lanes)stroke(...xy(l.a),...xy(l.b),"#8cebe5b3",3);
    c.setLineDash([]);
    c.textAlign="center";c.textBaseline="middle";
    c.font="600 36px Georgia, serif";
    function pin(p,hit,color) {
      marks.push({p,hit});
      const [x,y]=xy(p);
      halo(x,y,unit*1.54,color,.28);
      oval(x,y,31,31,ink,color,3.2);
      return [x,y];
    }
    doors.forEach((d,i)=>{
      const [x,y]=pin(room.gates[i],{kind:"gate",i},d.color);
      if(d.locked)shape([x-12,y,x,y-14,x+12,y,x,y+14,x-12,y],null,d.color,3.7);
      else {c.fillStyle=d.color;c.fillText(String(i+1),x,y+2);}
    });
    room.wells.forEach((p,i)=>{
      const tree=hunt.tones[i].tree,color=Inlet.colors[tree];
      const [x,y]=pin(p,{kind:"well",i},color);
      c.save();c.translate(x-21,y-21);c.scale(1.75,1.75);
      c.strokeStyle=color;c.lineWidth=1.92;c.stroke(Inlet.symbol(tree));
      c.restore();
      if (i===hunt.guide) {
        const offset=63;
        paintKoi(c,tree,x,y+offset,-1.22,21,0);
        marks.push({p:Hollow.point(p.x,p.y+offset/rise),hit:{kind:"well",i},fish:true});
      }
      if(hunt.found.includes(i)) {
        oval(x+24,y+19,13,13,color,ink,2);
        shape([x+17,y+19,x+22,y+24,x+31,y+13],null,ink,3.8);
      }
    });
    if(room.relic) {
      const color=hunt.seen.has(room.id)?sea:gold;
      const [x,y]=pin(room.relic,{kind:"relic"},color);
      glint(x,y,15,color);
    }
    const [x,y]=xy(player);
    const close=marks.some(m=>!m.fish && Hollow.length(m.p,player)<1.18);
    const v=close?y+36:y;
    halo(x,v,unit*.92,"#ff6e40",.65);
    oval(x,v,14,14,"#fc6538","#fff3cc",3.5);
    c.restore();
    return (sx,sy)=>{
      const p=Hollow.point((sx-.5)*23,(sy-.5)*16.8);
      let best=1.7,picked=null;
      for(const m of marks){
        const d=Hollow.length(p,m.p);
        if(d<best && (!m.fish || d<1.2)){best=d;picked=m.hit;}
      }
      if(picked)return picked;
      const end=Hollow.floor(room,p);
      return Hollow.length(end,p)<.52 ? {kind:"floor",end} : null;
    };
  }
  // E80　湖の奥、歩ける石、旅人を別々に描く。奥の街と足元は部屋または寸法が
  // 変わるときだけ作り直す。旅人と灯の座標はすべて Hollow と共用。
  function paintHollow(canvas, ctx, map, doors, still) {
    const palettes = {
      // deep stone, water, mist, sky light, fire, lichen
      tide:    ["#071826","#12455a","#327d8a","#91f3ed","#ffc37a","#398e86"],
      orbit:   ["#121529","#2e3760","#666ab0","#c9cfff","#ffb970","#7272ab"],
      moss:    ["#081f21","#174341","#478266","#bbefae","#ffc36c","#71b170"],
      rain:    ["#101a2c","#1e3657","#437496","#b1dffc","#ffb16c","#498986"],
      prism:   ["#15142e","#40326a","#90639d","#f5bdda","#82ecec","#9781c8"],
      ice:     ["#0c2334","#205076","#4d99ba","#d9f9ff","#aed9ff","#78b6ce"],
      bell:    ["#132233","#36465b","#ac7362","#ffe0a4","#ffd16d","#bc9469"],
      park:    ["#0c172c","#252d57","#6964a4","#debce4","#ffd996","#427e80"],
      ember:   ["#230f1e","#532331","#ad4942","#ffb875","#ffdc8c","#b05845"],
      eclipse: ["#100f21","#2d2040","#873e62","#f79896","#ffdb94","#875a90"],
      dawn:    ["#141d31","#3d4262","#d27b72","#ffe7b5","#ffcd83","#79ada0"],
      core:    ["#050a1a","#132a4c","#3f6c9d","#d9eeff","#ffdf9f","#5f8fb4"]
    };
    // E90　まだない底は、降りるごとに暗い。深さは描き始めに一度だけ読む。
    const deep=map.id==="below" ? Math.max(1,Math.min(7,state.belowLoop)):0;
    const [dark,water,mist,moon,gold,moss]=palettes[map.style].map((s,i)=>!deep || i>2 ? s :
      "#"+[1,3,5].map(k=>Math.round(parseInt(s.slice(k,k+2),16)*(1.06-.09*deep)).toString(16).padStart(2,"0")).join(""));
    let dial=null;
    const pi=Math.PI, tau=2*pi, {cos,sin}=Math;
    const layer=()=>document.createElement("canvas");
    const far=layer(), stone=layer();
    let glim=null;
    let w,h,unit,rise,ratio,padX,ox,oy,camX,camY,overlays,centreY,playWidth;
    const outer=Math.abs(map.gates[0]?.x || 0), last=map.finale, framed=last||map.page;
    const plain=/^(E|K|Y|Z|zero_hold|below)$/.test(map.id);
    let orb,aside=false;
    let baseUnit,baseRise,gateMargin;
    let c, random;
    const rnd=n=>random()*n;
    const {use,by,finish,oval,shape,stroke,fade,halo,glint,arch,starWhale}=lakeBrush(ctx);
    // Only the skyline behind the tide and the astronomical city has a
    // second row of inhabited arches. Leave the rest of the horizon quiet.
    function waterfront(W,L,X) {
      const dice=mulberry32(map.seed^0x7c12);
      const step=Math.max(9,L*.059);
      by(0,L*.87,W,L*.13,fade(L*.87,L,dark+"00",dark+"d9"));
      for(const side of [-1,1]){
        c.save();c.translate(X,L);c.scale(side,1);
        let x=L*.135;
        while(x<X) {
          const block=2+Math.floor(dice()*5);
          const top=-step*(.76+dice()*.98),wide=block*step;
          by(x,top,wide+1,-top,dark);
          by(x-1,top-1,wide+2,1,moon+"87");
          by(x,top+step*.143,wide+1,step*.052,mist+"ad");
          for(let k=0;k<block;k++) {
            const u=x+step*(k+.5),height=step*(.54+dice()*.16),lit=dice()>.44;
            arch(u,0,step*.22,height,lit?fade(-height,0,gold+"53",gold+"ea"):water+"91",mist+"4c",.6);
            if(lit){
              by(u-.45,-height*.88,.9,height,dark+"ae");
              halo(u,-height*.37,step*1.18,gold,.24);
            }
          }
          by(x,top,1.4,-top,moon+"57");
          if(dice()>.47) {
            const mast=top-step*(1.3+dice()*1.8);
            stroke(x,top,x,mast,dark,1.45);
            stroke(x,top,x,mast,moon+"74",.56);
            shape([x,mast,x+step*1.2,mast+step*.11,x+step*.56,mast+step*.2,x+step*.89,mast+step*.38,x,mast+step*.29],gold+"9a");
          }
          x+=wide+step*(.5+dice()*1.4);
        }
        c.restore();
      }
    }
    function canopy(W,L,x) {
      // Spires are silhouettes in three layers. Their foundations stop at the waterline.
      for(let row=0;row<3;row++) {
        const tint=[mist,water,dark][row];
        for(let X=-L*.24;X<W+L*.2;) {
          const a=(.015+rnd(.077))*(1+.38*row)*L;
          const distance=Math.min(1,Math.abs(X-x)/(L*1.5));
          const height=(.035+rnd(.16)+distance*(.16+rnd(.65)))*(1-row*.16)*L;
          const y=L-height;
          c.globalAlpha=.46+row*.16;
          by(X,y,a,height,tint);
          by(X,y,a*.27,height,"#0c142342");
          by(X+(X>x?0:a-1),y,Math.max(.75,a*.039),height,moon+"60");
          if (rnd(1)>.36) {
            const top=y-a*(.52+rnd(1.25));
            shape([X-a*.1,y,X+a*.5,top,X+a*1.1,y],tint);
            shape([X+a*.5,top,X+(X>x?-.1:1.1)*a,y,X+.57*a,y],moon+"25");
            stroke(X+.5*a,top,X+.5*a,top-a*.88,tint,.75);
            if (rnd(1)>.6) oval(X+.5*a,top-a*.8,1,1,gold);
          } else {
            oval(X+a*.5,y,a*.5,a*.6,tint);
            c.beginPath();c.arc(X+.5*a,y,.51*a,pi*1.09,pi*1.89);
            finish(null,moon+"55",Math.max(.8,a*.046));
            by(X-a*.08,y,a*1.16,a*.12,tint);
          }
          if (row) for(let j=0;j<Math.round(height*.14);j++) {
            const lx=X+(.14+Math.floor(rnd(3))*.26)*a,ly=y+rnd(height);
            by(lx,ly,Math.max(1,a*.066),1+rnd(4),rnd(1)>.26 ? gold:moon);
          }
          X+=a*(.93+rnd(.62));
        }
      }
      c.globalAlpha=1;
      if(map.style==="tide" || map.style==="orbit")waterfront(W,L,x);
      // Stone viaduct, hanging lamps, ribbons of water.
      const span=L*.58;
      for(let s=-1;s<=1;s+=2) {
        for(let i=0;i<6;i++) {
          const X=x+s*(L*.57+i*span),y=L*(.81-.024*i);
          c.save();c.translate(X,y);c.scale(s,1);
          by(0,-4,span+1,5,dark);
          c.beginPath();c.moveTo(0,L-y);c.lineTo(0,0);c.lineTo(span,0);
          c.lineTo(span,L-y);c.lineTo(span*.93,L-y);
          c.bezierCurveTo(span*.93,span*.02,span*.07,span*.02,span*.07,L-y);
          finish(dark);
          for(let k=0;k<6;k++){
            const px=span*k/6;
            by(px,-span*.055,1.2,span*.055,dark);
            if(k%3===0) by(px,-span*.08,1.5,span*.03,gold);
          }
          stroke(0,-span*.05,span,-span*.05,dark,1);
          if(i===1||i===3) {
            by(-span*.04,0,span*.125,L-y,fade(0,L-y,moon+"14",moon+"ac"));
            for(let j=0;j<7;j++) by((rnd(.125)-.04)*span,rnd(14),.8,L-y-12,moon+"59");
            halo(0,L-y,L*.14,moon,.44);
          }
          c.restore();
        }
      }
    }
    // Engrave the chosen object into the far shore's lunar clock. This is
    // part of the existing sky buffer, so its reflection travels with it.
    function moonKnot(x,y,r) {
      const drawing=StarKnot.mark(map.knot);
      if(!drawing || typeof Path2D!=="function")return;
      c.save();c.translate(x,y);
      const blush="#ffad8a",light="#ffebac";
      for(const side of [-1,1]) {
        c.save();c.scale(side,1);
        const end=2.88*r;
        glint(end,-.73*r,Math.max(2,r*.065),light);
        for(let i=0;i<2;i++) {
          c.beginPath();c.moveTo(.7*r,-.48*r);
          c.quadraticCurveTo(1.7*r,r*(.6+i*.37),end,-.73*r);
          finish(null,(i?blush:light)+"bc",Math.max(.65,r*.016));
        }
        for(let j=0;j<4;j++) {
          const t=.29+.16*j,s=1-t;
          const u=(.7*s*s+3.4*s*t+2.88*t*t)*r,v=(-.48*s*s+1.2*s*t-.73*t*t)*r;
          const tip=v+r*[.49,.24,.42,.14][j];
          stroke(u,v,u,tip,light+"ba",.7);
          halo(u,tip,r*.29,blush,.65);
          glint(u,tip,r*(j%2?.05:.079),light);
        }
        c.restore();
      }
      const R=r*.73;
      oval(0,0,R,R,fade(-R,R,"#10213c",dark,"#503141"),light,Math.max(1,r*.018));
      oval(0,0,R*.9,R*.9,null,blush+"93",.85);
      halo(0,0,R*.96,blush,.28);
      for(let i=0;i<4;i++) {
        const u=cos(pi*.5*i)*R,v=sin(pi*.5*i)*R;
        halo(u,v,r*.28,blush,.6);glint(u,v,.089*r,light);
      }
      c.scale(R/18,R/18);c.translate(-14,-14);
      c.strokeStyle=light;c.lineCap="round";c.lineJoin="round";c.lineWidth=Math.max(1.3,19/R);
      c.stroke(new Path2D(drawing));
      c.restore();
    }
    function heavens(W,L,X) {
      const core=last==="core";
      const Y=core ? L : L*(last && !wide ? .68 : .578), R=core ? Math.min(L*.6,w*.27) : Math.min(L*.271,w*.134)*(last ? 1.24 : deep ? 1.07-.07*deep : 1);
      if(map.knot)dial={origin:X-padX,y:Y,r:Math.max(22,R*.87)};
      orb=[X,Y,R];
      const isNight=["tide","rain","moss","park","dawn"].includes(map.style);
      halo(X,Y,R*3.85,moon,.35);
      for(let i=0;i<230;i++) {
        const px=rnd(W), py=rnd(L);
        if(i%13) by(px,py,.4+rnd(1.35),1,moon+"a8");
        else glint(px,py,.6+rnd(1.45),gold);
      }
      c.save();c.translate(X,Y);
      // Suspended astronomical clock. Small engraved ticks stay crisp at rest.
      const bare=!!scenes[map.id];
      for(const r of bare ? []:[1.13,1.19,1.57]) oval(0,0,R*r,R*r,null,gold+(r>1.2?"55":"97"),.8);
      for(let i=bare ? 72:0;i<72;i++) {
        const a=tau*i/72;
        const r=R*(i%6?1.164:1.077);
        stroke(cos(a)*r,sin(a)*r,cos(a)*R*1.19,sin(a)*R*1.19,gold+"b0",.95);
        if(i%9===0) glint(cos(a)*R*1.57,sin(a)*R*1.57,2.05,gold);
      }
      halo(0,0,R*1.8,isNight?moon:gold,.62);
      oval(0,0,R,R,fade(-R,R,"#fff9dc",moon,moon+"83"),"#fff4d5",1.1);
      if (!isNight) {
        const r=map.style==="eclipse" || core ? .96:.83;
        oval(0,core ? 0 : -R*.045,R*r,R*r,core ? dark : fade(-R,R,dark,water));
        if (map.style!=="eclipse" && !core) {
          oval(0,0,R*.57,R*.57,null,moon+"87",.9);
          glint(0,0,R*.25,moon);
        }
      } else {
        c.save();c.clip();
        for(let i=0;i<95;i++) {
          const x=rnd(2*R)-R,y=rnd(2*R)-R;
          oval(x,y,rnd(R*.12),rnd(R*.055),mist+"1a");
        }
        const sheen=c.createRadialGradient(-R*.23,-R*.39,0,0,0,R);
        sheen.addColorStop(0,"#fff8d6a6");sheen.addColorStop(.8,"#fff9da19");sheen.addColorStop(1,"#fffceb84");
        by(-R,-R,R*2,R*2,sheen);
        c.restore();
      }
      c.restore();
      if (map.id==="S_reso") for(let i=0;i<7;i++) {   // 残りの七つは、時計の輪の上に。頭上は、部屋の名と計に空けておく
        const t=pi*.5+(i-3)*pi*.2;
        halo(X+cos(t)*R*1.57,Y+sin(t)*R*1.57,R*.3,gold,.5);
        oval(X+cos(t)*R*1.57,Y+sin(t)*R*1.57,R*.13,R*.13,"#fff5d0");
      }
      if (map.id==="B" || map.style==="ember") {
        shape([X-R*.2,Y-R,X-R*.35,Y-R*.18,X+R*.22,Y+R*.14,X+R*.09,Y+R,X+R*.14,Y+R*.08,X-R*.43,Y-R*.2],dark);
      }
      if(map.knot)moonKnot(X,Y,R);
    }
    // E90　部屋の名を、遠景のひとつの大きな物で見せる。月の中心が原点、月の半径が1、g が水面。
    // plain の部屋には、街も洞の壁も岸の目印も置かない。
    function helm(x,y,r,ink,edge,turn) {
      c.save();c.translate(x,y);c.scale(r,r);c.rotate(turn);
      for(let i=0;i<8;i++) {
        c.rotate(pi/4);
        stroke(0,-.2,0,-.86,ink,.1);stroke(.03,-.2,.03,-.8,edge,.018);
        shape([-.05,-.98,-.08,-1.2,-.05,-1.36,.05,-1.36,.08,-1.2,.05,-.98],ink,edge,.02);
      }
      oval(0,0,.9,.9,null,ink,.2);
      for(const k of [.8,1])oval(0,0,k,k,null,edge,.026);
      oval(0,0,.25,.25,ink,edge,.03);oval(0,0,.1,.1,edge);
      c.restore();
    }
    const scenes={
      C(g) {
        const d=aside ? 1:1.5, wood="#1b2536";
        halo(0,.1,3.2,gold,.3);
        by(-d-.62,-1.1,2*d+1.24,g+1.1,dark);
        for(let i=0;i<5;i++)stroke(-d-.6,-.7+i*.62,d+.6,-.7+i*.62,mist+"40",.02);
        by(-d-.09,-.98,2*d+.18,g+.98,wood);
        for(const s of [-1,1]) {
          const x=s<0 ? -d:.03, a=d-.03;
          by(x,-.88,a,g+.88,fade(-.9,g,"#fff0c4",gold,"#a8694c"));
          for(let i=0;i<34;i++)oval(x+rnd(a),rnd(g+.8)-.85,.02+rnd(.05),.02+rnd(.03),"#ffffff30");
          if(s>0) {
            c.save();c.globalAlpha=.5;
            oval(x+a*.5,-.14,.2,.23,wood);
            shape([x+a*.5-.36,g,x+a*.5-.33,.34,x+a*.5-.15,.12,x+a*.5+.15,.12,x+a*.5+.33,.34,x+a*.5+.36,g],wood);
            c.restore();
          }
          for(let i=0;i<=4;i++)stroke(x+a*i/4,-.88,x+a*i/4,g,wood,i%4?.035:.11);
          for(const y of [-.88,-.36,.7])stroke(x,y,x+a,y,wood,.07);
        }
        oval(-.13,.32,.045,.09,wood);oval(.13,.32,.045,.09,wood);
        shape([-d-1.05,-1,-d-.6,-1.38,-d-.28,-1.66,d+.28,-1.66,d+.6,-1.38,d+1.05,-1],water,moon+"9c",.025);
        for(let i=0;i<=18;i++){const x=(i/9-1);stroke(x*(d+.28),-1.62,x*(d+.98),-1.04,dark,.028);}
        by(-d-1.05,-1.03,2*d+2.1,.07,dark);
        const l=d+.34;
        stroke(l,-1,l,-.72,wood,.03);halo(l,-.5,1,gold,.9);
        shape([l-.2,-.72,l+.2,-.72,l+.15,-.3,l-.15,-.3],"#fff3cb",wood,.04);
        for(let i=0;i<120;i++) {
          const x=rnd(12)-6,y=rnd(g+2)-1.9,k=.14+rnd(.22);
          stroke(x,y,x-k*.2,y+k,moon+(i%3?"4a":"8c"),.018);
        }
      },
      E(g,e) {
        const pit=c.createRadialGradient(0,0,1,0,0,5.4);
        pit.addColorStop(0,mist);pit.addColorStop(.17,water);pit.addColorStop(.62,dark);pit.addColorStop(1,"#030b12");
        c.beginPath();c.rect(-e,-4,2*e,g+4);c.arc(0,0,1,0,tau,true);finish(pit);
        for(let j=0,r=1.02;r<e*1.08;j++) {
          const next=r*1.3, n=18;
          for(let i=0;i<n;i++) {
            const a=tau*(i+(j%2)*.5)/n+.03*rnd(1), b=a+tau/n;
            if(rnd(1)>.55){
              c.beginPath();c.arc(0,0,next,a,b);c.arc(0,0,r,b,a,true);
              finish(rnd(1)>.5 ? moon+"12":"#02101a40");
            }
            stroke(cos(a)*r,sin(a)*r,cos(a)*next,sin(a)*next,"#03101acc",.034*r);
          }
          oval(0,0,r,r,null,"#03101ae0",.05*r);
          oval(0,0,r*1.035,r*1.035,null,moon+(j<5 ? ["d0","78","4a","30","20"][j]:"14"),.018*r);
          r=next;
        }
        shape([-.62,.86,-.5,.52,-.24,.36,.24,.36,.5,.52,.62,.86,0,1.06],dark);
        oval(0,.12,.27,.3,dark);shape([-.2,-.08,.02,-.36,.24,-.02],dark);
        for(let i=0;i<30;i++) {
          const a=rnd(tau),r=1.05+rnd(.5);
          oval(cos(a)*r,sin(a)*r,.06+rnd(.08),.03+rnd(.04),moss+"c0",null,1,a);
        }
      },
      F(g) {
        const words="読むたび道の名が書きかわる塔に灯", rows=9, top=-1.25, step=(g-top)/rows;
        halo(0,0,2.6,gold,.35);
        shape([-.6,top,0,-2.5,.6,top],dark,moon+"a0",.025);
        shape([-.62,top,.62,top,.84,g,-.84,g],dark,moon+"b0",.03);
        shape([.3,top,.62,top,.84,g,.46,g],water+"b0");
        c.textAlign="center";c.textBaseline="middle";c.font='600 1px "Hiragino Mincho ProN","Yu Mincho",serif';
        const sign=(x,y,s,color)=>{c.save();c.translate(x,y);c.scale(s,s);c.fillStyle=color;c.fillText(words[Math.floor(rnd(words.length))],0,0);c.restore();};
        for(let j=0;j<rows;j++) {
          const y=top+step*(j+.5), half=.6+.2*(j+.5)/rows;
          by(-half-.05,y-step*.55,half*2+.1,.045,moon+"b8");
          for(let i=0;i<4;i++) {
            const x=half*(i-1.5)*.47, open=rnd(1)>.24;
            by(x-.125,y-step*.36,.25,step*.76,open ? gold:mist+"70");
            if(open)sign(x,y+.02,.24,dark);
            else for(let k=0;k<4;k++)stroke(x-.12,y-step*.24+k*step*.17,x+.12,y-step*.24+k*step*.17,dark,.022);
          }
        }
        for(let i=0;i<15;i++) {
          const t=i/15, s=i%2 ? 1:-1;
          c.globalAlpha=1-t*.75;
          sign(s*(.95+t*2.1),.75-t*2+rnd(.5),.3-t*.1,i%3?gold:moon);
        }
        c.globalAlpha=1;
      },
      G(g) {
        function fork(color,width) {
          c.beginPath();c.moveTo(-1.32,-1.45);c.lineTo(-1.32,.2);
          c.bezierCurveTo(-1.32,1.5,1.32,1.5,1.32,.2);c.lineTo(1.32,-1.45);
          c.moveTo(0,1.2);c.lineTo(0,g+1);finish(null,color,width);
        }
        c.save();c.lineCap="butt";
        fork(dark,.42);fork(gold,.34);fork(fade(-1.5,g,"#8d6a45","#c39256","#5b4538"),.28);
        c.translate(-.07,-.02);fork("#fff0c0a8",.035);c.restore();
        oval(0,1.17,.27,.2,gold,dark,.04);
        for(const s of [-1,1])for(let i=0;i<4;i++) {
          c.beginPath();c.ellipse(s*1.32,-.75,.42+i*.27,.55+i*.21,0,s>0?-.85:pi-.85,s>0?.85:pi+.85);
          finish(null,gold+["f0","b0","70","3c"][i],.04);
        }
      },
      K(g,e) {
        by(-e,-4,2*e,g+4,fade(-2,g,"#12070f",dark,"#3b1520"));
        for(let j=0;j<9;j++)for(let i=0;i<Math.ceil(e/1.4)*2+1;i++) {
          const x=(i-Math.ceil(e/1.4)+(j%2)*.5)*1.4, y=-2.6+j*.62;
          const p=[x-.68,y,x-.5,y-.27,x+.5,y-.27,x+.68,y,x+.5,y+.27,x-.5,y+.27];
          shape(p,rnd(1)>.5?water+"5c":"#0b050a50",mist+"50",.02);
        }
        const path=[];
        for(let i=0;i<=17;i++)path.push([rnd(.34)-.17+.2*sin(i*.62),-2.5+(g+2.6)*(i+rnd(.5))/17.5]);
        function seam(k,color) {
          const a=[],b=[];
          path.forEach(([x,y],i)=>{const r=k*(.05+.2*sin(pi*i/17)*(i%3 ? 1:.55));a.push(x-r,y);b.unshift(x+r*.8,y+.04);});
          shape([...a,...b],color);
        }
        for(let i=3;i<17;i+=3)halo(...path[i],2,"#ff5a2e",.4);
        for(let i=3;i<17;i++) {
          const s=i%2 ? 1:-1,[x,y]=path[i],k=.35+rnd(.9),v=y-.2+rnd(.5);
          shape([x,y,x+s*k*.45,v,x+s*k,v-.12+rnd(.24),x+s*k*1.5,v+rnd(.5)-.2],null,i%4 ? "#c33a2c":"#ff8a4a",.035);
        }
        seam(1.7,"#6e1a1c");seam(1.2,"#ff5d2c");seam(.75,gold);seam(.3,"#fffbe6");
      },
      M() {
        helm(.86,-.34,1,mist,moon,.2);
        helm(-.4,.14,1.1,dark,gold,0);
      },
      O(g) {
        const tip=Math.min(g-.06,1.95);
        halo(0,0,2.4,gold,.3);
        c.save();c.rotate(-.42);
        for(const [y,a,b] of [[0,1.42,.4],[-.72,1.2,.31],[.72,1.2,.31]]){oval(0,y,a,b,null,dark,.13);oval(0,y,a,b,null,gold,.06);}
        oval(0,0,.55,1.4,null,dark,.12);oval(0,0,.55,1.4,null,moon,.05);
        c.restore();
        oval(0,0,1.46,1.46,null,dark,.2);
        for(const r of [1.38,1.54])oval(0,0,r,r,null,gold,.035);
        for(let i=0;i<48;i++){const a=tau*i/48,k=i%4?1.45:1.4;stroke(cos(a)*k,sin(a)*k,cos(a)*1.52,sin(a)*1.52,gold,.025);}
        stroke(0,-1.8,0,tip-.4,dark,.16);stroke(0,-1.8,0,tip-.4,gold,.08);
        shape([0,tip,-.36,tip-.68,0,tip-.5,.36,tip-.68],"#ff6e48","#fff1c6",.035);
        oval(0,-1.8,.1,.1,gold);
        oval(0,0,.2,.2,dark,gold,.04);
        c.fillStyle="#fff1c6";c.textAlign="center";c.textBaseline="middle";
        c.save();c.translate(.56,tip-.3);c.scale(.02,.02);c.font="600 22px Georgia, serif";c.fillText("N",0,0);c.restore();
      },
      Q(g,e) {
        halo(0,0,2.6,moon,.4);
        c.save();c.translate(0,aside ? 0:.22);if(aside && doors.length>3)c.scale(.56,.62);
        const cloth=()=>shape([-.2,-1.3,-1.72,-1.02,-1.68,.36,-.94,.42,-.8,-.2,-.72,g+.1,.72,g+.1,.8,-.2,.94,.42,1.68,.36,1.72,-1.02,.2,-1.3],null);
        c.save();cloth();c.clip();
        const dye=c.createLinearGradient(-1.7,0,1.7,0);
        ["#0000","#0000",mist,"#d58ab4","#eeb0cc"].forEach((v,i)=>dye.addColorStop(i/4,v[1]==="0"?mist+"18":v));
        by(-2,-2,4,g+3,dye);
        for(let i=0;i<30;i++)stroke(-2,-1.4+i*.115,2,-1.4+i*.115,"#fff0d8"+(i%2?"40":"78"),.016);
        for(let i=0;i<16;i++)stroke(.1+i*.11,-1.5,.1+i*.11,g,dark+"48",.02);
        for(const [x,y] of [[1.2,-.62],[1.45,-.1],[1.12,.12],[.42,.62],[.2,1.2]])glint(x,y,.17,"#fff3c9");
        by(-.9,.12,1.8,.36,fade(.12,.48,gold,"#b9744f"));
        c.restore();
        cloth();finish(null,"#fff0d8",.035);
        stroke(-.8,-.2,-.78,-1.1,"#fff0d880",.02);stroke(.8,-.2,.78,-1.1,"#fff0d8",.025);
        shape([.2,-1.3,0,-.72,-.3,-.05],null,"#fff6e2",.1);shape([-.2,-1.3,0,-.72,.42,.1],null,"#fff6e2",.12);
        for(let i=0;i<30;i++) {
          const y=-1+i*.045;
          c.beginPath();c.moveTo(-.9+rnd(.5),y);c.bezierCurveTo(-2.2,y-.1,-2.6,-1.6+i*.09,-e,-1.9+i*.13);
          finish(null,[gold,moon,"#fff0d8"][i%3]+"b8",.02);
        }
        c.beginPath();c.moveTo(1.5,.36);c.bezierCurveTo(1.7,1.4,.5,.8,.05,g+.2);finish(null,gold,.045);
        c.restore();
      },
      T(g,e) {
        for(let i=0;i<4;i++)oval(0,0,1.16+i*.2,1.16+i*.2,null,moon+["90","60","3c","20"][i],.05);
        for(const back of [1,0])for(const s of [-1,1]) {
          c.save();c.scale(s,1);c.translate(back*1.5,0);
          const ink=back ? water:dark;
          c.beginPath();c.moveTo(.72,g);
          c.bezierCurveTo(1.5,g-.3,1.62,.7,1.52,-.1);c.bezierCurveTo(1.45,-.9,1.1,-1.3,.1,-1.52);
          c.bezierCurveTo(1,-1.6,1.6,-1.5,1.75,-1.2);c.lineTo(1.7,-2.4);c.lineTo(2.3,-2.4);c.lineTo(2.2,-1.1);
          c.bezierCurveTo(2.5,-1.5,3,-1.6,3.6,-1.5);c.bezierCurveTo(2.9,-1.2,2.35,-.9,2.3,0);
          c.bezierCurveTo(2.3,.8,2.7,g-.4,3.9,g);c.closePath();finish(ink,moon+(back?"30":"78"),.025);
          for(let i=0;i<5;i++) {
            c.beginPath();c.moveTo(1.05+i*.5,g);c.bezierCurveTo(1.7+i*.12,1,1.66+i*.12,.3,1.66+i*.12,-1+i*.1);finish(null,mist+"8c",.022);
          }
          for(let i=0;i<4;i++) {
            const x=.9-i*.24;
            c.beginPath();c.moveTo(1.5,g-.5);c.bezierCurveTo(1.1,g-.45+i*.05,x,g-.3,x-.25,g+.05);finish(null,ink,.1-i*.015);
          }
          for(let i=0;i<30;i++){const x=.2+rnd(3.4),y=-1.75+rnd(.5);oval(x,y,.09+rnd(.16),.06+rnd(.08),i%3?moss+"b0":ink);}
          c.restore();
        }
      },
      Y(g,e) {
        for(let i=0;i<9;i++){const x=(rnd(2)-1)*e,k=.6+rnd(1.4);stroke(x-k,g-.02-i*.012,x+k,g-.02-i*.012,moon+"60",.014);}
        shape([-.34,g,-.2,.2,.2,.2,.34,g],dark,gold,.03);
        oval(0,g,.95,.1,dark,moon+"90",.02);
        helm(0,-.02,1.02,dark,gold,pi/8);
      },
      Z(g,e) {
        const y=aside ? -.62:.22;
        for(let x=-.75;x>-e-1;x-=1.25) {
          by(x-.17,y,.34,g-y,dark);by(x+.13,y,.03,g-y,moon+"70");
          c.beginPath();c.moveTo(x-1.08,y+.95);c.quadraticCurveTo(x-.62,y+.06,x-.17,y+.95);c.lineTo(x-.17,y);c.lineTo(x-1.08,y);c.closePath();finish(dark);
        }
        shape([-e-1,y-.13,.32,y-.13,.12,y+.02,.26,y+.12,-.05,y+.22,-.1,y+.42,-.34,y+.34,-.58,y+.62,-.6,y+.2,-e-1,y+.2],dark,moon,.028);
        stroke(-e-1,y-.13,.3,y-.13,gold,.05);
        for(let x=-.1;x>-e-1;x-=.85){stroke(x,y-.13,x,y-.62,dark,.05);oval(x,y-.66,.065,.09,gold);halo(x,y-.66,.36,gold,.7);}
        for(let x=.1;x>-e-1;x-=.42)stroke(x,y-.09,x-.12,y+.18,mist+"90",.018);
        for(const [x,v,r,a] of [[.62,.02,.13,.3],[.5,.5,.1,.9],[.92,.42,.075,-.4],[.72,1,.06,.5],[1.12,.95,.04,0]]) {
          c.save();c.translate(x,y+v);c.rotate(a);shape([-r,-r*.6,r,-r*.7,r*.9,r*.6,-r*.8,r*.7],dark,moon,.022);c.restore();
        }
      },
      zero_hold(g,e) {
        halo(0,.3,4.4,"#fff3b8",.5);
        by(-e,g-1,2*e,1,fade(g-1,g,moon+"00",moon+"78"));
        const skin=fade(-1.5,1.5,"#04100f",dark,"#245c4c");
        function finger(x,a,tip,lean) {
          c.save();c.translate(x,tip);c.rotate(lean);
          c.beginPath();c.moveTo(-a*1.14,-6);c.bezierCurveTo(-a*1.2,-2,-a*.9,-1.2,-a,-a);
          c.bezierCurveTo(-a*.9,a*.3,a*.9,a*.3,a,-a);c.bezierCurveTo(a*.9,-1.2,a*1.2,-2,a*1.14,-6);
          finish(skin,moon+"b8",.03);
          // E90　爪と節がないと、指ではなく柱に見える。
          c.beginPath();c.moveTo(-a*.5,-a*.95);c.bezierCurveTo(-a*.54,a*.06,a*.54,a*.06,a*.5,-a*.95);
          c.quadraticCurveTo(0,-a*1.42,-a*.5,-a*.95);finish("#86b487","#dff5c8",.028);
          for(const y of [-1.36,-1.44,-2.6,-2.68]){c.beginPath();c.moveTo(-a*.62,y);c.quadraticCurveTo(0,y-.1,a*.62,y);finish(null,moon+"58",.025);}
          c.restore();
        }
        finger(aside ? -5.4:-3.3,.5,g-.3,-.5);
        for(const [x,a,tip,lean] of [[-2.34,.64,1,.06],[-.82,.67,1.42,.02],[.82,.65,1.26,-.02],[2.26,.55,.66,-.08]])finger(x,a,tip,lean);
        c.beginPath();c.moveTo(-2.7,-4);c.lineTo(-2.94,-.7);c.quadraticCurveTo(-1.56,-1.2,0,-.72);
        c.quadraticCurveTo(1.6,-.9,2.8,-1.1);c.lineTo(2.5,-4);c.closePath();finish("#04100f");
      },
      below(g) {
        for(let k=deep;k>0;k--) {
          const r=1.24*(aside ? 1.6:1.34)**k, top=g+r*.93;
          arch(0,g,r,top,k%2 ? dark:water,moon+"d0",.03);
          arch(0,g,r*.93,top-r*.08,null,gold+"70",.018);
          for(const s of [-1,1])for(let i=0;i<3;i++){const y=g-(i+.6)*r*.32;halo(s*r*.88,y,r*.16,gold,.6);oval(s*r*.88,y,r*.018,r*.03,gold);}
        }
        halo(0,0,2.1,moon,.75-.08*deep);
        c.beginPath();c.arc(0,0,.95,pi*.5,pi*1.5);c.ellipse(0,0,.95*(1-.62/deep),.95,0,pi*1.5,pi*.5,true);finish("#fff4d5",moon,.02);
        glint(.3,-.05,.17/deep**.5,gold);
      }
    };
    function scenery(W,L) {
      const [X,Y,R]=orb;
      c.save();c.beginPath();c.rect(0,0,W,L);c.clip();
      c.translate(X,Y);c.scale(R,R);
      scenes[map.id]((L-Y)/R,Math.max(X,W-X)/R);
      c.restore();
    }
    function horizon(W,L,X) {
      const kind=map.ridge || map.style,tree=map.id==="H_reso";
      if(kind==="core")return;
      const forest=tree || kind==="moss" || kind==="park",dawn=kind==="dawn";
      const crystal=kind==="ice" || kind==="ember" || kind==="eclipse";
      if(!forest && !dawn && !crystal) {
        canopy(W,L,X);
        if(kind==="prism"){
          c.save();c.translate(0,L*.51);c.scale(1,-.555);c.globalAlpha=.47;
          // The other city hangs inverted, barely touching the roofs below it.
          for(let i=0;i<98;i++){
            const x=rnd(W),u=L*(.01+rnd(.06)),d=Math.min(1,Math.abs(x-X)/L);
            const y=L*(1-d*(.15+rnd(.74)));
            by(x,y,u,L-y,water);
            shape([x,y,x+u*.5,y-u*1.62,x+u,y],water);
            for(let j=0;j<4;j++)by(x+u*.44,y+rnd(L-y),u*.19,3,moon);
          }
          c.restore();
        }
        return;
      }
      if(crystal) {
        // A fracture through the skyline leaves the disc hanging in the gap.
        for(const s of [-1,1]) {
          c.save();c.translate(X,L);c.scale(s,1);
          for(let i=0;i<31;i++){
            const x=L*.185+rnd(X),d=Math.min(1,x/L),r=L*(.027+rnd(.115));
            const v=-L*d*(.22+rnd(.67)),top=x+r*(rnd(2.2)-.95);
            const color=i<17 ? water:dark;
            shape([x-r,0,top,v,x+r,0],color);
            shape([top,v,x-r,0,x+r*.56,0],fade(v,0,moon+"83",mist+"29",color));
            stroke(x-r,0,top,v,moon+"56",.99);
            if(kind==="ember")stroke(x+.31*r,0,top,v*.73,gold+"8e",.92);
            if(i%3===0)glint(top,v,L*.008,gold);
          }
          for(let i=0;i<16;i++) {
            const x=L*(.15+rnd(.68)),y=-rnd(L*.86),r=L*(.008+rnd(.026));
            shape([x-r,y,x,y-r*1.6,x+r,y,x,y+r*.77],water,moon+"9c",.82);
            stroke(x,y-r*1.6,x,y+r*.75,moon,.85);
          }
          c.restore();
        }
        return;
      }
      for(let j=0;j<2;j++){
        const ink=j ? dark:water;
        for(let i=0;i<67;i++){
          const x=rnd(W),d=Math.min(1.3,Math.abs(x-X)/L);
          const y=L*(.994-Math.min(.42,.022+d*.36*rnd(j ? .67:1)));
          const a=L*(.02+rnd(.115));
          oval(x,L,a*1.56,L-y,ink);
          if(!forest)continue;
          for(let k=0;k<7;k++){
            const u=x+(rnd(2)-1)*a,h=L*(.018+rnd(.065))*(.39+d);
            by(u,y-h,.86,L-y+h,ink);
            oval(u,y-h,a*.348,h*.54,ink);
            if(k%2===0)by(u,y+h*rnd(1),2,2,gold);
          }
        }
      }
      if(forest) {
        if(!tree)for(const s of [-1,1]){
          bough(X+s*Math.min(W*.37,L*.87),L*.981,L*.318,-s);
        }
        if(tree) {
          oval(X,L-.01,L*.244,L*.035,dark);
          bough(X,L*.998,L*.17,1);
        }
      } else {
        const x=X+L*.178;
        c.save();c.translate(x,L);c.scale(L,L);
        shape([-.056,0,-.027,-.324,.027,-.324,.056,0],dark,moon,.005);
        shape([-.053,0,-.026,-.322,-.008,-.322,-.012,0],mist);
        by(-.044,-.333,.088,.016,dark);
        by(-.027,-.385,.054,.055,moon);
        shape([-.046,-.382,0,-.423,.046,-.382],dark);
        halo(0,-.36,.126,gold,.79);
        const beam=c.createLinearGradient(0,0,-.92,0);
        beam.addColorStop(0,gold+"66");beam.addColorStop(1,gold+"00");
        shape([0,-.36,-.92,-.49,-.92,-.293],beam);
        for(let i=0;i<12;i++) {
          const u=rnd(1)-.7,v=-.22-rnd(.36);
          shape([u-.021,v-.011,u,v,u+.011,v-.018],null,dark,.004);
        }
        c.restore();
      }
      by(0,L-2,W,2,moon+"92");
    }
    function vault(W,L,X) {
      // Slabs and roots recede towards the central opening.
      for(const side of [-1,1]){
        c.save();c.translate(X,0);c.scale(side,1);
        const D=Math.max(L*1.38,W*.32);
        for(let row=0;row<3;row++) {
          let last=L*(.9+row*.45);
          const edge=Math.min(W*(.33+row*.065),last*1.1);
          const tint=row===2?"#050f1b":row?dark:water;
          c.globalAlpha=.58+row*.21;
          for(let j=0;j<11;j++){
            const px=edge+L*j*.102, y=L*(.38-.05*j-rnd(.29)), d=L*(.065+rnd(.2));
            shape([px,-2,px+d,-2,px+d*.8,y,px+.25*d,y+L*.17,px+.19*d,y+.016*L],tint);
            shape([px,-2,px+.16*d,-2,px+.25*d,y+L*.16,px+.19*d,y],moon+"0e");
          }
          const sx=edge+L*.22;
          c.beginPath();c.moveTo(L*.32,-1);
          c.bezierCurveTo(sx*.92,L*.08,sx,L*.32,sx*.82,L*.84);
          c.lineTo(sx*.96,L*.96);c.lineTo(sx*.92,L);
          c.lineTo(W,L);c.lineTo(W,-8);finish(tint);
          stroke(sx*.92,L*.43,sx*.83,L*.81,moon+"33",2);
        }
        c.globalAlpha=1;
        for(let j=0;j<12;j++){
          const px=(.2+rnd(1))*Math.min(D,W*.51), l=L*(.08+rnd(.39))*Math.min(1,px/L);
          const end=l+L*.035;
          stroke(px,0,px,l,dark,1.15);
          if(j%3===0) {
            halo(px,l,L*.075,gold,.45);
            oval(px,l,1.85,3.5,gold);
            by(px-2.6,l-3.5,5.2,1.3,dark);
            stroke(px,l+4,px,end,gold+"9c",.8);
          } else for(let k=0;k<l/11;k++){
            const r=rnd(L*.019);
            oval(px+(k%2?-r:r),k*11,r*1.5,r*.51,moss+"8a",null,1,k%2?-.6:.6);
          }
        }
        c.restore();
      }
    }
    function lakeLight(W,L,X) {
      // Build moonlight out of broken strokes with a wider, darker wake
      // towards the camera. No extra texture or draw loop is needed.
      const dice=mulberry32(map.seed^0x75b);
      const size=Math.min(W*.145,L*.26);
      c.save();c.translate(X,L);c.scale(size,L);
      for(const [y,width,alpha] of [[0,.72,.31],[.37,1.2,.19],[.89,1.92,.12]]){
        c.save();c.translate(0,y);c.scale(width,.73);
        halo(0,0,1,moon,alpha);
        c.restore();
      }
      c.restore();
      for(let i=0;i<396;i++) {
        const f=dice()**1.8, y=L+f*(h-L)*.91;
        const offset=(dice()+dice()+dice()-1.5)*(.69+f*2.35);
        const x=X+size*offset,span=size*(.035+dice()*.21)*(.57+1.35*f);
        const spread=Math.abs(offset)/(.69+f*2.35);
        c.globalAlpha=(.18+dice()*.76)*(1-f)*Math.max(0,1-spread);
        by(x-span,y,2*span,.45+dice()*(1+f),i%7===0 ? gold:i%3 ? moon:"#fff5da");
      }
      c.globalAlpha=1;
      if(map.style!=="tide" && map.style!=="orbit")return;
      for(let i=0;i<17;i++){
        const x=X+(i%2 ? -1:1)*(.22+dice()*.93)*L;
        const len=(.065+dice()**2*.31)*L;
        for(let j=0;j<19;j++) {
          const d=dice(),span=(1.2+d*5)*dice();
          c.globalAlpha=(1-d)*.59;
          by(x-span+dice()*3-1.5,L+d*len,span*2,.6+dice(),gold);
        }
      }
      c.globalAlpha=1;
    }
    // E90　戻り道を三本残した夜の結末。いちばん上の一本は、昔の家の玄関に続いている。
    // 月の前、水平線の上に立つ。奥に人影、上がり口に小さな靴。水には、遠景と一緒に映る。
    function porch(x,y,s) {
      const wood="#1b2536";
      c.save();c.translate(x,y);c.scale(s,s);
      halo(0,-.7,2.6,gold,.55);
      by(-1,-1.24,2,1.24,dark);
      by(-.66,-1.02,1.32,1.02,fade(-1.04,0,"#fff3cf",gold,"#c07a4e"));
      c.save();c.globalAlpha=.55;
      oval(.05,-.6,.115,.13,wood);shape([-.16,0,-.13,-.36,-.02,-.47,.12,-.47,.23,-.36,.26,0],wood);
      c.restore();
      for(let i=0;i<=6;i++)stroke(-.66+i*.22,-1.02,-.66+i*.22,0,wood,i%3?.026:.07);
      for(const v of [-1.02,-.7,-.2])stroke(-.66,v,.66,v,wood,.045);
      shape([-1.34,-1.2,-.98,-1.6,.98,-1.6,1.34,-1.2],"#24405a",moon+"b0",.03);
      for(let i=-5;i<=5;i++)stroke(i*.178,-1.58,i*.236,-1.22,dark,.022);
      by(-1.34,-1.22,2.68,.06,wood);
      by(-.86,-.05,1.72,.07,"#6d4030");
      oval(-.12,-.055,.075,.04,"#e0673f");oval(.05,-.055,.075,.04,"#e0673f");
      stroke(.84,-1.2,.84,-1.02,wood,.03);halo(.84,-.86,.7,gold,.9);
      shape([.72,-1.02,.96,-1.02,.92,-.7,.76,-.7],"#fff3cb",wood,.035);
      c.restore();
    }
    function sky() {
      const W=w+2*padX, L=framed ? brim : h*.31, X=W/2;
      const ratioFar=fit(far,W,h,ratio);
      random=mulberry32(map.seed^0x589a);
      by(0,0,W,h,fade(0,L,dark,water,mist));
      // On short projections the middle roof can eclipse the moon.
      // Hang its clock in the gap instead and move the reflection with it.
      const mid=map.gates[Math.floor(doors.length/2)];
      const bare=scenes[map.id];
      aside=!!bare && !framed && w>h;
      const crowded=doors.length%2 && (aside || bare && map.page && !wide || map.knot && centreY+mid.y*rise-3.55*gateSize()<L*.82);
      const clockX=crowded ? X+(doors.length===1 ? 3.1 : map.gates[(doors.length+1)/2].x/2)*unit : X;
      heavens(W,L,clockX);
      const clouds=mulberry32(map.seed^0x8c4);
      for(let j=0;j<14;j++){
        const x=X+(j%2?1:-1)*L*(.07+clouds()),y=L*(.23+clouds()*.52);
        const r=L*(.06+clouds()*.36);
        c.save();c.translate(x,y);c.scale(1,.06);
        halo(0,0,r,j%3?moon:gold,.17);
        c.restore();
        shape([x-r,y,x+r*.37,y-1,x+r,y,x-r*.35,y+1.25],moon+"29");
      }
      for(let i=0;i<4;i++){
        const m=i%2===1?water:mist;
        c.globalAlpha=.25;
        const p=[0,L];
        for(let j=0;j<=48;j++) p.push(W*j/48,L*(.63+i*.075+rnd(.12)-.15*Math.abs(j/24-1)));
        shape([...p,W,L],m);
      }
      c.globalAlpha=1;
      if(!plain)horizon(W,L,X);
      by(0,L*.7,W,L*.3,fade(L*.7,L,mist+"00",moon+"2d"));
      if(map.home)porch(X,L,orb[2]*.62);
      if(!last && !plain && map.id!=="T")vault(W,L,X);
      if(bare)scenery(W,L);
      // E90　縦長の挿絵では、題名と戻り道がこの絵に重なる。
      const dusk=L*(bare && map.page && !wide ? .8:.58);
      if(!last)by(0,0,W,dusk,fade(0,dusk,"#040c17e0","#040c1700"));
      // Mirror only the far shore. Break it into irregular horizontal ripples.
      const line=Math.floor(L*ratioFar);
      c.save();c.setTransform(1,0,0,-1,0,line*2);
      c.drawImage(far,0,0,far.width,line,0,0,far.width,line);
      c.restore();
      if(framed){by(0,1.25*L,W,.75*L+1,fade(1.25*L,2*L,dark+"00",dark));by(0,2*L-1,W,h-2*L+1,dark);}
      by(0,L,W,h-L,fade(L,h,water+"6c",water+"e6",dark,"#040d19"));
      lakeLight(W,L,clockX);
      by(0,L-1,W,1,moon+"63");
      for(let i=0;i<810;i++) {
        const t=rnd(1),y=L+(h-L)*t*t,x=rnd(W);
        const warm=Math.abs(x-X)<W*(.05+t*.18) && i%4===0;
        c.globalAlpha=.035+rnd(.34)*(1-t*.68);
        by(x,y,(1+rnd(15))*(.35+t*2.2),.35+t*.91,warm?gold:i%3?moon:dark);
      }
      c.globalAlpha=1;
      for(const s of [-1,1]) {
        const a=c.createLinearGradient(X+s*W*.23,0,X+s*W*.5,0);
        a.addColorStop(0,dark+"00");a.addColorStop(1,"#020816b5");
        by(X,0,s*W*.5,h,a);
      }
      by(0,h*.76,W,h*.24,fade(h*.76,h,"#060c1600","#020713eb"));
    }

    function fit(layer,width,height,density) {
      const d=Math.min(density,2800/width,2240/height);
      layer.width=Math.ceil(width*d);layer.height=Math.ceil(height*d);
      c=use(layer.getContext("2d"));
      c.scale(d,d);c.lineJoin="round";c.lineCap="round";
      return d;
    }
    function slab(x,y,b,tint) {
      const r=b*(.65+rnd(.4)),dy=r*(.52+rnd(.85));
      shape([x-r,y,x-r*.75,y-dy*.72,x-r*.32,y-dy,x+r*.46,y-dy*.9,x+r,y-dy*.45,x+r*.82,y,x,y+r*.23],dark);
      shape([x-r,y,x-r*.75,y-dy*.72,x-r*.32,y-dy,x+r*.46,y-dy*.9,x+r*.15,y-dy*.72,x-r*.56,y-dy*.48],tint);
      shape([x-r*.42,y-dy*.58,x+r*.46,y-dy*.9,x+r,y-dy*.45,x-r*.19,y-dy*.2],water);
    }
    function sprout(x,y,size,flame=false) {
      for (let i=0;i<11;i++) {
        const a=rnd(2.46)-1.23, h=size*(.32+rnd(.86)), u=h*sin(a), v=h*cos(a);
        const X=x+u, Y=y-v, b=h*.105;
        shape([x,y,x+u*.35-b,y-v*.54,X,Y,x+u*.61+b,y-v*.4],i%3?moss+"df":water);
        stroke(x,y,X,Y,moon+"5b",.46);
        if((flame || i%5===0) && i%2===0) {
          const f=flame?gold:moon;
          halo(X,Y,b*4,f,.32);
          oval(X,Y,b*.68,b*.93,f);
        }
      }
    }
    function lamp(x,y,sz,light) {
      const r=sz*.21;
      oval(x,y,r*1.88,r*.55,dark+"bb");
      by(x-r*.36,y-sz,r*.72,sz,dark);
      by(x-r*.21,y-sz,r*.14,sz,gold+"72");
      by(x-r,y-sz*.16,r*2,sz*.12,water);
      by(x-r*.92,y-sz*.88,r*1.84,sz*.21,dark);
      halo(x,y-sz,r*3.85,light,.58);
      arch(x,y-sz*.83,r*.67,r*1.96,light,"#ffedca",sz*.018);
      by(x-r,y-sz*.82,2*r,r*.28,dark);
      shape([x-r*1.36,y-sz*1.16,x,y-sz*1.38,x+r*1.36,y-sz*1.16],dark,gold+"9c",sz*.023);
      glint(x,y-sz*1.36,r*.24,gold);
    }
    function causeway(l) {
      const {a,b,r,wood}=l, len=Hollow.length(a,b);
      c.save();c.translate(a.x,a.y);c.rotate(Math.atan2(b.y-a.y,b.x-a.x));
      by(0,-r,len,r*2,dark);
      const step=len/Math.ceil(len/(wood ? .36:.69));
      for(let i=0;i<len-.01;i+=step) {
        const top=-r+.03+rnd(.035), bot=r-.03-rnd(.05);
        const tint=wood?["#684d42","#48353a","#584343"]:["#203b48","#2c4856","#223947"];
        shape([i+.016,top,i+step-.014,top-.015,i+step-.01,bot,i+.012,bot],tint[Math.floor(rnd(3))]);
        by(i+.025,top,.023,bot-top,wood?"#ffe0a974":moon+"65");
        by(i+step-.042,top,.036,bot-top,"#01091486");
        if(!wood) by(i,rnd(.76)-.42,step,.025,dark+"cc");
        for(let j=0;j<(wood?4:8);j++) {
          by(i+rnd(step),top+rnd(bot-top),.016+rnd(.023),wood ? .12+rnd(.38):rnd(.09),j%2?dark+"75":moon+"32");
        }
      }
      by(0,-r,len,2*r,fade(-r,r,"#020a1599",moon+"06","#030a1287"));
      for (const sign of [-1,1]){
        by(0,sign*(r-.15),len,.04,gold+"a4");
        by(0,sign*(r-.06),len,.026,moon+"a6");
      }
      for(let i=.45;i<len;i+=.65) shape([i-.06,0,i,.064,i+.06,0,i,-.064],gold+"c5");
      c.restore();
    }
    function dais(s) {
      const {x,y,r,kind}=s;
      c.save();c.translate(x,y);
      oval(0,0,r,r,water,dark,.082);
      const rings=kind==="medallion"?3:2;
      for(let ring=0;ring<rings;ring++) {
        const outer=r-ring*r*.62/rings,inner=outer-r*.62/rings;
        const count=Math.round(tau*outer/.88),base=rnd(.17);
        for(let i=0;i<count;i++) {
          const a=base+tau*i/count, b=a+tau/count;
          c.beginPath();c.arc(0,0,outer,a,b);
          c.arc(0,0,inner,b,a,true);
          c.closePath();
          finish(["#183344","#263e4e","#2b4857","#213a46","#193245"][Math.floor(rnd(5))],dark,.034);
          // A narrow bevel catches the light from the city. The cut on
          // the near side of a block stays cool, even on the warmer shores.
          const back=sin((a+b)/2)<0;
          c.beginPath();c.arc(0,0,back?outer-.042:inner+.042,a+.021,b-.021);
          finish(null,back ? moon+"5d":moon+"33",.025);
          stroke(cos(a+.014)*inner,sin(a+.014)*inner,cos(a+.013)*outer,sin(a+.013)*outer,dark+"99",.021);
          const lx=cos(a+.06)*outer,ly=sin(a+.06)*outer;
          if(i%3===0) shape([lx,ly,lx*.94+.02,ly*.95,lx*.91-.04,ly*.9,lx*.86,ly*.85],null,dark+"a3",.013);
        }
      }
      const sheen=c.createRadialGradient(0,-r*.89,0,0,0,r);
      sheen.addColorStop(0,moon+"4e");sheen.addColorStop(.45,mist+"27");
      sheen.addColorStop(.9,dark+"42");sheen.addColorStop(1,dark+"9b");
      oval(0,0,r,r,sheen);
      oval(0,0,r-.035,r-.035,null,moon+"97",.028);
      oval(0,0,r-.145,r-.145,null,gold+"a5",.017);
      for(let i=0;i<12;i++) {
        const a=tau*i/12;
        const x=(r-.146)*cos(a),y=(r-.146)*sin(a);
        oval(x,y,.047,.047,dark,moon+"80",.01);
        oval(x,y-.01,.025,.025,i%3?gold+"c7":"#fff4ca");
      }
      for(let j=0;j<r*66;j++) {
        const a=rnd(tau),b=r*Math.sqrt(random());
        oval(b*cos(a),b*sin(a),.01+rnd(.036),.012+rnd(.035),j%2?dark+"70":moon+"28");
      }
      const m=r*.37, light=kind==="medallion"?gold:moon;
      oval(0,0,m,m,dark+"aa",light+"88",.024);
      oval(0,0,m*.87,m*.87,null,light+"88",.014);
      c.save();
      const count=kind==="medallion"?12:6;
      for(let k=0;k<count;k++){
        c.rotate(tau/count);
        shape([0,0,m*.107,-m*.29,0,-m*.76,-m*.107,-m*.29],light+"30",light+"92",.012);
        oval(0,-m*.806,.025,.024,light+"b2");
        if(kind==="medallion") {
          stroke(0,-m,0,-r*.77,light+"36",.016);
          oval(0,-r*.72,.04,.04,light+"9a");
        }
      }
      c.restore();
      oval(0,0,m*.19,m*.19,dark,light+"c2",.021);
      c.restore();
    }
    function pavement() {
      c.save();
      c.scale(unit,rise);
      // The exposed bases are cut from the same black rock as the outer cave.
      for (const [dy,tint,plus] of [[.73,"#04101acd",.14],[.51,"#102432",.04],[.24,"#172e3e",.04],[.095,dark,.05]]) {
        for (const {a,b,r} of map.lanes) stroke(a.x,a.y+dy,b.x,b.y+dy,tint,2*(r+plus));
        for (const p of map.stones) oval(p.x,p.y+dy,p.r+plus,p.r+plus,tint);
      }
      for(const p of map.stones){
        for(let j=0;j<18;j++){
          const a=pi*(j+.24)/18,x=cos(a)*p.r,y=sin(a)*p.r;
          stroke(p.x+x,p.y+y,p.x+x,p.y+y+.5,j%4?dark+"be":moon+"3c",.032);
        }
      }
      for(const l of map.lanes) causeway(l);
      for(const p of map.stones) dais(p);
      map.gates.forEach((p,i)=>{
        if(doors[i].locked)return;
        c.save();c.translate(p.x,p.y);c.scale(1,.66);
        halo(0,0,doors.length>3?1.62:1.93,doors[i].color,.39);
        c.restore();
      });
      c.restore();
    }
    function planting() {
      // Leave the ends of bridges open. Moss spreads between stone blocks.
      for(const s of map.stones) {
        for(let i=0;i<s.r*10;i++) {
          const a=rnd(tau),d=s.r+rnd(.17);
          const x=s.x+cos(a)*d,y=s.y+sin(a)*d;
          if (s.kind==="gate" && Math.abs(cos(a))<.83) continue;
          const p={x,y};
          const legal=Hollow.floor(map,p);
          if(Hollow.length(legal,p)<.155) continue;
          const sz=unit*(.09+rnd(.28))*(sin(a)>.1 ? .58:1);
          slab(x*unit,y*rise+sz*.27,sz,moon+"84");
          if (i%3) sprout(x*unit,y*rise+.15*sz,sz*1.34,i%7===0);
        }
      }
      for (const s of map.stones.filter(p=>p.kind==="well"||p.kind==="landing")) {
        for (const k of [-1,1]) lamp((s.x+k*(s.r-.23))*unit,(s.y+.38)*rise,unit*.65,gold);
      }
      if(!last)for (const s of [-1,1]) {
        // A separate island out beyond each bank.
        const x=s*11.45*unit,y=(-3.25+rnd(2))*rise;
        oval(x,y,unit*1.4,unit*.26,dark);
        for(let k=0;k<8;k++){
          const X=x-unit+rnd(unit*2);
          slab(X,y,unit*(.28+rnd(.6)),mist);
          sprout(X,y,unit*(.18+rnd(.7)));
        }
        lamp(x,y,unit*1.65,moon);
      }
    }
    // Keep the doorstep and numbered emblem in one place, but let the
    // threshold belong to its surroundings, or to the waterway beyond it.
    function moonGate(style,tone) {
      const leaves=style==="park"?"#efa6ab":style==="dawn"?"#ffd796":moss;
      const stone=style==="dawn"?"#814337":dark;
      const rim=style==="rain"?moon:gold;
      halo(0,-1,2.24,tone,.35);
      oval(0,-1.12,1.32,1.32,stone,water,.083);
      oval(0,-1.12,1.14,1.14,mist,rim,.043);
      oval(0,-1.12,1.05,1.05,fade(-2.22,-.1,water,tone,dark),dark,.089);
      c.save();c.clip();
      halo(.27,-1.12,.9,"#fff7bd",.87);
      oval(.27,-1.12,.31,.31,"#fffcd4");
      for(const k of [-1,1]){
        for(let j=0;j<4;j++){
          const u=k*(.42+.24*j),v=-.69;
          shape([u-.59,v,u,-1-rnd(.61),u+.6,v],j%2?water+"8b":dark+"85");
        }
      }
      by(-1,-.7,2,.7,water);
      for(let j=0;j<21;j++){
        const y=-.7+rnd(.65);
        stroke(-.61+rnd(.8),y,.23+rnd(.48),y,tone+"91",.016);
      }
      c.restore();
      for(const k of [-1,1]){
        by(k*1.12-.091,-2.11,.182,2.14,stone);
        by(k*1.12-.055,-2.11,.036,2.14,rim);
        by(k*1.12-.17,-.255,.34,.282,water);
        lamp(k*1.4,.045,.55,tone);
      }
      // Ascending path of seven stepping stones across the pool.
      for(let j=0;j<7;j++) {
        const d=(j+1)/7;
        oval(.24*cos(j*.76)*(1-d),-.66+.69*d*d,.043+.66*d,.018+.07*d,water,tone,.024);
      }
      by(-1.35,-2.22,2.7,.18,stone);
      by(-1.34,-2.18,2.68,.046,rim);
      for(const k of [-1,1]){
        c.save();c.scale(k,1);
        c.beginPath();c.moveTo(-.013,-2.84);
        c.bezierCurveTo(.39,-2.85,1.04,-2.16,1.79,-2.59);
        c.quadraticCurveTo(1.53,-2.04,-.03,-2.22);finish(stone,rim,.034);
        for(let j=0;j<8;j++){
          const d=j/8;
          stroke(.12+d*1.49,-2.77+sin(d*2.8)*.24,.17+d*1.42,-2.25+.046*sin(d*3.2),mist,.027);
        }
        for(let j=0;j<3;j++){
          const x=.97+j*.233,y=-2.2;
          const length=.3+rnd(.88);
          stroke(x,y,x-.048,y+length,water,.037);
          if(j===1){
            halo(x-.048,y+length,.43,gold,.52);
            oval(x-.048,y+length,.09,.127,gold,stone,.017);
            by(x-.113,y+length+.137,.129,.027,stone);
          } else for(let m=0;m<length/.11;m++){
            const s=m%2?-1:1;
            oval(x+s*.049-.06*m*.13,y+m*.11,.114,.047,leaves,moon+"69",.011,s*.68);
          }
        }
        for(let j=0;j<37;j++) {
          const x=rnd(1.62),y=-2.84+.3*Math.sin(x*2.18)-rnd(.25);
          oval(x,y,.12,.049,j%4?leaves:water,moon+"91",.014,rnd(2.25));
        }
        c.restore();
      }
      glint(0,-2.93,.127,gold);
    }
    function mineralGate(style,tone) {
      const rim=style==="ember"?"#ff945b":style==="eclipse"?"#e66c69":moon;
      const geometry=style==="prism";
      halo(0,-1.53,2.31,rim,.34);
      for(const face of [-1,1]){
        c.save();c.scale(face,1);
        for(let i=0;i<3;i++) {
          const x=.96+i*.109,y=-3.12+i*.698,apex=.74+i*.536;
          shape([x-.25,.05,x-.47,-1.14,apex,y,x+.44,-.67,x+.31,.071],fade(y,0,rim,mist,dark),dark,.036);
          shape([x,.08,apex,y,x+.41,-.67,x+.31,.071],dark+"88",rim+"c6",.018);
          stroke(apex,y,x-.47,-1.14,moon,.025);
        }
        c.restore();
      }
      shape([-1.03,-.06,-1.17,-1.78,0,-3.36,1.17,-1.78,1.03,-.06,.5,.14,-.5,.14],dark,rim,.06);
      shape([-.82,-.08,-.89,-1.63,0,-2.89,.89,-1.63,.82,-.08,0,.051],
        fade(-2.64,0,water,dark,tone),tone,.048);
      for(const k of [-1,1]){
        for(let i=0;i<4;i++){
          const j=i*.095;
          shape([0,-2.74+3*j,k*(.82-j),-1.6+j,k*(.77-j),-.13-2*j],null,moon+"91",.018);
        }
        lamp(k*1.23,.13,.56,rim);
        if(geometry)oval(0,-1.13,1.35,.335,null,gold,.018,k*.53);
      }
      for(let k=0;k<6;k++){
        const y=.021*k*k-.605;
        by(-.135*k,y,.27*k,.063,dark+"9a");
        stroke(-.135*k,y,.135*k,y,tone,.019);
      }
      glint(0,-3.16,.206,rim);
    }
    function clockGate(tone) {
      halo(0,-1.1,2.3,tone,.55);
      by(-1,-1.6,2,1.67,water);
      by(-.69,-1.75,1.38,1.77,fade(-1.78,0,dark,water,tone));
      for(let i=0;i<8;i++) {
        const x=i*.139-.49;
        stroke(x,0,x,-.63-.44*(1+sin(i*1.1)),gold+"91",.044);
      }
      for(const k of [-1,1]) {
        by(k*.97-.18,-1.78,.36,1.85,dark);
        stroke(k*.97,0,k*.97,-1.75,gold,.07);
        for(let j=0;j<3;j++) {
          const x=k*(1.18+j*.204),v=-.36-.54*j;
          stroke(x,-2.4,x,v,gold,.021);
          oval(x,v,.091,.13,mist,gold,.03);
          glint(x,v,.069,gold);
        }
        lamp(k*1.19,.11,.55,tone);
      }
      c.save();c.translate(0,-1.9);
      for(let j=0;j<24;j++) {
        c.rotate(pi/12);
        by(-.084,-1.31,.168,.25,water);
        by(-.08,-1.32,.156,.047,gold);
      }
      oval(0,0,1.17,1.17,water,gold,.067);
      oval(0,0,.986,.986,dark,moon,.018);
      for(let i=0;i<48;i++) {
        c.rotate(pi/24);
        stroke(0,-.98,0,i%4?-.91:-.78,i%4?mist:gold,i%4 ? .021:.045);
      }
      for(const a of [rnd(tau),rnd(tau)]) {
        c.rotate(a);
        shape([0,-.91,-.057,-.62,0,.33,.057,-.62],gold);
      }
      c.restore();
    }
    function gateSize() { return unit*(doors.length>=4 ? .85:1); }
    function portal(p,index,door) {
      const X=p.x*unit,Y=(p.y-.65)*rise;
      const tone=door.color, locked=door.locked;
      c.save();c.translate(X,Y);
      const s=gateSize();c.scale(s,s);
      // A deep reveal, jambs, a fan of individual voussoirs and two side lamps.
      oval(0,.04,1.26,.245,"#030d1bba");
      const style=map.id==="A" && !locked ?
        ["orbit","moss","rain","ice","prism"][door.index] : map.style;
      if(!locked && ["moss","rain","park","dawn"].includes(style))moonGate(style,tone);
      else if(!locked && ["ice","prism","ember","eclipse"].includes(style))mineralGate(style,tone);
      else if(!locked && style==="bell")clockGate(tone);
      else {
        if(!locked)halo(0,-1.05,2.34,tone,.39);
        arch(0,0,1.12,3.18,dark,"#06111f",.066);
        arch(0,0,.995,3.01,water,mist,.16);
        arch(0,0,.854,2.86,dark,gold,.028);
        if (locked) {
          arch(0,0,.793,2.72,fade(-2.7,0,water,dark),mist,.02);
          for(let i=-3;i<=3;i++) stroke(i*.21,-2.55+Math.abs(i)*.186,i*.21,0,water,.047);
          for(const k of [-1,1])stroke(-.78,-1+k*.53,.78,-1-k*.53,gold+"99",.038);
        } else {
          arch(0,0,.776,2.74,fade(-2.7,0,dark,water,tone,tone+"79"),tone,.036);
          // A second shore at the end of the steps. One lamp answers in
          // the open air. Its twin disappears behind the fold of a curtain.
          const veil=map.id==="zero" && door.index===1;
          const lampY=veil?-.78:-1.01;
          for(const k of [-1,1]){
            shape([k*.72,-.51,k*.72,-1.42,k*.28,-.84,k*.12,-.65,0,-.64],water+"74");
            by(k*.285-.012,-1.19,.024,.58,dark+"a3");
            by(k*.306-.011,-1.24,.055,.08,tone+"a9");
          }
          if(veil) {
            shape([-.42,-1.63,.42,-1.63,.36,-.67,.14,-.87,-.18,-.92,-.41,-.74],fade(-1.63,-.65,dark,water));
            for(let j=-2;j<=2;j++) stroke(j*.135,-1.49,j*.124,-.95+.026*j*j,mist+"a8",.021);
          }
          halo(0,lampY,.56,tone,.82);
          stroke(0,-1.55,0,lampY,tone,.012);
          oval(0,lampY,.094,.145,"#fffee7",tone,.021);
          by(-.13,lampY-.13,.26,.031,dark);
          by(-.085,lampY+.105,.17,.028,dark+"89");
          if(map.id==="zero" && !veil){
            for(const r of [.16,.245])oval(0,-.651,r,r*.28,null,"#fffae2",.016);
          }
          for(let j=0;j<12;j++) {
            const d=(j+1)/12;
            by(-d*.72,-.64+d*d*.63,1.44*d,d*.056,"#061b2fa8");
            by(-d*.72,-.65+d*d*.63,1.44*d,d*.017,"#fffee7bc");
          }
          for(const k of [-1,1]) {
            shape([k*.78,0,k*.78,-1.97,k*.44,-1.58,k*.44,-.38],water+"d9");
            stroke(k*.44,-1.58,k*.44,-.38,tone,.033);
            stroke(k*.32,-1.29,k*.32,-.46,tone+"99",.02);
          }
          halo(0,-.54,.81,tone,.44);
        }
        for(const k of [-1,1]){
          by(k*.997-.205,-1.93,.41,1.94,dark);
          by(k*.997-.102,-1.93,.19,1.91,water);
          by(k*.972-.07,-1.92,.025,1.91,mist);
          by(k*.835-.022,-1.87,.043,1.73,fade(-1.87,-.14,tone+"00",tone+"cc",tone+"26"));
          for(let j=0;j<6;j++) {
            by(k*.998-.2,-1.63+j*.24,.4,.021,dark);
            by(k*.998-.2,-1.609+j*.24,.4,.012,mist+"a0");
          }
          by(k*.997-.255,-1.865,.51,.16,mist);
          by(k*.997-.27,-1.78,.54,.045,gold);
          by(k*.997-.25,-.26,.5,.26,water);
          for(let j=0;j<6;j++){
            const a=j*pi/12;
            stroke(k*.89*cos(a),-1.71-.98*sin(a),k*1.12*cos(a),-1.71-1.28*sin(a),dark,.052);
          }
          lamp(k*1.18,.08,.61,locked?mist:tone);
          stroke(k*1.13,-1.78,k*1.13,-1.18,gold+"97",.011);
          glint(k*1.13,-1.17,.059,gold);
        }
        shape([-.09,-2.91,0,-3.38,.09,-2.91,0,-2.61],gold,dark,.022);
        stroke(0,-2.76,0,-2.23,gold,.015);
      }
      oval(0,-1.9,.393,.393,dark,tone,.037);
      oval(0,-1.9,.32,.32,null,tone+"99",.009);
      c.translate(0,-1.9);
      gateGlyph(door.glyph,tone,locked);   // 札と同じ印。並びではなく、道で決まる
      c.restore();
    }
    function gateGlyph(index,tone,locked=false) {
      if (locked) {
        oval(0,-.048,.092,.116,null,gold,.031);by(-.13,-.03,.26,.171,gold);
      } else if (index===0) {
        glint(0,0,.171,tone);
      } else if (index===1) {
        oval(0,0,.17,.17,tone);oval(.062,-.055,.15,.15,dark);
      } else if (index===2) {
        for(let k=-1;k<=1;k++) shape([-.19,k*.1,.03,k*.1-.052,.19,k*.1],null,tone,.035);
      } else if (index===3) {
        shape([-.2,.147,0,-.18,.21,.147,-.2,.147],null,tone,.036);
      } else {
        for(const k of [-1,1]) oval(k*.096,0,.099,.163,null,tone,.029);
      }
    }
    // The glass in the doorway paints the threshold and the traveller.
    // The last breath of light uses the existing choice beat, with no delay
    // or timer of its own. A sealed gate never throws an open beam.
    function threshold(index,t) {
      const {x,y}=screen(map.gates[index]),d=doors[index],s=gateSize();
      const tone=d.color;
      if(d.locked) {
        oval(x,y,unit,unit*.34,null,tone+"89",1);
        return;
      }
      const crossing=map.departure && !still ? clamp01((t-map.departure.at)/.14) : 0;
      const pulse=still?0:.5+.5*sin(3*t);
      c.save();c.translate(x,y);c.scale(s,s);
      const source=-.65*rise/s;
      const pool=.99+pulse*.045+crossing*.42;
      halo(0,source-.91,1.68+crossing*.44,tone,.3+.22*crossing);
      shape([-.45,source-1.21,.45,source-1.21,1.46,.83,-1.46,.83],
        fade(source-1.21,.83,tone+"00",tone+"a4",tone+"00"));
      for(const side of [-1,1]) {
        shape([side*.43,source-1.1,side*.47,source-1.08,side*1.18,.57,side*.98,.56],
          fade(source-1.1,.57,tone+"09",tone+"ab",tone+"00"));
      }
      oval(0,0,pool*1.21,.43*pool,tone+"28",tone+"c6",.037);
      oval(0,0,pool*.96,.32*pool,null,tone+"76",.023);
      for(let i=0;i<9;i++) {
        const f=(i*.618+t*.44)%1, side=i%2 ? 1:-1;
        const u=side*(.95-.56*f+.07*sin(i+t))*(1-crossing*.44);
        c.globalAlpha=sin(pi*f);
        glint(u,.17-1.96*f-crossing*.33,.035+.016*(i%3),tone);
      }
      c.restore();
    }
    // Only the last door's reflected emblem is left on the arrival stone.
    // This belongs to a single view, never to a save or a memory question.
    function landing(t) {
      const {glyph,color,at}=map.arrival;
      const p=screen(map.spawn);
      const progress=still?1:clamp01((t-at)/1.48);
      const wave=1-(1-progress)**3;
      c.save();c.translate(p.x,p.y);c.scale(unit,rise);
      if(progress<1) {
        const r=.36+wave*1.64;
        c.globalAlpha=1-progress;
        oval(0,0,r,r,color+"16",color,.05);
        oval(0,0,r*.86,r*.86,null,color+"a9",.022);
      }
      c.globalAlpha=.86-.4*progress;
      halo(0,.41,1.9,color,.69);
      for(const s of [1,-1]){
        c.beginPath();c.arc(0,0,1.18,pi*(s*.105+.5),pi*(s*.46+.5),s<0);
        finish(null,color,.042);
        oval(s*1.165,.15,.052,.052,color);
      }
      c.globalAlpha=1;
      c.translate(0,1.04);
      c.scale(1.42,Math.min(2.2,unit/rise*1.08));
      oval(0,0,.287,.287,dark,color+"ae",.026);
      halo(0,0,.5,color,.44-.34*progress);
      gateGlyph(glyph,color);
      c.restore();
    }
    function bough(x,y,size,flip) {
      c.save();c.translate(x,y);c.scale(size*flip,size);
      const leaf=map.style==="park"?"#db97ac":moss;
      function branch(X,Y,a,r,depth) {
        const u=X+r*cos(a),v=Y+r*sin(a);
        stroke(X,Y,u,v,dark,r*.164);
        stroke(X-.014,Y,u-.014,v,mist+"86",r*.034);
        if(depth){
          branch(u,v,a-.29-rnd(.38),r*(.7+rnd(.14)),depth-1);
          branch(u,v,a+.22+rnd(.46),r*(.66+rnd(.17)),depth-1);
        } else {
          oval(u,v,.31,.144,dark);
          for(let k=0;k<22;k++) oval(u+rnd(.58)-.29,v-rnd(.21),.037+rnd(.048),rnd(.057)+.025,k%4?leaf+"a0":moon+"69");
          if(rnd(1)>.58){
            const leg=.17+rnd(.61);
            stroke(u,v,u,v+leg,leaf,.015);
            glint(u,v+leg,.041,gold);
          }
        }
      }
      branch(0,0,-1.75,.86,4);
      for(let i=0;i<5;i++) stroke(0,-.26,rnd(.89)-.36,.028,dark,.061);
      c.restore();
    }
    function landmark(X,Y,scale,k) {
      c.save();c.translate(X,Y);c.scale(scale,scale);
      const st=map.style;
      if(st==="moss" || st==="park" || st==="dawn" || st==="rain" && k<0) {
        bough(.05,0,1.18,k);
        if(st==="park"){
          for(const x of [-.55,.55]) stroke(x,0,x,-1.78,dark,.072);
          stroke(-.61,-1.8,.61,-1.8,gold,.06);
          for(const x of [-.27,.27]) stroke(x,-1.8,x+.1,-.39,gold,.016);
          stroke(-.22,-.39,.43,-.39,gold,.069);
        }
      } else if(st==="orbit" || st==="bell" || st==="eclipse") {
        stroke(0,.05,0,-2.93,dark,.15);
        for(let j=0;j<3;j++) {
          oval(0,-1.66,1.11,.38+j*.165,null,gold+"b7",.032,j-1);
        }
        if(st==="bell") {
          shape([-.48,-1.17,-.28,-1.5,-.21,-2.19,0,-2.43,.21,-2.19,.28,-1.5,.48,-1.17],water,gold,.036);
          oval(0,-1.12,.092,.16,gold);
        } else {
          halo(0,-1.66,.98,moon,.58);
          glint(0,-1.66,.256,moon);
        }
      } else if(st==="ice" || st==="prism" || st==="ember") {
        for(let j=0;j<7;j++){
          const x=(j-3)*.25,t=-(.66+rnd(1.3)+.46*(3-Math.abs(j-3)));
          shape([x-.2,0,x-.28,t*.79,x*1.65,t,x+.31,t*.66,x+.16,0],fade(t,0,moon,water,dark),mist,.017);
          shape([x*1.65,t,x+.31,t*.66,x+.16,0],dark+"72");
          if(st==="ember")halo(x,t,.66,gold,.5);
        }
      } else {
        // Two signal masts still operating at the submerged landing.
        for(let i=0;i<2;i++){
          const x=i ? .7:0,t=i?-1.93:-2.9;
          by(x-.15,t,.31,-t,dark);by(x-.13,t,.025,-t,mist);
          by(x-.236,t,.47,.11,water);lamp(x,t,.43,gold);
          stroke(x,t+.31,x+1,t+.31,dark,.055);
          stroke(x+.87,t+.31,x+.87,t+.84,gold,.017);
          halo(x+.87,t+.87,.42,gold,.58);
          oval(x+.87,t+.87,.065,.113,gold);
          shape([x+.15,t+.38,x+.63,t+.38,x+.63,t+1.45,x+.34,t+1.27,x+.15,t+1.38],i?mist:"#bf614a");
        }
      }
      c.restore();
    }
    function masonry() {
      random=mulberry32(map.seed^0x93da);
      ox=unit*13.5;oy=rise*9+unit*4.5;
      fit(stone,2*ox,oy+rise*9,ratio);
      c.translate(ox,oy);
      for(const k of [-1,1]) {
        const x=k*(doors.length>3?10.66:8.34)*unit,y=-6.25*rise;
        oval(x,y,unit*1.83,unit*.27,dark);
        if(!plain)landmark(x,y,unit*1.14,k);
        for(let j=0;j<8;j++)slab(x+(rnd(2)-1)*unit,y,unit*(.18+rnd(.38)),mist);
      }
      pavement();
      planting();
      map.gates.forEach((p,i)=>portal(p,i,doors[i]));
    }
    // B の並行路。選ばなかった私が、同じ歩幅で向こう岸を行く。こちらが右へ寄れば、向こうは左へ寄る。
    function across(p,time,x,y,size) {
      const at=screen(p);
      c.save();c.globalAlpha=.7;c.translate(x,y);c.scale(size,size);c.translate(-at.x,-at.y);
      traveler({...p,facing:-p.facing},time);
      c.restore();
    }
    // 旅人。kin は岸で待っていた人（同じ頭巾。色と背丈がちがい、灯は持たない）。
    const RED=["#6e2438","#ce4934","#ff9343","#ffb956","#df5337","#702438"], MOONLIT=["#17334c","#2b7088","#79cfcf","#b9f3e4","#3f93a6","#1d4460"];
    const SOAKED=["#35152a","#7c2b31","#a9523a","#b9793f","#8b3633","#43182b"];   // 雨に濡れた、もうひとりの私
    function traveler(p,time) {
      const {x,y}=screen(p), dye=p.soaked ? SOAKED : p.kin ? MOONLIT : RED;
      const a=p.stride, stride=sin(a)*p.walk, lift=Math.abs(stride);
      const face=p.facing, profile=Math.abs(p.dirX), back=p.dirY<-.24;
      const breeze=sin(time*2.6)*.03+stride*.057;
      c.save();c.translate(x,y);
      const size=Math.max(26,unit*1.055)*(p.kin||1);
      c.scale(face*size,size);c.lineCap="round";
      oval(0,0,.47,.135,"#020714aa");
      if(!p.kin)oval(.49,-.04,.51,.175,"#ffd78425");
      for(const leg of [-1,1]){
        const u=leg*(.109+profile*stride*.17);
        const v=-.09-Math.max(0,leg*stride)*.155;
        stroke(leg*.104,-.45,u,v,"#180f1e",.14);
        oval(u+profile*.033,v+.034,.095,.062,"#171524");
        stroke(u-.035,v-.07,u+.046,v-.07,"#d6a473",.032);
      }
      c.translate(0,-.044*lift);
      const tail=breeze*1.72-.12*p.walk;
      c.beginPath();c.moveTo(-.05,-.95);
      c.bezierCurveTo(-.38,-1.05,-.42+tail,-.54,-.82+tail,-.78+tail);
      c.quadraticCurveTo(-.75+tail,-.63+tail,-.67+tail,-.61+tail);
      c.lineTo(-.81+tail,-.57+tail);c.quadraticCurveTo(-.58,-.4,-.1,-.86);
      finish("#e6ab54","#4a2333",.016);
      const arm=.43+.046*stride;
      if(map.knot && map.id==="A") {
        // A light thread rises from the lantern. It slackens as the
        // traveller comes to a stop. No extra animation clock or target.
        const float=still?0:sin(time*2.6)*.073;
        const sx=.77+float-.14*p.walk,sy=-1.36+float+.076*stride;
        c.beginPath();c.moveTo(arm,-.67);
        c.quadraticCurveTo(.92+float,-.68+.15*p.walk,sx,sy);
        finish(null,"#ffb789",.041);
        halo(sx,sy,.58,"#ff9566",.79);
        oval(sx,sy,.21,.21,"#452c3a","#ffd488",.035);
        glint(sx,sy,.18,"#fff4b3");
      }
      stroke(.152,-.85,arm,-.684,"#542535",.144);
      oval(arm,-.696,.067,.077,"#ffd49a");
      if(!p.kin) {
        c.save();c.translate(arm,-.68);c.rotate(breeze*1.6);
        oval(0,.099,.068,.103,null,"#f6c880",.022);
        halo(0,.296,.67,"#ffac42",.64);
        oval(0,.284,.115,.155,"#fff5ac","#8b4323",.021);
        by(-.108,.134,.216,.04,"#b67c4c");by(-.103,.396,.206,.034,"#794530");
        glint(0,.28,.064,"#ffffed");c.restore();
      }
      const coat=c.createLinearGradient(-.36,-.56,.34,-.2);
      coat.addColorStop(0,dye[0]);coat.addColorStop(.46,dye[1]);coat.addColorStop(1,dye[2]);
      c.beginPath();c.moveTo(-.17,-.92);
      c.quadraticCurveTo(-.28,-.75,-.388+breeze,-.277);
      c.quadraticCurveTo(0,-.086,.35+breeze,-.284);
      c.quadraticCurveTo(.229,-.86,.145,-.92);finish(coat,"#321c2a",.035);
      c.beginPath();c.moveTo(-.34+breeze,-.318);c.quadraticCurveTo(0,-.167,.316+breeze,-.319);finish(null,"#ffce79",.025);
      shape([0,-.89,-.124,-.246,.083,-.209],"#58233860");
      glint(0,-.574,.084,"#ffda83");
      // A hood with a single sewn brass pin. The eyes turn out of view as the traveler walks away.
      oval(-.018,-1.124,.346,.371,fade(-1.52,-.74,dye[3],dye[4],dye[5]),"#311b30",.028);
      if(!back) {
        const dx=.054+profile*.13;
        oval(dx,-1.071,.261-profile*.049,.251,"#382237","#ffc26d",.022);
        for(const side of [-1,1]){
          if(profile>.83&&side===1)continue;
          oval(dx+side*.1+profile*.094,-1.075,.025,.056,"#fff1ad");
        }
      } else {
        c.beginPath();c.moveTo(-.023,-1.47);c.quadraticCurveTo(.121,-1.11,-.024,-.81);
        finish(null,dye[5],.02);glint(-.133,-1.172,.054,"#ffe484");
      }
      oval(-.244,-1.322,.052,.052,gold,"#753339",.017);
      c.beginPath();c.moveTo(-.252,-1.31);
      c.quadraticCurveTo(-.531,-1.38,-.48+breeze,-1.655);
      c.quadraticCurveTo(-.24,-1.535,-.252,-1.31);finish(moon,"#173548",.014);
      stroke(-.25,-1.32,-.442+breeze,-1.56,"#fff4d0",.012);
      oval(0,-.84,.282,.064,"#ffbc59");
      c.restore();
    }
    function whale(t,call,off) {
      // The great fish follows the last three lights. Body, flukes and flippers
      // move at different phases; the small lights drift in its wake.
      // E90: 歌い終えると空の左へ退いて、月と門をあける。
      const away=still ? 1:1-call, S=Math.min(w/7,h/4.7)*(.54+call*.46);
      c.save();c.translate(w*(.51-.28*away+sin(.23*t)*(.165-.12*away))+off,h*(.209+.011*sin(t*.78)));
      c.scale(S,S);c.rotate(-.06+.035*cos(t*.76));
      c.globalAlpha=.82+call*.18;
      halo(0,0,1.91,moon,.45);
      starWhale(t,dark,water,mist,moon,gold);
      c.restore();
    }
    // A particular object gives the line that the memory gates may recall.
    // Foreshorten the pedestal on shallow projections, keeping it on its
    // own island. Its upper point is also the touch target and label limit.
    function pedestal() {
      const spot=screen(map.relic);
      spot.size=Math.min(unit,Math.max(16,rise*1.8));
      // Use the front of the same platform when looking across a low bridge.
      spot.y+=Math.min(.9*rise,Math.max(0,unit*.75-rise)*2);
      return spot;
    }
    function keepsake(t,hunt) {
      const r=map.relic;
      if(!r)return;
      const {x,y,size}=pedestal();
      if(x<-unit*2 || x>w+unit*2)return;
      const lit=hunt.seen.has(map.id), color=lit?moon:"#ffdf8e";
      const age=t-(map.answeredAt ?? -9),bloom=age>=0 && age<3?Math.sin(age*pi/3):0;
      const phase=still?0:t;
      c.save();c.translate(x,y);c.scale(size,size);
      oval(0,.04,.76,.16,"#041122b0",color+"72",.017);
      halo(0,-.58,1.16+bloom*.35,color,.21+bloom*.55);
      switch(r.kind) {
        case "swing": {
          // 風もないのに、座板だけがゆっくり揺れている。触れると大きく。
          const sway=bloom*Math.cos(age*5)*.56+(still ? .16:.17*sin(phase*1.6));
          const v=-1.57+1.153*Math.cos(sway);
          for (const side of [-1,1]){
            stroke(side*.86,0,side*.66,-1.59,"#16273c",.15);
            stroke(side*.84,0,side*.64,-1.59,"#8fb3c6",.05);
          }
          stroke(-.79,-1.57,.79,-1.57,"#16273c",.15);stroke(-.77,-1.58,.77,-1.58,gold,.07);
          for(const k of [-1,1])stroke(k*.34,-1.53,k*.34+sway,v,"#e9e2cf",.045);
          shape([-.45+sway,v-.03,.45+sway,v-.03,.39+sway,v+.13,-.39+sway,v+.13],"#d98b4c","#2a1c22",.032);
          stroke(-.41+sway,v-.01,.41+sway,v-.01,"#ffdba0",.028);
          break;
        }
        case "tree": {
          stroke(0,.03,.03,-1.1,"#573b2e",.135);
          for(let i=0;i<9;i++){
            const k=(i-4)/5,v=-1.37+.5*Math.abs(k);
            stroke(0,-.33,k,v,gold,.031);
            oval(k,v,.245,.193,i%2?moss:water,moon,.023);
            const z=(phase*.79+i*.21)%1;
            stroke(k,v+z*.71,k,v+z*.71+.103,moon,.028);
          }
          break;
        }
        case "grain":
        case "fire": {
          shape([-.67,-.57,.67,-.57,.32,-.18,.22,-.17,.22,-.1,.44,0,-.44,0,-.22,-.1,-.22,-.17,-.32,-.18],water,color,.037);
          oval(0,-.575,.67,.127,mist,color,.036);
          if(r.kind==="fire") {
            halo(0,-.89,1.01,"#ff841e",.74);
            for(let j=-1;j<=1;j++){
              const x=j*.237;
              const top=-1.57+.32*Math.abs(j)+.097*sin(phase*5+j*2);
              c.beginPath();c.moveTo(x,-.56);
              c.bezierCurveTo(x-.43,-.65,x-.06,-1.13,x-.07,top);
              c.quadraticCurveTo(x+.45,-.64,x,-.56);finish(j?"#ff9c43":"#ffdc74");
            }
          } else {
            for(let i=0;i<5;i++){
              const a=i*2.41;
              const u=cos(a)*.334,v=-.68-((phase*.2+i*.29)%1)*.53;
              oval(u,v,.038,.038,null,moon,.02);
            }
            oval(0,-1,.14,.14,"#fff3b7",gold,.022);
          }
          break;
        }
        case "key":
          c.save();c.translate(0,-.73);c.rotate(-.54+.15*bloom);
          oval(0,-.38,.255,.255,water,gold,.071);
          stroke(0,-.11,0,.65,gold,.086);stroke(0,.42,.126,.42,gold,.072);stroke(0,.57,.21,.57,gold,.081);
          c.restore();break;
        case "other":
          arch(0,0,.523,1.69,fade(-1.64,0,moon,water),gold,.062);
          oval(0,-.908,.22,.257,dark);
          shape([0,-.9,-.345,-.14,.345,-.14],dark);
          glint(.09,-.918,.047,gold);
          break;
        case "bell":
          shape([-.6,-.39,-.39,-.61,-.23,-1.26,0,-1.39,.23,-1.26,.39,-.61,.6,-.39],water,gold,.053);
          stroke(-.36,-.65,.36,-.66,gold,.046);
          oval(.23*bloom,-.262,.112,.134,gold);break;
        case "shard":
        case "ice":
          for(let j=-1;j<=1;j++){
            const x=j*.34,v=-1.61+.5*Math.abs(j);
            shape([x,0,x-.232,-.57,x*1.5,v,x+.22,-.44],fade(v,0,moon,mist,dark),moon,.023);
            shape([x*1.5,v,x+.22,-.44,x,0],water+"9a");
          }
          break;
        default: {
          c.save();c.translate(0,-.72);
          if(r.kind==="helm") {
            c.rotate(bloom*1.84);
            for(let i=0;i<8;i++){c.rotate(pi/4);stroke(0,0,0,-.807,gold,.05);}
            oval(0,0,.606,.606,null,gold,.073);
          } else if(r.kind==="moon"){
            oval(0,0,.54,.54,"#ffe7ac");
            oval(.13,-.072,.43,.43,water);
            for(let i=0;i<8;i++)glint(cos(i*pi/4)*.703,sin(i*pi/4)*.703,.062,gold);
          } else {
            // 錆びた糸の糸巻き。ほどけた端が、誰かに引かれるように揺れる。
            const rust="#b5452d", pull=.07*sin(phase*1.4)+bloom*.2;
            oval(0,.62,.47,.13,"#7a4a31","#e9b678",.026);
            shape([-.35,-.3,.35,-.3,.35,.54,-.35,.54],rust);oval(0,.54,.35,.09,rust);
            for(let i=0;i<7;i++)stroke(-.35,-.2+i*.115,.35,-.13+i*.115,i%2?"#e78058":"#7d2a1e",.03);
            oval(0,-.32,.47,.135,"#a3653f","#f3c88a",.026);oval(0,-.335,.11,.036,"#2a1714");
            c.beginPath();c.moveTo(.35,.2);c.bezierCurveTo(.92,.16,.58,.7,1.02,.56-pull);finish(null,lit?"#ffb08c":"#ec7f57",.042);
          }
          if(r.kind==="wire")glint(1.02,.56-.07*sin(phase*1.4)-bloom*.2,.12,"#ffe2ac");
          else glint(0,0,.205,"#fffac8");
          c.restore();
        }
      }
      if(!lit||bloom>0){
        const Y=-1.79+.086*cos(phase*2);
        glint(0,Y,.116,"#ffe79d");halo(0,Y,.437,gold,.6);
      }
      c.restore();
    }
    // E90: 話に出てくる物を、降り立つ岸にひとつだけ置く。光の印は付けない（触れて残る記憶とは別）。
    function fixture(time,under) {
      const p=map.aside;
      if(p.kind==="desk")return deskside(time,under);
      if(p.kind==="door")return doorway(time);
      const {x,y}=screen(p), s=Math.max(26,unit*1.055), stone="#36525e", line="#0c202d";
      c.save();c.translate(x,y);c.scale(s,s);
      if(p.kind==="bowl") {
        // 一滴落ちて、輪がひろがり、少し遅れて葉が揺れる。
        const beat=still ? 3:time%3.6, sway=beat>1&&beat<2.2 ? sin((beat-1)*11)*(2.2-beat)*.32:0;
        oval(.05,.02,.6,.15,"#020714b0");
        stroke(.2,.03,.72,.24,line,.13);stroke(.22,.02,.7,.22,moon+"90",.022);
        shape([-.5,-.46,.5,-.46,.33,-.02,-.33,-.02],stone,line,.032);
        oval(0,-.47,.54,.17,"#5a7a84",line,.03);oval(0,-.465,.44,.122,"#0c2a3d");
        oval(-.05,-.46,.16,.04,moon+"e0");
        if(beat<.5)oval(0,-1.95+1.46*(beat/.5)**2,.032,.062,moon);
        else if(beat<1.7){c.globalAlpha=(1.7-beat)/1.2;oval(0,-.465,.08+.29*(beat-.5),.024+.08*(beat-.5),null,moon,.02);c.globalAlpha=1;}
        oval(.8,.2,.18,.075,moss,"#dff0b0",.016,.35+sway);
      } else if(p.kind==="grate") {
        oval(-.02,.05,.86,.18,"#0f3a44",moon+"70",.016);
        shape([-.56,0,-.56,-.86,.56,-.86,.56,0],stone,line,.032);
        shape([-.38,0,-.38,-.68,.38,-.68,.38,0],"#06131d");
        for(let i=0;i<5;i++)stroke(-.28+i*.14,-.68,-.28+i*.14,0,"#93a5ab",.036);
        oval(-.03,-.25,.29,.135,"#c98a4a","#472819",.022,-.36);stroke(-.28,-.15,.24,-.36,"#472819",.015);
        // 濡れた壁を登っては滑る、小さな虫。
        const z=still ? .5:time*.13%1, up=z<.86 ? z/.86:(1-z)/.14;
        oval(.47,-.1-.62*up,.032,.044,"#f1d489",line,.012);
      } else {
        oval(.03,.02,.52,.14,"#020714b0");oval(0,-.05,.47,.13,stone,line,.028);
        c.beginPath();c.moveTo(.27,-.62);c.bezierCurveTo(.62,-.64,.56,-.22,.2,-.24);finish(null,"#e4ece8",.075);
        shape([-.31,-.72,.31,-.72,.21,-.1,-.21,-.1],"#f1f5f0","#24363f",.024);shape([.08,-.72,.31,-.72,.21,-.1,.06,-.1],"#b9cbcd90");
        oval(0,-.72,.31,.095,"#f1f5f0","#2f78d8",.05);oval(0,-.71,.235,.058,"#114063");
        shape([-.235,-.8,-.175,-.74,-.1,-.81],"#0b2032");   // 縁の欠け
        const lap=still ? 0:.012*sin(time*2.3);
        stroke(-.13,-.71+lap,.12,-.71-lap,moon,.018);
      }
      c.restore();
    }
    // 振り向いた夜だけ、岸に机がひとつある。声を返した夜は、机の下で子どもが膝を抱えている。
    // 灯を隠した夜は、机の下にいるのは私（mine）。横から、大きな人が手をのばす。歩きだすと、机の下から出る。
    function deskside(time,under=true) {
      const m=map.aside, small=m.mine ? under:m.kin<1, {x,y}=screen(m), s=Math.max(26,unit*1.055);
      const [hem,coat,cuff,glow,hood]=m.mine ? ["#4a1c30","#ce4934","#ff9343","#ffb956","#e2603c"]:MOONLIT, breath=still ? 0:.012*sin(time*1.7);
      if(m.kin>1)traveler({x:m.x+(m.mine ? 1.42:.12),y:m.y-(m.mine ? .1:.62),dirX:0,dirY:0,facing:-1,walk:0,stride:0,kin:m.kin},time);
      c.save();c.translate(x,y);c.scale(s,s);
      oval(0,.03,.86,.16,"#020714b0");
      for(const k of [-1,1])stroke(k*.66,-.92,k*.7,0,"#33201f",.1);
      if(small) {
        halo(0,-.42,.9,glow,.34);
        oval(.02,-.17,.37,.2,hem);
        shape([-.33,-.12,-.25,-.52,.2,-.54,.33,-.12],coat,hem,.03);
        for(const k of [-1,1])oval(k*.15+.02,-.27+breath,.13,.16,cuff,hem,.024);
        stroke(-.27,-.3,.29,-.27,hem,.1);
        oval(-.02,-.63+breath,.25,.25,hood,hem,.026);
        oval(-.05,-.6+breath,.175,.17,"#1b2338",glow,.018);
        for(const k of [-1,1])oval(-.06+k*.07,-.605+breath,.02,.042,"#fff1ad");
      }
      for(const k of [0,1])oval((small ? .4:-.1)+k*.16,.03+k*.02,.088,.052,"#e0673f","#351b22",.02);   // 揃えて脱いだ、小さな靴
      shape([-.84,-1,.8,-1,.88,-.86,-.9,-.86],"#8a5537","#e9b678",.022);
      by(-.9,-.87,1.78,.075,"#5d3527");
      halo(.42,-1.18,.62,moon,.62);
      shape([.2,-1,.24,-1.36,.7,-1.36,.68,-1],"#10243a",moon,.026);
      stroke(.31,-1.2,.58,-1.2,moon,.028);   // 消したはずの一行
      c.restore();
    }
    // 鍵を回した夜だけ、開いた戸が岸に残る。向こうは雨で、いまの私がこちらを向いて立っている。
    function doorway(time) {
      const m=map.aside, {x,y}=screen(m), s=Math.max(26,unit*1.055), wood="#1b2536", edge="#e9b678", top=-1.98;
      c.save();c.translate(x,y);c.scale(s,s);
      oval(.02,.05,.96,.19,"#020714b8");halo(0,-.7,1.7,gold,.34);
      c.save();c.beginPath();c.rect(-.62,top,1.24,1.98);c.clip();
      by(-.62,top,1.24,1.98,fade(top,0,"#0a1730","#1f4263","#0f2539"));
      halo(-.16,-.5,.95,moon,.32);
      c.save();c.scale(1/s,1/s);c.translate(-x,-y);
      traveler({x:m.x-.17,y:m.y-.16,dirX:0,dirY:1,facing:-1,walk:0,stride:0,kin:.98,soaked:true},time+.7);
      c.restore();
      for(let i=0;i<34;i++) {
        const u=((i*.618)%1)*1.3-.65, v=still ? (i*.377)%1:(i*.377+time*(.9+(i%5)*.09))%1;
        stroke(u,top+v*2,u-.045,top+v*2+.2,moon+(i%3?"66":"b0"),.013);
      }
      // 引ききっていない、すりガラスの戸。
      by(.28,top,.36,1.98,fade(top,0,"#fff0c4",gold,"#a8694c"));
      for(const u of [.28,.46,.62])stroke(u,top,u,0,wood,.045);
      for(const v of [-1.5,-.98,-.5])stroke(.28,v,.62,v,wood,.04);
      oval(.34,-.86,.028,.07,wood);
      c.restore();
      stroke(-.66,top-.02,-.66,.02,wood,.12);stroke(.66,top-.02,.66,.02,wood,.12);
      stroke(-.6,top,-.6,0,edge+"b0",.018);
      by(-.8,.0,1.6,.075,"#5d3527");by(-.8,-.005,1.6,.022,edge);
      shape([-1.02,top-.03,-.78,top-.3,.78,top-.3,1.02,top-.03],"#24405a",moon+"a8",.024);
      for(let i=-4;i<=4;i++)stroke(i*.165,top-.29,i*.212,top-.04,dark,.02);
      by(-1.02,top-.045,2.04,.055,wood);
      oval(-.2,.1,.36,.055,"#7fd0e045");   // 敷居を越えてきた雨
      c.restore();
    }
    function screen(p) { return {x:camX+p.x*unit,y:camY+p.y*rise}; }
    function ground(x,y) { return {x:(x-camX)/unit,y:(y-camY)/rise}; }
    // E90　結末の岸。門も印も置かない。通ってきた道の稜線と、向かう光と、足もとだけを描く。
    // The picture keeps to the top of a tall screen, down to "cut", and to
    // the left of a wide one. The words of the ending take the rest.
    let brim=0,wide=false;
    // 高さの無い枠では、稜線を並べる手がいつまでも進まない。描かずに、静止画へ譲る。
    const roomFor=(cut)=>{ if(!wide && !(cut>8))throw Error("no room for the picture"); };
    function settle(size,cut) {
      if(size)[w,h]=size;
      wide=w>h*1.12;
      roomFor(cut);
      brim=wide ? h*.31 : cut*.6;
      unit=wide ? Math.min(h*.078,w*.06,92) : Math.min(cut*.118,w*.125);
      camY=wide ? h*.63 : cut*.865;
      rise=Math.min(unit*.46,(camY-brim)/7.9);
      padX=wide ? w*.19 : 0;
      camX=w/2-padX;
      ratio=size ? 2 : Math.min(window.devicePixelRatio||1,2,2050/Math.max(w,h));
      canvas.width=Math.round(w*ratio);canvas.height=Math.round(h*ratio);
      sky();
      random=mulberry32(map.seed^0x93da);
      ox=unit*4;oy=rise*9+unit*2;
      fit(stone,2*ox,oy+rise*5,ratio);
      c.translate(ox,oy);
      pavement();planting();
    }
    // E90　本文の挿絵。いまいる場所を、門も旅人も入れて一枚におさめる。
    // 言葉の左が空いていれば（横長）そこへ、なければ言葉の上へ。
    function compose(size,cut,left=0) {
      if(size)[w,h]=size;
      wide=left>w*.2;
      roomFor(cut);
      const span=wide ? left:w, foot=wide ? h*.83:cut*.93, tall=wide ? h*.62:cut;
      unit=Math.min(span/([0,13.4,13.4,16.4,19.4,22.4][doors.length]||23),tall*(wide ? .09:.081));
      rise=Math.min(unit*.6,tall*(wide ? .041:.034));
      camY=foot-map.spawn.y*rise;
      brim=foot-10.8*rise-unit*.9;
      padX=wide ? w/2-left/2:0;
      camX=w/2-padX;
      ratio=size ? 2 : Math.min(window.devicePixelRatio||1,2,2050/Math.max(w,h));
      canvas.width=Math.round(w*ratio);canvas.height=Math.round(h*ratio);
      centreY=camY;
      sky();masonry();
    }
    function portrait(t) {
      const time=t===null ? 1.2:t;
      c=use(ctx);
      c.setTransform(ratio,0,0,ratio,0,0);
      c.lineJoin="round";c.lineCap="round";c.globalAlpha=1;
      stampLayer(far,-2*padX,0,w+2*padX,h);
      for(let i=0;i<46;i++){
        const f=((i*.8654)%1)**1.5, y=brim*(1+f*.9)+1;
        by(camX+(((i*.6180339)%1)-.5)*w*(.6+f*.5)+sin(time*.79+i)*6,y,(1.1+cos(i*1.93+time*.7))*unit*(.09+.22*f),.8,i%4?moon+"38":gold+"5a");
      }
      const me={x:map.spawn.x,y:map.spawn.y,dirX:0,dirY:-1,facing:1,walk:0,stride:0};
      if(map.id==="B_other")across({...me,dirY:0},time,camX,brim+unit*.1,.62);
      stampLayer(stone,camX-ox,camY-oy,2*ox,oy+rise*9);
      map.answeredAt=-9;
      keepsake(time,{seen:new Set()});
      doors.forEach((d,i)=>{
        if(!d.lamp)return;
        const at=screen(map.gates[i]);
        paperBoat(c,at.x,at.y-unit*.94,Math.max(9,unit*.66),d.lamp.to,time);
      });
      if(map.aside)fixture(time);
      if(!map.aside?.mine)traveler(me,time);
      rainfall(time,brim*1.2);
      for(let i=0;i<26;i++){
        const x=w*((i*.4353)%1)+9*sin(time*.34+i),y=brim*(.25+1.5*((i*.29853)%1))+7*cos(time*.698+i);
        c.globalAlpha=.4+.32*sin(time*1.4+i);
        if(i%4===0)halo(x,y,5,i%3?gold:moon,.45);
        oval(x,y,1.1,1.1,i%3?gold:moon);
      }
      c.globalAlpha=1;
    }
    function farewell(t) {
      const still=t===null, time=still ? 1.2 : t, core=last==="core";
      c=use(ctx);
      c.setTransform(ratio,0,0,ratio,0,0);
      c.lineJoin="round";c.lineCap="round";c.globalAlpha=1;
      stampLayer(far,-2*padX,0,w+2*padX,h);
      for(let i=0;i<52;i++){
        const f=((i*.8654)%1)**1.7, y=brim*(1+f)+1;
        by(camX+(((i*.6180339)%1)-.5)*w*(.5+f*.5)+sin(time*.79+i)*6,y,(1.1+cos(i*1.93+time*.7))*unit*(.09+.22*f),.8,i%4?moon+"3d":gold+"66");
      }
      if(map.whale) {
        // It keeps to the open sky, clear of the title and of the words.
        const S=wide ? h/10.5 : w/12.5;
        c.save();c.translate((wide ? .115:.185)*w+sin(.23*time)*S*.16,brim*(wide ? .42:.5)+3*sin(time*.78));
        c.scale(S,S);c.rotate(-.06+.035*cos(time*.76));c.globalAlpha=.94;
        starWhale(time,dark,water,mist,moon,gold);
        c.restore();
      }
      stampLayer(stone,camX-ox,camY-oy,2*ox,oy+rise*5);
      // 残した戻り道が、足もとから順に灯る。光の輪は一枚だけ描いて使い回す（毎回描くと、五つで結末がかくつく）。
      if(map.home && !glim) {
        glim=layer();glim.width=glim.height=160;
        c=use(glim.getContext("2d"));halo(80,80,80,gold);c=use(ctx);
      }
      if(map.home)map.stones.slice(1).forEach((m,i)=>{
        const at=screen({x:m.x+(i%2?-.62:.62)*m.r,y:m.y}), s=unit*[.3,.24,.19,.15,.12][i], on=still ? 1:clamp01((time-1.1-i*.62)/.45);
        stroke(at.x,at.y,at.x,at.y-1.5*s,dark,Math.max(1.2,s*.2));
        if(on){const R=4.4*s;c.globalAlpha=.95*on;c.drawImage(glim,at.x-R,at.y-1.7*s-R,2*R,2*R);c.globalAlpha=1;}
        shape([at.x-.5*s,at.y-2.3*s,at.x+.5*s,at.y-2.3*s,at.x+.4*s,at.y-1.3*s,at.x-.4*s,at.y-1.3*s],on>.5 ? "#fff3cb":"#2b3a52",dark,Math.max(.8,s*.12));
        shape([at.x-.72*s,at.y-2.3*s,at.x,at.y-2.75*s,at.x+.72*s,at.y-2.3*s],dark);
      });
      const pose={dirX:0,dirY:-1,walk:0,stride:0};
      // The one who took the other way stands within reach, and does not turn.
      if(map.twin){c.globalAlpha=.42;traveler({...pose,x:-1.02,y:-.5,facing:-1},time+2);c.globalAlpha=1;}
      traveler({...pose,x:map.friend ? -.5:0,y:.1,facing:map.friend ? -1:1},time);
      if(map.friend)traveler({...pose,x:map.friend>1 ? .62:.42,y:.16,facing:-1,kin:map.friend},time+.8);
      for(let i=0;i<34;i++){
        const x=w*((i*.4353)%1)+9*sin(time*.34+i),y=brim*(.2+1.35*((i*.29853)%1))+7*cos(time*.698+i);
        c.globalAlpha=.42+.34*sin(time*1.4+i);
        if(i%4===0)halo(x,y,6,i%3?gold:moon,.5);
        oval(x,y,1.2,1.2,i%3?gold:moon);
      }
      c.globalAlpha=1;
      // The light behind the gate thins into the first frame of the shore.
      const veil=still ? 0:Math.max(0,1-time/1.5);
      if(veil>0){c.globalAlpha=.9*veil*veil;by(0,0,w,h,core ? "#d6ebff":"#ffe6bd");c.globalAlpha=1;}
    }
    function resize() {
      w=canvas.clientWidth;h=canvas.clientHeight;
      if(w<1||h<1)return;
      const chimes=$("hollow-tones").getBoundingClientRect();
      playWidth=chimes.height>chimes.width && chimes.left>w*.5 ? chimes.left-4 : w;
      unit=Hollow.baseUnit(playWidth,h,doors.length);
      rise=Math.min(h*.0305,unit*(doors.length>2 ? 1.02:.85));
      // Reserve two lines of story and the hint, even when the current
      // sentence is short. Only adjust projection on resize, never mid-step.
      const caption=document.querySelector(".hollow-caption").getBoundingClientRect();
      const lineHeight=parseFloat(getComputedStyle($("hollow-line")).lineHeight);
      const hintHeight=parseFloat(getComputedStyle($("hollow-hint")).lineHeight);
      const foot=Math.min(caption.top,caption.bottom-2*lineHeight-hintHeight-5);
      const horizon=h*.515-map.spawn.y*rise;
      const clearance=Math.max(19,Math.min(38,unit*.72));
      rise=Math.min(rise,Math.max(h*.019,(foot-horizon-clearance)/(map.spawn.y+6.35)));
      centreY=horizon+map.spawn.y*rise;
      // Fit names on two lines before falling back to a number. One long
      // fragment must not hide the other memories, especially in English.
      baseUnit=unit;baseRise=rise;
      const wide=Hollow.camera(playWidth,unit,outer,0,Math.abs(map.wells[1].x)+1.92);
      const cap=doors.length<2 ? playWidth-16 : Math.floor(Math.min(playWidth-2*outer*unit-12,
        wide.unit*Math.abs(map.gates[0].x-map.gates[1].x)-4));
      for(const d of doors) {
        const el=d.label;
        el.hidden=false;
        el.removeAttribute("data-short");
        el.style.maxWidth=Math.max(44,cap)+"px";
        el.firstChild.textContent=d.name;
      }
      doors.forEach((d,i)=>{
        const title=d.label.firstChild;
        if(title.offsetHeight<=46 && title.scrollWidth<=title.offsetWidth+1)return;
        title.textContent=d.locked?"◇":String(i+1);
        d.label.setAttribute("data-short","");
      });
      for(const d of doors) {
        d.half=d.label.offsetWidth*.5+6;
        d.hitHalf=d.label.offsetHeight*.5;
        d.textHalf=d.label.firstChild.offsetHeight*.5;
      }
      gateMargin=Math.max(doors[0].half,doors[doors.length-1].half);
      overlays=Array.from(document.querySelectorAll("#hollow header > *"),el=>el.getBoundingClientRect());
      if(playWidth===w && chimes.bottom<h*.5)overlays.push(chimes);
      padX=unit*1.6;
      ratio=Math.min(window.devicePixelRatio||1,2,2050/Math.max(w,h));
      canvas.width=Math.round(w*ratio);canvas.height=Math.round(h*ratio);
      sky();masonry();
    }
    function wake(time) {
      // Thin horizontal strokes suggest reflected light, not a second moving sky.
      for(let i=0;i<68;i++){
        const x=w*((i*.6180339+.13)%1)+sin(time*.79+i)*8;
        const y=h*(.316+.55*((i*.8654)%1)**2);
        by(x,y,(1+cos(i*1.93+time*.7))*unit*.23,.8,i%4?moon+"2b":gold+"56");
      }
      rainfall(time,h);
    }
    // 二重の雨は、向きも色も違うふたつの雨が重なって降る。
    function rainfall(time,H) {
      if(map.style!=="rain" || map.id==="H_reso")return;
      const twice=map.id==="H_other";
      for(let i=0;i<100;i++){
        const u=w*((i*.71+.132)%1),v=H*((i*.131+time*.893)%1);
        stroke(u,v,u-1.5,v+(twice ? 13:8),moon+(twice ? "8c":"4c"),twice ? 1:.81);
        if(twice && i%2){const X=w*((i*.37+.61)%1),Y=H*((i*.217+time*.52)%1);stroke(X,Y,X+5,Y+19,gold+"66",1.1);}
      }
    }
    function lamps(hunt,t,call){
      map.wells.forEach((p,i)=>{
        const spot=screen(p),u=unit;
        if(spot.x<-2*u||spot.x>w+u*2)return;
        const tree=hunt.tones[i].tree, found=hunt.found.includes(i), tone=Inlet.colors[tree];
        const height=found ? .28:1.08+.085*sin(t*1.74+i);
        c.save();c.translate(spot.x,spot.y);
        oval(0,0,u*.38,u*.086,dark+"7b");
        oval(0,0,u*.47,u*.161,null,tone+"ba",1.17);
        halo(0,-height*u,u*(found ? .56:1.14),tone,found ? .38:.65);
        // The low reply reaches the water after the drop, on the same clock
        // as the sound. Render it in the existing frame, not on a timer.
        if (hunt.ring?.well===i) {
          const age=t-hunt.ring.at;
          if(age>=0 && age<1.15) {
            c.globalAlpha=.9*(1-age/1.15);
            const radius=u*(.45+1.41*Math.sqrt(age));
            oval(0,0,radius,radius*.35,null,tone,1.9);
            oval(0,0,radius*.8,radius*.28,null,moon,1.05);
            c.globalAlpha=1;
          }
        }
        for(let j=0;j<6;j++){
          const a=j*tau/6;
          oval(cos(a)*u*.221,sin(a)*u*.082-u*.16,u*.173,u*.081,j%2?water:mist,tone,.7,.62*cos(a));
        }
        c.translate(0,-height*u);
        if (!found) {
          stroke(0,u*.24,0,(height-.18)*u,tone+"bf",1.2);
          oval(0,0,u*.287,u*.287,dark,tone,1.48);
          const z=Math.max(14,u*.399)/24;
          c.scale(z,z);c.translate(-12,-12);
          c.strokeStyle=tone;c.lineWidth=2.0;c.stroke(Inlet.symbol(tree));
        } else glint(0,0,u*(.106+call*.09),tone);
        c.restore();
      });
    }
    // Swim under the bridges, alongside the traveller. The fish is another
    // way to touch an existing well, never a shortcut past a door.
    let swimmer=null;
    function guideKoi(p,hunt,t) {
      swimmer=null;
      const i=hunt.guide;
      if(i<0)return;
      const tree=hunt.tones[i].tree, dest=screen(map.wells[i]);
      const side=i===1 ? -1 : 1;
      const along=i ? clamp01(p.x/map.wells[i].x) : 0;
      const bridge=map.form!==0;
      const start=bridge ? 4.12 : 3.37;
      const x=camX+side*unit*(start+(7.87-start)*along+.17*sin(t*1.8));
      const y=camY+rise*((bridge ? 6.21:5.15)+.14*cos(t*1.8));
      const size=Math.max(12,Math.min(34,unit*.56,bridge ? rise : Infinity));
      if(x<size || x>w-size || y>h*.75)return;
      const curve=GardenPath.current(x,y,dest.x,dest.y,unit*.83*side*(i ? 1 : -1));
      const angle=curve(0).angle+.13*sin(t*2.3);
      const hue=GardenPath.fish[tree].color;
      halo(x,y,size*2.62,hue,.38);
      lightCurrent(c,curve,size*12,t,hue);
      oval(x,y,1.8*size,.85*size,null,hue+"63",1.1,angle);
      paintKoi(c,tree,x,y,angle,size,t*5.1);
      // Side bridges cover the water immediately above the koi.
      const mx=bridge ? x-side*size*1.74 : x, my=bridge ? y : y-size*1.59;
      koiMark(c,tree,mx,my,Math.max(9,size*.63));
      swimmer={x,y,mx,my,size,i};
    }
    // Reserve the full button rectangle, not just the painted part of its
    // sign. On a wide screen the star of a memory can rise to the doorstep.
    function signHeight(d,x,y,raised,star) {
      let ceiling=d.hitHalf+2;
      for (const r of overlays) {
        if(x+d.half>r.left && x-d.half<r.right)ceiling=Math.max(ceiling,r.bottom+d.hitHalf+2);
      }
      const base=y-.65*rise, size=gateSize();
      if(raised) return Math.max(ceiling,base-size*3.42-d.textHalf-5);
      const low=y+unit*.165;
      if(star && Math.abs(star.x-x)<d.half+Math.max(18,unit*.38)) {
        // Keep the name in the arch below its emblem, clear of the spark.
        const below=base-size*1.48+d.textHalf+2;
        const above=star.y-1.9*star.size-d.hitHalf-14;
        return Math.max(ceiling,Math.min(low,Math.max(below,above)));
      }
      return Math.max(ceiling,low);
    }
    // fit() rounds each buffer up to a whole pixel. Do not turn that
    // fraction back into a full-frame resample. A real zoom still scales.
    function stampLayer(layer,x,y,width,height) {
      if (Math.abs(width*ratio-layer.width)<1 && Math.abs(height*ratio-layer.height)<1) {
        c.setTransform(1,0,0,1,0,0);
        c.drawImage(layer,Math.round(ratio*x),Math.round(ratio*y));
        c.setTransform(ratio,0,0,ratio,0,0);
      } else c.drawImage(layer,x,y,width,height);
    }
    function draw(p,hunt,t,near,path,trail,pulse) {
      if(!w||!h)return;
      c=use(ctx);
      c.setTransform(ratio,0,0,ratio,0,0);
      c.lineJoin="round";c.lineCap="round";c.globalAlpha=1;
      const frame=Hollow.camera(playWidth,baseUnit,outer,gateMargin,p.x);
      const zoom=frame.unit/baseUnit;
      unit=frame.unit;rise=baseRise*zoom;
      // Leave room for the vertical chimes, but keep the central doors under
      // the moon as long as both far signs and the traveller still fit.
      camX=Math.min(frame.x+(w-playWidth)/2,playWidth-Math.max(outer*unit+gateMargin,p.x*unit+23));
      camY=centreY+(map.spawn.y-p.y)*rise*.53;
      const shift=-p.x*baseUnit*.119;
      if(dial)dial.x=dial.origin+shift;
      stampLayer(far,-padX+shift,0,w+2*padX,h);
      wake(t);
      if(map.id==="B_other")across(p,t,w/2+shift*.46-(p.x-map.spawn.x)*unit*.42,h*.31+unit*.08,.5);
      if(hunt.found.length===3) whale(t,pulse,shift*.46);
      guideKoi(p,hunt,t);
      stampLayer(stone,camX-ox*zoom,camY-oy*zoom,ox*2*zoom,oy*zoom+rise*9);
      if(map.arrival)landing(t);
      // These dots trace the real path, including any bends around water.
      let start=p;
      for(const stop of path) {
        const n=Math.max(1,Math.floor(Hollow.length(start,stop)/.43));
        for(let j=1;j<=n;j++){
          const d=screen(Hollow.along(start,stop,j/n));
          oval(d.x,d.y,unit*.039,unit*.024,"#fff6afdc");
        }
        start=stop;
      }
      for(const dot of trail){
        const at=screen(dot);
        c.globalAlpha=clamp01(1-(t-dot.t)/.75);
        oval(at.x,at.y,unit*(.08+(t-dot.t)*.355),unit*(.029+(t-dot.t)*.098),null,gold,1.28);
      }
      c.globalAlpha=1;
      if(near>=0)threshold(near,t);
      keepsake(t,hunt);
      lamps(hunt,t,pulse);
      for(let i=0;i<doors.length;i++) {
        if(!doors[i].lamp)continue;
        const at=screen(map.gates[i]);
        paperBoat(c,at.x,at.y-unit*.94,Math.max(10,Math.min(28,unit*.66)),doors[i].lamp.to,t);
      }
      const thing=map.aside, under=!!thing?.mine && Hollow.length(p,map.spawn)<.2, behind=!!thing && (under || thing.kind==="door" || thing.y<=p.y);   // 戸は背が高い。通りかかる私を隠さない
      if(behind)fixture(t,under);
      if(!under)traveler(p,t);
      if(thing && !behind)fixture(t,false);
      for(let i=0;i<44;i++){
        const x=w*((i*.4353)%1)+unit*.38*sin(t*.34+i)+shift*.55;
        const y=h*(.235+.54*((i*.29853)%1))+.32*unit*cos(t*.698+i);
        const tint=i%3?gold:moon;
        c.globalAlpha=.46+.36*sin(t*1.77+i);
        if(i%4===0)halo(x,y,6,tint,.48);
        oval(x,y,1.17,1.12,tint);
      }
      c.globalAlpha=1;
      let offscreen=false;
      const relic=map.relic && pedestal();
      doors.forEach((d,i)=>{
        const at=screen(map.gates[i]);
        const selected=i===near;
        const el=d.label;
        const edge=d.half, x=Math.min(playWidth-edge,Math.max(edge,at.x));
        const foot=screen(p), size=Math.max(unit,26);
        const low=at.y+unit*.165;
        const inFront=Math.abs(foot.x-x)<edge+size*.49 && foot.y>low-19 && foot.y<low+size*1.81+19;
        const anchor=signHeight(d,x,at.y,selected||inFront,relic);
        const transform="translate3d("+x.toFixed(1)+"px,"+anchor.toFixed(1)+"px,0) translate(-50%,-50%)";
        if(d.transform!==transform)el.style.transform=d.transform=transform;
        const hidden=Math.abs(at.x-x)>Math.min(edge,unit*.76) || anchor<24 || anchor>h-27;
        if(hidden)offscreen=true;
        if(el.hidden!==hidden)el.hidden=hidden;
      });
      if(!still)passage(p,t);
      return offscreen;
    }
    // E90　門をくぐる。闇は選んだ門のまわりから閉じ、次の部屋では旅人の足もとから開く。
    function passage(p,t) {
      const out=map.departure, into=map.arrival;
      const shut=out ? clamp01((t-out.at)/.14) : into ? 1-clamp01((t-into.at)/.85) : 0;
      if(shut<=0)return;
      const at=screen(out ? map.gates[out.index]:p), tone=(out||into).color;
      const y=at.y-unit*(out ? 1.3:.7), far=Math.hypot(w,h)*1.25;
      const r=unit*1.9+(far-unit*1.9)*(out ? (1-shut)**1.5 : (1-shut)**2.2);
      const veil=c.createRadialGradient(at.x,y,r*.5,at.x,y,r);
      veil.addColorStop(0,"#03091700");veil.addColorStop(.7,tone+"26");
      veil.addColorStop(.86,"#07132af0");veil.addColorStop(1,"#030917");
      by(0,0,w,h,veil);
    }
    function hit(x,y) {
      if(map.relic) {
        const r=pedestal();
        if(Math.abs(x-r.x)<Math.max(22,r.size*.93) && y>r.y-Math.max(36,2.15*r.size) && y<r.y+Math.max(10,.27*r.size))
          return {kind:"relic"};
      }
      const threshold=Math.max(22,unit*1.5);
      for(let i=0;i<map.gates.length;i++) {
        const s=screen(map.gates[i]);
        if(Math.abs(x-s.x)<threshold && y>s.y-3.75*unit && y<s.y+.36*unit)return {kind:"gate",i};
      }
      for(let i=0;i<map.wells.length;i++) {
        const s=screen(map.wells[i]);
        if(Math.abs(x-s.x)<Math.max(.71*unit,22) && y>s.y-1.68*unit && y<s.y+.27*unit)return {kind:"well",i};
      }
      if(map.aside) {
        const s=screen(map.aside), k=Math.max(26,unit*1.055), tall=map.aside.kind==="door" ? 2.2:1.4;
        if(Math.abs(x-s.x)<k*.8 && y>s.y-tall*k && y<s.y+.12*k)return {kind:"thing"};
      }
      if(swimmer) {
        const {x:u,y:v,mx,my,size,i}=swimmer;
        if(Math.hypot(x-u,y-v)<Math.max(22,size*1.56) || Math.hypot(x-mx,y-my)<Math.max(22,size*.7))
          return {kind:"well",i};
      }
      // The sky is behind every playable object, including a raised door.
      if(map.knot && dial && Math.hypot(x-dial.x,y-dial.y)<dial.r)return {kind:"moon"};
      const p=ground(x,y), end=Hollow.floor(map,p);
      return Hollow.length(p,end)<.45 ? {kind:"floor",end} : null;
    }
    function release(){far.width=far.height=stone.width=stone.height=1;glim=null;}
    if(map.page)return {resize:(cut,size,left)=>{ if(!size){w=canvas.clientWidth;h=canvas.clientHeight;if(w<1||h<1)return;} compose(size,cut,left); },draw:t=>{ if(w&&h)portrait(t); },release};
    if(last)return {resize:(cut,size)=>{ if(!size){w=canvas.clientWidth;h=canvas.clientHeight;if(w<1||h<1)return;} settle(size,cut); },draw:t=>{ if(w&&h)farewell(t); },release};
    return {resize,draw,hit,release,showsKoi:()=>!!swimmer};
  }
  // E90　挿絵。読む画面も結末も、歩く地下と同じ筆で描く。文字は絵の下（横長では右）に置く。
  // 結末は岸。道ごとに稜線が違う（街・灯台・森・氷・逆さの街）。三つの音で呼んだ鯨と、待っていた人も来る（声を返した夜は子ども、灯を隠した夜は大人）。
  // E90: 振り向いて会えた人の背丈。いなければ 0。
  const kinOf = () => !state.waiting?.asked ? 0 : state.waiting.covered ? 1.2 : .68;
  // 岸に置く物。最初の夜に通りやすい水の道は、話の要になる物がいつも見えるようにする。
  const FIXTURES = { B_reso: "bowl", E_reso: "grate", M_reso: "cup" };
  // 触れれば、その物が一度だけ応える。記憶にも、門の値にも、かかわらない。
  const TOUCHED = {   // [返事, 道案内での呼び名]
    bowl: ["水に触れると、輪がひとつ、縁までひろがった。", "石鉢の水に触れる"],
    grate: ["格子は冷たい。たまった水が、葉を押しつけている。", "格子に触れる"],
    cup: ["縁の欠けは、指が覚えているとおりの場所にある。", "欠けたコップに触れる"],
    door: ["手をのばすと、向こうの私も手をのばした。指先が、雨で濡れる。", "戸口の私に手をのばす"],
    desk: ["机の下から、小さな指が、私の袖をつまんだ。", "机の下に手をのばす"],
    hand: ["大きな手は、あたたかい。爪のかたちが、私と同じだ。", "大きな手に触れる"]
  };
  const furnish = (room) => {
    const kind = room.id === "reborn" ? kinOf() && "desk" : room.id === "D" ? state.doorOpen && "door" : FIXTURES[room.id];
    if (kind) room.aside = kind === "desk" && kinOf() > 1 ? { kind, mine: true, x: room.spawn.x, y: room.spawn.y + .06, kin: kinOf() } :
      { kind, x: 1.3, y: room.spawn.y - .42, kin: kinOf() };
    return room;
  };

  const Plate = (() => {
    const canvas=$("page-plate"), body=document.body;
    const ridges={soma:"dawn",reso:"moss",casc:"ice",other:"prism"};
    // Stepping stones thin out towards the light. Nothing marks the last one.
    const steps=[[.1,-3,1.02],[-.14,-4.45,.68],[.1,-5.5,.45],[-.05,-6.3,.29],[.03,-6.9,.17]];
    let view=null,page=null,raf=0,began=0,last=0,rest=0,due=0;
    function shoreMap(core) {
      const stones=[{x:0,y:0,r:2.05,kind:"landing"},...steps.map(([x,y,r])=>({x,y,r,kind:"rock"}))];
      return {id:"shore",finale:core?"core":"dawn",style:core?"core":"dawn",ridge:core?"core":ridges[state.activeTrunk]||"orbit",
        seed:hashStr("shore/"+(state.activeTrunk||"deep")),gates:[],lanes:[],wells:[],stones,spawn:{x:0,y:0},
        whale:!!state.whale,friend:kinOf(),twin:state.activeTrunk==="other",home:!core && state.returnPaths>=WAYS_HOME};
    }
    const calm=()=>REDUCED || Preferences.readingComfort;
    function stop(){ if(raf)cancelAnimationFrame(raf); raf=0; }
    function tick(t) {
      raf=0;
      if(!view || document.hidden)return;
      if(!began)began=t;
      const at=(t-began)*.001, lull=Math.max(0,at-rest+4);
      if(t-last>(rest>20 ? 38:62)){last=t;view.draw(Math.min(at,rest)-Math.min(16,lull*lull)/8);}   // 終わりの四秒で、ゆっくり静まる
      // The water settles after a while. Leave the battery alone.
      if(at<rest)raf=requestAnimationFrame(tick);
    }
    function paint(){
      if(!view)return;
      const words=sceneEl.getBoundingClientRect(), box=readingBox();
      view.resize(words.top+(box===sceneEl ? 0:box.scrollTop)+12,null,words.left);   // 頁を送ってあっても、枠は一行目の上に
      if(calm()){stop();view.draw(null);}
      else {view.draw(began ? rest-2:0);if(!raf)raf=requestAnimationFrame(tick);}
    }
    function clear() {
      stop();
      clearTimeout(due);due=0;
      view?.release();view=null;
      if(canvas){canvas.hidden=true;canvas.classList.remove("in");canvas.width=canvas.height=1;}
    }
    // E90: 描けない端末では、挿絵と同じ枠に静止画を一枚だけ置く。
    function plain() { clear(); body.dataset.scene="lake"; syncStoryArt(); }
    function mount(map,doors,seconds) {
      page=[map,doors,seconds];
      const ctx=canvas.getContext("2d",{alpha:false});
      if(!ctx)throw Error("no 2d context");
      canvas.hidden=false;
      view=paintHollow(canvas,ctx,map,doors,calm());
      began=last=0;rest=seconds;
      paint();
      canvas.classList.add("in");
    }
    function show(core) {
      clear();
      body.classList.add("on-page","on-shore");   // the words are laid out first; the picture is framed above them
      try {
        mount(shoreMap(core),[],26);
        return true;
      } catch { plain(); return false; }
    }
    function refresh() {
      if(!view)return;
      stop();view.release();view=null;
      try { mount(...page); } catch { plain(); }
    }
    // One page of the story. A chapter that owns an illustration keeps it.
    function room(id,doors) {
      clear();
      const share=$("edge-share");
      if(share)share.hidden=true;
      body.classList.remove("on-shore");
      body.classList.add("on-page");
      if(body.dataset.scene)return;
      if(!canvas?.getContext || !Hollow.places[id] || !doors.length)return plain();
      const map=furnish({...Hollow.plan(id,doors.length,state.visits[id]||1),page:true});
      // Turn the page first, then paint it.
      due=setTimeout(()=>{
        due=0;
        if(state.id!==id || Preferences.walk)return;
        try { mount(map,doors,14); } catch { plain(); }
      },30);
    }
    function hide() {
      clear();
      const share=$("edge-share");
      if(share)share.hidden=true;
      body.classList.remove("on-shore","on-page");
    }
    // The keepsake image is the same shore, painted at its own size.
    function picture(core,width,height) {
      const cv=document.createElement("canvas");
      const v=paintHollow(cv,cv.getContext("2d",{alpha:false}),shoreMap(core),[],true);
      v.resize(height*.29,[width/2,height/2]);v.draw(null);v.release();
      return cv;
    }
    window.addEventListener("resize",()=>{ try { paint(); } catch { plain(); } });
    document.addEventListener("visibilitychange",()=>{ if(view && !document.hidden && !calm() && !raf){raf=requestAnimationFrame(t=>{began=t-1600;tick(t);});} });
    return { show, room, hide, clear, picture, refresh };
  })();

  const DepthWalk = (() => {
    const dialog=$("hollow"), guide=$("soundings"), canvas=$("hollow-lake");
    const gate=$("gate-depth"), resume=$("walk-open"), take=$("hollow-take");
    const pad=$("hollow-pad"), stick=pad?.querySelector("i"), labels=$("hollow-doors");
    if (!dialog?.showModal || !guide?.showModal || !gate || !resume || !canvas?.getContext ||
        !stick || !take || !labels || !window.Path2D) return null;
    let ctx;
    try { ctx=canvas.getContext("2d",{alpha:false}); } catch { return null; }
    if(!ctx)return null;
    const keys=new Set(), arrows=["arrowleft","arrowright","arrowup","arrowdown","w","a","s","d"];
    const heading=$("hollow-place"), line=$("hollow-line"), hint=$("hollow-hint"), price=$("hollow-price");
    const recall=$("hollow-recall");
    let hunt,room,view,player,doors=[],near=-1,nearAt=0,stops=[],trail=[],target=null,redrawChart;
    const desk=!!window.matchMedia?.("(hover:hover) and (pointer:fine)").matches;   // 鍵盤のある机なら、歩き方も一緒に言う
    let raf=0,last=0,idle=0,clock=0,call=-8,notice="",until=0,aloud=false,committed=false,push=0,leant=0,ripe=0,lapse=0,passed=0,heard=0;
    let pointer=null,dx=0,dy=0,tap=null,framesDue=false;
    const still=()=>REDUCED || Preferences.readingComfort;
    const pond=$("soundings-pond"), panel=$("soundings-water");
    let firstReply="";
    const canTry=()=>!still() && Audio.available && Audio.circuitEnabled && Audio.volume>0 && Audio.playing;
    const baseTones=()=>Inlet.bridge(state.inlet||Inlet.empty(),state.forest).stones;
    const open=()=>dialog.open && !guide.open && !document.hidden;
    const label=(el,t)=>{ if(el.textContent!==t)el.textContent=t; };
    // A button that goes away under the finger must not take the keyboard with it.
    const show=(el,on)=>{
      if(!on && el===document.activeElement)$("hollow-place").focus({preventScroll:true});
      el.hidden=!on;
    };
    function sound() {
      const available=!!(window.AudioContext||window.webkitAudioContext);
      const b=$("hollow-sound");
      b.disabled=!available || Audio.volume===0;
      b.textContent=tr(!available?"♪ 音が使えません":Audio.volume===0?"♪ 音量0":
        Music.needsResume()?"♪ 再開":Audio.playing?"♪ 音あり":"♪ 消音");
      if(hunt && !Audio.playing)hunt.ring=null;
      if(guide.open)waterPanel();
    }
    function speak(text,duration=2.6,anywhere=false) {   // anywhere: 触れたものの返事は、門の前でも見せる
      notice=text;until=clock+duration;aloud=anywhere;
      describe();
      // 水が止まると時計も止まる。短い知らせのあと、月や門の一行を戻す。
      window.clearTimeout(lapse);
      if(Number.isFinite(duration) && still())lapse=window.setTimeout(()=>{if(notice===text){notice="";describe();}},duration*1000);
    }
    function touch() {
      if(target)stop();
      speak(tr(TOUCHED[room.aside.mine ? "hand":room.aside.kind][0]),4,true);
      wake();
    }
    function guideName() {
      const tree=hunt.tones[hunt.guide].tree;
      return tr(GardenPath.fish[tree].name);
    }
    function shoreVoice() {
      // Keep the question behind both gates, including after a trip to the pond. It is the room that asks: say so at once.
      if(room.id==="zero" && state.garden)return tr("消したはずの画面に『まだ、見ている？』");
      if(room.id==="A" && state.waiting)return tr(state.waiting.covered ?
        "灯を隠した手に、錆びた糸が巻きつく。" : "返した声が、錆びた糸になって掌に落ちた。");
      return tr(room.cue);
    }
    // E90: the answer to the last gate first, then the line that belongs to this
    // place. The gates here often answer that second line. After that, the rest
    // of the page can be heard on the shore, one paragraph at a time.
    function spoken() {
      if(room.told)return room.tale[room.told-1].t;
      // 水門から脇道へ出たときだけ、門と星の両方に返事がある。本文と同じ順に。
      const reply=room.reply, here=room.starReply && room.starReply!==reply ? room.starReply : shoreVoice();
      if(!reply)return here;
      return room.echo || reply===here || reply.includes("\n") ||
        reply.length+here.length>(Locale.english ? 104:48) ? reply : reply+"\n"+here;
    }
    const plain=t=>t.replace(/[\s「」『』、。—]/g,"");
    function gatherTale() {
      // The one who waited, and the bottomless rooms, begin with the page itself.
      // Everywhere else, do not say twice what the opening has just said.
      const page=state.id==="below" || state.id==="reborn" && !!state.waiting?.asked;
      const here=shoreVoice(), opening=spoken(), heard=plain(opening);
      const known=(Hollow.retold[room.id]||[]).map(k=>tr(DATA.nodes[room.id].lines[k].t));
      room.tale=[];
      // 二行に収まらなかった星の返事は、部屋の一節よりも先に。
      if(room.starReply && !opening.includes(room.starReply))room.tale.push({t:room.starReply,lang:document.documentElement.lang,who:"star"});
      // 鏡の問いは、下の小さな一行に出ている。続きとしては言わない。
      if(!page && !room.echo && !opening.includes(here))room.tale.push({t:here,lang:document.documentElement.lang,who:""});
      for(const p of sceneEl.querySelectorAll(".hz-line:not([data-verdict]):not([data-aside]):not([data-knot])")) {
        const short=p.getAttribute("data-landing");
        let t=p.textContent;
        if(!page) {
          if(known.includes(t) || short && (short===room.reply || short===room.arrivedBy) && !p.hasAttribute("data-whole"))continue;
          const rest=p.getAttribute("data-untold");
          if(rest!==null)t=sentences(t).filter((_,k)=>rest.includes(k)).join("").trim();
          else if(t.startsWith(here))t=t.slice(here.length).trim();
          else if(short)t=sentences(t).filter(s=>s.length<7 || /[「『“]/.test(s) || !opening.includes(s.trim())).join("");
          if(!t || heard.includes(plain(t)) || plain(here).includes(plain(t)))continue;
        }
        room.tale.push({t,lang:p.lang,who:["voice","cold","danger","body","foreign","scrawl"].find(w=>p.classList.contains(w))||"",
          note:p.dataset.mark||""});
      }
      room.told=page && room.tale.length ? 1:0;
    }
    const RULE="●戻り道が三本あれば、ふたりで帰れる。◆認識が六つ灯れば、核の外周まで行ける。";
    const MIRROR_ASKS="鏡の門　·　今夜、見たのはどれ？";
    const early=()=>performance.now()-room.since<350;   // the press that opened the last gate must not carry over
    const more=()=>near<0 && !target && !room.past && room.told<room.tale.length;
    function tell() {
      if(!open() || committed || !more() || early())return;
      room.told++;room.onward=true;notice="";   // 記憶のそばでも、続きを聞けば本文へ戻る
      // 続きを二度聞いた人には一度だけ、場面をまるごと読める画面があると知らせる。
      if(++heard===2) {
        speak(tr("左上の「読む」で、この場面をまるごと読める"),6);
        wake();   // 読む間に水が静まっていても、案内を終えて月を戻す
      } else describe();
    }
    function describe() {
      if(!room)return;
      const d=doors[near], walking=target!==null, echo=room.echo;
      const tag=walking && target.title;
      const hush=room.id==="Omega" || room.id==="reborn";
      const guidance=hush ? "" : tr(room.offscreen ? "遠くの門へは「道案内」から。手前で止まる" :
        passed<1 ? desk ? "門を押すか、数字か矢印のキーで歩く。着いたら、Eか、↑の長押しで通る" : "門を押すと歩く。着いてもう一度押すと、通る" :
        passed<3 ? desk ? "数字のキーでも門へ歩ける。Mで道案内" : "門へ歩くか、道案内から行き先を選ぶ" : "");
      const memory=room.atRelic && !room.onward && tr(ECHO_BANK[room.id]);
      show(recall,room.knot && !walking && !d && !memory && !notice);
      if(recall.hidden)room.past=false;
      const asking=!recall.hidden && room.id==="A" && !room.past && !room.told;
      hint.hidden=!recall.hidden && !asking;
      if(!recall.hidden)label(recall,room.past ? tr("今夜の返事に戻る") :
        tr("昨夜の「{star}」",{star:tr(Hollow.memoryNames[room.knot])}));
      const telling=!walking && !d && more();
      const trying=!hunt.found.length && hunt.trial && canTry() && hunt.tones.some(s=>s.answer!=="reply") && room.id==="zero";
      const primary=room.past ? tr(ECHO_BANK[room.knot]) :
        walking ? tag||spoken() : d?.lead || memory || spoken();
      const secondary=walking?tr("歩くのをやめるには「止まる」") :
        d?.sub || (echo ?
          tr(d ? d.skip ? "答えずに進む。認識はそのまま。" : "合えば認識がひとつ灯り、違えばひとつ消える" :
            primary===tr(MIRROR_ASKS) ? "思い出せなければ「先へ」" : MIRROR_ASKS) :
        d ? d.effect ? "" : tr(d.locked?"まだ通れない":"ここから先へ進む") :
        memory ? tr(state.activeTrunk==="deep" && state.cycle<1 && room.id!=="Z" ? "奥の「鏡の門」で、今夜見たものを訊かれる" :
          state.stars.tied===room.id ? "この記憶は、次の夜の水門へ持っていく" :
          "道案内で、次の夜へ持っていく記憶を選べる") :
        asking ? tr("どの門へ連れていこう。") :
        room.relic && !hush && !hunt.seen.has(room.id) ? tr("{act}と、記憶が残る",{act:tr(Hollow.signFor(room.id)?.[1] || "光に触れる")}) :
        trying ? tr("足もとの印をひとつ押すと、水が応える。") :
        hunt.guide>=0 && room.koiVisible && !room.offscreen && !hush ? tr("{fish}に触れて、{note}の音へ",{fish:guideName(),note:toneTitle(hunt.guide)}) : guidance);
      // 一節が、足もとの一行と続きとにまたがることもある。ここで聞いた言葉を、ひと続きにして照らす。
      if(!d && !room.past && !(walking && tag)) {
        if(!(room.shown||"").endsWith(primary))room.shown=(room.shown||"")+primary;
        witness(room.id,room.shown);
      }
      // 床を押して門を離れるときは、歩き出した時点でもう本文に戻っている。
      const narrating=!room.past && (walking ? !tag : !d && !memory);
      const voice=narrating && room.told ? room.tale[room.told-1] : null;
      line.lang=voice?.lang||(!walking&&d?.lang)||document.documentElement.lang;
      const written=voice && !walking && !notice && voice.note;
      if(voice?.who)line.dataset.who=voice.who; else line.removeAttribute("data-who");
      hint.lang=(!walking && d?.subLang)||document.documentElement.lang;
      // 月と同じ色は、星が返した言葉だけに。読み上げには一続きの文を渡す。
      if(line.textContent!==primary) {
        const star=room.starReply, at=star && narrating && !room.told ? primary.indexOf(star) : -1;
        if(at<0)line.textContent=primary;
        else {
          const light=document.createElement("span");
          light.className="hollow-star";light.textContent=star;
          line.replaceChildren(primary.slice(0,at),light,primary.slice(at+star.length));
        }
      }
      line.toggleAttribute("data-past",!!room.past);
      label(price,d && !walking ? d.effect:"");
      price.hidden=!price.textContent;
      label(hint,notice && (!d || aloud) && !walking ? notice:written || secondary);
      line.classList.toggle("is-close",!!d && !walking);
      take.toggleAttribute("data-walking",walking);
      take.toggleAttribute("data-telling",telling);
      line.toggleAttribute("data-more",telling);
      if(d && !walking)take.style.setProperty("--beam",d.color);
      show(take,walking || telling || (d && !d.locked));
      take.disabled=committed || (!walking && !!d?.button.disabled);
      label(take,tr(walking?"止まる":telling?"続きを聞く（{n}）":echo?(d?.skip?"答えず進む":"答える"):"門を通る",{n:room.tale.length-room.told}));
      for(let i=0;i<doors.length;i++){
        const current=String(!walking && i===near);
        doors[i].label.toggleAttribute("data-heading",target?.kind==="gate" && target.i===i);
        if(doors[i].label.getAttribute("aria-current")!==current)
          doors[i].label.setAttribute("aria-current",current);
      }
    }
    line.onclick=()=>{ if(more())tell(); };   // 言葉そのものに触れても、続きへ
    recall.onclick=()=>{
      if(!open() || committed || recall.hidden || !room)return;
      room.past=!room.past;
      if(room.past)state.stars.recalled=room.knot;
      notice="";
      describe();
    };
    function toneTitle(i) { return tr(Inlet.names[hunt.tones[i].tree]); }
    function tune() {
      const box=$("hollow-tones");
      hunt.guide=Inlet.koiGuide(state.inlet,hunt.tones,hunt.found);
      const filled=hunt.found.length===3;
      const count=tr("水底の音　{n} / 3",{n:hunt.found.length});
      label($("hollow-score"),filled?tr("鯨を呼ぶ"):tr("鯨の歌　{n} / 3",{n:hunt.found.length}));
      for(let i=0;i<3;i++){
        const tree=hunt.tones[i].tree;
        const found=hunt.found.includes(i);
        const n=box.children[i];
        if (n.dataset.tree!==String(tree)) {
          n.dataset.tree=String(tree);
          n.innerHTML='<svg aria-hidden="true" width="19" height="19" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.85" stroke-linecap="round" stroke-linejoin="round"><path d="'+Inlet.glyphs[tree]+'"/></svg>';
        }
        n.toggleAttribute("data-found",found);
        n.toggleAttribute("data-koi",i===hunt.guide);
        n.style.setProperty("--beam",Inlet.colors[tree]);
        const action=i===hunt.guide ? tr("{fish}を追う",{fish:guideName()}) :
          tr(filled?"鯨を呼ぶ":found?"もう一度鳴らす":"音を探しに行く");
        n.setAttribute("aria-label",count+"　"+toneTitle(i)+"　"+action);
      }
    }
    function play(sequence, preview=false) {
      const stones=sequence.map(i=>hunt.tones[i]);
      // A private trial may supply a low answer to a lone stone. Keep a
      // voice earned in the forest, all later stones and the whale intact.
      const well=sequence[0], first=hunt.found[0] ?? 0;
      const single=sequence.length===1 && well===first;
      const trial=single && stones[0].answer!=="reply" && canTry() && hunt.trial;
      const notes=Inlet.phrase(trial ? [{...stones[0],answer:"water"}] : stones);
      if(trial==="fly")notes[1].at+=Audio.waterOffset();
      const heard=Audio.soundLake(hunt.hz,notes);
      hunt.ring=heard && !preview && !still() && single && notes[1]?.voice==="water" ?
        {well,at:clock+.02+notes[1].at} : null;
      if(hunt.ring)wake();
      return heard ? notes : null;
    }
    function waterPanel(message="") {
      const first=hunt.found[0] ?? 0;
      const available=hunt.listening && canTry() && hunt.tones[first].answer!=="reply";   // 聴き比べから下りた夜だけ
      panel.hidden=!available;
      if(!available)return;
      const mode=hunt.trial;
      const name=tr(mode==="fly" ? "ゆらぎ" : mode==="fixed" ? "固定" : "元の音");
      label(panel.querySelector("summary"),tr("一音目の返事　·　{mode}",{mode:name}));
      const names=["none","fixed","fly"];
      for(const key of names) {
        const b=$("water-"+key);
        b.setAttribute("aria-pressed",String(key===(mode||"none")));
        b.onclick=()=>{
          if(!guide.open || !canTry())return;
          hunt.trial=key==="none" ? "" : key;
          const notes=play([first],true);
          waterPanel(!notes ? tr("音を再開してから、もう一度お試しください。") :
            hunt.trial ? tr("返事まで {ms} ms　·　この旅だけ",{ms:Math.round(notes[1].at*1000)}) :
            tr("庭から届いた音に戻しました。"));
        };
      }
      label($("water-status"),message || tr("押すと試しに鳴ります。音は拾いません。"));
    }
    function callWhale(first) {
      if(first) {
        state.ripples=null;
        state.whale={hz:hunt.hz,stones:hunt.found.map(i=>hunt.tones[i])};
      }
      call=clock;play(hunt.found);
      speak(tr(first?"三音がそろった。街の上を、鯨が渡る。":"鯨が、水の上で耳を澄ます。"),4.4);
      wake();
    }
    function collect(i) {
      const escort=i===hunt.guide && guideName();
      if(escort)hunt.tones[i]={...hunt.tones[i],guided:true};
      hunt.found.push(i);
      tune();
      if(hunt.found.length===3)callWhale(true);
      else {
        const stones=hunt.found.map(k=>hunt.tones[k]);
        const remaining=hunt.tones.filter(s=>!stones.some(n=>n.tree===s.tree));
        state.ripples={hz:hunt.hz,stones,remaining};
        play([i]);
        const wish=tr("あと{n}音で、鯨が目を覚ます。",{n:3-hunt.found.length});
        speak((escort ? tr("{fish}が、{note}の音を運んできた。",{fish:escort,note:toneTitle(i)}) : tr("{note}の音。",{note:toneTitle(i)}))+(Locale.english ? " ":"")+wish,4);
      }
    }
    function tone(i) {
      if(committed)return;
      if(hunt.found.includes(i)){
        stop();
        if(hunt.found.length===3)callWhale(false);
        else {play([i]);speak(toneTitle(i));}
      } else walkTo({kind:"well",i});
    }
    // No shortcut into the story graph: the same rendered, unlocked button
    // commits the same choice, including shuffled routes, memories and locks.
    function commit() {
      const d=doors[near],button=d?.button;
      if (!open()||committed||!d||d.locked||button.disabled||stops.length||early() ||
          !choicesEl.contains(button)||room.step!==state.steps||choicesEl.querySelector(".chosen"))return;
      committed=true;
      releaseInput();
      take.disabled=true;
      labels.toggleAttribute("data-crossing",!room.echo);
      Audio.stopLake();
      passed++;
      if(!room.echo) {
        room.departure={index:near,glyph:d.glyph,color:d.color,at:clock};
        if(!still())wake();
      }
      button.click();
    }
    // Keep the gate and the guide in agreement with the very choice that
    // commit() will press. No guesses from the translated subtitle.
    function consequence(button,index) {
      const change=button.getAttribute("data-ways");
      const c=DATA.nodes[room.id]?.choices[index];
      if (c?.wager && change)return tr("認識 {n}",{n:"−"+ATTUNE.omegaThreshold});
      if (!change || !c || c.terminal)return "";
      const from=state.returnPaths;
      const delta=recognitionAfter(c)-(state.attunement || 0);
      const pieces=[];
      if(change==="spend")pieces.push(tr("戻り道 {from} → {to}本",{from,to:from-1}));
      else if(change==="locked")pieces.push(tr("戻り道は減らない"),tr("この深さでは引き返せない"));
      // Once they are gone, a gate that would have cost one simply tells its story.
      else if(change==="empty")pieces.push(...(c.kind==="retreat" ? [tr("戻り道は尽きた")] : []));
      // E90: 使わない門も、毎回そう言う。何も書いてないと、かえって疑わせる。
      else if(from && c.to!=="zero")pieces.push(tr("戻り道は減らない"));
      if(delta)pieces.push(tr("認識 {n}",{n:delta>0?"+"+delta:"−"+Math.abs(delta)})+(delta>0 ? spareNote():""));
      return pieces.filter(Boolean).join("　·　");
    }
    function marker(button,i,labelsForPlace) {
      const lead=button.querySelector(".lead"),sub=button.querySelector(".sub");
      const locked=button.classList.contains("locked"), ghost=button.classList.contains("ghost");
      const index=Number(button.getAttribute("data-portal"));
      const short=button.getAttribute("data-name") || (ghost?"封印":button.classList.contains("echo-skip")?"先へ":room.echo ?
        Hollow.memoryNames[button.getAttribute("data-fragment")] : labelsForPlace[index] || "振り向く");
      const name=tr(short || "記憶 {n}",{n:i+1});
      const effect=consequence(button,index);
      const lamp=room.id==="zero" && state.lantern && DATA.nodes.zero.choices[index]?.to===state.lantern.to ? state.lantern : null;
      const label=document.createElement("button"),title=document.createElement("span");
      label.type="button"; title.textContent=name;
      label.appendChild(title);
      label.setAttribute("aria-label",name+"　"+lead.textContent+(lamp ? "　"+tr("Aidaの紙舟") : "")+(sub ? "　"+sub.textContent : "")+(effect ? "　"+effect : ""));
      label.toggleAttribute("data-locked",locked);
      label.toggleAttribute("data-newly",button.classList.contains("newly"));
      const glyph=room.echo ? i:index, color=gateHue(glyph,locked);
      label.style.setProperty("--beam",color);
      label.addEventListener("click",()=>walkTo({kind:"gate",i}));
      labels.appendChild(label);
      return {button,label,locked,color,glyph,name,index,effect,lamp,lead:lead.textContent,sub:sub?.textContent||"",
        skip:button.classList.contains("echo-skip"),
        lang:lead.lang,subLang:sub?.lang};
    }
    function visitPond() {
      if(!guide.open || committed || !Passage?.canVisit())return;
      const paused=hunt;
      // Keep the exact step, position, memory question and note order. Give
      // back both drawing surfaces before the garden allocates its own.
      releaseView();
      Passage.open(null,()=>{
        if(hunt!==paused || room.id!==state.id || room.step!==state.steps)return;
        if(!hunt.found.length) {
          hunt.tones=baseTones();
          hunt.hz=state.garden?.hz||528;
        }
        begin();
        arrive();
      });
    }
    pond.onclick=visitPond;
    function presentGuide() {
      if (!open()||committed)return;
      hunt.ring=null;
      stop();
      sleepFrame();
      pond.hidden=!Passage?.canVisit();
      label($("soundings-shore"),tr("石橋の池に寄る"));
      panel.open=false;
      waterPanel();
      const here=$("soundings-memory"),find=$("soundings-find");
      here.hidden=!room.relic;
      if(room.relic){
        const seen=hunt.seen.has(room.id);
        find.textContent=tr(seen?"記憶をたどる":room.relic.action);
        here.querySelector("p").hidden=seen;
        find.onclick=()=>{dismissGuide();walkTo({kind:"relic"});};
      }
      const thing=$("soundings-thing");   // 絵の中の物に、指を使わずに触れる道
      thing.hidden=!room.aside;
      if(room.aside){
        label(thing,tr(TOUCHED[room.aside.mine ? "hand":room.aside.kind][1]));
        thing.onclick=()=>{dismissGuide();touch();};
      }
      StarKnot.journal($("soundings-journal"),describe);
      const list=$("soundings-doors");
      const balance=$("soundings-balance");
      if(balance)label(balance,tr(isAttuned() ? "戻り道 {paths}本　認識 {value}　夜の終わりに、核の外周まで行ける" : "戻り道 {paths}本　認識 {value} / {need}",{
        paths:state.returnPaths,value:state.attunement||0,need:ATTUNE.omegaThreshold
      }));
      label($("soundings-rule"),tr(RULE));
      const song=$("soundings-song");
      if(song)label(song,tr(hunt.found.length===3 ? "三音がそろいました。どの印を押しても鯨が歌います。" :
        hunt.found.length ? "池に届いた音　{notes}" : "三音で鯨が歌います。集めずに進んでも大丈夫です。",{notes:hunt.found.map(toneTitle).join(" → ")}));
      label($("soundings-carry"),tr(hunt.found.length===3 ? "拾った音は、次の場所にも帰りの池にもついてきます。" :
        "印を押すと音のそばへ。拾った音は、次の場所にも帰りの池にもついてきます。"));
      list.replaceChildren();
      for(const [i,d] of doors.entries()){
        const opt=document.createElement("button"),n=document.createElement("b"),body=document.createElement("span");
        opt.type="button";opt.style.setProperty("--beam",d.color);
        n.textContent=d.locked?"◇":String(i+1);
        if(room.echo) {
          const title=document.createElement("span");
          title.className="echo-name";title.textContent=d.name;
          n.replaceChildren(title);
        }
        body.textContent=d.lead;if(d.lang)body.lang=d.lang;
        if(d.lamp){
          const boat=document.createElement("small");
          boat.textContent=tr("Aidaの紙舟");boat.lang=document.documentElement.lang;
          body.appendChild(boat);
        }
        const free=d.effect===tr("戻り道は減らない");   // 一覧では、代わりに門の一行を出す
        if(d.sub && (!d.effect || free)){
          const small=document.createElement("small");
          small.textContent=d.sub;if(d.subLang)small.lang=d.subLang;
          body.appendChild(small);
        }
        if(d.effect && !free) {
          const effect=document.createElement("small");
          effect.className="gate-effect";effect.textContent=d.effect;
          effect.lang=document.documentElement.lang;
          body.appendChild(effect);
        }
        opt.append(n,body);
        opt.onclick=()=>{ dismissGuide();walkTo({kind:"gate",i}); };
        list.appendChild(opt);
      }
      const notes=$("soundings-tones");
      notes.replaceChildren();
      for(let i=0;i<3;i++){
        const b=document.createElement("button");
        b.type="button";
        b.style.setProperty("--beam",Inlet.colors[hunt.tones[i].tree]);
        b.textContent=(hunt.found.includes(i)?"◆ ":"◇ ")+toneTitle(i);
        if(i===hunt.guide)b.setAttribute("aria-label",toneTitle(i)+"　"+tr("{fish}を追う",{fish:guideName()}));
        b.onclick=()=>{dismissGuide();tone(i);};
        notes.appendChild(b);
      }
      const chart=$("soundings-chart");
      let pick;
      try {pick=chartHollow(chart,room,doors,hunt,player);} catch {pick=null;}
      chart.hidden=!pick;
      redrawChart=()=>{ if(pick)chartHollow(chart,room,doors,hunt,player); };
      label($("soundings-help"),tr(pick ?
        "赤い点が今いる所。門を選ぶと手前で止まります。" :
        "行き先を選ぶと、その手前まで歩きます。"));
      chart.onclick=e=>{
        if(!pick || !guide.open)return;
        const r=chart.getBoundingClientRect();
        const hit=pick((e.clientX-r.left)/r.width,(e.clientY-r.top)/r.height);
        if(hit){dismissGuide();walkTo(hit);}
      };
      guide.showModal();guide.scrollTop=0;
      $("soundings-close").focus({preventScroll:true});
    }
    function dismissGuide(){
      if(guide.open)guide.close();
      $("soundings-chart").onclick=null;
      $("hollow-guide").focus({preventScroll:true});wake();
    }
    function releaseInput(){
      keys.clear();tap=null;
      if(pointer!==null && pad.hasPointerCapture(pointer)) pad.releasePointerCapture(pointer);
      pointer=null;
      dx=dy=0;
      stick.style.transform="";
    }
    function stop(){
      if(target)ripen();
      stops=[];target=null;releaseInput();
      if(player)player.walk=0;
      describe();wake();
    }
    function place(){
      const close=!!room.relic && (!target || target.kind==="relic" || target.kind==="floor") &&
        // 低い視点では、物は足場の手前に描かれる。見えている所に立っても届くよう、奥行きは幅で測る。
        Math.hypot(player.x-room.relic.x,Math.max(0,Math.abs(player.y-room.relic.y-.45)-.45))<1.34;
      if (close!==!!room.atRelic) {
        room.atRelic=close;room.onward=false;
        if(close) {
          notice="";
          room.answeredAt=clock;
          // Only the first find ties itself. An explicit change or untie lasts.
          if(!hunt.seen.size)state.stars.tied=room.id;
          if(!hunt.seen.has(room.id)) play([1,0]);
          hunt.seen.add(room.id);
        } else if(clock-room.answeredAt<5)return speak(tr(ECHO_BANK[room.id]),4);   // 歩きながら触れた人にも、読む間を残す
        describe();
      }
      const next=room.gates.findIndex(p=>Math.hypot(player.x-p.x,player.y-p.y+.52)<p.r);   // 門の島に乗れば、その門の話になる
      if (near!==next) { near=next;notice="";ripen();describe(); }
      room.wells.forEach((p,i)=>{
        // Walking freely picks up what we touch. A named destination must not
        // take the centre drop (or change a melody) on the way to another one.
        if (target && target.kind!=="floor" && !(target.kind==="well" && target.i===i))return;
        if (!hunt.found.includes(i) && Hollow.length(player,p)<(i===0 ? .96:1.67)) collect(i);
      });
    }
    function advance(x,y,free) {   // free: 手で歩いている。道案内の足どりには手を貸さない
      const old=Hollow.point(player.x,player.y);
      const step=Hollow.move(room,old,x,y,free ? player.facing || 1 : 0);
      const distance=Hollow.length(old,step);
      if(distance<.0001)return false;
      player.x=step.x;player.y=step.y;
      player.dirX=(step.x-old.x)/distance;
      player.dirY=(step.y-old.y)/distance;
      if(Math.abs(player.dirX)>.12)player.facing=player.dirX>0?1:-1;
      const prev=Math.floor(player.stride/Math.PI);
      player.stride+=distance*4.6;
      if(!still() && prev!==Math.floor(player.stride/Math.PI))trail.push({...old,t:clock});
      place();
      return true;
    }
    function finishWalk() {
      const arrived=target;
      target=null;stops=[];player.walk=0;
      // 物のそばで「続きを聞く」を押したあとも、もう一度たどれば同じ記憶に戻れる。
      if(arrived?.kind==="relic" && room.atRelic)room.onward=false;
      ripen();describe();
      if(arrived?.kind==="gate" && near===arrived.i) {
        player.dirY=-1;player.dirX=0;
        if(!doors[near].locked)Audio.gate(hunt.hz);
        if(landFocus && !doors[near].locked && !doors[near].button.disabled)
          take.focus({preventScroll:true});
      }
    }
    function follow(distance) {
      while(stops.length && distance>0) {
        const v=stops[0],len=Hollow.length(player,v);
        if(len<.005) {stops.shift();continue;}
        // A fractional remainder at a bend can be smaller than the movement
        // threshold. Keep the route and wait for the next frame.
        if(distance<.001)return;
        const step=Math.min(.09,distance,len);
        if(!advance((v.x-player.x)*step/len,(v.y-player.y)*step/len)) {
          finishWalk();return;
        }
        distance-=step;
      }
      if(!stops.length)finishWalk();
    }
    // 言葉と値段が出てすぐの押しでは通らない（「止まる」「続きを聞く」のつもりの指かもしれない）。それまでボタンは沈んだ色。
    // 数えはじめは、門の言葉が出たとき＝島に歩み入ったとき。道案内の足どりなら、着いて止まったとき。
    const RIPE=450;
    function ripen() {
      nearAt=performance.now();
      window.clearTimeout(ripe);
      take.toggleAttribute("data-early",near>=0);
      if(near>=0)ripe=window.setTimeout(()=>take.removeAttribute("data-early"),RIPE);
    }
    function lean(part) {
      if(part!==leant)take.style.setProperty("--lean",String(leant=part));
    }
    function press() {
      if(performance.now()-nearAt>=RIPE)return commit();
      take.removeAttribute("data-nudge");void take.offsetWidth;take.setAttribute("data-nudge","");
      if(landFocus)take.focus({preventScroll:true});
    }
    function walkTo(hit){
      if(!open()||!view||committed||!hit)return;
      releaseInput();notice="";
      const gate=hit.kind==="gate",well=hit.kind==="well",relic=hit.kind==="relic";
      const r=room.relic;
      // 着いた門をもう一度押せば、通る。言葉と値段が出てすぐの押しは、ボタンのほうを指すだけ。
      if(gate && near===hit.i && !target && !doors[near]?.locked) {
        return press();
      }
      // Stand just beside the object so the traveller does not hide it.
      const end=gate?room.gates[hit.i]:well?room.wells[hit.i]:
        relic && r?Hollow.point(r.x-Math.sign(r.x)*1.04,r.y+.29):hit.end;
      if(!end)return;
      stops=Hollow.route(room,player,end);
      target={...hit,title:gate?doors[hit.i].name:well?toneTitle(hit.i):relic?tr(r.action):""};
      if(!stops.length)finishWalk();
      else if(still())follow(70);
      else describe();
      if(still()){sleepFrame();draw();}
      else wake();
    }
    function input() {
      const axis=(a,b)=>Number(keys.has(a)||keys.has(b));
      const x=dx+axis("arrowright","d")-axis("arrowleft","a");
      const y=dy+axis("arrowdown","s")-axis("arrowup","w");
      const len=Math.max(1,Math.hypot(x,y));
      return [x/len,y/len];
    }
    function draw(){
      if(!view||!open())return;
      const calm=still();
      const swell=hunt.found.length===3 ? (calm ? .2:clamp01(1-(clock-call)*.159)):0;
      const offscreen=view.draw(player,hunt,calm?0:clock,near,stops,trail,swell);
      const koiVisible=view.showsKoi();
      if(room.offscreen!==offscreen || room.koiVisible!==koiVisible) {
        room.offscreen=offscreen;
        room.koiVisible=koiVisible;
        describe();
      }
      framesDue=false;
    }
    function sleepFrame(){
      if(raf)cancelAnimationFrame(raf);
      raf=0;last=0;
    }
    function wake() {
      idle=0;
      framesDue=true;
      if(!raf && open() && view)raf=requestAnimationFrame(tick);
    }
    function tick(t) {
      raf=0;
      if(!open()||!view) { last=0;return; }
      const [x,y]=input();
      const moving=!!(x||y||target);
      // 手を離しても、水と鯨は一分ほど動きつづける（七秒からは毎秒十二枚まで）。終わりの四秒で、波が引くように静まる。
      if (!moving && !framesDue && t-last<(idle>7 ? 82:55)) { raf=requestAnimationFrame(tick);return; }
      const dt=last ? Math.min(.19,Math.max(0,(t-last)*.001)):.016;
      idle=moving ? 0 : idle+dt;
      last=t;clock+=dt*clamp01((REST-idle)/4);
      player.walk=moving && !still()?1:0;
      if(!committed){
        if(x||y){
          let rest=5.35*dt;
          while(rest>0){
            const s=Math.min(.12,rest);
            if(!advance(s*x,s*y,true))break;
            rest-=s;
          }
          // 門の前で止まったあと、もう一度門のほうへ踏み込みつづければ通る。ボタンが満ちる前に離せば、何も起きない。
          // 数えるのは、門へ向かう押しだけ。着く前から押しているぶんは数えず、着いてすぐの押しは半拍おいてから数える。
          // コマの時刻 t は、押した時刻より前のことがある。比べるのは同じ時計どうし。
          push=y<-.5 ? push||performance.now() : 0;
          const held=near>=0 && !doors[near].locked && push>=nearAt ? Math.max(0,t-Math.max(push,nearAt+500)) : 0;
          lean(Math.min(1,held/850));
          if(held>850) { commit();if(committed)return;push=t; }
        } else {
          push=0;lean(0);
          if(target)follow(5.9*dt);
        }
      }
      trail=trail.filter(f=>clock-f.t<.75);
      if(notice && clock>until) {notice="";describe();}
      draw();
      // Finding the last note can already have requested the next frame.
      if (!raf) {
        if(moving||(!still() && idle<REST))raf=requestAnimationFrame(tick);
        else last=0;
      }
    }
    function moveStick(e) {
      if(pointer!==e.pointerId)return;
      const b=pad.getBoundingClientRect(),r=b.width*.338;
      const x=(e.clientX-b.left-b.width*.5)/r,y=(e.clientY-b.top-b.height*.5)/r;
      const len=Math.max(1,Math.hypot(x,y));
      dx=x/len;dy=y/len;
      if(Math.hypot(dx,dy)<.14)dx=dy=0;
      stick.style.transform="translate("+dx*r+"px,"+dy*r+"px)";
      wake();
    }
    pad.addEventListener("pointerdown",e=>{
      if(pointer!==null||e.button!==0||committed)return;
      e.preventDefault();notice="";stop();
      pointer=e.pointerId;pad.setPointerCapture(pointer);moveStick(e);
    });
    pad.addEventListener("pointermove",moveStick);
    for(const what of ["pointerup","pointercancel","lostpointercapture"])
      pad.addEventListener(what,e=>{if(pointer===e.pointerId)stop();});
    // E90: while a thumb rests on the circle, browsers turn no other finger into
    // a click. Press the button for it, once, even if a real click does follow.
    for(const box of [dialog,$("passage")]) {
      if(!box)continue;
      let pressed=null,when=-1e4;
      box.addEventListener("pointerup",e=>{
        if(e.pointerType!=="touch"||e.isPrimary)return;
        const b=e.target.closest?.("button");
        if(!b||b.disabled||!b.contains(document.elementFromPoint(e.clientX,e.clientY)))return;
        b.dispatchEvent(new MouseEvent("click",{bubbles:true,cancelable:true,detail:1}));
        pressed=b;when=performance.now();
      });
      box.addEventListener("click",e=>{
        if(!e.isTrusted||!pressed?.contains(e.target)||performance.now()-when>500)return;
        e.preventDefault();e.stopImmediatePropagation();
      },true);
    }
    canvas.addEventListener("pointerdown",e=>{
      if(e.button===0 && e.isPrimary)tap={x:e.clientX,y:e.clientY,id:e.pointerId};
    });
    canvas.addEventListener("pointercancel",()=>{tap=null;});
    canvas.addEventListener("pointerup",e=>{
      const a=tap;tap=null;
      if(!a||a.id!==e.pointerId||Math.hypot(e.clientX-a.x,e.clientY-a.y)>14||!view)return;
      const b=canvas.getBoundingClientRect(), hit=view.hit(e.clientX-b.left,e.clientY-b.top);
      if(hit?.kind==="well")tone(hit.i);
      else if(hit?.kind==="thing")touch();
      else if(hit?.kind==="moon"){
        if(!recall.hidden)recall.click();
        else if(target)stop();
        else tell();
      }
      else if(hit)walkTo(hit);
      else if(target)stop();
    });
    dialog.addEventListener("keydown",e=>{
      if(!open() || e.altKey||e.metaKey||e.ctrlKey)return;
      if(e.key==="Escape") {
        e.preventDefault();   // the browser counts what it handles itself; see "cancel"
        if(!committed && !e.repeat){if(target)stop();else finish();}
        return;
      }
      if(committed)return;
      const k=e.key.toLowerCase();
      if(arrows.includes(k)) {
        e.preventDefault();
        if(e.repeat)return;
        if(target)stop();
        keys.add(k);notice="";describe();wake();
      } else if((k==="enter"||k===" ") && e.repeat) e.preventDefault();
      else if(!e.repeat) {
        if (/^[1-5]$/.test(k))walkTo({kind:"gate",i:Number(k)-1});
        else if(k==="m")presentGuide();
        else if(k==="e"||((k==="enter"||k===" ") && e.target.tagName!=="BUTTON")){
          e.preventDefault();
          take.onclick();   // 読み終えた続きで押しても、何も開かない。案内は M
        }
      }
    });
    dialog.addEventListener("keyup",e=>{
      if(keys.delete(e.key.toLowerCase()))wake();
    });
    function resize(){
      if(!dialog.open || !view)return;
      try { view.resize();draw();wake(); }
      catch { finish(false,true); }
    }
    function build() {
      const buttons=Array.from(choicesEl.querySelectorAll(".hz-choice"));
      if(!buttons.length || !state.id || !Hollow.places[state.id] || !Preferences.walk)return;
      const echo=buttons[0].classList.contains("echo");
      if (!hunt || hunt.cycle!==state.cycle || hunt.run!==state.visits) {
        room=null;
        hunt={cycle:state.cycle,run:state.visits,tones:baseTones(),found:[],seen:state.stars.seen,
          hz:state.garden?.hz||528,trial:firstReply,listening:!!firstReply,ring:null};
        firstReply="";
        call=-8;
      }
      const same=room && room.step===state.steps && room.id===state.id;
      const resumeHere=same && echo===room.echo;
      const answered=same && room.echo && !echo;
      const arrivedBy=answered && room.arrivedBy;
      const heardHere=answered ? [room.reply || "",...room.tale.slice(0,room.told).map(p=>p.t)].map(plain).join("") : "";
      sleepFrame();releaseInput();
      view?.release();view=null;
      hunt.ring=null;
      committed=false;if(!resumeHere){near=-1;ripen();}lean(0);stops=[];target=null;trail=[];notice="";
      if(!resumeHere) {
        const passed=!same && !echo && room?.departure;
        room=furnish(Hollow.plan(state.id,buttons.length,state.visits[state.id]));
        if(passed)room.arrival={...passed,at:clock};
        room.step=state.steps;room.echo=echo;room.since=performance.now();
        player={x:room.spawn.x,y:room.spawn.y,dirX:0,dirY:-1,facing:1,walk:0,stride:0};
        if(echo){room.relic=null;room.cue=MIRROR_ASKS;}
        if(answered) {
          // Only a verdict. After "先へ" the last line is still the question itself.
          const last=sceneEl.lastElementChild;
          if(last?.hasAttribute("data-verdict"))room.reply=last.textContent;
        }
        // The answer to the last gate comes first, at a mirror as anywhere else; the question waits below it.
        if(!answered)room.reply=sceneEl.querySelector("[data-landing]")?.getAttribute("data-landing");
        room.arrivedBy=answered ? arrivedBy : room.reply;   // 鏡に答えたあとの続きで、着いたときの一行を言い直さない
        if(!echo) {
          const star=sceneEl.querySelector("[data-knot]");
          room.knot=star?.getAttribute("data-knot");
          room.starReply=star?.getAttribute("data-landing");
        }
        // The one who waited speaks in five short lines. There, start with the first of them.
        gatherTale();
        if(answered)room.tale=room.tale.filter(p=>!heardHere.includes(plain(p.t)));
      }
      labels.replaceChildren();
      doors=buttons.map((button,i)=>marker(button,i,room.labels));
      const branch=state.id.split("_")[0];
      const stage=state.id.startsWith("det_")?"別の筋":state.id==="below"?"深度∞":
        state.id==="Omega"?"深度Ω":state.id==="reborn"?"零章（再）":branch.length===1?"深度 {id}":"零章";
      label($("hollow-chapter"),tr(stage,{id:branch}));
      const news=gauges(!resumeHere);
      label(heading,tr(room.name));
      dialog.dataset.room=state.id;
      dialog.dataset.count=String(doors.length);
      dialog.dataset.stage=echo?"memory":"story";
      dialog.dataset.style=room.style;
      labels.setAttribute("aria-label",tr("水辺の門"));
      document.body.classList.add("in-hollow");
      if(!dialog.open) dialog.showModal();
      heading.focus({preventScroll:true});
      sound();tune();
      view=paintHollow(canvas,ctx,room,doors,still());
      requestAnimationFrame(()=>labels.removeAttribute("data-crossing"));
      if(!resumeHere)place();
      describe();resize();
      const opened=!resumeHere && doors.some(d=>d.button.classList.contains("newly")) && "新しい門が、ひとつ開いている。";
      // 次に歩きだすか、続きを聞くまで残す。決まりごとの一行を、読み終える前に消さない。
      if((news || opened && !room.told) && !room.knot){speak(tr(news || opened),Infinity);wake();}
    }
    // E90　戻り道と認識は、歩いている画面でいつも見える。変わったときだけ、その印が一度光る。
    function gauges(fresh) {
      const old=state.steps-hunt.gaugeAt<2 ? hunt.gauge:null, now=paintWays($("hollow-ways"),fresh ? old:null);
      hunt.gauge=now;hunt.gaugeAt=state.steps;
      return !fresh ? "" : old ? waysNews(old,now) : carriedLine();
    }
    function arrive(){
      // A missing drawing surface must not consume a second step of the story.
      try { build(); if(guide.open)redrawChart?.(); } catch { finish(false,true); }
    }
    function releaseView() {
      Preferences.walk=null;
      window.clearTimeout(lapse);
      sleepFrame();releaseInput();Audio.stopLake();
      if(guide.open)guide.close();
      if(dialog.open)dialog.close();
      view?.release();view=null;canvas.width=canvas.height=1;
      const chart=$("soundings-chart");
      chart.onclick=null;
      if(!chart.hidden)chart.width=chart.width;
      $("soundings-journal").ontoggle=null;
      $("soundings-journal").replaceChildren();
      $("soundings-doors").replaceChildren();
      for(const id of ["water-none","water-fixed","water-fly"])$(id).onclick=null;
    }
    function finish(ending=false,failed=false) {
      releaseView();
      if(!ending)readThrough(state.id);
      document.body.classList.remove("in-hollow");
      if(ending || failed) {
        firstReply="";
        room=null;hunt=null;doors=[];labels.replaceChildren();
      }
      if(failed){
        Preferences.canWalk=false;resume.hidden=true;
      }
      if(!ending && state.id)Plate.room(state.id,gatesOf(state.node||{}));
      if(!ending && !failed) {
        readingBox().scrollTop=0;syncReadingControl();
        // The book opens at the first line. Let Page Down work immediately
        // after using the keyboard to read, including Escape from the lake.
        (landFocus ? sceneEl : resume).focus({preventScroll:true});
      }
    }
    const api={arrive,finish,sound};
    // 結末の岸は、もう一度沈む一拍が終わるまで消さない（descendAgain が片づける）。
    function begin(){Preferences.walk=api;if(!document.body.matches(".omega,.surfaced"))Plate.hide();}
    function enable(){
      Preferences.canWalk=true;
      gate.disabled=false;gate.hidden=false;resume.hidden=false;
    }
    function startWalk(trial=""){
      if(entered || gate.disabled)return;
      firstReply=trial;
      begin();
      enter();
    }
    gate.onclick=()=>startWalk();
    resume.onclick=()=>{
      if(!entered || !state.id || !Preferences.canWalk ||
          document.body.matches(".omega,.surfaced") || choicesEl.querySelector(".chosen"))return;
      begin();
      if(readingFinish)readingFinish();
      else if(sceneEl.getAttribute("aria-busy")==="false")arrive();
    };
    $("hollow-read").onclick=()=>{if(!committed)finish();};
    $("hollow-sound").onclick=()=>{Music.cycle();sound();};
    $("hollow-guide").onclick=presentGuide;
    $("hollow-ways").onclick=()=>{ if(!target && !committed){speak(tr(RULE),8,true);wake();} };   // 目盛りに触れれば、何のための印かを言う（道案内にも同じ一行）
    $("soundings-close").onclick=dismissGuide;
    take.onclick=()=>target?stop():near<0?tell():press();
    guide.addEventListener("cancel",e=>{e.preventDefault();dismissGuide();});
    guide.addEventListener("keydown",e=>{
      if(e.key.toLowerCase()==="m" && !e.ctrlKey && !e.altKey && !e.metaKey && !e.repeat) {
        e.preventDefault();dismissGuide();
      }
    });
    dialog.addEventListener("cancel",e=>{
      e.preventDefault();
      // E90: the browser may refuse to be stopped (repeated Escape, Android back).
      // The lake is closing anyway then: hand the same page to the book.
      if(!e.cancelable)finish();
      else if(!committed){if(target)stop();else finish();}
    });
    dialog.addEventListener("close",()=>{ if(!dialog.open && Preferences.walk===api)finish(); });
    for(let i=0;i<3;i++){
      const b=document.createElement("button");
      b.type="button";b.onclick=()=>tone(i);
      $("hollow-tones").appendChild(b);
    }
    const unlock=new MutationObserver(()=>{ if(open()&&!committed)describe(); });
    unlock.observe(choicesEl,{subtree:true,attributes:true,attributeFilter:["disabled"]});
    window.addEventListener("resize",resize);
    function pause() {
      if(!dialog.open)return;
      hunt.ring=null;
      stop();sleepFrame();
    }
    window.addEventListener("blur",pause);
    window.addEventListener("pagehide",pause);
    document.addEventListener("visibilitychange",()=>{
      if(document.hidden)pause();
      else if(dialog.open){sound();resize();}
    });
    window.addEventListener("pageshow",e=>{
      if(!dialog.open)return;
      sound();resize();
      if(e.persisted && !guide.open)heading.focus({preventScroll:true});   // 履歴で戻ると、鍵を受ける場所が外れている
    });
    return {enable,begin,startWalk};
  })();

  function setupReadingSettings() {
    const dialog = $("settings-dialog");
    const size = $("settings-size"), reading = $("settings-reading");
    const sound = $("settings-sound"), volume = $("settings-volume");
    const comfort = $("settings-comfort");
    const circuitToggle = $("settings-circuit");
    let opener = null;
    const sync = () => {
      size.value = String(Preferences.textScale);
      reading.value = REDUCED || Preferences.fullText ? "full" : "reveal";
      reading.disabled = !!REDUCED;
      comfort.checked = Preferences.readingComfort;
      sound.disabled = volume.disabled = Audio.available === false;
      sound.checked = !sound.disabled && (entered ? Audio.playing : Preferences.sound);
      circuitToggle.checked = Audio.circuitEnabled;
      circuitToggle.disabled = Audio.tier === "static";
      $("listen-gate").hidden = entered || $("listen-gate").disabled || !!$("passage")?.open;   // 聴き比べは表紙から
      const percent = Math.round(Audio.volume * 100);
      volume.value = String(percent);
      volume.setAttribute("aria-valuetext", percent + "%");
      $("settings-volume-value").textContent = volume.disabled ? tr("音声なし") : percent + "%";
    };
    [$("settings-gate"), $("settings-open"), $("soundings-settings")].forEach((button) => {
      if (!button) return;
      button.disabled = false;
      button.addEventListener("click", () => {
        if (dialog.open) return;
        opener = button;
        sync();
        dialog.showModal();
      });
    });
    dialog.addEventListener("close", () => { if (opener && opener.isConnected) opener.focus({ preventScroll: true }); });
    size.addEventListener("change", () => {
      const scale = Number(size.value);
      if (![1, 1.15, 1.3].includes(scale)) return sync();
      Preferences.textScale = scale;
      document.documentElement.style.setProperty("--reading-scale", String(scale));
      Follow.release();
      syncReadingControl();
    });
    reading.addEventListener("change", () => {
      Preferences.fullText = reading.value === "full";
      if (Preferences.fullText && readingFinish) readingFinish();
    });
    comfort.addEventListener("change", () => {
      Preferences.readingComfort = comfort.checked;
      document.body.classList.toggle("reading-comfort", Preferences.readingComfort);
      calmed();
      Follow.release(); // 見た目の切替で読んでいた位置を奪わない。
      syncReadingControl();
    });
    sound.addEventListener("change", () => { Music.setEnabled(sound.checked); sync(); });
    circuitToggle.addEventListener("change", () => { Audio.setCircuitEnabled(circuitToggle.checked); sync(); });
    volume.addEventListener("input", () => {
      Audio.setVolume(Number(volume.value) / 100);
      Music.label();
      sync();
    });
    $("settings-refresh")?.addEventListener("click", () => window.location.reload());
  }

  // ---------- 起動 ----------
  const RECOLLECTIONS = [
    {
      id: "M_reso", label: "青い縁のコップ",
      clue: "暗がりで、かち、と歯が鳴った。青い縁の欠けたところを、誰かが舌で確かめている。",
      room: "机に、まるい水の跡。椅子を引く音がして、昔の台所と同じところで床がきしんだ。",
      voice: "『もう、ふうってしなくていいよ』",
      reply: "『ひと口、ちょうだい』と両手を出す",
      answer: "空の両手に、湯気が立った。ひと息吹くと、白い向こうに鉄錆色の糸が一本。",
      covered: "机に濡れた輪がもうひとつ。向かいの席から、細い糸がこちらへ延びている。",
    },
    {
      id: "C", label: "雨の晩の玄関",
      clue: "こつ、こつ。ひと呼吸おいて、もう一度。あの晩の戸を、今度は内側から叩く音だ。",
      room: "机の下から、こつ、こつ。ひと呼吸おいて、もう一度。あの晩の戸の叩き方だ。",
      voice: "『今度は、そっちに鍵がある？』",
      reply: "『ただいま』と、小さな声で返す",
      answer: "返ってきたのは、幼い私の「おかえり」だった。鍵穴から錆色の糸が垂れている。",
      covered: "掌に、鍵を握りしめた跡がある。歯のひとつから、錆色の糸が伸びていく。",
    },
    {
      id: "J", label: "空のブランコ",
      clue: "鎖のきしむ音がやむ。誰かがブランコを降りて、濡れた砂をこちらへ歩いてくる。",
      room: "窓に映った部屋で、私の椅子だけがゆっくり前後に揺れている。古い鎖が鳴る。",
      voice: "『こんどは、押してくれる？』",
      reply: "『一度だけ』と、背もたれを押す",
      answer: "手を離しても、窓の中の椅子は動かなかった。背もたれの向こうで、二本の線だけが揺れている。",
      covered: "「まだ、いる？」。背中をそっと押された。暗がりに二本の線が揺れている。",
    },
    {
      id: "N_soma", label: "壁のくぼみの火",
      clue: "壁の火がふっと細る。両手で火を囲む人の影が、こちらを向いた。",
      room: "灯りを消した部屋で、壁の一か所だけが夕方の色をしている。顔を寄せると、向こうも近づく。",
      voice: "『そこまで、あったかい？』",
      reply: "『ここまで届いてるよ』と答える",
      answer: "最後のひと息を、火が吸い込んだ。赤い線が一本、壁を伝って足もとまで下りてくる。",
      covered: "指の隙間から、細い光がこぼれた。掌を開いても、その線だけがあたたかい。",
    },
    {
      id: "J_soma", label: "水底の赤い粒",
      clue: "水底の赤い粒がひとつ浮いた。『あとで』の続きが、水を切って近づいてくる。",
      room: "小さな赤い粒が、机の木目に沿って流れていく。袖口が水を吸いはじめた。",
      voice: "『あとで、って。今ならいい？』",
      reply: "『今なら、聞けるよ』と返す",
      answer: "耳を寄せると、袖口から水の音がした。赤い粒が沈んで、底に細い線を引いていく。",
      covered: "「まだ、いる？」。答えを待つ間に、掌のいちばん長い線を、赤い粒が渡りきった。",
    },
  ];

  // 表紙で選んだ一枚だけを、最初の岐路まで持ち込む。開いたときに映っているのは、いちばん最近に通った部屋。
  const lastVisited = (ids) => Object.keys(state.visits).filter((id) => ids.includes(id)).pop();
  function setupRecollection() {
    const memories = RECOLLECTIONS.filter(m => state.visits[m.id] > 0);
    const sub = document.querySelector(".hz-gate-sub");
    if (!sub) return;
    const panel = $("recollection");
    if (!panel || !memories.length) {
      sub.textContent = "また、来た。\n入口は、前より一段、深い。";
      return;
    }
    const caption = $("memory-caption");
    const multiple = memories.length > 1;
    sub.textContent = multiple ? "今夜は、どの記憶から始める？" : "まだ、覚えている。";
    panel.hidden = false;
    const moon = $("memory-moon");
    const labels = memories.map(memory => {
      const span = document.createElement("span");
      span.setAttribute("data-i18n", "");
      span.textContent = memory.label;
      caption.appendChild(span);
      return span;
    });
    let index = memories.findIndex(m => m.id === lastVisited(memories.map(m => m.id)));
    function show(step) {
      index = (index + step + memories.length) % memories.length;
      const memory = memories[index];
      labels.forEach((label, i) => { label.hidden = i !== index; });
      const scene = storySceneFor(memory.id, state.visits[memory.id]);
      state.recollection = { ...memory, scene };
      const art = document.querySelector(`[data-scene-art="${scene}"]`);
      // E90: 選んだ場面が、表紙の月に映る。
      moon.hidden = !art?.dataset.src;
      if (moon.hidden) return;
      moon.dataset.art = scene;
      moon.style.setProperty("--memory-art", `url("${art.dataset.src}")`);
    }
    if (multiple) {
      const prev = $("memory-prev"), next = $("memory-next");
      prev.hidden = next.hidden = false;
      prev.addEventListener("click", () => show(-1));
      next.addEventListener("click", () => show(1));
      panel.addEventListener("keydown", e => {
        if (e.key !== "ArrowLeft" && e.key !== "ArrowRight") return;
        e.preventDefault();
        show(e.key === "ArrowLeft" ? -1 : 1);
      });
    }
    show(0);
  }

  // A blind pair, opened from the settings on the title (or #listen). No audio until
  // a real tap, no vote collected, and no trace of it in a journey or its save.
  function setupListening() {
    const gate=$("listen-gate"),dialog=$("listening"),close=$("listen-close");
    const buttons=[$("listen-a"),$("listen-b")],note=$("listen-note");
    const walk=$("listen-walk"), choices=[$("listen-walk-a"),$("listen-walk-b")];
    const reveal=$("listen-reveal"),answer=$("listen-answer"),settings=$("listen-settings");
    if(!dialog?.showModal || ![gate,close,...buttons,note,reveal,answer,settings].every(Boolean))return;
    const phrase=Inlet.phrase([{tree:0,answer:"water"}]);
    const heard=new Set();
    let current=-1,variable=1,shown=false,epoch=0,timeout;
    const canVary=()=>Audio.circuitEnabled && !Preferences.readingComfort;
    const canPlay=()=>Audio.available && Audio.volume>0 && Preferences.sound;
    function draw(message) {
      const both=heard.size===2;
      buttons.forEach((b,i)=>{
        const live=current===i;
        b.disabled=!canPlay() || (i===1 && !canVary());
        b.toggleAttribute("data-heard",heard.has(i));
        b.toggleAttribute("data-playing",live);
        b.querySelector("span").textContent=tr(live?"止める":heard.has(i)?"もう一度聴く":"聴く");
        const key=b.querySelector("small");
        key.hidden=!shown && canVary();
        key.textContent=key.hidden ? "" : tr(!canVary() ? (i===0?"固定":"ゆらぎオフ") : i===variable?"ハエの回路":"固定");
      });
      reveal.hidden=!canPlay() || !canVary();
      settings.hidden=!Audio.available || !reveal.hidden;
      reveal.disabled=!both || current!==-1;
      reveal.textContent=tr(shown?"伏せて聴き直す":"違いを見る");
      reveal.setAttribute("aria-expanded",String(shown));
      answer.hidden=!shown;
      walk.hidden=!shown || !Preferences.canWalk || !canVary() || !canPlay();
      choices.forEach((button,i)=>{
        button.disabled=walk.hidden || current!==-1;
        const side=i===0?"A":"B";
        button.textContent=walk.hidden?"":tr(i===variable ? "{side} ゆらぎで地下へ" : "{side} 固定で地下へ",{side});
      });
      let cue;
      if(!Audio.available)cue=tr("この環境では音を再生できません。");
      else if(!canPlay())cue=tr("設定で音をオンにして、音量を上げてください。");
      else if(!canVary())cue=tr(REDUCED ? "視覚効果を軽減中です。固定の音だけ聴けます。" :
        Preferences.readingComfort ? "読書優先では、固定の音だけ聴けます。" : "設定の「音にゆらぎをつける」をオンにすると、二つの音を比べられます。");
      else if(both)cue=tr(shown?"聴き比べの結果":"どちらが、水の返事に聞こえましたか？");
      else if(heard.size)cue=tr("次は {side} を聴いてみてください。",{side:heard.has(0)?"B":"A"});
      else cue=tr("A と B は各6秒。小さな音量からどうぞ。");
      note.textContent=message || cue;
    }
    function stop() {
      ++epoch;
      window.clearTimeout(timeout);
      current=-1;
      dialog.removeAttribute("data-playing");
      Audio.stopSample();
    }
    function fresh() {
      stop();
      heard.clear();
      shown=false;
      $("listen-values").textContent="";
      // Shuffle only the labels. The two musical samples never change.
      variable=(window.crypto?.getRandomValues?.(new Uint8Array(1))?.[0] ?? 1)&1;
      draw();
    }
    function done(i,id,ok) {
      if(id!==epoch)return;
      stop();
      if(ok)heard.add(i);
      draw(ok ? "" : tr("再生できませんでした。もう一度押してください。"));
    }
    async function play(i) {
      if(!dialog.open || entered || document.hidden || !canPlay() || buttons[i].disabled)return;
      const playing=current===i;
      stop();
      if(playing)return draw();
      const id=epoch;
      current=i;
      draw(tr("{side} を再生中",{side:i===0?"A":"B"}));
      timeout=window.setTimeout(()=>done(i,id,false),10000);
      try {
        const ready=await Audio.playSample(phrase,canVary() && i===variable,ok=>done(i,id,ok));
        if(id!==epoch)return;
        if(!ready)return done(i,id,false);
        if(canVary())dialog.dataset.playing=String(i);
      } catch { done(i,id,false); }
    }
    buttons.forEach((b,i)=>b.addEventListener("click",()=>play(i)));
    choices.forEach((button,i)=>button.addEventListener("click",()=>{
      if(!shown || button.disabled || !dialog.open || !canPlay() || !canVary() || !Preferences.canWalk)return;
      leave();
      // A reload after choosing a reply should lead to the title again.
      if(window.location.hash==="#listen") {
        try { window.history.replaceState(window.history.state,"",window.location.pathname+window.location.search); }
        catch { /* An embedded player can disallow history updates. */ }
      }
      DepthWalk.startWalk(i===variable ? "fly" : "fixed");
    }));
    reveal.addEventListener("click",()=>{
      if(shown){
        fresh();
        buttons[0].focus();
        return;
      }
      if(heard.size!==2 || !canVary())return;
      shown=true;
      const fixed=Math.round(phrase[1].at*1000);
      const values=Audio.sampleGaps().map(ms=>fixed+ms).join(" · ");
      $("listen-values").textContent=tr("固定 {fixed} ms　回路 {values} ms",{fixed,values});
      draw();
      answer.scrollIntoView({block:"nearest"});
    });
    function open() {
      if(entered || dialog.open || $("passage")?.open || $("settings-dialog")?.open)return;
      fresh();
      dialog.showModal();
      dialog.scrollTop=0;
    }
    function leave() {
      stop();
      dialog.close();
      $("settings-gate").focus({preventScroll:true});
    }
    gate.addEventListener("click",()=>{$("settings-dialog").close();open();});
    close.addEventListener("click",leave);
    settings.addEventListener("click",()=>{
      leave();
      $("settings-dialog").addEventListener("close",open,{once:true});
      $("settings-gate").click();
    });
    dialog.addEventListener("cancel",e=>{e.preventDefault();leave();});
    dialog.addEventListener("close",()=>{if(!dialog.open)stop();});
    function pause() { if(dialog.open){stop();draw();} }
    document.addEventListener("visibilitychange",()=>{if(document.hidden)pause();});
    window.addEventListener("pagehide",pause);
    gate.disabled=false;
    window.addEventListener("hashchange",()=>{
      if(window.location.hash==="#listen")open();
      else if(dialog.open)leave();
    });
    if(window.location.hash==="#listen")open();
  }

  // E90: 英語の文は圧縮しても約100KBある。使う人だけが取る＝選んだとき、選ぼうと触れたとき、日本語を読まないブラウザで開いたとき。
  //   オフライン用には sw.js があとから保存する。取れなくても日本語の起動は止めない。言語は保存しない。
  const English = (() => {
    const wanted = !(navigator.languages || [navigator.language || "ja"]).some((tag) => /^ja\b/i.test(tag));
    let loading = null;
    function load() {
      if (loading) return loading;
      const controller = new AbortController();
      const timer = window.setTimeout(() => controller.abort(), 20000);   // 遅い回線でも、入口が日本語のまま開かないだけ待つ
      const take = (url, cache) => fetch(url, { signal: controller.signal, cache }).then((response) => {
        if (!response.ok) throw new Error("English catalog HTTP " + response.status);
        return response.json();
      }).then(Locale.install);
      const url = "locales/en.json?v=e91";
      // 前の版の言葉が保存されていることがある。使えなければ、保存分を通らない住所で一度だけ取り直す。
      loading = take(url, "default").catch(() => take(url + "&retry", "no-cache"));
      loading.catch(() => { loading = null; }).finally(() => window.clearTimeout(timer));   // 失敗したら、次に選んだときに取り直す
      return loading;
    }
    return { wanted, load };
  })();
  function setupLanguage() {
    const select = $("gate-language"), note = $("language-note"), early = () => { English.load().catch(() => {}); };
    const failed = "英語データを読み込めません。日本語では遊べます。 / English unavailable. Choose it again to retry.";
    const say = (text) => {
      note.textContent = text; note.hidden = !text;
      if (text) select.setAttribute("aria-describedby", "language-note"); else select.removeAttribute("aria-describedby");
    };
    let shut = [], choice = 0;
    async function change() {
      if (entered) return;
      const mine = ++choice;
      let trouble = "";
      if (select.value === "en" && !Locale.ready) {
        // 届くまで入口を止める＝日本語のまま物語が始まらない。待つあいだに日本語へ戻したら、すぐに開ける。
        if (!shut.length) shut = ["gate-enter", "gate-garden", "gate-depth"].map($).filter((door) => door && !door.disabled);
        shut.forEach((door) => { door.disabled = true; });
        say("Loading English…");
        try { await English.load(); }
        catch (_) { trouble = failed; }
        if (mine !== choice) return;
      }
      say(trouble);
      shut.forEach((door) => { door.disabled = false; });
      shut = [];
      if (!Locale.select(select.value)) { select.value = "ja"; Locale.select("ja"); }
      Music.label();
    }
    select.disabled = false;
    ["pointerdown", "focus"].forEach((type) => select.addEventListener(type, early, { once: true }));
    select.addEventListener("change", change);
    if (English.wanted) {   // 取得は起動と並べて済ませてある
      if (Locale.ready) { select.value = "en"; change(); } else { Locale.select("ja"); say(failed); }
    }
  }

  async function loadData() {
    // Bound both headers and body loading so a stalled connection reaches the
    // existing retry control instead of leaving the entry disabled indefinitely.
    const controller = new AbortController();
    const timer = window.setTimeout(() => controller.abort(), 10000);
    try {
      const rooms = "depths-shell.json?v=e91";
      // 更新中は、導入中の worker も同じ住所を取りに行く。控えを通すと、その一つが止まった時にこちらも待たされる。
      let updating = false;
      try { updating = !!navigator.serviceWorker?.controller; } catch { /* worker を使えない場所 */ }
      const res = await fetch(rooms, { cache: updating ? "no-store" : "no-cache", signal: controller.signal });
      if (!res.ok) throw new Error(`depths-shell HTTP ${res.status}`);
      if (res.url && !res.url.endsWith(rooms)) throw new Error("depths-shell of another release");   // 前の版の worker が、保存していた古い部屋を返すことがある
      const data = await res.json();
      if (!data || typeof data !== "object" || !data.start || !data.nodes || !data.nodes[data.start]) {
        throw new Error("depths-shell schema unavailable");
      }
      DATA = data;
    } finally {
      window.clearTimeout(timer);
    }
  }
  let entered = false;
  function enter() {
    if (entered) return;
    entered = true;
    // The cover follows the book in DOM order. Leaving its last button
    // focused takes the next Tab out of the game, even after it goes inert.
    if (gateEl.contains(document.activeElement)) document.activeElement.blur();
    gateEl.classList.add("gone");
    // E6(監査): enter 後はゲートボタンをタブ順から外す（不可視 opacity:0 のまま残ると
    // キーボードの Tab が最初の選択肢でなく見えないボタンへ着地し、focus が迷子になる）。
    const geBtn = $("gate-enter"); if (geBtn) geBtn.disabled = true;
    // E33 polish: opacity 0 の表紙を accessibility tree からも退場させる。
    // disabled → inert → aria-hidden の順で、押下直後の focus を不可視領域へ残さない。
    gateEl.setAttribute("inert", "");
    gateEl.setAttribute("aria-hidden", "true");
    gateEl.setAttribute("aria-busy", "false");
    $("reading-tools").hidden = false;
    sceneEl.tabIndex = 0;             // 表紙ではtab対象外。開始後はPageUp/Down等で本文を読める。
    $("settings-open").hidden = false;
    Spiral.consumeCycleBump();       // 前セッションで降下していた時だけ、ここで周回が一つ深まる
    applyCycleSkin();                // B4: consume 後の cycle で表紙スキンを取り直す
    // ★ここは「沈む」ボタンの実タップ（同一document・transient activation 有）の中。
    //   この手勢の中で AudioContext を生成＆resume するので、モバイルでも音が鳴り始める。
    try { Music.startPrimary(); }
    catch (err) { console.warn("[Hazama slice] sound failed to start:", err); }   // E90: 音が出なくても本文は始める
    renderNode(DATA.start || "zero");
  }
  // E57: 実行状態の初期化を restart から分離＝forgetAll が wipe と同期で呼ぶ（遅延 restart が世代で飛んでも消した記憶を書き戻さない）。
  function clearRun() {
    waysShown = null; waysTold = "";
    state.lantern = null;
    state.stars = null;
    state.garden = null; state.fromGarden = null;
    state.forest = null; state.fromForest = null;
    state.inlet = null; state.fromInlet = null; state.whale = null; state.ripples = null;
    state.id = null; state.sink = 0; state.dread = 0; state.returnPaths = RETURN_PATHS_START; state.maxSink = 0; state.observer = 1; state.steps = 0; state.belowLoop = 0; state.resisted = 0; state.refused = 0; state.resistBeat = null; state.rank = 0; state.cycle = 0; state.keepsake = null; state.recollection = null; state.waiting = null; state.visits = {}; state.rejoin = null; state.attunement = 0; state.echoDone = {}; state.activeTrunk = null; state.tonight = null; state.promise = false; state.wagered = false; state.path = []; state.met = []; state.laced = false; state.legacy = freshLegacy(); handwriting.night = -1;
    Audio.setAxis(null);     // E21: 全消去/再起動で音の軸色も従来の地へ戻す
    lastPhase = "surface";   // A4: restart/forget でも跨ぎ検知を初期化（再降下で最初の跨ぎが効く）
    const st = $("status"); if (st) st.textContent = "";
  }
  function restart() {
    revealToken++;
    clearRun();
    applyCycleSkin();        // B4: cycle=0 に戻ったので表紙スキンも 0（完全に従来どおり）へ
    document.body.classList.remove("surfaced", "omega");
    Plate.hide();
    if (Preferences.walkedToEdge && Preferences.canWalk) DepthWalk.begin();   // E90: 歩いて終えた人は、忘れた後も歩いて始まる
    renderNode(DATA.start || "zero");
  }

  // E90: 「戻る」を一段だけ受け止める。触れた時に履歴を一段足し、戻られたら Esc と同じことをする。
  //   続けて二度戻れば必ず離れる。表紙では足さない。
  function guardBack() {
    const history = window.history, note = document.createElement("p");
    note.className = "hz-back-note"; note.hidden = true;
    note.setAttribute("role", "status");
    const at = () => history.state?.hazama;
    const top = () => document.activeElement?.closest("dialog[open]") || [...document.querySelectorAll("dialog[open]")].pop();
    let armed = at() === 1, spent = false, escaped = -Infinity;
    function arm(e) {
      if (!e.isTrusted || !(entered || top())) return;
      // E90: Alt+← やマウスの戻るボタンも、ここへ先に届く。それで一段足すと、いつまでも離れられない。
      if (e.button > 2 || e.altKey || e.metaKey || e.ctrlKey || /^(Alt|Meta|Control|BrowserBack|GoBack)$/.test(e.key)) return;
      note.hidden = true;
      if (armed) return;
      try {
        history.replaceState({ hazama: 0 }, "");
        history.pushState({ hazama: 1 }, "");
        armed = true;
      } catch { /* E90: 埋め込みでは履歴を触れないことがある */ }
    }
    for (const type of ["click", "pointerup", "keydown"]) window.addEventListener(type, arm);
    window.addEventListener("popstate", () => {
      const was = armed;
      armed = at() === 1;
      if (!was || at() !== 0) return;
      const box = top();
      if (spent) spent = false;
      else if (box) { if (box.dispatchEvent(new Event("cancel", { cancelable: true }))) box.close(); }
      else if (!entered) return history.back();
      const place = top() || (entered && document.body);
      note.hidden = !place;
      if (!place) return;
      place.appendChild(note);
      note.textContent = tr("もう一度「戻る」で、この夜を離れます。");
    });
    // E90: Android の「戻る」は、開いた画面をブラウザが直接閉じる（Esc を伴わない cancel）。足した一段もそこで使い切る。
    window.addEventListener("keydown", (e) => { if (e.key === "Escape") escaped = performance.now(); }, true);
    window.addEventListener("cancel", (e) => {
      if (!e.isTrusted || e.target.tagName !== "DIALOG" || performance.now() - escaped < 500) return;
      if (armed) spent = true;
      if (armed || !note.hidden) history.back();
    }, true);
  }

  $("audio-toggle").addEventListener("click", () => Music.cycle());
  // E57: 入力モダリティ＝直前が mouse/touch/pen なら択の解放時に focus を着地させない（見えない focus への Space/Enter 一発で
  //   先頭の択が確定する誤爆を防ぐ）。キーボード/AT（pointerdown を伴わない）は従来どおり着地する。
  document.addEventListener("pointerdown", (e) => { landFocus = !(e.pointerType === "mouse" || e.pointerType === "touch" || e.pointerType === "pen"); }, true);
  document.addEventListener("keydown", () => { landFocus = true; }, true);
  // E56: Enter/Space の長押し（キーリピート）で、確定→次ノードの focus 着地（E25）→再確定…と連鎖しない。
  //   repeat の keydown だけ既定動作（click 発火）を止める。単押し・他キー・設定 dialog は従来どおり。
  document.addEventListener("keydown", (e) => {
    if (!e.repeat || (e.key !== "Enter" && e.key !== " ")) return;
    const t = e.target;
    if (t && t.closest && t.closest("#choices, .hz-gate, #forget-dialog, #passage")) e.preventDefault();
  }, true);
  setupReadingSettings();
  guardBack();
  // E47: CSSだけの有限カメラ。非表示/BFCacheで停止し、可視へ戻った位置から再開する。
  // timer・入力収集・保存・Audioには接続しない。
  const syncEntryMotion = () => document.body.classList.toggle("entry-motion-paused", document.hidden);
  document.addEventListener("visibilitychange", syncEntryMotion);
  window.addEventListener("pagehide", () => document.body.classList.add("entry-motion-paused"));
  window.addEventListener("pageshow", syncEntryMotion);
  syncEntryMotion();

  // 検証フック（本番にも同梱・QA ループと smoke が使う）: 任意ノードへ跳ぶ／状態を読む／縁・カードを直接出す。
  window.__hz = { go: renderNode, choose, state, isAttuned, edge: renderEdge, card: (a) => EdgeCard.draw(a == null ? isAttuned() : !!a), get sink() { return sinkNorm(); }, get attunement() { return state.attunement; } };

  // R4: PWA — 単一buildをインストール/オフライン対応に。/hazama/ スコープ（相対 sw.js）。
  function registerSlicePWA() {
    // Steam等の同梱app://版はbundle自体がoffline。Web用cacheを作らず配布側の更新に任せる。
    if (!["http:", "https:"].includes(window.location.protocol)) return;
    if (!("serviceWorker" in navigator)) return;
    try { if (!navigator.serviceWorker) return; } catch (_) { return; }   // E58: opaque origin（sandbox iframe 等）では getter が SecurityError を投げる
    const register = () => {
      navigator.serviceWorker.register("sw.js?v=e91", { scope: "./", updateViaCache: "none" }).then((reg) => {
        if (typeof reg.update === "function") reg.update().catch(() => {});
      }).catch((err) => console.warn("[Hazama slice] SW register failed:", err));
    };
    // fresh／current controller では inline boot が parse 中に追加するので load 前（load 待ち）。E56 の cachedShell 経路
    // （takeover を 10s 待ってから起動）では load 後に走るので readyState=complete の分岐を通る。
    if (document.readyState === "complete") register();
    else window.addEventListener("load", register, { once: true });
  }
  Promise.all([loadData(), English.wanted ? English.load().catch(() => {}) : null]).then(() => {
    const gb = $("gate-enter");
    const gateNote = $("gate-note");
    // E1: 記憶（spiral 層）を読む。戻ってきた観測者には表紙が応える＝入口の言葉が変わる。周回の加算は enter（「沈む」の実タップ）まで保留。
    const returning = Spiral.load();
    applyCycleSkin();          // B4: 読み込んだ周回で表紙スキン(--cycle-hue/pan)を立てる（cycle=0 は従来どおり）
    if (returning) {
      setupRecollection();
      // E8: 戻ってきた観測者の表紙に、別の観測の痕跡がひとつ漂う（種・決定論＝あなたは最初の一人ではない）。
      const foreign = Drift.pick((worldSeed() ^ 0x7a3b1c9d) >>> 0);
      const inner = document.querySelector(".hz-gate-inner");
      if (foreign && inner) {
        const p = document.createElement("p");
        p.className = "hz-gate-drift";
        const quote = document.createElement("span");
        quote.setAttribute("data-i18n", ""); quote.setAttribute("data-i18n-text", foreign.t);
        quote.textContent = "「" + foreign.t + "」";
        p.appendChild(quote);
        const m = document.createElement("span");
        m.className = "hz-gate-drift-mark";
        m.textContent = "ほかの夜に、誰かが残した一行";
        m.setAttribute("data-i18n", "");
        p.appendChild(document.createElement("br"));
        p.appendChild(m);
        inner.appendChild(p);
      }
    }
    Glitch.update(0.42, 0.16);       // 表紙の浅め深度
    Glitch.start();
    // 「沈む」の実タップ＝同一document の手勢。この中で enter()→Audio.start()→resume() が走る
    // ＝モバイルで AudioContext を堅牢に解禁できる（cross-document iframe・全画面オーバーレイは廃止）。
    gb.addEventListener("click", enter);
    DepthWalk?.enable();
    const walk = $("gate-garden");
    if (walk && Passage) {
      walk.addEventListener("click", () => Passage.open());
      walk.disabled = false;
      walk.hidden = false;
    }
    // すべての復元・描画・listener配線が成功してから、最後に入口をreadyへする。
    if (gateNote) gateNote.textContent = "どこから入っても、途中で行き来できます。\n音は、いつでも消せます。";
    gateEl.setAttribute("aria-busy", "false");
    gb.disabled = false;
    setupLanguage();      // E90: 言葉が先。#listen で開いたときは、次の行がもうボタンの文字を描く
    setupListening();
    registerSlicePWA();   // E90: 保存は入口が開いてから。英語や部屋の文と、細い回線を取り合わない
  }).catch((e) => {
    registerSlicePWA();
    const gb = $("gate-enter");
    const gateNote = $("gate-note");
    if (typeof window.__hazamaArmRetry === "function") {
      window.__hazamaArmRetry("深度データを読み込めません。再試行してください。", "The story could not be loaded. Please try again.");
    } else {
      if (gateNote) {
        gateNote.textContent = "深度データを読み込めません。再試行してください。";
        gateNote.classList.add("is-error");
      }
      if (gb) {
        const label = gb.querySelector("span");
        if (label) label.textContent = "再試行";
        gb.disabled = false;
        gb.addEventListener("click", () => window.location.reload(), { once: true });
      }
      gateEl.setAttribute("aria-busy", "false");
    }
    console.warn("[Hazama slice] load failed:", e);
  });
  window.removeEventListener("error", stuck);
})();
