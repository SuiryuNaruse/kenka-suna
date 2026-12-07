# ケンカすな！

一般市民として街中の揉め事に遭遇し、「どこまで関わるか」を判断するゲーム。
道徳的な正解は提示しない。プレイヤー自身の価値観で判断する体験を提供する。

## 遊び方（ローカル）

ブラウザで完結する静的ゲーム。サーバー処理・外部AI API・データベースは使わない。

```sh
# リポジトリのルート（このREADMEがある場所）で実行
python3 -m http.server 8000
```

ブラウザで http://localhost:8000/ を開く。

- 地面をタップ：歩く
- 地面をダブルタップ：走る
- 画面左上にゲーム内時刻が表示される（実時間と等速で進む）

`file://` で直接開いた場合も内蔵の予備データで表示されるが、
事件データ（`data/events.json`）の最新版を使うには上記のローカルサーバーで開くこと。

## 構成（M0）

```
index.html          入口。Canvas + DOMのUI
css/style.css       UIの見た目
js/config.js        仮設定の一覧（未確定の数値・実装方法はここに集約）
js/clock.js         ゲーム内時計（リアルタイム制）
js/player.js        プレイヤーの移動（タップで歩く／ダブルタップで走る）
js/pedestrians.js   通行人の背景移動
js/scene.js         夜の駅前の場面描画（Canvas 2D、低彩度ドット絵風の仮素材）
js/main.js          起動・ゲームループ・入力・カメラ
data/events.json    事件データ（本体と分離。M1時点では口論中の2人の配置のみ）
docs/PROGRESS.md    進捗メモ（ChatGPTからも追える）
docs/ASSUMPTIONS.md 仮設定の一覧と検証観点
```

技術：素のHTML/CSS/JavaScript。画面はCanvas 2D、UIはDOM。
フレームワークやビルド工程は入れない。

## 進捗

- M0 土台：完了（2026-12-07）
- M1 駅前の場面と移動：完了（2026-12-07）
- M2 知覚、事件とNPC：未着手
- M3 行動と終了：未着手

詳細は `docs/PROGRESS.md` を参照。

## 開発の約束

- 仕様書は `docs/GameDesignDocument.md` と `docs/Prototype01.md`。矛盾する場合は新しい `Prototype01.md` を優先する。
- 仕様を独断で変更しない。未確定の数値は仮設定として実装し、`js/config.js` と `docs/ASSUMPTIONS.md` に残す。
- 開発は `dev` ブランチで行い、`main` へは反映しない。
- 有料サービスの契約、一般公開、本番デプロイはオーナー（Junki）の承認なしに行わない。
- 役割分担：ChatGPT＝企画・設計・レビュー、Muse＝実装・開発管理、Junki＝重要な意思決定とプレイテスト。Codexは使わない。
