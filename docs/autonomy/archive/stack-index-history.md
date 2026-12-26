# 前の Stack Index と手引きの保管

`docs/autonomy/` の手引きを短くする前（E89、2026-12-25）の全文。書いた時のまま。
リンクは元の場所（`docs/autonomy/`）から見た書き方で、画面のボタンも手順も当時のもの。今の手順には使わない。

---

（ここから、前の `STACK-INDEX.md`）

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

---

（ここから、前の `AUTONOMOUS-RUN.md`）

# Autonomous Run — Hazama Playbook

Hazama を 1 session 進めるための定型手順。
Claude / Codex / 人間の誰が回しても同じ状態から始め、同じ記録で閉じる。

**手動トリガ自律ラン**: スケジュール自動実行はしない。ユーザー、Codex、Claude が
この手順を起動するたびに BACKLOG を 1 段進める。

## 0. 前提

- 作業 root: `C:\workspace\hazama`
- repo 契約: `AGENTS.md`
- 待ち行列: `docs/autonomy/BACKLOG.md`
- 記録: `docs/autonomy/SESSION-LEDGER.md`

## 1. オリエンテーション

1. [STACK-INDEX.md](STACK-INDEX.md)
2. [SESSION-LEDGER.md](SESSION-LEDGER.md) の最新エントリ
3. [BACKLOG.md](BACKLOG.md) の上位 item
4. `AGENTS.md`

## 2. ベースライン確認

```bash
git status --short --branch
node scripts/hazama-check.mjs
```

`hazama-check` が fail したら、まず原因を切り分ける。
直せない時は `SESSION-LEDGER.md` に blockers として残して止める。

## 3. タスク選択

BACKLOG の現在の重点と根拠を読み、全体の体験・完成を最も妨げている問題から
この session で判定できる変更または検証を1つ選ぶ。着手前に次の3点を短く示す。

1. どこで体験・提供が止まるか。既知の不具合、試遊結果、未検証の仮説を区別する。
2. 何を変えると、なぜ良くなるか。既存の本編の場面・操作・提供経路に結び付ける。
3. 何を見て効果を判断するか。変更前との比較、悪化しては困る点、今回の終了条件を決める。

再現する起動不能・進行不能・記憶破損は先に扱う。それ以外は、影響の大きさ・根拠の確かさ・
検証までの手間で選ぶ。根拠が薄いときは小さな比較から始め、未確認の効果を数値化して順位を飾らない。
文書・試作の件数を進捗にせず、本編への判断が進んだかを確かめる。

- `human-gate: yes` は agent だけで done にしない。実装、検証準備、メモ作成まで。
- `scope: runtime` は小さく。public contract や storage 変更は事前確認。
- 並列時は write scope が完全に分かれる item だけ。
- human gate待ちでも、agentで可能な通し試遊、再現、比較候補の準備は進める。
  人間の評価を代行したことにはせず、追加の根拠なしに試作の横展開を続けない。

## 4. Claim

Claude と Codex が同時に動く場合:

1. item に `status: wip — <agent> <date>` を足す。
2. その claim だけを commit できる運用なら commit する。
3. 別 agent は最新状態を確認してから別 item を取る。

単独 session では claim commit は省略してよいが、final で選んだ item を報告する。

## 5. 実行

- docs / autonomy 整備: docs だけを編集し、runtime version は bump しない
- smoke / script: no dependency のまま追加
- runtime UI: `index.html` / `slice.js` / `sw.js` の版 8 点（`AGENTS.md` の Version / Cache Discipline）を揃える（`build-consistency` が検証）
- 手触り: `slice.js` の ATTUNE / RESIST_STRAIN / DEEP_LOCK 定数は manual play note と一緒に変える

## 6. 検証

```bash
node scripts/hazama-check.mjs
```

必要に応じて in-app browser か実機で確認:

変更箇所単体に加えて、その直前から結果が返るまでの流れを見る。
比較は言語・経路・記憶状態・画面条件を揃え、観測結果と解釈を分ける。
確認範囲は変更の影響に合わせ、問題がないのに無関係な検証を繰り返さない。

- fresh start -> 「沈む」 -> 零章
- 構造読みで認識◆が育つ / 表層読みで別の筋へ逸れる
- 縁の二極（深度Ω 到達 ⇄ 浮上）と「もう一度沈む / すべて忘れる」
- リロードで spiral 記憶が復元される（表紙が応え、次の「沈む」で周回が深まる）
- mobile width overflow
- ♪ chip の一時停止/再開が無害
- PWA install / offline reload when human-gated

## 7. 締め

- 完了 item は `BACKLOG.md` の `Done` へ移す
- 新しく見つけた課題は BACKLOG に追加
- `SESSION-LEDGER.md` に最新エントリを先頭へ追記
- 採用・修正・保留・撤回の判断と、根拠・全体への効果・副作用・未確認事項を短く記録する
- 効果未確認の実装は候補のまま扱い、次の最優先を観測結果に応じて更新する
- final では全体の何が良くなったか、根拠、残件と次の最優先を短く報告

## Copy Prompt

新しい Codex / Claude session へ渡す短いプロンプト:

```text
Hazama の自律ランを 1 回回して。起点は C:\workspace\hazama

手順は docs/autonomy/AUTONOMOUS-RUN.md に従う:
1. STACK-INDEX / SESSION-LEDGER 最新 / BACKLOG / AGENTS.md を読む
2. node scripts/hazama-check.mjs で baseline を確認
3. BACKLOG の現在の重点から、全体を妨げる問題・変更仮説・確かめ方を示し、1つに絞る
4. Hazama の hard rules 内で実行する
5. node scripts/hazama-check.mjs を再確認
6. BACKLOG と SESSION-LEDGER に効果の根拠と採否を記録し、次の最優先を報告する

音は内製 Audio。raw input、音源、依存、GitHub Actions は追加しない。
```

---

（ここから、前の `README.md`）

# Hazama Autonomy

Hazama を小さな session 単位で進めるための開発エンジンです。

- [STACK-INDEX.md](STACK-INDEX.md) — repo 構造と境界
- [AUTONOMOUS-RUN.md](AUTONOMOUS-RUN.md) — 1 session の手順
- [BACKLOG.md](BACKLOG.md) — 次にやること
- [SESSION-LEDGER.md](SESSION-LEDGER.md) — 追記専用ログ
- [pwa-install-offline-checklist.md](pwa-install-offline-checklist.md) — HZ-BL-001 実機確認チェックリスト
- [pwa-install-offline-result-template.md](pwa-install-offline-result-template.md) — HZ-BL-001 実機結果テンプレート
- [browser-smoke-fallback.md](browser-smoke-fallback.md) — 手動ブラウザ確認チェックリスト（自動 browser smoke は無い）
- [closeout-checklist.md](closeout-checklist.md) — agent handoff / commit 前の締めチェック
- [harness-quality-checklist-candidate-001.md](harness-quality-checklist-candidate-001.md) — autonomy run / return packet の品質チェック候補
- [next-agent-prompts.md](next-agent-prompts.md) — 次 agent へ渡すコピペ用プロンプト

単一チェック入口:

```bash
node scripts/hazama-check.mjs
```

このエンジンは作業の順番を揃えるためのものです。自動 merge、自動 release、
外部依存の追加はしません。

自律開発 docs 自体の接続は `node scripts/autonomy-docs-smoke.mjs`、
ビルドの実体（version 同期・spiral 契約・docs 参照整合を含む）は
`node scripts/build-consistency-smoke.mjs` で確認できます。

ブラウザでの手動確認の観点は [browser-smoke-fallback.md](browser-smoke-fallback.md) を使います。

---

（ここから、前の `closeout-checklist.md`）

# Closeout Checklist — Hazama Agents

Use this before commit, PR, or handoff. Keep the session small and leave the repo easier for the next agent to trust.

## 1. Reconfirm the Contract

- Read `AGENTS.md` and the autonomy entry docs you used: `STACK-INDEX.md`, `AUTONOMOUS-RUN.md`, plus the relevant `BACKLOG.md` / `SESSION-LEDGER.md` entries.
- Stay inside the claimed write scope. Do not edit runtime, scripts, README, backlog, or ledger unless the task explicitly allowed it.
- Run `git status --short --branch` and identify which changes are yours.
- Do not revert, overwrite, reformat, or "clean up" changes made by humans or other agents.

## 2. Check Hazama Integrity

- Run from repo root before commit/PR/handoff when code, tests, smoke scripts, story data, runtime assets, cache/version files, or public behavior changed:

```bash
node scripts/hazama-check.mjs
```

- `0 FAIL` is the commit baseline. If it fails, report the failing check, likely cause, and whether you fixed it.
- Browser confidence comes from a manual or in-app browser pass; add a note to the ledger when the task needed UI confidence.
- Docs-only / autonomy-only edits usually do not require version or PWA cache bumps. Still run `hazama-check` if the handoff expects a verified repo state.

## 3. Guard the Hard Rules

- Keep Hazama static Web first: no build step, server runtime, database, or GitHub Actions.
- Do not change public routes, the storage key (`hazama_spiral_v1`), or the `depths-shell.json` schema without explicit scope.
- Never persist raw player input. Only the aggregated spiral layer (cycle / attunement / traces) may be saved; transients (sink / dread / return paths / observer) stay unsaved.
- Keep audio self-contained (`slice.js` built-in Web Audio): game progress must not depend on audio playback or any external tab/repo.
- Do not add audio files, samples, lyrics, or external dependencies.
- Touch only the `hazama-pwa-` cache namespace.

## 4. Handle Human Gates

- Do not mark `human-gate: yes` work as done by agent verification alone.
- Agent closeout may include implementation, prepared checklist, smoke results, and notes for the human pass.
- Leave PWA install, offline feel, mobile feel, sound feel, and taste calls for a human result unless the user explicitly supplies that result.

## 5. Final Handoff

Include only the useful closeout facts:

- Changed files you touched.
- What changed and why, in one or two sentences.
- Verification run, including exact command and result, or why it was not run.
- Any optional `SKIP` results and the fallback/manual note if relevant.
- Remaining blockers, human-gate items, or follow-up risks.
- No unattended merge, push, release, or PR action unless the user explicitly asked for it.

For autonomy or first-playable handoffs, also review
[harness-quality-checklist-candidate-001.md](harness-quality-checklist-candidate-001.md)
while it remains candidate status. It helps shape the return packet, but it does
not replace human evidence for `HZ-BL-001` or `HZ-BL-002`.

---

（ここから、前の `next-agent-prompts.md`）

# Next Agent Prompts — Hazama

Ready-to-paste prompts for the next session. Each prompt assumes the agent starts
in `C:\workspace\hazama` and must obey `AGENTS.md`.
（旧 forward 用プロンプト — Gate Run tuning / Playwright enablement — は対象撤去に伴い退役。）

## PWA Human-Gate Follow-Up（没入版）

```text
You are working in C:\workspace\hazama. The worktree may be
dirty from other agents; do not revert or overwrite changes you did not make.

Task: prepare and record the HZ-BL-001 PWA install / offline human pass (immersive build).

Scope boundaries:
- Read: AGENTS.md, docs/autonomy/STACK-INDEX.md, docs/autonomy/AUTONOMOUS-RUN.md,
  docs/autonomy/BACKLOG.md, docs/autonomy/SESSION-LEDGER.md.
- Write only docs needed for the human-gate result, normally docs/autonomy/SESSION-LEDGER.md
  and, if the user explicitly asks to close/update it, docs/autonomy/BACKLOG.md.
- Do not edit runtime, scripts, README, or PWA cache/version files.
- Do not mark the item done unless the human reports actual device/browser results.

Required checks:
- Run git status --short --branch before editing.
- Run node scripts/hazama-check.mjs before handoff; note PASS/FAIL.
- Human verification should cover: install prompt, standalone launch, first visit then
  offline reload, 「沈む」→ 零章 → a few descend choices, reload-restore of the
  spiral memory (gate greets the returning observer and the next 沈む deepens the cycle),
  and the update path in pwa-install-offline-checklist.md（更新途中の Offline 再起動確認（E56））.
- Final response must summarize human result, changed files, check output, and blockers.
```

## E23 Testament Independent Verification (for Codex/Hermes — read-only on runtime)

> 完了済み（2026-07-10・本番 `?v=e23` で matrix 7/7 PASS・SESSION-LEDGER「E23 生成 testament 独立検証」）。再検証に使う時は対象の版を現行本番へ読み替える。

```text
You are working in C:\workspace\hazama. The worktree may be dirty from other agents;
do not revert or overwrite changes you did not make.

Task: independently verify E23 生成 testament（去った声の遺言）— production build ?v=e23
(master 0c31ecd). Same pattern as the HZ-BL-011 independent pass: verify, do not modify.

Scope boundaries:
- Read: AGENTS.md, docs/evolution/E23-SPEC.md, docs/research/testament-seed-bank-form2-v0.md,
  slice.js (Drift module + genBelowNode), scripts/build-consistency-smoke.mjs (E23 block).
- Write only docs/autonomy/SESSION-LEDGER.md (your verification entry). Do NOT edit runtime,
  scripts, README, or version files. Do not tune the frequency (human-gate).

Cases to verify (local browser via window.__hz, flatten setTimeout to defeat background-tab
throttling if headless):
- Attuned (state.attunement=6): repeated go("below") eventually yields a .hz-line.scrawl.foreign
  whose data-mark contains 「遺言」; ::after reads ― 別の観測の痕跡 ・遺言／深度N ―.
- Un-attuned (attunement=0): 遺言 never appears over the same loops; the same loop index that
  produced 遺言 when attuned yields a normal mark (・深度N／浮上|Ω 到達) — proves the single
  gate is isAttuned() and the un-attuned path is byte-identical to pre-E23.
- Single seat: deep non-below descent (rank>=9) and the returning-title gate drift never show 遺言
  (maybeForeignDrift and the title gate call Drift.pick only).
- Determinism: same belowLoop + state → identical line; no Math.random in the content path.
- Persistence: 遺言/testament never enters hazama_spiral_v1 (inspect save payload).
- Console errors: 0.

Required checks:
- Run git status --short --branch before starting.
- node --check slice.js; node scripts/hazama-check.mjs (must be 2 PASS / 0 FAIL).
- Final response: verified cases matrix (PASS/FAIL each), any new defects, SESSION-LEDGER entry,
  and explicitly leave 頻度/レジスタ/t17 adoption to the human (do not mark human-gate done).
```

## Spiral Hardening (HZ-BL-011, for Codex — start AFTER E3 lands)

> 完了済み（HZ-BL-011 ✅ 2026-07-07・BACKLOG Done 参照）。再利用する時も E3 待ちの前提は不要。

```text
You are working in C:\workspace\hazama. The worktree may be dirty from other agents;
do not revert or overwrite changes you did not make. Confirm in
docs/autonomy/BACKLOG.md that HZ-BL-010 (E3) is done before touching slice.js.

Task: HZ-BL-011 — harden the spiral persistence (localStorage key hazama_spiral_v1)
against corrupt/legacy data, and encode the contract in smoke.

Scope boundaries:
- Read: AGENTS.md, docs/autonomy/STACK-INDEX.md, slice.js (Spiral module),
  scripts/build-consistency-smoke.mjs.
- Write scope: slice.js (Spiral load/save guards only), scripts/build-consistency-smoke.mjs.
- Cases to verify (manual browser + code reading): corrupt JSON string; wrong types
  (visits as array, legacy as string); leftover forward keys hazama_state_v2 / hazama_run_v1
  (must be ignored, NOT deleted); localStorage quota / SecurityError on save (must no-op).
- Behavior on any bad data: fall back to a fresh state, never throw, never block boot.
- Do not change the saved schema, the storage key, or what is persisted
  (no transients: sink/dread/returnPaths/observer stay unsaved).

Required checks:
- Run git status --short --branch before editing.
- node --check slice.js, then node scripts/hazama-check.mjs (2 PASS / 0 FAIL).
- If slice.js changed, bump all 8 version points together per AGENTS.md Version / Cache Discipline
  (index.html css link / SW_URL / RUNTIME_URL / build-version, slice.js locales fetch / depths fetch /
  SW register, sw.js VERSION); build-consistency enforces sync.
- Final response: changed files, guards added, check output, and a SESSION-LEDGER entry draft.
```

## Immersive Taste-Pass Synthesis

```text
You are working in C:\workspace\hazama. The worktree may be
dirty from other agents; do not revert or overwrite changes you did not make.

Task: synthesize HZ-BL-002 manual play notes (immersive build) into a compact,
actionable handoff.

Scope boundaries:
- Read: AGENTS.md, docs/autonomy/STACK-INDEX.md, docs/autonomy/BACKLOG.md,
  docs/autonomy/SESSION-LEDGER.md, docs/hazama-playtest-slices-v0.md if present.
- Write only playtest synthesis/docs that the user authorizes, normally
  docs/autonomy/SESSION-LEDGER.md and optionally a docs/playtest note.
- Do not tune constants (ATTUNE / RESIST_STRAIN / DEEP_LOCK), change route content,
  edit runtime, add dependencies, or close human-gate items without explicit human
  playtest notes.

Required checks:
- Run git status --short --branch before editing.
- Run node scripts/hazama-check.mjs before final handoff.
- Synthesis must separate observed friction from proposed fixes.
- Cover: 没入読書の手触り / 認識◆の伝わり方 / 二極終端（Ω到達⇄浮上）の納得感 /
  縁の二択（もう一度沈む・すべて忘れる）/ 縁カードの体感.
- Final response must list changed files, checks, and the next recommended item.
```

---

（ここから、前の `browser-smoke-fallback.md`）

# 手動ブラウザ確認チェックリスト — Hazama

Hazama のブラウザ検証は依存なしの静的チェック（`scripts/hazama-check.mjs`）が主軸です。
Playwright は本リポジトリの必須依存ではなく、このファイルはその代わりに
**手動ブラウザで行う動作確認**の手順を定義します。

## 前提

- 静的サーバを起動して `http://localhost:8765/`（または任意のポート）を開く。
- `node scripts/hazama-check.mjs` が 2 PASS / 0 FAIL であることを確認してから実施する。
- プライベートウィンドウ、または Hazama のサイトデータをクリアした状態（fresh start）で始める。

## 手動確認ステップ

### 1. Fresh Start → 沈む → 零章

- [ ] 表紙が表示され、「沈む」ボタンが押せる。
- [ ] 「沈む」タップで内製 Web Audio が解禁され、零章へ降下する。
- [ ] コンソールにエラーが出ない。

### 2. 構造読みと認識 ◆ の育ち

- [ ] 深い構造読み（deep な descend）とエコー門の正答で認識 ◆ が育つ。表層読みでは剥がれる。
- [ ] 「表層で読む（surface）」を選ぶと別の筋へ逸れて前進する。
- [ ] 「戻ろうとする（retreat）」が浅い深度では機能し、深い深度（観測者 9〜）では引き込まれる。
- [ ] 選択肢のたびに音色アクセントが鳴り、ハングや無音ループがない。

### 3. 縁の二極と二択

- [ ] 認識 ≥ 6 のとき reborn の「核の外周を貫いて、観測をやめる」（賭け）が押せ、選ぶと深度 Ω 到達の結末（縁）へ進む。認識 <6 では同じ択が鍵付きで押せない。
- [ ] 認識未達、または「ここで、静かに浮上する」を選んだ場合は浮上の結末（縁）へ進む。いずれも有効な終端として機能する。
- [ ] 縁で「縁から、もう一度沈む」と「すべて忘れる」の二択が表示される。
- [ ] 「もう一度沈む」で spiral 層を保持したまま零章へ戻る（周回が深まる）。
- [ ] 「すべて忘れる」で確認 dialog が開き、初期 focus は「記憶を残す」。取り消し/Esc では記憶が変わらない。「すべて忘れて始める」で spiral 層が消去され、表紙を経ずに零章から初回（周回 0）として始まる。
- [ ] 「縁を画像で残す」chip で結末カード PNG が出力される。

### 4. リロードによる spiral 記憶復元

- [ ] 途中でブラウザを閉じ、再度開いたとき表紙の言葉が変化している（「また、来た。」等）。
- [ ] `localStorage` key `hazama_spiral_v1` に周回・認識・痕跡が残っている。
- [ ] transient（沈下 / 戻り道 / 観測者）は `hazama_spiral_v1` に保存されていない。

### 5. Mobile width

- [ ] 320〜390 px 幅で横方向 overflow がない。
- [ ] 日本語と English (trial) の各初回で「身体の道」から深度Zへ進む。320px 幅で現在地の末尾（「外殻最終」／“The shell's edge”）と「全文を表示」／“Reveal all text” が同時に読め、ボタンを押すと深度Zのまま全文と門の選択肢が出る。1280px 幅では見出しが1行に収まる。
- [ ] 「沈む」・各選択肢・計器が欠けずに表示され押せる。
- [ ] 縦方向スクロールで本文が読める。

### 6. ♪ chip の一時停止・再開

- [ ] `♪` chip で内製 BGM が一時停止する。
- [ ] 再度タップで再開する。
- [ ] 一時停止・再開後もゲームの進行に支障がない（無害）。

### 7. PWA 更新・offline

- [ ] 旧版の Service Worker / cache を残した同一 origin へ新版を配信し、サイトデータを消さず1回だけ再読み込みする。
- [ ] 表紙が「更新を確認中…」からreadyへ戻り、追加reloadなしで新版runtimeの「沈む」が機能する。
- [ ] 更新中に新SWへ10秒で切り替わらない場合、新版のcss/jsが既にcacheにあればそのまま起動し、無ければ入口に「更新を適用できません。通信を確認して再試行してください。」と押せる「再試行」を出す。旧Hazama cacheは削除しない。遅れて新SWがactivateすれば自動reload、または配信復旧後の「再試行」で新版へ移行する。
- [ ] そのまま再訪してruntimeが二重起動せず、更新loopも起きない。
- [ ] 一度onlineで開いた後に静的サーバを止め、offline reloadから「沈む」→最初の択まで進める。
- [ ] Hazama以外の同一origin cacheを削除していない。

## 記録

手動確認の結果は session 内で `docs/autonomy/SESSION-LEDGER.md` への書き込みが
スコープに入っている場合のみ追記する（agent が自動記録しない）。

記録すべき内容:

- date / tester / browser / device
- 各ステップの Pass / Fail と具体的な挙動メモ
- mobile overflow の有無（viewport とデバイス名）
- コンソールエラーがあった場合はメッセージと発生箇所

## 退役済みスクリプト

旧 forward 実装時代の browser smoke スクリプトは逆統合 R9 で撤去済みです（自動 browser smoke は無い）。
このリポジトリの script は以下です:

- `scripts/hazama-check.mjs`（単一入口）
- `scripts/autonomy-docs-smoke.mjs`
- `scripts/build-consistency-smoke.mjs`
- `build-consistency` から自動実行（13本）: `scripts/audio-governor-smoke.mjs` / `scripts/world-response-smoke.mjs` / `scripts/fly-circuit-smoke.mjs` / `scripts/sensory-frame-smoke.mjs` / `scripts/scene-response-smoke.mjs` / `scripts/neural-modulator-smoke.mjs` / `scripts/choice-commit-smoke.mjs` / `scripts/reading-control-smoke.mjs` / `scripts/reading-settings-smoke.mjs` / `scripts/reading-locale-smoke.mjs` / `scripts/entry-visual-smoke.mjs` / `scripts/immersion-copy-smoke.mjs` / `scripts/depth-loading-smoke.mjs`
- `scripts/project-fly-circuit.mjs`（E46 の一度きりの制作用ユーティリティ・check 対象外）

---

（ここから、前の `pwa-install-offline-checklist.md`）

# PWA Install / Offline Human Checklist — Hazama

この checklist は human-gated です。自動 smoke の通過だけではクローズできません。
実機を持つ人間が通した結果を `docs/autonomy/SESSION-LEDGER.md` に記録することが条件です。

## 前提

- 実機デスクトップブラウザ＋実機モバイル端末（または PWA install 可能な環境）を用意する。
- repo root で静的サーバを起動してから開く:

```bash
python -m http.server 8765
```

- `http://localhost:8765/` をブラウザで開く（エントリポイントは `index.html`）。
- `node scripts/hazama-check.mjs` が 2 PASS / 0 FAIL であることを確認する。
- 新しいプロファイル・プライベートウィンドウ、またはサイトデータをクリアして開始する。

## Desktop — Install 手順

1. オンラインで Hazama を開く。
2. エラーなく表紙（「沈む」ボタン）が表示されることを確認する。
3. アドレスバーまたはブラウザメニューから install（アプリをインストール）フローを起動する。
4. standalone / app-window モードでインストール済みアプリを起動する。
5. 空白ページやディレクトリリストでなく Hazama 表紙が開くことを確認する。

## Desktop — 初回プレイ動線確認

1. 表紙で「沈む」をタップし（内製 Web Audio が解禁される）、零章へ降下する。
2. 最初の選択肢（構造で読む / 表層で読む / 戻ろうとする）を 2〜3 手進める。
3. 右端計器（認識 ◆ インジケータ）が「構造で読む」で育つことを目視確認する。
4. エラーや UI 崩れがないことを確認する。

## Mobile — Install 手順

1. 同じ静的 URL をモバイルブラウザで開く。
2. プラットフォームのブラウザフロー（「ホーム画面に追加」等）でインストールする。
3. ホーム画面アイコンから起動する。
4. standalone 表示（ブラウザ UI が消える）を確認する（プラットフォームが対応している場合）。
5. 「沈む」→ 零章 → 数手の選択 を mobile width で実施する。
6. ボタン・選択肢が横方向に溢れず、正しく押せることを確認する。

## Offline リロード確認

オンライン初回 visit が完了し、service worker がキャッシュした後に実施する。

1. Hazama のタブ／アプリウィンドウをすべて閉じる。
2. ブラウザ／端末のネットワークを無効にする。
3. インストール済みアプリを再起動、またはブラウザで Hazama URL をリロードする。
4. アプリシェルがオフラインでも表示されることを確認する（ブラウザのネットワークエラー画面でないこと）。
5. 「沈む」→ 零章 の降下がオフラインで動作することを確認する。
   （E57）同じオフライン状態で `lp.html` も再表示されることを確認する（optional precache 済みの場合。入口以外の HTML は precache に無ければ network error）。
6. ネットワークを再有効化し、もう一度リロードして正常に起動することを確認する。

## 更新途中の Offline 再起動確認（E56）

旧版の SW が制御している端末で新版をデプロイした直後の経路。E56 以前は旧 SW が新版 HTML を旧 cache に書き、
更新が途中で止まると offline で「新 HTML＋旧 css/js」になって起動できなかった（E56 の SW から先は起きない）。

1. 旧版を install 済みの端末でオンラインのまま Hazama を開き、入口に「更新を確認中…」が出たらすぐ閉じる（新 SW の activate を待たない）。
2. ネットワークを無効にして再起動する。
3. 旧版の表紙が表示され「沈む」→ 零章が動くこと（またはネットワーク復帰後に新版へ更新されること）を確認する。
4. ネットワークを再有効化して開き直し、入口で一度だけ自動 reload が入って新版（設定の「表示中の版」）になることを確認する。
5. 遅い回線（速度制限）で手順 4 を行い、10 秒を超えて「更新を適用できません…」が出ても、そのまま待つと自動で新版へ切り替わる（または「再試行」で起動する）ことを確認する。

## spiral 記憶の復元確認

1. 零章から数手進んだ後にブラウザを閉じる。
2. 再度 Hazama を開く。
3. 表紙の言葉が「また、来た。」等、戻ってきた応答に変わっていることを確認する。
4. 次の「沈む」で周回が一つ深まることを確認する。
5. `localStorage` key `hazama_spiral_v1` に周回・認識・痕跡が残り、transient（沈下/戻り道等）は残らないことを確認する。

## 縁（結末）動線確認

十分に降下した後、縁へ到達した場合:

1. 「縁から、もう一度沈む」または「すべて忘れる」の二択が表示されることを確認する。
2. 「もう一度沈む」で spiral 層を保持したまま零章へ戻ることを確認する。
3. 「すべて忘れる」で確認 dialog が開き、「すべて忘れて始める」で spiral 層が消去されて零章から初回（周回 0）として始まることを確認する（取り消し/Esc では記憶は変わらない）。
4. 「縁を画像で残す」chip が結末カードを PNG 出力することを確認する。

## Pass 条件（期待する結果）

- install prompt またはホーム画面追加フローが少なくとも 1 プラットフォームで使用できる。
- インストール済みアプリ起動時に Hazama 表紙が表示される。
- オフラインリロード後もアプリシェルが表示される（ネットワークエラーにならない）。
- 「沈む」→ 零章 → 選択数手 がオンライン・オフライン両方で動作する。
- spiral 記憶が閉じて戻っても保持される（表紙の応答が変わる）。
- 縁の二択（もう一度沈む / すべて忘れる）が機能する。
- mobile width でボタン・選択肢が欠けず押せる。

## 記録すべき事項

- date / tester / device / OS / browser
- 使用した served URL
- install フローの方法（prompt / メニュー / 不可）
- standalone 起動の結果
- オフラインリロードの結果
- spiral 記憶復元の結果（表紙の応答変化）
- 縁の二択動作確認結果
- mobile レイアウトメモ（overflow / ボタン欠け等）

## Failure Triage

- install 不可: ブラウザ・プラットフォーム・manifest の可視性・origin を記録する。
- オフラインリロード失敗: service worker 登録・cache version・初回 visit の完了有無を確認する。
- アプリシェル空白: 版の 8 点同期（`AGENTS.md` の Version / Cache Discipline）を `node scripts/build-consistency-smoke.mjs` で確認する。
- spiral 記憶が保持されない: `localStorage` key `hazama_spiral_v1` の内容をコンソールで確認する。
- mobile 操作不可: viewport・端末・ブロックされた操作を記録する。
- 入口に「起動データを読み込めません」（runtime が 20 秒で届かない）・「深度データを読み込めません」（深度が 10 秒で届かない）・「更新を適用できません」（新 SW へ 10 秒で切り替わらない）が出た: 通信状態と served URL を記録し、「再試行」で起動できるか確認する。

## Closeout Rule

実機で通した人間が結果を記録して初めて human-gate をクローズできます。
自動 smoke 通過・このチェックリストの記入だけではクローズしないでください。

---

（ここから、前の `pwa-install-offline-result-template.md`）

# PWA Install / Offline Human Result Template — Hazama

`docs/autonomy/pwa-install-offline-checklist.md` を実施した後にこのテンプレートを記入する。
human-gated: 自動 smoke 通過またはテンプレート記入のみでは item をクローズしない。

## テスト概要

- Date:
- Tester:
- Served URL:
- Entry file（`/` または `index.html`）:
- Commit / branch:
- `node scripts/hazama-check.mjs` ステータス（pass 前）:

## 環境

- Desktop デバイス / OS:
- Desktop ブラウザ / バージョン:
- Mobile デバイス / OS:
- Mobile ブラウザ / バージョン:
- ネットワーク無効化の方法:
- 新規プロファイル or サイトデータクリア済み?:

## 結果

### Install

- Desktop install prompt / メニュー結果:
- Mobile ホーム画面追加 / install 結果:
- Pass / Fail:
- メモ:

### Standalone 起動

- インストール済みアプリが Hazama 表紙を開いたか:
- standalone / app-window 表示を確認したか:
- Pass / Fail:
- メモ:

### 初回プレイ動線（「沈む」→ 零章 → 選択数手）

- オンラインで「沈む」→ 零章降下を確認したか:
- 構造で読む / 表層で読む / 戻ろうとする の選択が 2〜3 手動作したか:
- 認識 ◆ インジケータが育つことを確認したか:
- Pass / Fail:
- メモ:

### Offline リロード

- 初回 online visit を完了した後にオフラインへ移行したか:
- オフラインリロード / インストール済みアプリ起動結果:
- アプリシェルがネットワークエラーでなく表示されたか:
- オフラインで「沈む」→ 零章 が動作したか:
- Pass / Fail:
- メモ:

### spiral 記憶の復元

- 零章から数手進んでブラウザを閉じ、再度開いたか:
- 表紙の言葉が戻ってきた応答（「また、来た。」等）に変わったか:
- 次の「沈む」で周回が深まることを確認したか:
- Pass / Fail:
- メモ:

### 縁の二択

- 縁（結末）まで到達できたか（到達できなかった場合は N/A）:
- 「縁から、もう一度沈む」が spiral 層を保持したまま零章へ戻ったか:
- 「すべて忘れる」で spiral 層が消去され表紙が初期化されたか:
- 「縁を画像で残す」chip で PNG カードが出力されたか:
- Pass / Fail / N/A:
- メモ:

### Mobile レイアウト

- チェックした viewport / orientation:
- ボタン・選択肢が横溢れなく表示されたか:
- 「沈む」・各選択肢が押せたか:
- Pass / Fail:
- メモ:

## Failures

- 失敗の概要:
- 再現手順:
- 期待動作:
- 実際の動作:

## Screenshots

- スクリーンショットのパス / リンク:
- 撮影理由:

## Closeout

- 推奨ステータス: open のまま / review ready / done
- human-gate の根拠:
- フォローアップタスク:
