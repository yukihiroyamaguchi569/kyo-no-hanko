# 開発する人へ

使い方は [README](../README.md) にある。このページには、開発と公開のしかたを書く。

## 使っているもの

Vue 3・Vite・TypeScript。サーバーは無く、ブラウザの中だけで動く。

## コマンド

```sh
npm ci
npm run dev      # 開発サーバー
npm run verify   # Prettier・ESLint・型・テスト
npm run build    # dist/ に書き出す
```

## 公開

main に push すると、GitHub Actions（`.github/workflows/deploy.yml`）が GitHub Pages に公開する。

公開先は https://kyo-no-hanko.conect.llc/ 。ドメインは、次の 2 か所で設定している。

- GitHub: リポジトリの Settings → Pages の Custom domain（Actions で公開しているので、CNAME ファイルは要らない）
- Cloudflare: conect.llc の DNS の CNAME（`kyo-no-hanko` → `yukihiroyamaguchi569.github.io`、プロキシはオフ）

## データの扱い

- 入れた文字や作った画像をどこにも送らない。アクセス解析や外部のフォントも読み込まない
- 設定は、そのブラウザの localStorage にだけ残る。日付は残さない
