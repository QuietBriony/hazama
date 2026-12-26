# Hazama Autonomy

Hazama を小さな session 単位で進めるための開発エンジンです。

はじめに読む:

- [STACK-INDEX.md](STACK-INDEX.md) — repo 構造と境界
- [AUTONOMOUS-RUN.md](AUTONOMOUS-RUN.md) — 1 session の手順
- [BACKLOG.md](BACKLOG.md) — 人の確認を待つことと、次にやること
- [SESSION-LEDGER.md](SESSION-LEDGER.md) — 追記専用ログ（E80 から）

使うときだけ開く:

- [browser-smoke-fallback.md](browser-smoke-fallback.md) — 手動ブラウザ確認チェックリスト（自動 browser smoke は無い）
- [pwa-install-offline-checklist.md](pwa-install-offline-checklist.md) — HZ-BL-001 実機確認チェックリスト
- [pwa-install-offline-result-template.md](pwa-install-offline-result-template.md) — HZ-BL-001 実機結果テンプレート
- [closeout-checklist.md](closeout-checklist.md) — agent handoff / commit 前の締めチェック
- [next-agent-prompts.md](next-agent-prompts.md) — 次 agent へ渡すコピペ用プロンプト

[archive/](archive/) は、古い記録、閉じた項目、前の説明、終わった試行の保管。今の手順には使いません。

単一チェック入口:

```bash
node scripts/hazama-check.mjs
```

このエンジンは作業の順番を揃えるためのものです。自動 merge、自動 release、
外部依存の追加はしません。
