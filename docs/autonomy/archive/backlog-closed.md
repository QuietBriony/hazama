# Backlog 保管

`docs/autonomy/BACKLOG.md` から移した文。書いた時のまま。リンクは元の場所（`docs/autonomy/`）から見た書き方。
前半は閉じた項目。後半は、まだ開いている項目の、短くする前の説明（2026-12-25 に移した）。

---

# 閉じた項目

### HZ-BL-003 — Gate Run balance evaluation after notes
- priority : P1
- scope    : balance
- agent    : either
- human-gate: no
- status   : retired — 2026-06-12 逆統合で Gate Run 資源ゲームを撤去、対象消滅
- source   : `docs/hazama-game-dev-plan.md`
- detail   : （歴史）forward 版 Gate Run の数値調整枠。現ビルドの手触り調整は
  `slice.js` の ATTUNE / RESIST_STRAIN / DEEP_LOCK 定数＋manual play note で行う
  （HZ-BL-002 のメモが前提）。

### HZ-BL-015 — Sensory Response production governor
- priority : P2
- scope    : runtime(audio) / verify
- agent    : either
- human-gate: approved — 2026-08-02にユーザーがproduction mergeを明示承認（実機試聴済みとの記録ではない）
- status   : done — E31 production採用・公開済み。E33〜E35 follow-upも自動検証し、2026-08-30の明示承認で公開
- source   : Three.js browser-game事例＋Music Stack設計harvest（2026-08-02）
- detail   : `docs/SENSORY-RESPONSE-CANDIDATE.md` と `tools/sensory/` にSensory Frame純粋モデルと
  native Web Audio試聴labを置き、E31では既存の単一
  `Audio`にmobile light／reduced-motion static、compressor、visibility lifecycleだけをnarrow統合。
  Tone/CDN/sample/storage/通信なし。public route/storage/depths schemaは変更せず、version/PWAを同期。
  E33 polishで表紙load status＋enter後inert/aria-hiddenを加え、Sensory Frame smokeも単一checkへ収録。
  E34 closeout polishで、`hidden`な音chipがCSSの`display:inline-flex`により表紙へ漏れる競合を塞ぎ、
  短画面の多択scroll、失敗時の再試行、視覚ゲージのSR要約を追加。inline bootの構文とversion handoffも
  固定値に依存しないsmoke契約へした。E35では旧SW更新時の旧CSS＋新JS混在を、takeover後の入口reloadで防いだ。
  公開済みE32（終端描画・OG修正）も保持。端末固有の音量差が見つかった場合だけ別itemでnarrow tuneする。

## Done

### HZ-BL-029 — 構造B↔C再訪の認識加点を試遊で判定
- priority : P1
- scope    : balance / verify
- agent    : either
- human-gate: yes
- status   : done — E90 の候補で実装し、agent が確認（2026-12-26）
- result   : 戻る選択は戻り道を1本使い、戻り道が尽きたら認識は増えない。行き来で数を稼げなくなった。二度目に何に気づいたかは HZ-BL-018 で聞く。
- source   : 2026-09-27 E54ローカルの退路0本試遊
- detail   : B→Cの深い択とC→Bの退路を繰り返すと、戻り道が0本になった後も
  B→Cのたびに認識が3/6→4/6と増え、沈下は深まる。E3の「deep:trueなら毎回+1」には合うが、
  初見に「読み直して発見した」よりも閾値稼ぎに見える可能性がある。
  B→C→Bの再訪は作品の核でもあるため、回数だけで一律に加点を止めない。
  まず初見/再訪の人間試遊で発見・代償・Ω到達の納得感を確認し、必要なら初回の深い読みと
  意味のある再訪を残す加点規則を提案する。数値/進行/保存の変更は別候補として検証する。
  E66ではCを再訪したとき、戸より先に手が合図を打つ。再訪した人には「二度目、何に気づいた？」と聞き、加点の調整が必要かを判断する。

### HZ-BL-034 — reborn からの物語内再降下で退路が必ず失敗する機構の採否（C の failTo 不在を含む）
- priority : P2
- scope    : balance / research
- agent    : either
- human-gate: yes
- status   : done — E90 の候補で実装し、agent が確認（2026-12-26）
- result   : 「夜の向こう」から零章へ続けて潜る夜も、結末から潜る夜と同じ状態で始まる（`freshNight`）。戻れるかどうかは部屋の深さで決まり、「雨の玄関」で戻れないときは先の部屋へ落ちる（`failTo` を足した）。
- source   : 2026-10-23 E56 レビュー輪（レンズ1/3）
- detail   : reborn[0]「もう一度、零章から沈む」は descendAgain と違い transient（観測者≥18・沈下・戻り道）を持ち越す。
  その周回では zero/C の retreat が観測者≥DEEP_LOCK で必ず失敗（消費0・沈下+2・「上が、もう無い」）する。
  E56 は表示だけを実挙動に揃えた（「戻り道は効かない」）。機構として意図か、再降下で観測者を初期化するかは設計判断。
  併せて C[2] は failTo が無く、失敗時に「上が、もう無い」と言いながら上の B へ戻る（物語データ）。
  進行値・分岐グラフ・depths schema に触れるため、人間の判断と Codex の narrow 実装で扱う。

### HZ-BL-036 — 見た目の human-gate 群（E56 レビューで記録・値は実機の目で）
- priority : P2
- scope    : verify
- agent    : human
- human-gate: yes
- status   : done — E90 の候補で実装し、agent が確認（2026-12-26）
- result   : 結末と読む画面は、歩く地下と同じ筆で描く。画面の乱れの絵と曼荼羅は外した。表紙は新しい絵（縦116KB・横130KB）。五つの水門の言い換えは今の本文に合わせて書き直した。設定の小さな説明文の見た目も付けた。見た目の良し悪しは HZ-BL-027・032 で人が見る。
- source   : 2026-10-23 E56 レビュー輪（レンズ1/4・QA 追補）
- detail   : (1) 終端 stage の固定 filter（surfaced .50／omega .52）が E55 の通常時（sink=1 で .60）より暗く、hue-rotate も
  掛からない。(2) グリッジのゴーストは旧 hero（key.webp・中央 crop）で、入口 entry-e47 や E55 の crop と別構図。
  (3) 入口画像 1.24MB（可逆 VP8L・初回転送の 88%）の可逆/不可逆。(4) reduced の leak 静止値（0↔0.08 の明滅）。
  (5) E49 の A[0] 変奏は E55 の上書き（B/B_soma 訪問後）で実質使われない＝どちらを正とするか。
  (6) `hz-settings-hint` に CSS 規則が無い（意図か）。値・絵・文案は人間の判断で、agent は提案まで。

### HZ-BL-037 — depths の文言・データ提案（E57 レビューの作家判断分）
- priority : P2
- scope    : docs / balance
- agent    : human
- human-gate: yes
- status   : done — E90 の候補で実装し、agent が確認（2026-12-26）
- result   : 費用は門の印（●と◆）で全部の選択に出る。前置きなしに出ていた八観の語と「観測者を増やす」の行は書き直した。五つの水門の記憶の断片は今の本文の一節に替えた。核の外周で、戻り道を残した夜と使い切った夜の文を分けた。`_meta` の古い説明だけ HZ-BL-041 に残る。
- source   : 2026-10-23 E57 第2輪レビュー（レンズ6: depths 監査）
- detail   : (1) E[1]「戻り道（だが…）」・G[1]「止めても圧は消えない」は観測者 3〜8・残>0 で −1 を消費するのに費用を書かない
  （隣の [0] は書く）。(2) E55 で A の八観一覧を外した後、T[4]「八観の、上位相」・V[5]「観察者観」が構造の道では前置きなしに出る。
  (3) ECHO_BANK.A「表皮が剥がれ…」は E49 以前の A[0] の語（現 A[0] は「ピクセルが浮き／鉄錆色の配線」）。(4) reborn 変奏 #1/#2 の
  「木目」が reborn[1] と像を重ねる。(5) M[0]「観測者を一枚増やす」・H[0]「二重観測者」・below[1] は観測者数が増えない（max 規則）。
  (6) edge の sankLines と heldLines が初版から同一＝Ω 側の sank 分岐が効いていない。(7) _meta.schema/about の古い記述、
  maps_to/procedural/branch・冗長な failTo/back。文言とデータの変更は作家の判断で、agent は提案まで。

### HZ-BL-038 — 分岐機構の設計判断（E57 レビューの見送り分）
- priority : P2
- scope    : balance / runtime
- agent    : either
- human-gate: yes
- status   : done — E90 の候補で実装し、agent が確認（2026-12-26）
- result   : 鏡の門の借り物の記憶は、足りなければ今夜通っていない部屋からも選ぶ。戻れるかどうかは部屋の深さだけで決まる（`roomDepth`）。初めての夜の寄り道がいつも同じなのは、同じ人が初めての夜を遊ぶのは一度なので、そのままにした。
- source   : 2026-10-23 E57 第2輪レビュー（レンズ6）
- detail   : (1) エコー門の偽候補は未訪問の ECHO_BANK からだけ選ぶため、構造の道を 1 周し det_* も見ると偽が 0 になり、門が
  「真 1＋逸らし」だけ（必ず +2）になる（実 seed で cycle5 以降）。偽 0 なら門を出さない／固定の偽断片／バンク拡張のいずれか。
  (2) cycle0 の J[2]（表層読み）は seed 入力が常に同じで毎回 det_eightview（初見不変の帰結。散らすなら transient を seed へ）。
  (3) cycle≥1 で A から入る寄り道の observer（3〜5）で C[2] の退路が浅い/中盤分岐に分かれ、ビートの有無が変わる。
  いずれも進行値・分岐結果が変わるので BACKLOG で claim してから。

### HZ-BL-039 — 英語試作の翻訳判断（E57 レビューの見送り分）
- priority : P2
- scope    : docs / runtime
- agent    : human
- human-gate: yes
- status   : done — E90 の候補で実装し、agent が確認（2026-12-26）
- result   : 全部の文を一人称と同じ用語にそろえて訳し直した。結末の記録、言葉の出どころ、音のボタンも英語になる。英語話者が読むのは HZ-BL-020。
- source   : 2026-10-23 E57 第2輪レビュー（レンズ7: 英語カタログ）
- detail   : (1) 人称: 浮上側結末の self 行「あなたは光のほうへ…」が "I rise…"（他 2 行は you）、zero/A の self が you、Ω/reborn の
  cold/danger が I（意図か）。(2) 訳語ゆれ: 周回=cycle/loop、外殻=outer shell/shell/threshold、賭け=stake/wager、降り方=way down/path/
  descents、痕跡=Trace/A trace。(3) 結末記録カードの英語版に「降り方」「未達のヒント」「（合致）」「外殻踏破」が無い。
  (4) 音 chip の英訳が状態（Sound on/off）で日本語（鳴らす＝動作）とずれる。(5) lang 属性の明示は 5 箇所のみ（未訳が入ると英語発音で
  読まれる）＝共通ヘルパ化。(6) language-note に「記憶のない最初の降下が対象」を明記（記憶ありでは本文行に日本語の変奏が出る）。
  (7) 遺言マーク「・遺言／深度N」の英訳。暫定訳の案はレビュー記録にあり、採否は人間。

### HZ-BL-048 — 昨夜の星と今夜の記憶
- E91 で完了。水門から脇道に出ると消えていた星の返事と、同じ物のそばでの読み返しを直した。月で比べた一節だけでは鏡の正解にも誤答にもしない。選んだ結果が伝わるかは HZ-BL-018 で引き続き人が確かめる。

### HZ-BL-044 — 更新時にCSSとJSの版が片方だけ揃った場合の起動判定
- scope: smoke
- status: done — 混在する2通りを既存の起動テストに追加。実機の更新・オフライン受入はHZ-BL-001で継続。

### HZ-BL-043 — 狭い画面で現在地の見出しを最後まで読む
- scope: runtime / verify
- status: done — E60候補。日本語・英語の深度Zで折り返しと操作をブラウザ確認。
- human-gate: no（実機PWA・読み心地の評価は既存の001/002で継続）

### HZ-BL-033 — 深度データの通信停止から起動を復旧する ✅ 2026-10-02
- scope: runtime(narrow) / smoke / verify
- status: done — E55.1実装・agent確認済。採用・配信状況はSESSION-LEDGER参照。
- human-gate: no（本不具合の再現・修正。実機の体感/販売品質のhuman gateは別）
- source: 独立worktree `codex/one-bug-20261002` の未決通信再現
- 深度データのheaders/本文が停止しても10秒で既存の再試行へ移る。
  通信復旧後に再試行→零章→A→身体の道を操作し、記憶文字列一致を確認。
  [再現・検証メモ](../playtest/boot-data-timeout-e55-1.md)に根拠と未検証を記録。
- production関数の依存なしsmokeでheaders/本文待機・復旧・各エラー・期限解除を検証。
  標準checksと実Chromiumの部分JSON停止・通常操作・offline復元を確認。
  001/002/018/032など既存のhuman gateは継続。

### HZ-BL-028 — 結末の選択肢の表示前入力を防ぐ ✅ 2026-09-23
- scope: runtime(narrow) / smoke / verify
- status: done — E48公開・agent確認済（実機の体感/販売品質のhuman gateは別）
- source: Advisor的な判断役で進める提案への「すすめて」、既存スマホ公開版への反映に「お願い」
- 結末の2択の表示前clickを実再現し、初期disabled/表示開始時有効化で保護。
  古い出現タイマーによる再有効化も防ぐ。音/物語/数値/保存/画像/CSSは維持。
- hazama-check 2 PASS / 0 FAIL / 0 SKIP。ローカル通常/軽減の結末、公開身体→浮上→再降下を確認。
  公開の表示前入力遮断、200/360ms境界、忘却取消、連打でも1周、320px/文字130%をPASS。
  E47→E48の公開SW/CSS/JS更新と記憶保持、cache済みoffline入口、console error/warning 0。
- 再現・制限・公開証跡は`docs/playtest/ending-choice-preappearance-e47.md`。
  実iPhone/Safari・初見・聴感・販売品質のhuman gateは閉じない。

### HZ-BL-022 — 忘却の誤操作防止と読書優先表示 ✅ 2026-09-05
- scope: runtime / smoke / verify（実装/agent確認のみ）
- source: 「あなたの基準で、steam あげるレベル磨き進めて」
- 一回の誤タップで記憶が消えることを実UIで再現し、native確認画面へ分離。初期focusは「記憶を残す」。
  取り消し/再表示/連打/close予約/古い結末で記憶を壊さない。明示確認でのみ既存の忘却へ進む。
- 読書優先で本文の背面を不透明にし、文字と操作を明瞭に、背景の明滅/揺れを抑える。既定オフ・ページ内のみ。
  本文をTabで辿り、キーでscrollできる。読み戻し中にnear-bottom判定が追従を復活させる競合も実ブラウザで修正。
- production smokeと日英4通し経路、320×568/130%、設定/忘却のfocus、通常/reduced、無音開始、offline再降下を確認。
  既定の字送り/演出/音と、原文/分岐/数値/保存形式を維持。追加操作は日英対応、全編翻訳の範囲は拡張しない（`?v=e44`）。
- Steam登録/PC包装/提出、募集/送信/人間の試遊は未実施。HZ-BL-018 / 020 / 001 / 002 / 012は未完了のまま。

### HZ-BL-021 — 参加者向け試遊案内と検証の改行耐性 ✅ 2026-09-05
- scope: docs / smoke
- source: E43後の「推奨進めて」＝人に渡す準備を詰め、返答を修正へつなぐ
- 実施側のネタバレを含む手順と参加者用の日英案内を分離。公開ゲームリンク、設定/中断の案内、
  プレイ後の3問を用意。日本語自由試遊と英語指定ルートを混ぜず、返答・観察・未確認を分ける。
- 匿名要約の扱いを明示し、生の回答を公開repoへ貼る旧テンプレートの誘導を修正。
  Englishの道案内は実カタログの選択肢ラベルと照合するsmokeを追加。
- baselineでWindows checkoutのCRLFを訳抜けと誤判定するFAILを再現。
  HTMLのtextContentに合わせた改行正規化とLF/CRLF/CRの回帰確認で是正。runtime変更・版bumpなし。
- 完了したのは準備と検証修正のみ。募集/送信/人間の試遊は未実施、HZ-BL-018 / 020 / 001 / 002 / 012は継続。

### HZ-BL-019 — 体験版候補の読む/聴く設定 ✅ 2026-09-05
- scope: runtime / smoke / verify
- source: E41後の「進めて」＝初見テスト前にPCでも自分の読み方・音量で遊べる状態へ
- 表紙とプレイ中から文字サイズ（本文/択/説明文）、自動全文表示、音のオン/オフ、音量を変更。
  native dialogで背景を隔離し、閉じる/Escのfocus復帰と短画面のscrollを確認。
- ページ内設定のみ。storage/原文/ルート/バランスは不変。音量はcompressor後で最大1倍、
  深度・glitch・再生再開がユーザー指定を上書きしない。無音開始とOS reduced-motionの優先を維持。
- production codeを使う設定/音量/自動全文smokeと、PC/320px実ブラウザで確認。`?v=e42`。
  HZ-BL-018の初見評価、HZ-BL-001/002/012の実機・taste・耳は未完了のまま。

### HZ-BL-017 — 選択肢出現と確定待ちの競合 ✅ 2026-09-05
- scope: runtime(narrow) / smoke
- E39の実ブラウザで、最初の択を押した後の140ms内に別の択の出現タイマーが発火すると、
  disabledが解除され二重選択できることを再現。深度Bは遷移2回・沈下+4、エコー門は認識12→11。
- 通常・エコー門・縁で確定を共有し、受理時に古い描画予約を失効。出現・遅延確定はトークンと
  現在のDOM所属を確認する。修正後は同じ条件で遷移1回・沈下+3、エコー門の認識12を維持。
- `scripts/choice-commit-smoke.mjs`を単一checkへ収録。既存実装でFAILを確認後、修正でPASS。
  入口→Ω→再降下、浮上→忘却、320px幅、offline降下も確認。`?v=e40`。

### HZ-BL-016 — 縁カード共有の帰還リンク ✅ 2026-09-04
- scope: runtime(narrow) / smoke
- 実ブラウザとコード監査で、縁カードの Web Share が画像＋title だけで正規 URL を payload に含めず、
  受け取った側のクリック可能な帰還路が欠けることを確認。対応端末では画像＋一行コピー＋正規 URL を共有し、
  組み合わせ非対応は従来の画像共有、Web Share 非対応は PNG 保存へ fail-safe。カード内の既存 URL 表記も保持。
- public route / `hazama_spiral_v1` / depths schema / 音 / 自動外部送信は不変。`?v=e39`。

### HZ-BL-011 — spiral 記憶のエッジ堅牢化 ✅ 2026-07-07
- scope: smoke / runtime(narrow)
- E4 で実装済みだった spiral guard（`hazama_spiral_v1`）を Hermes が独立検証。
  Local Chrome headless + CDP で壊しデータ matrix 6/6 PASS: 壊れた JSON、型異常、
  visits 値浄化/上限 clamp、旧 forward keys (`hazama_state_v2` / `hazama_run_v1`) ignore+非削除、
  `getItem` SecurityError boot、`setItem` QuotaExceeded during first descent no-op。
  新規欠陥なし・runtime / PWA version / cache 無変更。

### HZ-BL-013 — E5 視覚の磨きとパターン変化 ✅ 2026-06-13
- scope: runtime(visual) / css
- A=浮上ウォッシュ（body.surfaced 6規則）・below∞ seed 畳み込み（XOR 恒等で後方互換）・
  ガーデン構図モード4種（砂紋主体/石組群/市松崩落/渦中心）・phase 跨ぎ句読点（深化のみ・一度きり）。
  B=hover/focus-visible・peel ぎざ縁3種・タイトル RGB ずれ再接続（dead CSS 回収）・周回スキン。
  レビューで仕様起因バグ1件修正（cycle=0 スキンが -10deg になる剰余式→明示 guard）。`?v=e5`。
  検証メモ: 非表示ドキュメントでは CSSTransition が time0 凍結し !important より優先される＝
  computed 検証は transition 中立化（*, *::before, *::after）で行う。

### HZ-BL-009 — E2 原典給餌 ✅ 2026-06-12 (commit cc89b72)
- scope: runtime / data
- 原典30本→sonnet カタログ→opus 草稿→Fable レビュー→適用。NODE_VARIANTS 19キー・
  detour +5（DETOURS 登録込み）・below 9軸+2/SELVES・VOICES+4/scrawl 各+3・
  ECHO_BANK 24・deep:true 14。surface+__rejoin の罠は descend 化で回避。`?v=e2`。

### HZ-BL-010 — E3 認識2.0 ✅ 2026-06-12 (commit 2a8db3f)
- scope: runtime
- deep gain / 表層侵食(floor0) / エコー門 Q・Z（真+2/偽−1+dread/逸らし0・周回毎一度・
  決定論・echoDone は spiral 非保存）。smoke 契約追加。実ブラウザ全経路検証済み。
  手触りの最終判断は HZ-BL-002 タッチパスへ。`?v=e3`。

### HZ-BL-008 — E1: spiral 記憶・縁カード・docs 逆統合完遂 ✅ 2026-06-12
- scope: runtime / smoke / docs
- spiral 層（周回/認識/痕跡）を `hazama_spiral_v1` へ永続化（transient は保存しない・
  「すべて忘れる」だけが消す・「沈む」の実タップで周回+1）。縁を二択
  （もう一度沈む / すべて忘れる）＋共有カード（1080×1350 PNG・Web Share/保存）に。
  README / AGENTS / autonomy docs を没入版単一ビルドへ現行化し、`build-consistency` に
  version 三点同期・spiral 契約・docs 参照整合を追加（`?v=e1`）。

### HZ-BL-000 — Autonomy engine import ✅ 2026-05-16
- scope: docs / smoke
- `music-stack` の自律開発エンジンを参考に、Hazama 用の `docs/autonomy/`、
  `AGENTS.md`、Codex/Claude 共同開発ガイド、`scripts/hazama-check.mjs` を追加。
  runtime / PWA cache / Music payload は変更しない。

### HZ-BL-004 — Browser smoke availability notes ✅ 2026-05-16
- scope: smoke / docs
- `docs/autonomy/browser-smoke-fallback.md` を追加し、optional Playwright smoke が
  skip した時の意味と in-app browser / mobile-width 手動 fallback を整理。
  README と autonomy index から参照した。

### HZ-BL-005 — Research scout decision pass ✅ 2026-05-16
- scope: research
- `docs/research/github-game-repo-scout-v0.md` に decision pass を追加。
  候補 repo を adopt candidate / reference-only / no-harvest に分類し、
  no dependency / no code copy の方針を明記。

### HZ-BL-006 — LocalStorage migration edge smoke ✅ 2026-05-16
- scope: smoke
- `scripts/localstorage-migration-smoke.mjs` を追加し、古い `hazama_state_v2`、
  部分的な `hazama_run_v1`、壊れた progress、reset、locked Ω の edge を確認。
  `scripts/hazama-check.mjs` へ統合。

---

# まだ開いている項目の、短くする前の説明

閉じた項目ではない。いまの一覧は [BACKLOG.md](../BACKLOG.md)。

# Backlog — Hazama

Hazama 自律開発の作業待ち行列。
新しい session はここから次の仕事を 1 つ取る。

## 使い方

- **取る**: 現在の重点を確認し、全体を妨げる問題に最も効く変更または検証を1つ選ぶ。
- **claim**: 並列時は `status: wip — <agent> <date>` を足して衝突を避ける。
- **閉じる**: 完了したら `Done` へ移し、[SESSION-LEDGER.md](SESSION-LEDGER.md) に記録する。

## 現在の重点 — 2026-12-21

完成目標は、初見で入り込み、選択の結果と結末に納得し、別の道を試したくなる体験を
安定して届けること。最優先の未検証事項は「初回の読み・選択が続けたい理由になるか」。
既存の改善記録は多いが人間の初見評価は未実施であり、退屈の原因を確定したわけではない。

- E88の[星結び](../playtest/gardens-e72.md#星結び)は、星を教える前に一度遊んでもらう。二度目に何を確かめたくなったか。昨夜拾った言葉と通った門の両方が返事に関係すると気づくか。星に寄らなかった人の遊び方も聞く。
- E85の[紙舟](../playtest/gardens-e72.md#もう一つの岸)は、見送り方を教えずに遊んでもらう。鯉や音を追わなかった人もAidaを見つけるか。舟が「別の門も試したい」というきっかけになるか、正解を指示されたと感じるか。前と同じ門へ進んだ人にも理由を聞く。初見と実機聴感は未評価。
- E84の[岸から見える門](../playtest/gardens-e72.md#岸から見える門)と[鯉の帰り道](../playtest/gardens-e72.md#鯉の帰り道)は、初見では鯉の役割を教えずに試す。音を拾ったあと、どの門へ向かったか、池に戻って何が変わったと思うかを聞く。鯉を追わずに進んだ人にも、もう一度選びたい門が残るかを見る。実機の聴感と別に扱う。
- E82で「道案内」から庭に寄り、同じ門や鏡の問いに戻れるようになった。最初の一音だけで池の変化を探しに行くか、寄り道で戻り道が減ると思わなかったかを確かめる。三音を必須に感じさせない。表紙の[聴き比べ](../playtest/gardens-e72.md#水の返事)から一音目に試す設定はその旅だけ。スマホで水の返事と感じられるか、選ぶ手間が歩く邪魔をしないかは未評価。通常の音は維持する。
- E81で「庭から歩く」から州浜までが一押しになった。門の手前で見た戻り道の変化と、実際に通った後の本数は一致した。初見では操作を教えず、門を押した時点で行き先が決まったと誤解しないか、帰りの池で自分の行動に気づくかを見る。

- **HZ-BL-018** の身体ルートを結末までagent試遊し、B/D/Fの選択が次の本文へ返らない点を
  [E56ローカル候補](../playtest/body-choice-response-e56.md)で改善。変更前後の同経路・英語・更新を確認した。
  **002 / 032** は同じ試遊の観点として束ねた。[E57候補](../playtest/body-water-fire-e57.md)では
  J→N→Sの選択応答と水底/火の絵を接続し、同経路の保存・小画面・取得失敗・offlineを比較した。
  E61では本流E60にこれらを統合し、終盤で今回の道を思い出せるようにした。
  次は初見で身体の道を遊んだ人に、選択肢を見せる前に「ここまでで何が残った？」と聞く。
  自分の言葉で出てきたものとZで選んだ記憶を比べる。人が何を持ち帰ったかで次の改稿箇所を決める。
- E62候補では構造の道の公園Jを、初回は柵の外、再訪では座面から描いた。構造の道の試遊では、再訪後に「前はどこに立っていた？」と聞く。白い支柱と鎖を手掛かりに位置関係が伝わるかを見て、次の場面にも広げるか決める。
- E63候補で、問いが画面外にあるまま選択肢が並ぶ状態に「続きを読む」を接続した。初見試遊では、操作を教える前に問いを読んでから選ぶか、絵へ読み返すかも観察する。
- E64候補の初見試遊では、結末を読んだ人に「どの場面を思い出した？」と一度だけ聞く。公園や水底をこちらから例に出さず、本人が選んだ行為と結び付いたかを見る。
- 再現できる障害か、最も影響が大きいと判断した弱点を1つ選び、最小の改善候補を前後比較する。
  面白さの判定は既存の[初見テスト](../playtest/first-round.md)へ戻す。agent試遊を人間の初見とは扱わない。
- **029** の再訪加点は、選ぶ意味や再訪の納得感への影響として確認する。
  **001** の実機起動・更新・記憶保持は提供条件として継続し、既知の重大な動作障害が出れば優先する。
- **031 / 030** のThree.js・駅の試作、音の追加調整は、本編のどの弱点に効くかと採否の比較条件が
  定まったものから扱う。**020** の翻訳とSteam包装も、体験版の核への効果や依存関係を見て順序を決める。

この重点は固定ロードマップではない。ユーザーの指示や新しい試遊結果で更新し、
human gate待ちの項目を完了扱いにせず、agentで進められる改善・検証へつなぐ。

## Item Schema

```text
### HZ-BL-00X — Title
- priority : P0 | P1 | P2 | icebox
- scope    : docs | smoke | runtime | balance | verify | research
- agent    : codex | claude | either | human
- human-gate: yes | no
- status   : open | wip — <agent> <date> | ready | 実装済 — human-gate待ち | done | retired
- source   : origin
- detail   : acceptance criteria
```

---

## P1

### HZ-BL-032 — E55の没入改稿・痕跡・景色を実機で試遊
- priority : P1
- scope    : runtime / verify
- agent    : either
- human-gate: yes
- status   : E55公開済 — 実機human-gate待ち
- source   : 2026-10-01の端末名・八観の先出し・赤線・単調な背景・PWA更新の指摘
- detail   : [E55確認メモ](../playtest/immersion-e55.md)で、入口/再訪/Ω/帰還の読書を確認する。
  設定にE55が出ることを先に確認し、改稿が端末を意識させず読者の気配を残すか、
  八観の名付けが発見になるか、赤い痕跡が文字を邪魔しないかを実機で判定する。
  背景は物語の位置で進み、累積沈下が上限でも黒い1枚に固定しない。
  ブラウザエミュレーションや配信確認だけで没入感・面白さ・販売品質をDoneにしない。

### HZ-BL-020 — 英語の身体ルート試作と英語話者の検証
- priority : P1
- scope    : runtime / verify
- agent    : either
- human-gate: yes
- status   : E49冒頭同期を公開済み — 英語話者の試遊・訳の採否待ち
- source   : 人の試遊と翻訳を並行させる提案への「磨き進めて」
- detail   : 日本語の原文/分岐/保存/seedを変えず、表紙で日英を選ぶ。初回の身体の道から共有終端まで、
  UI/本文/選択/全エコー候補を英語化。他の道・周回変奏・共有画像の未訳は明示し、選択を制限しない。
  英文での文字送り・改行・小画面・offline・取得失敗fallbackと日本語回帰をagent確認する。
  E67の試遊では、初回の結末で気になったものと、次の岐路で選んだものを理由と一緒に聞く。流れの道も共有終端まで英語で選べる。
  `docs/playtest/english-trial-e43.md`で英語話者に自然さ/声の違い/選択の理解/結末を確認するまでDoneにしない。
  全編/多言語/Steamの英語対応表示/英語ストアページ/外部の募集や送信は今回の範囲外。

### HZ-BL-018 — Steamに向けた初回体験の検証
- priority : P1
- scope    : runtime / verify
- agent    : either
- human-gate: yes
- status   : E56–57の身体の道・選択応答・水底/火の絵をローカル検証済み・未公開 — 人間初見テスト待ち
- source   : 2026-09-05 ユーザーの「Steamで売り出せる品質にできるか」→体験版候補を進める指示
- detail   : 入口・自分のペースで読む操作・選択に応じた終端の振り返りを整え、既存２ルートを
  初見5〜10人で確認する。`docs/playtest/steam-demo-candidate-e41.md`を今回の手順とする。
  10〜15分は目標。現在の経路には長短があり、演出待ちの机上集計を人間のプレイ時間と混同しない。
  エージェントの動作検証だけでは面白さ・販売品質・需要をDoneにしない。Steam提出/料金支払は未実施。
  八観の整理・空/縁起/真言密教の設計仮説は`docs/playtest/eight-views-steam-direction.md`。
  設定の説明量より、初見が行為を理解できるか/再訪で何を発見するかを同じ初見検証へ戻す。
  E49は異変→選択→反応の冒頭を2026-09-26に公開・agent確認した候補。面白さ・間合い・販売品質は未判定。
  Aの二つの手掛かり、伏せる選択の戻り道−1、再訪で通った道の感覚が残ることを初見/再訪の両方で確かめる。
  E71の試遊では深度Ωの選び方を先に教えず、帰ってきたとき誰がいたと思うか、次に何を変えてみたいかを聞く。
  E70では再訪時の表紙に、読んだことのある場面だけを置く。再訪する人には、最初の岐路までに何を思い出したかを、絵や台詞を先に挙げずに聞く。
  E69では流れの道の最後の岸で、コップか水音を選べる。選んだ理由と、結末まで残った手触りを試遊後に聞く。
  E55では再訪Aの八観一覧も撤去。E68では流れの道でコップの縁を自分で読んだときに八観の名が現れる。試遊後に、幹の向こうに誰を感じたか、何を手掛かりにしたかを聞く。
  2026-09-26整備: 原文も再訪候補に戻る点を含め、傾聴→発話扱いと伏せた画面の反射の矛盾を修正。
  1,040通りの表示診断を`docs/playtest/opening-hook-e49.md`へ追記。試遊案内は共通化し、実施側で配信版を添える。
  E51は日本語の表紙から英語試作の説明を外し、英語選択時だけ表示。販売品質のhuman gateは維持。
  PC包装の順序と未達条件は`docs/playtest/steam-desktop-plan-e51.md`に分離。
  同日公開: E48からの更新/記憶保持、公開E49の初回英語身体分岐・日本語再訪八観を確認。human gateは継続。
  2026-09-27: 表紙タイトルの簡素化をE50で公開。320px/390px/PC幅と320×568で表示を確認。
  E49からのSW更新で記憶を保持し、オフライン再読み込みも確認した。
  初見の面白さ・読書の間合いはこの見た目だけで判定しない。
  E52由来のE53公開変更: [通し試遊](../playtest/choice-fairness-e52.md)で見つけた先頭択の早押し偏りを修正。
  通常・記憶・終端は全候補が読めてから押せる。待ち感・身体ルートの能動感・浮上の理解は人間の初見で確認。
  E53公開変更: [身体の道の改稿](../playtest/body-route-e53.md)でB/Nを場面化し、軽い選択の戻り道コストを明示。
  戻り道が0本の時の重い選択も、実際には減らないことが分かる表示にした。
  英語試作も同期。実装の確認だけで人間の面白さ・翻訳の採否は閉じない。
  E54公開: [構造の道の冒頭](../playtest/structure-opening-e54.md)でもB/C/Dの軽い択と再訪時の
  言い換えに戻り道の差を明示。Cの退路0本時は「戻れる」の誤案内を外し、押せる退路の暗すぎる表示も修正。
  公開320pxの冒頭と配信ファイルをagent確認。人間の初見評価は未実施。
  2026-10-25: [E56比較](../playtest/body-choice-response-e56.md)で初回身体B→D→F→Jに6通りの
  行為への応答を入れ、D/Fを場面化。本文以外のデータと同経路の終端記憶は旧版と一致。
  小画面・英語・ローカル旧版更新を確認した候補。未commit・未公開、面白さのhuman gateは継続。

### HZ-BL-001 — PWA install / offline human pass
- priority : P1
- scope    : verify
- agent    : human
- human-gate: yes
- status   : open
- source   : v2.34 PWA shell（対象は現行の没入版単一ビルド）
- detail   : 実機ブラウザで install prompt、standalone 起動、初回 visit 後の offline reload、
  「沈む」→ 零章 → 数手の降下、リロード後の spiral 記憶（表紙が応え、次の「沈む」で
  周回が深まる）を確認する。agent は手順整理と結果記録まで。
  現在の実施対象は最新の Pages 没入版（version は README 沿革を参照＝ここに固定値を書かない）。
  手順書は `docs/autonomy/pwa-install-offline-checklist.md`、結果テンプレートは
  `docs/autonomy/pwa-install-offline-result-template.md` に準備済み。

### HZ-BL-002 — Immersive build manual play notes
- priority : P1
- scope    : verify
- agent    : either
- human-gate: yes
- status   : open
- source   : `docs/hazama-playtest-slices-v0.md`（対象は現行の没入版）
- detail   : 5〜8分の通しプレイで、没入読書の手触り、認識◆が「構造で読む」に応えて
  育つ伝わり方、二極終端（深度Ω 到達 ⇄ 浮上）の納得感、縁の二択
  （もう一度沈む / すべて忘れる）、縁カードの体感を記録する。
  数値調整（`slice.js` の ATTUNE / RESIST_STRAIN / DEEP_LOCK）はメモ後。
  人間記録テンプレートは `docs/playtest/human-playtest-template.md`。

## P2

### HZ-BL-042 — 性能レンズの人間判断（E59 の見送り分）
- priority : P2
- scope    : runtime / verify
- agent    : human
- human-gate: yes
- status   : open
- source   : 2026-10-24 E59 性能レンズ（CDP tracing の実測）
- detail   : (1) 入口画像 entry-e47.webp は可逆 1,235,594B＝初回転送の 80%。可逆のまま最大圧縮で −6.2%、不可逆 q95 157KB／q90 92KB
  （PSNR 43.6dB）／q85 61KB。q90 なら 400kbps で load 32.3→8.7s、総転送 1.54→0.42MB。画質の採否は目で。
  (2) 観測者 `.deep`（M 以降）の呼吸アニメが text-shadow で毎フレーム Layout（4x で main 18.6%→opacity だけなら 11.2%）。
  (3) 曼荼羅 `top` の 3s transition が沈むたびに毎フレーム Layout（transform: translateY(vh) へ。URL バー伸縮時の位置は実機で）。
  (4) `<link rel="preload" as="script" fetchpriority="low">` で「沈む」−0.2〜0.9s（gz）。H2 の本番では未測・版の同期点が 1 つ増える。
  (5) 再訪でも depths を network-first（no-store）で待つ＝「沈む」が gz 354/987ms（1.6M/400k）。デプロイ伝播とのトレードオフ。
  (6) en.json（gz 16KB）を英語を使わない人にも毎回取得／Peel の強制 reflow 遷移ごと 2 回（4x で 4.4ms）。
  いずれも見た目・設計に触れるので人間の判断。計測スクリプトと生データは当該 session の scratchpad（lens9）に残した。

### HZ-BL-041 — コード衛生レンズの提案（E58 の見送り分）と遅い回線の偽の失敗表示
- priority : P2
- scope    : runtime / smoke
- agent    : either
- human-gate: no
- status   : open
- source   : 2026-10-24 E58 第3輪（コード衛生レンズ・独立 QA x2）
- detail   : (1) 直書き定数の集約: 確定の一拍 140ms（slice.js と CSS .14s と smoke の advance(140)）、最後のフェード 400ms、
  出現の段差 120/150・200/160、stage のフェード 1.8s と差し替え 2000ms、縁のビート 400/1400、観測者スケール 18、drift の rank 9。
  smoke は choice-commit のように本番値を抽出して注入する。(2) 3 レンダラ（renderChoices／renderEchoChoices／renderEdgeChoices）の
  解放タイマー・着地・describedby の共通化 `revealChoiceSet()`（echo と edge は 188 トークン同一）。Fisher–Yates ×3、transient の
  リセット ×2（descendAgain と clearRun）、幹ラベル ×2、`hashStr("hazama:world")` ×4 も同様。(3) smoke を文字列契約から VM 契約へ:
  SW の fetch ハンドラ（入口/非入口・optional の再走 1 回）、pickDetour（det_scar は未見の間だけ）、genBelowNode（3 軸重複なし）、
  CHOICE_VARIA とカバー外ノードの英語ケース。到達不能分岐 6 箇所（renderEchoChoices の truthPool 空・echoTruthAvail 偽・
  resolveResist の __edge・rejoin 既定 B・Drift の空判定・applyCycle の範囲外）に「保険」の注記。(4) 値の判断: rgba(196,107,90)
  は E55 以前の --warn（現 #d28670）、`const Audio` が window.Audio を shadow（改名は smoke 3 本に波及）、hazama-check の
  optionalSkip 死にコード。(5) 独立 QA x2: 新 SW の通信だけ 50kbps だと takeover の 10s で「更新を適用できません」が出てから
  56.7s 後に自動 reload＝偽の失敗表示（設計どおり回復はする）。timeout 時の文言を「時間がかかっています」系へ分けるか、
  controllerchange 待ち中は再試行を出さないかは HZ-BL-035 と合わせて判断。

### HZ-BL-040 — a11y の設計判断（E57 レビューの見送り分）
- priority : P2
- scope    : runtime / verify
- agent    : either
- human-gate: yes
- status   : open
- source   : 2026-10-23 E57 第2輪レビュー（レンズ8: a11y・SR・キーボード）
- detail   : (1) ロック択「まだ届かない（認識 N/6）」と封印された扉は disabled＝Tab 巡回から消える（E19/E27 は focus 対象外を意図）。
  Tab/スイッチ利用者に存在を伝えるなら disabled を外し aria-disabled＋pointer-events:none へ。(2) 着地先を先頭の択でなく
  「今回の本文の先頭行／門の結果ビート」にする構造案（本文→ヒント→択の順に読める。Tab が 1 回増える）。(3) 「全文を表示」chip が
  読了後も disabled で残り、ブラウズ読みのたびに「使用不可」が挟まる。(4) 実 SR（VoiceOver/NVDA）での発話確認は未実施。

### HZ-BL-035 — PWA 更新・演出停止の設計判断（E56 レビューの見送り分）
- priority : P2
- scope    : runtime / research
- agent    : codex
- human-gate: no
- status   : open
- source   : 2026-10-23 E56 レビュー輪（レンズ2/4）
- detail   : (1) 版の判定を SW の scriptURL でなく中身（`{type:"VERSION"}` の message 応答）で行う＝自動 update で
  「URL は旧版・中身は新版」になった controller を正しく扱う（E56 は css/js の cache hit で起動する緩和まで）。
  (2) network-first（HTML/depths）の SW 側に 4〜5 秒の期限を置き、止まった回線で cache を返す（版混在の再発に注意）。
  (3) `REDUCED` を matchMedia の change に追従させ、セッション中の OS 軽減 ON で Glitch/Mandala/phase-break の JS を止める
  （E56 は CSS 側で固定済み）。(4) 読書優先（視覚設定）でグリッジの破断音も止めるか。
  いずれも public contract は不変だが設計変更＝BACKLOG で claim してから。

### HZ-BL-031 — 奥行き版と2D版を実スマホでA/B試遊
- priority : P2
- scope    : verify
- agent    : human
- human-gate: yes
- status   : open
- source   : 2026-09-29「Three.jsが合いそう」「進めてみて、よくなる？」
- detail   : [奥行き試作](../../tools/visual/station-window-three-lab.html)と
  [公開2D版](../../tools/visual/station-window-lab.html)で、左右へ覗く行為が再訪の意味を
  強めるか、文章の可読性・待ち時間・発熱・端末タッチ感を実機で比較する。
  奥行き版は2026-10-01にE55と一緒に公開済みの独立比較ページ。本編採用と外部依存の本編追加は別判断。
  エージェントのブラウザ操作だけでDoneにしない。
  2026-09-30: 画面幅を変えても影を待合室の窓に同期し、場面遷移・Home・ボタンで
  視点を戻せるよう整備。一拍遅れる影と反射、縦タッチ・読込timeoutもagent確認済み。
  [比較メモ](../playtest/station-three-study-20260929.md)の追加項目で実機A/Bする。

### HZ-BL-030 — 「間の駅」の同じ窓を再訪する視覚試作を人間試遊
- priority : P2
- scope    : verify
- agent    : human
- human-gate: yes
- status   : open
- source   : 2026-09-28のHD-2D/雨の駅の画像相談から「進めてみて」
- detail   : [tools-onlyの独立試作](../../tools/visual/station-window-lab.html)を実スマホで試し、
  ①一見して駅と窓を認識できるか、②見る/見ない両分岐と再訪の変化に気づくか、
  ③グリッチの量と文字の読みやすさがHazamaの読書体験に合うかを判定する。
  背景と窓の演出が支持されても、本編進行・保存・PWA・音への統合は別スコープとして設計・レビューする。
  [Pages公開版](https://quietbriony.github.io/hazama/tools/visual/station-window-lab.html?v=station-20260928-1)で人間が試せる。
  エージェントのブラウザ確認だけではhuman gateを閉じない。

### HZ-BL-027 — ImageGen背景候補と読書画面の視覚調整
- priority : P2
- scope    : runtime(visual) / verify
- agent    : codex
- human-gate: yes（実機の可読性・動きの体感）
- status   : 入口へ採用・本編公開済 — 2026-09-20、E47公開検証済・実機確認待ち
- source   : 「ビジュアルも Imageとかで磨ける？」「スマホからで見えるようにして」「とりあえず入れ替えたら／動きはいらない？」
- detail   : 現行keyを参照し、剥離した建築表面/鉄錆の配線/沈む縦構図を内蔵ImageGenで試作。
  原画と生成promptはローカル`output/playwright/hazama-visual-20260920-01.*`へ保存（git管理外）。
  原画を含む6枚を[スマホ比較ページ](https://quietbriony.github.io/hazama/tools/visual/visual-preview.html?v=visual-20260920-1)へ公開。
  `tools/visual/`だけの静止比較で、音・入力保存・本編importなし。公開9資産のHTTP200/内容一致、320/390/1440px確認済み。
  320/390/1440pxで背景だけの差替えと表紙の露出/切取を仮比較。実機・全深度・聴感との同居は未確認。
  追加の入れ替え依頼を受けE47入口へ採用。原画と画素一致のlossless WebP、表紙露出/crop35%、36秒の有限カメラ。
  本文は動かさず、読書優先/視覚効果軽減で停止。深度4枚/周回変奏、音/進行/保存は維持。別branchで実装/reviewする。
  既存Pagesの本編更新と旧E46 cacheからの更新を確認済み。公開と実機の可読性/動き/販売品質の合格は分ける。
  HZ-BL-027の次は実スマホでの明るさ/読みやすさ/動きの体感。段階別画像の刷新は別判断。

### HZ-BL-026 — 実測脚配線の縮約接続と世界の反応の調整
- priority : P2
- scope    : runtime(audio) / smoke / verify / lore consistency
- agent    : codex
- human-gate: yes（実機聴感/販売品質は別）
- status   : 実装・本編公開済 — 2026-09-20、E46の自動/公開ブラウザ検証済・実機聴感待ち
- source   : 「接続しながら磨いて」「八観設定今最適？」「接続してすすめよ」
- detail   : MaleCNS脚部分回路の固定出典から10群へ縮約。係数だけを内製Audioへ接続し、
  on/off比較・凍結/停止・音量不増幅・出典・生体/学習でない説明を備える。
  新しい外部runtime/fetch/音源/保存はなし。流れSの八観名だけ入口・生成と一致させる。
  `docs/playtest/fly-circuit-e46.md`でagent検証と実機聴感を分ける。原典・分岐・認識値は変えない。

### HZ-BL-025 — 沈む持続音と有限応答の本編統合
- priority : P2
- scope    : runtime(audio) / smoke / verify
- agent    : codex
- human-gate: yes（公開依頼と実機聴感の合格は別）
- status   : 実装・本編公開済 — 2026-09-19、E45の自動/公開ブラウザ検証済・実機聴感の確認待ち
- source   : D公開後の「続けて／磨いて／本番デプロイはやらん？」を本編統合・公開依頼として受領
- detail   : Aの地を残し、Dの拍動/擦れ/断片を既存Audioの空間・音量へ翻訳。認識の節目と再訪に
  断片を限定し、抗いを勝利音にしない。full/light/staticの声数・停止/中断/遅延resumeを検査。
  feature branchで実装とreview後、既存Pagesへ本編E45を反映済み。本文/分岐/保存は不変。
  `docs/playtest/world-audio-e45.md`に合成/本編ブラウザ/公開配信と旧E44 cacheからの更新確認を記録。
  曲/実測回路/外部依存を取り込まない。実機の疲れ/世界観は公開後も人間の感想待ち。

### HZ-BL-024 — 本文の同じ5場面で現行音・反応音・統合案を比較
- priority : P2
- scope    : tools / smoke / verify
- agent    : either
- human-gate: yes
- status   : D追加実装・公開済 — 2026-09-19 agent検証完了・Dの人間試聴と採否待ち
- source   : MusicのB/CはいいがHazama世界に合うか、という相談→同じ短い場面の比較提案へ「すすめて」
- detail   : `tools/sensory/scene-response-lab.html`でA→B→C→B→Cの既存本文抜粋を4案で読む。
  AはE44 Audio IIFEの切り出しをhash固定した比較原型。Bは短い拍動、Cは断片/余白/戻るモチーフ。
  文字は自動送りしない。各応答は8秒未満、手動停止/非表示/中断でclose、2分の安全停止。
  MusicのB/Cの特徴を翻訳した別試作であり、曲そのもの・Tone・回路・録音は不使用。
  `docs/playtest/scene-response-trial.md`の条件と問いで実際に聴いてから採否を決める。
  「B/Cともいい」はMusicでの好みの証拠で、本文付きの合格や既存HZ-BL-023の完了とは扱わない。
  2026-09-15の継続承認により、tools-only音の試作は検証後の既存Pagesへの反映までを基本作業にする。
  2026-09-19の「B/Cはいいが音楽っぽい、Aの不気味に沈む質感も統合したい」を受けD追加。
  Aの持続音に、間引いた拍動・合成の擦れ音・曇る断片を同じContextで重ねる。A/B/Cは維持。
  D追加時点では本編E44は変更なし。Musicのハエ部分回路は再検査72項目PASSだが有限計算であり常時生存/RSIではなく、
  今回も未接続。Dの実機試聴と本編採用をagent検証だけで完了扱いにしない。
  続行で本編統合/公開を求める指示を受け、HZ-BL-025へ切り分けた。比較はE44原型を維持する。

### HZ-BL-023 — 小さな神経回路による音の気配のA/B試聴
- priority : P2
- scope    : tools / smoke / verify
- agent    : either
- human-gate: yes
- status   : 実装・公開済 — 2026-09-14 agent検証完了・人間のA/B試聴と採否待ち
- source   : ハエのニューロン活用案と接続可能なプロンプトの相談 → 「ここのチャットで続けたら？」
- detail   : `tools/sensory/`の既存labで通常の揺らぎと64細胞の簡易回路を同一音源・音量設定で比較。
  seed/resetと固定60秒刺激列、負荷/出力上限、明示開始/停止、非表示復帰時の手動再開を検証する。
  `docs/playtest/neural-modulator-trial.md`に接続契約・結果・試聴手順を残す。
  ハエの実測配線や学習モデルは取り込まない。本編/物語/保存/PWAは変更しない。
  2026-09-14の明示承認で遠隔スマホ向けに既存GitHub Pagesへ公開し、反映と旧cacheからの更新を確認した。
  音の心地よさ・自律的な気配の採否は人間の試聴結果が出るまでDoneにしない。

### HZ-BL-012 — 音の軸色＋浮上/reborn の「呼気」
- priority : P2
- scope    : runtime(audio)
- agent    : either
- human-gate: yes（音はヘッドレス検証不能＝人間の耳が受け入れ条件）
- status   : 実装済（E21 本番 ?v=e21・master af9e9c8）— 耳の採否待ち（human-gate）
- source   : Tier2 構想（E1 最終報告）
- detail   : 軸タグ→スケール/モードの微変調。浮上/reborn に「解決音ではない呼気」だけの
  専用音状態。実装後、実機で人間が聴いてから採否判断。
  E21 で第一版を実装・本番反映済み（?v=e21）。音質の採否は実機で人間が聴いてから＝耳待ち（Done へは移さない）。

## Ready Prompts

次の agent に渡す短い依頼文は `docs/autonomy/next-agent-prompts.md` にまとめています。
handoff 前の確認は `docs/autonomy/closeout-checklist.md` を使います。

## Icebox

### HZ-BL-007 — Route content expansion
- priority : icebox
- scope    : runtime
- agent    : human
- human-gate: yes
- status   : open
- source   : post-first-playable
- detail   : 没入ビルドのまま、NODE_VARIANTS / detour / below 断片バンクへ
  `docs/source/` の原典素材を給餌するかを決める。今は増やさない。
- note     : 形「限界の声が testament を遺して消える」（form 2）は E23 で座席化済み・本番反映済み
  （?v=e23・master 0c31ecd）。既存 Drift seam（authored-only / save-less）に `Drift.TESTAMENT` 8種＋
  `pickTestament`（別ソルト picker）を足し、below(∞) の attuned 単一 seat に半々で漂着する。素材＝
  `docs/research/seven-forms-resonance-v0.md`（韻）＋`docs/research/testament-seed-bank-form2-v0.md`
  （種バンク 18→8 を curate）＋`docs/evolution/E23-SPEC.md`（発注）。残る form（1/3/4/5/6/7 の類）と
  原典本文の大量給餌（NODE_VARIANTS / detour / below バンク増量）は依然 icebox＝今は増やさない。

### HZ-BL-014 — Runtime hardening seams（guard-if-touched・監査由来）
- priority : icebox
- scope    : runtime(narrow)
- agent    : either
- human-gate: no
- status   : open
- source   : 2026-07-11 E16–E23 統合健全性監査（**バグではない**・将来 edit 時の guard として記録）
- detail   : ①`resolveResist` の `target === "__edge"` 分岐は `state.wagered` を設定しない。現状 `__edge` は
  reborn の terminal:true 2択のみ＝`choose` 経路（wagered 設定あり）を通り当該分岐は到達不能な防御コード。
  将来 non-terminal retreat を `__edge` へ向ける場合は wagered の設定/リセットを要確認（stale で E19 Ω 判定が誤り得る種）。
  ②`legacy.cycles`/`legacy.maxRank` は下限 clamp のみで上限（9999）なし。用途は seed（`Math.imul` で wrap）＝現状無害。
  改竄 payload の上限を揃えるなら load の clamp を legacy にも適用。**どちらも今は修正不要**。

---
