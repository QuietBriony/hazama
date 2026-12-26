# 次の agent へ渡す文 — Hazama

ふだんの1回分は [AUTONOMOUS-RUN.md](AUTONOMOUS-RUN.md) の Copy Prompt を使う。ここには人の結果をまとめるときの文だけを置く。

## 実機のインストールとオフラインの結果をまとめる（HZ-BL-001）

```text
C:\workspace\hazama で、HZ-BL-001（ホーム画面への追加・オフライン・更新）の実機確認を手伝って。
ほかの agent の変更が残っているかもしれないので、自分のもの以外は戻さない。

読む: AGENTS.md、docs/autonomy/STACK-INDEX.md、BACKLOG.md、pwa-install-offline-checklist.md
書く: 結果は docs/autonomy/SESSION-LEDGER.md。項目を閉じるのは、私が頼んだときだけ。
本編のファイル、scripts、README、版は変えない。

1. git status --short --branch と node scripts/hazama-check.mjs を確かめる
2. pwa-install-offline-result-template.md の欄に沿って、私に一つずつ聞く
3. 私が答えた結果だけを記録する。答えのない欄は「未確認」のままにする
4. 端末と版ごとの合否、困った所、次にすることを短く報告する
```

## 自分で遊んだメモをまとめる（HZ-BL-002）

```text
C:\workspace\hazama で、私が結末まで遊んだメモ（HZ-BL-002）を整理して。
ほかの agent の変更が残っているかもしれないので、自分のもの以外は戻さない。

読む: AGENTS.md、docs/autonomy/STACK-INDEX.md、BACKLOG.md、docs/playtest/human-playtest-template.md
書く: docs/autonomy/SESSION-LEDGER.md。本編のファイル、数値（ATTUNE / RESIST_STRAIN / DEEP_LOCK）、部屋の文章は変えない。

1. git status --short --branch と node scripts/hazama-check.mjs を確かめる
2. 起きたことと、直し方の案を分けて書く
3. 歩く・読む手ざわり、戻り道と認識の伝わり方、二つの結末の納得、「もう一度、沈む」と「庭へ帰る」、「画像で残す」を見る
4. 次に直す一か所と、その根拠を報告する。人の確認を待つ項目は閉じない
```
