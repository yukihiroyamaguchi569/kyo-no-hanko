# kyo-no-hanko

きょうのはんこ: 開くと今日の日付になる、日付印の画像を作るウェブの道具

https://yukihiroyamaguchi569.github.io/kyo-no-hanko/

<img src="docs/qr.png" alt="きょうのはんこの URL の QR コード" width="200" />

## 使い方

1. 上の URL をブラウザ（Edge・Chrome など）で開く。はんこの日付は、開いた日（その端末の日付）になっている
2. 上の段・下の段の文字、文字の大きさ、枠の太さ、色、フォント、日付の書式を好みに変える
3. 別の日にしたいときは日付を選ぶ。「今日にもどす」で今日に戻る
4. 画像の大きさを選び、「画像として保存」で PNG（背景は透明）を保存するか、「コピー」でクリップボードに入れて Word・Excel などに貼り付ける。コピーに対応していないブラウザでは、保存した画像を使う

入れた文字と設定は、そのブラウザが覚える。日付は覚えないので、次に開くと今日に戻る。

## データについて

このページはブラウザの中だけで動き、入れた文字や作った画像をどこにも送らない。アクセス解析や外部のフォントも読み込まない。設定はそのブラウザの localStorage にだけ残る。

## 開発

```sh
npm ci
npm run dev      # 開発サーバー
npm run verify   # Prettier・ESLint・型・テスト
npm run build    # dist/ に書き出す
```

main に push すると、GitHub Actions（`.github/workflows/deploy.yml`）が GitHub Pages に公開する。
