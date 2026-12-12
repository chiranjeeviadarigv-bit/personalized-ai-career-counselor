import os
from langchain_google_genai import ChatGoogleGenerativeAI

API_KEY = os.getenv("GOOGLE_API_KEY") or os.getenv("GEMINI_API_KEY") or ""
llm = ChatGoogleGenerativeAI(model="gemini-3.5-flash-lite", api_key=API_KEY or None, temperature=0.4)
