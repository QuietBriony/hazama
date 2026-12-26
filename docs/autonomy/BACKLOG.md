# Backlog — Hazama

いま開いている仕事だけを置く。上は人の手・耳・目を待つもの、下は agent で進められるもの。
閉じた項目と、短くする前の詳しい説明は、同じ番号で [archive/backlog-closed.md](archive/backlog-closed.md) にある。

**いま一番知りたいこと：初めての人が「続けたい」と思うか。** 人の初見の評価は、まだ一度もない。
英語を広げる、駅の試作を本編に入れる、Steam 版を包む（[案](../playtest/steam-desktop-plan-e51.md)）は、
その結果を見てから順番を決める。

## 実機で人が確かめること（human-gate）

並びは「試すこと｜端末｜決めること｜番号」。遊ぶのは[公開版](https://quietbriony.github.io/hazama/)。
版は「遊び方・設定」の「表示中の版」で控える。agent の検証だけでは閉じない。

遊ぶ

- **初めての人に、何も教えず10〜15分遊んでもらう**（[手順](../playtest/first-round.md)）｜相手のスマホかPC。まず1人、困らなければ5〜10人｜引き込まれたか、選んだ結果が伝わったか。次に直す1か所｜HZ-BL-018
- **庭と地下の寄り道を、役割を教えずに遊んでもらう**（[星結び](../playtest/gardens-e72.md#星結び)、[紙舟](../playtest/gardens-e72.md#もう一つの岸)、[鯉](../playtest/gardens-e72.md#鯉の帰り道)、[池との往復](../playtest/gardens-e72.md#水鏡の往復)）｜スマホ｜もう一度潜る理由になるか。正解を指示されたと感じないか。門を通るまで選び直せると分かるか｜HZ-BL-018
- **遊んだ人に聞く**：身体の道の深度Zで、選択が出る前に「ここまでで何が残った？」。構造の道の公園や「雨の玄関」に二度目に来たあと「前はどこに立っていた？」「二度目に何に気づいた？」。結末のあとに「どの場面を思い出した？」「誰がいたと思う？」｜スマホかPC｜次に書き直す場面｜HZ-BL-018
- **自分で5〜8分、歩く画面と読む画面を行き来して結末まで通す**（[記録用紙](../playtest/human-playtest-template.md)）｜スマホ｜滑らかさと手ざわり、押したあとの一拍。E90 の決まり「戻り道を一本使うと、認識が一つ灯る」が伝わるか。六つ灯すか三本残して帰るかで迷えたか。数値（`ATTUNE`・`WAYS_HOME`・`RESIST_STRAIN`・`DEEP_LOCK`）を変えるか｜HZ-BL-002
- **ホーム画面に追加し、通信を切って開き、次の版へ更新する**（[手順](pwa-install-offline-checklist.md)、[結果の用紙](pwa-install-offline-result-template.md)）｜iPhone・Android・PC｜「入れて遊べる」と案内してよいか｜HZ-BL-001

聴く（小さな音量から。スピーカーとイヤホンの両方で）

- **地下で数分、音を鳴らしたまま進む**（[手順](../playtest/world-audio-e45.md)）｜スマホ｜沈む音が続くか。曲に聞こえすぎないか。疲れないか。浅い部屋は測るとかなり小さい（音量100%で平均 −34 dBFS、前の版と同じ）ので、スマホのスピーカーで聞こえるかも見る｜HZ-BL-025
- **五つの道と、二つの結末を聴き比べる**｜スマホ｜道ごとの音色と、結末で音が戻るときの息を残すか｜HZ-BL-012
- **設定の「音にゆらぎをつける」をオン・オフで比べる**（[手順](../playtest/fly-circuit-e46.md)）｜スマホ｜初めからオンのままでよいか｜HZ-BL-026
- **「遊び方・設定」の「音を聴き比べる」で A と B を聴き、選んだほうで地下を歩く**（[手順](../playtest/gardens-e72.md#水の返事)）｜スマホ｜「固定」か「ゆらぎ」を普段の音にも入れるか。いまは保留｜HZ-BL-018
- **[同じ5場面を4つの音で読む](https://quietbriony.github.io/hazama/tools/sensory/scene-response-lab.html)**（[手順](../playtest/scene-response-trial.md)）｜スマホ｜本編に取り入れた D 案でよかったか｜HZ-BL-024
- **[60秒の A と B を聴く](https://quietbriony.github.io/hazama/tools/sensory/sensory-audio-lab.html)**（[手順](../playtest/neural-modulator-trial.md)）｜スマホ｜小さな神経回路の揺らぎを使うか｜HZ-BL-023

見る

- **表紙から最初の部屋まで**｜スマホ｜E90 で描き替えた表紙の明るさと読みやすさ。36秒のゆっくりした動きを続けるか｜HZ-BL-027
- **入口、もう一度来た部屋、深度Ω、帰り道を読む**（[手順](../playtest/immersion-e55.md)）｜スマホ｜端末の作業に見えないか。八観の名が発見になるか。手書きの痕跡が文字の邪魔をしないか｜HZ-BL-032
- **E90 で歩く地下と同じ筆にした、読む画面と結末の絵**｜スマホ｜暗すぎないか。前の版の一枚絵より良いか｜HZ-BL-032
- **二夜目から変わる選択肢の言葉と絵、まだ開かない道の見せ方、深度Ωの先に届く「遺言」**（記録は [E23・E27・E36・E37](archive/ledger-2026-05-to-2026-08.md)、[E38](archive/ledger-2026-09-to-e79.md)）｜スマホ｜出る頻度と言葉をこのままにするか｜番号なし
- **[駅の窓の試作](https://quietbriony.github.io/hazama/tools/visual/station-window-lab.html)で、見る・見ないの両方を試す**（[メモ](../playtest/station-window-study-20260928.md)）｜スマホ｜本編に入れるか｜HZ-BL-030
- **[奥行きのある駅の窓](https://quietbriony.github.io/hazama/tools/visual/station-window-three-lab.html)を、上の平らな版と比べる**（[メモ](../playtest/station-three-study-20260929.md)）｜スマホ｜奥行き版を進めるか。発熱、読みやすさ、待ち時間も見る｜HZ-BL-031

英語と読み上げ

- **英語話者に、結末まで一晩読んでもらう**（[案内](../playtest/invite-en.md)、[手順](../playtest/english-trial-e43.md)）｜相手のスマホかPC｜訳の自然さ。選択と結末が分かるか｜HZ-BL-020
- **VoiceOver と NVDA で、本文・選択・結末を読む**｜iPhone と PC｜次の部屋で、本文から自然に読み始められるか。鍵のかかった選択も Tab で止まるようにするか｜HZ-BL-040

## 読んで人が決めること（human-gate・端末は不要）

- **ブラウザに残すものを増やすか**：いまは夜の数や認識だけを残す（`hazama_spiral_v1`）。候補は三つ。文字の大きさ・音・読書優先・言語。途中の夜へ戻るしおり。入江で植えた木と灯。どれも新しい保存キーが要る。まず決めたいのは二つ目。スマホは裏に回したページを読み直すことがあり、いまはそこで一夜が消える。同じタブのあいだだけ覚える形（`sessionStorage`）なら、閉じれば残らない｜HZ-BL-045
- **使わなくなった絵を消すか**：E90 から本編が読まない `assets/hazama-descent-{entry-e47,bottom,surfaced,omega}.webp` と `*-b.webp`、`-e90` を付けて描き直した元の二枚（`assets/hazama-descent-drift.webp`、`assets/gardens/528-island_bridge.webp`）、合わせて約1.6MB。試作の `tools/visual/assets/` も約6MBある。残しても、遊ぶ人の通信は増えない｜HZ-BL-046
- **庭に、風や水の環境音を足すか**：いまは触れたときだけ鳴る｜HZ-BL-047
- **速さの案**：`slice.js` の先読み（版をそろえる場所が1つ増える）。変えてよいか。もう一つの案だった再訪時の物語データの待ちは、E90 で同じ版の保存分をすぐ使う形にして無くした｜HZ-BL-042
- **原典の素材を物語に足すか**：いまは増やさない｜HZ-BL-007

## agent で進められること

- **HZ-BL-041 コードの整理**：待ち時間の数字（140・400・1400・2000ミリ秒）をまとめ、検査は本番の値を読む。選択肢を描く3つの関数（`renderChoices`・`renderEchoChoices`・`renderEdgeChoices`）の同じ処理をまとめる。文字列の有無だけを見る検査を、実際に動かす検査へ替える。`window.Audio` と同じ名前の `const Audio`、`depths-shell.json` の `_meta` にある古い説明を片づける。
- **HZ-BL-035 更新と音の裂け**：版を中身で見分けるのは、E90 で入れた。残るのは一つ。「読書優先」で、深い所の音の裂けも止めるか決める。
- **HZ-BL-014 触るときだけ直す2か所**（不具合ではない）：`resolveResist` の `__edge` 分岐は `state.wagered` を付けない。`legacy.cycles` と `legacy.maxRank` に上限がない。

## 使い方

- 取る：全体をいちばん妨げている問題に効くものを1つ。選び方は [AUTONOMOUS-RUN.md](AUTONOMOUS-RUN.md)。
- 同時に動くとき：行の末尾に `status: wip — <agent> <date>` を足してから始める。
- 閉じる：行と結果を [archive/backlog-closed.md](archive/backlog-closed.md) の「閉じた項目」へ移し、[SESSION-LEDGER.md](SESSION-LEDGER.md) に記録する。人を待つ項目は、本人の結果が届くまで閉じない。
- 足す：1行で、何を・なぜ。次の番号は `HZ-BL-048`。
