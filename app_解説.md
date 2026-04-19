# app.py の構造と仕組み

## 全体の流れ

```
① インポート・ページ設定
② サイドバー（API Key 入力）
③ ヘッダー表示 + API Key チェック
④ タブごとに各ツールの UI と処理
```

---

## ① インポート・ページ設定（1〜50行）

```python
import streamlit as st
from utils.gemini import get_gemini_client, generate_text
from utils.prompts import ( NOTE_ARTICLE_PROMPT, ... )
```

- `streamlit` — UI フレームワーク。ボタン・テキスト入力・タブなどを Python だけで作れる
- `utils/gemini.py` — Gemini API を呼び出す関数を切り出したモジュール
- `utils/prompts.py` — 各ツール用のプロンプトテンプレートをまとめたモジュール

```python
st.set_page_config(page_title="AI ライティングツール", layout="wide", ...)
```

ブラウザのタブ名やレイアウトをここで設定。

---

## ② サイドバー（API Key 入力）

```python
with st.sidebar:
    api_key = st.text_input("Gemini API Key", type="password")
```

`type="password"` により入力内容がマスクされる。API Key はここでのみ保持され、DB などには一切保存されない。

---

## ③ ヘッダー + API Key ガード

```python
if not api_key:
    st.info("API Key を入力してください。")
    st.stop()   # ← ここ以降の処理を止める

model = get_gemini_client(api_key)
```

`st.stop()` がポイント。API Key が未入力のままだと **それ以降のコードが実行されない**。Key が入力されて初めて Gemini モデルが初期化される。

---

## ④ タブと各ツールの共通パターン

7つのタブはすべて **同じ3ステップ** で動いている。

```
[1] UI パーツで入力を受け取る
        ↓
[2] 入力をプロンプトテンプレートに埋め込む
        ↓
[3] generate_text() で Gemini API を呼び、結果を表示
```

コードで見ると：

```python
# [1] 入力
theme = st.text_area("記事テーマ")
tone  = st.selectbox("文体", [...])

# [2] プロンプト組み立て
prompt = NOTE_ARTICLE_PROMPT.format(theme=theme, tone=tone, ...)

# [3] API 呼び出し & 表示
result = generate_text(model, prompt)
st.markdown(result)
```

`NOTE_ARTICLE_PROMPT` は `utils/prompts.py` に定義された文字列テンプレートで、`{theme}` `{tone}` などのプレースホルダーを `.format()` で実際の値に置き換えている。

---

## utils/gemini.py の役割

```python
def get_gemini_client(api_key):
    genai.configure(api_key=api_key)
    return genai.GenerativeModel("gemini-2.5-flash")

def generate_text(model, prompt) -> str:
    response = model.generate_content(prompt)
    return response.text
```

API 呼び出しをここに集約することで、`app.py` 側はモデルの詳細を知らなくてよい設計になっている。

---

## まとめ：依存関係の図

```
app.py
 ├── utils/gemini.py   ← Gemini API との通信
 └── utils/prompts.py  ← プロンプトテンプレートの定義
```

`app.py` は UI と制御フローだけを担い、AI 処理とプロンプトは別ファイルに分離されているため、**プロンプトを変えたいときは `prompts.py` だけ触ればいい** という構造になっている。
