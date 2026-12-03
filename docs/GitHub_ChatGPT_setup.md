# ChatGPT × GitHub 接続・復旧マニュアル

2026年12月4日 実際の接続成功手順に基づく記録

## 現在の環境
- GitHubユーザー名：SuiryuNaruse
- 対象リポジトリ：SuiryuNaruse/kenka-suna（非公開）
- ChatGPT：企画・設計・レビュー、Muse：実装・開発管理、Netlify：公開。Codexは開発担当として使用しない。

## 初回接続・復旧の最短手順
1. https://github.com/login を開き、SuiryuNaruseでログインする。
2. ChatGPTのプラグイン一覧でGitHubを選び、未接続なら接続する。
3. https://github.com/apps/chatgpt-codex-connector を開き、Installからインストール画面へ進む。
4. Install & Authorize画面でアカウント名を確認する。
5. Only select repositoriesを選び、対象リポジトリ（今回はkenka-suna）を指定する。
6. 表示された権限を確認し、Install & Authorizeを押す。コード、Issue、Pull Request、Actions、Workflow等への読み書き権限が含まれる。
7. ChatGPTに「SuiryuNaruse/kenka-suna にアクセスしてREADME.mdを読み取り、書き込み権限も確認して」と依頼する。

## 新しいリポジトリを追加する場合
https://github.com/settings/installations を開き、ChatGPT Codex ConnectorのConfigureから対象リポジトリを追加・保存する。画面名称は変更される可能性がある。既存アプリの再インストールや全リポジトリへの許可は原則不要。

## トラブルシューティング
- 接続済みなのにリポジトリ0件／404：GitHubのInstalled GitHub Appsを確認する。Authorized GitHub Appsに表示されていてもインストール済みとは限らない。
- Installed GitHub Appsが0件：上記の直接リンクからインストールする。
- インストール済みなのに404：対象リポジトリの選択、ログインアカウント、リポジトリ名を確認する。
- ChatGPT側の再接続だけでは今回解決しなかった。
- ChatGPT側の操作承認設定は「低リスクのアクションを許可」のままでよい。すべてのアクションを許可する必要はない。
- 非公開リポジトリを公開に変更する必要はない。
- Codex Connectorという名称は接続アプリの名称であり、Codexに実装を任せる必要はない。

## 今回の確認結果
2026年12月4日、インストール後にChatGPTからkenka-sunaへのアクセスに成功。privateのまま、pull/push/admin権限が返った。README.mdとdocs/GameDesignDocument.mdの読み取り成功。Muse側のGitHub接続とNetlify連携は別途確認が必要。

## 次回ChatGPTに依頼する文
「GitHubの接続状況を確認して。SuiryuNaruseの対象リポジトリにアクセスできるか、読み取りと書き込み権限を確認して。404や0件なら、GitHub Appのインストールと対象リポジトリの許可を確認する手順を案内して。Codexは開発に使わない。」

## Museへの引き継ぎ
この手順書はChatGPT側の接続復旧記録です。Museは自身のGitHub接続方法と対象リポジトリの読み書き権限を別途確認してください。既存リポジトリを使用し、公開設定を変更しないでください。