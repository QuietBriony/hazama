# Stack Index — Hazama

Hazama を触る agent が最初に読む構造マップ。
作業フローは [AUTONOMOUS-RUN.md](AUTONOMOUS-RUN.md)、待ち行列は
[BACKLOG.md](BACKLOG.md)。

## Repo

ローカル配置: `C:\workspace\hazama`（1リポジトリ=1ビルド・没入版）

| area | role | key files | check |
|---|---|---|---|
| app shell | static entry・inline boot（SW 更新待ち・起動の期限と再試行）/ PWA install / offline wrapper / 紹介 LP | `index.html`, `lp.html`, `manifest.webmanifest`, `sw.js`, `icons/`, `assets/` | `node scripts/build-consistency-smoke.mjs` |
| runtime | reveal 本文・全文表示・全候補表示後の同時解放・沈下/認識/Ωゲート・五幹分岐（A の岐路・minCycle 階段）・二極終端と振り返り・物語の位置の景色（`data-backdrop`）・生成アート（反転ガーデン/曼荼羅/グリッジ）・内製Audio・spiral 記憶・縁カード・忘却の確認・漂着/遺言（Drift・E7/E23）・周回の変奏・読む/聴く設定と版表示・表示専用の英語試作 | `slice.js`, `slice.css`, `locales/en.json` | 同上＋ブラウザ手動メモ |
| story data | 深度グラフ（72ノード・五幹：deep/soma/reso/casc/other が A で分岐し Z で再合流）・detour/variant 素材 | `depths-shell.json` | `node scripts/build-consistency-smoke.mjs`（到達性） |
| docs | playtest plan, balance notes, research, autonomy engine, 原典（`docs/source/`） | `docs/` | `node scripts/autonomy-docs-smoke.mjs` |
| playtest notes | agent/human passes and synthesis | `docs/playtest/` | review |

> 旧 forward 実装（`hazama-main.js` / `hazama-gate-run.js` / Gate Run 資源ゲーム / Music ブリッジ /
> v2.x smoke 群）は逆統合 R9 で撤去済み。履歴は git（沿革は `README.md` 後半）。

## Current Loop（没入版）

E88「星結び」。`DepthWalk` と縁で同じ夜の発見を共有し、零章で選んだ一つだけを次の夜に渡す。`StarKnot.cross` が水門で予告、通過後の最初の場面で返事を一度だけ本文に添える。行き先は確定した幹で判別し、寄り道も含める。星は再読み込みや忘却で消える。鏡の正解、戻り道、認識、周回保存には使わない。[星を連れて戻る試遊](../playtest/gardens-e72.md#星結び)

E87「門の灯」。`paintHollow` の `pedestal` が記憶の位置を描画・判定・門の札で共有する。横持ちでは三音の幅を引いて投影する。通った門の紋章は `DepthWalk` 内の直前の部屋から次の部屋の敷石だけに受け渡す。鏡の問いと次の周回には持ち込まない。`stampLayer` は等倍のときだけ物理画素にそろえて描く。[門と星の試遊](../playtest/gardens-e72.md#門の灯)

E86「月をくぐる」。表紙と庭、地下に月と水面の意匠を通した。`paintGarden` は停止時に遠い側の映り込みを既存の背景に描き、Aidaと舟より手前を動かす。`Passage.crossingKoi` は選んだ鯉だけを水の穴に描く。地図、岸、本文、地下へ移ると描画を止める。横向きの短い画面では本文と選択肢を左右に分ける。[試遊手順](../playtest/gardens-e72.md#水の都)

E85「Aidaの紙舟」。池でAidaに触れたときだけ `state.waiting.lantern` に門・音・一節を預ける。`waitingScene` が次の零章で `state.lantern` に渡し、五つの水門で一度返して消す。保存対象外。`Passage` は地図で明示した庭の音を池と入江の既定音より優先する。`GardenPath.floatBoat` は `Audio.waterOffset(true)` の一拍分だけを参照し、描画と鯉の判定をそろえる。[試遊手順](../playtest/gardens-e72.md#もう一つの岸)

E84.1。起動に必要な6件を保存した後、`sw.js` の `precacheOptional` が背景などを同時に4件まで保存する。一部が抜けたときだけ不足分を一度再取得する。最初のGETでこの処理を継続し、応答は画像の保存完了を待たない。

E84「岸から見える門」。横の足場で `Hollow.camera` が投影を調整し、門の表示とタップ位置をそろえる。`Inlet.koiLine` は最初の一音を拾うまでは石橋の曲、その後の寄り道では `ripples.remaining` から探せる印を選ぶ。持ち帰った印を優先する。`paintGarden` は停止中に限り、移動時の周辺減光用の領域に地形と動くものより奥の木々を保持する。[池から門までの確認手順](../playtest/gardens-e72.md#岸から見える門)

E83「鯉の帰り道」。`Inlet.koiGuide` は選んだ鯉と同じ印の音を探す。地下で拾ったときだけ、その音の写しに `guided` を付ける。池の波紋と鯨がそのまま運ぶ。旋律と保存内容は変えない。本文の `arrivalOpening` が差し替わる場面と `waitingScene` の返事には、歩くときの短い一節を添える。`DepthWalk` は描画済みの `data-landing` を読み、鏡の問いと答えを優先する。[池と物語の確認手順](../playtest/gardens-e72.md#鯉の帰り道)

E82「水鏡の往復」。`DepthWalk.visitPond` で地図と地下の描画を終え、`Passage` に庭を預ける。戻るときは元の部屋と選択肢で歩行を再開する。本文の進行、記憶の判定、戻り道、保存を通らない。三音は最初に拾うまで庭に合わせ、その後は拾ったときの音を保つ。[庭と地下の確認手順](../playtest/gardens-e72.md#水鏡の往復)

[水の返事](../playtest/gardens-e72.md#水の返事) の A/B は `Audio.sampleGaps` で同じ試聴を再現する。選んで地下に入ったとき、または「道案内」で選んだときに限り、最初に拾った印を単独で鳴らすと低い返事が付く。「ゆらぎ」は `Audio.waterOffset` が既存の回路を読み、固定の一拍から前後80ミリ秒以内で返事を動かす。ナギの声、二音目以降、鯨、庭の旋律は元のまま。選択はその旅で終わり、通常の降下では従来どおり。

E81「石橋の一歩目と水の返事」。`Passage` は表紙からすぐ州浜を開き、地下へ入る手前で引き返すと元の池か入江を復元する。`DepthWalk` は本文と同じ `recognitionAfter` で門の変化を予告する。地下の一音、二音は `state.ripples`、三音だけが `state.whale`。いずれもその旅の間だけ。

E80「水の都」では `Hollow.plan` が72室の足場と門、音、記憶の位置を決める。`paintHollow` と `chartHollow` は同じ地形を描き、`DepthWalk` は本文側で解放されたボタンだけを確定する。門の前で止まるまでは進行しない。本文を開いている間は描画を止め、同じ場面なら位置を引き継ぐ。記憶は `ECHO_BANK` のうち触れたものだけ。三音は `Inlet.bridge` と `Inlet.phrase` を使い、地下では1オクターブ下、帰りの池では拾った順で鳴らす。`state.whale` は次の降下までで保存しない。地形と案内は `node scripts/hollow-smoke.mjs`、実画面の往復は [水の都](../playtest/gardens-e72.md#水の都) を参照。

E79「歌う石橋」は `Inlet.bridge` で三つの石と通過順を求め、`Inlet.phrase` を入江の輪唱と共用する。島の灯を並べ替えたときも石、橋の提灯、画面上の印を同じ順にする。`GardenPath.guide` は駅からの帰りに進行方向を保ち、`atPier` が州浜の舟に乗れる向きを判定する。池と桟橋からの直接の往復だけに描画と時計を引き継ぐ。遠景一枚と池の鏡像一枚は同じ領域を使い、視点・寸法・灯が変わると描き直す。

E77「鯉の道しるべ」は `GardenPath.fish` で各鯉の音と行き先を対応させる。池と舟は同じ曲線を描き、触れる位置と絵は同じ座標を使う。`Inlet.leader` が選んだ鯉を案内役にするのは一粒目を植えるまで。種、灯、輪唱の順番はプレイヤーの操作で決まり、鯉の選択は旅の間だけ残る。

E76「灯の輪唱」は `Inlet.land` で初めて灯をともした順を決め、`Inlet.round` がその三拍と一拍遅れの声を作る。音と波紋は同じ譜面を使い、消音時は同時に鳴る音をまとめて一拍ずつ見せる。順番は旅の間だけ保持。森をやり直すときは新しい夜明けにリセットする。

E75「潮待ちの入江」は竹林・水の庭・石橋の池と森を結ぶ。`Inlet` は三粒の順と灯、`sailCove` は水面と舟の描画、`Passage` は森への往復と降下を担当。森の成長と合奏を入江に戻し、灯を石橋と零章に渡す。`state.inlet` は旅の間だけ有効。睡蓮は既存の `state.cycle` から九輪まで描く。保存形式は従来通り。

E74「月の石橋」は竹林と新緑の四景から歩ける。位置と通行範囲は `GardenPath`、透視投影と水鏡は `paintGarden`、案内と手動操作は `stroll528` に分けた。駅・水面・元の景色への復帰は `Passage` が受け持つ。座標や鯉を鳴らした順は記録しない。

E73 では最初の竹林からも駅に寄れる。夜汽車の先の「ひと駅ぶんの森」は `slice.js` の `Forest` で雨と合奏を計算し、`Passage` で進行、`Audio` で発音する。途中で駅に戻るとその試行を破棄。夜明けまで歩くと、水面と今回の帰り道に森の余韻が残る。保存形式は変えない。

「地下を歩く」と「物語を読む」は零章から。「庭から歩く」は528の石橋から。左上の「竹林の物語」から Aida の六景と九庭を経て同じ零章へ行ける。縁から「庭へ帰る」と三通りの景色が開く。新緑の奥岸と並行の帰り道から寄れる「星の停まる駅」は元の景色に戻る。地上の選択は `slice.js` の `Passage` 内と今回の降下だけで使う。[試遊手順](../playtest/gardens-e72.md)

`zero → A で降り方が分岐（構造/身体/流れ/崩壊/並行・周回 cycle で 2→3→4→5 択に開く）→ 各幹 …（構造読みで認識◆が育つ）… → Z 再合流 → Omega → below(∞) / reborn → 縁（二極: 深度Ω 到達 ⇄ 浮上して帰る）→ もう一度沈む（周回+1）/ すべて忘れる`

- A の岐路（`JUNCTIONS`）: 構造=deep / 身体=soma / 流れ=reso（cycle≥1）/ 崩壊=casc（cycle≥2）/ 並行=other（cycle≥3）。周回で `minCycle` 階段が開き 2→3→4→5 択に、構造読みも別の幹を通す
- 認識 attunement ≥ 6（`ATTUNE.omegaThreshold`）で Ω の極へ。未達は浮上の極＝有効な結末。
  E19: Ω は reborn（縁の手前）で賭けて勝ち取る（`requireAttune` の選択肢は認識 <6 では見える鍵でロック・浮上は常時可）
- 認識2.0（E3）: `deep:true` の構造読みのみ +1／表層読み −1（floor 0。A の岐路の表層＝soma 幹入口は中立・E25）／エコー門 Q・Z で
  視た断片の真偽（真+2・偽−1・逸らし0・周回毎一度・worldSeed 決定論）
- spiral 記憶（localStorage `hazama_spiral_v1`）: 周回/認識/痕跡は閉じても残る。
  transient（沈下/圧/戻り道/観測者）は残らない

Hard boundaries:

- static host compatible
- no build step
- no new dependencies
- no audio files（音は `slice.js` 内製 Web Audio）
- no raw player input persistence（保存は集計済み spiral 層のみ）

## Checks

Single entrance:

```bash
node scripts/hazama-check.mjs
```

It aggregates:

- `node scripts/autonomy-docs-smoke.mjs`
- `node scripts/build-consistency-smoke.mjs`

Human-gated PWA install/offline passes use
[pwa-install-offline-checklist.md](pwa-install-offline-checklist.md).
Record the result with [pwa-install-offline-result-template.md](pwa-install-offline-result-template.md).
Human taste passes can use `docs/playtest/human-playtest-template.md`.
Agent return packets and autonomy run reviews can use
[harness-quality-checklist-candidate-001.md](harness-quality-checklist-candidate-001.md)
as a candidate quality gate. It is a handoff aid, not permission to close
human-gated work.
