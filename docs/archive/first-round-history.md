旧実装の記録。現行の説明ではない。
短くする前（E89、2026-12-25 まで）の試遊の手引き4つの全文。書いた時のまま。
順に `first-round.md`、`human-playtest-template.md`、`invite-ja.md`、`invite-en.md`。リンクは元の場所（`docs/playtest/`）から見た書き方で、画面のボタンも当時のもの。

---

# 最初の試遊ラウンド — 実施側の手順

2026-09-26更新。案内は準備済み。募集・送信・人間の試遊・回答回収はまだ実施していない。
公開ページは[E53](https://quietbriony.github.io/hazama/?v=e53)（2026-09-27に選択の公平性と身体ルートの文を整えた）。
冒頭本文はE49の[候補と公開確認](opening-hook-e49.md)を引き継ぐ。参加者用案内は共通とし、依頼時に実際の試遊版を添える。
公開URLは更新されるので、送信前に対象版を確認する。過去の版を固定して配信するリンクではない。
E52の選択公平性とE53の身体ルート改稿は公開E53へ統合した。人間の初見評価は未実施。
E54の構造ルート冒頭改稿も公開済み。参加者へ渡す際は現行の配信版を確認し、E54以降と記録する。

## 1. まず一人に渡す

- 日本語の初見の人には[日本語の参加者用案内](invite-ja.md)だけを渡す。
  本書・README・E41の実施手順には仕組みや結末の説明があるため、プレイ前には渡さない。
- 英語を普段読む人には[英語の参加者用案内](invite-en.md)を渡す。
  身体の道に誘導する翻訳テストなので、日本語版の自由な経路選択の結果とは混ぜない。
- 最初の一人は案内と返答方法に困らないかも確かめる。問題がなければ、
  [E41の初見5〜10人](steam-demo-candidate-e41.md)を目安に次の人へ進む。これは販売需要を推定する標本ではない。
- 相手の了承を得てから依頼する。連絡先を推測して送らず、募集・DM・録画・有料募集は自動実行しない。

依頼時に添える版と、実際に配信している版を合わせる。ゲームの`slice.js?v=...`、
英語では`locales/en.json?v=...`も確認する。実施中に版が変われば、結果を版ごとに分ける。
初見と再訪も分ける。新規プロフィール等を使う場合も、既存の記憶を消して準備しない。
URL末尾の`?v=e49`だけでは版を固定できない。今後更新されたときも、実際に配信・実行された版で結果を記録する。

## 2. 見守り、終えてから聞く

道や「正解」は教えない。止めたい人を結末まで誘導しない。操作説明を求められた場合は助けてよいが、
何を補助したかを結果に添える。約15分は試遊の区切りで、クリア時間の約束ではない。

まず参加者用案内の3問だけを聞く。必要な場合だけ、次を追加する。

- 読みにくさ・待ち：全文表示や拡大を使った場所、その前後でどう変わったか。
- E49の冒頭：最初の数分で何が起きたと思ったか、選んだ結果が分かったか。
  再訪した人には、同じ入口がどう違って感じられたかを聞く。設定や八観の名前を先に教えない。
- 結末：どのような終わり方だと受け取ったか。実施者が「成功／失敗」を先に名付けない。
- 英語：問題になった原文の一文と受け取った意味、声の違い、記憶の問いに納得できたか。
  詳細は[英語試作の確認項目](english-trial-e43.md)へ。
- 音や端末：本人が困った場合だけ、[実機/PWA手順](../autonomy/pwa-install-offline-checklist.md)や
  [taste pass](human-playtest-template.md)で再確認する。初見試遊と端末の再現テストを分ける。

## 3. 返答を修正につなぐ

返答は、本人が共有を了承した範囲でこの会話へ渡す。氏名・連絡先・生の録画・保存データは不要。
公開repoやSESSION-LEDGERには生の回答を貼らず、公開してよいと確認できた匿名要約だけを残す。
回答がない項目を「問題なし」で埋めず、未回答／未観察／未実施とする。

```text
種別：日本語自由試遊 / 英語身体ルート翻訳 / 端末再確認
匿名ID・日付・試したbuild：
初見 / 再訪、端末・ブラウザ、時間、読み方・音の設定：
本人の説明（了承範囲の要約）：
実際に観察できた行動（見ていなければ未観察）：
最後に止めた場所・理由：
説明を補った箇所：
再プレイ：実際に始めた / したいという回答 / したくないという回答 / 未確認
再現できる不具合と、好み・解釈を分けたメモ：
次に確認すること / 公開要約への了承：
```

受け取ったら、次の順に扱う。

1. 起動不能・押せない・読めない・記憶の消失などは、再現して優先修正する。感想とは別に追跡する。
2. 選択の意味・終わり・英語表現の混乱は該当箇所に戻り、説明を増やす前に何が伝わらなかったか確かめる。
3. 続ける理由が弱い場合は、場面と理由を見て次の小さな仮説を作る。一人の意見だけで全面改稿しない。
4. 好反応でも「販売品質」「売上見込み」「人間gate全通過」とはしない。
   発言した再プレイ意欲と、実際の再プレイ行動も同じものとして数えない。

現時点では人間による結果は未記入。HZ-BL-018 / 020 / 001 / 002 / 012は未完了のまま。
全面英訳・有料版の規模・PC配布方式の判断は、ここで得た証拠を見てから行う。

---

# Human Playtest Template — Hazama 没入版

5〜8 分の taste pass 用テンプレート。
実施側の詳細記録用。初見の参加者へは[短い日本語案内](invite-ja.md)を渡す。
未実施の欄は埋めず、未実施とする。氏名・連絡先は記録しない。
公開repoや`docs/autonomy/SESSION-LEDGER.md`には生の回答を貼らず、本人が公開を了承した匿名要約だけを残す
（ledgerがscopeに入っている場合のみ）。依頼と返答の扱いは[最初の試遊ラウンド](first-round.md)を参照。

```md
## YYYY-MM-DD — Human Taste Pass

- player   : 匿名ID（氏名・連絡先は不要）
- device   :
- browser  :
- mode     : desktop browser / mobile browser / installed PWA / other:
- duration : __ 分
- route    : 表紙 → 零章 → （構造読み / 表層読み） → 縁 到達 / stopped at: depth__

### 没入読書の手触り

- 表紙「沈む」から零章降下までの流れは自然だったか: yes / partly / no
- 本文のテキストを「読む」感覚があったか（情報処理でなく体験として）: yes / partly / no
- 内製 BGM と選択音のトーンは没入を助けていたか: yes / partly / no / ♪ chip で停止した
- メモ:

### 認識 ◆ の伝わり方

- 「構造で読む」で認識 ◆ が育つことに気づいたか: yes / partly / no
- 「表層で読む」と世界に弾かれ別の筋へ逸れる感覚があったか: yes / partly / no
- 右端計器（沈下ゲージ・戻り道・観測者・認識 ◆）の意味は自然に伝わったか: yes / partly / no
- メモ:

### 二極終端の納得感（縁）

- 縁（結末）へ到達したか: yes / no（stopped at depth __）
- 到達した結末: 深度 Ω 到達 / 浮上して帰る
- 結末の終わり方に納得感があったか: yes / partly / no
- 未到達（浮上）でも「失敗でなく一つの結末」と感じられたか: yes / partly / no / N/A
- メモ:

### 縁の二択

- 「縁から、もう一度沈む」と「すべて忘れる」の二択が提示されたか: yes / no / N/A
- どちらを選んだか、またその動機:
- 「もう一度沈む」で周回が深まった実感があったか: yes / no / N/A
- メモ:

### 縁カードの体感

- 「縁を画像で残す」chip に気づいたか: yes / no / N/A
- カード（PNG）は結末サマリとして意味があったか: yes / partly / no / 試さなかった
- Web Share または保存の動作に問題はなかったか: 問題なし / 問題あり / 試さなかった
- メモ:

### 戸惑い・引っかかり

- 場面 1:
- 場面 2:
- 場面 3:

### PWA / デバイス

- installed PWA でテストしたか: yes / no
- オフラインまたはリロードをテストしたか: yes / no
- spiral 記憶（再訪時の表紙応答）を確認したか: yes / no
- mobile / touch のレイアウト問題: なし / 軽微 / ブロッキング
- メモ:

### 自由記述

（全体を通じた感想・提案・気になった点など）

### Ledger 要約

- result  :
- evidence:
- blocker :
- next    :
```

---

# Hazama 試遊のお願い

文章を読み、選びながら進む、制作途中のブラウザ作品です。
よければ少し遊んで、受け取ったことを教えてください。好意的な感想でなくても大丈夫です。

[Hazamaを開く](https://quietbriony.github.io/hazama/)

## 遊ぶ前に

- スマホでもPCでも、そのままブラウザで開けます。インストールは不要です。
- 日本語のまま「沈む」で開始し、道は自分で選んでください。攻略方法を探す必要はありません。
- 今回は15分ほどを試遊の区切りの目安にします。作品全体の所要時間ではありません。
  途中で止めても、結末まで進まなくても大丈夫です。
- 光の明滅と音があります。無理せず中断してください。
  「読む・聴く設定」で文字サイズ・全文表示・音を変更できます。音は開始前にもオフにできます。
  「読書優先」で文字をくっきり表示し、背景の明滅・揺れを抑えられます。OSの視覚効果軽減も使えます。
- 以前に遊んだことがある場合は、後でそのことを教えてください。試遊のために記憶を消す必要はありません。

## 遊び終えてから

<details>
<summary>感想の返し方を開く（プレイ後で大丈夫です）</summary>

この案内を送った人へ、次の3点を短く返してください。分からなかったことも、そのままで大丈夫です。

1. 何をする作品だと受け取りましたか？ 自分で選んだことで、何が変わったと思いますか？
2. 続けたい、または止めたいと思った場面はありましたか？ 最後に止めた場所と理由も教えてください。
3. 依頼がなくても、もう一度遊びたいと思いますか？ その理由は？

余裕があれば、次も一行で添えてください。

```text
初めて／以前も遊んだ：
スマホ／PC・ブラウザ・おおよそのプレイ時間：
音のオン／オフ、文字サイズや全文表示を変えたか：
操作で困った場所（あれば）：
```

氏名・連絡先・保存データは不要です。共有してよい範囲だけでかまいません。
スクリーンショットは任意です。送る場合は、通知など個人情報が写っていないか確認してください。
この案内には回答の送信フォームはありません。公開レビューの投稿もお願いしていません。

</details>

試遊案内（共通）：2026-09-26更新。試した版は、この案内を送った人が添えます。

---

# An invitation to try Hazama

Hazama is a work-in-progress browser game built around reading and choosing.
Would you try a little of it and tell us how it felt? We are not asking for a positive review.

[Play Hazama](https://quietbriony.github.io/hazama/)

## Before you play

- Open the link on a phone or computer. No installation is needed.
- Choose **English (trial)** on the title screen, then **Descend**.
- This is a translation test of one path, not a fully translated game. At the first fork, choose
  **Let go of the weave. Take it in through the body.**
  When you reach Depth Ω, choose **Gently look away from the dim light.**
  Otherwise, choose freely. Other paths, later-cycle variations and share images may still contain Japanese.
- Use about 15 minutes as a stopping point for this test, not as an estimate of the whole game's length.
  You can stop earlier, for any reason. You do not have to reach an ending.
- There are flickering visuals and sound. Stop if they are uncomfortable.
  **Reading & sound** lets you change text size, show all text immediately or turn sound off, even before starting.
  **Reading focus** makes text clearer and reduces background flicker and movement. Your system's reduced-motion setting is also supported.
- If you have played Hazama before, please mention that afterward. You do not need to erase your memories for the test.

## After you stop

<details>
<summary>Open the feedback questions when you have finished</summary>

Please send short answers to the person who invited you. It is fine to say that something was unclear.

1. What did you think you were doing? What, if anything, changed because of your choices?
2. Which sentence or moment was unclear, unnatural, or made you want to stop? What did you think it meant?
   If nothing stood out, tell us where you stopped and why.
3. Would you choose to play again without being asked? Why or why not?

If you have time, add a brief note:

```text
First visit / played before:
Phone or computer, browser, approximate time played:
Sound on/off, text size or reveal settings changed:
Any trouble with the controls:
```

You do not need to send your name, contact details or saved game data. Share only what you are comfortable sharing.
Screenshots are optional; check for personal information such as notifications before sending one.
There is no response form on this page, and no request to post a public review.

</details>

Trial invitation: updated 2026-09-26. The person inviting you will include the build being tested.
