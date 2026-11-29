# AGENTS.md — Hazama repo operating contract

この repo を触る agent (Codex / Claude Code / 他) が最初に読む共通ルール。
Hazama を静的 Web first playable として壊さず、計算資源を小さな session 単位で
順番に投入するための契約です。

詳しい共同開発ガイドは [docs/COLLAB-CLAUDE-AND-CODEX.md](docs/COLLAB-CLAUDE-AND-CODEX.md) を参照。

---

## Autonomous Development Engine

Hazama の自走開発は [docs/autonomy/](docs/autonomy/) の薄いエンジンで運用する。
新しい session はまず [docs/autonomy/STACK-INDEX.md](docs/autonomy/STACK-INDEX.md) を読む。

- 作業フロー: [docs/autonomy/AUTONOMOUS-RUN.md](docs/autonomy/AUTONOMOUS-RUN.md)
- 作業待ち行列: [docs/autonomy/BACKLOG.md](docs/autonomy/BACKLOG.md)
- セッション記録: [docs/autonomy/SESSION-LEDGER.md](docs/autonomy/SESSION-LEDGER.md)
- 単一チェック入口: `node scripts/hazama-check.mjs`

`hazama-check` は `autonomy-docs`（docs 接続）と `build-consistency`（単一ビルド実体検証）の
2本を実行する。`0 FAIL` が commit 前提です。
（旧 forward 専用 smoke — balance / first playable / startup / browser — は forward 撤去に伴い退役済み。）

---

## Hard Rules

1. **Hazama は静的 Web アプリのまま保つ。** build step、server runtime、database、
   GitHub Actions は追加しない。
2. **ゲーム進行の public contract を不用意に変えない。**
   public route、storage key（`hazama_spiral_v1`）、`depths-shell.json` schema は
   明示スコープなしに変更しない。
3. **raw のユーザー入力を保存しない。**（現ビルドに自由入力は無い。）
   保存してよいのは集計済みの spiral 層（周回/認識/痕跡）だけ。transient
   （沈下/圧/戻り道/観測者）は保存しない。
4. **音は内製 Web Audio（`slice.js` 内）。** 進行を外部 Music repo / 別タブ / 音声再生に
   依存させない（旧 Music ブリッジは撤去済み）。
5. **音源 / サンプル / 歌詞 / 外部依存を repo に追加しない。**
6. **PWA cache は Hazama 名前空間だけを触る。**
   same-origin の Music 系 cache を消さない。
7. **無人 merge / push / release はしない。**
   ユーザーが明示した時だけ git 操作を進める。

### 音の試聴ページのスマホ公開（ユーザー継続承認・2026-09-15）

- この会話で制作・更新するtools-onlyの音の試作は、検証後に既存Hazama GitHub Pagesへ
  反映し、スマホで聴けるリンクを渡すところまでを基本作業とする。毎回の公開確認は不要。
- これは上記7の公開承認にあたる。必要な対象ファイルだけのcommit/pushと配信確認を含む。
- 本編への音の採用、ゲーム進行・保存・PWA変更、新hostingや公開設定の変更までは含まない。
  本編の品質・実機の聴感に関するhuman gateは引き続き維持する。

## 全体最適化の判断基準（ユーザー方針・2026-10-25）

- 全作業を、Hazamaの「初見で入り込める → 自分で選んだ結果が伝わる → 結末に納得し、
  別の道を知りたくなる」という体験と、安定して届けられる完成品へ結び付ける。
- 着手前に「いま全体を妨げている問題・根拠 → この変更が効く理由 → 確かめ方」を短く示す。
  作りやすさ、技術の新しさ、変更数やテスト数だけで優先順位を決めない。
- 文章・選択・絵・音・操作・配信を一続きの体験で評価する。個別の改善が可読性、選択の理解、
  待ち時間、端末負荷、記憶の保持を損なわないか、変更に関係する範囲で確かめる。
- 調査・試作・整備にも、本編のどの判断や障害解消につながるかを置く。
  比較試作は1つの仮説に絞り、採用・修正・保留・撤回の判断まで戻す。
- 完了時は「実装したこと」と「確認できた効果」を分け、残る不確実性と次の最優先を記録する。
  自動チェックは動作・整合性の証拠であり、面白さ・聴感・販売品質の合格ではない。
- 効果が乏しい変更は維持を前提にせず、縮小・撤回を検討する。不要な手順や文書も増やさない。
  この方針は既存の作業範囲・公開権限・human gateを拡張しない。

---

## Integrity Gate

commit 前、または他 agent へ引き継ぐ前に repo root から実行:

```bash
node scripts/hazama-check.mjs
```

個別に見る場合:

```bash
node scripts/autonomy-docs-smoke.mjs
node scripts/build-consistency-smoke.mjs
```

実ブラウザで確認できる session は、降下ループと mobile width の手動メモを
`docs/autonomy/SESSION-LEDGER.md` に残す。

---

## Version / Cache Discipline

runtime asset を変える時は同期を忘れない（版は次の 8 点。`build-consistency` が 8 点と index/slice の全 `?v=` 参照を検証する）。

- `index.html`: css link の `slice.css?v=...`・inline boot の `SW_URL`（`sw.js?v=...`）と `RUNTIME_URL`（`slice.js?v=...`）・設定の表示中の版 `<output id="build-version">`（大文字表記・例 `E57`）
- `slice.js`: locales fetch（`locales/en.json?v=...`）・depths fetch（`depths-shell.json?v=...`）・SW 登録（`sw.js?v=...`）
- `sw.js` の `VERSION`（`hazama-pwa-...`。precache の `?v=` は `RELEASE` で自動追従）
- README の構成説明を更新する

docs-only / autonomy-only 変更では app version と PWA cache は bump しない。

---

## Branch / PR Convention

| 状況 | 推奨 |
|---|---|
| docs / autonomy 整備 | 小さな直 commit 可 |
| test / smoke / script の追加 | 小 branch か直 commit。必ず `hazama-check` |
| runtime JS / CSS / PWA shell | feature branch + review |
| 手触り/数値変更（認識・resist 等） | manual play note を ledger に残す |
| public contract / storage key / depths schema | 事前にユーザー確認 |

Claude と Codex が同時に動く時は、BACKLOG item を claim してから作業する。
同じファイルを同時に触らない。

---

## Agent Notes

### Codex

- 向いている範囲: 既存 JS の narrow bug fix、smoke 強化、balance model の検証、
  localStorage / browser regression の再現。
- 迷ったら BACKLOG と試遊の根拠から、全体を妨げている問題を特定する。
  docs / smoke の整備も、その問題の解消や判断に必要な最小範囲にする。

### Claude Code

- 向いている範囲: UX 俯瞰、playtest notes の統合、BACKLOG 整理、
  Codex への task 分解、文書化。

### Human

- 実機 PWA install / offline / mobile feel / 音の体感判断を持つ。
  human-gate item は agent が勝手に done にしない。
