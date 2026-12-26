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
3. [BACKLOG.md](BACKLOG.md) の先頭
4. `AGENTS.md`

## 2. ベースライン確認

```bash
git status --short --branch
node scripts/hazama-check.mjs
```

`hazama-check` が fail したら、まず原因を切り分ける。
直せない時は `SESSION-LEDGER.md` に blockers として残して止める。

## 3. タスク選択

BACKLOG の先頭にある「いま一番知りたいこと」と根拠を読み、全体の体験・完成を最も妨げている問題から
この session で判定できる変更または検証を1つ選ぶ。着手前に次の3点を短く示す。

1. どこで体験・提供が止まるか。既知の不具合、試遊結果、未検証の仮説を区別する。
2. 何を変えると、なぜ良くなるか。既存の本編の場面・操作・提供経路に結び付ける。
3. 何を見て効果を判断するか。変更前との比較、悪化しては困る点、今回の終了条件を決める。

再現する起動不能・進行不能・記憶破損は先に扱う。それ以外は、影響の大きさ・根拠の確かさ・
検証までの手間で選ぶ。根拠が薄いときは小さな比較から始め、未確認の効果を数値化して順位を飾らない。
文書・試作の件数を進捗にせず、本編への判断が進んだかを確かめる。

- human-gate の項目は agent だけで閉じない。実装、検証準備、メモ作成まで。
- 本編のファイルの変更は小さく。public contract や storage 変更は事前確認。
- 並列時は write scope が完全に分かれる item だけ。
- human gate待ちでも、agentで可能な通し試遊、再現、比較候補の準備は進める。
  人間の評価を代行したことにはせず、追加の根拠なしに試作の横展開を続けない。

## 4. Claim

Claude と Codex が同時に動く場合:

1. BACKLOG の行の末尾に `status: wip — <agent> <date>` を足す。
2. その claim だけを commit できる運用なら commit する。
3. 別 agent は最新状態を確認してから別 item を取る。

単独 session では claim commit は省略してよいが、final で選んだ item を報告する。

## 5. 実行

- docs / autonomy 整備: docs だけを編集し、runtime version は bump しない
- smoke / script: no dependency のまま追加
- runtime UI: `index.html` / `slice.js` / `sw.js` の版 8 点（`AGENTS.md` の Version / Cache Discipline）と、`slice.css` 先頭の `release` の印を揃える。部屋の文（`depths-shell.json`）を直したら `sw.js` の `ROOMS_SIGN` も直す（どれも `build-consistency` が検証し、正しい数を言う）
- 手触り: `slice.js` の ATTUNE / RESIST_STRAIN / DEEP_LOCK 定数は manual play note と一緒に変える

## 6. 検証

```bash
node scripts/hazama-check.mjs
```

変更箇所単体に加えて、その直前から結果が返るまでの流れを見る。
比較は言語・経路・記憶状態・画面条件を揃え、観測結果と解釈を分ける。
確認範囲は変更の影響に合わせ、問題がないのに無関係な検証を繰り返さない。

画面で確かめるときは [browser-smoke-fallback.md](browser-smoke-fallback.md) から、変更に関係する所だけを使う。

## 7. 締め

- 閉じた項目は、行と結果を [archive/backlog-closed.md](archive/backlog-closed.md) へ移す
- 新しく見つけた課題は BACKLOG に1行で追加
- `SESSION-LEDGER.md` に最新エントリを先頭へ追記
- 採用・修正・保留・撤回の判断と、根拠・全体への効果・副作用・未確認事項を短く記録する
- 効果未確認の実装は候補のまま扱い、次の最優先を観測結果に応じて更新する
- final では全体の何が良くなったか、根拠、残件と次の最優先を短く報告

commit や引き継ぎの前は [closeout-checklist.md](closeout-checklist.md) を見る。

## Copy Prompt

新しい Codex / Claude session へ渡す短いプロンプト:

```text
Hazama の自律ランを 1 回回して。起点は C:\workspace\hazama

手順は docs/autonomy/AUTONOMOUS-RUN.md に従う:
1. STACK-INDEX / SESSION-LEDGER 最新 / BACKLOG / AGENTS.md を読む
2. node scripts/hazama-check.mjs で baseline を確認
3. BACKLOG から、全体を妨げる問題・変更仮説・確かめ方を示し、1つに絞る
4. Hazama の hard rules 内で実行する
5. node scripts/hazama-check.mjs を再確認
6. BACKLOG と SESSION-LEDGER に効果の根拠と採否を記録し、次の最優先を報告する

音は内製 Audio。raw input、音源、依存、GitHub Actions は追加しない。
```

ほかの場面の文は [next-agent-prompts.md](next-agent-prompts.md)。
