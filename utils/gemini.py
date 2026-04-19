"""Gemini APIクライアント"""

import google.generativeai as genai
import streamlit as st


def get_gemini_client(api_key: str):
    """Geminiクライアントを初期化して返す"""
    genai.configure(api_key=api_key)
    return genai.GenerativeModel("gemini-2.5-flash")


def generate_text(model, prompt: str) -> str:
    """テキストを生成して返す。エラー時はStreamlitにエラー表示。"""
    try:
        response = model.generate_content(prompt)
        return response.text
    except Exception as e:
        st.error(f"生成中にエラーが発生しました: {e}")
        return ""
