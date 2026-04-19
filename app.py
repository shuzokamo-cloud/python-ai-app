"""AIライティングツール - メインアプリケーション"""

import streamlit as st
from utils.gemini import get_gemini_client, generate_text
from utils.prompts import (
    NOTE_ARTICLE_PROMPT,
    EMAIL_REPLY_PROMPT,
    SUMMARIZE_PROMPT,
    REWRITE_PROMPT,
    BRAINSTORM_PROMPT,
    SNS_POST_PROMPT,
    TITLE_GENERATOR_PROMPT,
)

# ページ設定
st.set_page_config(
    page_title="AI ライティングツール",
    page_icon="✍️",
    layout="wide",
    initial_sidebar_state="expanded",
)

# カスタムCSS
st.markdown("""
<style>
    .main-header {
        font-size: 2rem;
        font-weight: bold;
        margin-bottom: 0.25rem;
    }
    .sub-header {
        color: #666;
        margin-bottom: 2rem;
    }
    .output-box {
        background-color: #f8f9fa;
        border-radius: 8px;
        padding: 1rem;
        border: 1px solid #dee2e6;
    }
    .stButton > button {
        width: 100%;
    }
</style>
""", unsafe_allow_html=True)


# ============================================================
# サイドバー: API キー設定
# ============================================================
with st.sidebar:
    st.header("設定")
    api_key = st.text_input(
        "Gemini API Key",
        type="password",
        placeholder="AIza...",
        help="Google AI Studio で取得した API キーを入力してください",
    )

    st.divider()
    st.caption("各ツールを選択して利用してください。")

    st.divider()
    st.markdown("**ツール一覧**")
    st.markdown("""
- 📝 Note 記事作成
- 📧 メール返信
- 📋 文章要約
- ✏️ リライト・校正
- 💡 アイデアブレスト
- 📱 SNS 投稿文
- 🏷️ タイトル生成
    """)


# ============================================================
# ヘッダー
# ============================================================
st.markdown('<div class="main-header">✍️ AI ライティングツール</div>', unsafe_allow_html=True)
st.markdown('<div class="sub-header">Gemini を使った個人用ライティング支援ツール</div>', unsafe_allow_html=True)

if not api_key:
    st.info("左のサイドバーに Gemini API Key を入力してください。")
    st.stop()

model = get_gemini_client(api_key)

# ============================================================
# タブ
# ============================================================
tabs = st.tabs([
    "📝 Note 記事",
    "📧 メール返信",
    "📋 要約",
    "✏️ リライト",
    "💡 アイデア",
    "📱 SNS 投稿",
    "🏷️ タイトル生成",
])


# ─────────────────────────────────────────────
# 1. Note 記事作成
# ─────────────────────────────────────────────
with tabs[0]:
    st.subheader("📝 Note 記事作成")
    st.caption("テーマやターゲットを指定して、note 向けの記事を自動生成します。")

    col1, col2 = st.columns([1, 1])

    with col1:
        theme = st.text_area("記事テーマ *", placeholder="例: 朝活を習慣化するコツ", height=80)
        target = st.text_input("ターゲット読者", placeholder="例: 20〜30代の会社員")
        tone = st.selectbox(
            "文体・トーン",
            ["親しみやすい・カジュアル", "丁寧・フォーマル", "情熱的・モチベーション系", "論理的・解説系", "共感重視・エモーショナル"],
        )

    with col2:
        length = st.selectbox("文字数の目安", ["800〜1200", "1200〜2000", "2000〜3000", "3000以上"])
        instructions = st.text_area("追加指示（任意）", placeholder="例: 具体的なエピソードを入れてほしい", height=80)

    if st.button("記事を生成する", key="note_gen", type="primary"):
        if not theme:
            st.warning("記事テーマを入力してください。")
        else:
            with st.spinner("記事を生成中..."):
                prompt = NOTE_ARTICLE_PROMPT.format(
                    theme=theme, tone=tone, length=length,
                    target=target or "一般読者", instructions=instructions or "なし"
                )
                result = generate_text(model, prompt)
            if result:
                st.divider()
                st.markdown("### 生成結果")
                st.markdown(result)
                st.download_button("Markdown でダウンロード", result, file_name="note_article.md", mime="text/markdown")


# ─────────────────────────────────────────────
# 2. メール返信
# ─────────────────────────────────────────────
with tabs[1]:
    st.subheader("📧 メール返信文生成")
    st.caption("受信メールを貼り付けると、適切な返信文を作成します。")

    received_email = st.text_area("受信メール本文 *", placeholder="返信したいメールの本文を貼り付けてください...", height=180)

    col1, col2 = st.columns(2)
    with col1:
        email_tone = st.selectbox(
            "返信のトーン",
            ["丁寧・フォーマル", "フレンドリー・親しみやすい", "簡潔・ビジネスライク", "謝罪・お詫び"],
            key="email_tone",
        )
    with col2:
        purpose = st.text_input("返信の目的", placeholder="例: 打ち合わせ日程を確定する")

    additional = st.text_area("追加で伝えたいこと（任意）", placeholder="例: 来週の月〜水が都合が良い", height=80)

    if st.button("返信文を生成する", key="email_gen", type="primary"):
        if not received_email:
            st.warning("受信メールの本文を入力してください。")
        else:
            with st.spinner("返信文を生成中..."):
                prompt = EMAIL_REPLY_PROMPT.format(
                    received_email=received_email,
                    tone=email_tone,
                    purpose=purpose or "適切に返信する",
                    additional=additional or "なし",
                )
                result = generate_text(model, prompt)
            if result:
                st.divider()
                st.markdown("### 生成結果")
                st.text_area("返信文", result, height=300)
                st.download_button("テキストでダウンロード", result, file_name="email_reply.txt", mime="text/plain")


# ─────────────────────────────────────────────
# 3. 文章要約
# ─────────────────────────────────────────────
with tabs[2]:
    st.subheader("📋 文章要約")
    st.caption("長い文章を指定のスタイルで要約します。")

    text_to_summarize = st.text_area("要約したい文章 *", placeholder="要約したい文章を貼り付けてください...", height=220)

    col1, col2 = st.columns(2)
    with col1:
        summary_style = st.selectbox("要約スタイル", ["箇条書き", "段落", "一行"])
    with col2:
        summary_length = st.selectbox("要約の長さ", ["100〜200", "200〜400", "400〜600"])

    if st.button("要約する", key="summarize", type="primary"):
        if not text_to_summarize:
            st.warning("要約する文章を入力してください。")
        else:
            with st.spinner("要約中..."):
                prompt = SUMMARIZE_PROMPT.format(
                    text=text_to_summarize,
                    style=summary_style,
                    length=summary_length,
                )
                result = generate_text(model, prompt)
            if result:
                st.divider()
                st.markdown("### 要約結果")
                st.markdown(result)
                st.download_button("テキストでダウンロード", result, file_name="summary.txt", mime="text/plain")


# ─────────────────────────────────────────────
# 4. リライト・校正
# ─────────────────────────────────────────────
with tabs[3]:
    st.subheader("✏️ リライト・校正")
    st.caption("文章を目的に合わせてリライトしたり、読みやすく校正します。")

    text_to_rewrite = st.text_area("リライトしたい文章 *", placeholder="リライトしたい文章を貼り付けてください...", height=200)

    col1, col2 = st.columns(2)
    with col1:
        rewrite_purpose = st.selectbox(
            "リライトの目的",
            ["読みやすく改善", "よりフォーマルに", "よりカジュアルに", "SEO向けに最適化", "説得力を高める", "文字数を削減"],
        )
    with col2:
        rewrite_tone = st.selectbox(
            "希望するトーン",
            ["元の文体を維持", "親しみやすく", "プロフェッショナル", "シンプル・簡潔"],
            key="rewrite_tone",
        )

    rewrite_instructions = st.text_input("追加指示（任意）", placeholder="例: 専門用語を減らしてほしい")

    if st.button("リライトする", key="rewrite", type="primary"):
        if not text_to_rewrite:
            st.warning("リライトする文章を入力してください。")
        else:
            with st.spinner("リライト中..."):
                prompt = REWRITE_PROMPT.format(
                    text=text_to_rewrite,
                    purpose=rewrite_purpose,
                    tone=rewrite_tone,
                    instructions=rewrite_instructions or "なし",
                )
                result = generate_text(model, prompt)
            if result:
                st.divider()
                st.markdown("### リライト結果")
                st.markdown(result)
                st.download_button("テキストでダウンロード", result, file_name="rewritten.txt", mime="text/plain")


# ─────────────────────────────────────────────
# 5. アイデアブレスト
# ─────────────────────────────────────────────
with tabs[4]:
    st.subheader("💡 アイデアブレインストーミング")
    st.caption("テーマを入力するとアイデアを一気に展開します。")

    brainstorm_theme = st.text_area("テーマ・課題 *", placeholder="例: 副業として始めやすいコンテンツビジネスのアイデア", height=80)

    col1, col2 = st.columns(2)
    with col1:
        idea_count = st.slider("アイデアの数", min_value=5, max_value=20, value=10)
        perspective = st.selectbox(
            "視点",
            ["多様な視点からバランスよく", "実現しやすいものを優先", "斬新・クリエイティブ重視", "コスト・収益重視", "初心者向け"],
        )
    with col2:
        brainstorm_context = st.text_area("コンテキスト・制約（任意）", placeholder="例: 初期費用ゼロ、スマホだけでできる", height=100)

    if st.button("アイデアを出す", key="brainstorm", type="primary"):
        if not brainstorm_theme:
            st.warning("テーマを入力してください。")
        else:
            with st.spinner("アイデアを生成中..."):
                prompt = BRAINSTORM_PROMPT.format(
                    theme=brainstorm_theme,
                    context=brainstorm_context or "特になし",
                    count=idea_count,
                    perspective=perspective,
                )
                result = generate_text(model, prompt)
            if result:
                st.divider()
                st.markdown("### アイデア一覧")
                st.markdown(result)
                st.download_button("テキストでダウンロード", result, file_name="ideas.txt", mime="text/plain")


# ─────────────────────────────────────────────
# 6. SNS 投稿文
# ─────────────────────────────────────────────
with tabs[5]:
    st.subheader("📱 SNS 投稿文生成")
    st.caption("コンテンツやテーマを入力して、各 SNS に最適化された投稿文を作成します。")

    sns_content = st.text_area("投稿したい内容・テーマ *", placeholder="例: 今日読んだ本「〇〇」の感想。特に第3章の考え方が刺さった...", height=120)

    col1, col2 = st.columns(2)
    with col1:
        platform = st.selectbox("プラットフォーム", ["X (Twitter)", "Instagram", "Facebook", "LinkedIn", "Threads"])
        sns_tone = st.selectbox(
            "投稿のトーン",
            ["自然体・日常感", "プロフェッショナル", "エモーショナル・共感系", "ユーモア・軽め", "学び・インサイト系"],
            key="sns_tone",
        )
    with col2:
        use_hashtags = st.checkbox("ハッシュタグを付ける", value=True)
        hashtag_input = st.text_input("指定ハッシュタグ（任意）", placeholder="例: #読書 #本好きと繋がりたい")

    if st.button("投稿文を生成する", key="sns_gen", type="primary"):
        if not sns_content:
            st.warning("投稿したい内容を入力してください。")
        else:
            with st.spinner("投稿文を生成中..."):
                hashtags_setting = f"付ける（{hashtag_input or '自動生成'}）" if use_hashtags else "付けない"
                prompt = SNS_POST_PROMPT.format(
                    content=sns_content,
                    platform=platform,
                    tone=sns_tone,
                    hashtags=hashtags_setting,
                )
                result = generate_text(model, prompt)
            if result:
                st.divider()
                st.markdown("### 生成結果")
                st.text_area("投稿文", result, height=200)
                st.download_button("テキストでダウンロード", result, file_name="sns_post.txt", mime="text/plain")


# ─────────────────────────────────────────────
# 7. タイトル生成
# ─────────────────────────────────────────────
with tabs[6]:
    st.subheader("🏷️ タイトル生成")
    st.caption("記事や投稿の内容を入力して、クリックしたくなるタイトル候補を生成します。")

    title_content = st.text_area("コンテンツの内容・概要 *", placeholder="例: 朝5時起きを3ヶ月続けて気づいた、生産性が上がる理由と続けるコツについての記事", height=120)

    col1, col2 = st.columns(2)
    with col1:
        title_count = st.slider("生成するタイトル数", min_value=3, max_value=10, value=5)
    with col2:
        title_purpose = st.selectbox(
            "用途",
            ["note 記事", "ブログ記事", "YouTube サムネイル", "SNS 投稿", "メールの件名"],
        )

    if st.button("タイトルを生成する", key="title_gen", type="primary"):
        if not title_content:
            st.warning("コンテンツの内容を入力してください。")
        else:
            with st.spinner("タイトルを生成中..."):
                prompt = TITLE_GENERATOR_PROMPT.format(
                    content=title_content,
                    count=title_count,
                    purpose=title_purpose,
                )
                result = generate_text(model, prompt)
            if result:
                st.divider()
                st.markdown("### タイトル候補")
                st.markdown(result)
                st.download_button("テキストでダウンロード", result, file_name="titles.txt", mime="text/plain")
