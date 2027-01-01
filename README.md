# Hazama 狭間

月の庭から、池の下にある水の都へ潜っていく、ブラウザの探索ゲームです。
灯を手に橋を渡り、門をひとつ選んで、次の部屋へ降りていきます。
選んだ門と読み方で道と結末が変わり、見てきたものは次の夜に引き継がれます。

**遊ぶ: [https://quietbriony.github.io/hazama/](https://quietbriony.github.io/hazama/)** （スマホでもパソコンでも。[紹介ページ](https://quietbriony.github.io/hazama/lp.html)もあります）

## 表紙の入口

| 入口 | できること |
|---|---|
| 「庭から歩く」 | 庭と石橋を歩き、池から地下へ降りる |
| 「地下を歩く」 | 水の都を歩く。門を押すとその前まで進み、「門を通る」で先へ行く |
| 「物語を読む」 | 同じ物語を、部屋の絵と文章で読む |

地下を歩いているときは「読む」で同じ部屋の文章が開き、「歩く」で戻ります。
拾った記憶を星に結んで「もう一度、沈む」と、次の夜は五つの水門へその星を連れていけます。歩いて門を通ると、星の返事が月と同じ色で浮かびます。月を押すと、昨夜の一節と読み比べられます。星はページを読み直すと消えます。
画面の ● は引き返せる道の数（戻り道）です。◆ は「認識」で、戻り道を使って踏みこむ選択や、鏡の門で思い出すことで灯ります。六つ灯ると、それを手放して、いちばん深い結末へ下りられます。
結末では「もう一度、沈む」か「庭へ帰る」を選べます。

言語の切り替えと「遊び方・設定」も表紙にあります。設定の中の「音を聴き比べる」では、水音の返り方を二つ聴き比べ、選んだほうを地下で試せます。
英語は全部の部屋にあり、日本語を読まない設定のブラウザでは最初から英語で開きます。英語話者にはまだ読んでもらっていません。

## 手元で動かす

リポジトリの一番上で次を実行し、http://localhost:8000/ を開きます。ビルドはありません。

```bash
python -m http.server
```

- `index.html` をファイルとして直接開くと、物語のデータを読み込めず、始められません。
- 直したのに前の画面が出るときは、Shift を押しながら再読み込みします。オフライン用に保存したファイルが先に使われるためです。

## ブラウザに残すもの

| 保存先 | 中身 |
|---|---|
| `hazama_spiral_v1` | 周回、認識、部屋ごとの訪問回数、通った寄り道、浅く読んで弾かれた回数、いちばん深く降りた所、底（Ω）の先を巡った回数、前回降りたかどうか |
| `hazama_onboarded_v1`・`hazama_echo_onboarded_v1`・`hazama_attune_gloss_v1` | 一度だけ出る案内を見た印 |
| `hazama-pwa-` で始まるキャッシュ | オフラインでも遊ぶための、ゲームのファイル |

旅の途中の場所、沈み具合、戻り道、庭で選んだこと、拾った音、設定、言語は残しません。
文字を入力する場所も、記録を外へ送る処理もありません。「画像で残す」の画像は、押した人が共有先を選ぶか、手元に保存します。
結末の「降下と記憶の記録」にある「すべて忘れる」は `hazama_spiral_v1` を消します。案内を見た印は残ります。

## ファイル

| 場所 | 中身 |
|---|---|
| `index.html` | 画面の部品、起動、更新の確認 |
| `slice.js` | ゲーム本体（物語、庭と地下の散策、絵、音、記憶、言語の切り替え） |
| `slice.css` | 見た目 |
| `depths-shell.json` | 部屋ごとの本文と選択肢 |
| `locales/en.json` | 英語の訳（見出しは日本語の文そのもの） |
| `sw.js` | オフライン用の保存と更新 |
| `manifest.webmanifest`、`icons/` | ホーム画面に追加するときの名前とアイコン |
| `lp.html` | 紹介ページ。本編のコードは使わない |
| `assets/` | 本編の絵と共有用の画像。庭の絵は `assets/gardens/` |
| `scripts/` | 検査と、制作用の小さな道具 |
| `docs/` | 文書。`autonomy/` 作業の進め方、`playtest/` 試遊、`source/` 物語の出典、`qa/` 操作の確認表、`archive/` 使わなくなった文書 |
| `tools/` | 絵と音の試作ページ、絵を作る道具。本編は読み込まない |

## 本編のファイルを直すとき

1. [AGENTS.md](AGENTS.md) を読む。公開 URL、保存キー、`depths-shell.json` の形は、相談なしに変えない。
2. 版（`e91` のような番号）を上げる。次の 8 か所をそろえる。詳しくは AGENTS.md の「Version / Cache Discipline」。
   - `index.html` の 4 か所: `slice.css?v=`、`SW_URL`、`RUNTIME_URL`、設定に出る版 `build-version`（大文字）
   - `slice.js` の 3 か所: `locales/en.json?v=`、`depths-shell.json?v=`、`sw.js?v=`
   - `sw.js` の `VERSION`

   このほか、`slice.css` の一行目の印 `release e91` もそろえる。部屋の文を変えたときは、検査が知らせる番号を `sw.js` の `ROOMS_SIGN` に入れる。
3. 変えたことを [docs/CHANGELOG.md](docs/CHANGELOG.md) の先頭に書く。この README は、今の説明が変わるときだけ直す。
4. 下の検査を通す。

文書だけの変更では版を上げません。`master` に push すると、そのまま公開されます。

## 検査

```bash
node scripts/hazama-check.mjs
```

`0 FAIL` になってから commit します。見ているのは次の二つです。

- 文書（`scripts/autonomy-docs-smoke.mjs`）: 必要な文書、リンクの先、案内しているスクリプト名、試遊案内のボタン名、作業の記録の日付
- 本編（`scripts/build-consistency-smoke.mjs`）: 必要なファイル、版のそろい、保存する中身、部屋のつながり、選択と結末、庭と地下、音、絵、英語、オフライン。先頭の `import` が、一緒に動く検査の一覧

通っても、面白さ、音の聴こえ方、実機での見え方は分かりません。そこは人が遊んで確かめます。

## 守ること

- 静的な Web ページのまま保つ。ビルド、サーバー処理、データベース、GitHub Actions、外部ライブラリを足さない。
- 音はブラウザの中で作る。音源、サンプル、歌詞を入れず、外部の音楽に頼らない。
- キャッシュは `hazama-pwa-` で始まるものだけを扱う。同じ場所にあるほかのアプリの分は消さない。
- 旅の途中の状態と、遊ぶ人が入力した文字は保存しない。
- merge、push、公開は、持ち主に頼まれたときだけ行う。

## 読む文書

- 遊ぶ人に渡す: [日本語の案内](docs/playtest/invite-ja.md)、[英語の案内](docs/playtest/invite-en.md)。頼む側は[最初の試遊ラウンド](docs/playtest/first-round.md)
- 庭と地下の遊び方と確かめ方: [gardens-e72.md](docs/playtest/gardens-e72.md)
- 開発を始める: [構造の地図](docs/autonomy/STACK-INDEX.md)、[作業の手順](docs/autonomy/AUTONOMOUS-RUN.md)、[作業待ち](docs/autonomy/BACKLOG.md)、[作業の記録](docs/autonomy/SESSION-LEDGER.md)
- Claude Code と Codex で分担する: [共同開発ガイド](docs/COLLAB-CLAUDE-AND-CODEX.md)
- 物語の背骨と出典: [M2-spine.md](docs/M2-spine.md)、[出典の記事](docs/source/README.md)
- 音に使う回路データの出典: [FLY-CIRCUIT-CREDITS.md](docs/FLY-CIRCUIT-CREDITS.md)
- これまでの変更: [CHANGELOG.md](docs/CHANGELOG.md)。使わなくなった計画と手順: [docs/archive/](docs/archive/)
