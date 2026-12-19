# Cloudflare Pages 公開手順

このリポジトリは **Privateのまま** Cloudflare Pagesへ接続します。GitHubの公開設定は変更しません。

## 1. CloudflareでPagesプロジェクトを作成

1. [Cloudflare Dashboard](https://dash.cloudflare.com/) にログインし、**Workers & Pages** を開く。
2. **Create application** → **Pages** → **Connect to Git** を選ぶ。
3. GitHubを接続する。GitHub側の「Cloudflare Workers & Pages」アプリのインストール時は、可能なら **Only select repositories** を選び、`mukumuku-bot/life-quest` だけを許可する。
4. リポジトリ一覧から `mukumuku-bot/life-quest` を選び、セットアップへ進む。

Cloudflare PagesのGit連携はPrivate/ Public両方のGitHubリポジトリに対応しています。Cloudflareがリポジトリを読み取るには、GitHub側でアプリのインストールとユーザー認証の両方が必要です。

## 2. ビルド設定

次の値を設定します。

| 項目 | 設定値 |
|---|---|
| Project name | `life-quest`（使用済みなら別の名前） |
| Production branch | `main` |
| Framework preset | `None` / `既定` |
| Root directory | `/`（既定のまま） |
| Build command | `bash build-pages.sh` |
| Build output directory | `dist` |

**Save and Deploy** を押します。初回デプロイが成功すると、`https://<project-name>.pages.dev` 形式のURLが発行されます。プロジェクト名がすでに使われている場合は、Cloudflareが別名を求めます。

## 3. 何が公開されるか

`build-pages.sh` はブラウザゲームの実行に必要な `index.html`、`styles.css`、JavaScriptファイルだけを `dist/` にコピーします。README、`docs/`、開発用ファイルは公開成果物に含めません。

ただし、ブラウザで動くJavaScriptや画面構造は、公開されたサイトの利用者がブラウザから閲覧できます。**Privateリポジトリを維持することと、フロントエンドのコードを閲覧不能にすることは別です。** パスワード、APIキー、秘密情報はゲームコードに含めないでください。

## 4. 更新

Cloudflare PagesとGitHubの連携が完了すると、`main` へのpushをきっかけに自動でビルド・デプロイされます。今後のコード更新は従来どおりPrivateリポジトリへ反映すればよく、手動アップロードは不要です。

## 5. 保存データ

現行版のゲームデータは各プレイヤーのブラウザ内の `localStorage` に保存されます。Cloudflare Pagesに公開しても、端末間同期やユーザーアカウント機能は追加されません。
