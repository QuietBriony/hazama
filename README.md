# Hazama 狭間

Hazama は、九つの庭から水の都へ潜るブラウザゲームです。灯を手に橋を渡り、門を選ぶ。立ち止まってその場所の物語を読むこともできます。
読み方と降り方で、次の道や出会う記憶が変わります。深度 Ω に届く夜も、浮上して庭へ帰る夜もあります。
**本番 = この単一ビルド（没入版・逆統合 slice エンジン）**。https://quietbriony.github.io/hazama/

## 構成（単一ビルド）

- E89　キーボードで「物語を読む」「文章で沈む」を選ぶと、本文の先頭からPageDownで読める。地下で立ち止まってEscで本文を開いたときも同じ。選択肢が出たらTabで移る。
- E88「星結び」。[地下を歩く](https://quietbriony.github.io/hazama/?v=e89)と、最初に見つけた金色の星が灯に結ばれる。星を選び直すには道案内の「見つけた記憶」か、結末の「次の夜の星」へ。続けてもう一度沈むと、通った水門の先で返事が届く。月に触れると、昨夜の言葉と読み比べられる。[星を連れてもう一度](docs/playtest/gardens-e72.md#星結び)
- E87「門の灯」。[地下を歩く](https://quietbriony.github.io/hazama/?v=e89)で門に近づくと、足元と「門を通る」が同じ色に照らされる。通った門の紋章は次の岸の敷石に残る。横向きでも記憶の星と門を別々に選べる。[門と星を確かめる](docs/playtest/gardens-e72.md#門の灯)
- E86「月をくぐる」。[庭から歩く](https://quietbriony.github.io/hazama/?v=e89)と、石橋に明かりがともる。池で鯉を一匹選んでから地下へ進むと、その鯉が先に月の下へ沈む。スマホを横にすると、九つの庭を見比べたり、本文の隣に選択肢を並べて読んだりできる。[池から地下へ](docs/playtest/gardens-e72.md#水の都)
- E85「Aidaの紙舟」。最初の門を抜けて池に寄ると、葉の上でAidaが待っている。いっしょに紙舟を流すと、次の夜、通らなかった門に舟が浮かぶ。舟に会いに行くか、前と同じ門をくぐるかで、届く言葉が変わる。[紙舟を探す](docs/playtest/gardens-e72.md#もう一つの岸)
- E84.1　庭の画像などを起動後に少しずつ保存し、一部の取得に失敗した場合は未保存の分だけを一度取り直す。通信が戻らなくても物語は進められる。
- E84「岸から見える門」。池の鯉に触れると、その鯉が探している音が分かる。地下で鯉を追って岸の端まで歩いても、向こう岸の門を見比べて選べる。庭で足を止めたときは、石橋や木々の絵を使い回し、水面と生き物を動かす。[岸から門を選ぶ](docs/playtest/gardens-e72.md#岸から見える門)
- E83「鯉の帰り道」。石橋の池で鯉に触れ、地下でもう一度触れる。音を拾って池に戻ると、鯉の背に同じ印が浮かぶ。門の先では、手に取ったものや見送ったものが短い一節になって返ってくる。[池と物語の試遊](docs/playtest/gardens-e72.md#鯉の帰り道)
- E82「水鏡の往復」。地下の「道案内」から石橋の池へ寄り、「地下に戻る」で同じ足場に戻れる。門の前で迷っているときも、鏡の問いの途中も、戻り道は使わない。[水の返事を聴き比べる](https://quietbriony.github.io/hazama/?v=e89#listen)で選んだ返事を、地下の一音目で試せる。この旅だけの選択です。
- E81「石橋の一歩目と水の返事」。表紙で「庭から歩く」を押すと、石橋の手前ですぐ動ける。地下の門では、くぐる前に戻り道と認識の変化が分かる。一音でも持ち帰れば池に波紋が返る。
- E80.1　「重みの岸」などで、橋を曲がるときに案内が途切れることがある問題を直しました。
- E80「水の都」。表紙の「地下を歩く」から、または528の池で「地下へ進む」。足元や地図を押して歩き、金の星がついた物を調べる。三音を集めると地下の空に鯨が現れ、帰りの池でその順に歌う。「本文」と「歩く」は同じ旅を行き来する。[地下を歩く](docs/playtest/gardens-e72.md#水の都)
- E79「歌う石橋」。528の庭の橋を歩くと雫、風、星が鳴り、駅から戻ると逆さに響く。州浜の帆を押すと入江へ渡れる。植えた種と持ち帰った灯で、次に渡る橋の音が変わる。[往復の試遊](docs/playtest/gardens-e72.md#歌う石橋)
- E78「水鏡の続き」。小舟から池に戻ると、鯉は乗る前の位置から泳ぎ続ける。往復中は松と灯籠の絵を使い、森から帰ると島の灯を石橋に反映する。
- E77「鯉の道しるべ」。528の石橋から池をのぞき、鯉を一匹選ぶと、小舟まで光が続く。入江では金の鯉は雫、朱の鯉は風、白の鯉は星の島へ。最初の一粒をどこに植えるかは自由。[鯉の道しるべの試遊](docs/playtest/gardens-e72.md#鯉の道しるべ)
- E76「灯の輪唱」。表紙で庭と地下を選べる。竹林の「短冊に触れる」で物語を進めるか、三つの景色から寄り道へ。入江に帰って灯をともすと、ナギか水路が一拍遅れて歌う。消音時は「拍をたどる」で一拍ずつ確かめられる。[灯の輪唱の試遊](docs/playtest/gardens-e72.md#灯の輪唱)
- E75「潮待ちの入江」。表紙で「庭から歩く」→「Aidaと石橋へ」→「池をのぞく」→「舟で入江へ」。石橋の池からは鯉と一緒に渡れる。小島に三粒植え、森へその三拍を届ける。帰ると、森で選んだ仕事と雨が木の育ち方や音に表れる。島に灯をともして石橋や地下へ。周回ごとに、庭の音を持つ睡蓮が九輪まで増える。[入江の試遊](docs/playtest/gardens-e72.md#潮待ちの入江)
- E74「月の石橋」。表紙で「庭から歩く」を選んで州浜へ。橋の上では池をのぞいて三匹の鯉を鳴らせる。水面から地下へ、渡った先から夜汽車へ。矢印・WASD・画面の円で歩き、ドラッグで見回す。Aida に案内を任せることもできる。[散策の試遊](docs/playtest/gardens-e72.md)
- E73「ひと駅ぶんの森」。表紙で「庭から歩く」→「竹林の物語」→「星の停まる駅へ」→「夜汽車に乗る」。三滴の雨を置いた順が旋律になる。二夜目に誰と何をするかで、ミオが休む夜に違う返事がくる。夜明けの森は丘と水ぎわから眺められる。[森と庭の試遊](docs/playtest/gardens-e72.md)
- `index.html` : エントリーポイント（没入シェル＝入口写真＋景色4枚＋9層アート＋本文＋選択＋認識インジケータ・初回ガイド・全文表示・読む/聴く設定・忘却の確認）
- `slice.js` : エンジン（reveal/全文表示・ページ内設定と記憶を残す再読み込み・表示専用の言語切替・沈下/認識/Ωゲート・エコー門・二極終端と振り返り・全候補表示後の選択解放・物語の位置に応じた背景・反転ガーデン/曼荼羅/グリッジ・内製Audio・below∞生成・spiral 記憶・縁カード）
- E55.1: 深度データの取得/本文読了が10秒以内に完了しない場合に、既存の再試行を表示する。[再現・検証メモ](docs/playtest/boot-data-timeout-e55-1.md)。採用・配信状況は[作業台帳](docs/autonomy/SESSION-LEDGER.md)を参照。
- E72.1「雲を渡る音」。「庭から歩く」→「竹林の物語」を選ぶと、Aida と六景を巡り、月の水面から零章へ。九つの庭で選んだ音が零章と帰り道の一文に残る。「新緑の庭」の奥岸と、地下の「並行」を歩いた帰り道は、同じ「星の停まる駅」に通じている。表紙から直接「地下を歩く」か「物語を読む」で始めてもよい。画像18枚は `assets/gardens/` に収録。九音は本編と同じ音量設定で合成する。[試遊と音の確認手順](docs/playtest/gardens-e72.md)
- E71では、深度Ωとその先から帰るとき、背後の声に一度だけ問いかけられる。零章で明かりを覆ったかどうかで、出会う相手、結末の一文、続けて沈むときの手がかりが変わる。問いかけても帰り道の消費や認識は変わらない。返事と絵の手がかりは同じページを開いている間だけ使い、次の零章で手放す。
- E70では、もう一度開いた表紙に、以前訪れたコップ・玄関・ブランコ・火・水底の絵が戻る。絵が複数あれば左右の矢印で選べる。選んだ一場面が零章の部屋と声に現れ、声に応えるか、明かりを覆うかで深度Aの書き出しが変わる。訪問回数から最後の行動は推測しない。表紙での選択は保存しない。
- E69では、流れの道の最後の岸で、青い縁か足もとの水音を選ぶ。どの動作を覚えて帰ったかで、結末の書き出しと、続けて沈んだときの岐路の一文が変わる。
- E68では、流れの道の木立で、幹の陰から白いコップが差し出される。枝を引くか相手が届くのを待つかで、雨が入るまでの出来事が変わる。コップを受け取る場面に専用の静止画を置き、飲む・息を吹く・縁の字を読む・返す動作が次の本文へ続く。
- E67では、結末と次の岐路に同じ道の気配が現れる。二周目に水音をたどると、石鉢からこぼれた水の行方を追える。流れの道は共有終端まで日英で読める。
- E66では、構造の道の深度Cで雨の玄関の合図を聞く。鍵を回すか、戸を閉めたまま進むかで、次の本文が変わる。構造の道は初回の深度Dまで日本語・英語で続けて読める。玄関の絵は約84KBのWebPで、オフライン用にも取得する。
- E65には、以下のE61〜E64で試した変更を収録。零章で明かりを掌で覆うと、もう片方の手に机の木目が波打って伝わる。英語でも同じ道を選べる。
- E61候補では、身体の道の五つの選択で次の場面の書き出しが変わる。水底と火の絵は、その場面で表示画像に割り当てる。PWAはオフライン用にも取得する。前回の試作記録は[身体の道の選択](docs/playtest/body-choice-response-e56.md)と[水底から火へ](docs/playtest/body-water-fire-e57.md)。
- E62候補では、構造の道の深度Jで、初回は柵の外からブランコを見る。同じ公園を再訪すると座面から柵を見返す。「答える」「鎖の音を聞く」は次の深度Kの書き出しにも返る。二枚のWebPは合計約213KBで、表示には既存の場面絵と訪問記録を使う。
- E63候補では、読み切れない場面は本文の上の「続きを読む」で先に送れ、末尾の「読み返す」で絵と書き出しに戻れる。公園から通りへ抜けると、寄り道を経てKに戻るまで、背後の靴音が続く。
- E64候補では、五つの道それぞれの一場面で選んだ行為が、結末と続けて沈んだときの最初の岐路に返る。具体的な選択はその場かぎりで、再起動後は保存済みの訪問記録から語りを変える。
- `locales/en.json` : 英語試作カタログ（身体と流れの道、構造の公園Jと八つの面の寄り道・K、共有終端・操作・エコー候補）
- `slice.css` : 現在地の長い見出しは「全文を表示」の手前で折り返す（E60）。没入表示（深部の絵を黒に潰さない露出・本文の薄い暗幕・文字に重ならない痕跡）と、背景の明滅/揺れを抑える読書優先表示
- `depths-shell.json` : 深度本文データ（depthMeta v0 スキーマ・沈下スパイン・72ノード）
- `manifest.webmanifest` / `sw.js` / `icons/` : PWA install / offline shell（cache prefix `hazama-pwa-`）。E56: core（html/css/js/depths/manifest）だけ atomic に precache し、視覚 asset・英語カタログ・`lp.html`（E57）は activate 後に best-effort（E57: 取り残しは次の fetch で一度だけ再走）、network の HTML は cache に書かない（offline の HTML は同版の precache のみ・入口以外は precache に無ければ network error）
- `assets/hazama-descent-entry-e47.webp` : E47の入口（候補01を採用・原画と画素一致のlossless WebP）。36秒で僅かに寄って静まる有限カメラ。`hazama-descent-{drift,bottom,surfaced,omega}.webp` の4枚と周回セットBは深度/終端で引き継ぐ。旧`hazama-descent-key.webp`と`og-card.jpg`は共有OG画像として保持。
- `lp.html` : 紹介LP（表玄関）。slice ランタイム非依存の自己完結ページで本編（`./`）へ導線、OG は `assets/og-card.jpg`。E57 から SW の optional precache 対象（offline でも再表示）
- 検証: `scripts/hazama-check.mjs`（`autonomy-docs` ＋ `build-consistency` の2本）
- 制作候補: `docs/BLENDER-AUTHORING.md`（WorkerPC Blender 5.2をrepo外の静止画制作実行器に限定。runtime非依存）
- ビジュアル01: [本編](https://quietbriony.github.io/hazama/)（E55で統合） / [採用前の静止比較](https://quietbriony.github.io/hazama/tools/visual/visual-preview.html?v=visual-20260920-1) / [入口の実装と確認](docs/playtest/visual-entry-e47.md)。E55は入口→漂流→外殻→裏側→Ωの手前で既存の絵と視点を切り替える。実機の見え方は人間の確認待ち。
- ビジュアル02: [スマホで操作できる「間の駅」](https://quietbriony.github.io/hazama/tools/visual/station-window-lab.html?v=station-20260928-1) / [制作・試遊メモ](docs/playtest/station-window-study-20260928.md)。同じ窓を見直すことで変わる景色を、tools-onlyの独立ページで検証中。本編未接続・実機の体感判断待ち。
- ビジュアル03: [スマホで比較するThree.js奥行き版](https://quietbriony.github.io/hazama/tools/visual/station-window-three-lab.html?v=depth-20260930-1) / [A/Bメモ](docs/playtest/station-three-study-20260929.md)。02と同じ話・画で視点移動を比較。影の位置同期・遅延出現・視点リセット・縦タッチ操作を整備。本編未接続。固定CDN読込はこの独立ページ限り。
- E55: [没入の改稿・痕跡・背景・更新表示](docs/playtest/immersion-e55.md)。Ωの端末名/説明列挙を景色と気配へ改稿。入口は周回後も八観を並べず、通った道の感覚を返す。設定に表示中の版と記憶を消さない再読み込みを追加。進行値・行き先・保存形式・音は不変。
- 表紙タイトル: E50で一語の「HAZAMA」を見出しにし、重なっていた赤/シアンの文字を外した。スマホ幅と旧版からの更新を公開ページで確認済み。
- 体験版候補: [E41 初見テスト](docs/playtest/steam-demo-candidate-e41.md)（既存Web版の初回２ルート・人間の評価待ち。Steam提出用ビルドではない）
- E53公開: [E52の選択公平性](docs/playtest/choice-fairness-e52.md)に[身体の道の場面・選択文](docs/playtest/body-route-e53.md)を追加。戻り道0本時の費用表示も実際の挙動に合わせた。人間の初見評価はまだ。
- E54公開: [構造の道B/C/Dの選択文](docs/playtest/structure-opening-e54.md)を場面と実際の戻り道コストに合わせた。Cの退路0本時も「戻れる」と案内せず、押せる退路を暗くしすぎない。進行・保存・音は不変。
- Steam版の構成案: [Web本体とPC包装の分離](docs/playtest/steam-desktop-plan-e51.md)。実行ファイルは未作成。販売品質・Steam登録・審査は未達。
- 冒頭導線: [E49 異変→選択→反応](docs/playtest/opening-hook-e49.md)から、E55で再訪Aの用語一覧も撤去。名付けは流れの道の中盤以降へ残し、入口は二つの感覚に絞る。初見の面白さは人間の試遊待ち。
- 人に渡す試遊案内: [日本語](docs/playtest/invite-ja.md) / [English](docs/playtest/invite-en.md)。実施側は[最初のラウンド](docs/playtest/first-round.md)へ（準備済み・人間の結果は未取得）
- 感覚統合: `docs/SENSORY-RESPONSE-CANDIDATE.md`（E31 governor＋E45本編応答＋E46縮約回路。Sensory Frame/labの実行エンジンは未配線） / [E45音の統合・検証](docs/playtest/world-audio-e45.md) / [E46接続と検証](docs/playtest/fly-circuit-e46.md)
- ハエの脚の運動回路に由来する配線を10群に縮約し、内製音の小さな揺らぎに使う。E85では地下で刻んだ最後の間隔で、紙舟の出発と鯉の動きも最大80ミリ秒ずれる。庭では回路を休ませる。進路や認識には影響しない。[データ出典・変更と限界](docs/FLY-CIRCUIT-CREDITS.md)
- 八観と商品方向: [設定を読む行為へ翻訳する検討](docs/playtest/eight-views-steam-direction.md)。ゲーム版の名称を揃え、空・縁起・真言密教は公開資料から設計を検討。用語追加や販売品質の合格とはしない。
- 神経回路風の音実験: [スマホで試聴](https://quietbriony.github.io/hazama/tools/sensory/sensory-audio-lab.html?v=neural-20260914-1) / [比較手順と接続仕様](docs/playtest/neural-modulator-trial.md)。`tools/sensory/`内で通常の揺らぎと64個の簡易回路をA/B比較。本編未配線・実際のハエの脳データは不使用・人間の試聴待ち。
- 本文と音の比較: [世界が、音で応える](https://quietbriony.github.io/hazama/tools/sensory/scene-response-lab.html?v=scene-20260923-1) / [試聴手順](docs/playtest/scene-response-trial.md)。AのE44原型・Bの拍動・Cの断片・Dの統合案は比較用に保存。本編E45でDの方向を既存Audioへ翻訳し、E46で縮約回路を音の反応に追加。E49でA本文引用を同期。曲・labの実行エンジン・外部再生には依存しない。

> 旧 forward 実装（Gate Run 資源ゲーム・Music ブリッジ・v2.x 系）と `slice/` 重複・別プレビュー repo は
> 整理・撤去済み。履歴は git に保全（ロールバック: `f8763f2` 没入初版 / `7d5def9` forward v2.45 /
> `acba549` 旧codex）。沿革は本書後半（Status / Rules の前）。

## 記憶（spiral 層） — E1

周回・認識・痕跡は、画面を閉じても消えない。

- 保存先: `localStorage` key `hazama_spiral_v1`
- 保存するもの（集計済みの spiral 層のみ）: 周回 `cycle`・認識 `attunement`・訪問履歴 `visits`・
  below(∞) 周回 `belowLoop`・持ち越し `legacy`（cycles / surfaceBounces / detoursSeen / maxRank）・
  前回降下したか `sank`（次の「沈む」で周回を進める判定）
- spiral 層とは別キーに、初回ヒントの既読フラグ（`hazama_onboarded_v1`・`hazama_echo_onboarded_v1`・
  `hazama_attune_gloss_v1`、値は `"1"` のみ）を残す。「すべて忘れる」はこれらを消さない。読む・聴く設定と言語は保存しない
- 保存しないもの: transient（沈下 sink / 圧 dread / 戻り道 returnPaths / 観測者 observer）。
  閉じて戻るのは「浮上して、もう一度沈む」＝入口は新しく、世界だけが覚えている
- 前セッションで実際に降下していた場合のみ、次の「沈む」で周回が一つ深まる
  （タイトルのリロードでは増えない）。戻ってきた観測者には表紙が応える＝入口の言葉が変わり、
  反転ガーデンの構図が履歴（worldSeed）から組まれる
- 消すのは縁（結末）の「すべて忘れる」から、確認画面で「すべて忘れて始める」を選んだ時だけ。
  確認の初期focusは「記憶を残す」。取り消し/Escでは周回・認識・痕跡を変えない。
  raw のユーザー入力という概念自体が現ビルドには無い

## 縁（結末）と共有カード — E1

縁では二極（深度Ω 到達 ⇄ 浮上して帰る）どちらでも、次の二択が出る。

- 「縁から、もう一度沈む」: spiral 層を抱えたまま零章へ。周回が一つ深まる
- 「すべて忘れる」: 確認画面を開く。「すべて忘れて始める」でspiral層を消して、初めてに戻る（取り消せない）

「縁を画像で残す」chip は、結末サマリ（認識/到達深度/戻り道/観測者/周回）を 1080×1350 の
PNG カードに描く（worldSeed 決定論＝同じ縁は同じカード）。Web Share が使える環境では share sheet、
対応する共有先では画像と一緒に正規 URL と一行コピーも添え、それ以外は従来どおり画像共有またはファイル保存。
**自動の外部送信はしない**＝外へ出すかどうかは常にユーザーの手。

## 操作の要点

- 「庭から歩く」で州浜へ。左下の円を倒して進むか、「Aidaと石橋へ」→「池をのぞく」→「地下へ進む」→「地下を歩く」。庭に残るなら「池に戻る」。
- 「地下を歩く」で水の都から。「物語を読む」で同じ場所の本文から。門を押すと手前で止まり、「門を通る」で決まる。音集めは任意。「道案内」から地図と見つけた記憶を開ける。
- 「道案内」から池に寄る。一音、二音なら池に波紋が返り、三音なら鯨が歌う。橋に出たときは左上の「地下に戻る」。[庭と地下を往復する](docs/playtest/gardens-e72.md#水鏡の往復)
- 「音を聴き比べる」で A と B を最後まで聴き、「違いを見る」から好きなほうで地下へ。足もとの印をひとつ押す。「道案内」の「一音目の返事」で選び直せる。開いただけでは鳴らない。回路オフ、読書優先、端末の視覚効果軽減では固定の音だけ試聴できる。[試し方](docs/playtest/gardens-e72.md#水の返事)
- 表紙の「Language / 言語」で `English (trial)` を選ぶと、初回の身体の道と二周目からの流れの道を英語で遊べる。
  他の道・周回の本文の変奏・共有画像には日本語が残る（択の文言の変奏は英語では適用しない — E57）。未翻訳本文と道は明示し、選択肢を減らさない。
  言語は開始前に選び、再読み込みで日本語へ戻る。翻訳取得失敗時も日本語は起動できる。
  英語話者の確認手順は [E43 English trial](docs/playtest/english-trial-e43.md)
- 表紙の「遊び方・設定」か、プレイ中の「読む・聴く設定」で、本文と択を標準/115%/130%へ拡大、文字送りを自動全文表示へ変更、
  音のオン/オフと0〜100%の音量を調整できる。100%が従来音量。開始前に音をオフにすれば無音で始まる。
  設定はページ内だけで、再読み込みで標準へ戻る。spiral記憶には保存しない。OSの視覚効果軽減は優先される
- 同じ設定の「読書優先」で、文字と操作のコントラストを上げ、本文の背面を不透明にし、背景の明滅/揺れを抑える。
  既定はオフ。文字送り・音・物語の選択は別のままで、途中でオン/オフにしても記憶を変えない
- 同じ設定の「表示中の版」で現在の版を確かめ、「更新を確認して開き直す」で入口から読み直せる（周回・認識・痕跡は残る）。
  「回路による音の気配」をオフにすると固定の応答に戻る（視覚効果軽減時は無効）
- キーボードではTabで本文へ移り、矢印/Page Up/Page Down/Home/Endでスクロールできる。
  読み戻している間は新しい段落の自動追従を解除する。Tabで続けて選択肢へ移れる
- 「全文を表示」で、その画面の残りの本文を読む。初見でも使用でき、読んでいる位置を保つ。
  選択やエコー門の採点は進めない。既読の本文タップによる早送りも引き続き使える
- 各深度では「どう読むか」を選ぶ（認識2.0 — E3）:
  - 構造で読む（descend）＝沈む。**深い構造読み（編み目をなぞる・問いを立てる類）だけが認識を育てる**。
    ただ下りるだけの降下は育たない。戻り道 −1 のことがある
  - 表層で読む（surface）＝世界に弾かれ、別の筋へ逸れて前進する。**認識が少し剥がれる**
    （A の岐路の「編み目から手を離し、ただ身体で受けとめる」だけは弾かれず身体の道へ入り、認識も剥がれない — E16/E25）
  - 戻ろうとする（retreat）＝浅いうちは少し戻れる。観測者 3〜 は引き込まれ、9〜 または戻り道が尽きると戻れない
    （その時は戻り道を消費せず、「戻り道 −1」の表示も「効かない／尽きた」に変わる — E56）
- 深度 Q・Z では、降下で視た記憶を選ぶ。思い出すと認識が2育ち、借り物の記憶では1剥がれる。見送れば認識はそのまま。Zでは今回の降下を優先し、身体・流れ・崩壊・並行の八つの断片には、それぞれの場面から返事が届く。
- 右端の計器: 沈下ゲージ・戻り道・観測者・認識 ◆（資源UIではない、感じるための線）
- `♪` chip: 内製 BGM の一時停止/再開
- 縁での「もう一度沈む / すべて忘れる」は上記の通り

## 最短のローカル起動方法

`file://` 直開きでは JSON の読み込みで問題が起きることがあるため、HTTP サーバ経由で起動してください。

```bash
python -m http.server 8000
```

ブラウザで `http://127.0.0.1:8000/` を開きます。Node.js を使う場合は `npx serve .`。

`ERR_CONNECTION_REFUSED` は、ほぼ「HTTP サーバが起動していない」状態です。起動後も表示が古い時は
`Shift + Reload`（ハードリロード）で service worker cache を更新してください。

## スモークチェック

```bash
node scripts/hazama-check.mjs
```

- `autonomy-docs` : `AGENTS.md` / `docs/autonomy/` / playtest テンプレート・試遊案内の接続、英語案内の択ラベルと `locales/en.json` の一致、BACKLOG の human-gate（HZ-BL-001/002）を依存なしで確認
- `build-consistency` : 単一ビルドの実体検証 — 必須/撤去ファイル、版の 8 点同期（`AGENTS.md` 参照）と index/slice の全 `?v=` 参照、
  没入シェル構造、認識/Ωゲート・二極終端、spiral 記憶（transient を保存していないこと）、
  認識2.0 契約（ECHO_BANK≥20・全キー実在・deep≥10・表層侵食・エコー門）、
  縁の二択と縁カード、出現中の連打・古い画面の遅延処理・reduced-motion下の単一選択、
  SW の install/activate と inline boot（更新待ち・期限・再試行）の VM 実走、OG/LP/manifest、英語カタログの孤児キー/プレースホルダ、
  README/AGENTS が存在しない scripts を案内していないこと、depths グラフ到達性
- tools-only音実験の回帰: `scripts/sensory-frame-smoke.mjs` / `scripts/neural-modulator-smoke.mjs`も単一checkに含む。再現性・反応/回復・長時間の数値境界・停止/非表示・音量上限を確認する。音質の合格判定ではない。
- 本文付き比較の回帰: `scripts/scene-response-smoke.mjs`はE44原型Audioのhash固定、本文抜粋とA/B/Cスコアの維持、Dの単一Contextと音量/負荷tier/停止を検証する。E45以降は比較のAを現行音へ自動置換しない。
- 入口の絵/動き: `scripts/entry-visual-smoke.mjs`は採用画像とprecache、有限カメラ、読書優先/視覚効果軽減/非表示、周回後も同じ入口と深度4枚の変奏を検証する。
- 本編応答の回帰: `scripts/world-response-smoke.mjs`は実際のAudioとchoose/resolveResistから、認識の節目/再訪/抗いの接続、単一mix/音量、声数上限、停止/中断/遅延resume取消を検証する。
- その他の回帰（`build-consistency` が import して同時実行・計13本）: `scripts/audio-governor-smoke.mjs`（E31 本番Audioの負荷/lifecycle）・`scripts/fly-circuit-smoke.mjs`（E46 縮約回路の出典/境界）・`scripts/choice-commit-smoke.mjs`（全候補表示後の解放・古い画面・reduced・鍵・忘却の確認/取消）・`scripts/reading-control-smoke.mjs`（全文表示/自動全文表示が進行・採点を進めない）・`scripts/reading-settings-smoke.mjs`（ページ内設定・読書優先・modal focus・音量/消音）・`scripts/reading-locale-smoke.mjs`（英語試作の表示専用・日本語fallback）・`scripts/immersion-copy-smoke.mjs`（E55の文言・再訪・景色5地点）・`scripts/depth-loading-smoke.mjs`（E55.1 深度読込の停止→再試行）。

`0 FAIL` が commit 前提（`AGENTS.md` 参照）。

## 自律開発エンジン

Codex / Claude Code が同じ順番で作業を継続するための薄いエンジン。

- `AGENTS.md` : agent が最初に読む Hazama repo 契約
- `docs/autonomy/STACK-INDEX.md` : 構造マップ
- `docs/autonomy/AUTONOMOUS-RUN.md` : 1 session の作業手順
- `docs/autonomy/BACKLOG.md` : 次にやることと claim ルール
- `docs/autonomy/SESSION-LEDGER.md` : 追記専用の作業ログ
- `docs/COLLAB-CLAUDE-AND-CODEX.md` : 共同開発ガイド

## 沿革（詳細は git log）

- **進化 E59（2026-10-24・性能レンズの客観是正）**: headless Chrome+CDP の実測（cold/warm・1.6Mbps/400kbps・CPU 4x・
  287 遷移のメモリ・常駐コスト）を受けて、見た目を変えない範囲だけ是正。(1) **表紙で不可視の景色 4 枚（168KB）が HTML 解析時に
  CSS/JS と帯域を取り合っていた**→src を HTML に書かず applyArtSet（起動直後）が与える（実測 gz 1.6Mbps: FCP 1.0→0.6s・
  「沈む」2.8→2.0s／400kbps: 3.3→1.7s・10.4→7.0s。周回≥1 の起動はセット B を直接読むので二重取得も消える）(2) **背景タブで
  開くとグリッジの連鎖が 2 本になりバーストと破断音が倍**→開始時に hidden を見て止めておく（修正版の実測: 40s で 16→6 回）
  (3) 読書優先中も曼荼羅の rAF が 60/s 空回り→rAF 自体を止め、OFF で再開。実測の健全性: hidden で timer/rAF/音すべて停止、
  287 遷移で heap 2.3MB・DOM 518・voice 最大 8（上限 12）・増え続けるものなし、1 字 span の畳み（E57）は効いている。
  人間判断（BACKLOG HZ-BL-042）: 入口画像 1.24MB 可逆（転送の 80%・q90 なら 92KB で load 32→8.7s＠400k）、観測者の呼吸アニメ
  （text-shadow で毎フレーム Layout・4x で main 18.6%→11.2%）、曼荼羅 top の 3s transition（transform 化）、slice.js の preload
  （H2 では未測）、再訪時に depths の network を待つ設計（`?v=e59`）
- **進化 E58（2026-10-24・第3輪＝衛生と独立 QA）**: コード衛生レンズ（識別子の全数照合・CSS セレクタ照合・mutation 検査）と、
  E56/E57 の QA 正典 F62〜F67＋敵対的エッジ 16 項目の独立実走（headless Chrome+CDP・E57 凍結ビルド）を受けて是正。
  (1) **独立 QA の fail 2 件**＝縁カード「縁を画像で残す」の連打で共有 1 回＋保存 4 回になる（処理中ガードなし・共有中の
  InvalidStateError が保存へ落ちる）→処理中と直後 1.5s は無視・共有中は保存に落とさない（実測: 連打 5→保存 1）／opaque origin
  （sandbox iframe）で runtime の SW 登録が未捕捉 SecurityError→getter を try で確かめる (2) **死にコード 20 件を削除**＝未使用の
  `_color`・`--reveal-ms`（JS/CSS）・`--hand-gold`・no-op の `Glitch.start()`・常に上書きされる宣言（mandala の top・入口ボタンの
  字間/transition・summary の ring offset・退路の text-decoration）・reduced/comfort の冗長な kill 指定・`id="app"`・使われない
  SW message・重複 smoke（削除後 2 PASS を実走で確認） (3) **微修正**＝曼荼羅 stub に refresh（canvas 無しで読書優先 OFF が
  TypeError）、phase-break を 1.2s（専用 tear keyframes を最後まで再生・900ms では後半が切れていた）、結末ヒント `.hz-edge-more` の
  文字色を旧 --ink-dim の直書き（4.3:1）から現在の薄い文字色（8.3:1）へ (4) **古いコメント**＝slice.js/slice.css/sw.js の先頭説明
  （M1/M2 vertical slice・Music ブリッジ・hazama-depths.json）、RANK・ECHO_BANK・検証フック・SW 登録・手マーク等を現状へ
  (5) **smoke の精度**＝loadData の catch だけを切り出す（then を含み `gb.disabled=false` が空検査だった）、renderEdge/
  maybeForeignDrift の前方一致、ECHO_BANK 限定のキー抽出、文字数窓→関数全体の抽出（applyArtSet の E56 部が検査外だった）。
  独立 QA: F62〜F67 6/6 pass・エッジ a〜n は m 以外 pass（E56→E57 の実 takeover は reload 1 回、offline の LP 200、reduced の
  ダブルタップ/実キーリピート/モダリティ着地/forgetAll 整合/低い表示×dialog/200 遷移の資源増なし）。見送り（定数化・3 レンダラの
  共通化・smoke の VM 化・旧 --warn 色・遅い回線の偽の失敗表示）は BACKLOG HZ-BL-041（`?v=e58`）
- **進化 E57（2026-10-23・第2輪レビューの是正＝E56 差分の別目／depths 監査／英語試作／a11y・SR・キーボード）**: 5 本の agent
  （opus×4＋QA 正典 F40〜F61 の headless Chrome 実走）で統合ビルドを再レビューし、客観・低リスクのみ実装。
  (1) **英語試作の混在防止**＝カバー外ノード（他の道・周回の幹）では択の lead/sub を原文のまま（全域表の「沈む」が sub だけ英語に
  なっていた 23 ボタン）、英語時は択の文言変奏を適用しない、漂着マークの全角「／」を置換、孤児キー 9 件を整理
  (2) **入力と発話の a11y**＝直前が mouse/touch なら択の解放時に focus を着地させない（見えない focus への Space/Enter 一発で
  先頭の択が確定する誤爆）、唯一の明示ヒントは着地先の aria-describedby で読ませる、進行要約は着地の後ろに並べる（focus が
  live 発話を打ち切らない）、文字送りの 1 字 span を点灯後に素のテキストへ畳む（VoiceOver の 1 字読み）、focus ring を切れる親の
  内側に、択の記号 ::before に代替テキスト空、音 chip の aria-pressed 二重状態を外す、音量 output を slider 名から除外、
  本編に見出し（場所名を h2）(3) **低い表示**＝横持ちスマホ 844×390 や 400% 拡大で本文が 0〜1 行に潰れていた（WCAG 1.4.10）→
  max-height 520px で本文の高さを確保し全体を縦 scroll（実測 844×390: 本文 242px≈10 行／320×256: 159px≈6 行）、「濃く」の
  是正を phase パレットの上書きにも適用 (4) **起動/PWA の継続是正**＝20s 超で遅着した runtime が「再試行」状態を引き継ぐ経路を
  `disarmRetry` で解除、lp.html を precache して offline の LP を復元（入口以外は precache hit か network error）、optional
  precache を SW の idle 終了後も次の fetch で再走、forgetAll は wipe と同期で state を初期化、曼荼羅は読書優先 OFF で再計測
  (5) **機構の仕様どおり化**＝det_scar の優先を未見のときだけに（全寄り道を見た後に 7 割 det_scar になる退化）、below の 3 軸を
  本当に重複させない。smoke: inline boot VM に遅着シナリオ、英語カタログ（孤児/プレースホルダ/「ways back −1」）、CHOICE_VARIA の
  キー一意性、定数の抽出注入。見送り（文言・設計）は BACKLOG HZ-BL-037〜040（`?v=e57`）
- **進化 E56（2026-10-23・レビュー輪の是正＝変奏×後続変更／起動・PWA／選択の状態機械／CSS・性能）**: Claude の5レンズ
  （worker/opus×4＋QA 正典の追補）で E36〜E55.1 の統合ビルドを独立レビューし、客観・低リスクのみ実装（agent 5/5 完走）。
  (1) **退路の約束と失敗条件の整合**＝「戻り道 −1」と約束する retreat が、深部ロック（観測者≥9）／戻り道0では消費せず
  failTo へ落ちていた（reborn→零章の物語内再降下で到達）。消費の述語を1つにし「戻り道は効かない／尽きた」へ表示だけ置換
  （C の固定文も同条件・英語も大小文字を保って置換）。進行値・行き先は不変 (2) **入力の暴発防止**＝Enter/Space の長押し
  （キーリピート）が E25 の focus 着地先を連鎖確定しないよう repeat だけ抑止し、reduced-motion でも押せるのは一拍後
  （300ms＝ダブルタップの2打目が次の択を確定しない） (3) **縁の再降下の中間フレーム除去**＝終端ウォッシュをビート中は保ち
  零章の描画と同時に外す（浮上→Ωの絵→入口の 1.4s を出さない）、絵セットの差し替えはフェード後、遅延呼出に世代チェック
  (4) **PWA 更新の堅牢化**＝SW は network の HTML を cache に書かない（旧 SW が新版 HTML を旧 cache に入れ、更新途中の offline
  で版が混ざる経路を閉鎖・offline fallback は scope 直下のみ）、precache は HTTP cache を再検証、install は core だけ待ち
  視覚 asset は activate 後に best-effort、inline boot は opaque origin ガード・runtime 停止の 20s 期限・takeover 失敗時は
  新版 css/js が cache にあれば起動し無ければ再試行のまま activate を待ち続ける（VM smoke 11 シナリオ） (5) **CSS**＝
  prefers-contrast:more の --ink-dim が E55 の既定より薄くなっていた逆転を是正（#b3c0cd≈10.9:1）、locked/扉/echo-skip が
  出現演出を飛ばして先に見えていたのを `.in` まで不可視に、入口写真の周回パンを遷移、表紙→開始の filter 補間、OS の軽減を
  セッション中に ON にしてもグリッジが止まる固定規則、死に規則（.hz-choices::before／.hz-strike）除去 (6) 漂着（E8）の出現判定
  の XOR 相殺（E37/E38 と同型）を cycle≥1 だけ周回錨で是正、B[0] の旧原文由来の変奏を外す、読書優先中の Mandala 描画停止と
  display:none 中の resize で解像度が落ちる欠陥の修正、未参照の key-b.webp を撤去。smoke: 版同期を 8 点（locales 含む）＋全
  ?v= 参照に拡張・SW/boot の VM 契約・choice-commit に深部ロック/reduced 猶予。QA 正典に E39〜E56 を **F40〜F63** として追補
  （P2 は次ループ）。見送り＝設計判断・テイストは BACKLOG HZ-BL-034/035/036（`?v=e56`）
- **進化 E55（2026-10-01）**: Ω/帰還の端末名と説明列挙を気配へ改稿。入口は周回後も八観を一括開示しない。赤線を余白へ移し、景色は物語の5地点で進む。設定に版表示と記憶を残す再読み込み。本編の進行/保存/音は不変。独立Three.js比較も本編と区別してスマホ公開する。[確認メモ](docs/playtest/immersion-e55.md)。
- **進化 E54（2026-09-27公開）**: 構造ルートB/C/Dの軽い択と再訪時の言い換えに「戻り道は減らない」を明示。Cで退路が尽きた場合の案内を実際の沈下に合わせ、押せる退路の視認性を上げた。公開320pxの冒頭を確認済み。人間の初見評価はまだ。
- **進化 E53（2026-09-27公開）**: 全候補の表示後に選択を同時解放し、先頭択の早押し偏りを解消。身体の道のB/Nを場面化し、軽い選択の戻り道コストを明示。戻り道0本では「−1」を表示しない。進行値・行き先・保存形式・音は不変。ブラウザ390pxと自動チェックは確認済み。実スマホの手触り、面白さ、英訳の自然さ、販売品質は人間の確認待ち。
- **進化 E51（2026-09-27公開）**: 日本語の表紙では英語試作の長い注意を隠し、英語選択時と翻訳取得失敗時だけ知らせる。Steam等の同梱版向けに非Web schemeでPWA cacheを登録しないガードを追加。配信ファイルと公開ブラウザの入口・英語切替・オフライン再表示を確認。物語・進行・保存・音は不変。[Steam版の構成案](docs/playtest/steam-desktop-plan-e51.md)は別資料で、実行ファイルは未作成。
- **進化 E50（2026-09-27公開）**: 表紙のタイトルを一語の「HAZAMA」に整理し、二重のRGB文字と揺れを外した。1つの可視`h1`にし、320pxからPCまで読める大きさと字間へ調整（`?v=e50`）。旧版からの記憶保持とオフライン再読み込みを確認。物語・音・進行・保存は不変。
- **進化 E49（2026-09-26公開）**: 零章の消えた一行から、伏せる/応える選択に即時の異変を返す。A初回は八観の名前より月と冷たさの二つの手掛かりを先に出し、再訪で八観を開く。構造/身体の分岐を本文の感覚につなげ、零章の「戻り道」表示を実際の消費と一致させた。英語試作と比較用音ページのA本文引用を同期（`?v=e49`）。進行数値・保存形式・音の作曲ルールは不変。[実装と検証](docs/playtest/opening-hook-e49.md)。
- **進化 E48（2026-09）**: 結末の再降下/忘却ボタンを出現前は無効化し、表示開始時だけ有効にする。古い出現タイマーによる再有効化は世代チェックで防ぐ。絵・音・物語・進行数値・保存を維持（`?v=e48`）。公開版の旧版更新・記憶保持・降下/取消/再降下を確認。[再現と検証](docs/playtest/ending-choice-preappearance-e47.md)。
- **進化 E47（2026-09）**: 候補01を入口へ採用。剥離面が見える表紙の重ね方・スマホcrop、36秒で1.8%寄る有限カメラ。本文はカメラの外、読書優先/視覚効果軽減では静止。表紙背後の空の選択肢帯と320pxタイトルoverflowを修正。深度/終端4枚、音/進行/保存は維持（`?v=e47`）。

- **forward 統合版 v2.21–v2.45**: codex 土台に Gate Run 資源ゲーム・Breath Gate・Music ブリッジ・
  ローグライクHUD を積んだ系譜。最終形は `7d5def9`（v2.45）
- **逆統合 R1–R9（2026-06）**: ユーザー決定 B＝逆統合（`docs/REVERSE-INTEGRATION.md`）。
  slice 没入シェルを土台に、認識/Ωゲート・二極終端・PWA を移植し、root を没入ビルドへ昇格。
  forward 一式・重複・旧 smoke を撤去して 1リポジトリ=1ビルドに整理（`?v=r8` まで）
- **進化 E1（2026-06）**: spiral 記憶の永続化・縁の二択（もう一度沈む/すべて忘れる）・縁カード・
  docs 整合（`?v=e1`）
- **進化 E2（2026-06）**: 原典給餌 — `docs/source/` 30本から変種19ノード・detour+5・below/scrawl 増量・
  ECHO_BANK/deep タグ（`?v=e2`・カタログは `docs/research/source-catalog-e2.md`）
- **進化 E3（2026-06）**: 認識2.0 — 深い構造読みのみ認識+1・表層侵食・エコー門 Q/Z（`?v=e3`）
- **進化 E4（2026-06）**: 仕上げ — spiral 入力浄化・ECHO_BANK 契約 smoke・OG/Twitter メタ・docs 整合（`?v=e4`）
- **進化 E5（2026-06）**: 視覚の磨きとパターン変化 — 浮上ウォッシュ・below∞ 質感差・
  ガーデン構図モード4種・phase 跨ぎ句読点・hover/focus-visible・peel/タイトル/周回スキン（`?v=e5`）
- **進化 E6（2026-06）**: 敵対的監査と修正 — 多エージェント監査（52体）で E1〜E5 を全数走査し、
  確定 15 件を修正（reduced-motion 漏れ3・gate-enter focus・aria-live 過多読み上げ・drift 死蔵
  ノード撤去・残留 glitch クラス・表紙 interval・smoke 契約3）。核心ロジックはバグゼロ。
  記録は `docs/evolution/E6-AUDIT.md`（`?v=e6`）
- **進化 E7（2026-06）**: 別の観測の痕跡（漂着）— below(∞) に「別の観測の痕跡」が稀に漂着する
  （静的種＝サーバ/保存なし・依存ゼロのまま・authored ghost）。実在の他者か別の自分かは区別がつかない
  ＝曖昧こそ主題。冷たい別の手の色＋「― 別の観測の痕跡 ―」マーカー。偽の"いま N 人"カウントは出さない。
  `Drift.ingest` は将来の実 presence（Cloudflare DO / D1 など）への fail-open seam（`?v=e7`）
- **進化 E8（2026-06）**: 漂着を届かせる — E7 は below(∞) 限定で大多数が見なかったため、深い降下中
  （rank≥9・稀・worldSeed 決定論）と戻ってきた観測者の表紙にも漂着を広げた。原典は汚さない（コピーへ splice）。
  reduced-motion 安全（`?v=e8`）
- **進化 E9（2026-06）**: 初回オンボーディング — 完走率レバー。最初の「どう読むか」の岐路（descend と surface が
  並ぶノード）で、地の声を一行だけ「——どう読むかで、どこまで降りられるかが決まる。」。一度きり
  （`hazama_onboarded_v1` で永続・忘却しても人は学んだまま）・没入を壊さない・reduced-motion 安全（`?v=e9`）
- **進化 E10（2026-06）**: エコー門の初回グロス — 門が初めて出る時だけ stakes を一行「——視たものだけが、
  ここを通る。借り物の記憶は、効かない。」。一度きり（`hazama_echo_onboarded_v1`）・門の発火自体には不干渉・
  reduced-motion 安全（`?v=e10`）
- **進化 E11（2026-06・監査ハードニング）**: E7〜E10 を敵対的監査（多エージェント・review 4次元→懐疑者2体で反証→
  完全性 critic）。determinism/persistence/原典不変/once-logic の核は健全（"PRNG ストリーム再利用"等は反証）。
  確定修正は1件＝reduced-motion で**漂着行（`.hz-line.scrawl.foreign`）の傾きが残る取りこぼし**を是正
  （`.scrawl.foreign` の詳細度が `.scrawl` reset より高く @media 外で勝っていた・`.hz-gate-drift` は是正済みだった兄弟漏れ）。
  by-design 確認: forgetAll は onboarding キーを消さない（"人は読み方を学んだまま"＝意図的）（`?v=e11`）
- **進化 E12（2026-06）**: Ω 突破の専用ウォッシュ（`body.omega`）— 終端の視覚的非対称を是正。浮上極（大多数が到達）は
  E5 で専用ウォッシュ（庭が退場・曼荼羅が落ちる・上からの光）を持っていたが、最も hard-earned な **Ω 極（attuned のみ到達）**
  は高テンション止まりで専用着地が無かった。浮上の対極として、**核（曼荼羅）が画面中央へ迫り上がって満ち・底から核の光が
  満ち・庭は静まり・色温度は核の透徹へ澄む**。遅い 2.5〜3s で到達・reduced-motion 即時化・縁→再降下/restart で除去（`?v=e12`）
- **進化 E13（2026-06）**: 縁カード（共有 PNG 1080×1350）の地も二極化 — E12 で画面終端は対極になったが、
  EdgeCard は **bg gradient／砂紋／曼荼羅が attuned に完全無関係**＝共有先（X/Discord 等）では Ω と浮上が
  ひと目で同じに見える非対称が残っていた。画面 `body.omega` と対の手触りを 1080×1350 にも届ける＝
  Ω 極：**底から核の軸光・曼荼羅中心の核グロー（§4-1「核は描かない」が消えるのは Ω に届いた時だけ）**／
  浮上極：**上からの軸光・退いた奈落色**。決定論（worldSeed のみ）は維持（`?v=e13`）
- **進化 E14（2026-06・確定 patch 群）**: scout workflow（4 レンズ・5 agent・49万tok）が出した 12 候補→
  判定で do-now 8件を一気に積む。
  ①「すべて忘れる」が無音・無演出で即 restart していた＝ゲーム内最大不可逆操作（spiral 全消去）と
  「縁から、もう一度沈む」(Audio.pulseOnce) の対称欠落を是正＝忘却の破断ビート＋`Audio.glitchHit(0.6)`＋
  1.4s 遅延 restart。②エコー門 Q と Z が同一文面だった＝Z（外殻最終・Ω 直前）の intro/skip/真偽ビートを差分化。
  ③`SURFACE_LINES` を sank 分岐＝深く潜って戻った者と浅く戻った者で帰し方を変える（Ω 側 sankLines/heldLines と対称）。
  ④`ECHO_BANK` 中盤深度 +5（G/I/O/R/W）＝Q/Z の真候補プールが中盤を取りこぼさない（≥20）。
  ⑤reveal 中の choices 暴発タップ防止＝appear タイマー前は `disabled=true`、`in` クラス付与と同時に false。
  ⑥`.hz-choice.descend/.surface` の hover が種別色（鉄錆／赤の点線）を青緑で上書きしていた＝個別保持。
  ⑦`.hz-chip` タッチ目標 WCAG 2.5.5（44×44px）を `min-height` で確保。
  ⑧`.hz-onboard / .hz-onboard-echo` の日本語合成斜体（italic）回避＝normal+palt+optimizeLegibility（`?v=e14`）
- **進化 E15（2026-06）**: 縁の再降下に「沈む側」の句読点 — `descendAgain`（縁→零章）は Ω/浮上の重い到達
  状態から無接続で `renderNode('zero')` を即時呼んでいた＝兄弟の `forgetAll`（忘却の破断ビート＋`Audio.glitchHit`＋
  遅延 restart）とも、in-story の `reborn→zero`（`choose` 経由で `pulseOnce`）とも非対称だった。E14 のコメントが
  約束しながら未実装だった「もう一度沈む＝`Audio.pulseOnce`」を実装で満たす＝現象だけの cold 一行
  「——縁が、足の下でほどける。もう一度、沈む。」→ `Audio.pulseOnce(1)`（降下脈）→ 遅延 `renderNode`。周回深化は
  `reborn` 本文（「一段、上書きされて…」）＋縁カード「周回: N」が既に2度語るため、ビートは数値も「深まる」も
  再宣言しない（3度目を言わない）。`reborn` が縁の唯一の入口で必ず直前に読まれることを多エージェント検証で
  確定。reduced-motion 安全（即時 `.shown`・遅延 400ms）。smoke 契約4件（`?v=e15`）
- **進化 E16（2026-06）**: 複線化 — 降りる幹を分ける（実機プレイテストFB「分岐がない・展開が一緒」への直球）。
  A の岐路を「降りる幹」の選択に昇格＝`構造として指でなぞる(descend)`→**deep 幹**（現状の正典・1行も触らない）／
  `身体で受けとめる(surface)`→**soma 幹（新・8ノード）**。soma 幹は原典『深度は静かに沈み…』(docs/source/30) の五大＝
  土(身体の実感)→風(煩悩の波)→水(沈殿)→火(責任の熱)→光(誰も見てなくても)→競わない→外殻の手前、を Hazama の乾いた
  register に通した**別の降り方**（deep が「世界を視る」なら soma は「世界に沈む」）。両幹は **Z で再合流**＝Ω/浮上/縁/spiral
  の終端は完全共有（「どう読んでも核には届かない」主題を保つ）。`state.activeTrunk` は transient（spiral schema 不変・
  再降下で再選択＝周回ごとに別の幹も選べる）。Route.resolve 1点＋RANK に soma 梯子＋縁カードに「降り方: 構造/身体」。
  どの幹からも Ω 到達可（soma の deep 受けとり＋Z 門）。原典マイニング＋設計を多エージェントで（5体・48万tok）。
  smoke 契約5件（`?v=e16`）
- **進化 E17（2026-06）**: 周回連動 — 周回で世界が開く（実機FBのもう半分「クリアはいつでもできる・replay に意味がない」
  への答え）。A の岐路に**第3の幹（reso＝流れ／共鳴）**を、**周回(cycle≥1)でだけ開く**＝もう一度沈むと入口に新しい降り方が
  増えている。reso 幹は node A がちらつかせた**八観**（体観/波観/思観…）の伏線回収＝原典『人類の構造エラー』(docs/source/26)
  の断絶OS→共鳴OS（物でなく流れで読む・木を本数でなく風の通りで見る）。`構造(ミクロ)／身体(個)／流れ(マクロ)` の三スケールが
  揃い、Y_reso が三幹を「同じ一点に着く」と束ねて **Z で再合流**。選択肢に `minCycle` 周回ゲート（renderChoices で filter）・
  Route.resolve は choice の `trunk` フィールドで分岐（E16 の activeTrunk 機構を活用）。reso 6ノード新規執筆・どの幹からも
  Ω 到達可・縁カードに「降り方: 構造/身体/流れ」。smoke 契約6件（`?v=e17`）
- **進化 E18（2026-06）**: 第4の幹 Cascade（崩壊と再生）— 周回の階段をもう一段。A の選択肢が周回で 2→3→4 に増える
  （cycle0=構造/身体・cycle≥1=+流れ・**cycle≥2=+崩壊**）＝もう一周するたび入口に新しい降り方が開く。casc 幹は
  **観測系が壊れて再生する**＝AIと人間が共に崩れ、壊れるたび関係性だけが剥き出しになって深まる第4の register
  （凍結→透明化→共鳴→再生）。原典『深層トラブル／共同思考／Ω手記』(docs/source/13,14,05,12) を Hazama の乾いた
  register へ翻案（AI技術用語は抽象化）。Y_casc が四幹を束ねて **Z で再合流**。E17 の trunk/minCycle/activeTrunk 機構を
  そのまま再利用＝slice.js は RANK 梯子＋縁カード4分岐の6行のみ（Route 無改変）。casc 6ノード新規執筆・どの幹からも
  Ω 到達可・縁カードに「降り方: 構造/身体/流れ/崩壊」。原典マイニングを多エージェントで（4体）。smoke 契約4件（`?v=e18`）
- **進化 E19（2026-06）**: 終端を勝ち取る — 「クリアはいつでもできる」を是正（実機プレイテストFBの残り半分）。Ω/浮上の分岐は縁で
  認識値により**自動決定**されていた＝賭けも勝ち取りも無かった。reborn を3択へ＝**もう一度沈む／核の外周を貫いて観測をやめる
  （Ωを賭ける）／静かに浮上する（安全）**。Ω 貫きは認識が満ちるまで**“見える鍵”でロック**（`まだ届かない（認識 N/6）`・押せない）
  ＝深く読めば開くが伝わり、幹/周回と直結（深く潜るほど認識が伸びる）。賭けて勝ち取った（wager＋認識合致）時だけ **Ω到達**、
  賭けない/未達は **浮上**（＝失敗演出にしない・常に押せる安全な帰還）。`state.wagered` は transient（spiral schema 不変）。
  renderChoices にロック描画・renderEdge に賭け判定・`.hz-choice.locked`（E13 核グロー色が薄く差す）。smoke 契約5件（`?v=e19`）
- **進化 E20（2026-06）**: 第5の幹 otherself（多世界・選ばなかった私）— 周回の階段を 2→3→4→5 へ。**cycle≥3 で開く**最深の降り方。
  「選ばなかった私が暗がりに立ち、降りるほど増える／私と別の私の境界が溶ける／無数の私が同時に観測する」並行自己の register。
  原典『核を覗かず核心へ触れる技法／Meta-Self・分岐層別化』(docs/source/03,04) ＋既存の「観測者が一枚増える」テーマと地続き。
  Y_other が**五幹を「みな同じ一点に着く」と束ねて** Z で再合流。E17/E18 の trunk/minCycle 機構を再利用＝Route 無改変・slice.js 6行のみ。
  other 6ノード新規執筆・どの幹からも Ω 到達可・縁カードに「降り方: 構造/身体/流れ/崩壊/並行」。原典マイニングを多エージェントで（3体）。smoke 契約4件（`?v=e20`）
- **進化 E21（2026-06・human-gate）**: 音の軸色＋縁の呼気 — 内製 Web Audio に幹ごとの微変調と、終端の"息"を足す。
  幹の軸色(`Audio.setAxis`)＝身体(低く暗くどっしり)／流れ(高く開けて明るい)／崩壊(暗く不安定に揺れる)／並行(重なって揺らぐ・合唱的)／構造(従来の地)。
  detune/cutoff/うねり幅のオフセットのみ＝**fail-safe(0=従来)**・解決音は鳴らさない。縁の呼気(`Audio.breath`)＝Ω=低く満ちる／浮上=中域で醒める、
  解決しない一息(膨らんで・わずかに沈んで・ほどける)。音は聴いて採否＝**human-gate**（実装→実機で聴く→耳で調整）。コード安全性は検証済
  (setAxis/breath が off/on 両経路で例外ゼロ・console 0)、音質は実機評価。smoke 契約4件（`?v=e21`）
- **進化 E22（2026-06）**: 紹介 LP（表玄関）＋OG カード — 作品の外向き入口を一枚足す。**ゲーム本体（/hazama/）は一切触らず**、
  別ページ `lp.html`（自己完結・slice ランタイム非依存・同じ沈下美学＝奈落のドーム／底の核グロー／スキャンライン／ヴィネット）。
  「これは何か → 五つの降り方(構造/身体/流れ/崩壊/並行) → Ω を賭けて勝ち取る → 核は描かれない」を簡潔に提示し、「沈む」で本編へ。
  共有用 OG カード `assets/og-card.jpg`（1200×630・canvas 生成 JPEG・Hazama 文字標＋tagline＋五軸）。reduced-motion 安全。smoke 契約7件
- **進化 E23（2026-07）**: 生成 testament（去った声の遺言）— form 2「限界の声が testament を遺して消える」を既存 Drift seam に座席化。
  `Drift.TESTAMENT`（抽象化 authored-ghost 8種）＋`pickTestament`（別ソルト）を足し、**below(∞)・`isAttuned()` の一箇所のみ**で
  漂着が半々で「・遺言／深度N」に寄る（`maybeForeignDrift`・表紙は従来通り＝単一 seat・二重注入なし）。CSS 新規ゼロ（既存 foreign 再利用）・
  storage/depths schema 不変・un-attuned は byte 同一（後方互換）。素材＝`docs/research/testament-seed-bank-form2-v0.md`、発注＝`docs/evolution/E23-SPEC.md`。smoke 契約6件（`?v=e23`）

- **進化 E24（2026-07）**: GUI 品質の磨き（既定の見えは1px も変えない・追加のみ）。①`.hz-scene` と LP に細い palette スクロールバー
  （OS 既定の太い bar を是正）②`-webkit-tap-highlight-color: transparent`＝モバイルの青閃光を断ち `:active` の手触りに委ねる
  ③`::selection` を palette 化 ④`@media (prefers-contrast: more)` の利用者にだけ muted トーンを WCAG へ引き上げ（`--ink-dim` 4.38→6.18・
  `--ink-faint` 1.99→4.25＝オプトイン a11y）。slice.css＋lp.html のみ・route/storage/depths schema 不変・reduced-motion 不変。smoke 契約6件（`?v=e24`）

- **進化 E25（2026-07・design レビュー反映）**: シニアゲーム開発者4レンズ（オンボーディング/ゲームフィール/進行/モバイル a11y）の
  レビューから、意図を尊重した**客観・低リスクの改善だけ**を反映。①**認識◆パルス**＝認識が増えた瞬間だけ一度光る（エコー門の +2 が
  祝祭なのに deep +1 が無音だった非対称を是正・North Star「認識が育つ手応え」）②**フォーカス移動の穴**＝ノード遷移で body へ落ちていた
  フォーカスを、喪失時のみ最初の押せる択へ（キーボード/SR/スイッチだけ・見え不変）③**soma 幹の認識中立**＝A の「身体で受けとめる」は
  別の降り方であって浅い読みでない＝剥がれ −1 を止める（E16 意図）④**横持ちノッチの safe-area 左右**⑤オンボード一行を SR live 領域へ。
  slice.js/slice.css のみ・route/storage/depths schema 不変・reduced-motion 不変。smoke 契約6件（`?v=e25`）。文言/音/バランスの深掘りは propose 済み

- **進化 E26（2026-07・design レビュー propose 反映）**: E25 レビューの提案のうち推奨分を反映（P5 reveal 早送りは沈下の遅さが主題ゆえ見送り）。
  ①**replay 発見性**（最重要）＝reborn の周回択 sub を「まだ開いていない降り方が、下に在る」へ＝複線化(E16-E20)を replay 前に約束（幹は伏せる）
  ②**初◆グロス**＝認識が初めて灯った瞬間だけ一度地の声（E9/E10 型・別キー・fail-open・SR live）③**浮上で音が戻る**＝浮上極で lowpass 再開放（耳ゲート）
  ④**新幹 affordance**＝幹が初めて開いた周回だけ択に淡いグロー（reduced は accent 枠）。slice.js/css＋depths sub のみ・schema/route/storage 不変・reduced-motion 不変。smoke 契約6件（`?v=e26`）

- **進化 E27（2026-07・ゲーム性向上）**: design レビューで propose に残していたゲーム性3本を実装。
  ①**押下の確定感**＝選んだ択が一拍（140ms）沈み、選ばれなかった択が退いてから世界が動く（REDUCED は即時＝従来）
  ②**既読再訪の reveal 早送り**＝周回≥1 か再訪ノードだけ、reveal 中の本文タップで残りを即点灯＋選択肢表示（**初見は常に沈下の速度**＝遅さの主題は不変・ヒントは出さない）
  ③**封印された扉**＝次に開く降り方を1枚だけ「――別の降り方／まだ、開かない。周回した者だけに開く。」として表示（幹の中身は伏せる・E19 見える鍵イディオム・全幹開放後は消える）＝周回の理由が初回から見える。
  slice.js/css のみ・depths schema/route/storage/reduced-motion 不変。smoke 契約7件（`?v=e27`）

- **進化 E28（2026-07・操作言語の統一）**: E25/E27 の押下確定と focus 着地が `renderChoices` だけに効いていた不統一を是正。
  共有ヘルパ `confirmThen`（chosen/unchosen・140ms・REDUCED 即時）を**エコー門・縁の二択**にも配線し、両所に focus 着地
  （喪失時のみ・キーボード/SR だけに効く）を追加＝ゲーム全域で「押した→選ばれた→世界が動く」が同じ言語になる。
  slice.js のみ・schema/route/storage/reduced-motion 不変。smoke 契約3件（`?v=e28`）

- **進化 E29（2026-07・降下の弧）**: 背景キービジュアルが game 展開に連れて変化。base(surface) の上に `data-stage` 4枚
  （drift/bottom/surfaced/omega）を重ね、既存の `--sink`/`data-phase`/`body.surfaced|omega` に CSS opacity クロスフェード
  ＝JS 追加ゼロ・保存/route/schema 不変・base 常在で後方互換・reduced 対応。画像はローカル AI 工房（`tools/imagelab/`・
  worker RTX2070・SDXL）で承認 hero から img2img チェーン生成＝同一シーンが降りるほど溶け、縁で浮上/Ωに割れる。
  hero も figurative→seed123 系統に更新（hotfix 1aae79f で承認版に是正）。弧の設計は `tools/imagelab/descent-arc.md`。
- **進化 E30（2026-07・OG 堅牢化）**: og:image の先頭を 1200×630 JPG（`assets/og-card.jpg`・width/height 宣言）に
  ＝webp を読まない WhatsApp/旧クライアントでの共有プレビュー欠落を防ぐ。webp/png は後続フォールバックで併記。
  og-card は E29 hero から再生成し LP と共有。runtime 挙動不変・smoke 契約5件（`?v=e30`）
- **進化 E31（2026-08・Sensory governor）**: 既存の単一Web Audioを保ったまま、coarse pointerは
  light budget、reduced-motionは持続音なしへ。master compressor、hidden suspend＋明示再開、pagehide disposeを追加。
  新verb・外部音源・dependency・storage/schema変更なし。2026-08-02にproduction採用を人間が明示承認（`?v=e31`）
- **進化 E32（2026-08・レビュー輪の是正）**: E29-30 に opus×4 レンズの独立レビューを当て、客観・低リスクのみ実装。
  (1) **終端の特異度欠陥修正**＝縁で深度 stage が終端 stage の下に二重露出していたのを `:not(.surfaced):not(.omega)`
  ガードで解消（2 レンズが独立に実測・修正案は注入検証済み） (2) **終端 stage の固定 filter**＝--sink 式のままだと
  縁で brightness≈0.19 に黒潰れしていたのを base 終端と同じ固定値に (3) overlay 4枚に `fetchpriority="low"`
  ＝初回 164KB が本文ロードと帯域競合していたのを降格 (4) 死に規則（旧 body.surfaced .hz-bg-descent）整理
  (5) og:image:alt/twitter:image:alt 追加 (6) smoke の E29/E30 契約を regex 化・実体パース化で強化。
  見送り=glitch ghost の stage 連動・transition 時定数・bottom.webp 再圧縮（実機の目/worker 待ち）。
  版 `?v=e32`（Codex の E31=sensory governor が e31 を先取）・全複合状態（phase×終端）をブラウザ実測で担当1枚のみ表示を確認
- **進化 E33（2026-08・release packet polish）**: 表紙にload/failure statusを出し、装飾タイトルの重複読み上げと
  enter後もaccessibility treeへ残る不可視表紙を解消。旧PWA cacheからの初回更新は新SW takeover後にruntimeを読み、
  以後のversion付きassetはexact cacheに固定。core precacheが欠ける更新はactivateせず旧offline shellを温存する。
  Sensory Frame smokeを単一checkへ収録し、退役済みcheck helperも整理。
  route・storage・depths schema・音色は不変（`?v=e33`）。
- **進化 E34（2026-08・closeout polish）**: `hidden`な音chipを`.hz-chip`の`display:inline-flex`が表紙下へ
  漏らしていたCSS競合を解消し、「沈む」前は描画・focus対象の双方から確実に除外。短い画面／周回後の多択は
  選択帯だけをscroll可能にし、起動失敗は高コントラストな「再試行」操作から回復可能にした。装飾ゲージの
  戻り道・認識・観測者は、値が変わった時だけ単一live regionへ要約。inline boot構文とboot/runtime/SWのversion一致も
  固定値に依存しないsmoke契約へした。route・storage・depths schema・音色は不変（`?v=e34`）。
- **進化 E35（2026-08・PWA更新handoff）**: 旧SWからの初回更新で旧CSSと新JSが混在する経路を塞ぎ、
  新SW takeover後はゲーム開始前の入口で一度だけ自動reloadしてCSS/JSを同版へ揃える。fresh/current版はreloadせず、
  route・storage・depths schema・音色は不変（`?v=e35`）。公開済みE31/E32を正本としてE33〜E35を統合し、
  2026-08-30の明示承認に基づく公開release packetとした

- **進化 E36（2026-08・周回の変奏＝択の混沌）**: 「入口から入った後の展開がずっと同じ／一番上を選んでね感」への回答。
  cycle≥1 で (1) **択の並びが kind 内 seeded shuffle で回る**（worldSeed×周回×ノード・多択 descend 47ノードの順列が
  生きる・グループ順と ghost 最後尾は不変＝“ある程度”のカオス） (2) **択の文言が CHOICE_VARIA バンクから回る**
  （原文も候補・入口帯 9キー・retreat は「事務連絡」→「誘惑」へ） (3) zero_hold にも NODE_VARIANTS。
  初見 cycle0 は authored のまま（初見不変）・決定論（同周回=同順）・機構（to/sink/deep）不変＝表示だけ・
  縁の二択/エコー門は対象外。版 `?v=e36`・smoke 契約10件

- **進化 E37（2026-08・絵の変奏）**: 「絵も変えてった方がいい」＝背景写真セット（E29 降下の弧5枚）が
  worldSeed×周回で丸ごと回る。セットB は imagelab の img2img 派生（承認 hero の「同じ場所の別の夜」→ chain）
  ＝弧の役割は保ったまま光と密度が別。cycle0 は正典セット固定（HTML 既定 src と一致＝JS 死亡時も同じ見え）・
  `applyArtSet` は src 書き替えのみ＝E29 クロスフェード CSS 非干渉・セットB も sw precache。
  実装中に **seed 混合の2バグ**を検出/修正: worldSeed と同定数 imul の XOR 相殺（周回不変化）と、
  異定数でも imul 対の下位ビット相関で先頭 draw が縞になる問題＝**cycle 項は hashStr で拡散**が正解
  （E36 の並び/文言 salt も同修正）。版 `?v=e37`・全周回で5枚同期/決定論/ロードをブラウザ実測

- **進化 E38（2026-09・変奏の錨）**: E36/E37 のレビュー輪（agent は API 制限で全滅→Fable が数値検証で代行）で確定した
  客観欠陥を是正。**(1) picker の seed が worldSeed の transient 項（rank/maxRank）を含んでいた**＝同じ周回でも
  reborn 経由(rank27)/縁の再降下(rank0)/リロード(rank0)で絵セットが変わり、同一周回内で深く潜った後の再訪で択の並びも
  揺れる→3 picker とも **「周回（×ノード）」だけに錨**（`hashStr("hazama:world") ^ hashStr(tag:cycle)`）。
  (2) zero の retreat 変奏 sub に「戻り道は減らない」の機構情報を復元。(3) smoke に回帰契約（picker は worldSeed()/
  imul(cycle) を使わない・HTML はセットB 資産を一切参照しない）。200 周回実測: セットB≈50%・最長連 7-9・文言一様。
  版 `?v=e38`

- **進化 E39（2026-09・縁の帰還リンク）**: 縁カードの Web Share payload に、対応端末では画像と一緒に
  正規 URL `https://quietbriony.github.io/hazama/` と一行コピーを添える。画像＋URLの組み合わせに非対応なら
  従来の画像共有、Web Share非対応ならPNG保存へ戻る。組み合わせ判定自体が例外になる実装もfiles-onlyへ閉じる。
  自動送信・route・storage・depths schema・音色は不変（`?v=e39`）

- **進化 E40（2026-09・選択確定の一回性）**: 押下後の140msに別の択の出現タイマーが重なると、
  disabled が解除され二重遷移・エコー門の二重採点が起きる競合を是正。全択を `confirmThen` に揃え、
  受理時に既存の描画トークンを進めて古い出現予約を無効化する。遅延確定も画面が同じ時だけ実行。
  `scripts/choice-commit-smoke.mjs` が実際のrendererを時刻制御して連打・画面交代・reduced・Ωロックを検証。
  通常時の一拍とreducedの即時確定を維持（`?v=e40`）。

- **進化 E41（2026-09・初回体験を体験版候補へ）**: 入口で遊びの約束を伝え、初見から使える
  「全文を表示」と現在深度を追加。既定の演出、既読タップ、読んでいる位置、門と選択の一回性を保つ。
  終端は降りた道と帰り方を振り返り、数値を開閉式の記録へ。認識合致で任意浮上した人を「未達」と呼ばない。
  `scripts/reading-control-smoke.mjs`で初見/既読/古い予約/エコー門/reduced/終端３状態を検証。
  所要10〜15分は人間で確かめる目標であり、販売品質・面白さを検証済みという意味ではない（`?v=e41`）。

- **進化 E42（2026-09・読む/聴く設定）**: 表紙とプレイ中からnative dialogで文字サイズ・自動全文表示・
  音のオン/オフ・音量を選べる。Esc/閉じるで元の操作へ戻り、短画面では閉じるボタンを固定。
  設定はページ内だけ。自動全文表示は先頭から読め、門の採点や進行を飛ばさない。
  音量は既存compressor後の最終gainで絞り、従来の100%を超えない。深度変化・再生再開でも指定値を保つ。
  設定UI・音量・全文表示のproduction codeを依存なしsmokeで検証（`?v=e42`）。

- **進化 E43（2026-09・英語の身体ルート試作）**: 原文をキーとする翻訳カタログを追加し、表示だけを切替。
  初回の身体の道（零章/A/身体8点/Z/Ω/再）と二極終端、設定・操作・記録、正答/誤答の全エコー候補を英訳。
  字送りの段落待ちは原文相当を上限とし、英語の改行・小画面の入口を整える。未翻訳は原文と日本語langを保ち案内。
  原文72ノード/進行/保存/seedは変更しない。英語はoptionalな版付き静的JSONでoffline対応・取得失敗でも日本語は継続。
  `reading-locale-smoke`で訳抜け/門の公平性/原文不変/待ち時間/版同期を検証。英語の自然さ・面白さは人の評価待ち（`?v=e43`）。

- **進化 E44（2026-09・記憶を守る確認と読書優先）**: 一回の誤タップで記憶を消さないnative確認画面を追加。
  初期focusは「記憶を残す」。Esc/取り消し/再表示/連打/古い結末の確認をproduction codeで検証。
  「読書優先」は文字を明瞭にし、背景の明滅/揺れを抑えるページ内だけの選択肢。通常の文字送りと音は独立のまま。
  本文のTab移動とキーボードscroll、自動追従の解除を整備。新しい操作も日英対応。
  原文/分岐/数値/保存形式/音エンジンは不変（`?v=e44`）。Steam提出/PC配布の完了や人間の評価とは区別する。

- **進化 E45（2026-09・沈む地の音と世界の応答）**: Aの持続音とDの方向を既存Audioへ統合。
  通常の降下は短い拍動/擦れ、認識の節目と再訪だけに曇る断片を添える。既存filter/合成IR/
  単一compressor/最終音量を共有し、共通masterは従来カーブの0.9倍、応答gainは0.65倍で余裕を残す。
  full/light/staticのtransient上限24/12/8、終了後disconnect、停止/非表示/中断時の予約音取消、
  遅延resume競合/拒否を検証。本編・PWA・英語カタログ参照は`?v=e45`へ同期。
  本文/分岐/保存は不変。ハエ回路は未接続。公開の依頼と耳での最終評価は分けて記録する。

- **進化 E46（2026-09・脚回路の縮約接続と八観の名称整合）**: MaleCNS由来の脚配線を10群へ縮約し、
  内製Audioの音の間合い・擦れる音域・減衰へだけ接続。A由来の持続音、音の数、認識/分岐/保存は維持。
  音量の増幅なし、10Hzの共通timer一つ、ミュート/非表示/一時停止で回路も凍結、見逃した時間は追計算しない。
  「回路による音の気配」のon/offと日英の出典表示を追加。CC BY 4.0の出典と縮約方法を明記。
  原典の異なる八観を混在させていた流れSの2箇所を、入口/生成側の空・円・観察者に整合。
  本編/PWA/locale参照は`?v=e46`。音の良し悪し、宗教的な意味、売れるかは機械検証で合格にしない。

## Status / Rules

このリポジトリは**稼働中の本番作品**（没入版単一ビルド）です。旧「Music スタックの参照用」位置づけは終了。
音は内製 Web Audio（`slice.js` 内）で、外部 Music repo / 別タブに進行を依存しません。

- 音源ファイル / サンプル / 歌詞を追加しない
- 依存・build step・server runtime・GitHub Actions を追加しない（静的 Web のまま保つ）
- PWA cache は `hazama-pwa-` 名前空間だけを触る
- 無人 merge / push / release はしない（ユーザーの明示号令まで）
