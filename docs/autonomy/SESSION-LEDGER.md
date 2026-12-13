# Session Ledger — Hazama

Hazama 自律開発 session の追記専用ログ。
新しい session は最新エントリを読んでから始める。
古いエントリは編集せず、新しいものを先頭に積む。

## Entry Format

```text
## YYYY-MM-DD — one-line summary
- agent      : agent / model
- goal       : session goal
- shipped    : files / behavior
- checks     : PASS / FAIL / SKIP
- impact     : 全体のどの問題に効いたか / 観測した根拠 / 未確認の効果
- decision   : 採用・修正・保留・撤回 / 副作用・残る不確実性
- backlog    : closed / added items
- next       : recommended next task
- blockers   : human wait / unresolved issue
```

---

## 2026-12-13 — E77　鯉の道しるべ

- 池で波紋が消えると選んだ鯉が分かりにくかった。石橋の「池をのぞく」に鯉の印を添え、池では一匹から小舟へ、入江では小舟から小島へ光を引いた。音を消しても名前と行き先が読める。動きを減らしたときは光の道を静止させる。
- 最初の島を自由に選べるよう、鯉は種を植えず、音の順番も決めない。三匹それぞれで別の島に植え、一粒戻すと案内が戻ること、鯉を選ばず入江へ渡れることを確認した。音声ボタンの二重読み上げを防ぐ検査と、鯉の選択状態の検査を分けた。
- 420×420 などで舟の下の文字が「顔を上げる」に重なった。短い画面では行き先を舟の隣に置き、Chromium と WebKit で 320×430 から 1280×800 まで縦横 15 通りの池の操作位置を再確認した。
- 日本語・英語、タッチ操作の再現、キーボード、消音、通常の動きと動きを減らす設定で試遊。三匹の選択、森の二つの仕事、輪唱の先頭の変更、石橋、零章を確認した。E75 からの更新後も庭の絵 18 枚を保持し、オフラインで池から入江に渡れた。保存内容の追加はない。
- HZ-BL-018 は継続。実機で片手で鯉を追えるか、初めての人が光をたどって舟に気づくか、輪唱の二声が区別できるかを試遊で確かめる。

## 2026-12-13 — E76　灯の輪唱

- 鯉と入江を渡り、輪唱を石橋と零章に運んで、縁から庭に戻った。そこで再び降りると灯が残り、縁から直接降りると新しく始まる。二つを選び分けられるように、灯があるときは帰りの庭のボタンを「灯を連れて沈む」に変えた。
- 表紙では庭と地下の遊びにそれぞれ風景と一行を添えた。地下の説明は「読む・聴く設定」から開ける。竹林で物語を進める動作を先頭に置き、池・入江・駅は風景で選べるようにした。
- 文字を 130% にした 320×568 では森の仕事が一方だけ画面下に隠れたため、選択肢を横に並べた。補助操作は縦にスクロールして使える。読書優先で Tab と Enter での移動、Escape で元の行き先に戻る操作も確認した。
- 同じ順で E75 と E76 を操作した。日本語の標準表示で、画面の高さを超える分は Chromium 740×360 の竹林で 377 から 0 px、森の仕事選びで 462 から 0 px、夜明けで 484 から 0 px になった。320×568 でも同じ三場面が一画面に収まった。横向き 568×320 で重なった島と睡蓮を離し、九輪の状態で縦横15サイズを日本語と英語で確認した。
- 灯をともす順は6通り。仕事2通りと組み合わせ、三つの音と一拍遅れの三つの返事を照合した。高い返事と低い返事は 417 Hz を基に、既存の Web Audio で鳴らす。音が使えないときも「拍をたどる」で二つの島の重なりを見られる。輪唱は森の成長と保存データに影響しない。
- Chromium と WebKit で島、森、帰りの舟、石橋、零章を確認。地下の二つの結末、次の周回、E75 からの更新、オフラインでも確認した。HZ-BL-018 は継続。スマートフォン実機での片手操作、初見での迷い方、二声の聴き取りやすさは試遊で確かめる。

## 2026-12-13 — E75　潮待ちの入江

- 森で誰かに教えた拍を、庭に戻ったときにも見つけられるようにした。池の鯉と一緒に入江に渡り、三粒を植えて森へ。帰ると木の丈と開花、水路か鳥、島ごとの返事に森の結果が表れる。三つの灯は石橋や水の庭から降りた零章にも届く。
- 三粒の順と雨の順が各27通り、仕事が2通りの計1,458通りで成長と音の受け渡しを照合。Chromium 390×844 と WebKit 320×568 で鯉、森、帰りの灯、零章、身体の道、縁、庭への帰還と次の周回を操作した。日本語と英語、消音、1280×800、横向き、動きを減らす設定、描画休止、オフラインと E74 からの更新も確認。
- 小さい画面で睡蓮と島の押せる範囲が重なるため、配置を修正。縦と横で重なりが消え、周回数が 0・1・3・9・20 のときに 0・1・3・9・9 輪になることと、九つの庭の発音を確認。睡蓮の数は保存済みの周回数から決める。舟の位置、鯉、三粒の順、島の灯、花へのタッチは保存しない。
- HZ-BL-018 は継続。初見で入江から森へ行き来できるか、帰りの景色と自分の選択が結びつくか、スマホ実機で三拍と返事を聴き分けられるかは未確認。

## 2026-12-13 — E74　月の石橋

- 庭の四景を見たあと、自分で水ぎわまで歩けるようにした。竹林と新緑の四景から入れる。両岸と石橋を透視投影し、松や灯籠は重ねて描いた。手動で歩けるほか、Aida の案内は橋でいったん止まる。三匹の鯉は庭の九音から一音ずつ返す。池からは新緑の音を連れて零章へ、奥岸からは夜汽車へ進める。
- 端の画面で魚と橋が重なるため、のぞき込む向きと場所を修正。Escape で散策を繰り返し抜けると表紙まで戻る場合があり、散策で先に受け取るようにした。Chromium 390×844 と WebKit 320×568 で四景を各二度開き、動きを減らした同じ条件で描画が一致し、元の景色に戻れることを確認した。
- Chromium のタッチ操作・1280×800 のキー移動・844×390 への回転、案内の停止、消音、描画休止、鯉の音程と水面からの降下を確認。森と地下の身体の道を通り、縁から庭に戻り、次の周回へ。並行の駅、E73 からの更新、オフライン、描画できないときの絵の小径も通した。歩いた位置と発音は保存しない。
- HZ-BL-018 は継続。実機で橋の途中に気づけるか、鯉を追う楽しさがあるか、音と移動速度が心地よいかは未判定。

## 2026-12-13 — E73　ひと駅ぶんの森

- 駅での短い出会いから先へ進み、自分のしたことが誰かの手に渡るまでを遊べるようにした。竹林、新緑の奥岸、「並行」の帰り道から駅へ。三本の木に雨を置いて音を作る。水路を掘るか、ナギと拍を共有するかで、ミオが休んだ夜の水の行き先と音が変わる。
- 最初の三拍を残して二夜目からやり直せる。丘と水ぎわの二つの眺めを用意した。木を続けてたたくと直前の返事が消えていたため、三滴のあいだは前の返事を残した。画面が狭いと仕事の二択が分かれていたので、文字と余白を調整した。
- 水の配分を全1,458通りで照合。Chromium 390×844 と WebKit 320×568 で新緑の奥岸または竹林から乗り、二つの仕事、丘と水ぎわ、池の合奏、零章、身体の道、縁からの帰還、次の周回を確認。Chromium 1280×800 でも試遊した。E72.1 から更新して進行を維持。オフライン、消音、描画できない場合、画面の中断と復帰、駅での取り消しも確認。音や選択は保存せず、地下の判定を維持した。
- HZ-BL-018 は継続。次はスマートフォン実機で、木から音が返ると分かるか、もう一つの仕事を同じ拍で比べてみたくなるかを確かめる。実機の音と操作感は未判定。

## 2026-12-13 — E72.1　九つの庭と、星の停まる駅

- 庭で選んだものが地下から戻ったときにも分かるよう、九庭それぞれの帰りの一文を加えた。帰ってから次の音を選び直しても、今夜の一文は変わらない。新緑の奥岸と「並行」の帰り道から、同じ夜汽車の窓を訪ねられる。駅での返事は記録しない。
- E71 の表紙で新しいスクリプトを読むと起動できず、音の再開を拒否されると表示が残り、地図を閉じると聴き直す音が竹に戻る場合があった。表紙の部品を確かめてから庭を有効にし、音の再開表示を共通化。小径の音と地図の試聴を分けた。
- Chromium 390×844 で E71 から更新して進行を保持。オフラインで奥岸から窓をたたく／見送る両方を試し、同じ視点に戻れた。地下に直接入り、周回3の「並行」を最後まで歩いて駅を往復しても保存値は同じ。画像が届かない場合も降下できた。初回の音の再開拒否から一度のタップで復帰。WebKit 320×568 の英語・音なし、Chromium 390×844 と 1280×800 で地上から結末まで再確認。英語の小画面では縦スクロールで下の操作に届く。
- `node scripts/hazama-check.mjs` に九音、帰り道、駅、画像18枚のキャッシュ対象を追加。HZ-BL-018 は継続。次は実機で、庭へ戻る誘いと寄り道を見つけられるか、音の移り変わりが自然かを確かめる。

## 2026-12-13 — E72　庭から零章へ（ローカル試作）

- 絵本は水面で終わり、地下での選択を地上から確かめる道がなかった。表紙から六景を歩き、選んだ庭の一文を零章に持ち込めるようにした。九庭と新緑の四視点を収録。地上の音は既存の音量・消音・中断制御に接続した。
- Chromium 390×844 で、528 を持って身体の道を最後まで歩いた。「誰を待ってたの？」と振り向き、浮上後に「庭へ帰る」。零章で明かりを覆うと石門の灯、応えると二つめの風鈴。1280×800 で Ω まで進むと月の岸に着いた。「縁に戻る」では保存と周回が変わらず、再降下で一周だけ進んだ。地下に直行する経路、無音、表紙へのキャンセル、オフライン再読も確認。WebKit 320×568 の英語・無音で同じ身体の道を通過。実機での操作・音は未評価。
- 最初の試遊で絵の上の操作と本文下のボタンの見分けがつきにくかった。スタイルの優先順を直し、狭い画面での余白を調整した。庭の選択は保存対象から外し、深度グラフ、判定、周回の既存仕様を維持した。
- [音の比較手順](../playtest/gardens-e72.md)に制作値と聴感の扱いを記録。HZ-BL-018 は継続。まず案内なしで「庭へ帰る」を見つけられるか、返事を変えてもう一度試したくなるかを確かめたい。本番未反映。

## 2026-12-12 — E71　誰を待ってたの？

- 公開E70で、コップの声にすぐ返事をした回と、明かりを覆った回を同じ流れの道で比べた。最初の岐路を過ぎると違いは消え、浮上したときの本文は一致した。
- 今夜の最初の行動を深度Ωまで残し、帰るときに声の相手を確かめられるようにした。振り向くと二通りの出会いがあり、表紙で選んだ絵があればここに戻る。出会いは以前の岸の選択と両立し、浮上・Ωの結末と次の零章にも続く。明かりから目を離す元の帰路も残した。
- Chromium 390×844で初回の身体の道、再訪の流れの道、同じページでの二周を確認。問いの有無を変えた比較で認識・戻り道・手数・沈下・圧が一致。1280×800ではさらに下りてから問い、Ω側の結末を読んだ。五つの絵を分けて確認し、英語のオフライン再読も通した。WebKit 320×568の英語版で、問いと帰路の三択が収まるように文と余白を短くした。再読み込み後に返事は残らず、保存項目は従来通り。
- 次はHZ-BL-018で、初見で問いに気づいたか、二周目に何を試したくなったかを本人の言葉で確かめる。読み味と実機での操作感は未評価。

## 2026-12-12 — E70　表紙から連れていく記憶

- 公開E69でコップと身体の道を通った訪問記録を読み直すと、表紙に「また、来た」と「最初の旅」が並び、最初の岐路は身体の道にしか触れなかった。
- 再訪時は初回案内を外し、訪問した五場面のうち該当する絵だけを表紙に戻した。複数なら左右で選べる。記憶ごとに部屋の出来事、声、返事を変え、応じるか明かりを覆うかで最初の岐路の一文を分けた。訪問順は推測しない。選択は深度Aまでで、新しい保存項目はない。
- Chromium 390×844で初回・該当なし・一枚・複数と、日英各五場面×二択を確認。表紙での操作では保存値が変わらず、英語はオフライン再読でも深度Aに届いた。水音をたどり、岸でコップを返した手の感触を選んで浮上、再読み込みで再び表紙にコップが出た。WebKitでは320×568で英語の公園から明かりを覆い、1280×800で左右キーから水底を選び、どちらも深度Aまで読んだ。
- HZ-BL-018の人による試遊では、表紙で思い出したことが最初の選択に結びついたかを確かめる。実機のホーム画面からの更新とオフライン再起動はHZ-BL-001に残す。

## 2026-11-29 — E69で更新途中のキャッシュ混在検査を再確認（HZ-BL-044）

- E69（`c4f0a16`）の既存検査では、新版のCSSとJSが片方だけで起動する誤りを見逃した。Draft #42の版付きURLごとの検査を引き継ぐ。
- 同じE69から作った一時コピーを `node scripts/hazama-check.mjs` で比較。正常版は追加前後とも2 PASS / 0 FAIL。新版CSSが欠けても起動する、新版JSが欠けても起動する、版クエリを無視する、の3対照はいずれも追加前2 PASS / 0 FAIL、追加後1 PASS / 1 FAILだった。全条件でSKIPは0。
- 深度Zの「目を閉じ、外殻に手を置く」を仮の文言にした対照は、追加前後とも同じ文言検査で失敗した。実機iPhoneのホーム画面からの更新、オフライン再起動と記憶の保持はHZ-BL-001で確認する。

## 2026-11-29 — E69　最後の岸で覚えておくもの

- 公開E68で、格子では水に身を置いた。コップの字を読んで水に運ばれる道と、コップを返して外殻へ踏み込む道をそれぞれ浮上まで遊んだ。いずれも結末の書き出しは、流れの中で足首が濡れた同じ一文だった。
- 流れの道の最後の岸で、コップの感触と水音のどちらを連れて下りるかを選べるようにした。コップを選んだ場合は縁の字を読んだか、相手に返したかが残る。水音を選んだ場合は格子に手を入れたか、その場に立っていたかが残る。選んだ記憶は結末と、続けて沈んだ直後の深度Aに返る。浮上の本文には帰り着く部屋の音と光を置き、認識と到達条件は従来の開閉式の記録で確かめられる。
- 二周目の記録からChromiumの日本語390×844、英語320×568・文字130%で、四つの記憶を結末から次の岐路まで確認。Ωに踏み込む、届く認識で浮上を選ぶ、認識が届く前に帰るケースを通った。オフラインの英語で同じ流れを確認し、再起動では集計された訪問から始まり、直前の手つきを持ち出さないことも確認した。整合性チェックは2 PASS / 0 FAIL。
- HZ-BL-018の人による試遊では、岸で残したかったものと、遊び終えたときに覚えていたことを本人の言葉で聞く。

## 2026-11-29 — E68　青い縁のコップ

- E67の流れの道をスマホ幅で辿ると、虫が靴に乗った場面のあと、Hの二択は「相互作用そのものに、視点を移す／反転したまま、ただ沈む」になり、Mはどちらからも共鳴OSの説明で始まっていた。
- H〜Yに、木陰から差し出された白いコップを通した。枝を引くか待つか、雨を飲むか息を吹くか、縁の字を読むか欠けを自分に向けて返すか。三つの選択はそれぞれ次の書き出しに返る。八観の名は、縁の字を読むとそこにある。Zで思い出す断片は、どちらの道でも見た木と月に合わせた。日英の本文とM専用の64,624バイトのWebPを収録。
- 二周目の記録から、Chromiumの日本語390×844で枝を引く・飲む・字を読む道を、英語320×568・文字130%で待つ・吹く・返す道を選び、Zの記憶を選んで浮上まで通した。文字を拡大した小画面では動作と戻り道を短くし、Mの二択が同時に見えることを画像で確認。英語のオフライン再訪と画像取得失敗の両方で結末まで到達した。深い選択と待つ選択の認識・退路の増減も確認した。
- 整合性チェックは2 PASS / 0 FAIL。HZ-BL-018の次の人の試遊で、幹の向こうに誰を感じたか、そう感じたきっかけは何だったかを聞く。場面の余韻と英訳の自然さは人による評価に残す。

## 2026-11-29 — E67　もう一度聞こえる水音

- 公開版E66を英語320×568で初回の結末までプレイした。次の岐路に三択目が出ても、直前の本文は線と冷たさの二択を語り、三択目に入ると日本語へ切り替わった。
- 結末と次の岐路を、同じ感覚の手掛かりで結んだ。その周に開く未訪問の道を優先し、全てを訪れたら、以前と違う動作を選べることを語る。流れの道では石鉢からこぼれた水をたどる。格子に指を入れるか水際に立つかで、虫が次に渡る場所が変わる。流れの六場面と共有終端の周回文を英訳した。
- Chromiumの日本語390×844・英語320×568で、初回の身体の道から異なる再降下口を使い、流れの道と共有終端を経て三周目の岐路まで操作した。六場面の選択は両幅とも枠内に収まり、英語側では本文・選択とも英語で表示された。過去の訪問が偏った保存例と全五道を通った例でも手掛かりが一致し、オフライン再訪でも英語で石鉢から格子へ進めた。
- 次の試遊では、結末で何が気になり、再び岐路に立ったときに何を選びたくなったかを聞く。初見の面白さと英訳の自然さは HZ-BL-018 / 020 の人による評価に残す。

## 2026-11-29 — E66　雨の晩の合図

- 本番E65の構造の道で、BからCへ入り「古い記憶を開く」「触れず、先へ」をそれぞれ選んだ。確かめる記憶は特定されず、どちらも次のDでは同じ操縦席の一文に合流した。
- Cに、子どもだった雨の晩の玄関を置いた。Bで月の割れ目を覗くか目を離すかでそこへの入り方が変わる。鍵を回すか、戸を閉めて聞くかでDの冒頭に異なる出来事が返る。Bへ戻って再訪すると、戸より先に指が合図を打つ。認識・戻り道の増減は従来どおり。初回の構造の道は深度Dまで続けて英語でも読める。
- 日英のChromiumで、深度AからB・C・Dを選択肢で通過した。日本語390×844、英語320×568でCの三択は枠内に収まった。英語のオフライン再訪で絵・合図・Dへの進行、日本語で画像取得が失敗した場合にも本文と選択が動くことを確認。生成した玄関の絵は84,486バイトのWebPで、本文には音の間隔を言葉でも残した。
- 整合性チェックは2 PASS / 0 FAIL。HZ-BL-018 / 029の初見試遊では、初めにどの動作を選びたくなったかと、引き返した人が二度目に気づいたことを聞く。面白さ・認識加点の妥当性は人の評価に残す。

## 2026-11-29 — E65　明かりを覆う零章と、選んだ道が返る結末

- 本番E60から、E61〜E64の身体・公園の場面絵、読み送り、五つの道の結末と周回の書き出しをまとめた。零章で声に答えない場合は、掌で明かりを覆い、暗がりでもう一度声を呼ぶ。机に置いたもう片方の手で木目の波を感じる場面を日英で揃えた。
- 公開前にChromiumの日本語390×844、英語320×568で初回の表紙から明かりを覆い、深度Aの二択に合流するまで操作した。E60の実ファイルを同じローカルURLでE65へ差し替える試験では、旧版で深度Bまで進んだ訪問記録と認識を保って新しいService Workerに切り替わり、次の降下で周回が一つ進んだ。
- 整合性チェックは2 PASS / 0 FAIL。実機でのPWAの手触りと、結末で自分の選択を思い出せるかは、人の試遊で確かめる。

## 2026-11-29 — E64候補　同じ結末に、公園での返事が残る

- E63の結末は、同じ道・到達条件なら公園で答えても黙っても同じだった。五つの道で一場面ずつ選び、実際に取った行為を結末の一文目に、直後の再降下では深度Aの書き出しに返した。公園で三通り、ほかの四場面で各二通り。到達条件と選択肢は従来どおり。道全体の説明は、その一節がある場合に「降下と記憶の記録」で読める。
- 日本語390×844のChromiumで、構造の道を二度、深度Ωの同じ結末まで操作した。答えた回には白い支柱を見た声が戻り、黙った回には鎖が鳴った。縁から沈み直し、それぞれの余韻が次の岐路まで届くことを確認した。
- 英語320×568では、身体の道で水が澄むのを待ち、自分で浮上を選んだ。結末の石段と、次の入口で石段に足を揃える本文を確認した。オフラインで開き直し、表紙で英語を選び直すと、保存された訪問履歴に沿う英語の一節になった。途中の検証ではService Workerの準備待ちが一度終わらず、独立したChromiumで登録・制御を確認して再試行した。実機PWAの更新は未検証。個別の行為は保存しない。初見の深度Aも、掌の震えから薄明かりの向こうへ視線が動く文章に改めた。
- 11通りの選択と日英の本文、前周より古い記憶の失効、記録の開閉に関わる描画を検査した。整合性チェックは2 PASS / 0 FAIL。ローカル候補。結末の一文で自分の選択を思い出せるかは、次の人の初見試遊に残す。

## 2026-11-29 — E63候補　公園の問いを読んでから答える

- E62を日本語390×844・視覚効果軽減で開くと、三択が揃った時点で本文欄の下端は495px、公園の問いの上端は518pxだった。「全文を表示」は無効。E63では、全文が出て読める続きがある間は同じボタンが「続きを読む」、末尾では「読み返す」になる。表示中の選択肢と保存状態を保ったまま本文を送る。
- 公園を出る三つ目の選択では、舗装に出た後で背後から砂を踏む音がする。本筋のKへ合流するとその音が止まる。寄り道の出発点と合流先は今回の降下でのみ保持する。Kと初回の八つの面の寄り道の本文・選択を英訳した。周回などで他の寄り道に入る場合は日本語が含まれる旨を示す。
- 320×568の英語では、三択の説明と翻訳の注記が高さを取り、本文欄が105pxしかなかった。三択を残し、短い縦画面だけ余白を詰めた。比較試作時は本文末尾まで6操作、採用版では2操作。各ボタンの本文が枠に収まり、44px以上の高さを保つことを検証。390×844の日本語は1操作。日英とも問いを読み、冒頭に戻って三つ目の道を選択し、寄り道からKへの合流と、次の場面への進行まで確認した。
- 1280×800では通常の文字送りを最初の場面で「全文を表示」し、構造の道を試遊。QとZで記憶の選択を見送り、核を賭ける結末まで到達した。日英のオフライン再訪では座面側の絵、鎖を聞く選択、Kへの進行を確認。整合性チェックは2 PASS / 0 FAIL。初見の人がどこで読み返すかは未評価。ローカル候補。

## 2026-11-29 — E62候補　同じ公園を、柵の外とブランコの座面から見る

- [原典の第二夜](../source/02-yoru2-GtoK.md)から深度Jのブランコを採用した。従来の再訪は同じ出来事の言い換えだった。今回は白い支柱を目印に、空の座板を見た人が次の訪問ではその座面から自分の立っていた場所を見る。問い「そっちからは、何が見える」は両方で同じ。個別の訪問集計を使うため、何周目でも初めてJに着いたら柵の外に立つ。
- 公園で声を返すと次のKで足音が返り、黙ると鎖の音だけが柵を越える。終盤で公園の記憶を選んだ時は指に残る冷たさが返る。本文・選択肢・返事は日英を用意した。
- スマホ幅のChromiumで実際の選択肢からJを訪問。日本語390×844と英語320×844で、初回は柵、次にオフラインで再読み込みして降り直すと座面になった。各回とも訪問数、絵の読込、本文、選択後のKの書き出し、背景の切り替わりを確認。最初の画面から横はみ出しはなく、320×568の文字130％・読書優先でも先へ進めた。
- 絵は表示時に読み込み、オフライン用にはPWAが任意資産として取得する。二枚は合計213,162バイト。本文だけでも視点の変化を追えるよう、白い支柱・鎖・立ち位置を記した。制作した二枚と試遊はローカル候補。二枚目を見て前の立ち位置を思い出せるかは人の試遊で確かめる。

- 1280×800の構造ルートでは、QとZで記憶の選択を見送り、核を賭ける結末まで到達した。ページ例外なし。整合性チェックは2 PASS / 0 FAIL。

<details>
<summary>二枚の原画と生成指示</summary>

- 内蔵ImageGenで[柵の外](../../assets/hazama-park-gate-e62.webp)を生成し、その一枚を参照して[座面からの眺め](../../assets/hazama-park-seat-e62.webp)を生成した。配信用は各1200×800のWebP。
- 柵の外　ゲーム『狭間』の一枚絵、横長3:2。深夜の日本の小さな無人の児童公園、雨上がり。敷地の外に立った目線。手前の腰丈の鉄柵が左右で途切れ、一本の支柱だけに白いペンキが残る。その切れ目の正面、中央の黒いゴムの一人用ブランコの座板が、二本の細い鎖に吊られ、斜めにほんの少し浮いた瞬間。人影なし。古い青灰色の遊具、濡れた土、左奥の低い集合住宅の窓ひとつに鈍い琥珀色の灯り。静かな写真映画のスチル、35mm、階調豊かな藍と銀の暗部、座板と白い支柱の縁を見分けられる露出。被写体の要点を中央の水平帯に置き、縦に切り抜いても読める構図。絵の中に文字・ロゴ・額縁・図版は入れない。
- 座面　ゲーム『狭間』の再訪シーン、横長3:2。同じ雨上がりの深夜の公園、同じ時刻。参考の写真からカメラを黒いブランコの座面に運び、そこに腰かけた一人称の目の高さで、入口へ180度振り返った完全な切り返し。主役はかつて自分が立っていた柵の切れ目。その左に同じ白く剥げた丸い鉄の支柱（向きが逆なので画面左）。近景、濡れたブランコの太い鎖が画面の左右ぎりぎりに、二本、手が届く距離の質感と大きさで写り込む。足下から正面の柵の切れ目へ濡れた砂が続く。柵の向こうは静かな日本の路地。正面にブランコも遊具も置かない。手・足・人物・人影・文字・ロゴなし。一本の白い支柱と鎖の一部が横長の中央帯で明瞭に読める。前の写真と同じ藍色の映画スチル、濡れた金属の銀の反射、抑えたアンバー。カメラは一台、画面も一枚。

</details>

## 2026-11-29 — E61候補　降りた道が、外殻で返事をする

- 72ノード・五つの幹を入口から合流点Zまで読み直した。E60の初回の身体ルートでは、Zで正解になり得たのは共通のAだけだった。水底と火の改稿は10月の別作業場所に残っており、本流E60に合わせて取り込んだ。
- 身体の五つの選択が次の場面の書き出しに返る。水底と火の絵は各場面で表示に割り当てる。Zは今回通った場所を優先し、身体・流れ・崩壊・並行には各二つの記憶と返事を用意した。現在の降下を記録する集合は零章で空にし、保存には含めない。
- Chromiumの日本語390px／英語320pxで、粒を拾う道と拾わずに待つ道から、異なる書き出しと同じ火に着いた。Zで水底の声を選び、Ωから浮上し、縁から零章へ再出発。スキップでも進行。横はみ出し・ページ例外なし。
- 全文表示時、返事が描画されても本文の下に隠れる状態を390pxで再現。選んだ直後に返事を見せ、手で読み返せば追従を解くように修正。日英とも、次の選択肢が開いた時点で返事全体が本文欄に収まった。
- 1280pxの構造ルートはQとZで記憶の選択を見送り、両方で認識値が変わらず、核を賭ける結末に到達。周回済みの検証用記録を読ませた流れ・崩壊・並行でも、今回の道の記憶を選んでΩまで到達。並行はオフラインで再読み込みしてから試遊した。
- `node scripts/hazama-check.mjs` は2 PASS / 0 FAIL。作業場所は `C:\workspace\hazama-echo-e61`。本流 `b5e4f86` を基にした未公開の候補。実機での触感と人間の初見評価は保留。
- 次は初見の人が何を覚えているかを、Zの候補を見せる前に聞く。別の道で試す案には、[第二夜の無人の公園](../source/02-yoru2-GtoK.md)がある。初回は揺れるブランコを柵の外から見る。再訪したら座面から同じ柵を見る、という視点の反転を一場面で試せる。

## 2026-11-29 — 更新途中のCSS・JS混在を起動テストで検出（HZ-BL-044）
- 旧SWの制御中に新版SWの登録が失敗した場合を検証。CSSとJSの片方だけが新版なら「再試行」で待ち、新SWが制御を引き継いだら1回リロードする。既存の起動テストでキャッシュを版付きURLごとに用意した。
- `node scripts/hazama-check.mjs` はE60で2 PASS / 0 FAIL。隔離コピーで両方のヒットを要求する判定を片方だけで許すよう変えると、従来は2 PASS / 0 FAIL、追加後は1 PASS / 1 FAIL。版クエリを無視する対照も追加後は1 PASS / 1 FAIL。
- localhostのChromium 156では合成の旧SWと実際のCache Storageを使用。E60のCSS＋E59のJS、その逆は「再試行」でランタイム起動0回。両方E60なら1回起動し、合成の訪問履歴を復元した。3条件とも操作前の保存文字列は一致。実機iPhoneのホーム画面からの更新とオフライン再起動は未確認。

## 2026-11-24 — E60候補：320px幅で英語の深度Z見出しを読みやすく改行
- 現在地見出しに `text-wrap: pretty` を指定。英語の「身体の道」では最終行の `edge` が `shell's edge` になり、行数は3行、帯の高さは49pxのまま。
- 隔離環境のChromiumで日英の「身体の道」からZへ進み、320・390・1280pxで見出しの全文と全表示ボタンを確認。横スクロールは発生せず、どちらの言語も1280pxでは1行。Enterで全文を表示するとZに留まり、選択肢からΩへ進めた。

## 2026-11-23 — E60候補：狭い画面で深度Zの現在地を最後まで表示（HZ-BL-043）
- 変更：現在地見出しの1行省略を外した。CSS/JS/SW・英語カタログ/深度データの参照と版表示を8点同期。再現手順は [Mobile width](browser-smoke-fallback.md#5-mobile-width)。
- 表示と操作：隔離したChromium 156で、E59と候補をそれぞれ日英の「身体の道」から深度Zまで操作。320px幅は日本語2行・英語3行、390pxは両方2行、ボタンとの間は12px・横溢れ0。320pxの英語のみツールバーが45→49px。1280pxでは両方1行で見出しとボタンの位置・寸法は旧版と一致。「全文を表示」をEnterで実行してもZに留まり、明示的に選ぶとΩへ進む。
- 再訪と保存：初回の身体の道から再読み込みし、再訪Aを経て「流れの道」のSへ。E59と候補で再訪Aの本文・選択肢、Sの八観の本文、同じ地点の保存文字列が一致。
- PWA：同一localhostの旧E59を制御中、CSSだけの差し替えでは再読込後も旧CSS。8点同期後は設定から1回更新してE60のSW・CSS・版表示に切替。旧キャッシュが退役し、サーバーを止めてオフライン再起動しても本文が開き、試験用の記憶は更新前後で一致。
- checks：変更前・変更後とも `node scripts/hazama-check.mjs` 2 PASS / 0 FAIL / 0 SKIP。実機・本番Pagesでの更新は未検証。HZ-BL-001/002のhuman gateは継続。

## 2026-10-24 — E59 性能レンズの客観是正（景色 4 枚の遅延読込・グリッジの背景開始・読書優先中の rAF）
- agent      : Claude Fable 5.1（実装・実走検証）＋worker(opus)×1（レンズ9: CDP tracing 実測＝E57/E58 相当の runtime）
- goal       : 実測で確定した性能の無駄を、見た目を変えずに是正する（push は号令待ち）
- shipped    :
  - `index.html`: `.hz-stage` 4 枚から `src` を外す（applyArtSet が起動直後に与える）
  - `slice.js`: Glitch.start は `paused = document.hidden` で始め、visibilitychange では timer を必ず clear してから再 schedule（背景タブ開始で連鎖 2 本・バースト/破断音が倍になっていた）／Mandala に `comfort(on)`（読書優先中は rAF を止め、OFF と可視復帰で再開）・stub にも comfort／設定の読書優先 change で `Mandala.comfort()`
  - smoke: build-consistency の E59 契約（stage の src なし・4 枚維持・applyArtSet の代入・Glitch の hidden 開始・Mandala.comfort と呼び出し）／E58 契約の stub 文言を更新／reading-settings の Mandala stub に comfort
  - docs: README 沿革 E59／BACKLOG HZ-BL-042（性能の人間判断: 入口画像の可逆 1.24MB、観測者の呼吸アニメ、曼荼羅 top の transition、slice.js preload、再訪の depths network-first、en.json の遅延、Peel の強制 reflow）／QA 正典 F69／LOOP-STATE
- checks     : `node --check` PASS／`hazama-check` 2 PASS / 0 FAIL
- verified   : ブラウザ実走（localhost:8740・SW/cache クリーン・?v=e59）＝resource timing で stage 4 枚の取得開始が 42ms（slice.js 27-31ms・depths 34-38ms の後＝起動後）、起動後の stage src は 4 枚とも正典／controller sw.js?v=e59・console error 0。読書優先中の rAF 停止は built-in browser のペインが rAF を回さない（素の rAF も 0 tick）ため実測できず、smoke 契約と静的確認に依拠。背景タブ開始の二重連鎖は worker が修正版コピーで実測（40s のバースト 16→6 回・pending 1）
- 実測の要点 : 初回 cold（gz・Pages 相当）1.6Mbps: FCP 1.0s／「沈む」2.7s／入口画像完了 8.2s、400kbps: 3.1s／10.1s／32.3s。LCP 候補はテキスト（入口画像は候補にならない）。slice.js は CSS 完了後に Low で要求される（直列）。遷移: renderNode 同期 2.9ms 中央（4x 13.1ms）・Long task 0。常駐: 零章 60s で main 2.8%・レンダラ 11.9%（音 ≈5%）、hidden で全停止。287 遷移で heap 2.3MB・timer/AudioNode/voice に増加なし。SW: core→optional の順、同 URL の二重取得 0
- backlog    : 追加 HZ-BL-042。既存 human-gate は閉じない
- next       : 号令で push（fetch→Pages→`?v=e59` 実走）。入口画像の画質と呼吸アニメは人間の判断
- blockers   : 実機（H2 の優先度・GPU・電池）での再計測は human/実機

## 2026-10-24 — E58 第3輪＝コード衛生＋独立 QA（F62〜F67・敵対的エッジ）＋文書整合（8d2edac）
- agent      : Claude Fable 5.1（マネジメント・実装・実走検証）＋worker(opus)×4（QA F62〜F67＋エッジ 16 項目の CDP 実走／性能・資源（結果待ち・別途）／docs 整合／コード衛生）
- goal       : E56/E57 を実装者と別の目で実走し、死にコード・古い記述・smoke の穴を客観に是正する（push は号令待ち→号令で push）
- shipped    :
  - 先行 commit 8d2edac（docs/smoke）: 文書ドリフト 38 件（版同期「三点」→8 点、忘却の実態、再試行の実態、構成・記憶・操作の要点・スモーク説明・script 一覧・完了済みプロンプトの注記・PWA checklist）＋build-consistency の read() を LF 正規化（autocrlf=true の新しい clone で 3 契約が FAIL していた＝CRLF 複製 175 ファイルで 2 PASS を確認）
  - `slice.js`: EdgeCard.share に処理中ガード＋直後 1.5s の cooldown・共有中（InvalidStateError）は保存へ落とさない／registerSlicePWA は navigator.serviceWorker の getter を try で確かめる（opaque origin）／曼荼羅 stub に refresh／phase-break 900→1200ms／死にコード削除（`_color`・`--reveal-ms` setProperty・enter の no-op `Glitch.start()`・`{ once: false }`・body ガード×3）／先頭説明・RANK・ECHO_BANK 見出し・detour 見出し・E55 注記・検証フック・SW 登録のコメントを現状へ
  - `slice.css`: `--reveal-ms`・`--hand-gold`・死に宣言（mandala top 118%・入口ボタンの字間/text-indent/transition・summary の outline-offset 3px・退路の text-decoration）・reduced/comfort の冗長 kill（surfaced/omega の ::after・abyss・gate-title）を削除／`.hz-edge-more` を var(--ink-dim)／先頭説明・本文コメントの位置・R5 見出し・手マーク見出しを現状へ
  - `sw.js`: 未使用の SKIP_WAITING message listener を削除／先頭説明に E56/E57 の構成
  - `index.html`: 未参照の `id="app"` を削除／OG コメントの「hero webp」→旧 hero
  - `scripts/build-consistency-smoke.mjs`: loadData の catch だけを抽出（then を含み `gb.disabled = false` が空検査だった）／`function renderEdge(`・`maybeForeignDrift(` の前方一致／ECHO_BANK 限定のキー抽出／文字数窓→関数全体 `fnSrc()`（applyArtSet の E56 部・orderedChoices の全体を検査）／重複 nonEmpty 削除／E58 契約（死にコード再混入なし・stub refresh・1200ms・edge-more の色・共有ガード・SW probe・抽出の網羅）
  - docs: README 沿革 E58／BACKLOG HZ-BL-041（衛生レンズの提案＝定数化・3 レンダラ共通化・smoke の VM 化・旧 --warn 色・Audio の shadow、独立 QA の x2＝遅い回線での偽の失敗表示）／QA 正典 F68＋F62〜F67 に独立実走の結果を併記・F62/F63/F66 の記述誤り（根拠行・cache 件数・行数）を訂正／LOOP-STATE
- checks     : `node --check` 全 PASS／`hazama-check` 2 PASS / 0 FAIL（LF 作業ツリー・CRLF 複製）
- verified   : ブラウザ実走（localhost:8740・SW/cache/保存クリーン）＝入口ボタンの字間 8.4px（削除した 0.4em は元々上書き）・mandala の top は後勝ちの値のまま・`#app` なし／phase-break: +1050ms で class あり・+1350ms でなし／結末ヒントの文字色 rgb(152,167,183)＝現在の --ink-dim／縁カード chip の連打 5→保存 1・1.5s 後の押下は通る（例外 0）／console 0。独立 QA（worker/opus・E57 凍結ビルド）: F62〜F67 6/6 pass、エッジ a〜n 13 pass・m fail（本 E で修正）、x1 fail（本 E で修正）、x2（遅い回線の偽の失敗表示→自動回復 56.7s）は設計の範囲として BACKLOG
- backlog    : 追加 HZ-BL-041。既存 human-gate は閉じない
- next       : 性能・資源レンズ（CDP tracing）の結果が戻り次第、客観分だけを次の E で。号令で push→Pages 反映→`?v=e58` 実走
- blockers   : 実 SR・実スマホ横持ち・prefers-contrast・遅い回線の実機は human-gate
- note       : 衛生レンズの削除 20 件は「参照 0（HTML/JS 文字列/smoke/docs の全数 grep）＋削除後 2 PASS」で確定したものだけ採用。到達不能分岐 6 箇所と定数の直書きは注記/提案に留めた。独立 QA の実走中に repo が動いたため（8d2edac と未 commit の E58）、worker は E57 の凍結コピー（git archive）で配信し直した＝並行作業時は worker に凍結コピーを使わせるのが安全

## 2026-10-23 — E57 第2輪レビューの是正（E56 差分の別目／depths 監査／英語試作／a11y・SR・キーボード／QA F40〜F61 実走）
- agent      : Claude Fable 5.1（マネジメント・実装・実走検証）＋worker(opus)×5（レンズ5〜8＋QA Phase2 の headless Chrome 実走）
- goal       : E56 を含む統合ビルドを別の目で再レビューし、客観・低リスクの是正だけを E57 として実装・検証する（push は号令待ち）
- shipped    :
  - `slice.js`: renderChoices＝カバー外ノードでは lead/sub を原文のまま（`Locale.covers(state.id)`）・英語時は CHOICE_VARIA を適用しない／漂着マークの「／」置換×2／入力モダリティ追従 `landFocus`（pointerdown=mouse/touch/pen で着地せず・keydown で復帰）を 3 レンダラの着地条件へ／ヒント（onboard・認識グロス）を aria-live から id＋着地先の aria-describedby へ／進行要約 `queueA11yState()` を解放タイマー内（着地の後）へ移動／文字送りの 1 字 span を点灯後と早送り時に素のテキストへ畳む／Mandala の `draw` を未計測ガード＋`refresh`（読書優先 OFF で再計測）／`clearRun()` を restart から分離し forgetAll が wipe と同期で呼ぶ／pickDetour の det_scar 優先を未見のときだけに／genBelowNode の 3 軸重複を解消／音 chip を aria-pressed→data-on／旧パスのコメント
  - `index.html`: inline boot に `disarmRetry()`（遅着 runtime の onload／cache 起動で再試行状態を解除）／音量 output を aria-hidden／`#reading-place` に role=heading aria-level=2／版 e57
  - `sw.js`: lp.html を OPTIONAL precache／HTML 分岐の入口以外は precache hit か `Response.error()`／`ensureOptional()`＝activate 後に一回・SW 再起動後の最初の fetch で `waitUntil` 再走／VERSION e57
  - `slice.css`: `@media (max-height: 520px)` で本文の高さ確保＋全体 scroll／prefers-contrast:more に `body[data-phase]` の上書き／択帯と summary の focus ring を内側（-3px）／::before 記号に代替テキスト空／`.hz-chip[data-on]`
  - `locales/en.json`: 孤児キー 9 件を削除（294→285）
  - smoke: build-consistency＝E57 契約（英語カタログの孤児/プレースホルダ/ways back、CHOICE_VARIA キー一意、着地モダリティ×3、describedby、見出し、output、chip、記号 alt、ring、低い表示、濃くの phase、Mandala、clearRun、lp precache、ensureOptional、disarmRetry、span 畳み）＋boot VM に遅着シナリオ＋E34/E25/E56 契約の更新／choice-commit＝定数をソースから抽出・landFocus 文脈・英語ケースを covered ノードへ／reading-settings＝Mandala stub
  - docs: README 沿革 E57、BACKLOG HZ-BL-037〜040（文言・設計・翻訳・a11y 設計の見送り分）、QA 正典 F64〜F67＋F40〜F61 の P2（worker/opus の headless Chrome+CDP 実走＝独立の目: 13 pass／9 human-gate（機械検証は pass）／fail 0・defect 0 を検収して記入）、LOOP-STATE
- checks     : `node --check` 全 PASS／`hazama-check` 2 PASS / 0 FAIL / 0 SKIP
- verified   : ブラウザ実走（localhost:8740・SW/cache/保存クリーン・?v=e57）＝起動 e57・static cache 23 件（lp.html あり・key-b なし）／本編見出し role=heading・音量 output aria-hidden／cycle0 A: ヒント id=hz-hint-onboard（aria-live なし）・先頭の択に aria-describedby・着地 focus／pointerdown(mouse) 後の解放では activeElement=body・keydown 後は先頭の択へ着地／音 chip data-on=true・aria-pressed なし／読書優先 ON で開始→曼荼羅 width 300（描画せず）→OFF で 508 に再計測／英語: カバー外 B・E_reso は lead/sub とも日本語（lang=ja・タグあり）、B_soma は英語、cycle3 の零章は変奏なしで原文の英訳／844×390: 本文 242px≈10 行・app scroll・横溢れなし／320×256: 本文 159px≈6 行・択に scroll で到達／文字送り後の 1 字 span 0・早送り後も 0／console 0。prefers-contrast・実 SR・旧 SW からの遅着は VM/静的契約に依拠
- backlog    : 追加 HZ-BL-037（depths の文言・データ提案: E[1]/G[1] の費用未告知、T/V の八観の前置き、ECHO_BANK.A の旧語、reborn 変奏の木目重複、「観測者が増える」表記、edge の sank/held 同一、_meta）／038（機構: エコー門の偽候補枯渇、cycle0 の J[2] 固定寄り道、C 退路の寄り道 observer 依存）／039（英語試作: 人称・訳語ゆれ・結末記録の英語欠落・chip 文言・lang 共通化・note の明記）／040（a11y 設計: locked/扉の Tab 到達・着地先を本文行へ・reveal-now の disabled 残り）。既存 human-gate は閉じない
- next       : 号令で push（fetch→採番衝突の確認→Pages 反映→`?v=e57` 実走）。次ループは QA 正典 F62〜F67 の P2 と、BACKLOG 037/039 の文言判断を人間へ
- blockers   : push は号令待ち。実 SR（VoiceOver/NVDA）・実スマホ横持ち・prefers-contrast は human-gate
- note       : agent 5/5 完走。採用 28 件／見送り（文言・設計・翻訳の判断）は BACKLOG。罠: 同じ版文字列のまま runtime を編集すると SW の exact-match cache が旧ビルドを返す＝検証前に unregister＋caches.delete＋cache:'reload' が必須（今回 1 度踏んだ）。Codex の smoke 群の vm 文脈に新しい自由変数（landFocus／Mandala）を足すのも前回と同じ

## 2026-10-23 — E56 レビュー輪の是正（変奏×後続変更／起動・PWA／選択の状態機械／CSS・性能／QA 正典）
- agent      : Claude Fable 5.1（マネジメント・実装・実走検証）＋worker(opus)×4 レンズ＋worker(sonnet)×1（QA 追補）。今回は agent 5/5 完走（前回の 529/429 は再発せず）
- goal       : E36〜E38（Claude）と E39〜E55.1（Codex）の統合ビルドを独立レビューし、客観・低リスクの是正だけを E56 として実装・検証する（push は号令待ち）
- shipped    :
  - `slice.js`: 退路の消費述語 `spends`（choose/resolveResist と同条件）で「戻り道 −1」を「効かない／尽きた」へ表示置換（C 固定文も同条件・英語は大小文字保持）／Enter・Space のキーリピート抑止（#choices・表紙・忘却 dialog）／reduced-motion の解放猶予 `REDUCED_UNLOCK_MS=300`（3 レンダラ）／descendAgain は終端ウォッシュをビート中保持し零章描画と同時に除去・descendAgain/forgetAll の遅延呼出に世代チェック／applyArtSet は可視 stage の src 差し替えをフェード後（2s・epoch）へ／maybeForeignDrift の seed に cycle≥1 の周回錨（worldSeed との XOR 相殺の是正・cycle0 不変）／NODE_VARIANTS.B[0] の旧原文由来の変奏を空に／Mandala: display:none 中の resize ガードと読書優先中の描画停止／古いコメント2件
  - `index.html`: inline boot を E56 化（protocol＋try/catch の controller 取得・runtime script の 20s 停止期限・timeout/register 失敗時は css/js の cache hit なら起動、無ければ再試行＋controllerchange 待ち続行）・版 e56
  - `sw.js`: HTML 分岐は network 応答を cache に書かず offline fallback は scope 直下のみ（`Response.error()`）／precache は `cache:"no-cache"` で再検証／install は core だけ待ち、視覚 asset は activate→claim 後に `precacheOptional()`（既存 hit は飛ばす・待たない）／未参照の `hazama-descent-key-b.webp` を precache から外し資産も削除／VERSION e56
  - `slice.css`: prefers-contrast:more の `--ink-dim` #858f9b→#b3c0cd（既定 #98a7b7 8.3:1 より薄くなっていた逆転を是正・10.9:1）／`.hz-choice:is(.locked,.ghost,.echo-skip):not(.in){opacity:0}`／`.hz-bg-descent` の transition に object-position／表紙 filter に contrast(1)（補間成立）／reduced ブロックに glitch クラス下の静止固定規則・重複/残骸の整理／`.hz-choices::before`・`.hz-strike` 除去／コメント3件を現状へ
  - `scripts/build-consistency-smoke.mjs`: 版同期の網羅（locales の ?v=・index/slice の全 ?v= 参照・RELEASE 導出式）／SW 契約（HTML 非 cache・fallback 限定・no-cache・core のみ install・optional は activate 後）／SW VM に Request 代替と optional flush・core requests の no-cache 検証／inline boot の VM 実走（11 シナリオ）／slice/css の E56 契約／E37 契約から key-b を除外・E14 forgetAll 契約を世代チェック形に
  - `scripts/choice-commit-smoke.mjs`: DEEP_LOCK/REDUCED_UNLOCK_MS/observer/returnPaths を文脈に追加・reduced の解放猶予（0→300ms）を契約化・深部ロック/残0 の zero・C 退路（日英）を追加／`scripts/entry-visual-smoke.mjs`: 文脈に artSetEpoch/REDUCED/getComputedStyle/window を追加・可視 stage の遅延差し替え（2000ms・epoch で無効化）を検証
  - docs: README 沿革 E56・構成（sw）、BACKLOG HZ-BL-034/035/036、QA 正典 F40〜F61（E39〜E55.1 追補・worker 起草を検収）＋F62/F63（E56）＋F22/F27/F37 の備考・F27 の P3/P4・既存行の根拠行番号を E56 の tree へ再対応、LOOP-STATE、PWA checklist（更新途中の offline 再起動）
- checks     : `node --check` 全 PASS／`hazama-check` 2 PASS / 0 FAIL / 0 SKIP（choice-commit・entry-visual・depth-loading ほか全 smoke PASS）
- verified   : ブラウザ実走（localhost:8740・SW/cache/保存をクリーン）＝起動 e56（controller/css/js/版表示）・static cache 22 件で `?cb=` の HTML なし／cycle0 A の扉は `.in` まで opacity 0→0.38／観測者18 の零章 retreat「戻り道は効かない」・残0「尽きた」・C 深部ロック「記憶を閉じ、引き返そうとする／戻り道は効かない。戻っても沈下は深まる」・観測者2 の C は変奏 sub の「−1」のまま（消費する）／keydown repeat（Enter/Space）は択と表紙で preventDefault、単押し・矢印・設定 select は不干渉／縁→「もう一度沈む」: +400ms は surfaced 維持・可視 stage は surfaced 1枚のみ、+1.9s で零章・entry・surfaced フェードアウト／reborn→零章で絵セットが B→A に変わる周回（cycle6）: 直後は omega-b のまま・2.3s 後に omega へ／読書優先中の resize で mandala 幅 508→508（従来は 300×dpr へ劣化）／console 0。320px・reduced-motion・旧 SW からの実 takeover は未実走（VM smoke と前回の Codex 実測に依拠）
- backlog    : 追加 HZ-BL-034（reborn 再降下の観測者持ち越し＝退路が必ず失敗する機構と C の failTo 不在の採否・human/codex）／HZ-BL-035（PWA 更新設計: SW 中身での版判定・network-first の SW 側期限・OS 軽減の matchMedia 追従・読書優先中のグリッジ音・codex）／HZ-BL-036（見た目の human-gate 群: 終端 filter が通常時より暗い・ゴースト画像が旧 hero・入口画像 1.2MB 可逆・leak 静止値・E49 A変奏 vs E55 上書き・hz-settings-hint の規則なし）。既存 human-gate は閉じない
- next       : 号令で push（fetch→採番衝突の確認→Pages 反映→`?v=e56` 実走）。次ループで QA 正典 F40〜F63 の P2 を実走
- blockers   : push は号令待ち。実スマホ（PWA 更新途中の offline・reduced-motion・ダブルタップ・キーリピート）は human-gate
- note       : レビュー所見の採否＝採用 26 件（重複所見は統合）／見送りは設計・テイスト（進行値・分岐・原文・視覚の値の変更＝不変条件の外: 観測者の持ち越し、終端 filter の値、ゴースト画像、入口画像の圧縮、reading-comfort の音、SW 中身での版判定）→ BACKLOG へ。実装の型: 変更は Python の行一致置換＋smoke 契約の同時追加＋VM 実走＋ブラウザ実走。Codex の smoke は関数を vm 文脈に抽出して走らせるため、新しい自由変数（artSetEpoch/REDUCED_UNLOCK_MS/DEEP_LOCK 等）は該当 smoke の文脈へ追加が要る

## 2026-10-25 — E57候補: 水底と火の出来事を文章・絵でつなぐ
- agent      : Codex / 単一会話・補助agentなし
- goal       : Jで粒を拾った後に契約/責任の説明へ飛ぶ箇所を、同じ場所の出来事としてつなぐ。
- prepared   : 既存E56ブランチでJ/Nの本文、J→N→Sの4応答、英語、2枚の生成画と表示を接続。
  runtime/表示/PWAをE57へ同期。以前の未commit差分を保持。未commit・未公開。
- impact     : 選択した行為を次の本文へ返し、水底と火を目で区別できる候補になった。
  画像は内蔵ImageGen、WebP計424,900 bytes。面白さ・没入感の向上は未証明。
- checks     : `hazama-check` 2 PASS / 0 FAIL / 0 SKIP、構文/diff PASS。
  E56比のJSON差分はJ/Nの本文のみ。72ノードの分岐/数値/schema、保存仕様は不変。
- browser    : E56/E57を同経路で浮上まで操作し、認識8・戻り道0・保存文字列一致。
  英語は逆側の択でJ→N→S、130%の320/390/1440pxを確認。通常profileのconsole error/warning 0。
  最終ファイルの新規contextでoffline再起動→J/N→Sと画像decodeを確認。
  別contextで2画像404を再現し、元の背景・本文・択でSへ進めることを確認。
- decision   : 比較候補として保持。小画面で絵が本文欄を埋めたため、高さ640px以下は背景だけに修正。
  読書優先・視覚効果軽減・画像失敗時の表示も調整。新しい常時動画・音・外部依存は追加しない。
  [制作指示・試遊記録](../playtest/body-water-fire-e57.md)に画像の保存先と比較条件を記録。
- backlog    : 018/032の連続体験の候補として追記。human gateは閉じない。
- next       : この区間で何を選び何が起きたかを初見で確認。S/Vに残る説明調の改稿は、その結果を見て絞る。
- blockers   : 実スマホPWA/端末負荷/聴感/英語話者/面白さ/販売品質は未判定。公開は未実施。

## 2026-10-25 — E56候補: 身体の道の選択を次の場面へつなぐ
- agent      : Codex / 単一会話・補助agentなし
- goal       : HZ-BL-018の冒頭試遊から、選んだ行為が本文へ返らない1問題を改善する。
- prepared   : `codex/body-choice-response-e56-20261025`にローカル実装。B→D→F→Jの6応答とD/Fの場面改稿、
  英語同期、表示/PWA参照E56、既存smokeへ描画・選択受け渡しの検証を追加。
  前ターンの未commitの運用整備4文書は保持。今回も未commit・未公開。
- impact     : 具体的な動作→異変→次の行為を読める候補へ。対象3場面の文字数548→525〜541、各4段落。
  面白さの向上は未証明。詳細・比較条件は[試遊記録](../playtest/body-choice-response-e56.md)。
- checks     : `hazama-check` 2 PASS / 0 FAIL / 0 SKIP、JS構文・diff check PASS。
  72ノードの本文以外のJSONはHEADと一致。6応答/文字送り4方式/再訪/別経路/非破壊/英語を検証。
- browser    : 日本語390pxで改稿前後の同経路を浮上まで操作。認識7・戻り道0・保存JSON一致。
  英語320pxで逆側の3択、文字130%の320/390/1440pxで横overflowなし。
  小画面の択は内部スクロールで全文へ到達。実機の快適さは未判定。
  ローカルE55.1→E56の記憶保持とoffline入口起動、console error/warning 0を確認。
- decision   : 比較候補として保持。数値・分岐・保存・音・CSSは維持。今回は主に全文表示で読んでおり、
  人間の初見体験・読了時間・販売品質の代替としない。
- backlog    : 018を候補検証済みに更新。既存human gateは閉じない。
- next       : 初見で選択の結果が伝わるかを確認。agent候補はJ→Nの粒子から火への場面接続を比較する。
- blockers   : 人間の初見・実スマホPWA・英語話者評価は未実施。本番反映は未実施。

## 2026-10-25 — 全作業を体験と完成への効果で選ぶ運用へ
- agent      : Codex / 単一会話
- goal       : 「やること全て、全体最適化に繋がるように」を作業選択・検証・完了判断へ反映する。
- prepared   : AGENTS / AUTONOMOUS-RUN / BACKLOG / 本ledgerを更新。
  問題の根拠→変更仮説→前後比較→採否を既存の手順に組み込み、文書や試作の数を成果にしない。
- impact     : 初回の読み・選択の体験を018中心の重点にまとめ、002/032の重複準備を避ける。
  Three.js・音・翻訳も本編への効果と依存関係で選ぶ。これは開発運用の変更で、ゲームの面白さの改善証拠ではない。
- decision   : ユーザー方針をローカルの継続ルールに反映。runtime・公開版は変更なし。
  未検証の面白さや人間の反応を断定せず、比較の結果が弱ければ修正・保留・撤回する。
- checks     : baseline・変更後とも `hazama-check` 2 PASS / 0 FAIL / 0 SKIP。`git diff --check` PASS。
- backlog    : 完了項目なし。既存のhuman gateは継続、現在の重点と次の1回を明記。
- next       : HZ-BL-018の現行冒頭を通し試遊し、最も影響の大きい1点を選んで改善候補を比較する。
- blockers   : 初見の面白さ・実機PWA・聴感・販売品質は人間未評価。今回は新たな試遊は行っていない。

## 2026-10-02 — E55.1独立レビュー通過・採用準備
- agent      : Codex / 条件を満たす依頼改善PRのmergeまでユーザー承認済み
- goal       : レビュー済み起動timeout修正だけをcommit/push/PR/mergeの条件確認へ進める。
- prepared   : `6eeaeb9cce7fe7ba61832e94d9e4eb95f133f1f9`にレビュー済み9ファイルをcommit。
  その後は文書を検証時点の記録として明示するだけで、runtimeには追加差分なし。
- review     : 独立レビューPASS。対象patch SHA256
  `d8399b93b407a6ea67014d0299e9d24c3f9802cf5e27c7c76e01d93b53716e9d`。
  5つの期限境界、実Chromiumの部分本文・遅延応答・再試行/開始連打・記憶・SW/cache/offlineを確認。
  実BFCacheの成立と実スマホ評価は証明していない。
- checks     : commit直前`hazama-check` 2 PASS / 0 FAIL / 0 SKIP、構文/差分check PASS。
  最新remote masterは`65f522d1`、他担当変更/claimなし、元masterはclean。
- deployment : 既存Pagesはlegacy/master/rootの自動配信。mergeすると既存URLが更新される。
  新hosting・設定/権限の変更・追加CIは行わない。
- next       : draft PRのHEAD・必要check/review・未解決事項を確認し、条件合格ならmergeして配信確認。
- blockers   : runtimeの未解決問題なし。実スマホ/旧版実機更新/実BFCache/販売品質のhuman gateは継続。

## 2026-10-02 — E55.1候補: 深度データの通信停止を再試行へ戻す
- agent      : Codex / 独立worktree、補助agentは読み取り調査・レビューのみ
- goal       : 売れる水準へ向けた有限な1問題修正。base `65f522d1`。
- prepared   : `codex/one-bug-20261002`で深度データ取得/JSON本文の読了に10秒期限を追加。
  既存の再試行を使い、成功/失敗とも期限を解除。E55.1へruntime/表示/PWA参照を同期。
  [再現・レビュー用メモ](../playtest/boot-data-timeout-e55-1.md)。未commit/未公開。
- checks     : baseline/修正後の`hazama-check` 2 PASS / 0 FAIL / 0 SKIP。
  新smokeは修正前にFAIL、修正後にheaders/本文待機、復旧、HTTP/通信/JSON/schema、期限解除をPASS。
  JS構文とdiff check PASS。別agentの読み取りレビューで問題なし。
- browser    : 旧実装で通信12秒保留→入口disabled/aria-busy=trueを再現。
  修正後10.008秒で再試行。ネイティブHTTP 200の部分JSON停止も10.181秒でabort→再試行。
  再試行→零章→A→身体の道、通常の零章→A→B、記憶文字列保持・周回加算・一時状態resetを確認。
  320×568/390×844/1440×900で横overflowなし。通常PWA E55.1のoffline再読み込み・再降下を確認。
- backlog    : HZ-BL-033をローカル完了。既存human gateは閉じない。
- next       : この1問題の差分を親でレビューし、採用/commit/反映を判断する。
- blockers   : 実スマホstandalone・旧E55からの実機更新・WebKit・没入感・販売品質は未判定。
  低速でも10秒を超える取得は再試行を要する。公開・push・PR・mergeは保留。

## 2026-10-01 — E55本番反映・記憶を保つE54からの更新を確認
- agent      : Codex / current task model
- goal       : マージ/本番更新を配信成功と旧版からの実ブラウザ確認まで完了する。
- shipped    : `270ba09`をmasterへfast-forward統合しpush。Pagesは同commitでbuilt、
  `2026-10-01T12:51:18Z`。本編E55と、前回未公開だった独立Three.jsの2コミットを反映。
  [公開本編](https://quietbriony.github.io/hazama/?v=e55)と
  [Three.js比較](https://quietbriony.github.io/hazama/tools/visual/station-window-three-lab.html?v=depth-20260930-1)。
- checks     : 公開E54 SWを持つ検証ブラウザ→E55 controller/CSS/JS/表示版が一致。
  記憶は文字列一致、旧Hazama cacheだけ退役、非HazamaのMusic sentinel cacheは保持。
  offline再読み込みでE55の表紙/全画像/起動準備、記憶一致を確認。
  公開の周回2の零章→Aは八観一覧なし。診断Ωに薄明かりの改稿とthreshold背景。
  `?v=e50`もHTTP 200/E55。公開Three.jsは準備完了、見なかった経路→再訪、左右キー/Home、
  390pxで横overflow/保存なし。詳細は[配信メモ](../playtest/immersion-e55.md)。
- backlog    : HZ-BL-032はE55公開済/実機待ち。031は公開独立比較で実機A/B待ち。human gateは閉じない。
- next       : スマホPWAを開き直して設定のE55を確認し、入口/再訪/Ωの没入感、景色の差、痕跡の読書を評価する。
- blockers   : 実スマホstandalone・没入感・面白さ・翻訳の自然さ・発熱・Steam販売品質は未判定。

## 2026-10-01 — E55: 没入の改稿・赤線の除去・物語に沿う背景と更新表示
- agent      : Codex / current task model
- goal       : スマホ画像の端末名、八観一覧、赤線、背景の単調さ、公開/PWAの版差を確認して改善する。
- shipped    : Ω/帰還を薄明かり・木目・部屋の音・息へ改稿。Aの8名称一覧を周回後も撤去し、
  既存の訪問集計から通った道の冷たさ/継ぎ目を返す。英語試作と案内を同期。
  赤線を本文/択に重ねず余白へ。背景は累積沈下から分離して物語の5地点で切替/視点変更し、
  深部の絵の露出と本文の暗幕を分離。幾何の線も弱めた。設定にE55表示と記憶を残す再読み込み。
  本編runtimeはE55へ同期。分岐グラフ・進行値・保存項目/形式・音は不変。
- checks     : `hazama-check` 2 PASS / 0 FAIL、JS構文・diff check PASS。
  ブラウザで初回「沈む」→零章→A。再訪Aは名称一覧なし、訪問した身体/構造の余韻を確認。
  診断で沈下上限のB/L/S/Ωを比較し、景色の進行と赤線なしを確認。
  320×568、390×844、1440×900、844×390と130%で横overflowなし、浮上/Ωの両終端表示。
  英語初回身体→Zの門→新Ω→帰還→Ω結末を操作。軽減/読書優先の背景演出停止、
  設定の再読み込みで記憶文字列が不変。独立Three.jsの再訪/左右キー/HomeとCDN遮断fallbackを再確認。
- backlog    : HZ-BL-032を実装済/human-gate待ちで追加。018の再訪Aの検証項目を現仕様へ更新。
  031は独立比較をスマホ公開する候補として維持。001/002/018/031/032はDoneにしない。
- next       : 以前のマージ/本番更新依頼と今回の更新確認依頼に基づき、レビューしたfeature branchを
  masterへ統合しPages反映を確認する。E54→E55の記憶保持/非Hazama cache保護/offlineを追記する。
- blockers   : 公開の配信確認は次項で記録。実スマホPWA・没入感・面白さ・英訳の自然さ・発熱・販売品質は未判定。

## 2026-09-30 — 奥行き試作の影の位置・覗く操作・再訪を整備

- agent      : Codex（単一会話・別task/agentなし）
- goal       : 「必要改善すすめてみて」を受け、HZ-BL-031のローカル比較候補を磨く。
- prepared   : 背景画の窓へ人影を同期、場面ごとの視点リセット、「正面へ」ボタンとHome、
  一拍遅れる影、視点に遅れて追いつく反射を追加。縦スワイプ・拡大を許可し、
  loading中と描画失敗時の操作順・10秒の読込打切りを整備。
  [比較メモ](../playtest/station-three-study-20260929.md)へ記録。
- checks     : `hazama-check` 2 PASS / 0 FAIL、JS構文・diff check PASS。
  ブラウザ320×568・390×844・1440×900・横向き844×390で両分岐と再訪を確認。
  横overflow・保存なし、正常時warning/error 0。横タッチ・縦スクロール・Home・
  正面へ戻すボタン・場面リセット・reduced-motion・読込timeout・実際のWebGL喪失を確認。
- scope      : `codex/station-three-comparison-20260929`の独立試作。本編runtime・保存・音・
  PWA・公開2D版は不変。merge/push/公開なし。
- backlog    : HZ-BL-031のagent側候補を更新。実スマホと採否のhuman gateはopen。
- next       : スマホで同じ場面をA/Bし、覗く動作が再訪の意味を強めるかを判断する。
- blockers   : 実機の発熱・タッチ感・初見の解釈・面白さは未判定。

## 2026-09-29 — 間の駅のThree.js奥行き比較をローカル試作

- agent      : Codex（単一会話・別task/agentなし）
- goal       : 公開済み2D試作に対し、同じ場面でThree.jsの視点移動が体験を良くするか試す。
- prepared   : feature branch `codex/station-three-comparison-20260929`にtools-onlyの奥行き版と
  [比較メモ](../playtest/station-three-study-20260929.md)を追加。固定CDNのThree.jsは
  この独立ページだけに読込。本編runtime・進行・保存・音・PWAは未変更。merge/push/公開なし。
- checks     : ローカルの320×568、390×844、1440×900で両分岐と再訪、左右の視点限界、
  motion停止、reduced-motion、CDN遮断・WebGL context喪失時のfallbackをブラウザ確認。
  横overflowと保存なし。
  `hazama-check`は2 PASS / 0 FAIL、JS構文・diff checkもPASS。
- finding    : 視点移動の手触りは改善。静止構図や物語は2D版を上回るとは未判定。
- backlog    : HZ-BL-031を追加。HZ-BL-030の実スマホ確認も継続。
- next       : 公開が指示されたらスマホで同一場面をA/Bし、可読性・負荷・再訪の意味で採否を決める。
- blockers   : 実スマホ評価と本編採用・Steam販売品質はhuman gate待ち。

## 2026-09-28 — 視覚試作02「間の駅」をGitHub Pagesに公開

- agent      : Codex（単一会話・別task/agentなし）
- goal       : ユーザーの「公開して」に応え、前sessionの独立試作を既存Pagesでスマホ試遊可能にする。
- shipped    : `ce73bd0`で試作をmasterへ統合、`6437747`でCSS/JSに版番号を付け、
  [公開ページ](https://quietbriony.github.io/hazama/tools/visual/station-window-lab.html?v=station-20260928-1)と関連文書を更新。
  既存GitHub Pages以外のhosting、本編runtime・進行・保存・音・PWA設定は変更していない。
- checks     : commit前の`hazama-check` 2 PASS / 0 FAIL、JS構文、staged diff check PASS。
- published  : GitHub Pagesの`6437747` buildが`built`。公開HTML/CSS/JS/背景/アイコンはすべてHTTP 200。
  公開390×844で「見る」「見ない」の両分岐から再訪まで操作し、画像変化を目視。
  横overflowなし、`localStorage.length=0`、browser warning/error 0。
- backlog    : HZ-BL-030は公開試作まで実施。実スマホの視認性・動き・作品全体への採否はhuman gate待ち。
- next       : スマホで実際に触り、選択後の変化が伝わるかとグリッチの強さを判断する。
- blockers   : 人間の体感確認と本編採用判断は未実施。Steam販売品質の認定ではない。

## 2026-09-28 — 雨の駅と同じ窓の再訪をtools-onlyで視覚試作

- agent      : Codex（単一会話・別task/agentなし）
- goal       : ユーザーのHD-2D/雨の駅の画像相談を、Hazamaらしい選択と再訪を持つ小さな操作場面で試す。
- prepared   : ImageGen原画にCSSの窓・雨・影・曇り・有限グリッチを重ね、
  「見る／見ない」から異なる同じ窓への再訪に進む独立ページを`tools/visual/`に追加。
  本編runtime・進行・保存・音・PWAは未変更。公開・commit・pushはしていない。
- checks     : `hazama-check` 2 PASS / 0 FAIL、JS構文、320×568・390×844・1440×900のブラウザ操作と視覚確認。
  両分岐の再訪、320px横overflowなし、保存なし、motion toggleとreduced-motion初期設定を確認。
- backlog    : HZ-BL-030を追加。人間の端末試遊と本編採否は未判定。
- next       : 実スマホで初見の視認性・分岐差・グリッチの強さを見てから、必要なら本編の小場面として再設計する。
- blockers   : スマホ公開は今回の指示に含まれず、実機体感・販売品質のhuman gateは未通過。

## 2026-09-27 — E54公開：構造の道の選択文と退路の視認性

- agent      : Codex（単一会話・別task/agentなし）
- goal       : ローカルE54をレビューし、masterへマージして本番配信を確認する。
- shipped    : `8d250cf`を`codex/structure-opening-e54`からmasterへfast-forward mergeし、origin/masterへpush。
  B/C/Dの軽い択、Cの退路0本時の案内、押せる退路の視認性を公開。行き先・数値・保存・音は不変。
- checks     : commit前の`hazama-check` 2 PASS / 0 FAIL、`node --check slice.js`、staged diff check PASS。
- published  : GitHub Pagesの`8d250cf` buildが`built`。公開HTML/CSS/JS/SW/データのE54配信を確認。
  320pxの独立ブラウザで零章→A→B→C→Dを操作し、新しいB/C/D副文、軽い択後の戻り道4本・認識1/6、
  横overflowなし、warning/errorなしを確認。Cの退路0本は前sessionのローカル試遊とsmokeで確認。
- backlog    : HZ-BL-018の公開候補を前進。HZ-BL-029の反復加点と人間の初見評価は未完了。
- next       : 初見5〜10人で、選択の代償・再訪の発見・浮上の意味を確認する。
- blockers   : 実スマホの手触り、PWA install/offline、面白さ、英訳の自然さ、Steam販売品質は人間の確認待ち。

## 2026-09-27 — E54候補：構造の道の軽い択を場面と代償に合わせる

- agent      : Codex（単一会話・別task/agentなし）
- goal       : HZ-BL-018の構造ルート初回を公開E53で試し、選択前の情報が不足する箇所を狭く整える。
- finding    : B/C/Dの深い択は戻り道−1を示すが、同じ次ノードへ進む軽い択は「沈む」だけ。
  B/Cの軽い択を選んでも戻り道4本・認識1/6が維持された。Cの退路0本時の固定文も「戻れる」と誤案内する。
  320pxでは押せる「重い退路」がopacity0.55と暗い文字で、ロックされた択のように見えた。
- prepared   : B/C/Dの軽い択とB/D周回文を場面固有の副文＋「戻り道は減らない」に変更。
  Cで退路0本の時だけ、選択前の文を「引き返そうとする／戻っても沈下は深まる」に切り替える。
  押せる退路は透明度を落とさず、打ち消し線と点線枠で重さを残しつつ文字を明るくした。
  `docs/playtest/structure-opening-e54.md`に試遊仮説と確認項目を記録。進行・保存・音は不変。
- checks     : `hazama-check` 2 PASS / 0 FAIL。B/C/Dの費用と周回文、Cの退路0本/残あり表示を検査。
- browser    : ローカルE54を320×568で零章→A→B→C→D→Eと軽い択で操作。
  戻り道4本・認識1/6維持、横overflowなし、warning/errorなし。390×844でもDの二択を目視。
  別セッションでB↔Cを往復し、退路0本時の新しい案内と選択後のBへの遷移・0本維持を確認。
  320pxで退路の修正前後を比較し、押せる択のopacity0.55→1、暗い文字→通常の文字色、横overflowなしを確認。
- finding    : 同じB↔Cの0本ループで、Bの深い択を再び選ぶと認識3/6→4/6。
  E3の毎回加点と整合するが、意味のある再訪か閾値稼ぎかは人間の体感で未判定。
- backlog    : HZ-BL-018のagent側候補を進め、HZ-BL-029を追加。両方のhuman gateは維持。
- next       : 初見の人に構造・身体それぞれの択の手応え、費用表記の量、浮上の理解を聞く。
- blockers   : E54はローカル・未公開。反復加点の採否、実スマホ、人間の面白さ、Steam販売品質は未判定。

## 2026-09-27 — E53公開：公平な選択と身体の道の場面化

- agent      : Codex（単一会話・別task/agentなし）
- goal       : E52/E53のローカル候補を最終確認し、masterへ統合して本番を更新する。
- shipped   : `c12a8d5`をfeature branchからmasterへfast-forward mergeし、origin/masterへpush。
  全候補が見えてから選べるようにしたE52、身体の道の場面と軽い択の費用表示を整えたE53を公開。
  戻り道0本の重い択で誤った「−1」を表示しない日英の表示補正を追加。進行・保存・音は不変。
- checks    : `hazama-check` 2 PASS / 0 FAIL、`node --check slice.js`、staged diff check PASS。
  Playwrightの独立セッションでローカル390pxのB→D→F→J→Nを通し、戻り道0本・認識4/6で
  「戻り道は尽きた」/「戻り道は減らない」の択、横overflowなし、warning/errorなしを確認。
- published : GitHub Pagesの`c12a8d5` buildが`built`。公開390pxでCSS/JS/SWがe53、
  Bの新本文・軽い択・英語カタログを取得できた。新規試遊でA訪問を保存し、reload後の再訪表紙を確認。
- backlog   : HZ-BL-018のagent側の整備のみ。人間の初見試遊・実スマホ体感・英語の自然さ・販売品質は未判定。
- next      : E53の初見5〜10人試遊で二択の待ち感、身体の道の能動感、B/Nの異変、浮上の意味を聞く。
- blockers  : Steam提出用実行ファイルと人間の販売品質判定はまだない。旧E51 SWからの更新は今回の独立ブラウザで直接再現していない。

## 2026-09-27 — E53候補：身体の道を場面と選択の手応えから磨く

- agent      : Codex（単一会話・別task/agentなし）
- goal       : HZ-BL-018の通し試遊で残った、身体ルートの「ただ沈む」反復と選択結果の見えにくさを狭く改める。
- prepared   : Bの床板と胸、Nの署名と息づかいへ各1行を場面化。B/D/F/J/N/S/V/Yの軽い選択に
  場面固有の短い副文と「戻り道は減らない」を付けた。英語試作の本文・択も同期。
  E52の選択公平性を維持してE53へversion同期。進行値/分岐/保存/音は不変。
- checks     : `hazama-check` 2 PASS / 0 FAIL / 0 SKIP。翻訳対象と8択のコスト表示を実データで照合。
- browser    : 日本語の身体B→D→F→J→Nを操作し、軽い選択で戻り道5本維持、重い選択で4本・認識1/6。
  E53のBを日本語390px、英語390/320pxで目視し、横overflowなし、warning/errorなし。
  ローカルE52→E53の入口更新後も再訪の表紙が表示された。実スマホ・人間の面白さは未確認。
- backlog    : HZ-BL-018のagent側候補を進めた。human gateは維持。
- next       : 初見の人に選択の待ち感、身体の道の能動感、B/Nの異変、浮上の理解を聞く。
- blockers   : E53は未公開のローカル候補。Steam販売品質と英語の自然さは未判定。

## 2026-09-27 — E52候補：通し試遊から、選択の早押し偏りを解消

- agent      : Codex（単一会話・別task/agentなし）
- goal       : 公開E51を遊ぶ人の順序で通し、初見の選択を歪める箇所を狭く直す。
- finding    : 零章→伏せる→A→身体B/D/F/J/N/S/V/Y/Z→記憶の問い→Ω→零章（再）→浮上を操作。
  通常・記憶・終端で先頭の択だけ先に有効になり、後の候補が見えないうちに選べた。
- prepared   : E52ローカル候補で全候補のフェード後に押せる択を同時解放。鍵は従来どおりロック。
  `scripts/choice-commit-smoke.mjs`を早押し・古い画面の回帰試験へ更新。
  試遊記録は`docs/playtest/choice-fairness-e52.md`。本文/分岐/数値/保存/音は不変。
- checks     : `hazama-check` 2 PASS / 0 FAIL / 0 SKIP、JS構文PASS。
- browser    : ローカルE52の零章→伏せる→A→身体Bを390×844で再試遊。
  Aの両択を同時に押せる状態と後発の身体ルート遷移を確認。320×568のBも目視。
  横overflowなし、warning/errorなし。
  実スマホ、人間の読書時間・面白さは未確認。
- backlog    : HZ-BL-018のagent側操作確認を追加。human gateは維持。
- next       : 初見の人に二択が揃う間を見てもらい、待ち感・身体ルートの能動感・浮上の理解を聞く。
- blockers   : E52は未公開のローカル候補。Steam品質・実機体感は未判定。

## 2026-09-27 — E51公開：入口の言語案内を整理し、Steam包装の境界を明文化

- agent      : Codex（単一会話・別task/agentなし）
- goal       : 販売に向けた初見の入口を整え、Web本体を保ったSteam版の構成を示す。
- shipped    : commit `6c7bdd9`をfeature branchでreview後masterへFF/push。Pages run `36264383648`成功。
  日本語表紙の英語試作注意を隠し、英語選択・英語catalog失敗では表示。非HTTP(S)ではPWA登録を行わない。
  `docs/playtest/steam-desktop-plan-e51.md`で別包装・保存分離・実機/人間のgateを記録。
- checks     : hazama-check 2 PASS / 0 FAIL、差分check PASS。公開のindex/CSS/runtime/SW/本文/英語catalogは
  HTTP 200、commitのblobとbyte一致。公開390pxで日本語表紙、offline reload後の英語案内表示を確認。
  controller/cacheはE51、console error/warning 0。
- browser    : ローカル320×568/390×844の日本語・英語表紙を目視。320pxでも「沈む」が画面内にあり、
  日本語で零章へ起動。画像は`output/playwright/entry-e51-*.png`（git対象外）。実スマホは未確認。
- backlog    : HZ-BL-018の入口改善を進めたがhuman gateを維持。Steam包装は設計のみでEXE未作成。
- next       : 初見5〜10人と英語話者の試遊を集め、面白さ・意味理解を確認して有料版の範囲を決める。
- blockers   : Steam販売品質、PC実行ファイル、実機の音・PWA体感は未検証。Steam操作/支払/提出なし。

## 2026-09-27 — E50公開：一語の表紙タイトルと旧版からの更新を確認
- agent      : Codex（単一会話・別task/agentなし）
- goal       : 新しい表紙タイトルを既存Pagesへ反映し、スマホで見られる状態にする。
- shipped    : runtime commit `4122e35`をmasterへFF/push。Pages run `36262946259` / deployment `6682678314`成功。
  README・試遊手順を現行E50へ同期。
- checks     : hazama-check 2 PASS / 0 FAIL。公開のindex/CSS/runtime/SW/本文/英語6ファイルはHTTP 200で
  commitとbyte一致。旧版E49からの更新でCSS/JS/controllerがE50になり、Hazama cacheもE50へ移行。
- browser    : 実際にE49の身体ルートへ進めた隔離profileからE50を開き、`hazama_spiral_v1`が文字列で完全一致。
  可視h1は1つの`HAZAMA`、console error/warning 0。オフライン再読み込み後も入口が操作可能で記憶一致。
  ローカルの小画面画像は`output/playwright/title-e50-*.png`。実スマホの見た目は人間の確認待ち。
- backlog    : HZ-BL-018の表紙整備と配信を完了。人間の初見/再訪評価は継続。
- next       : 初見の人に表紙から数分遊んでもらい、タイトルの印象と物語へ入れたかを聞く。
- blockers   : 配信のblockerなし。Steamで売れる品質や実機の体感は未判定。

## 2026-09-27 — E50候補：表紙タイトルを一語の見出しへ
- agent      : Codex（単一会話・別task/agentなし）
- goal       : 「タイトルもっとかっこよく、シンプルに」を受け、HZ-BL-018の表紙印象を整える。
- baseline   : master 4e897b7・clean。hazama-check 2 PASS / 0 FAIL。
- shipped    : `HAZAMA`を唯一の可視h1へ変更。タイトルの赤/シアン複製と揺れを外し、大きさ/字間を調整。
  index/CSS/runtime/SWの参照をE50へ揃え、旧タイトル構造に固定された整合チェックを更新。
- browser    : ローカル隔離Chromiumで320×740、390×844、1280×800、320×568の表紙を目視。
  320×568でも表紙のボタンまで収まり、横overflowなし。英語表紙も同幅で確認。console error/warning 0。
  画像は`output/playwright/title-e50-*.png`（git対象外）。実スマホ端末での評価ではない。
- scope      : 表紙の一語とCSS、version、既存整合チェック。進行/本文/音/保存に変更なし。
- next       : 最終check・review後、既存Pagesへ反映して実配信と旧版更新を確認。
- blockers   : 人間の初見での印象評価は未取得。公開前候補として記録。

## 2026-09-26 — E49公開完了：冒頭・旧版更新・記憶保持・公開の初回/再訪を確認
- agent      : Codex（単一会話・別task/agentなし）
- goal       : ユーザーの公開指示に従い、HZ-BL-018/020のE49候補と比較ページ引用同期を既存Pagesへ配信する。
- shipped    : runtime f08c9f0をmasterへFF/push。Pages run 36217076366 / deployment 6674495802 success。
  本編E49とscene-20260923-1を公開。README・BACKLOG・実施手順・候補記録を現在の公開状態へ同期。
- checks     : commit前hazama-check 2 PASS / 0 FAIL / 0 SKIP、JS構文/差分check PASS。
  公開の本編6＋比較関連7ファイルでHTTP 200・MIME・commitとのbyte一致を確認。
- browser    : 公開E48でUIから身体の道→浮上を終えたprofileをE49へ更新。CSS/JS/controller E49、
  hazama_spiral_v1文字列が完全一致。offline reloadで表紙操作可能・記憶一致、Hazama cacheはE49。
  公開英語320pxで零章→伏せる→A4段落→身体B、本文fallback/横overflowなし。
  公開日本語390pxで再降下→伏せる→A、周回1/訪問2と八観8行を確認。比較ページは新A引用を表示。
  console error/warning 0。目視用画面はoutput/playwright/e49-release/。操作確認は音off。
- scope      : 進行数値/保存/本編の音/ビジュアルは不変。公開は既存Pagesのみ、Steam提出なし。
- backlog    : HZ-BL-018/020の配信・整備を完了。human gate自体は閉じない。
- next       : 公開E49を未説明の初見者へ渡し、異変の理解・選択結果・再訪の発見を確認する。
- blockers   : 公開作業のblockerなし。初見の面白さ/実機の聴感/英語自然さ/販売品質は人間の結果待ち。

## 2026-09-26 — E49公開準備：現行差分を再確認し、旧版の更新試験を用意
- agent      : Codex（単一会話・別task/agentなし）
- goal       : 「整備磨き回して、公開お願いよ」を受け、HZ-BL-018/020のE49整備を既存Pagesへ反映する。
- baseline   : feature branch上の既存E49差分を保持。origin/masterはe41540d、Pagesの配信元はmasterのroot。
- review     : 本文・表示だけの周回変奏・英語試作・tools-only引用・version・試遊資料を同じ会話内でdiff review。
  route/進行数値/保存schema/音の作曲に変更なし。新hostingやActionsなし。
- browser    : 390px隔離Chromiumの零章→伏せる→A→構造Bで本文/戻り道4本/初回A4段落を確認。
  横overflowとconsole error/warningは0。画面はoutput/playwright/e49-release/local-a-390.png。
  検証scriptは転換途中を読まないよう選択肢の準備完了を待つ。公開E48の身体ルート→浮上で更新用の記憶も用意。
- checks     : baseline hazama-check 2 PASS / 0 FAIL / 0 SKIP。diff check PASS。
- next       : 必須check後にcommit/FF/push。公開配信と旧版→E49の記憶保持を確認し、完了記録を別途追記する。
- blockers   : 人間の初見/再訪/英語自然さ/実スマホの聴感は未取得。human gateは維持。

## 2026-09-26 — E49整備：再訪の選択と本文の矛盾、古い試遊版表記を修正
- agent      : Codex（単一会話・別task/agentなし）
- goal       : 「整備回して」を受け、HZ-BL-018のE49候補を再点検し、試遊に持ち出す際の不整合を直す。
- baseline   : `codex/hazama-e49-opening-hook`、前回E49の未commit差分を保持。hazama-check 2 PASS / 0 FAIL。
- finding    : 再訪の抽選は原文にも戻るため、傾聴を選んだ後に「『誰だ』と口にすると」が出る。
  cycle=10/A訪問11回など、cycle=1〜64・訪問=cycle+1で5通りを再現。伏せた画面の反射描写も残存。
  参加者用案内と実施側の版表記はE44だったが、公開HTMLのCSS/JS/SWはE48。
- shipped    : Aの原文を発話/傾聴の両方につながる反応へ改め、英訳と比較ページ引用を同期。
  zero_holdの変奏を木目の動きで統一。参加者案内を共通化し、実施側で実際の配信版を添える手順へ更新。
  E49の記録・BACKLOGを追記。未公開候補のversionはE49のまま。commit/push/公開なし。
- checks     : 本番の表示関数/乱数/選択文抽選を取り出した一時診断1,040通りでPASS。
  傾聴304通り、A全4候補/zero_hold全3候補を確認。初回Aの4段落/英訳、再訪Aの八観8行、
  決定論、元データ/進行状態/選択肢の非変更を確認。hazama-check 2 PASS / 0 FAIL、構文/diff check PASS。
- browser    : このsessionでは再試遊なし。9月23日の実画面結果と今回のコード診断を区別する。
- backlog    : HZ-BL-018の整備を1段完了。HZ-BL-020の公開試作と未公開E49を区別。human gateは継続。
- next       : E49を試遊対象として配信した後、初見の引き込み/選択結果の理解/再訪の発見を人間に確認する。
- blockers   : 整備は完了。人間の試遊結果は未取得、公開ページはE48のまま。

## 2026-09-23 — E49：零章からAの異変→選択→反応を先に読む（未公開）
- agent      : Codex（単一会話・別task/agentなし）
- goal       : 初見に入りやすいノベルの冒頭として、具体的な異変と選択直後の反応を既存の零章〜A〜Bへ接続する。
- baseline   : master / e41540d・clean。branch `codex/hazama-e49-opening-hook`、commit/push/公開なし。
- shipped    : 零章の消える一行と首の後ろの声、伏せる選択後の机の木目、応えた直後の一度の振動、
  Aの月/冷たさ→構造/身体の二つの降り方、構造Bのなぞった線を本文に反映。
  A初回だけ八観8行を表示せず、再訪で名称を見せる。入口/選択の周回文言も新しい異変へ揃える。
  零章の退避は実際に戻り道5→4なので、初回/再訪の選択文と専用の短い反応を一致させた。
  英語試作は新しい初回身体ルートを訳し、既存の二人称と統一。tools-onlyの音比較A抜粋は初回Aに同期。
  runtime参照/PWAをE49へ同期し、README・初見手順・比較ページ記録・E49記録を更新。
- checks     : `node scripts/hazama-check.mjs` 2 PASS / 0 FAIL / 0 SKIP、`node --check slice.js`、
  `git diff --check` PASS。HEADとのJSON比較で全72ノードの構成/行き先/数値・choice機構が不変。
  scene-response smokeは新抜粋と一致、比較音の固定スコア/本編E44音snapshotは不変。
- browser    : Playwright CLI隔離Chromium。390pxで零章→伏せる→A→構造B、
  UI経由で構造の長い道を浮上終端まで進め、再降下Aに八観8行と周回の記憶が出ることを確認。
  別profileの320pxで日本語標準文字送りの零章、英語全文表示の零章→伏せる→A→身体Bを確認。
  伏せる直後に戻り道5→4、構造選択で4→3。比較音ページの新A抜粋、320px横overflowなし。
  画面4枚を`output/playwright/e49/`に保存して目視。各隔離profileのconsole error/warning 0。
- scope      : 本文/表示だけの周回変奏/翻訳/比較用引用。route、72ノード、保存、音の作曲・進行数値は不変。
  PC上の小画面再現と無音での操作検証であり、実スマホの読み味・聴感・Steam販売品質は未判定。
- backlog    : HZ-BL-018をE49候補の初見/再訪評価待ちとして継続。HZ-BL-020等のhuman gateも維持。
- next       : 未説明の5〜10人に最初の3分の引き込み/選択結果の理解と再訪Aの八観を確認。
  本編公開は別途明示されたときだけ行い、その後スマホ実機で確認する。
- blockers   : agent実装・局所検証は完了。公開E48は変更していない。人間の初見・再訪・英語自然さは未取得。

## 2026-09-23 — E48を公開し、旧版更新・記憶保持・公開の結末操作を確認
- agent      : Codex（単一会話・別task/agentなし）
- goal       : 本編のスマホ公開版への反映に対する「お願い」を受け、既存PagesへE48を公開する。
- shipped    : 実装`b8bf1cf67c17bab90b7553049111182eed0df091`をfeature branchでcommitし、masterへfast-forward・通常push。
  Pages deployment `6602833812`が同SHAでsuccess。入口: https://quietbriony.github.io/hazama/?v=e48
  README/再現記録/BACKLOGを公開済みへ更新。ホスト・公開設定・workflow・依存は追加/変更しない。
- checks     : commit前hazama-check 2 PASS / 0 FAIL / 0 SKIP、staged diff check PASS。
  公開9資産（HTML/JS/CSS/SW/深度JSON/英語JSON/manifest/入口画像/記録）はHTTP200・MIME・commitの全byte一致。
  baselineからCSS/物語/locale/画像/manifestに差分なし。音/進行/保存の実装も変更しない。
- browser    : Playwright CLIの隔離Chrome。公開E47で作った記憶を保ち、SW/CSS/JSをE48へ更新。
  表紙320/390/1440pxの横overflowなし、cache済みoffline reloadの入口/開始を確認。
  新規profileで公開の身体→浮上へ自然到達し、見えない両ボタンの実座標clickを遮断、200/360ms境界をPASS。
  320px/文字130%/読書優先、忘却のEscape/記憶を残すの取消、再降下連打を再確認。
  記憶保持/focus復帰、周回0→1・zero訪問1→2だけ増加。両profileのconsole error/warning 0。
  公開画面5枚を保存して目視、ローカル証跡は`output/playwright/e48-public/`。
- scope      : 本文一括表示・音offの操作検証。実スマホ/Safari・PWA実機・間合い/聴感/販売品質は未検証。
  ローカルの通常/軽減確認と公開の配信/操作確認を、人間の体感判断と混同しない。
- backlog    : HZ-BL-028をDoneへ。HZ-BL-018/020/001/002等のhuman gateは維持。
- next       : 公開E48の実スマホ確認と既存初見テスト。追加の演出/音/数値変更はこの公開作業に含めない。
- blockers   : 配信とagent検証は完了。実機の読みやすさ・動き・聴感のhuman確認は残る。

## 2026-09-23 — E48：結末の表示前入力を実画面で再現し、狭く修正（未公開）
- agent      : Codex（単一会話・別task/agentなし）
- goal       : 隔離ブラウザ使用への「進めて」を受け、結末の誤入力を再現・修正して回帰確認する。
- baseline   : d128091、前回調査のdocs差分のみ。branch `codex/hazama-e48-ending-input`。
- finding    : E47の身体→浮上を自然操作で辿り、結末ボタンの生成直後を時計で停止。
  opacity 0・disabled=falseの再降下へ実座標clickし、出現200msより前に再降下の文へ進むことを確認。
- shipped    : renderEdgeChoicesの初期disabledと出現コールバックの有効化の2行で保護。
  既存の世代/所属チェックを維持。runtime参照/SWをE48同期、README/再現記録を更新。
  物語/ルート/数値/保存/音/画像/CSS/公開設定は変えない。commit/push/公開なし。
- checks     : 追加smokeが修正前にFAILすることを確認後、修正後hazama-check 2 PASS / 0 FAIL / 0 SKIP。
  通常/エコー/結末の表示前入力、200/360ms境界、確定後の古い出現タイマー、既存の連打/忘却取消をPASS。
  slice.js/sw.js/choice-commit-smoke.mjsの構文、git diff check PASS。
- browser    : Playwright CLIの隔離Chrome。新規profileで身体→通常浮上と軽減時のΩ結末へ自然到達。
  E48の見えない両ボタンへのclickは動作/確認画面/保存変化なし。表示後の操作/focusは正常。
  320×568・文字130%/読書優先、390pxで横overflowなし。本文末へkeyboard scroll可能。
  忘却のEscape/記憶を残すの取消で保存維持・focus復帰、再降下double clickは周回/zero訪問が1回だけ増加。
  E47→E48のSW/CSS/JS更新・記憶維持、cache済みoffline reloadの入口/開始を確認。通常/軽減のconsole error/warning 0。
  QAの初周文言待機が周回変奏でtimeoutしたためselectorを修正、保存増分を独立確認し軽減側でも再検証。
  12枚の画面を保存して目視。記録は`docs/playtest/ending-choice-preappearance-e47.md`、ローカル証跡は`output/playwright/e48/`。
- scope      : 本文一括表示・音offによる操作検証。初見の間合い/音/実iPhone/Safari/PWA実機/英語再試遊は未検証。
  実画面に基づいて入力保護だけに絞った監査であり、人間の体感やSteam品質の認定ではない。
- backlog    : HZ-BL-028をready（実装・agent検証済/公開承認待ち）へ。既存human gateは維持。
- next       : 明示承認後、既存Pagesの本編へE48を反映し配信と旧版更新を確認する。
- blockers   : ローカル修正は完了。このsessionでは公開E47を変更していない。

## 2026-09-23 — Advisor確認：結末の表示前入力をコードで再現、画面確認は保留
- agent      : Codex（単一会話・別task/agentなし）
- goal       : 演出の追加より先に、入口→降下→選択→余韻の弱い箇所を根拠から絞る。
- baseline   : master / d128091・clean。hazama-check 2 PASS / 0 FAIL / 0 SKIP。
- finding    : 結末の2択だけ初期disabledがなく、.in前にclickを受ける。
  既存choice-commit harnessとproduction rendererを無変更で読み、通常/エコー門は発火0、
  結末は140msで再降下確定、忘却は確認画面を開くことを再現。確認なしの記憶消去はない。
- shipped    : `docs/playtest/ending-choice-preappearance-e47.md`に再現・制限・受け入れ条件を記録。
  runtime/物語/数値/音/保存/バージョンは無変更。commit/push/公開なし。
- browser    : 現接続で内蔵Browser/Chromeとも利用不可。Product Design auditの実画面評価は保留。
  スクリーンショット・降下ループ・mobile widthはこのsessionでは未検証。
  Playwright隔離ブラウザの使用確認を提示し、返答前の起動はしない。
- backlog    : HZ-BL-028を追加。既存の初見/実機/聴感/販売品質human gateは閉じない。
- next       : ブラウザ使用の回答後、表示前入力と自然な結末到達を確認して狭く修正する。
- blockers   : 利用できる画面確認手段がない。コード再現を人間の体感や実画面の検証と混同しない。

## 2026-09-20 — E47の新しい入口を公開し、旧版更新と公開降下ループを確認
- agent      : Codex（単一会話・別task/agentなし）
- goal       : 候補01への入れ替えを、スマホで動く本編の公開確認まで完了する。
- shipped    : 実装`f2ecba2a70709e156ef7b6b4113f864980599dfe`をmasterへfast-forward・通常push。
  Pages deployment `35494287902`は同SHAでsuccess。入口: https://quietbriony.github.io/hazama/?v=e47
- checks     : commit前hazama-check 2 PASS / 0 FAIL / 0 SKIP、構文/staged diff check PASS。
  公開18資産（本編6・新画像1・従来深度画像8・実装記録1・比較ページ/説明2）はHTTP200/MIME/内容一致。
  新画像hashはlossless形式変換時と同一。旧画像群・物語・locale・Audio/choose/resolveResist/renderNodeは維持。
- browser    : 公開E46のSWと旧keyを事前にcacheした隔離ブラウザからE47へ更新。
  新しいSW/CSS/入口画像・表紙無音を確認。公開320/390/1440pxの表紙/英語表紙、有限cameraの実進行と終端、
  hidden/pagehide模擬のpause/resume、読書優先/OS reduceで静止、黒帯なしを確認して画面を目視。
  通常の構造→Ω（C→B抗い/再訪）、全4phase、読書130%/comfortの320px、保存/reload/新入口のcached offlineをPASS。
  エラー0、AudioはQA出力先だけ無音化。終了時Contextをcloseし、offline入口の自動再生なし。
- scope      : 本編入口/視覚とversion更新。進行/保存/音/公開設定は変更しない。新hosting/workflow/依存なし。
  Codexへの本編表示要求はqueuedであり、ユーザーのスマホで実際に開いたとは扱わない。
- backlog    : HZ-BL-027を入口採用・本編公開済/実機確認待ちへ。human gateは未完了。
- next       : 実スマホで「沈む気配はあるが酔わないか」「本文が読めるか」を確認して微調整する。
- blockers   : 配信とagent検証は完了。実iPhone/Safari・PWA実機・動きの体感・販売品質は未検証。

## 2026-09-20 — E47・候補01を入口へ採用し、有限の沈降カメラを追加
- agent      : Codex（単一会話・別task/agentなし）
- goal       : 「とりあえず入れ替えたら／動きはいらない？」へ、選んだ画像と控えめな動きを本編に反映する。
- baseline   : master / 945468d・clean。branch `codex/hazama-e47-entry-art`で実装し、同一会話で差分review。
- shipped    : 原画からlossless WebPへ形式変換した`assets/hazama-descent-entry-e47.webp`を入口へ採用。
  PNGとRGB全画素一致、1536×1024・1,235,594 bytes（元から約32.5%減）。原画/旧key/比較PNGは保持。
  入口を全周回で共通化し、深度/終端4枚とセットBの変奏は維持。crop35%と表紙露出/文字色を調整。
  画像だけの外側cameraで36秒・1回・1.8%拡大/0.65%上移動、終了位置で静まる。JS timer追加なし。
  視覚効果軽減/読書優先は静止、hidden/pagehideでpause・visible/pageshowでresume。
  表紙背後の空の選択肢の黒帯を隠し、320pxで発見したtitle横overflowを字間/サイズで修正。
  README/比較ページを採用済みへ更新、`docs/playtest/visual-entry-e47.md`へ意図/出典/限界を記録。
- checks     : hazama-check 2 PASS / 0 FAIL / 0 SKIP、構文/diff check PASS。
  新しいentry-visual smokeで実picker/周回/入口固定/4枚変奏/有限motion/停止/CSS/画像/precacheを確認。
  choose/resolveResist/renderNode/Audioは改行正規化後baselineと一致。物語/locale/manifestは差分なし。
- browser    : PlaywrightスキルCLI/Chromium。320/390/1440pxと英語表紙、読書130%/comfortの横overflowなし。
  CSS animationの実時間進行、終端時刻へのseekでfinished、hidden/pagehide模擬のpause/resume、
  OS reduceと読書優先でanimationなし、表紙の空帯なし、開始後UI復帰、画像decodeを検証。画面を目視。
  通常の構造→Ω（C→B抗い/再訪を含む）でsurface/drift/deep/bottomと終端背景を確認。
  英語の身体→浮上をreduceで確認。保存/reload/キャッシュ済みofflineの新入口・自動再生なし・エラー0。
  音はQAの出力先だけ無音化し、製品Audioを変更しない。英語QA終了時は全Context closed。
- scope      : 入口画像/視覚/検証/docs/versionのみ。深度原典・分岐・数値・保存・音・外部runtimeは不変。
  HTML/CSS/JS/SW/JSON/locale参照をE47同期。新画像をoptional precacheへ追加、既存cache名前空間の規律を維持。
- release    : 今回の入れ替え指示とスマホ確認の流れに沿い、既存Pages本編へ更新する。
  このentryはcommit/push前。旧E46からの公開更新と配信一致は公開後entryへ記録する。
- backlog    : HZ-BL-027を入口採用実装済・公開準備へ。画像採用は受領したが、実機の可読性/動きhuman gateは閉じない。
- next       : 公開版のスマホで沈む気配と文字の読みやすさを確認。段階別画像の刷新は別判断。
- blockers   : 実iPhone/Safari・実機PWA/ロック復帰・聴感・販売品質は未検証。WebPの更なる軽量化余地あり。

## 2026-09-20 — ビジュアル比較ページを公開し、スマホ用URLの配信と操作を確認
- agent      : Codex（単一会話・別task/agentなし）
- goal       : 作成した背景候補をリモートのスマホから見られるよう、公開確認まで完了する。
- shipped    : `141c19b2d0da295846b8137313ede701677bca6d`を既存masterへ通常push。
  Pages deployment `35490876116`は同SHAでsuccess。
  入口: https://quietbriony.github.io/hazama/tools/visual/visual-preview.html?v=visual-20260920-1
- checks     : commit前hazama-check 2 PASS / 0 FAIL / 0 SKIP、staged diff check PASS。
  公開HTML/説明MD/PNG6枚/既存iconの9資産すべてHTTP200・MIME・内容一致。
  原画hashは生成時と同一。本編runtime/元assets/locale/物語/SW/icon/manifestはbaselineから差分なし。
- browser    : 公開Chromiumで320/390/1440px、横overflowなし、候補/現行切替、details開閉、
  原寸リンク、画像全枚decode、キーボード操作、zoom許可、JS0・保存増加0・エラー0を確認し画面を目視。
  公開画像の取得でありローカルserverを必要としない。実iPhone/Safariや人間の可読性判断は未検証。
- scope      : tools-onlyの比較公開とdocsのみ。本編はE46のまま、画像採用/音/進行/保存/公開設定は変更しない。
  新hosting・workflow・外部依存なし。Codexへの表示要求はqueued、実際にスマホで開いたとは扱わない。
- backlog    : HZ-BL-027を比較公開済・画像採否/実機確認待ちへ更新。human gateは閉じない。
- next       : スマホで候補の沈む質感と本文との共存を見てもらい、本編採用に進むか判断する。
- blockers   : 比較ページ公開は完了。本編採用時の全深度/軽量化/実機の明るさ・可読性は別検証。

## 2026-09-20 — 背景候補をスマホから見られる静止比較ページへ
- agent      : Codex（単一会話・別task/agentなし）
- goal       : 「スマホからで見えるようにして」を受け、既存Pagesに候補の比較入口を用意する。
- baseline   : master / 89a1e6b。前sessionの候補記録2ファイルのみ未commit。originと同位置。
- shipped    : `tools/visual/visual-preview.html`と説明・PNG6枚を追加。候補/現行の表紙切替、
  原画の原寸リンク、零章の比較、PC横画面。画面内UIは静止画と明記し、本編へのリンクを設置。
  レビュー済みPNGを無変換でコピーし、元画像とhash照合。READMEから比較ページへ接続。
- checks     : ローカルhazama-check 2 PASS / 0 FAIL / 0 SKIP、diff check PASS。
  PlaywrightスキルCLI/Chromiumで320/390/1440pxのoverflowなし、radio48px、画像6枚decode、
  候補/現行切替、details開閉、キーボードradio操作、原画リンク1536×1024を確認。エラー0。
  画面を目視。viewportは拡大可、JS0、local/sessionStorage増加なし。
  初回favicon404は既存icon参照で修正。QA側のURL global不足は文字列判定へ修正し再走。
- scope      : tools-only＋docs。index/slice/SW/本編assets/物語/音/保存は無変更、E46をbumpしない。
  main降下ループはこのsessionでは再走せず、既存checkを実施。実機Safariの合格とはしない。
- release    : 今回の明示依頼を比較ページの既存Pages公開承認として扱う。公開設定・workflowは変更しない。
  このentryはcommit/push前。実際の配信内容の照合は公開後entryに記録する。
- backlog    : HZ-BL-027の比較ページを公開準備へ。本編画像の採否・実機の可読性human gateは開いたまま。
- next       : 公開URLをスマホで見てもらい、候補の質感と読書画面の方向を選ぶ。
- blockers   : 本編採用・全深度・軽量化・実機の明るさ/可読性は未検証。

## 2026-09-20 — ImageGenで背景候補1案を制作し、現行画面へローカル仮置き
- agent      : Codex（単一会話・別task/agentなし）
- goal       : 「ビジュアルも Imageとかで磨ける？」へ、現行世界観を保つ具体的な画像候補を示す。
- baseline   : master / 89a1e6b・clean、hazama-check 2 PASS / 0 FAIL / 0 SKIP。
- candidate  : 内蔵ImageGenを1回使用。現行`assets/hazama-descent-key.webp`を目視して参照に渡し、
  乾いた剥離面/露出配線/巨大な垂直構造/低コントラストの中央余白を持つ新しい兄弟案を生成。
  原版はgenerated_imagesに保持し、ローカル`output/playwright/hazama-visual-20260920-01.png`へコピー。
  1,831,559 bytes、SHA-256 `12d63a6b2d8985d244c0710f32c0dacd7dcb6b919933d9ae92c8c98b2471c900`。
  全promptは同フォルダ`hazama-visual-20260920-01-prompt.md`。これらはgit管理外で本番から参照しない。
- browser    : PlaywrightスキルCLI/Chromium、音をオフにし、表紙と零章の仮置きを目視。
  現行の多重暗幕では画像だけを替えても差が小さいため、表紙の露出/案内文色/スマホcrop35%もDOM内だけで比較。
  320/390/1440pxの横overflowなし。初回の零章撮影はgate fade中だったため、opacity=0を待って撮り直した。
  最終静止比較はCSS animationを撮影時だけ止めた。全文/択/音/セーブの製品コードは改稿していない。
- assessment : 画像の質感と実際の重ね方は別の採否が必要。原画だけで読書画面の改善を合格にしない。
  PCの全体構図とスマホ中央cropを分ける余地がある。八観の動きは既存canvas/CSS側、絵は空間/質感を担当。
- scope      : 画像試作/隔離ブラウザ/ローカル記録のみ。assets/index/slice/SW/locale/物語は無変更。
  本編E46の差替え、PWA version bump、commit/push/公開は未実施。Creative Production boardは直接呼べる面がなく、
  ImageGenの画像とスクリーンショットを現会話へ表示するfallback。外部画像API/別taskは使わない。
- backlog    : HZ-BL-027を候補作成・採否待ちとして追加。HZ-BL-018ほかのhuman gateは未完了。
- next       : HZ-BL-027の方向を選び、入口/漂い/深部の段階画像と露出/可読性を小さく詰める。採用は別判断。
- blockers   : 実スマホの明るさ/可読性・全深度・画像容量最適化・人間の画像採否は未検証。

## 2026-09-20 — E46本編を公開、旧E45からの更新と公開降下ループを確認
- agent      : Codex（単一会話・別task/agentなし）
- goal       : 「接続してすすめよ」を受けた本編反映を、スマホ用公開入口の確認まで完了する。
- shipped    : 実装commit `198ac5e168f2899b5a1bb46645f83f391d708ad6`をmasterへfast-forward・通常push。
  既存Pages deployment `35452317333`は同SHAでsuccess。入口`https://quietbriony.github.io/hazama/?v=e46`。
- checks     : commit前hazama-check 2 PASS / 0 FAIL / 0 SKIP、構文/staged diff check PASS。
  物語JSONは名称2行を除き構造完全一致、choose/resolveResistは改行正規化後に元と一致。
  公開15資産のHTTP200/MIME/内容一致。本編6資産＋出典MD＋縮約JSON＋既存比較lab7資産。
- browser    : E45の旧SW/cache下から新版を開き、E46への更新と入口の自動再生なしを確認。
  公開構造ルート→Ω（認識14、C→B抗い/再訪）、回路on/off、pause/再開、hidden模擬→手動再開、
  pagehide/Context再生成、保存/reload/キャッシュ済みoffline入口維持をPASS。全Context closed/予約音0/エラー0。
  通常E46 CSSで出典リンクの改善を確認、390/320pxの設定/展開出典/終端の横overflowなし・画面を目視。
  QA出力先だけ無音にして操作。実iPhone/Safari/耳の合格ではない。
- scope      : 本編音/設定/名称2行/出典/検証/docs/versionのみ。原典・数値・保存形式・公開設定は不変。
  Music/Openclaw-lab無変更。音源/依存/新workflowなし。このcloseoutはdocs-only、e46を再bumpしない。
- backlog    : HZ-BL-026を実装・本編公開済/実機聴感待ちへ。既存human gateは閉じない。
- next       : HZ-BL-026の小音量on/off聴感確認、HZ-BL-018の初見で「何をするゲームか」と再訪の発見を確かめる。
- blockers   : 実機の疲れ/馴染み・Safari/ロック復帰/PWA・英語話者・思想の受け取り/販売品質は未検証。

## 2026-09-20 — E46・実測脚配線の縮約を音へ接続、八観の呼び名を整合
- agent      : Codex（単一会話・別task/agentなし）
- goal       : 「接続しながら磨いて」「八観設定今最適？」へ、接続実装と公開資料に基づく制作方針で応える。
- baseline   : master / ff90848・clean、hazama-check 2 PASS / 0 FAIL / 0 SKIP。
- branch     : codex/hazama-e46-circuit-response。同一会話で差分review、独立reviewではない。
- shipped    : Music内の固定JSONをread-only照合し、MaleCNS脚回路1,045細胞/17,224接続を10群の係数へ縮約。
  独自の小モデルをslice.js内で駆動し、音の間合い/擦れる音域/減衰だけに接続。共通timer一つ、増幅なし、on/off付き。
  ミュート/停止/非表示/interruptedで凍結、disposeでreset、追計算/外部通信/保存なし。full/light/staticを維持。
  出典・CC BY 4.0・変更内容/限界を日英で案内。設定内リンクの可読性、summary操作域/focusも改善。
  index/slice/SW/localeの参照はe46同期。流れSの八観名2箇所だけを入口A/生成側の観察者・空・円へ揃えた。
- checks     : hazama-check 2 PASS / 0 FAIL / 0 SKIP、構文/diff check PASS。固定source digestと縮約再現一致。
  純粋モデル1時間相当36,000stepの境界/再現、配線ablation差0.02859、刺激差0.07940、実Audioのlifecycleを検査。
  native OfflineAudioContext 44.1kHz/stereo/12秒 × 42条件、最大peak0.19413、非有限/clip 0、開始時mute全条件0。
  voice最大13/11/8、持続音の維持/static有限終了。オフライン合成であり耳や実時間端末性能の合格ではない。
- browser    : PlaywrightスキルCLI/Chromium。構造→Ω（C→B抗い/再訪）、英語身体→浮上、次周以降の流れ→Ω。
  実表示Sの2行一致、390/320px/本文130%と日英展開出典、横overflowなし、画像を目視。
  回路切替/pause/hidden模擬/手動再開/pagehide/再生成、保存/reload/offline入口の維持、初期無音、エラー0。
  QAの出力先のみミュート。本文selectorのQA誤りを修正して再走。終了時全Context closed/予約音0。
- philosophy : 原典09市場版と10曼荼羅版を区別し、改稿せず保持。空/縁起/三密は一次・専門資料を確認し、
  docs/playtest/eight-views-steam-direction.mdへ「読む/選ぶ/戻る行為に翻訳する」設計仮説と採否ゲートを記録。
- scope      : 原典・ルート・認識/抗いの数値・保存形式は不変。音源/外部runtime/依存/公開設定を追加しない。
  元の大きなJSONとMusic/Fly Labコードは取り込まない。Music/Openclaw-labは無変更。生体/意識/学習/RSIではない。
- release    : 公開範囲への問いに「接続してすすめよ」を受領し、本編反映方針を返した。既存Pagesへ公開する。
  このentryはcommit/push前。公開後の配信と旧E45 cacheからの更新確認は次entryへ記録する。
- backlog    : HZ-BL-026を実装/ローカル検証済・公開確認前/実機聴感待ちへ。HZ-BL-018に八観の設計仮説を接続。
- next       : 公開後、小音量で回路on/offの沈み/曲の主張/疲れを実機確認。HZ-BL-018の初見で読む行為の理解を検証。
- blockers   : 実iPhone/Safari・ロック復帰・実機PWA・聴感・英語話者・思想の受け取り/販売品質は人間待ち。

## 2026-09-19 — E45本編をPagesへ公開・旧E44からの更新と公開降下ループを確認
- agent      : Codex（単一会話・別task/agentなし）
- goal       : 今回の本編デプロイ依頼に沿って、音の統合を本番で利用できる状態まで届ける。
- shipped    : 実装commit `c253f2e8cd77ca37302748975a15c78bc0c2eff7`をfeature branchからmasterへfast-forward、通常push。
  既存Pages deployment `35449782311`は同SHAでsuccess。入口は`https://quietbriony.github.io/hazama/?v=e45`。
- checks     : commit前hazama-check 2 PASS / 0 FAIL / 0 SKIP、構文/diff check PASS。
  公開13資産のHTTP200・MIME・ローカル内容一致。本編slice/SW/queryとE45 static/runtime cacheの同期を確認。
- browser    : 旧E44 SW下からE45入口を開き、更新確認による再読込後に開始可能になることを確認。
  公開Chromiumで構造ルート→Ω終端（認識14、C→B抗い/再訪あり）。pause/再開、hidden模擬、
  pagehide/Context再生成、390/320px横overflowなし、エラー0・最後の全Context closed・予約音0。
  reload/オフライン入口の保存維持・自動再生なしもPASS。QAの出力先だけをミュートして操作した。
  公開比較labの4案×5場面も終了/close・エラー0を確認。closed Contextも数えたQAの予約音集計は状態を含め再確認。
- scope      : 本編音/案内/検証/docs/versionのみ。物語/分岐数値/保存形式、Music/Openclaw-lab、公開設定は不変。
  比較A/DはE44原型のまま保持し、本編へE45 Audioを二重importしない。
- backlog    : HZ-BL-025を実装・本編公開済/実機聴感待ちへ更新。HZ-BL-024/023ほかのhuman gateは閉じない。
- next       : HZ-BL-025の実機聴感確認。小音量で読み、沈みが続くか/曲を主張しないか/数分で疲れないかを聞く。
- blockers   : 実iPhone/Safari・ロック復帰・イヤホン差・実機PWA install/offline・耳の合格は未検証。

## 2026-09-19 — E45・沈む地の音と有限応答を本編へ統合
- agent      : Codex（単一会話・別task/agentなし）
- goal       : 「続けて／磨いて／本番デプロイはやらん？」を本編統合と既存Pagesへの公開依頼として進める。
- baseline   : master / a4efe78、origin差分0/0・clean。hazama-check 2 PASS / 0 FAIL / 0 SKIP。
- branch     : codex/hazama-e45-world-audio。実装後に同一会話で差分review。独立agentによるreviewではない。
- shipped    : Dの方向をslice.js内のAudioへ翻訳。認識の節目/エコー正認識/再訪にだけ断片、降下は短い拍/擦れ、
  抗いは不均等な2拍。Aの持続音・既存空間・単一compressor/最終音量を共有、master0.9倍/応答gain0.65倍。
  既存one-shotも含む声数上限24/12/8、終了disconnect、pause/hidden/interruptedの予約音取消、resume競合/拒否を追加。
  本編/PWA/locale参照をe45同期。音量案内を日英で更新。比較A/DはE44原型へhash固定し、表示/queryのみ更新。
- checks     : hazama-check 2 PASS / 0 FAIL / 0 SKIP、slice構文/diff check PASS。
  world-response-smokeは実Audio・実choose/resolveResist、3tier各300回、音量/上限/終了/遅延resumeを検査。
  native OfflineAudioContext 44.1kHz/stereo/12秒×21条件、最終peak最大0.17819、非有限/clip 0、全tier mute=0。
  検証clockで駆動したnative DSPの検査で、耳や実時間性能の合格とはしない。
- browser    : PlaywrightスキルのCLIでChromium。本編の構造→Ω（C→Bの抗い/再訪あり）、次周の流れ→Ω、
  英語身体8点→浮上をUI通過。全文表示とQA用出力先ミュートを使用。390/320pxの画像を目視・横overflowなし。
  pause/hidden模擬→手動再開/pagehide→新Context、予約音0・close・エラー0。英語reduced-motionの持続音なしを確認。
  既存spiral/onboardingの全保存値は音操作/reload/offline coverで不変。QAの終端待ち/既存キーassertを直して再実行。
- review     : 開始時に後着の固定fadeが深度/余裕のtargetを上書きする点を整理し、FMの予約開始値を明示。
  最終Audioで合成検査を再実行。本番進行/認識/抗い数値・保存形式・原文・CSSには変更なし。
- scope      : 音と必要な案内/検証/docs/versionだけ。音源/録音/依存/新hosting/公開設定なし、Music/Openclaw-lab無変更。
- release    : 今回の依頼で本編公開まで進める。聴感合格とは扱わない。このentry作成時点はcommit/push前。
- backlog    : HZ-BL-025を作成。HZ-BL-024の比較原型、HZ-BL-023の小回路、他のhuman gateは維持。
- next       : 公開E45で小音量から沈み、世界の気配として馴染むか/数分で疲れないかを人間が確認する。
- blockers   : 実機Safari/ロック/イヤホン差・PWA実機体感・音の世界観/販売品質は未検証。

## 2026-09-19 — D統合案を既存Pagesへ公開・旧cacheからの切替も確認
- agent      : Codex（単一会話・別task/agentなし）
- goal       : 継続承認どおりスマホで聴けるDの比較を公開し、配信と停止規約を再確認する。
- shipped    : `365e32e`をmasterへ通常push。既存Pages deployment `35431206928`は同SHAでsuccess。
  `https://quietbriony.github.io/hazama/tools/sensory/scene-response-lab.html?v=scene-20260919-1`が入口。
- checks     : 公開6資産のHTTP200・MIME・ローカルとの内容一致、旧labから新リンクへの実クリックを確認。
  E44 SW下で旧Scene 01のcacheを残したまま、新版のD既定・音量35%・全module query同期を確認。
- browser    : 公開Chromiumでも全4案×5場面と同一本文、単一Context、終了close/timer 0、保存なしを確認。
  320/390px、切替reset、hidden模擬→手動再開、reduced-motion説明/持続音抑止、エラー0を再検証。
- scope      : tools-only。音源/依存/公開設定追加なし、cache削除なし、本編E44とMusic/Openclaw-labは不変。
- backlog    : HZ-BL-024をD追加公開済・人間試聴待ちに更新。実機や耳での合格に置き換えない。
- next       : D→Aで沈む感じと背景への馴染みを比べ、必要な調整をこの会話で受ける。
- blockers   : Dの実機Safari/ロック復帰、聴感/疲れ、本編採否のhuman gateは未完了。

## 2026-09-19 — Aの沈む持続音とB/C由来の気配をDで統合（tools-only）
- agent      : Codex（単一会話・別task/agentなし）
- goal       : B/Cのよさを残し、Aの不気味に沈む感じと効果音/BGMの質感を統合して比較する。
- baseline   : master / 0732651、originとの差分0/0・clean。着手時hazama-check 2 PASS / 0 FAIL / 0 SKIP。
- shipped    : Scene Listening 02にD追加・既定選択。Aの持続音0.9倍＋応答0.65倍を単一AudioContextで鳴らす。
  拍を最大2個/操作へ間引き、沈む基音に沿う断片とnative合成の擦れ音を加える。A/B/Cは維持。
  反応後も地の音が残り、2分/停止/非表示/中断では両層を解放。OS reduced-motionでは持続音なしを明示。
- checks     : hazama-check 2 PASS / 0 FAIL / 0 SKIP、変更JS構文/diff check PASS。
  本番Audio完全一致とA/B/Cスコア維持、Dの両層ミュート/固定音量/tier/停止競合/タイマー解放をsmokeで検査。
- browser    : PlaywrightスキルのCLIでChromium、全4案×5場面・同じ本文・切替停止/reset・終了closeを検証。
  390/320pxの横overflowなし、画像を目視確認。hidden模擬→明示再開とreduced-motionの表示/抑止もPASS。
  page error/unhandled rejection 0、終了時全Context closed/timer 0、新規localStorage 0。
- audio      : native OfflineAudioContext 44.1kHz/stereo/12秒、A/D×5場面×full/lightの20条件を検査。
  Dの合成peak 0.05403〜0.07965、12秒RMS 0.02060〜0.02339、NaN/Inf/クリップ0。
  10.5秒以降のRMSはAの約0.9倍で持続を確認。オフラインclockであり実時間性能/聴感の合格ではない。
- fly        : Musicをread-only確認、check-listening-loop 72項目PASS。実測の脚部分回路による有限反応生成で、
  常時生存・神経学習・自動コード改善の実装ではない。Hazamaの64細胞labや今回のDとは別で未接続。
- scope      : tools-only/smoke/docsのみ。index/slice.js/slice.css/sw/depths/locale、保存/進行/PWA E44は差分0。
  Music/Openclaw-lab無変更、音源/録音/依存なし。assets queryのみscene-20260919-1へ更新。
- release    : 継続承認に基づき対象だけcommit/pushして既存Pagesを確認する（このentry作成時点はpush前）。
- backlog    : HZ-BL-024継続、Dの人間試聴待ち。HZ-BL-023と本編採用gateを維持。
- next       : スマホでD→Aの同じ本文を比較し、沈下の維持・曲の主張・質感への感想をこの会話へ返す。
- blockers   : 実機Safari/ロック復帰、耳での世界観/疲れ、本編視覚との同居と採否は未検証。

## 2026-09-15 — 本文付きの反応音比較をスマホ用Pagesへ公開・再検証
- agent      : Codex（単一会話・別task/agentなし）
- goal       : ユーザーの継続承認どおり、試聴ページを公開まで完了する。
- shipped    : `1db4cdc`をmasterへ通常push。既存Pagesのdeployment `34915257081`は同SHAでsuccess。
  `https://quietbriony.github.io/hazama/tools/sensory/scene-response-lab.html?v=scene-20260915-1`が公開入口。
- checks     : push前後の`hazama-check`: 2 PASS / 0 FAIL / 0 SKIP、staged diff check PASS。
  6公開資産のHTTP200・MIME・内容一致を確認。本編index/slice.js/slice.css/sw/depths/localeは差分0。
- browser    : 公開本編のE44 SWを保持した隔離Chromiumで旧lab→新入口を実クリックし、
  全3案×5場面と同一本文、初期無音/切替停止/終了close、hidden模擬復帰の手動再開を再検証。
  公開先でも390/320pxの横overflowなし、reduced-motionの現行pulse抑止、エラー/新規保存0。
  cache名前空間はhazama-pwa-e44を維持し、新規moduleはscene-20260915-1で揃う。
- scope      : 公開はtools-only試作・smoke/docsのみ。Music/Openclaw-lab、本編E44、公開設定は不変。
- backlog    : HZ-BL-024は実装・公開済、人間の本文付き試聴/採否待ち。既存human gateも維持。
- next       : ユーザーがスマホで現行/B/Cを読み比べ、没入・音への注意・再訪の変化をこの会話へ返す。
- blockers   : 実機Safari/ロック復帰と聴感・本編視覚との同居は未検証。

## 2026-09-15 — 本文の同じ5場面で現行音・Bの拍動・Cの断片を比較
- agent      : Codex（単一会話・別task/agentなし）
- goal       : MusicのB/C好評価を受け、「曲がよい」と「Hazama世界に合う」を分けて試す。
- baseline   : master / 8e83bd0、originとの差分0/0・clean。着手時hazama-check 2 PASS / 0 FAIL / 0 SKIP。
- shipped    : `tools/sensory/scene-response-lab.html`ほかscene-系6ファイル、本文/現行音の一致検証、
  `scripts/scene-response-smoke.mjs`を単一checkへ追加。既存labは新入口リンクだけ。
  A→B→C→B→Cの既存本文抜粋を固定。選択で短い拍動/断片が現れ、再訪で変奏し、余白を残す。
  読書の自動送りなし・音量35%既定・単一Context・24voice上限・2分停止・非表示/中断はclose。
- checks     : `hazama-check`: 2 PASS / 0 FAIL / 0 SKIP、変更JS構文/差分check PASS。
  音源コピーは本番IIFEと完全一致、本文もsourceと一致。開始/停止競合・遅延resume・拒否・中断を検査。
- browser    : PlaywrightスキルのCLIでChromium、3案×5場面をUI通過。本文一致、ミュート保持、終了時
  Context closed/timer 0、320/390pxの横overflowなし。画面画像を目視確認。hidden模擬→手動再開、
  reduced-motionで現行の自動pulseが止まることを確認。page error/unhandled rejection 0。
  B/C全10場面のoffline stereo44.1kHzレンダーでpeak 0.04276〜0.07434、非有限/clip 0、
  10.5秒以降の残響約1.8e-14以下。聴感や実スマホの検証結果ではない。
- scope      : tools-only。index/slice.js/slice.css/sw/depths/localeと本編E44、保存・進行は不変。
  Music/Openclaw-lab無変更。曲/回路/録音/依存/新hostingなし。ローカルQAはgitignore下。
- release    : ユーザーが「スマホで聞けるようにするかは許可不要で基本やって」と継続承認。
  AGENTSへ対象をtools-only音試作の既存Pages反映と記録。今回も対象ファイルだけcommit/pushし、
  公開ページ/同version assetsの配信を確認する（このentry作成時点はpush前）。
- backlog    : HZ-BL-024追加、human試聴待ち。Musicでの「B/Cともいい」を本編採用やHZ-BL-023完了に流用しない。
- next       : 公開URLで本文と3案を読み比べ、没入/音への注意/再訪の変化についてこの会話で感想を受ける。
- blockers   : 実iPhone/Safari・ロック復帰・音の体感、本編視覚との同居、本文付き試聴の採否は未検証。

## 2026-09-14 — スマホ用の公開試聴リンクを検証して引き渡し
- agent      : Codex（単一会話・別task/agentなし）
- goal       : 直前の公開承認に基づき、音実験室の更新を既存GitHub Pagesへ反映し確認する。
- shipped    : `9099e5c`をmasterへ通常push。既存Pagesのdeployment run `34849576822`は同SHAでsuccess。
  `https://quietbriony.github.io/hazama/tools/sensory/sensory-audio-lab.html?v=neural-20260914-1`が試聴入口。
  HTML / lab module / neural moduleはHTTP 200・ローカルと改行正規化後に内容一致、JS MIMEも正しい。
- cache      : 公開前のE44 SWと旧moduleを隔離Chromiumへ実際に保存し、公開後に同じprofileから新版を開いた。
  旧moduleを残したままversion付き2 moduleが読み込まれ、A/B/変調なしの3ボタンが現れることを確認。
  既存cacheを削除せず、新SW・本編version変更なし。Pages旧build APIのcommit欄は更新が遅れたため、
  実際のdeployment head SHA/successと配信内容の一致を公開確認の根拠にした。
- checks     : 公開前`hazama-check`: 2 PASS / 0 FAIL / 0 SKIP、JS構文・staged diff check PASS。
  `git diff 0a8f9b9..9099e5c`でmain index/slice.js/slice.css/sw/depths/locale/純粋Sensory Frameは差分0。
- browser    : PlaywrightスキルのCLIで公開URLを320×568確認、初期Context/timer 0・音量35%・保存なし・横overflowなし。
  試聴音量0でA開始→B切替→60秒試行の進行→手動停止を実UI操作し、単一Context/timer・ミュート維持、
  停止後Context closed/timer 0を確認。新版のpage error/unhandled rejection 0、画面画像を目視確認。
  公開前の旧labではfavicon 404のみ発生した。新版はdata faviconで解消。実機や聴感の検証ではない。
- scope      : labと関連smoke/docsのみ。本編E44、物語・保存・ルートは不変。LAN/Firewall/新hostingは変更なし。
  ローカル検証画像・診断スクリプトはgitignore下に保持。既存Pagesの標準処理を使用し、新workflowは追加しない。
- backlog    : HZ-BL-023は実装・公開済、human A/B試聴・採否待ちのまま。既存の販売/翻訳/実機gateも維持。
- next       : ユーザーのスマホで小音量からA/Bを比較し、好みと気配・疲れの短い感想をこの会話で受ける。
- blockers   : iPhone/Android/Safari実機の音と操作、人間の耳、本編との同居負荷は未検証。

## 2026-09-14 — 遠隔スマホ向け音実験室の公開準備
- agent      : Codex（単一会話・別task/agentなし）
- goal       : 「リモートのスマホから聞けないの？」への公開提案をユーザーが「おねがい」と明示承認。
  既存GitHub Pagesのlabだけを更新し、スマホ自身のWeb Audioで試聴できるようにする。
- baseline   : master / 0a8f9b9、fetch後originとの差分0/0。既存Pagesはmasterのrootを使うlegacy build、同commit built。
- scope      : 直前entryのlab/model・関連smoke/docsの公開。main index/slice.js/slice.css/sw/depths/localeは変更しない。
  LAN公開・Firewall変更・新しいホスティング・依存・音源追加なし。本編はE44を維持。
- cache      : 既存SWはHTML network-first / 同一origin asset cache-firstのため、旧labのmoduleが残り得る。
  lab entryとneural importを`?v=neural-20260914-1`で同期し、smokeへ回帰assertを追加。
  変更のない純粋Sensory Frameと本編version/SW/cacheは触らない。
- checks     : 着手時`hazama-check`: 2 PASS / 0 FAIL / 0 SKIP、`git diff --check` PASS。公開前に再実行する。
- release    : 公開承認済み。反映・公開URLのブラウザ検証結果は完了後の新entryへ記録する。
- next       : 公開後、A→B / B→Aの同条件60秒試聴をユーザーに依頼する。
- blockers   : 実機スマホの音と操作、Safari、人間の耳による採否は未検証。HZ-BL-023のhuman gateは維持。

## 2026-09-14 — 小回路の音の気配を同じ会話の音実験室へ
- agent      : Codex（単一会話・別task/agentなし）
- goal       : 「ここのチャットで続けたら？」に応じ、神経回路風の気配を本編へ戻せるtools-only A/B試作にする。
- baseline   : master / 0a8f9b9、originと一致・clean。`hazama-check`: 2 PASS / 0 FAIL / 0 SKIP。
  AGENTS/STACK/AUTONOMOUS-RUN/BACKLOG/最新ledger/COLLAB、Sensory candidate、締めのcloseout/harnessを確認。
- shipped    : `tools/sensory/neural-modulator.mjs`に64細胞×6入力の簡易モデルと通常の周期/ノイズ比較器、
  明示reset/固定50ms step/固定60秒刺激列を追加。実測コネクトーム・研究コード・重みは不使用。
  既存labへA/B/変調なし、seed、reset、60秒比較、既定35%のuser gain、常時届く停止dockを追加。
  同一音源経路のcutoff/detune/pulse減衰/panだけを小さく変調。反応/順応/回復を診断値として表示する。
  traceは選択中の待機場面ではなく、比較中の実効Sensory Frameを表示する。
  timer/voice上限、異常数値と連続遅延のneutral fallback、hide/明示resume/二重stop/遅延resume競合を検証。
  pagehideはunload後のtimerを待たずにcloseし、短音はonendedで参照を解放・同時8音までに制限する。
- scope      : tools/sensoryのlabと新モデル、smoke2本＋build-consistency入口、README/candidate/playtest/autonomy、
  ローカルbrowser QA副産物のgitignore。本編index/slice.js/slice.css/sw/depths/保存/route/純粋Sensory Frameは無変更。
  runtime version/PWA bumpなし（E44維持）。依存/音源/新保存キー/外部通信/サーバruntimeなし。
- checks     : `hazama-check`: 2 PASS / 0 FAIL / 0 SKIP、変更JS構文・`git diff --check` PASS。
  決定論/reset/別seed/インスタンス分離/不正入力/境界/4seedの反応・順応・回復、1時間相当72,000stepを確認。
  1時間の数値計算は今回のNodeで約0.2秒（音処理・実時間・実機性能の証明ではない）。
  mock engineで音量0/上限/timer一つ/静止/8短音/teardown/自動停止/異常fallback/pagehide即時closeを確認。
- browser    : PlaywrightスキルのCLIで隔離Chromiumを操作。試聴音量0の技術検証でA/Bの60秒経路完走・自動停止、
  A/B切替時の単一Context/timer、実AudioParam変化、reset、短音の抑制、OS reduced-motionの実行中変更を確認。
  非表示の自然なタブ切替は自動操作環境で両タブvisibleとなりtimeout。イベント注入による実Contextのsuspend、
  復帰時timer 0、明示resumeでtimer一つを確認（実機タブ切替済みとは扱わない）。検証側も非同期resume完了待ちを修正。
  320×568/130%・1280×800で横overflowなし、Tab focusが停止dockに隠れず、coarse pointerはlightで起動。
  画像を目視、page error/unhandled rejection 0・保存なし・停止後全Context closed/timer 0。
  本編降下ループは本編差分なしのため今回は再実施せず、既存自動smokeを回帰した。
- backlog    : HZ-BL-023 added、実装/agent検証完了・human試聴待ち。既存のSteam/訳/音/実機gateは閉じない。
- next       : `docs/playtest/neural-modulator-trial.md`のA→B / B→A試聴結果をこの会話で受け、採用・調整・不採用を決める。
- blockers   : 人間の耳、実機iPhone/Android/Safari、本編との同居負荷は未検証。実際のハエの脳/学習/販売品質は主張しない。
- release    : commit/push/公開なし。127.0.0.1:8037に一時ローカルプレビューのみ。遠隔スマホ向け公開・LAN開放・Firewall変更なし。

## 2026-09-05 — E44 忘却の誤操作を防ぎ、読み戻せる読書優先表示へ
- agent      : Codex（単一会話・モデル/推論設定は変更せず継続）
- goal       : 「あなたの基準で、steam あげるレベル磨き進めて」に対し、実際の操作で見つけた喪失リスクと読書の妨げを修正する
- baseline   : master / 49a85d5、originと一致・clean。`node scripts/hazama-check.mjs`: 2 PASS / 0 FAIL / 0 SKIP。
  AGENTS/STACK-INDEX/AUTONOMOUS-RUN/BACKLOG/最新ledger/COLLAB、締めにcloseout/harness checklistを確認。
- evidence   : Chromiumの実UIで、E43の忘却一回だけで保存記憶が変わり、確認画面がないことを再現。
  深度終端のcold/操作説明/設定ボタンはrgb(92,102,113)、背面は動く半透明アートで読みづらさがある。
  E44実装中の通常字送りテストでは、Homeで上へ読んでも次の段落がscrollTopを400pxへ戻す問題を再現した。
- shipped    : 忘却のnative dialog（警告/残す/消して始める）を追加。初期focusは残す側、Esc/取り消しで元の操作へ戻る。
  開くだけでは選択を確定せず、取り消しても再表示可能。古い描画世代/無効な元のボタン/close待ち/連打を検査し、
  確認を開けない環境は記憶を消さない。明示確認後は既存の忘却の一拍と再開始を維持する。
  「読む・聴く設定」に読書優先を追加。本文に不透明な背面を置き、文字/操作を明瞭にし、背景の明滅/揺れを抑える。
  本文に名前とTab移動を追加。キーによる読書と、near-bottomでも上へ動いている間の追従解除を実装。
  新操作の英訳、READMEと試遊案内のE44追随、production smokeの回帰ケースも追加。
- scope      : index/slice.js/slice.css/sw/locales/en、既存smoke4本、README/playtest/autonomy文書。
  読書優先は既定オフ・ページ内のみ。文字送り/音は独立。public route / hazama_spiral_v1 / depths schema /
  本文72ノード / 選択肢 / 認識等の数値 / seed / 音エンジンは不変。依存・新保存キー・音源・外部送信の追加なし。
  index/runtime/catalog/SWをe44同期。英語本文は従来の初回身体14ノードの範囲を維持する。
- checks     : `node scripts/hazama-check.mjs`: 2 PASS / 0 FAIL / 0 SKIP。slice/SW/変更smokeの構文と`git diff --check` PASS。
  実コードで忘却cancel/Esc/reopen/連打/古いscene/close予約/非対応dialog、設定分離・再表示、
  scrollキー7種/近接位置から上へ戻す操作/下へ戻った時の追従再開を確認。従来の音/字送り/翻訳/選択回帰もPASS。
- browser    : Playwright CLIの隔離Chromiumで、日本語身体13点→任意浮上（認識8）、英語身体13点→エコー正答→Ω（10）、
  英語受動身体13点→Ωロック/浮上（0）、日本語構造29点→Ω（12）。全通過点で320×568/130%の横overflowなし。
  確認の初期focus、背景の非操作性、Esc/標準Enterによる保存維持、再表示、明示消去→cycle0/認識0、
  取り消し後の再降下→cycle1/認識10を実UIで確認。設定の切替はstate/保存を変更しない。
  読書優先の終端cold/補足/忘却説明/footer色は不透明な#09111aに対して約10.55:1（この4要素のみの測定）。
  既定表示への復帰と補足文の従来サイズを確認。日英の設定・終端・確認を320×568/1280×800で画像確認。
  通常字送りは1/36文字の点灯途中を確認し、Home後の次段落追加でもscrollTop0を保持。強い演出のCSS診断では
  読書優先で揺れ/7背景層を抑制、オフで元の演出へ復帰。無音設定でAudioContext生成0、page error0。
  e44-staticの英語cacheを確認後、offline reload→記憶保持→英語/読書優先→再降下を確認。
  途中の検証側の誤り（native dialogのbrowser chromeへのTab移動、cache名の-static漏れ）を修正して再実行しPASS。
- backlog    : HZ-BL-022 added and done（実装/agent検証）。HZ-BL-018 / 020 / 001 / 002 / 012の人間gateは未完了。
- next       : 初回体験の磨きと並行して、Windows配布候補の起動/更新/終了・保存の扱いを決める。保存契約や依存を変える包装は別途確認する。
- blockers   : 人間の面白さ/訳の採否/耳/実機PWAの証拠は未取得。全編英訳、PC配布ビルド、Steamの審査/発売は未完了。
- release    : 承認済みの既存Web版更新の継続。Steam登録/支払/提出/公開、募集/送信/録画、別task、automationは行わない。

## 2026-09-05 — 参加者向け日英案内とWindowsの英訳チェックを整える
- agent      : Codex（単一会話・モデル/推論設定は変更せず継続）
- goal       : E43後の「推奨進めて」に対し、まず一人に渡せる試遊案内と返答の扱いを整える
- scope      : docs / smokeのみ。README、docs/playtest、BACKLOG/ledger、reading-locale/autonomy-docs smoke。
  runtime / public route / 本文 / 保存 / 音 / カタログ / PWAは変更しない。公開ゲームの版はE43のまま。
- evidence   : 開始時masterはclean。baselineは1 PASS / 1 FAIL。Git checkout後のindex.htmlはCRLF、
  カタログの改行キーはLFのため、reading-localeが表紙の訳あり文を「missing」と誤判定していた。
  ブラウザのtextContentと同じ改行正規化を検証側だけへ適用し、LF/CRLF/CRの全形式を回帰確認する。
- shipped    : `invite-ja.md` / `invite-en.md`にゲームリンク・開始/中断・設定・プレイ後3問を整理。
  日本語には攻略を渡さず、英語は翻訳対象の実ラベル2つで案内。`first-round.md`に一人目からの進め方、
  言語/版/初見と再訪の分離、返答と観察の区別、未確認の扱い、修正への戻し方を記載。
  既存手順/READMEから接続し、human templateは生の回答を公開repoへ貼らず了承済み匿名要約だけに修正。
  autonomy-docsは案内の存在・接続・英語の実選択肢ラベルをチェックする。
- checks     : `node scripts/hazama-check.mjs`: 2 PASS / 0 FAIL / 0 SKIP。`git diff --check`と変更文書のlocal link確認PASS。
- browser    : runtime無変更につき今回の新規ブラウザ試遊は省略。E43の前sessionの通し検証を人間の結果に置換しない。
- backlog    : HZ-BL-021 added and done（準備/検証修正のみ）。HZ-BL-018 / 020 / 001 / 002 / 012は未完了のまま。
- next       : 日本語の初見一人へ参加者用案内を渡し、了承範囲の返答をこの会話へ受け取って修正に戻す。
  英語話者の指定ルート試遊も別枠で受け付ける。
- blockers   : 募集/連絡/送信/録画/人間の試遊/回答回収は未実施。本人の反応なしに味・訳・実機/耳の採否は決めない。
- release    : 承認済みの既存repo更新の継続。runtime版bump、Steam操作、外部フォーム、支払、別taskはなし。

## 2026-09-05 — E43 英語の身体ルート試作と日英の試遊準備
- agent      : Codex（単一会話・モデル/推論設定は変更せず継続）
- goal       : 日本語の初見テストと並行して、英語話者が一つの道を結末まで評価できるようにする
- shipped    : 表紙でJapanese / English (trial)を選ぶ表示専用Localeと`locales/en.json`を追加。
  初回の身体13ノード＋zero_holdの計14ノード、共有終端・設定・操作・記録、正答/誤答の全29エコー断片を英訳。
  英語の文字増加だけで演出待ちが伸びないよう、段落の文字送り時間を原文相当以下にする。
  短画面の入口と英文の改行を整え、拡大時にも結末の二択と画像保存が収まる短い操作文へ調整。
  未翻訳の本文/道を案内し、原文と日本語langを保持。ゲームの選択肢を削除/制限しない。
- scope      : 言語は開始前に選び、再読み込みで日本語へ戻す。言語操作では記憶を書かない/消さない。
  public route / hazama_spiral_v1 / depths schema / 原文72ノード / バランス / seed / 音エンジンは不変。
  保存キー・依存・音源・解析送信の追加なし。index/runtime/SW/catalogはe43同期、英語JSONはoptional precache。
  他の道・寄り道・周回変奏・無限深度・共有画像/共有文には日本語が残る。全編英語対応とは扱わない。
- checks     : `node scripts/hazama-check.mjs`: 2 PASS / 0 FAIL / 0 SKIP。slice/SWの構文、`git diff --check` PASS。
  新しい`reading-locale-smoke`はproduction Localeで14ノードの訳抜け、全エコー候補、原文不変、
  言語往復、未訳fallback、表示時間上限、版同期を検証。既存の二重選択/全文表示/音量/設定回帰もPASS。
- browser    : 実Chromiumで日英往復・設定130%/全文/無音・通常/reduced motion・再読み込みの日本語復帰を確認。
  実UIの身体13ノードで任意浮上（認識8）、エコー正答→Ω（認識10）、受動選択→未達ロック/浮上（認識0）。
  日本語の構造29ノード→Ω（認識12）、再降下cycle1、忘却後cycle0/認識0も確認。
  全通過点で320×568/130%の横overflowなし。入口・設定・結末を320×568/1280×800で画像確認。
  英語の全文表示は進行を変えない。未訳の構造本文と択の説明は日本語lang、未訳案内あり。
  offline reloadでも英語を選べる。不正な英語JSONでは英語を無効化し、日本語の開始/本文を維持。page error 0。
- backlog    : HZ-BL-020追加＝実装/agent検証済み・英語話者の試遊待ち。HZ-BL-018 / 001 / 002 / 012は継続。
  `docs/playtest/english-trial-e43.md`に対象・用語・英語の依頼文案・質問を記載し、E41の日本語自由試遊とは区別。
- next       : 了承を得た日本語初見テストと、英語話者による声/意味/門の公平さ/結末/待ち時間の確認。
- blockers   : 人間による訳の採否・面白さ・実機/耳の評価は未実施。募集/連絡/録画/外部収集は行っていない。
- release    : 承認済みの既存Web版更新の継続。Steamアカウント/支払/PC包装/提出/Steam公開は未実施。

## 2026-09-05 — E42 読む・聴く設定で初見テスト前の操作環境を整える
- agent      : Codex（単一会話・モデル/推論設定は変更せず継続）
- goal       : 既存の体験版候補を、文字の読みやすさと無音開始を選んで試せるようにする
- shipped    : 表紙/プレイ中のnative dialogから文字サイズ（標準/115%/130%）、自動全文表示、
  音のオン/オフ、音量0〜100%を変更。Esc/閉じるで元のボタンへfocusを戻し、短画面でも閉じる操作を固定。
  全文表示は先頭から読め、途中で切り替えても選択・認識・エコー門の採点を進めない。
  音量は既存compressor後の最終gainで絞り、100%が従来値。深度変化/再生再開でも指定値を保つ。
  表紙の音オフはAudioContextを起動しない。非表示による一時停止は音量変更だけでは解除しない。
- scope      : 設定はページ内だけで再読み込み時に標準へ戻す。public route / hazama_spiral_v1 / depths schema /
  本文72ノード / バランス数値は不変。保存キー・依存・音源・解析送信の追加なし。index/runtime/SWはe42同期。
- checks     : `node scripts/hazama-check.mjs`: 2 PASS / 0 FAIL / 0 SKIP。`node --check slice.js`、`git diff --check` PASS。
  production settings/Musicを読む新しい`reading-settings-smoke`、Audio音量境界/再生成、通常/門/終端の自動全文表示を検証。
- browser    : 実Chromiumで320×568/1280×800の設定画面、キーボード操作・focus復帰、115%/130%文字、
  自動全文/演出への切替、無音開始、実AudioContextの0%/35% gain、音量維持、既存音ボタンとの同期、
  再読み込みで設定リセット、OS reduced優先、offline reload→設定→降下を確認。設定操作はspiralを変更しない。
  130%/自動全文/無音の実UIで構造29ノード→Ω（認識12）と身体13ノード→任意浮上（認識8）、
  再降下cycle1まで確認。Qの日本語閉じ括弧が拡大時に2pxはみ出す欠陥は、行末の余白を確保して修正。
  修正後は両ルートの全通過点で横overflowなし。PC/短画面/両結末を画像確認、console error 0。
- backlog    : HZ-BL-019 added and done。HZ-BL-018の初見テストとHZ-BL-001 / 002 / 012のhuman-gateは継続。
- next       : 初見5〜10人の了承を得たテストで、選択の理解・止めた場所・結末の納得・再プレイ理由を確認する。
- release    : 承認済みの既存Web版更新の継続。Steamアカウント/支払/PC包装/提出/Steam公開は未実施。

## 2026-09-05 — E41 既存の初回２ルートをSteamに向けた体験版候補へ
- agent      : Codex / GPT-6 Astra（単一会話・ユーザーのMax設定を変更せず継続）
- goal       : 「Steamで販売できる品質にできるか」への次段階として、既存の初回体験の入口・読む操作・終わり方を整える
- evidence   : 原文とreveal式の机上集計＝構造29ノード/6,476文字/演出待ち約11.0分、身体13ノード/3,065文字/約4.6分。
  人間の読了時間ではないため、一律10〜15分と宣伝しない。本文の水増しや販売需要の推定はしない。
- shipped    : 入口の３行ガイド、現在深度、初見でも押せる「全文を表示」。既定の演出と既読タップを保ち、
  読んでいる位置を維持。表示操作は選択・認識・門採点を進めない。終端にも同じ操作を用意。
  降りた道と終わり方の振り返り、開閉式の記録、ここで一度終えてよい案内を追加。
  認識が合致していても自発的に浮上した人を「まだ届かない」と呼んでいた文面を区別。
  実UIの記録開閉が本文shudderの影響で安定しなかったため、結末に限り本文の揺れを止める。
- scope      : public route / hazama_spiral_v1 / depths schema / 本文72ノード / バランス数値 / 音源は不変。
  新モード・保存キー・解析送信・依存・実行時AIなし。index/runtime/SWをe41へ同期。
- checks     : `node scripts/hazama-check.mjs`: 2 PASS / 0 FAIL / 0 SKIP。`node --check slice.js`、`git diff --check` PASS。
  新しい`reading-control-smoke`はproduction rendererで初見・途中表示・古い予約・既読タップ・echo維持・reduced・終端３状態を確認。
  E40の二重選択回帰も引き続きPASS。
- browser    : 通常motionの実UIで構造→Q/Z門skip→Ω（認識12・29ノード）、身体→Z門skip→任意浮上
  （認識8・13ノード）。全文表示前後で進行不変。零章５段落/A12段落保持、読書位置維持、320×568の
  全通過点で横overflowなし・44px操作。1280×800/320×568の画像確認、記録開閉をマウス/Enterで確認。
  再降下cycle1→Aの３択、未達Ωロック→浮上→忘却、e41 CSS/JS/SW一致、offline reload→全文表示→A、
  reducedで全表示不要、Space操作と不可視表紙へのfocus回避を確認。通しプレイのconsole error 0。
  途中のローカル再検証では同版PWAの旧CSSが残ったため、専用localhostテストprofileのHazama cacheだけを更新して再検証した。
- backlog    : HZ-BL-018を追加＝実装/agent検証済み・初見テスト待ち。手順は`docs/playtest/steam-demo-candidate-e41.md`。
  HZ-BL-001 / 002 / 012の実機・taste・耳のhuman-gateは継続。人間の評価をDoneにしない。
- next       : 初見5〜10人の了承を得たテストで、選択の理解・止めた場所・結末の納得・再プレイ理由を確認する。
- release    : 既存Web版の更新範囲。Steamアカウント作成、料金支払、PC包装、提出、Steam公開は未実施。

## 2026-09-05 — E40 選択肢の出現タイマーによる二重遷移・二重採点を修正
- agent      : Codex / GPT-6（Astra・単一会話）
- goal       : E39から自律ランを1回進め、実際の選択操作で再現できる進行不具合を閉じる
- evidence   : 実Chromiumのproduction rendererに時刻制御を掛け、択生成後200msで第1択、270msで第2択を押下。
  E39は出現callbackがdisabledを戻し、B→Cが2回（沈下+4）、Qの正答後に誤答も採点（認識10→12→11）。
  修正後は同条件で第2択がdisabledを保ち、遷移1回（沈下+3）、Qは10→12→12。
- shipped    : `slice.js`で全択をconfirmThenに統一。押下時のrevealToken更新と出現/確定callbackの世代・DOM確認で一回性を保証。
  `scripts/choice-commit-smoke.mjs`を`build-consistency`へ組込み。index/runtime/SWはe40同期。README/BACKLOG更新。
- checks     : 旧実装でchoice-commit smoke FAILを確認→修正後PASS。通常/echoの押下時刻3条件、古い画面の
  遅延確定・focus移動、次の選択の有効性、通常/echo/縁のreduced即時確定、未出現・Ωロックを検証。
  `node scripts/hazama-check.mjs`: 2 PASS / 0 FAIL / 0 SKIP。
- browser    : 実UIクリックによるreduced-motion通しプレイ＝zero→A〜Z（Q/Zエコー門skip）→Omega→reborn→Ω終端、
  認識12・cycle0。再降下でzero/cycle1へ、Aで3択＋ghost1。未達reborn→浮上→忘却はcycle0/認識0。
  非reducedは押下直後chosen・未遷移、待ち後1遷移。320×568で全通過点の横overflowなし、撮影確認、
  CSS/JS/SW e40一致、offline reload→沈む→A、console error/warning 0。これはagent検証で実機taste/耳の採否ではない。
- backlog    : HZ-BL-017 added and done。HZ-BL-001 / 002 / 012のhuman-gateは継続
- next       : 人間による5〜8分のtaste pass、端末でのPWA install、音の体感確認
- release    : 前回承認されたcommit / push / 公開までの継続。E36〜E39の実装を保持してE40を積む

## 2026-09-04 — E39 縁カード共有にクリック可能な帰還路
- agent      : Codex / gpt-5.6-sol（単一会話）
- goal       : 「大きい一言から自走」の1 sessionとして、既存契約内で外向き循環に最も効く最小の穴を閉じる
- shipped    :
  - `slice.js`: 縁カードの対応 Web Share payload に画像＋一行コピー＋正規 URL を同梱。組み合わせ非対応は従来の画像共有、Web Share非対応はPNG保存へ fail-safe
  - `scripts/build-consistency-smoke.mjs`: 正規URL・file+URL payload・files-only fallback契約を追加
  - `index.html` / `slice.js` / `sw.js`: E36〜E38を保持してruntime/PWAを`e39`へ同期。READMEとBACKLOGへE39を記録
- checks     : `node --check`（slice/SW/build-consistency）PASS／`hazama-check` 2 PASS / 0 FAIL / 0 SKIP／`git diff --check` PASS。
  実Playwrightで画像＋文＋URL payload、組み合わせ非対応と`canShare`例外時のfiles-only fallback、SW/CSS/JS e39一致、320×568横overflowなし・chip 44px、offline reload、console error/warning 0
- backlog    : HZ-BL-016 added and done
- next       : HZ-BL-002の5〜8分taste pass、HZ-BL-001の実機PWA、HZ-BL-012の耳gate
- blockers   : human-gate 3件は維持。commit / push / releaseは2026-09-04の明示号令に基づく

## 2026-09-04 — 進化 E38: 変奏の錨（レビュー輪→客観是正・号令待ち）
- agent      : Fable（「磨き進めて」＝レビュー輪。opus×4→529、sonnet×4→429 で agent は全滅。以後は
  Fable が Node 実測＋コード精読で代行＝agent の再起動は制限を食うので打ち切り）
- goal       : E36（択の混沌）/E37（絵の変奏）の新面積を客観レビューし、低リスクのみ是正
- 実測（Fable）: 起動時 Spiral.load 後に applyCycleSkin 呼出あり／200 周回でセットB 49-54%・最長連 7-9・
  label pick 一様／CHOICE_VARIA キー衝突は現バンク未使用の中盤対のみ（M>N 等 13 件・要注意として記録）／
  既存 seed（Route.seedFor・applyCycle）は worldSeed と XOR しない独立 seed＝相殺なし
- 確定欠陥→修正:
  - **picker seed の transient 依存**: worldSeed() は rank/maxRank を含む。applyArtSet は renderNode 内で
    rank 更新より前に走るため rank=直前ノード（reborn=27・縁の再降下=0・リロード=0）→同じ周回で絵セットが
    経路/リロードで変わる。orderedChoices/label も同周回内で maxRank が伸びた後の再訪で揺れる。
    →3 picker とも `hashStr("hazama:world") ^ hashStr("<tag>:...:"+cycle) ^ salt`＝周回錨・transient 非依存
  - zero>zero_hold の retreat 変奏2 の sub が「戻り道は減らない」を欠落→復元
  - smoke: 回帰契約（picker は worldSeed()/Math.imul(cycle) 不使用・HTML はセットB 参照なし）＋E37 regex 窓 900
- 見送り/記録: src 差し替え時の視覚は HTML 仕様上「pending request 中は current image を保持」＝空白フラッシュ
  なし（SW precache 済みなら即時）。周回≥1 のリロードで base の fetchpriority=high 先読み（正典）が無駄になり
  -b の表示が僅かに遅れる＝許容。キー衝突 13 件は変奏を足す時に `@index` で分岐する設計メモ
- checks     : node --check OK・hazama-check 2 PASS / 0 FAIL（E38 契約込み）・ブラウザ実走（下記 verified）
- verified   : ブラウザ実走（?v=e38・クリーン spiral）＝同じ cycle3 に reborn 経由(rank27)と縁の再降下(rank0)で入って絵セット/A の並びが**同一**／同一周回内で maxRank 26・rank 20 に伸ばして A へ戻っても並び**不変**／cycle4 では別セット・別順（対照）／cycle0 は正典／**リロード後も cycle4＝セットB 維持・5枚同期**（旧実装では rank0 で戻り得た）／console 0
- next       : 号令で push（E36〜E38）。実機の目＝変奏文言の register・セットB の切り替わり頻度
- blockers   : deploy は号令待ち
- note       : 当初 E33/E34/E35 として実装・検証したが、push 前の fetch で Codex が同番号（E33 入口a11y／E34 closeout／E35 PWA handoff・48b88f6）を先取していたため、origin/master へ rebase し **E36/E37/E38 に採番し直し**（版は `?v=e38`・5点同期＝css link／boot SW_URL／RUNTIME_URL／depths fetch／SW 登録／SW VERSION）。衝突解決＝runtime 3ファイルは Codex の構造（inline boot・atomic core precache・schema 検証）を採り版だけ更新、セットB 資産は OPTIONAL_PRECACHE へ。各 replay で smoke 2 PASS を確認

## 2026-08-14 — 進化 E37: 絵の変奏＋seed 混合バグ2件の検出/修正（実装/検証済み・号令待ち）
- agent      : Fable（worker 復帰を確認し、「絵も変えてった方がいい」の変奏セット生産→統合まで自走）
- goal       : E29 降下の弧の背景写真セットが周回で丸ごと回る（cycle0 は正典固定）
- shipped（?v=e37 四点同期・号令デプロイ待ち）:
  - **セットB 生産**（imagelab）: 承認 hero(seed123) から img2img(strength0.45, seed999) で「同じ場所の
    別の夜」base_b → 既存 chain（drift/bottom は連鎖・終端は base から分岐）→ 1500×900 webp ×5。
    **全数目視検収**（E29 hotfix の教訓）＝5枚とも弧の役割を保ち光/密度が別
  - **applyArtSet**（applyCycleSkin 内）: worldSeed×hashStr("artset:"+cycle) で ART_SETS ["", "-b"] を
    決定論 pick・base＋stage4 の src を同期書き替え。cycle0="" 固定＝HTML 既定と一致（JS 死亡時同見え）。
    E29 クロスフェード CSS（class/data-stage 参照）に非干渉。セットB 5枚も sw precache（offline 一貫）
  - **seed 混合バグ2件（E36/E37 共通の学び）**: (1) cycle 項を worldSeed と同定数 imul(0x9e3779b9) で
    XOR していた＝**完全相殺で周回不変**（E36 の probe は legacy.cycles desync で回転して見えた＝実フローでは
    回っていなかった） (2) 異定数に変えても imul 対は下位ビット相関で**先頭 draw が縞**（実測 BBBBBB…）。
    **修正＝cycle 項は hashStr で拡散**（orderedChoices / label varia / applyArtSet の3箇所）
  - smoke E37 契約 8 件（セットB 実体/precache・picker の cycle ゲート・HTML 既定 src 正典維持）
- verified   : クリーン spiral からの実フロー（zero 再入で cycle++）＝c0 正典・周回で A/B 混合
  （c3,5,10,12,13=B）・**5枚常に同期**（probe の「不整合」は includes('-b') が "-bottom" に誤ヒットする
  検査側バグと確定・実ダンプで反証）・現行セット全ロード・E36 並び回転も実フロー確認・console 0・
  hazama-check 2 PASS / 0 FAIL
- next       : 号令で push（E36＋E37）。セットC 以降は imagelab で同レシピ増産可（ART_SETS に足すだけ）。
  変奏の実機の目（絵の切り替わり頻度・セットB の register）は human-gate
- blockers   : deploy は号令待ち

## 2026-08-07 — 進化 E36: 周回の変奏＝択の混沌（実装/検証済み・号令待ち）
- agent      : Fable（ユーザー指摘「入口から入った後ずっと同じ／一番上選んでね感で分岐が出ない／
  もっとエンタメな選択肢／ある程度のカオス／コンテンツをフル活用」への回答）
- goal       : 入口〜降下の再読を、周回ごとに並び・文言が回る「秩序ある混沌」にする（初見は不変）
- 実測根拠   : 「常に最初の descend」プレイヤーは 72 ノード中 29 しか踏まない（43=6割死蔵）・
  多択 descend 47 ノードの並びが固定・zero→A 冒頭は NODE_VARIANTS 済みだが択レイヤは完全固定だった
- shipped（?v=e36 四点同期・号令デプロイ待ち）:
  - **orderedChoices**: cycle≥1 で kind 内 seeded shuffle（worldSeed^hashStr("order:"+id)^cycle・salt 0x0c4a05）。
    グループ出現順・ghost 最後尾・縁/エコー門（別レンダラ）は不変。cycle0 は authored 順
  - **CHOICE_VARIA**: 択文言の変奏バンク（入口帯 9 キー・原文も候補・`id>to#kind(+deep)` で同 to 対を区別）。
    retreat を「誘惑」に（例: C の retreat「月の明るい方へ、引き返す／まだ間に合う——気がする」）。
    locked（見える鍵）は変奏しない＝約束は固定。表示のみ＝choice の機構フィールド不変
  - **NODE_VARIANTS.zero_hold** 追加（入口の再読の呼吸）
  - smoke 契約 10 件（cycle ゲート・単一呼出＝縁/エコー除外・display-only・バンク実在）
- verified   : ブラウザ実測＝cycle0 A: authored 順＋ghost 最後尾／cycle3 A: descend 4 本が回転・
  再訪同順（決定論）／cycle4: 別順／cycle1 zero: 変奏文言（誘惑 retreat 含む）発火・
  変奏ラベル押下→ A へ正常遷移（機構不変）・console 0。hazama-check 2 PASS / 0 FAIL
- next       : 号令で push（E36）。**E37 候補=絵の変奏**（stage 画像を worldSeed×cycle で変奏セットから
  src 選択＝機構は軽い・変奏セット生産は imagelab（worker 復帰待ち）。「絵も変えてった方がいい」対応）。
  文言バンクは human-gate（実機の目で register 確認）後、中盤帯へ拡張可
- blockers   : deploy は号令待ち・worker PC（絵の変奏セット生産）

## 2026-08-30 — E35 PWA更新handoff（旧CSS＋新JS混在の解消）
- agent      : Codex＋read-only監査agent 3系統
- goal       : 公開済みE31/E32へE33/E34 release packetを統合する最終監査で見つかった、旧SW初回更新時の旧CSS＋新JS混在経路を閉じる
- shipped    :
  - `index.html`: 旧controllerからE35へtakeoverした時は同一navigationでruntimeを開始せず、ゲーム開始前の入口で一度だけ自動reload。fresh load／現行E35 controllerでは従来どおり即runtime開始
  - `scripts/build-consistency-smoke.mjs`: old-controller経路がreloadし、同一navigationで`startRuntime`しない契約を追加
  - `index.html` / `slice.js` / `sw.js`: runtime/PWAを`e35`へ同期。公開済みE32の終端描画・OG修正も保持し、route・`hazama_spiral_v1`・depths schema・音色は不変
- checks     : `node --check`（slice/SW/build-consistency）PASS／`hazama-check` 2 PASS / 0 FAIL / 0 SKIP／`git diff --check` PASS。実Playwrightで公開済みE32 controller＋E32 CSSを保持したoriginへE35を差し替え、試験reload 1回＋handoff自動reload 1回（navigation count 2）で安定し追加loopなし。最終controller/CSS/JSは全てE35、表紙audio chip `display:none`、入口有効、stage 4枚`fetchpriority=low`、終端ガード＋固定filter、320×480通常2択、offline reloadを確認。console error/warning 0
- backlog    : HZ-BL-015はE31公開済み＋E33〜E35 follow-up自動検証済みの`done`
- next       : HZ-BL-002の5〜8分taste passと端末固有の耳、HZ-BL-001の実機PWA install/offlineを人間が確認
- blockers   : HZ-BL-001 / HZ-BL-002 / HZ-BL-012はhuman-gate。commit / push / releaseは2026-08-30に明示承認済み
- note       : update検証用のHTTP server／browser sessionは終了。repo内に生成されたPlaywright作業物はrepo外の一時ディレクトリへ退避済み

## 2026-08-29 — E34 closeout polish（回復導線・短画面・進行a11y）
- agent      : Codex＋read-only監査agent 3系統
- goal       : E31→E33 release packetを実画面で再監査し、世界観やpublic contractを動かさずcloseout blockerを閉じる
- shipped    :
  - `slice.css`: `.hz-chip[hidden]`を明示して、表紙下へ漏れていた音chipを描画・focus対象から除外
  - `slice.css`: 短いviewport／周回後の多択だけ`#choices`内部を縦scroll可能にし、通常2択の高さと見えは維持
  - `index.html` / `slice.js` / `slice.css`: 起動・depth読込失敗を高コントラストなstatus＋有効な「再試行」へ変え、standalone PWAでも同一画面からreload回復可能に
  - `index.html` / `slice.js`: 装飾gaugeは`aria-hidden`のまま、戻り道・認識・観測者を単一のpolite/atomic live regionへ値変化時だけ要約。次の本文開始時は遅延中の旧要約を破棄
  - `scripts/build-consistency-smoke.mjs`: inline bootを`vm.Script`で構文検証し、boot/runtime/SWのversionを固定値なしで照合。retry・hidden・短画面・3 rendererのa11y要約契約も固定
  - `index.html` / `slice.js` / `sw.js`: runtime/PWAを`e34`へ同期。route・`hazama_spiral_v1`・depths schema・音色は不変
- checks     : `node --check`（slice/check/SW）PASS／`audio-governor-smoke` PASS／`sensory-frame-smoke` PASS／`hazama-check` 2 PASS / 0 FAIL / 0 SKIP／`git diff --check` PASS。実Chrome fresh originでdesktop表紙→最初の択、320×480通常2択（clip/不要scrollなし）、cycle3 Aの5択（pointer/Tab＋Enterで最下択からB_other到達）、depths JSON 404→「再試行」→復旧、進行SR要約の値一致・重複なしをPASS。実ブラウザwarning/errorなし
- backlog    : 当時のworking treeでは`ready`。2026-08-30の統合でE34としてHZ-BL-015 `done`へ収録
- next       : HZ-BL-002の5〜8分taste passと端末固有の耳、HZ-BL-001の実機PWA install/offlineを人間が確認
- blockers   : HZ-BL-001 / HZ-BL-002 / HZ-BL-012はhuman-gate
- note       : candidate doc・smoke 2本・`tools/sensory/`を同じrelease packetへ収録

## 2026-08-29 — E33 release packet polish（入口a11y・cache・単一check整合）
- agent      : Codex＋read-only監査agent 3系統
- goal       : E31 governor working treeを推測の見た目変更なしで磨き、公開前に残っていた入口・cache・検証記録の穴を閉じる
- shipped    :
  - `index.html` / `slice.js`: 表紙にvisibleなload/failure statusと`aria-busy`を追加。装飾タイトルを`aria-hidden`、降下後の不可視表紙を`inert`＋`aria-hidden`へ
  - `index.html` / `slice.js` / `sw.js`: 既存E31 cacheが旧JSを返す実ブラウザ再現を受け、統合版ではruntime/PWAを`e33`へ同期。旧controller時は新SW takeover後にruntimeを読み、以後はversion付きassetをexact-match cache。core precacheはatomicにし、欠損時はactivate／旧cache削除を行わない
  - `slice.js`: 復元・描画・click listener配線後だけ入口を有効化し、例外時はdisabledへ戻してgate live regionだけで失敗を通知
  - `scripts/build-consistency-smoke.mjs`: `sensory-frame-smoke`を単一checkへ収録し、入口a11y契約も固定
  - `scripts/hazama-check.mjs` / `docs/autonomy/browser-smoke-fallback.md`: 退役済みnetwork helperを除去し、現行script一覧を修正
  - in-app browser: desktopと390×844／320×568を確認。横overflowなし、択80px高、最初の択へfocus着地、enter後のinert/aria-hiddenを確認
  - in-app browser PWA matrix: 同一originでE30 SW/cacheを保持したまま配信物だけcandidateへ差し替え、1 navigation内で新runtimeへtakeover（追加reloadなし）。必須`slice.js`を404にした失敗注入ではtakeoverせず入口disabled／旧cache温存、復旧後は新runtimeへ移行。再訪はruntime 1本・loopなし、server停止後のoffline reloadから最初の択までPASS
- checks     : `node --check`（slice/check/SW）PASS／`audio-governor-smoke` PASS／`sensory-frame-smoke` PASS／`hazama-check` 2 PASS / 0 FAIL / 0 SKIP（SW VMでcore miss reject・optional miss許容・非Hazama cache温存を含む）／`git diff --check` PASS／SW normal・failure recovery・offline browser PASS
- backlog    : 当時のworking treeでは`ready`。公開済みE32と衝突しないよう2026-08-30の統合でE33へ繰り上げ、HZ-BL-015 `done`へ収録
- next       : HZ-BL-002の5〜8分taste passをmobile実機の耳（音量・疲労感・hide→明示再開）と合わせ、PWA install/offlineもhuman確認
- blockers   : 端末固有の音とPWA install/offlineはhuman-gate
- note       : remoteではE31がPR #38、別系統の終端描画・OG修正がE32として先に公開済みだったため、正本を保持してE33へ再番号付けした
## 2026-08-07 — 進化 E32: レビュー輪の是正（E29-30 に opus×4 レンズ→客観・低リスクのみ実装・号令待ち）
- agent      : Fable（「自走進めて」＝確立パターンのレビュー輪。cloud subagent のみ・worker PC 不使用）
- goal       : E29 降下の弧＋E30 OG の新面積を 4 レンズ（視覚統合/性能/CSS保守/OG・PWA）で独立レビューし、
  客観・低リスクだけ直す
- shipped（号令デプロイ待ち・?v=e32 四点同期（Codex の E31 sensory governor が e31 を先取したため e32））:
  - **終端の特異度欠陥修正（high・2レンズが独立実測）**: 縁は data-phase=bottom のまま .surfaced/.omega が付くため
    深度 stage(0.36〜0.39) が終端 stage の下に二重露出していた。深度規則に `:not(.surfaced):not(.omega)` ガード
  - **終端 stage の固定 filter（high）**: --sink 式のままだと縁で brightness≈0.19＝ほぼ黒。base 終端の言語
    （固定値）を stage 側へ移設（surfaced=0.5/0.6/1.04・omega=0.52/0.66/1.05・追い込みは実機の目）
  - overlay 4枚 `fetchpriority="low"`（初回 164KB が js/json と帯域競合・実測 57.5% を降格）
  - 死に規則整理（旧 body.surfaced .hz-bg-descent＝E29 規則に常に負けていた）・E4 stale コメント是正・
    og:image:alt / twitter:image:alt（index+lp）
  - smoke 強化: E29 契約を regex 化（整形非依存）＋base 退場/終端ガード/終端 filter をロック・
    E30 は og:image 群の実体パース（先頭 JPG/絶対URL/webp fallback/寸法の係り/枚数3）・fetchpriority=low ×4
- verified   : ブラウザ実測＝全複合状態（bottom+surfaced / bottom+omega / deep+surfaced / 通常3態）で
  写真層がちょうど1枚・終端 filter 固定値・最終ロード全リソース200。node --check OK・hazama-check 2 PASS/0 FAIL。
  検証中の学び: **localhost 検証は SW の cache-first(ignoreSearch) が旧 css を配る**＝SW unregister＋caches 削除
  ＋bare URL を cache:'reload' で焼き直してから測る（今後の検証手順）
- 見送り（要判断として保留）: glitch ghost の stage 連動（「剥がれると元の塗装」と読めば現状維持も一案）・
  transition 時定数（レンズ間で 2.2s と 1.2s の逆方向提案＝演出判断）・visibility 最適化（要 DevTools 実測）・
  bottom.webp 75KB 再圧縮（worker＋目視＋VERSION bump 必要）
- checks     : hazama-check 2 PASS / 0 FAIL
- next       : 号令で push（E32）。実機の目=弧の見え/終端 filter の追い込み
- blockers   : deploy は号令待ち
- note       : 2026-08-30監査時点ではcommit `ea5e0f2`としてmaster／GitHub Pagesへ公開済み

## 2026-08-02 — E31 Sensory governor production採用
- agent      : Human＋Codex＋read-only監査agent 2系統
- goal       : 検証済みE31 candidateをmasterへmergeし、静的Web本番としてcloseする
- shipped    :
  - ユーザーが`codex/hazama-sensory-governor`のproduction mergeを明示承認
  - 既存の単一`Audio`へmobile light／reduced-motion static、compressor、hidden suspend＋明示再開、pagehide disposeだけを統合
  - E31 version/PWA同期と、tools-only Sensory Frame／native Web Audio試聴labを同じrelease packetへ収録
- checks     : `node --check slice.js` PASS／`audio-governor-smoke` PASS／`sensory-frame-smoke` PASS／`hazama-check` 2 PASS / 0 FAIL / 0 SKIP／`git diff --check` PASS／route・storage key・depths schema不変／監査blockerなし
- backlog    : HZ-BL-015 done（2026-08-02 production採用承認）
- next       : productionをmobile実機で観察し、端末固有の音量・疲労感に問題が出た場合だけ別itemでnarrow tune
- blockers   : なし。内蔵browserのlocalhost許可拒否で実画面QAは未実施だが、ユーザーはその状態を含めmergeを明示承認

## 2026-08-02 — E31 Sensory governor candidate branch適用
- agent      : Codex＋read-only監査agent 3系統
- goal       : tools-only Sensory Responseを、既存音色を守ったproduction governorとしてnarrow統合する
- shipped    :
  - HZ-BL-015をwip claim。`docs/SENSORY-RESPONSE-CANDIDATE.md`へE31最小範囲を確定
  - 初回は既存`Audio` singleton内だけでmobile tier、compressor、visibility suspend/明示再開、pagehide disposeを行い、新verb・二重context・外部依存は見送る
  - 隔離candidateで実装した`tools/sensory/e31-sensory-governor.patch`を、ユーザーが作成した`codex/hazama-sensory-governor`へ適用。masterは未変更
- checks     : branch上で`node --check slice.js` PASS／`audio-governor-smoke` PASS／`sensory-frame-smoke` PASS／`hazama-check` 2 PASS / 0 FAIL / 0 SKIP／`git diff --check` PASS／read-only再監査blockerなし。内蔵browserのlocalhost許可拒否により実画面mobile QAはSKIP
- backlog    : HZ-BL-015 `wip — Codex 2026-08-02（E31 candidate branch適用・自動検証済み／mobile実機の耳gate待ち）`
- next       : 同一Wi-Fiのmobile実機で表示、音量、疲労感、hide→明示再開を確認し、このcandidateの採否を人間が判断
- blockers   : コードblockerなし。音の体感と端末差はhuman-gateのため、確認前にmergeしない

## 2026-08-02 — Sensory Response tools-only candidate（本編未配線）
- agent      : Codex
- goal       : Three.js browser-game事例とMusic Stackの設計知から、Hazamaの静的runtimeと内製Web Audio境界を守った最小の感覚統合candidateを作る
- shipped    :
  - `docs/SENSORY-RESPONSE-CANDIDATE.md`: Sensory Frame v1、production governor、音の動詞、負荷tier、Music/Three.js/Blender境界、production採用gate
  - `tools/sensory/hazama-sensory-frame.mjs`: depth/dread/density/axis/phase/seed/tierを決定論的・immutableなaudio/visual budgetへ翻訳する純粋モデル
  - `tools/sensory/sensory-audio-lab.{html,mjs}`: native Web Audioだけのスマホ優先試聴面。浅部/深部/浮上/Ωのquick scene、safe-area、48px以上の操作、mobile light既定、sticky停止、compressor guardrail、visibility suspend、明示停止/破棄、6 verb
  - `scripts/sensory-frame-smoke.mjs`: clamp、決定論、単調関係、tier/reduced-motion、quick scene同期、coarse pointer light既定、immutable、依存不在を検証
- checks     : sensory-frame smoke PASS／autonomy-docs PASS／build-consistency PASS／`git diff --check` PASS。LAN IPv4経由でHTML/module HTTP 200。内蔵browser backend 0件のためスマホ幅の実描画はSKIPし、実機human gateへ
- backlog    : HZ-BL-015をP2 open（tools-only candidate / human試聴待ち）として追加
- next       : 人間が同一Wi-Fiのスマホlabで4場面を聴き、残すverbを選んだ後だけ専用runtime branchで`slice.js`へnarrow統合
- blockers   : 音色・音量・疲労感はhuman-gate。現sandboxは`.git` read-onlyでcandidate branch作成不可のため、production runtimeは無変更

## 2026-07-24 — Hazama Blender生成器の5.2 compositor narrow compatibility patch
- agent      : Codex
- goal       : ユーザー承認後、前sessionで検出した `Scene.node_tree` 差分だけを修正し、5.2共通制作runtime候補でHazama固有生成器をcompositor込み完走させる
- shipped    :
  - `tools/blender/hazama_descent_key.py`: Blender 5.2は `compositing_node_group`＋socket式Glare `Bloom`、legacy 4.5は従来Scene tree＋`FOG_GLOW`へ分岐
  - compositor構築エラーをsilent skipせずrender停止へ変更＝欠けた視覚効果を候補として誤採用しない
  - `docs/BLENDER-AUTHORING.md` / `tools/blender/README.md`: 5.2/4.5合格結果と残るhuman visual gateを反映
- verified   :
  - 5.2 API probe: Sceneに`compositing_node_group`有・`node_tree`無、Glareはmenu/float socket式
  - 5.2.0 LTS: `compositor api=5.2-group glare=Bloom`、Cycles CPU 1 sample、320×180 PNG、exit 0
  - 4.5.5 LTS rollback: `compositor api=4.5-scene glare=FOG_GLOW`、同条件PNG、exit 0
  - 4.5対5.2 PSNR 46.67 dB。どちらも画像を実見し、構図/暗部/冷色線の大崩れなし
- checks     : `node scripts/hazama-check.mjs` 2 PASS / 0 FAIL / 0 SKIP／`git diff --check` PASS／repo外 report JSON・生成物/source SHA-256照合 PASS。runtime asset・PWA・storage/schema無変更
- backlog    : 変更なし。Blenderコード互換は合格、最終1500×900画の採用は別human-gate
- next       : 必要になった時だけrepo外で最終候補を生成し、人間レビュー後に別runtime candidateとして提示
- blockers   : 本番asset採用は未承認。Hazama Studio / Landscape-OSは進行中変更を含めread-onlyのまま

## 2026-07-23 — Blender 5.2 authoring candidate（静止画制作限定・runtime不変）
- agent      : Codex
- goal       : WorkerPCのBlender 5.2をHazama Studio / Landscape-OSと同じ共通制作runtime候補へ揃えつつ、Hazama Gameを静的Webのまま保つ境界を文書化・実証する
- shipped    :
  - `docs/BLENDER-AUTHORING.md`: 「使わない／静止画だけ／映像も」を比較し、静止画だけを最小推奨。共通launcher、repo外output、採用gate、cross-repo境界を定義
  - `tools/blender/README.md`: 曖昧なPATH起動と5.1.x記述を、署名/hash/versionを照合する既存共通launcherの5.2 candidateへ更新
  - repo外 `C:\workspace\blender-worker\renders\hazama-game-smoke\20260723T150518Z\`: 完全合成neutral smoke、既存生成器の低コスト互換render、hash付きreport
- verified   :
  - Blender 5.2.0 LTS / absolute path / Blender Foundation署名 Valid / SHA-256一致。共通launcher `candidate -Describe` PASS
  - neutral synthetic 256×144 Workbench headless PASS、外部asset 0
  - `hazama_descent_key.py` はCycles 1 sample・320×180でPNG生成PASS。ただし5.2で `Scene.node_tree` が無くcompositorをskip＝production同等は未合格
  - Hazama Studioの未commit 5.2作業、Landscape-OSのcandidate worktreeとprotected 5.1.2はread-only。両repo変更なし
- checks     : `node scripts/hazama-check.mjs` 2 PASS / 0 FAIL / 0 SKIP（baseline/closeout）／`git diff --check` PASS／runtime・asset・PWA version無変更
- backlog    : 変更なし。5.2 production昇格は人間が静止画限定方針とcompositor互換patch着手を承認してから
- next       : 人間が「静止画制作限定で5.2候補を進めるか」を判断。承認後にHazama固有compositorを5.2 APIへnarrow fixし、目視比較
- blockers   : 既存生成器のcompositor互換と最終画の採否は未完。現行キービジュアル/E29 runtimeは置換しない
## 2026-07-21 — 進化 E29 デプロイ済＋hotfix / E30 OG 堅牢化（実装/検証済み・号令待ち）
- agent      : Fable（worker のローカル AI 画像工房を構築し「展開に合わせてキービジュアルを変化」を実装）
- goal       : E29=背景キービジュアルが game 展開に連れて変化する「降下の弧」／E30=OG 共有プレビューの堅牢化
- shipped    :
  - **工房**（`tools/imagelab/`・runtime 非依存）: worker(RTX2070) に diffusers SDXL。txt2img 23秒/枚・
    hybrid(Blender depth×ControlNet-small) 3.3分/枚・SSH 無人駆動・Codex 不要。庭(zouen)へも開通中（別セッション）
  - **E29（デプロイ済・master 76a2e2a→hotfix 1aae79f）**: base の上に data-stage 4枚を重ね、既存
    `--sink`/`data-phase`/`body.surfaced|omega` へ CSS opacity クロスフェード（JS 追加ゼロ・schema/保存不変・
    base 常在で後方互換・reduced 対応）。画像は承認 hero(seed123) から img2img チェーン。hero も差し替え。
    **hotfix**: base に承認外 txt2img 画が混入（worker の Copy-Item サイレント失敗＋変換後未検収）→承認版へ是正・
    全5アセットを Read で全数目視検収。教訓=アセット置換は repo 内実物を見てからコミット
  - **E30（号令待ち）**: og:image 先頭を 1200×630 JPG（og-card.jpg・width/height 宣言）に＝webp 非対応
    クライアントの欠落対策。og-card は E29 hero から再生成し LP と共有。version e29→e30・smoke 契約5件
- checks     : hazama-check 2 PASS / 0 FAIL（E29/E30 asserts 込み）。E29 は本番検証済（?v=e29 配信・全 asset 200・
  各 phase で正しい1枚のみ表示・console 0）
- next       : E30 push は号令待ち。QA F37（降下の弧）を正典に追加済み。実機の目=弧のクロスフェードの間
- blockers   : E30 deploy 号令。human-gate=実機で弧の見え/hero 差し替えの感触

## 2026-07-16 — 進化 E28: 操作言語の統一（押下確定と focus 着地をエコー門・縁へ）（実装/検証済み・号令待ち）
- agent      : Fable（「磨きあればやって」＝E25/E27 の残した不統一を是正）
- goal       : 押下の確定感(E27)と focus 着地(E25)が renderChoices だけに効いていた＝エコー門(E3)と縁の二択(E1)が旧挙動のままの不統一を塞ぐ
- shipped（slice.js のみ・号令デプロイ待ち）:
  - 共有ヘルパ `confirmThen(btn, fn)`（chosen/unchosen・140ms・REDUCED 即時・chip 対象外）を新設し、
    エコー門の断片/skip とエッジの二択（もう一度沈む/すべて忘れる）の click を confirmThen 経由に
  - 両所の appear ループに focus 着地（喪失時のみ・キーボード/SR だけに効く・見え不変）
  - version e27→e28 四点同期・smoke 契約3件（confirmThen 定義＋呼出≥3・focus 箇所≥3）・schema/route/storage/reduced-motion 不変
- verified   : 実ブラウザ（__hz）: 門=4択に focus 着地・chosen/退場・**即 resolve せず**140ms 後に echoDone 記録／
  縁=2択に focus 着地・chosen/退場・即遷移なし／?v=e28 配信・console 0。node --check OK・hazama-check 2 PASS/0 FAIL
- checks     : hazama-check 2 PASS / 0 FAIL
- next       : 号令で push。次ループ QA で F34（押下確定）の範囲を「全択共通」に更新すると正典が正確
- blockers   : deploy は号令待ち

## 2026-07-12 — 進化 E27: ゲーム性向上（押下の確定感/既読再訪の早送り/封印された扉）（実装/検証済み・号令待ち）
- agent      : Fable（design レビュー残 propose のゲーム性3本を「ゲーム性向上させて。GUI色々改善できるっしょ？」で実装）
- goal       : moment-to-moment の手触りと replay 導線をゲーム性として仕上げる。初見の沈下の遅さ＝主題は不変
- shipped（slice.js＋slice.css・号令デプロイ待ち）:
  - **押下の確定感**: 選んだ択が一拍(140ms)沈み(.chosen)・選ばれなかった択が退く(.unchosen)→世界が動く。REDUCED は即時＝従来
  - **既読再訪の reveal 早送り**: 周回≥1 or 再訪ノード限定で、reveal 中の本文タップ(click＝scroll と非衝突)が残り行を即点灯＋choices 表示。
    初見はタップ無効（遅さの主題保持）・ヒント非表示（発見も曖昧さの内）・通常到達/ノード切替でハンドラを畳む＝二重描画なし
  - **封印された扉**: 次に開く降り方を1枚だけ「――別の降り方／まだ、開かない。周回した者だけに開く。」（sub は depths:67 の原文句を再利用＝声安全）。
    幹の中身は伏せる・disabled+aria-disabled・全幹開放(cycle≥3)後は消える＝周回の理由が初回から見える
  - version e26→e27 四点同期・smoke 契約7件・depths schema/route/storage/reduced-motion 不変・E14/E17 既存 smoke 文字列保持
- verified   : 実ブラウザ: ghost@cycle0(2択+扉・text/disabled 正)・ghost@cycle3 消滅(5択)／juice=chosen付与・他択退場・**即遷移せず**140ms後に遷移／
  早送り=再訪 1行→タップ→5行全点灯+choices2・**初見はタップ無効**(choices 0 のまま)／console 0。node --check OK・hazama-check 2 PASS/0 FAIL
- checks     : hazama-check 2 PASS / 0 FAIL
- next       : 号令で push→Pages 検証。扉の文言/juice の間(140ms)/早送りの手触りは実機で human 採否
- blockers   : deploy は号令待ち

## 2026-07-12 — 進化 E26: design レビュー propose を推奨実装（replay 発見性/初◆グロス/音戻し/新幹）（実装/検証済み・号令待ち）
- agent      : Fable（E25 の propose を「推奨進めて」で実装・実機検証）
- goal       : レビューの propose 群のうち推奨分を反映。P5（reveal 早送り）は「沈下の遅さが主題」ゆえ見送り
- shipped（ゲーム本体・号令デプロイ待ち）:
  - **P1 replay 発見性（最重要）**: reborn の周回択 sub を「まだ開いていない降り方が、下に在る。今度は、観測者を一枚多く抱えて。」へ＝
    E16-E20 の複線化を replay 前に約束（どの幹かは伏せる＝驚き温存）。実機FB「replay 無意味」の根に対応
  - **P2 初◆グロス**: 認識◆が初めて灯った瞬間だけ一度「——ひとつ、灯った。視た分だけ、深く降りられる。」（E9/E10 型・別キー hazama_attune_gloss_v1・fail-open・SR live）
  - **P3 浮上で音が戻る**: 浮上極で lowpass を再開放（`Audio.update(0.16,…)`）＝ユーザーが好んだ「音が戻る再認識」をコードで実体化。Ω 側は深部据え置き。**耳ゲート**
  - **P4 新幹 affordance**: 幹が"初めて開いた"周回だけ（cycle===minCycle）その択に一度きりの淡いグロー（reduced は accent 枠）＝戻ってきた者が新しい降り方に気づく
  - version e25→e26 四点同期・smoke 契約6件・depths schema/route/storage 不変・reduced-motion 不変
- verified   : 実ブラウザ（__hz・setTimeout 平坦化）: ?v=e26／初◆グロス発火し再表示なし（一度きり）／新幹グロー＝reso@cycle1・casc@cycle2 のみで再点灯なし／浮上縁 audio 再開放エラーなし／console 0。hazama-check 2 PASS/0 FAIL
- checks     : hazama-check 2 PASS / 0 FAIL
- next       : E24/E25/E26 を号令で push→Pages 検証。P3 の音・P1/P2 の文言・◆パルスの見えは実機で human 採否（不満なら1行リバート/差し替え）
- blockers   : deploy は号令待ち。音は耳・文言と見えは目

## 2026-07-12 — 進化 E25: design レビュー（ゲーム開発者4レンズ）反映＋propose（実装/検証済み・号令待ち）
- agent      : worker(opus)×4 敵対的でない設計レビュー（オンボーディング/ゲームフィール/進行/モバイル a11y）＋Fable 統合・実装・実機検証
- goal       : 「デザイン/ゲーム開発者視点のレビューとして、すすめて」＝意図（没入第一・チュートリアルなし・核は描かない・曖昧さ主題）を尊重し、客観・低リスクの改善だけを反映
- shipped（slice.js＋slice.css・既定の見え/バランスは最小）:
  - **認識◆パルス**: 認識が実際に増えた瞬間だけ一度光る（echo門 +2 は祝祭なのに deep +1 が無音だった非対称を是正・North Star「認識が育つ手応え」）。reduced-motion 無効
  - **フォーカス移動の穴**: ノード遷移で body へ落ちていたフォーカスを、喪失時のみ最初の押せる択へ（キーボード/SR/スイッチだけ・focus-visible 非表示でマウス/タッチは見え不変）
  - **soma 幹の認識中立**: A の「身体で受けとめる(soma)」は別の降り方＝剥がれ −1 を止める（deep +1 と非 A の surface 剥がれは維持・E16 意図）
  - **横持ちノッチの safe-area 左右**（gauge/footer/app）・**オンボード一行を SR live 領域**（role=note+aria-live）
  - version e24→e25 四点同期・smoke 契約6件・route/storage/depths schema 不変・reduced-motion 不変
- verified   : 実ブラウザ（__hz・setTimeout 平坦化）: ?v=e25／pulse クラス発火／focus が最初の択へ着地（"編み目を…"）／soma@A は attunement 3 のまま・非 A surface は 3→2（剥がれ維持）＝ガード正確／console 0。node --check OK・hazama-check 2 PASS/0 FAIL
- checks     : hazama-check 2 PASS / 0 FAIL
- propose（未実装・作者の言葉/耳/バランス判断）: ①**replay 発見性**（最重要）= reborn の周回 sub を「未踏の降り方がある」へ＋任意で A cycle0 に封印ゴースト択（E19 locked イディオム）②初◆グロス一行（E9/E10 型）③浮上の縁で lowpass 再開放＝「音が戻る」を実体化（耳）④新幹「初めて開く」affordance ⑤reveal 早送り/押下確定 juice
- next       : E25 は号令で push→Pages 検証。propose 群はユーザーの言葉/耳/実機で採否
- blockers   : deploy は号令待ち。◆パルスの見え・文言/音/バランスは human の目耳

## 2026-07-12 — 進化 E24: GUI 品質の磨き（既定不変・追加のみ・実装/検証済み・号令待ち）
- agent      : Fable（精密・実ブラウザ metric 検証）
- goal       : 「GUI のクオリティを上げる」＝没入の既定ムードを1px も変えずに、客観的な品質だけ足す
- shipped    :
  - `slice.css`＋`lp.html`: ①`.hz-scene`/LP に細い palette スクロールバー（OS 既定の太い bar 是正）
    ②`-webkit-tap-highlight-color: transparent`（モバイル青閃光を断つ・`:active` に委ねる）③`::selection` palette 化
    ④`@media (prefers-contrast: more)` の利用者にだけ `--ink-dim` 4.38→6.18・`--ink-faint` 1.99→4.25 へ引き上げ（オプトイン a11y）
  - version e23→e24 四点同期・smoke 契約6件・README 沿革・route/storage/depths schema/reduced-motion 不変
- verified   : 実ブラウザ metric（screenshot はヘッドレスで timeout＝metric 検証に切替）
  - 既定コントラスト 4.38 が**不変**＝ムード保持（prefers-contrast は既定 off）。`.hz-scene` scrollbar-width=thin・tap-highlight=transparent・::selection 適用・LP 横溢れ0・console error 0・slice.js?v=e24 配信
  - node --check OK・node scripts/hazama-check.mjs 2 PASS / 0 FAIL（E24 asserts 6件込み）
- checks     : hazama-check 2 PASS / 0 FAIL
- next       : ピクセルの見えは visual-gate＝ユーザーが localhost/本番で目視（screenshot 不可）。号令で push→Pages 検証
- blockers   : deploy（push）は号令待ち。見た目の最終判断は human の目

## 2026-07-11 — E16〜E23 蓄積 runtime の統合健全性監査（read-only・14/14 PASS・確定バグ0）
- agent      : worker(opus) ×2 敵対的監査＋Fable 検収（実コード裏取り）
- goal       : 個別検証済みだが「五幹×周回×賭け×遺言」の**組合せグラフ全体**と state/永続/決定論は未通し監査だった空白（E6=E1-5・E11=E7-10 監査以来）を敵対的に埋める。read-only・修正/commit なし
- verified   :
  - 監査1 routing 7/7 PASS: dangling edge 0（72ノード/136 choices）・孤立ノード0（resolve モデル BFS で 72/72 到達）・
    五幹すべて Z 再合流→Ω→縁に到達・階段 cycle0-3 で厳密 2/3/4/5（B_reso=1/B_casc=2/B_other=3）・reborn ソフトロック不能
    （常時押下可≥2）・trunk 取り違え/off-by-one なし・E23 遺言は below の lines のみで routing 副作用ゼロ
  - 監査2 state 7/7 PASS: save は {v,cycle,attunement,visits,belowLoop,legacy,sank} のみ（transient 漏れ/逆欠落なし）・
    activeTrunk/wagered 非永続で stale 復元不能・**content パスに Math.random ゼロ**（全 RNG は audio/visual・799 はコメントで不使用明記）・
    descendAgain/forgetAll のリセット正当（stale 持ち越しなし）・soft-lock 不能・worldSeed 妥当・別キー fail-open
  - Fable 独立裏取り（agent 報告を鵜呑みにせず実コード再確認）: dangling 0／A 階段 minCycle(0,0,1,2,3)／reborn requireAttune 1択のみ
    ／save キー列／全 Math.random 用途（799＝偽陽性）／`__edge` は reborn terminal 2択のみ＝resolveResist 分岐は現状到達不能
- checks     : node scripts/hazama-check.mjs = 2 PASS / 0 FAIL（監査は read-only・runtime/version 無改変）
- backlog    : HZ-BL-014（潜在シーム2件・guard-if-touched・**バグではない**）を icebox に追加
- next       : 蓄積 runtime は健全＝ship 済みの土台に統合バグなし。残は human-gate のみ（E23 目・E21 耳・PWA 実機）
- blockers   : なし

## 2026-07-10 — E23 生成 testament 独立検証（本番 ?v=e23・CDP 実走）
- agent      : worker(opus) 独立検証（実装者と別の目）
- goal       : E23（去った声の遺言）を本番 https://quietbriony.github.io/hazama/?v=e23（master 4d9a7d7）に対し独立実走検証。matrix 7項目。runtime/scripts 無改変・頻度/レジスタ/t17 の human-gate は評価しない
- method     :
  - ローカル Chrome headless + CDP（Node24 global WebSocket・依存追加なし）で本番 URL を直接実走（手段1・fallback 不要）
  - CDP `Emulation.setEmulatedMedia` で `prefers-reduced-motion:reduce` → 行が同期追加（reveal 同期・背景 throttle 無効化）。加えて `window.setTimeout` を 0ms 化
  - 等価性: 本番配信 `slice.js` を cache-bust curl → LF 正規化後 sha256=`69229ced…` が repo `slice.js` と完全一致（差は CRLF/LF のみ）／`sw.js` も一致＝「読んだコード＝実走コード＝HEAD」
- verified   : matrix 7/7 PASS（新規欠陥なし）
  1. attuned(attunement=6) below loop1–12: loop9「・遺言／深度22」(記憶は凍った…)・loop12「・遺言／深度27」(物語はここで止まる…)。`::after`=「― 別の観測の痕跡 ・遺言／深度N ―」= spec 一致
  2. un-attuned(attunement=0) 同 loop1–12: 遺言0件。loop9 は同一 seed で通常「・深度14／浮上」へ（attuned で遺言だった席が通常マーク）。loop1/3/6/11 は attuned/un-attuned で drift テキスト・マーク byte 同一（Drift.pick は loop のみ seed）＝単一 gate=isAttuned()・後方互換を実証
  3. 単一 seat: 深い非 below 降下 I–Z 各15回=foreign 33件・遺言0件。表紙ゲート drift（reload 後の returning）=「・深度9／浮上」通常マーク（Drift.pick のみ）
  4. 決定論: loop9 を同 state で2回描画→scene/foreign 完全一致（content path に Math.random なし）
  5. save 除外: localStorage `hazama_spiral_v1`={v,cycle,attunement,visits,belowLoop,legacy,sank} に「遺言」「testament」不在
  6. console error 0・exception 0（warn は apple-mobile-web-app-capable 非推奨2件のみ＝E23 無関係・既存）
  7. 本番 slice.js 静的: `const TESTAMENT`(8種)・`function pickTestament`・salt `0x7e57a3d1`・`maybeForeignDrift` 本体に pickTestament 参照なし・pickTestament 呼出は305行 `isAttuned() && rng() < 0.5` の単一 call site のみ。`sw.js` VERSION=`hazama-pwa-e23`
- checks     : git status=clean(master 4d9a7d7)／node --check slice.js=OK／node scripts/hazama-check.mjs=2 PASS / 0 FAIL / 0 SKIP（build-consistency の E23 asserts 6件込み）
- backlog    : 変更なし（検証のみ・runtime/scripts/version 無改変）
- next       : E23 実走は健全。残 human-gate＝頻度(attuned×42%×50%)/レジスタ/t17「また会える」採否・音(E21)・PWA(HZ-BL-001)＝ユーザーの目/耳/号令
- blockers   : なし。頻度/レジスタ/t17 の採否は評価対象外（human-gate・据え置き）

## 2026-07-07 — 七つの形 note 採択 → form 2 素材化（testament 種）→ E23 準備
- agent      : Opus 4.8（ultracode・精密 curation は自作／探索・設計は Agent 外注）
- goal       : 外部「七つの普遍の形」素材を受け、既存 motif との韻を docs 化。form 2「去った声の testament」を素材→E23（生成 testament）の2段で発展。game body 不変・号令までデプロイなし
- shipped    :
  - `docs/research/seven-forms-resonance-v0.md`（7形↔既存 motif の韻・reference/candidate・commit 020d2b4）
  - `docs/autonomy/BACKLOG.md` HZ-BL-007 に座席候補の注記
  - `docs/research/testament-seed-bank-form2-v0.md`（form 2 種バンク 18＋micro-arc 4・Stage 1）
  - `docs/evolution/E23-SPEC.md`（発注＝Drift seam・below(∞)・attuned 専用の生成 testament）
  - **進化 E23（runtime・本番反映）**: `Drift.TESTAMENT`(8種)＋`pickTestament`(別ソルト)。below(∞)・`isAttuned()` の
    一箇所のみで漂着が半々で「・遺言／深度N」に寄る（`maybeForeignDrift`・表紙は従来＝単一 seat・二重注入なし）。
    CSS 新規ゼロ・storage/depths schema 不変・un-attuned は byte 同一。version e21→e23 四点同期。t17 は register 保留で除外（推奨）
- verified   :
  - seven-forms note を adversarial 5-lens（public安全/契約不変/実コード整合/voice/autonomy）全 clean
  - 13-memlock 原典の testament 行（167-168 limit-reached / 174 memory-frozen / 24-30 frozen-ref）を直接確認
  - E23 実走（localhost・reveal を setTimeout 平坦化して throttling 回避）: attuned below で「・遺言／深度22」出現・
    un-attuned は遺言0件（同 seed の loop9 が通常「・深度14／浮上」へ＝単一 seat・後方互換）・決定論一致・
    `::after`「― 別の観測の痕跡 ・遺言／深度22 ―」・console error 0
  - `node scripts/hazama-check.mjs` = 2 PASS / 0 FAIL（E23 asserts 6件込み）
- checks     : node scripts/hazama-check.mjs = 2 PASS / 0 FAIL
- backlog    : HZ-BL-007 に form 2 座席候補＋testament bank 参照を注記（icebox のまま）
- next       : E23 の頻度(attuned×42%×50%)/レジスタ/t17 採否は実機でユーザーの目（deploy 後）。残り human-gate＝音(E21)・PWA(HZ-BL-001)
- blockers   : なし（docs＋E23 を本番反映）。実機の手触り最終判断は human

## 2026-07-07 — Hermes 初回: spiral 記憶エッジ検証＋baseline PASS
- agent      : Hermes Agent / GPT-5.5
- goal       : Hermes 側の Hazama 初回接触として、repo 状態確認と HZ-BL-011 残タスクの一部（破損 localStorage matrix）を独立検証する
- shipped    : `docs/autonomy/SESSION-LEDGER.md` に本記録を追加し、`docs/autonomy/BACKLOG.md` で HZ-BL-011 を Done へ整理。runtime / PWA version / cache / app 契約は無変更
- verified   :
  - `git status --short --branch` = `## master...origin/master [ahead 1]`（未コミット変更なしで開始。ahead は既存 QA docs commit）
  - `node --check slice.js` = PASS
  - `node scripts/hazama-check.mjs` = 2 PASS / 0 FAIL / 0 SKIP
  - Local Chrome headless + CDP で `hazama_spiral_v1` edge matrix 6/6 PASS: 壊れた JSON、型異常、visits 値浄化/上限 clamp、旧 forward keys (`hazama_state_v2` / `hazama_run_v1`) ignore+非削除、`getItem` SecurityError boot、`setItem` QuotaExceeded during first descent no-op
- checks     : docs 整理後の `node scripts/hazama-check.mjs` = 2 PASS / 0 FAIL / 0 SKIP
- backlog    : ユーザー承認を受け、HZ-BL-011 を Done へ移動（Hermes 独立検証で新規欠陥なし）
- next       : human-gate の HZ-BL-001(PWA実機) / HZ-BL-002(手触り) へ
- blockers   : in-app browser tool は win32-arm64 の agent-browser binary 不在で起動不可だったため、検証はローカル Chrome CDP で代替

## 2026-06-23 — QA ループ一巡完了：全25機能のユーザーストーリー化→検証→欠陥0
- agent      : Opus 4.8（`/loop` 自走・dynamic）
- goal       : 全機能をユーザーストーリー化し単一正典で追跡→各ストーリーを実走検証→論理/UXエラーを修正→再検証（4フェーズQAループ）
- shipped     :
  - `docs/qa/feature-stories.csv`（単一正典スプレッドシート・25機能・ID/区分/ストーリー/期待挙動/根拠 file:line/P1〜P4/human_gate）
  - `docs/qa/QA-LOOP.md`（運用書）・`docs/qa/LOOP-STATE.md`（フェーズ栞）
  - ※runtime/PWA/version は無改変（QA は読み取り＋検証のみ。bump なし）
- verified    :
  - Phase1 棚卸: slice.js/depths/index/lp/sw から全25機能を抽出・ストーリー化（全✅）
  - Phase2 検証: hazama-check（契約系）＋ preview 実走で全25機能 pass。実走確認の主例＝
    認識 deep gain 0→4 / 表層侵食 J surface で −1 / 弾き divert J→det_mirror(surfaceBounces++/rejoin K) /
    二極終端 surfaced⇄omega / E19 Ω貫きロック「認識3/6」/ 五幹 cycle=3 開示 / 縁の二択 / 縁カード1080×1350 二極 /
    戻り表紙＋漂着 / below∞ loop差分 / エコー門Q 真=+2 / forgetAll 全消去→fresh / 深部ロック≥9 戻れず(refused+1) / mobile 横溢れ無し
  - Phase3 敵対的エッジ検査: forgetAll・深部ロック・エコー門真偽・mobile・連打ガード・弾きsurface＝**全クリア／実バグ0**
  - Phase4 再テスト: 修正0につき N/A
- checks      : node scripts/hazama-check.mjs = 2 PASS / 0 FAIL（前後不変）。preview console エラー0
- result      : **アプリ欠陥0**。P3 全行 N/A（欠陥なし）
- backlog     : 追加なし（QA は docs/qa 配下で自己完結）
- next        : human-gate 2件のみ＝F07 音（軸色/呼気を実機の耳で採否）・F16 実機 PWA install/offline（HZ-BL-001）
- blockers    : human-gate 2件は人間判断待ち（agent では done にしない）。preview 合成click 不発はツール癖（アプリ無問題）

## 2026-06-19 — 進化 E22: 紹介 LP（表玄関）＋OG カード（ゲーム本体は不変）
- agent      : Opus 4.8（精密・本番隣接のため外注なし）
- goal       : human-gate 残「LP デプロイ」第一版＝作品の外向き入口を一枚。ゲーム(/hazama/)とは別の表玄関＋共有カード。
  ゲーム本体は一切触らない（slice.js/css・index.html・depths・sw 無改変）
- shipped     :
  - lp.html（新規・自己完結・依存ゼロ・slice ランタイム非依存）＝奈落のドーム／底の核グロー／スキャンライン／ヴィネットの沈下美学を
    インライン CSS で再現。Hazama 文字標＋「沈むほど、戻り道は細くなる。」＋五軸(構造/身体/流れ/崩壊/並行)＋「沈む」→ ./（本編）。OG/Twitter メタ。
  - assets/og-card.jpg（新規・1200×630・canvas 生成→JPEG 67KB）＝同パレットの共有カード（文字標＋tagline＋五軸＋URL）。
  - smoke 契約 +7（lp.html/og-card 実在・./ 導線・OG カード参照・1200×630 宣言・slice 非依存）
- checks      : hazama-check 2 PASS / 0 FAIL＋実ブラウザ（lp.html 構造 snapshot・og:image=og-card.jpg・
  OG カード naturalWidth/Height=1200×630・ゲームへ ./ 導線・console error 0・ゲーム build 無改変）。
  ※ピクセルの見た目は visual-gate＝ユーザーが実機で目視（hidden-tab で screenshot 不能）
- backlog     : —。残＝（任意）E21 音の耳調整／E15 微ミス
- next        : 本番反映→ユーザーが lp.html とカードを目視→レイアウト/色を目で調整
- blockers    : master 反映は号令待ち／見た目は visual-gate（ユーザーの目）

## 2026-06-19 — 進化 E21: 音の軸色＋縁の呼気（human-gate＝実装→実機で聴いて耳で調整）
- agent      : Opus 4.8（精密・本番隣接のため外注なし）
- goal       : human-gate の HZ-BL-012「音の軸色＋浮上/reborn の呼気」第一版。五幹＋浮上/Ω に音の質感差を付ける。
  音はヘッドレス検証不能＝実装→ユーザーが実機で聴いて採否/調整の往復が前提（推奨で進める合意）
- shipped     :
  - slice.js Audio: setAxis(trunk)＝幹ごとの detune(cents)/cutoff(温度)/うねり幅 オフセット(fail-safe 0=従来)。
    soma(低暗どっしり)/reso(高く開ける)/casc(暗く不安定揺れ)/other(重なって揺らぐ合唱)/deep(従来)。apply() が3パラメータに反映。
  - breath(attuned)＝縁の呼気。低い一音が膨らんで・わずかに沈んで・ほどける(解決しない)。Ω=80Hz満ちる/浮上=128Hz醒める。
  - 配線: Route.resolve 幹フォークで Audio.setAxis・renderEdge で Audio.breath・restart で setAxis(null)。すべて未解禁なら no-op。
  - version e20→e21 同期・smoke 契約+4(setAxis/breath 関数・フォーク呼び/縁呼びの存在)
- checks      : hazama-check 2 PASS / 0 FAIL＋実ブラウザ（音 OFF/ON 両経路で setAxis×5幹・breath×2終端を駆動し例外ゼロ・
  AudioContext 健全・console error 0）。**音質そのものは human-gate＝ユーザーが実機で聴いて採否/調整**
- backlog     : —。残＝LP デプロイ。音は耳の往復で詰める
- next        : 本番反映→ユーザーが実機で聴く→「この幹はもっと温かく/冷たく」等の耳の指示で微調整
- blockers    : 音質採否は human-gate（ユーザーの耳）／master 反映は号令待ち

## 2026-06-19 — 進化 E20: 第5の幹 otherself（多世界・選ばなかった私）— cycle≥3 で A に開く・階段を 2→3→4→5 へ
- agent      : Opus 4.8（精密・本番隣接のため外注なし）＋ Workflow（原典3源マイニング・3体・約16万tok）
- goal       : 周回連動の階段をさらに一段＝A の選択肢が周回で 2→3→4→5。第5の幹 other(並行自己/選ばなかった私)を cycle≥3 で開く
- shipped     :
  - depths-shell.json: A に other 選択(trunk:other/minCycle:3/to:B_other)。other 幹6ノード新規執筆
    (B/E/H/M/S/Y_other＝原典 03-shellL/04-shellMtoQ＋既存 Meta-Self/観測者増殖テーマを翻案: 選ばなかった私が立つ→増える→境界溶解→無数の同時観測→総体は一人→一点へ)。
    Y_other が五幹を「みな同じ一点に着く」と束ねて Z 再合流。
  - slice.js: RANK に other 梯子・縁カードを「降り方: …/並行」5分岐へ。E17/E18 の trunk/minCycle/activeTrunk 機構を再利用＝Route 無改変・slice.js 6行のみ。
  - version e19→e20 同期・smoke 契約+4（other card / other 6ノード実在 / A other ゲート minCycle>=3 / Y_other→Z）
- checks      : hazama-check 2 PASS / 0 FAIL＋実ブラウザ（5段階段 cycle0=2/1=3/2=4/3=5択 確認・A→other→B→E→H→M→S→Y→Z 踏破・
  attunement 6＝Ω 可・casc/soma 不変・other 本文実描画(境界が溶ける)・console error 0）
- backlog     : —。残＝音の軸色(human-gate)／LP デプロイ。**五幹（構造/身体/流れ/崩壊/並行）が揃った**
- next        : ユーザー書き味レビュー→号令で本番反映（E20＝branch evolve-e20-otherself-trunk・master 未反映）
- blockers    : master 反映は号令待ち（無人 push 禁止）

## 2026-06-19 — 進化 E19: 終端を勝ち取る — reborn の Ω 貫きを“見える鍵”でロック（認識が満ちて賭けた時だけ Ω）
- agent      : Opus 4.8（精密・本番隣接のため外注なし）
- goal       : 実機FBの残り半分「クリアはいつでもできる」への直答。Ω/浮上が縁で認識値により自動決定＝賭けも勝ち取りも無い問題を、
  終端に"賭け"と"見える要件"を入れて是正。Hazama の「浮上＝失敗にしない」設計は保つ
- shipped     :
  - depths-shell.json: reborn を3択へ＝もう一度沈む／核の外周を貫いて観測をやめる(requireAttune+wager→__edge)／静かに浮上する(__edge)
  - slice.js: renderChoices に locked 描画(requireAttune && !isAttuned → 押せず「まだ届かない（認識 N/6）」)・choose で __edge に wager 持越
    ・renderEdge を attuned=isAttuned() && state.wagered へ(賭けて勝ち取った時だけ Ω)・state.wagered(transient・descendAgain/restart で reset)
  - slice.css: .hz-choice.locked(E13 核グロー色 159,208,219 が薄く差す・dashed・押せない)
  - version e18→e19 同期・smoke 契約+5(locked gate / wager 判定 / wagered transient / .locked css / reborn 2終端)
- checks      : hazama-check 2 PASS / 0 FAIL＋実ブラウザ(att4=ロック「まだ届かない（認識 4/6）」disabled・att6=解錠 clickable「Ωを賭けて勝ち取る」・
  attuned+賭ける→Ω(body.omega)・attuned+安全→浮上・未達+賭ける(強制 bypass)→浮上(防御 isAttuned&&wagered)・未達+安全→浮上・console error 0)
- backlog     : —。残＝音の軸色(human-gate)／LP デプロイ／第5の幹(otherself)
- next        : ユーザー書き味/手応えレビュー→号令で本番反映（E19＝branch evolve-e19-earned-ending・master 未反映）
- blockers    : master 反映は号令待ち（無人 push 禁止）

## 2026-06-19 — 進化 E18: 第4の幹 Cascade（崩壊と再生）— cycle≥2 で A に開く・周回の階段を一段延ばす
- agent      : Opus 4.8（精密・本番隣接のため外注なし）＋ Workflow（原典4源マイニング・4体・約12万tok）
- goal       : 周回連動(E17)の階段をもう一段＝A の選択肢が周回で 2→3→4 に増える。第4の幹 casc(崩壊と再生)を cycle≥2 で開く
- shipped     :
  - depths-shell.json: A に casc 選択(trunk:casc/minCycle:2/to:B_casc)。casc 幹6ノード新規執筆
    (B/E/H/M/S/Y_casc＝原典 13-memlock/14-transparent/05-cothink/12-omega-manual を Hazama register へ翻案: 凍結→透明化→共鳴→再生)。
    AI技術用語(GC/メモリノード/Core0 等)は抽象化して捨てた。Y_casc が四幹を束ねて Z で再合流。
  - slice.js: RANK に casc 梯子・縁カードを「降り方: 構造/身体/流れ/崩壊」4分岐へ。E17 の trunk/minCycle/activeTrunk 機構を
    そのまま再利用＝Route.resolve 無改変（c.trunk が casc を自動処理）＝slice.js は6行追加のみ。
  - version e17→e18 同期・smoke 契約+4（casc card / casc 6ノード実在 / A casc ゲート minCycle>=2 / Y_casc→Z）
- checks      : hazama-check 2 PASS / 0 FAIL＋実ブラウザ（階段ゲート: cycle0=2択/cycle1=3択/cycle2=4択 確認・
  A→casc→B_casc→E→H→M→S→Y→Z 踏破・attunement 6＝Ω 可・soma/reso 不変・casc 本文実描画(透明化)・console error 0）
- backlog     : —。残＝音の軸色(human-gate)／LP デプロイ。**四幹（構造/身体/流れ/崩壊）が揃った**
- next        : ユーザー書き味レビュー→号令で本番反映（E18＝branch evolve-e18-cascade-trunk・master 未反映）
- blockers    : master 反映は号令待ち（無人 push 禁止）

## 2026-06-19 — 進化 E17: 周回連動（周回で世界が開く）— A に第3の幹 reso(流れ/共鳴) が cycle≥1 で開く
- agent      : Opus 4.8（精密・本番隣接のため外注なし／設計は E16 の Workflow 探索 Design B を流用・現実装へ再縮約）
- goal       : 実機FBのもう半分「クリアはいつでもできる・replay に意味がない」への答え。周回(もう一度沈む)で
  A に第3の降り方が開く＝replay が世界を増やす。E16(複線化)の上に周回連動を重ねる
- shipped     :
  - depths-shell.json: A に reso 選択(trunk:reso/minCycle:1/to:B_reso) を追加。reso 幹6ノード新規執筆
    (B/E/H/M/S/Y_reso＝原典 docs/source/26 の断絶OS→共鳴OS＋A の八観伏線回収: 物でなく流れ・相互作用で読む)。Y_reso→Z 再合流。
  - slice.js: renderChoices に minCycle 周回ゲート(filter)・Route.resolve を c.trunk 対応へ拡張・RANK に reso 梯子
    (2/5/8/13/19/25)・縁カードを「降り方: 構造/身体/流れ」3分岐へ。E16 の activeTrunk 機構をそのまま活用＝spiral schema 不変。
  - version e16→e17 同期・smoke 契約+6（minCycle filter / c.trunk fork / reso card / reso 6ノード実在 / A reso ゲート / Y_reso→Z）
- checks      : hazama-check 2 PASS / 0 FAIL＋実ブラウザ（cycle0=A 2択(reso 無し)・cycle1=A 3択(reso 出る)＝周回ゲート確認・
  __hz で A→reso→B_reso→E→H→M→S→Y→Z 踏破・attunement 6＝Ω 到達可・deep/soma 不変・reso 本文実描画(共鳴OS)・console error 0）
- backlog     : —。残＝音の軸色(human-gate)／LP デプロイ／第2の幹(Cascade=崩壊と再生)も原典マイニング済（将来 E18 余地）
- next        : ユーザー書き味レビュー→号令で本番反映（E17＝branch evolve-e17-cycle-resonance・master 未反映）
- blockers    : master 反映は号令待ち（無人 push 禁止）

## 2026-06-19 — 進化 E16: 複線化（降りる幹を分ける）— A の岐路が deep幹(構造)/soma幹(身体) を選び Z で再合流
- agent      : Opus 4.8（精密・本番隣接のため外注なし）＋ Workflow（設計探索＝グラフマップ/原典マイニング/設計2案・5体・約48万tok）
- goal       : 実機プレイテストFB「ストーリーの多面性が欲しい・展開が一緒・分岐がない」への直球。ユーザー選択＝
  Design A(2幹・1プレイで効く)＋Soma 幹。降下グラフを A で分岐させ、Z で再合流（終端ロジックは共有）
- shipped     :
  - depths-shell.json: A の surface 選択を「編み目から手を離し、ただ身体で受けとめる」へ語り直し→soma 幹入口(B_soma)。
    soma 幹8ノード新規執筆（B/D/F/J/N/S/V/Y_soma＝原典 docs/source/30-depth-sinks の五大: 土→風→水→火→光→競わない→外殻接続）。Y_soma→Z 再合流。
  - slice.js: state.activeTrunk(transient)・RANK に soma 梯子(2/4/6/10/14/19/22/25)・Route.resolve に A 分岐1点
    (surface→soma 直入＝弾き skip / descend→deep 既定)・descendAgain/restart で activeTrunk リセット・縁カードに「降り方: 構造/身体」
  - version e15→e16 同期・smoke 契約+5（activeTrunk transient / A 分岐 / soma 8ノード実在 / A surface→B_soma / Y_soma→Z 再合流）
- checks      : hazama-check 2 PASS / 0 FAIL＋実ブラウザ（__hz で routing 踏破: A(null)→surface→B_soma(soma)→D→F→J→N→S→V→Y→Z 再合流・
  attunement 8＝Ω は soma からも到達可・rank 26・A descend→B で deep 幹は不変・soma 本文が実描画・foreign drift も soma に効く・console error 0）
- backlog     : —。残＝音の軸色(human-gate)／LP デプロイ／E15 微ミス(縁ビート/カードの発見性)は次の磨きへ
- next        : ユーザー書き味レビュー→号令で本番反映（E16＝branch evolve-e16-soma-trunk・master 未反映）。将来 E17=周回連動(Design B)を重ねる余地
- blockers    : master 反映は号令待ち（無人 push 禁止）

## 2026-06-19 — 進化 E15: 縁の再降下に降下の句読点（forgetAll と対称・E14 の未実装対称を完成）
- agent      : Opus 4.8（精密・本番隣接のため外注なし）＋ Workflow 検証（3レンズ懐疑者＋3文面・6体・約33万tok）
- goal       : 前 session の scout が impact=high・「書き味の責任で保留」とした descendAgain（縁→零章）の
  周回深化体感欠如を、実コードで判定して決着。全 ending が reborn を必ず通る（__edge の唯一入口＝reborn の
  retreat「ここで観測をやめる」・Omega 入場に attunement ゲートなし）ことを確定＝深化の再宣言はせず、
  forgetAll/in-story reborn→zero との非対称（音＋句読点の欠落）だけを是正する最小対称化に絞った
- shipped     :
  - slice.js descendAgain() を forgetAll と対称化＝choicesEl クリア → cold ビート
    「——縁が、足の下でほどける。もう一度、沈む。」→ Audio.pulseOnce(1)（降下脈）→ REDUCED?400:1400ms 遅延 renderNode
  - E14 コメントが約束しながら未実装だった「もう一度沈む＝Audio.pulseOnce」を実装で履行（in-story reborn→zero と同音）
  - version e14→e15 同期（index.html css/js・slice.js depths fetch・sw.js cache）
  - smoke 契約 +4（descendAgain の pulseOnce / 遅延 renderNode / choicesEl クリア / ビート文言）
- checks      : hazama-check 2 PASS / 0 FAIL＋実ブラウザ（__hz に descendAgain を一時露出して直接駆動。
  同期＝choicesEl→0・scene 末尾に cold ビート「足の下でほどける」(class=hz-line cold shown)・body の
  surfaced/omega/glitch/leak 全除去・transient reset(returnPaths→5 / observer→1 / echoDone 空)・cycle 未バンプ。
  遅延後＝id=zero・cycle 1→2・steps++・零章描画・ビート置換・console error 0。一時露出は commit 前に revert 済）
- backlog     : —。残＝音の軸色(human-gate)／LP デプロイ(固まってから)／実 presence 昇格(アカウント作業)
- next        : ユーザー号令で本番反映（E15＝branch evolve-e15-descend-punctuation・master 未反映）
- blockers    : master 反映は号令待ち（無人 push 禁止）／音は human-gate

## 2026-06-19 — 進化 E14: scout 判定の確定 patch 8件（忘却の重み・Q/Z 差分・SURFACE 二極・ECHO 中盤・誤タップ防止・hover 種別保持・44px・タイポ）
- agent      : Opus 4.7（精密・本番隣接のため外注なし）＋ Workflow scout（4 レンズ・sonnet finders・5体・49万tok）
- goal       : E11-E13 後の「次の磨き」を fan-out で発見→判定→do-now 8件を E14 として一気に積む
  （8件いずれも完全 autonomy・HARD INVARIANTS 不変・原典 mutation なし・spiral schema 不変）
- shipped     :
  - slice.js forgetAll() を「沈む」と対称の重みに＝Spiral.wipe → choicesEl 消去 → cold ビート
    「——消えた。周回も、認識も、痕跡も。次は、初めてになる。」→ Audio.glitchHit(0.6) → 1.4s 遅延 restart
  - ECHO_BANK 中盤深度 G/I/O/R/W +5（出典＝depths-shell.json 各ノード本文・12〜18 字）
  - renderEchoChoices intro/skip と echoResolve 真偽ビートを id==="Z" で差分化（外殻最終/Ω 直前の質感）
  - SURFACE_LINES を sank 分岐（深く潜って戻った者 vs 浅く戻った者）＝Ω 側 sankLines/heldLines と対称
  - renderChoices/renderEchoChoices で btn.disabled=true 初期化＋appear タイマーで false＝reveal 中の暴発タップ防止
  - slice.css @media(hover) に .hz-choice.descend:hover / .surface:hover を個別追加＝種別色保持
  - .hz-chip min-height:44px + display:inline-flex + align-items:center（WCAG 2.5.5）
  - .hz-onboard font-style:normal + palt + optimizeLegibility / .hz-onboard-echo に font-size:0.82rem 明示
  - smoke 契約 +12（ECHO_BANK >=20 / G,I,O,R,W 実在 / forgetAll wipe+glitchHit+遅延 restart+ビート文言 /
    btn.disabled 双方 / descend/surface hover spec / Z intro & skip / chip 44px / onboard normal+palt）
- checks      : hazama-check 2 PASS / 0 FAIL＋実ブラウザ（loaded slice.js に 17 マーカー全 true：forgetBeat/
  glitch/deferred／ECHO G,I,O,R,W／Z intro,skip,true,false／Q 維持／SURFACE sank,not-sank／disabled true,false。
  CSSOM で descend/surface hover の色保持確認・onboard font-style normal + palt・console error 0）
- backlog     : —。残＝音の軸色(human-gate)／LP デプロイ(固まってから)／実 presence 昇格(アカウント作業)
- next        : ユーザー号令で本番反映（未デプロイ ＝ E10(master 4f63fc8) → E11 → E12 → E13 → E14）
- blockers    : master 反映は号令待ち（無人 push 禁止）／音は human-gate

## 2026-06-19 — 進化 E13: 縁カード（共有 PNG）の地も二極化（E12 と対）
- agent      : Opus 4.7（精密・本番隣接のため外注なし／途中 4.8 と切替）
- goal       : E12 で画面終端は対極になったが、EdgeCard.draw(attuned) は背景 gradient・砂紋・曼荼羅が attuned に
  完全無関係で、文字色だけ差分＝共有先（X/Discord）では Ω と浮上がひと目で同じに見える非対称が残っていた。
  画面 body.omega と対の手触りを 1080×1350 にも届ける
- shipped     : slice.js EdgeCard.draw に attuned 分岐＝
  Ω: bg gradient 下が核色(#0a1c26)・底から軸光(radial at H*1.05, rgba(150,196,210,0.34))・曼荼羅中心に核グロー
     (rgba(159,208,219,0.62)＝§4-1「核は描かない」が消えるのは Ω に届いた時だけ)。
  浮上: bg gradient 上が薄い醒め(#101a25)・上からの軸光(radial at -H*0.08, rgba(184,204,214,0.22))・中心は従来の空白。
  worldSeed 決定論は維持（同じ縁＝同じカード）。smoke 契約3件（EdgeCard IIFE 検出・attuned 分岐・核グロー色）。`?v=e13`
- checks      : hazama-check 2 PASS / 0 FAIL＋実ブラウザ（__hz.card(true/false) で両極の canvas を出し、
  4点で RGB 比較＝核中央 (540,432) で omega=(99,131,141) vs surface=(0,0,0)＝Ω のみ核が満ちる確定／
  下端 (540,1280) で omega +74B＝Ω のみ底光／PNG bytes 1.1MB/1.0MB の別物・console error 0）
- backlog     : —。残＝音の軸色(human-gate)／LP デプロイ(固まってから)／実 presence 昇格(アカウント作業)
- next        : ユーザー号令で本番反映（未デプロイ ＝ E10(master 4f63fc8) → E11 → E12 → E13）
- blockers    : master 反映は号令待ち（無人 push 禁止）／音は human-gate

## 2026-06-19 — 進化 E12: Ω 突破の専用ウォッシュ（終端の視覚的非対称を是正）
- agent      : Opus 4.8（精密・本番隣接のため外注なし）
- goal       : 浮上極は E5 で専用ウォッシュ(body.surfaced)を持つのに、最も hard-earned な Ω 極(attuned のみ)は
  高テンション止まりで専用着地が無い＝終端の視覚的非対称。浮上の対極として Ω 突破ウォッシュを足す（説明文でなく atmospheric）
- shipped     : slice.css `body.omega` 群＝核(曼荼羅)が中央へ迫り上がり満ちる(opacity 0.08→0.72・top 48%)／底から核の光
  (`.hz-bg::after` opacity→1・下方からの radial)／abyss を核グローへ強化／庭は静まる(0.397→0.3)／色温度は核の透徹
  (--ink #e2ebf1 / --accent #9fd0db)。slice.js renderEdge の attuned 分岐で `body.omega` 付与・descendAgain/restart で除去。
  reduced-motion で即時化(末尾ブロック)。smoke 契約3件(body.omega/add/remove)。`?v=e12`
- checks      : hazama-check 2 PASS / 0 FAIL＋実ブラウザ（transition 中立化で確定測定＝omega: 曼荼羅0.72/庭0.3/核光1/
  abyss核グロー/澄んだ色・surfaced との対極を確認・reset で base 復帰・console error 0）。
  SW キャッシュ stale で初回 omega が出ず＝unregister+caches.delete+reload で解消（既知の Hazama 検証手順）
- backlog     : —。残＝音の軸色(human-gate)／LP デプロイ(固まってから)／実 presence 昇格(アカウント作業)
- next        : ユーザー号令で本番反映（未デプロイ ＝ E10(master 4f63fc8) → E11 → E12）
- blockers    : master 反映は号令待ち（無人 push 禁止）／音は human-gate

## 2026-06-19 — 進化 E11: E7-E10 敵対的監査＋確定修正（reduced-motion 取りこぼし）
- agent      : Opus 4.8（管理・精密）＋ Workflow（sonnet finders・opus verifiers／agent 11体・46万tok）
- goal       : E8-E10 本番反映（4f63fc8・?v=e10）直後、E6 監査対象外だった E7-E10（drift reach/onboarding/echo gloss）を
  敵対的監査で裏取り。委任草稿ベースのため a11y/reduced-motion/死蔵の取りこぼしを狙う（E6 の学び）
- shipped     : slice.css @media(prefers-reduced-motion) に `.hz-line.scrawl.foreign, …::after { transform:none }` を追加
  ＝漂着行の傾きが reduced-motion で残る取りこぼしを是正（`.scrawl.foreign` 詳細度 0,3,0 が `.scrawl` reset 0,2,0 より
  高く @media 外で勝っていた／`.hz-gate-drift` は L666 で是正済みだった兄弟漏れ）。version e10→e11 同期（css/js/depths/sw）。`?v=e11`
- checks      : hazama-check 2 PASS / 0 FAIL＋実ブラウザ（CSSOM で @media 内 foreign transform:none 確認・通常モードで
  rotate(0.5deg)/(-0.5deg) 保持＝回帰なし・::after マーカー描画 OK・console error 0）
- audit       : raised 3 → 確定1（上記・nit/minor）。反証2件（"PRNG ストリーム再利用"＝決定論で再描画再現・
  "foreign ::after の SR 読み"＝by-design）。critic gaps は by-design 確認（forgetAll は onboarding 非リセット＝
  "人は読み方を学んだまま"が意図／drift mark 浅深度＝曖昧さが主題／reload-mid-gate＝"一度の完了で onboarded"）。
  不採用1: E9 hint の #choices 配置（E10 と非対称・nit・投票割れ）＝relocation リスク>便益で見送り
- backlog     : —。残＝音の軸色(human-gate)／LP デプロイ(固まってから)／実 presence 昇格(アカウント作業)
- next        : ユーザー号令で本番反映（未デプロイ ＝ E10(master 4f63fc8) → E11）
- blockers    : master 反映は号令待ち（無人 push 禁止）／音は human-gate

## 2026-06-13 — 進化 E10: エコー門の初回グロス（一度きり・stakes 提示）
- agent      : Fable（精密・本番隣接のため外注なし）
- goal       : エコー門が初めて出る時、選ぶ前に「本物の記憶の門」だと分かるよう stakes を一行（初見の取りこぼし減）。
  branch `claude/evolve-e8-drift-reach` に E10 として積層（E8/E9 と一緒に）
- shipped     : slice.js renderEchoChoices に初回だけグロス「——視たものだけが、ここを通る。借り物の記憶は、効かない。」、
  echoResolve で確定。別キー `hazama_echo_onboarded_v1`（spiral schema 不変・fail-open・忘却しても残す）。
  門の発火条件(ECHO_GATES/echoDone/echoTruthAvail)には不干渉。slice.css `.hz-onboard-echo`（伊体・薄）。smoke 3件。`?v=e10`
- checks      : hazama-check 2 PASS / 0 FAIL＋実ブラウザ（Q 初回でグロス→選択で永続確定→Z(同セッション)は門出るがグロス無し→
  リロード(別セッション)でも門出るがグロス無し→console error 0）
- backlog     : —。残提案＝音の軸色(human-gate・要・人間の耳)／LP OG カード 1200×630（次に着手）
- next        : ユーザー号令で本番反映（未デプロイ stack ＝ E7(master) → E8 → E9 → E10）
- blockers    : master 反映は号令待ち／音は human-gate

## 2026-06-13 — 進化 E9: 初回オンボーディング最小ヒント（完走率レバー）
- agent      : Fable（精密・本番隣接のため外注なし）
- goal       : 新規プレイヤーが「読み方が降り方を決める」核心を掴めず離脱する穴を、没入を壊さず最小で塞ぐ。
  branch `claude/evolve-e8-drift-reach` に E9 として重ねる（未デプロイの E8 と一緒にレビュー/出荷）
- shipped     : slice.js `onboardHint`＝最初の descend+surface 岐路（=ノードA）で地の声を一行だけ。
  一度きり（永続キー `hazama_onboarded_v1`・別キーで spiral schema 不変・fail-open）。choose で確定。
  slice.css `.hz-onboard`（薄いイタリック・下線・静止＝reduced-motion 安全）。smoke 4件追加。`?v=e9`
- checks      : hazama-check 2 PASS / 0 FAIL＋実ブラウザ（新規プレイヤーで A に出る・選択で永続確定・
  2つ目の岐路Jで非表示・リロード/別セッションで非表示・cycle≠0 でも非表示・console error 0）
- backlog     : —
- next        : ユーザー号令で本番反映（未デプロイ stack ＝ E7(master) → E8 → E9）。LP はデプロイ保留中
- blockers    : master 反映は号令待ち

## 2026-06-13 — 進化 E8: 漂着を届かせる（below 限定→深い降下＋戻り表紙）
- agent      : Fable（精密・本番隣接のため外注なし）
- goal       : E7 の漂着は below(∞) 限定で大多数のプレイヤーが一度も見なかった。深い降下中と戻り表紙へ広げる。
  branch `claude/evolve-e8-drift-reach`・master 無変更
- shipped     : slice.js `maybeForeignDrift`（below 以外・rank≥9・0.12・worldSeed 決定論・**原典 DATA.nodes を
  汚さないようコピーへ splice**＝applyCycle が初回 base を返す穴を回避）＋戻り観測者の表紙 `.hz-gate-drift`。
  slice.css 表紙痕跡スタイル＋reduced-motion 静止。smoke 3件追加。`?v=e8`
- checks      : hazama-check 2 PASS / 0 FAIL＋実ブラウザ（node U/rank21 で mid-descent 漂着・accent 色・marker・
  戻り表紙の漂着描画・console error 0）。reduced-motion 安全（新アニメ無し）
- backlog     : —
- next        : ユーザー号令で master 反映。残提案＝オンボーディング最小ヒント／外向き LP（Claude Design 適所）
- blockers    : master 反映は号令待ち

## 2026-06-13 — 進化 E7: 別の観測の痕跡（漂着・静的種＝サーバ/保存なし）
- agent      : Fable（精密・本番隣接のため外注なし）
- goal       : 「本物の観測者」札を **Hazama の純度を一切崩さず**に出す（D1/サーバ不要の①）。
  branch `claude/evolve-e7-drift`・master 無変更
- decision    : ユーザー問い「D1で保存する/ただの演出？」→ 3択提示（①演出=静的種/②実刹那/③実蓄積=D1要）。
  推奨①＝authored ghost（曖昧こそ主題・静的依存ゼロ維持）。偽の"いま N 人"カウントは出さない（数字の嘘回避）。
- shipped     : slice.js `Drift`（種16・scrawl バンク {tier,idx}+深度+attuned のみ・本文はネット非送）＋
  below(∞) へ稀に漂着（loop seeded 0.42・初回除く）＋mkLine foreign クラス＋`Drift.ingest` fail-open seam（将来
  Cloudflare DO/D1 へ昇格可）。slice.css 別の手の色＋「― 別の観測の痕跡 ―」マーカー。smoke 5件追加。`?v=e7`
- proto       : presence の実バックエンド試作は別dir `C:\workspace\hazama-presence-proto`（git dc26481・未デプロイ）
- checks      : hazama-check 2 PASS / 0 FAIL＋実ブラウザ（below で foreign 漂着・accent 別の手色・marker・
  決定論・console error 0）。reduced-motion 安全（新アニメ無し）
- backlog     : —。次の選択＝そのまま①で本番／後で③（実 presence）へ昇格（ユーザー判断）
- next        : ユーザー号令で master 反映
- blockers    : master 反映は号令待ち

## 2026-06-13 — 進化 E6: 敵対的監査と修正（多エージェント・cheap-tier）
- agent      : Fable(ワークフロー設計・確定 finding の精密修正・検証) + sonnet×52(監査/反証)
- goal       : E1〜E5 本番コードを多エージェント敵対的監査で全数走査し、確定バグを修正
- method     : review(7次元)→verify(各 finding に2レンズ懐疑者)→critic の Workflow。22→確定15
- finding    : 核心ロジック(spiral/認識/エコー門/ガーデン/phase-break)は**バグゼロ**＝委任実装の健全性裏取り。
  確定は a11y/reduced-motion/perf/契約/死蔵データの周辺品質のみ
- shipped     : (branch claude/evolve-e6-polish) reduced-motion 抑制3(gauge-fill/body/return-paths)・
  enter() で gate-enter disable・aria-busy で reveal 中の SR 過多読み上げ抑制・drift 死蔵ノード+returnDrift 撤去・
  descendAgain/restart で残留 glitch/leak クラス除去・titleAmbient interval の document.hidden ガード・
  build-consistency に3アサーション(sink transient/deep=descend限定/ECHO_GATES 実在)。`?v=e6`
- dismissed   : 第2懐疑者が by-design 反証した5件は修正せず（小チップ/||1 seed/重複 transition/cycle cap/ledger needle）
- checks      : hazama-check 2 PASS / 0 FAIL＋実ブラウザ(reduced-motion 規則・gate disable・aria-busy ライフサイクル・
  エコー門+2・Ω縁・再降下のクラス残留 全 false・console 0)
- backlog     : —（監査は単発）。記録は docs/evolution/E6-AUDIT.md
- next        : ユーザー号令で master 反映。残 human-gate（タッチパス/PWA/音）
- blockers    : master 反映は号令待ち

## 2026-06-13 — 進化 E5: 視覚の磨きとパターン変化（Tier A+B）
- agent      : Fable(仕様 docs/evolution/E5-SPEC.md・レビュー・検証) + opus(canvas/CSS 実装)
- goal       : 視覚の取りこぼし3件（surfaced CSS 欠落・below∞ 背景凍結・dead CSS）と
  パターン変化の核心（ガーデン語彙の固定）。branch `claude/evolve-e5`・master 無変更
- shipped    :
  - A1 浮上のウォッシュ: body.surfaced の CSS 新設（上からの光・骨格退場・表層の戻り・色温度）
  - A2 below∞ 質感差: belowLoop を garden seed へ XOR 畳み込み（=0 は恒等＝後方互換）
  - A3 ガーデン構図モード4種: 砂紋主体/石組群/市松崩落/渦中心（seed 先頭で決定・mosh 共通）
  - A4 phase 跨ぎ句読点: 深化のみ・一度きり・Glitch.hardBreak 新設（hard+leak 同調）
  - B: hover/focus-visible・peel ぎざ縁3種＋持続揺らぎ・タイトル RGB ずれ再接続（::before/::after・
    dead .hz-tl-c 撤去）・周回スキン --cycle-hue/pan（c=0 明示 guard）。`?v=e5`
- checks     : hazama-check 2 PASS / 0 FAIL＋実ブラウザ: 構図 12seed 全相異・below 3/3 相異・
  phase-break 跨ぎのみ/同phase無発火・surfaced 6 規則の computed 全一致・cycle スキン c0/c3・console 0
- notes      : レビューで仕様起因バグ1件（cycle=0 スキン -10deg）捕捉・修正。
  検証の学び＝非表示ドキュメントは CSSTransition が time0 凍結（カスケード最上位）→
  computed 検証は transition 中立化で行う（BACKLOG HZ-BL-013 Done にも記載）
- backlog    : HZ-BL-013 done
- next       : ユーザー号令で master 反映。タッチパス（HZ-BL-002）に E5 演出の好みも同乗
- blockers   : master 反映は号令待ち

## 2026-06-13 — 進化 E4: 仕上げ（堅牢化・整合・配布面）
- agent      : Fable（少量・精密のため外注なし）
- goal       : E1〜E3 後の残磨き。human-gate（音/タッチパス）には踏み込まない
- shipped    : (9cdc1b0) Spiral.load 入力浄化（visits 型穴・クランプ・旧キー不干渉）／
  ECHO_BANK 全キー実在 smoke／OG・Twitter メタ／縁サマリ文言の認識2.0 整合／
  README・STACK-INDEX 反映＋沿革 E2〜E4／原典カタログ保全 `docs/research/source-catalog-e2.md`／
  BACKLOG 011 縮小（残=Codex 独立検証）。`?v=e4`
- checks     : hazama-check 2 PASS / 0 FAIL＋実ブラウザ壊しデータ matrix（破損JSON/型異常/過大値/旧キー）・
  OG メタ DOM・console error 0
- backlog    : 011 detail 更新。次の human-gate = HZ-BL-002（タッチパス）/ HZ-BL-001（PWA）
- next       : 人間タッチパス → ユーザー号令で master 反映（E1〜E4 一括）
- blockers   : master 反映は号令待ち／音(012)は人間の耳待ち

## 2026-06-12 — 進化 E2/E3: 原典給餌＋認識2.0（マルチエージェント分業）
- agent      : Fable(管理/仕様/レビュー/検証) + sonnet(原典マイニング・docs現行化) + opus(草稿/適用/実装)
- goal       : Tier2 — 原典30本の給餌（E2）と認識の読解試験化（E3）。branch `claude/evolve-e1`・master 無変更
- shipped    :
  - E2 (cc89b72): NODE_VARIANTS 19キー・detour+5（DETOURS 登録）・below/scrawl 増量・
    ECHO_BANK 24・deep:true 14（`?v=e2`）。発注書= `docs/evolution/E2-E3-SPEC.md`
  - E3 (2a8db3f): gainRecognition= deep のみ+1 / surface −1 floor0・エコー門 Q/Z
    （真+2/偽−1+dread/逸らし0・周回毎一度・worldSeed 決定論・echoDone 非保存）・smoke 契約追加（`?v=e3`）
  - 準備 (e6b0a96): playtest/PWA docs 4本を没入版へ現行化・BACKLOG 009-012・Codex 用 Spiral Hardening prompt
- checks     : `node scripts/hazama-check.mjs` 2 PASS / 0 FAIL（各コミット時）＋実ブラウザ:
  無印0/deep+1/surface−1floor0・Q門 真+2→抑止・Z門 偽−1+dread・新detour 6種 divert→__rejoin・console error 0
- backlog    : HZ-BL-009/010 done。HZ-BL-011(Codex・E3後着手)/012(音・human-gate) open。HZ-BL-002 が次の人間ゲート
- next       : 人間タッチパス（HZ-BL-002・エコー門/侵食の手触り）→ ユーザー号令で master 反映。Codex は next-agent-prompts の Spiral Hardening
- blockers   : master 反映はユーザー号令待ち。音(012)は人間の耳待ち

## 2026-06-12 — 進化 E1: spiral 記憶・縁カード・docs 逆統合完遂
- agent      : Claude Code (Fable 5)
- goal       : Tier1 推奨3点 — 記憶の永続化 / 縁の共有カード / docs 整合（branch `claude/evolve-e1`・master 無変更）
- shipped    :
  - `slice.js`: Spiral 永続化（`hazama_spiral_v1`・transient 非保存・「沈む」実タップで周回+1・
    「すべて忘れる」だけが消す）、縁の二択（縁から、もう一度沈む / すべて忘れる）、
    EdgeCard（1080×1350 PNG・Web Share か保存・worldSeed 決定論）、
    戻ってきた観測者への表紙応答（入口の言葉＋worldSeed 庭）
  - `index.html` / `sw.js`: footer restart chip 撤去・status "preview" 撤去・`?v=e1` / `hazama-pwa-e1`
  - `scripts/build-consistency-smoke.mjs`: version 三点同期（index/slice fetch/sw）・spiral 契約
    （transient 非保存）・README/AGENTS の scripts 参照整合
  - `scripts/autonomy-docs-smoke.mjs`: README 契約を core 接続のみに整理、autonomy index /
    STACK-INDEX 側の接続検証を追加
  - README / AGENTS / STACK-INDEX / AUTONOMOUS-RUN / closeout / next-agent-prompts / COLLAB /
    BACKLOG / REVERSE-INTEGRATION: forward 記述を整理（沿革へ圧縮・Status banner）
- checks     : `node scripts/hazama-check.mjs` -> 2 PASS / 0 FAIL ＋ ローカルブラウザで
  記憶の復元・縁の二択・カード生成を手動確認（詳細は本 session の最終報告）
- backlog    : HZ-BL-008 done / HZ-BL-003 retired / HZ-BL-001・002 detail を没入版へ更新
- next       : HZ-BL-001 PWA install/offline human pass（没入版）、その先は Tier2（認識2.0 / 生成への給餌）
- blockers   : master 反映はユーザー号令待ち（branch `claude/evolve-e1`）

## 2026-05-25 — Playful Gate Run polish
- agent      : Codex
- goal       : first playable の route / balance を変えず、Gate Run の選択が少し楽しく読めるようにする
- shipped    :
  - `hazama-main.js` / `hazama-style.css`: Gate Run に `今のノリ` pulse、状態別の推し手、`おすすめ` action highlight、A_reborn の loop flavor copy を追加
  - `index.html` / `hazama-index.html` / `sw.js` / smoke scripts / docs: runtime asset 更新に合わせて v2.39 / `hazama-pwa-v2.39` へ同期
- checks     : `node --check hazama-main.js` -> PASS; `node scripts/hazama-consistency-smoke.mjs` -> PASS; `node scripts/first-playable-smoke.mjs` -> PASS; `node scripts/hazama-check.mjs` -> 6 PASS / 0 FAIL / 2 SKIP; `git diff --check` -> PASS
- backlog    : HZ-BL-001 / HZ-BL-002 は human-gate のため open 維持。HZ-BL-003 は数値変更なし
- next       : 実機スマホで `今のノリ` / `おすすめ` が楽しい補助に見えるか、押し付けに見えないか記録
- blockers   : 実機 PWA / offline、スマホBGM、ゲーム性 taste は human wait

## 2026-05-25 — Human validation handoff baseline
- agent      : Codex
- goal       : v2.38 Pages deploy 後の次作業を、実機 / 人間 evidence 取得に絞って迷わないようにする
- shipped    :
  - `docs/autonomy/README.md` / `STACK-INDEX.md` / `closeout-checklist.md`: harness-quality checklist candidate への導線を追加
  - `docs/autonomy/BACKLOG.md`: HZ-BL-001 / HZ-BL-002 の次 pass 対象を v2.38 Pages 実機確認として明記
- checks     : `node scripts/hazama-check.mjs` -> 6 PASS / 0 FAIL / 2 SKIP; `git diff --check` -> PASS
- backlog    : HZ-BL-001 / HZ-BL-002 は human-gate のため open 維持。HZ-BL-003 は具体的な人間 playtest friction 待ち
- next       : Pages 版で install / standalone / offline reload と 5〜8分 first playable taste pass を人間が記録
- blockers   : 実機 PWA / offline、スマホBGM、ゲーム性 taste は agent だけでは完了不可

## 2026-05-24 — Gameplay consistency polish
- agent      : Codex
- goal       : 既存 first playable を壊さず、矛盾検証と「次にやること」の体感導線を強める
- shipped    :
  - `hazama-main.js` / `hazama-style.css`: `展開` パネル内に初回ループ guide、次アクション、主導線/補助/BGM の優先順位を常時表示
  - `scripts/hazama-consistency-smoke.mjs` / `scripts/hazama-check.mjs`: depth graph、first playable route、Ω lock/relock、version drift、次アクション導線を依存なし smoke に追加
  - `index.html` / `hazama-index.html` / `sw.js` / smoke scripts / docs: runtime asset 更新に合わせて v2.38 / `hazama-pwa-v2.38` へ同期
- checks     : `node --check hazama-main.js` -> PASS; `node --check scripts/hazama-consistency-smoke.mjs` -> PASS; `node scripts/hazama-consistency-smoke.mjs` -> PASS; `node scripts/balance-smoke.mjs` -> PASS; `node scripts/first-playable-smoke.mjs` -> PASS; `git diff --check` -> PASS; `node scripts/hazama-check.mjs` -> 6 PASS / 0 FAIL / 2 SKIP; in-app browser desktop/mobile -> v2.38 next-action guide visible, no horizontal overflow
- backlog    : HZ-BL-001 / HZ-BL-002 は human-gate のため open 維持。HZ-BL-003 の数値調整は具体メモ待ち
- next       : 実機スマホで `次にやること` guide、同じ画面BGM、次周回Ω再ロックが集中を邪魔しないか記録
- blockers   : 実機 PWA install/offline、BGMバックグラウンド継続、ゲーム性の taste 判断は human wait

## 2026-05-20 — Same-screen mobile BGM path
- agent      : Codex
- goal       : スマホでゲーム画面へ戻ってもBGMを鳴らしながら遊べるよう、別タブ依存を避けるBGM導線を追加する
- shipped    :
  - `hazama-main.js` / `hazama-style.css`: `BGM` チップと `同じ画面で鳴らす` から、同じページ内の lightweight Web Audio BGM を開始
  - `hazama-main.js`: `hazama-profile` の sanitized audio / ucm / stage を使い、テンポ・密度・明るさ・低域・簡易フレーズを生成
  - `hazama-main.js`: 可能な環境では Web Audio を hidden media stream bridge に流し、iOS / Bluetooth / media route へ寄せる
  - `index.html` / `hazama-index.html` / `sw.js` / smoke scripts / `README.md`: runtime asset 更新に合わせて v2.37 / `hazama-pwa-v2.37` へ同期
- checks     : `node --check hazama-main.js` -> PASS; `git diff --check` -> PASS; `node scripts/hazama-check.mjs` -> 5 PASS / 0 FAIL / 2 SKIP; in-app browser mobile BGM start -> `INLINE` / `playing`
- backlog    : HZ-BL-002 は human-gate のため open 維持。ただしスマホBGMの主要な構造問題は同一画面再生へ寄せた
- next       : 実機スマホで `同じ画面で鳴らす` -> 通しプレイ -> ロック画面/ホーム移動時の挙動を記録
- blockers   : 実機OSのバックグラウンド継続、Bluetooth route、最終的な音量/音色の好みは human wait

## 2026-05-20 — Story-first loop and next-loop polish
- agent      : Codex
- goal       : 実機プレイの違和感を受け、BGM導線、Ω周回、選択UIを first playable の範囲で整える
- shipped    :
  - `hazama-main.js` / `hazama-style.css`: 本文後に単一 `展開` パネルを置き、Gate Run / 道の選択 / Breath休息 / セッション操作を集約
  - `hazama-gate-run.js` / `scripts/balance-smoke.mjs`: `A_reborn` 後や勝利後 retreat で次周回を開始し、Ωを再ロックするよう更新
  - BGM companion: 自動タブ起動と同一タブ fallback をやめ、スマホでは止まったらMusic側で再開する任意導線へ変更
  - `index.html` / `hazama-index.html` / `sw.js` / smoke scripts / `README.md`: runtime asset 更新に合わせて v2.36 / `hazama-pwa-v2.36` へ同期
- checks     : `node --check hazama-main.js` -> PASS; `node --check hazama-gate-run.js` -> PASS; `git diff --check` -> PASS; `node scripts/hazama-check.mjs` -> 5 PASS / 0 FAIL / 2 SKIP; in-app browser desktop/mobile DOM layout pass
- backlog    : HZ-BL-002 は human-gate のため open 維持。ただし今回の手触り指摘は runtime polish として反映済み
- next       : 人間のスマホ通しプレイで、BGM再開導線と「本文 -> 展開」動線が集中を邪魔しないか確認
- blockers   : 実機 BGMのバックグラウンド継続可否、PWA install/offline、ゲーム性の taste 判断は human wait

## 2026-05-19 — First-screen guidance polish
- agent      : Codex
- goal       : 初期画面で最初に何をすればよいか迷う問題を、静的 first playable の範囲で解消する
- shipped    :
  - `hazama-main.js` / `hazama-style.css`: `A_start` 上部に `最初にやること` guide、主CTA、初回ループ3手順を追加
  - `index.html` / `hazama-index.html` / `sw.js` / smoke scripts / `README.md`: runtime asset 更新に合わせて v2.35 / `hazama-pwa-v2.35` へ同期
- checks     : `node --check hazama-main.js` -> PASS; `git diff --check` -> PASS; `node scripts/hazama-check.mjs` -> 5 PASS / 0 FAIL / 2 SKIP; in-app browser desktop/mobile first-screen CTA pass
- backlog    : HZ-BL-002 は human-gate のため open 維持。ただし初期画面の迷いは修正済み
- next       : 人間の5〜8分通しプレイで、HUB後のGate Run判断が読めるか確認
- blockers   : 実機 PWA install/offline と taste 判断は human wait

## 2026-05-16 — Static contract and closeout hardening
- agent      : Codex parent + 3 worker agents
- goal       : PWA/static 契約を依存なし smoke に分離し、agent closeout と balance 判断の型を固定する
- shipped    :
  - `scripts/pwa-static-contract-smoke.mjs`: entry HTML / manifest / sw / icons / PWA文字列の静的契約チェック
  - `scripts/hazama-check.mjs`: pwa-static-contract smoke を必須ステップへ追加
  - `docs/autonomy/closeout-checklist.md`: commit / PR / handoff 前の agent 締めチェック
  - `docs/playtest/gate-run-balance-decision-rubric.md`: HZ-BL-003 の数値調整判断ルール
  - `README.md` / `docs/autonomy/`: 新しい smoke と docs への導線を追加
- checks     : `node scripts/hazama-check.mjs` -> 5 PASS / 0 FAIL / 2 SKIP
- backlog    : HZ-BL-003 は open 維持。ただし tuning の判断基準を準備済み
- next       : 人間の HZ-BL-001 / HZ-BL-002 結果が出たら、rubric に沿って HZ-BL-003 を実施するか判断
- blockers   : 実機 install/offline と taste 判断は agent では完了不可

## 2026-05-16 — Result templates and docs smoke
- agent      : Codex parent + 3 worker agents
- goal       : human-gated pass の結果記録をテンプレート化し、autonomy docs 接続を smoke で固定する
- shipped    :
  - `docs/autonomy/pwa-install-offline-result-template.md`: HZ-BL-001 実機結果テンプレート
  - `docs/playtest/human-playtest-template.md`: HZ-BL-002 人間プレイテスト記録テンプレート
  - `scripts/autonomy-docs-smoke.mjs`: autonomy docs / README / BACKLOG / LEDGER 接続確認
  - `scripts/hazama-check.mjs`: autonomy docs smoke を必須ステップへ追加
  - `README.md` / `docs/autonomy/`: 新テンプレートと smoke への導線を追加
- checks     : `node scripts/hazama-check.mjs` -> 4 PASS / 0 FAIL / 2 SKIP
- backlog    : HZ-BL-001 / HZ-BL-002 は open 維持。ただし結果記録の型まで準備済み
- next       : 人間がテンプレートを埋め、結果に応じて HZ-BL-001 / HZ-BL-002 を close または HZ-BL-003 へ進める
- blockers   : 実機 install/offline と taste 判断は agent では完了不可

## 2026-05-16 — Human-gate prep sprint
- agent      : Codex parent + 3 worker agents
- goal       : 残る human-gated item をすぐ回せる状態にし、次 agent への投げ先を準備する
- shipped    :
  - `docs/autonomy/pwa-install-offline-checklist.md`: PWA install/offline 実機確認の手順書
  - `docs/playtest/first-playable-agent-pass-2026-05-16.md`: in-app browser / smoke ベースの first playable pass note
  - `docs/autonomy/next-agent-prompts.md`: 次 agent 用の PWA / playtest / balance / Playwright prompt 集
  - `README.md` / `docs/autonomy/`: 新しい docs への導線を追加
- checks     : `node scripts/hazama-check.mjs` -> 3 PASS / 0 FAIL / 2 SKIP
- backlog    : HZ-BL-001 と HZ-BL-002 を ready-for-human へ前進。human-gate のため open 維持
- next       : 人間が HZ-BL-001 実機 PWA/offline、HZ-BL-002 taste playtest を実施。具体的な違和感が出た時だけ HZ-BL-003
- blockers   : 実機 install/offline と taste 判断は agent では完了不可

## 2026-05-16 — Multi-agent backlog sprint
- agent      : Codex parent + 3 worker agents
- goal       : HZ-BL-004 / HZ-BL-005 / HZ-BL-006 を並列で消化し、次の自律ランを軽くする
- shipped    :
  - `docs/autonomy/browser-smoke-fallback.md`: optional Playwright skip 時の手動 fallback
  - `docs/research/github-game-repo-scout-v0.md`: research scout decision pass
  - `scripts/localstorage-migration-smoke.mjs`: localStorage migration edge smoke
  - `scripts/hazama-check.mjs`: localStorage smoke を単一チェック入口へ統合
  - `README.md` / `docs/autonomy/`: 新しい smoke と fallback docs への導線を追加
- checks     : `node scripts/hazama-check.mjs` -> 3 PASS / 0 FAIL / 2 SKIP
- backlog    : HZ-BL-004 / HZ-BL-005 / HZ-BL-006 done
- next       : HZ-BL-001 PWA install/offline human pass、HZ-BL-002 first playable manual play notes
- blockers   : Playwright が無い環境では browser-backed smokes は SKIP。実機 PWA / offline は human-gate

## 2026-05-16 — Hazama autonomy engine import
- agent      : Codex
- goal       : music-stack の自律開発エンジンを Hazama に薄く取り込む
- shipped    :
  - `AGENTS.md`: Hazama repo operating contract
  - `docs/autonomy/`: STACK-INDEX / AUTONOMOUS-RUN / BACKLOG / SESSION-LEDGER / README
  - `docs/COLLAB-CLAUDE-AND-CODEX.md`: Codex と Claude の共同開発プレイブック
  - `scripts/hazama-check.mjs`: 既存 smoke を集約する単一チェック入口
  - `README.md`: 自律開発エンジンへの入口を追加
- checks     : `node scripts/hazama-check.mjs` -> 3 PASS / 0 FAIL / 1 SKIP
- backlog    : HZ-BL-000 done、HZ-BL-001〜007 を seed
- next       : HZ-BL-001 PWA install/offline human pass、または HZ-BL-002 manual play notes
- blockers   : 実機 PWA / offline は human-gate
