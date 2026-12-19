# GitHub Pages 公開手順

LIFE QUESTは静的HTML/CSS/JavaScriptで動作するため、GitHub Pagesで公開できます。

## 1. リポジトリをPublicにする

GitHub Freeでは、GitHub Pagesを使うプロジェクトリポジトリはPublicである必要があります。

1. [life-quest の Settings](https://github.com/mukumuku-bot/life-quest/settings) を開く。
2. **General** の一番下にある **Danger Zone** を開く。
3. **Change repository visibility** → **Make public** を選ぶ。
4. GitHubの確認画面でリポジトリ名を入力して確定する。

この変更を行うと、ソースコード・README・docsを含むリポジトリ内の全ファイルが誰でも閲覧できるようになります。秘密情報やAPIキーを含めないでください。

## 2. GitHub Pagesを有効にする

1. [life-quest の Pages 設定](https://github.com/mukumuku-bot/life-quest/settings/pages) を開く。
2. **Build and deployment** → **Source** で **Deploy from a branch** を選ぶ。
3. Branchを `main`、Folderを `/(root)` にする。
4. **Save** を押す。

## 3. プレイURL

公開先は次のURLです。

https://mukumuku-bot.github.io/life-quest/

Pagesの初回ビルドが完了するとアクセスできます。GitHubのPages設定画面に表示される **Visit site** から公開状態を確認してください。初回反映には数分かかる場合があります。

## 4. 更新

以降は `main` へのpushでGitHub Pagesが自動更新されます。サイトに必要なファイル（`index.html`、`styles.css`、`app.js`、`avatar.js`、`weekly.js`、`weekend.js`、`startup.js`、`equipment.js`、`elements.js`）はリポジトリのルートにあります。

## 5. 保存データ

ゲームデータは各プレイヤーのブラウザの `localStorage` に保存されます。GitHub Pagesで公開しても、端末間同期やユーザーアカウント機能は追加されません。
