# Stack Index — Hazama

触る前に見る地図。いまの形だけを書く。
作業の進め方は [AUTONOMOUS-RUN.md](AUTONOMOUS-RUN.md)、仕事の一覧は [BACKLOG.md](BACKLOG.md)、
版ごとの変更は [CHANGELOG.md](../CHANGELOG.md)。前の版の細かい仕組みは [archive/stack-index-history.md](archive/stack-index-history.md)。

## 守ること

静的な Web のまま。ビルド、依存、音源ファイルは足さない。公開 URL、保存キー、`depths-shell.json` の形は相談なしに変えない。
全部は [AGENTS.md](../../AGENTS.md) の Hard Rules。

## 物語の流れ

零章 → 深度Aの「五つの水門」で道を選ぶ → 深度Zで合流 → 深度Ω → その先（`below`、終わりがない）か「夜の向こう」（`reborn`）→ 結末 → もう一度沈む・庭へ帰る・すべて忘れる

- 道は五つ。水門は初めての夜から五つとも見え、並びはいつも流れ `reso`・身体 `soma`・構造 `deep`・崩壊 `casc`・並行 `other`（`SLUICES`）。崩壊は二夜目、並行は三夜目から開く（深度Aの選択の `minCycle`）。
- 結末は二つ。認識が6（`ATTUNE.omegaThreshold`）あれば、最後にその6を手放して、核の外周へ行ける。手放さなければ浮上。次の夜へ持っていける認識は、どちらでも3まで（`ATTUNE.carry`）。戻り道を3本（`WAYS_HOME`）残して浮上すると、玄関のようすが変わる。どれも正しい帰り方。
- 認識は、戻り道を1本使って進む選択と、零章で灯を隠す選択で +1。五つの水門は、使いも灯しもしない。戻り道が尽きたら増えない（Ωから `below` へ下りる選択だけは、使わずに +1）。鏡の門（QとZ）で、今夜見た自分の記憶を選ぶと +1、借り物の記憶で −1。浅い選択（構造の道の深度J）でも −1（深度Aの選択では減らない）。初めての夜に6へ届くには、戻り道5本に加えて、鏡の門かΩの先の1つがいる。
- 鏡の門が尋ねるのは、今夜ほんとうに出会った記憶だけ（`witness`）。月で昨夜の一節を読み返しただけなら、正解にも誤答にも使わない。今夜あらためて出会えば正解になれる。歩いて何も聞かずに来た夜は、鏡は暗いまま問わない。
- 戻り道は一晩に5本で、その夜のうちは増えない。次の夜は、結末からでも「夜の向こう」からでも5本に戻る（`freshNight`）。戻る選択は、部屋の深さ（`observer`）が3（`RESIST_STRAIN`）未満なら1本使う（深度Cからは手前の深度Bへ戻れる）。3以上は引き込まれて減らず、9（`DEEP_LOCK`）以上は戻れない。
- 通った門への返事は `GATE_REPLIES`（次の部屋の一行目。本文の一行と、歩く画面の短い一行）。並びは `depths-shell.json` の選択と同じ。0 は、着いた部屋の本文がそのまま答えになる門。
- 歩く画面の門は、本文の選択ボタンと同じもの。鍵のかかった選択も門として見えるが、通れない。どちらで選んでも同じ `choose` を通る。

## どこから始めるか

| 直すもの | 始める場所 | 忘れやすいこと |
|---|---|---|
| 文章 | `depths-shell.json` の部屋（`lines` と `choices`） | 二夜目からの言い換え `NODE_VARIANTS`・`CHOICE_VARIA`、歩く画面の一行 `Hollow` の `places`、英語 `locales/en.json`（見出しは日本語の文そのもの） |
| 絵 | 地下は `paintHollow`、庭は `paintGarden`、入江は `sailCove`、森は `Forest`、読む画面と結末は `Plate`。画像は `assets/` と `storySceneFor` | 画像を足したら `sw.js` の `OPTIONAL_PRECACHE_URLS` にも足す |
| 音 | `Audio`。庭・入江・地下の三音は `Inlet.phrase` と `Inlet.bridge` | 沈む音と回路の説明は [E45](../playtest/world-audio-e45.md) と [E46](../playtest/fly-circuit-e46.md)。最後は人の耳で決める |
| 歩く | 地下は `DepthWalk`（動き）と `Hollow.plan`（足場と門）、庭は `stroll528` と `GardenPath` | 門の前で止まっても話は進まない。遊び方と確かめ方は [gardens-e72.md](../playtest/gardens-e72.md) |
| 読む | `renderNode` が部屋を組み、`renderChoices` が選択を出す | 選択は全部が読めてから、まとめて押せるようになる |
| 保存 | `Spiral`（キーは `hazama_spiral_v1`） | 旅の途中の状態と設定は残さない。一度だけの案内を見た印は別のキー |
| 起動・更新 | `index.html` の末尾のスクリプト、`sw.js`、`loadData` | 版の8か所をそろえる（AGENTS.md の Version / Cache Discipline） |
| 検査 | `node scripts/hazama-check.mjs` | 下の「検査」 |

## ファイル

| ファイル | 中身 |
|---|---|
| `index.html` | 表紙（`#gate`）、読む画面（`#scene`・`#choices`）、庭（`#passage`）、地下（`#hollow`）、道案内（`#soundings`）、聴き比べ（`#listening`）、設定、忘れる前の確認。末尾に、更新を待って `slice.js` を読み込むスクリプト |
| `slice.js` | ゲームの動きすべて（次の表） |
| `slice.css` | 見た目。`body` の `data-phase`（沈み具合）と、class の `on-page`・`on-shore`・`reading-comfort` で切り替わる |
| `depths-shell.json` | 72の部屋（うち10は寄り道 `det_*`）と、深いほうの結末の文 `edge` |
| `locales/en.json` | 英語の訳。見出しは日本語の文そのもの。画面に出る日本語に訳がないと `reading-locale-smoke` が落ちる |
| `sw.js` | オフライン用の保存。起動に要る6件を先に、表紙の絵、英語、ほかの絵の順に後から。HTML は通信が先、ほかは同じ版の保存が先。別の版の印がついたファイルには、保存した分を渡さない |
| `lp.html` | 紹介ページ。ゲームのコードは使わない |
| `assets/`、`icons/`、`manifest.webmanifest` | 絵（庭の18枚は `assets/gardens/`）、共有用の画像、ホーム画面のアイコンと名前 |

`tools/` は絵と音の試作で、本編は読み込まない。

## slice.js の区画

だいたい上から順。左の語で検索する。

| 検索する語 | 中身 |
|---|---|
| `const Preferences`、`const Locale`、`const English` | ページの中だけの設定、日本語と英語の切り替え、英語の文を使う人だけが読み込む仕組み |
| `const ATTUNE =`、`const RESIST_STRAIN`、`const DEEP_LOCK`、`function recognitionAfter` | 認識と戻り道の基準の数、認識の増減 |
| `const Spiral` | 記録の読み込み、保存、消去 |
| `function readScene`、`const Follow` | 「続きを読む」、本文の自動の送り |
| `function genBelowNode` | 深度Ωの先の、毎回変わる部屋 |
| `const NODE_VARIANTS`、`const Drift` | 二夜目からの言い換え、流れ着く別の声と遺言 |
| `const ECHO_BANK`、`const CHOICE_MEMORIES` | 拾える記憶、結末で思い出す選択 |
| `const DETOURS`、`function tonightRooms`、`const Route` | 寄り道、構造の道で今夜通る部屋（26のうち一部）、合流 |
| `function paintWays` | 戻り道（●）と認識（◆）の印。歩く画面と読む画面で同じもの |
| `function applyAtmosphere`、`function storySceneFor` | 深さで変わる色と音、部屋ごとの場面絵 |
| `function renderNode`、`function arrivalOpening`、`function waitingScene` | 部屋を組む。直前の選択への返事 |
| `function gatesOf`、`function renderChoices`、`function renderEchoChoices` | 門と同じ印と色の選択、鏡の門の問い |
| `function choose`、`function resolveResist`、`function freshNight` | 選んだ結果、戻ろうとした結果、次の夜の始まり |
| `function renderEdge()`、`function renderEndingRecord`、`function descendAgain`、`function forgetAll` | 結末、「降下と記憶の記録」、次の夜、忘れる |
| `const Audio`、`const Music` | 沈む音と応答、音のボタン |
| `const Glitch`、`const EdgeCard` | 深いところの音の裂け、「画像で残す」 |
| `const Forest`、`const GardenPath`、`function paintGarden`、`function stroll528` | 夜汽車の先の森、石橋の庭 |
| `const Inlet`、`function sailCove` | 三粒を植える入江 |
| `const Passage` | 庭の進み方（表紙から池、九つの庭、駅） |
| `const Hollow`、`const StarKnot`、`function chartHollow`、`function paintHollow` | 地下の72か所の名前と形、星結び、地図、絵 |
| `const Plate` | 読む画面と結末の挿絵 |
| `const DepthWalk` | 地下を歩く、門、道案内、記憶 |
| `function setupReadingSettings`、`const RECOLLECTIONS`、`function setupListening`、`function setupLanguage` | 設定、もう一度開いた表紙に出る場面、聴き比べ、言語 |
| `async function loadData`、`function enter()`、`function registerSlicePWA` | データの読み込み、読み始める、オフラインの登録 |
| `window.__hz` | 検証用。読み始めたあとにブラウザのコンソールで `__hz.go("B")` と打つと、その部屋へ移る |

## 検査

```bash
node scripts/hazama-check.mjs
```

- 文書は `scripts/autonomy-docs-smoke.mjs`。必要な文書、リンク、スクリプト名、試遊案内のボタン名、記録の日付を見る。
- 本編は `scripts/build-consistency-smoke.mjs`。先頭の `import` が、一緒に動く検査の一覧。
- 画面は [browser-smoke-fallback.md](browser-smoke-fallback.md)、実機の追加とオフラインは [pwa-install-offline-checklist.md](pwa-install-offline-checklist.md)、
  人の感想は [human-playtest-template.md](../playtest/human-playtest-template.md)。
- `scripts/garden-review.mjs`（庭の音の書き出し）と `scripts/project-fly-circuit.mjs`（回路データの縮約）は制作用で、検査には入らない。
