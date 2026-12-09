# Repository guidelines

- HTML files must be created under `./docs`.
- Whenever an HTML page is added, add a link to its published URL in `README.md` and a relative link in the page list in `docs/index.html`.
- When a directory contains multiple HTML pages, represent their hierarchy with nested lists in `README.md`. Use the directory's `index.html` link as the parent item and list the other pages beneath it. If there is no `index.html`, use the directory name as the parent item. Nest subdirectories in the same way.
- Published URLs use `https://svjunic.github.io/github-pages/` as their base URL.
- For example, `docs/aria-current-auto-toggle/index.html` is published at `https://svjunic.github.io/github-pages/aria-current-auto-toggle/`.

## アクセシビリティとレスポンシブ動作のレビュー

ARIAを使った操作パターンと、画面幅によって変わる表示・操作単位の両方に関わる変更では、以下を行う。

1. **実装前にサブエージェントへ独立レビューを依頼する。** 要件と既存コードを共有し、実装案を共有する前に、各画面幅で操作要素がどの表示領域に対応するかをDOMの例で示してもらう。同じDOM構造で成立するかを確認し、組み替えが必要な箇所や画面幅の変更で崩れる前提があれば、実装前に設計へ反映する。例えばSwiperでは、1枚表示と4枚表示で、各インジケーターが操作するスライドの範囲を確認する。
2. **実装後にブラウザでブレークポイントの前後を確認する。** 両方の画面幅で操作し、画面幅も双方向に切り替える。表示内容、操作要素の表示と個数、ARIAの状態、キーボード操作と切り替え後のフォーカスを確認する。例えばSwiperでは、767pxと768pxで表示枚数とインジケーター数を確認する。
