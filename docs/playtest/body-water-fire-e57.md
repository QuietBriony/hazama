# E57候補 — 水底から火へ、文章と絵をつなぐ

2026-10-25。HZ-BL-018 / 032。E56の続き、同じ作業ブランチ上のローカル候補。
未commit・未公開。人間の試遊結果ではない。

## 問題と仮説

E56の390×844で身体の道を通すと、Jで粒を拾ってもNは突然「契約・責任」の説明に移った。
背景もこの二場面を区別せず、水・火という本文の出来事が見えなかった。
選択した行為→同じ場所の変化→次の行為を文章と絵で共有すれば、
説明を読むだけの区間を減らし、次へ進む理由が分かる、という仮説。

## 実装と採否

- J/Nの4段落ずつを、言いそびれた声の粒・石段・小さな火・熱との距離へ改稿。
  原典 `docs/source/30-depth-sinks-supports-you.md` の沈殿と責任の熱を場面にする。
- J→NとN→Sの二択に計4通りの冒頭応答を追加。E56と合わせ5か所10通り。
  粒を拾う／待つ、熱を量る／半歩退く、どちらにも続きを返す。
  初周回・初訪問だけ。新しい保存値や分岐、数値変更はない。英語試作も同期。
- 内蔵ImageGenで同じ世界の水底と火を制作。J/Nだけに背景として重ね、
  本文の先頭にも小景を置く。小景は本文と一緒にスクロールする。
  本文背面の暗幕を調整し、読書優先では小景を出さない。
- 320×568・英語130%で絵が本文欄を埋める問題を発見。高さ640px以下では小景を省き、
  背景だけに絵を残すよう修正した。既存の本文/選択の独立スクロールは維持。
- 画像が未取得/失敗なら従来の深度背景と読書領域を残す。破損画像のアイコンも隠す。
  画像読込完了は表示だけに作用し、進行や音へは接続しない。
- 新しい常時アニメーション・外部依存・Three.js本編接続は追加していない。
  写真のクロスフェードのみで、視覚効果軽減/読書優先では停止。
- 採否: 本編の比較候補として保持。絵が区別できることと面白さの向上は分けて扱う。

## 確認できたこと

- `hazama-check`: 2 PASS / 0 FAIL / 0 SKIP。構文・差分チェックもPASS。
  新しい応答は既存の実描画テストで4方式、再訪/周回/非破壊/英語を確認。
  画像の遅延・失敗・別場面への漏れ・offline参照を既存smokeへ追加。
- E56とのJSON比較はJ/Nの本文だけが差分。72ノードの分岐、数値、schemaは一致。
- E56/E57を日本語390px・全文表示・同じ深い選択で浮上まで操作。
  認識8、戻り道0、訪問・持ち越しを含む保存文字列が完全一致。終端で追加絵は退場。
- 英語は逆側の選択でJ→N→Sを確認。4段落とも英語、選んだ結果が次の冒頭に表示。
  130%の320×568 / 390×844 / 1440×900で横overflowなし。
  最小画面でも本文先頭が見え、最後の択へ内部スクロールで到達できる。
  小画面の読みやすさが十分かは人間未評価。
- 読書優先で本文背景が不透明、小景なし、画像transition 0s。
  設定切替で保存は不変。視覚効果軽減でも画像transition 0s。
- 最終ファイルを新規Chromium contextで読み、2枚のcache格納後にofflineへ。
  再読み込み→入口→身体J/N→Sを操作し、絵2枚のdecodeと場面切替を確認。
- 最終ファイルで2枚を意図的に404にした別contextでは、従来背景・本文・両方の択が残り、
  小景/破損アイコンなしでSへ進めることを確認。
- E56を持つローカルprofileをE57へ更新後、保存文字列が維持されていることも確認。
  初回の検査スクリプトは既存の更新時自動reloadと競合したため、安定後に再読した。
- 通常の日本語・英語profileのconsole error/warningは0。
  404は障害注入用の別context。実スマホ、iOS PWA、端末負荷、聴感、販売品質は未判定。

## 見る場所と次の判断

最終画面: `output/playwright/e57-final-water-390.png` / `e57-final-ember-390.png`。
比較前: `e57-before-water-390.png` / `e57-before-ember-390.png`。
英語/設定/障害時: `e57-en-ember-130-*.png` / `e57-en-reading-focus-390.png` /
`e57-art-failure-390.png`（全てgit管理外）。

次はこの連続体験を初見で確かめる。絵と選択を見て「何をした／何が起きた」と受け取るか、
続きに何を期待したかを聞く。後半S/Vには説明が続く箇所が残るが、
絵や文章の全編横展開は、今回の比較・試遊の根拠へ戻して判断する。

## 画像と生成指示

内蔵ImageGenを使用。既存の入口を世界観の参照に、水底→その水底を参照した火の順に生成。
配信用はPillowでWebPへ形式変換（quality 86 / method 6、寸法・構図の編集なし）。
2枚とも1536×1024、合計424,900 bytes。元のPNGはCodex生成画像領域に保持。

- [水底](../../assets/hazama-body-water-e57.webp): `assets/hazama-body-water-e57.webp`、165,144 bytes。
- [火](../../assets/hazama-body-ember-e57.webp): `assets/hazama-body-ember-e57.webp`、259,756 bytes。
- 参照: `assets/hazama-descent-entry-e47.webp`。
- 水底生成元: `exec-aa940ff5-3613-4b61-9319-571f8a5e2671.png`。
- 火生成元: `exec-73f2810a-16ce-41d8-9cef-cc892f6b1cab.png`。

<details>
<summary>水底の生成指示（実際に送信した全文）</summary>

```text
Use case: stylized-concept.
Asset type: finished background illustration for HAZAMA, a quiet uncanny narrative descent game. Landscape 1536x1024.
Input image 1 is STYLE AND WORLD reference only: retain its immense peeling dark walls, hanging fine strands, blue-green mist, painterly cinematic material depth and restrained amber accents. Create a NEW place deeper in that same world, not a copy of the composition.
Scene: a still basin in a ruined subterranean hall. The viewer stands close to the cold shallow water. Large dark peeling planes frame the upper corners. Sparse pale silt grains lie visible beneath the transparent water at bottom center, one tiny faint amber grain among them. A narrow worn stair rises out of the water at center-right toward a barely visible unlit recess. No fire yet. One cracked column and hanging threads establish immense vertical distance. No human figure, no hands.
Composition: central 45 percent of image must remain legible when cropped to a tall mobile screen: water and a few pale grain glints at lower center, stair in mid-center. Upper central half is calm low-detail blue-black mist suitable behind readable prose. Environmental edges visible, not uniformly black. Luminous water reflections subtle and narrow, never a large white hotspot.
Lighting: muted cyan subsurface glow against charcoal and desaturated slate. Slow, eerie sinking atmosphere, mysterious intimate discovery rather than epic spectacle.
Finish: sophisticated environmental concept painting, tactile wet stone, fine soft atmospheric depth, no busy particle cloud. No letters, typography, logos, border, watermark or UI. No religious icons, no character.
```

</details>

<details>
<summary>火の生成指示（実際に送信した全文）</summary>

```text
Use case: stylized-concept.
Asset type: second finished scene background for the HAZAMA narrative game, landscape 1536x1024.
Input image is the preceding WATER scene and world reference. Show the NEXT place after walking up its wet stair, close enough to share peeling pillars, cold blue-green water, hanging strands and cinematic material texture. Preserve that architecture's visual language and painterly realism, not a generic fantasy cave.
Scene: an intimate stone landing overlooking the still basin. A shallow ancient hearth cut into a broken dark wall holds one small living ember and a low quiet flame. Flame is a handspan high, not a roaring bonfire. Amber light brushes the hearth rim, nearby damp stone and fine hanging threads. A narrow path continues down into mist beyond it. No people, no hands, no objects of worship.
Composition: put the hearth and flame at about 50% image width and 36% image height, so they are recognizable in a narrow centered mobile crop and visible behind the upper portion of the game screen. A reflected amber line runs downward into cold water at bottom center. Framing dark broken masonry at edges, enormous blue-black void behind. Keep central lower half calm, dark, low-detail for prose overlay; small localized warm light with no blown whites. Camera is close to the hearth, not a far epic vista; flame reads even as a small thumbnail.
Mood: a cold remembered place with one unsettling source of warmth. Fire suggests something fragile to carry or leave; no victory, no coziness. Muted rust amber versus slate teal, rich quiet midtones.
No text, lettering, symbols, border, watermark, UI, character, neon glow, smoke explosion or particle storm.
```

</details>
