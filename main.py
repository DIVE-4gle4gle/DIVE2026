"""
뽀글이 카카오톡 스킬 서버 (FastAPI, Render 배포용)

- 세션 저장: 로컬 SQLite (메모리 캐시 + write-through)
  Render 무료 플랜은 재배포/재시작 시 디스크가 초기화될 수 있습니다.
  발표 데모 도중(서버가 계속 떠 있는 상태)에는 문제없이 유지됩니다.
- 질문 스키마(QUESTIONS)에 없는 답변이 있으면 순서대로 물어보고,
  다 채워지면 match_and_build_roadmap()을 호출해 5단계 로드맵을 만들어 응답합니다.

배포 시 카카오 오픈빌더 스킬 URL: https://<your-render-app>.onrender.com/skill/start
"""

import json
import os
import sqlite3

from fastapi import FastAPI, Request
from fastapi.responses import JSONResponse

# ─────────────────────────────────────────────
# 1. 세션 저장소 (메모리 캐시 + SQLite write-through)
# ─────────────────────────────────────────────

DB_PATH = os.path.join(os.path.dirname(os.path.abspath(__file__)), "session.db")


def init_db():
    conn = sqlite3.connect(DB_PATH)
    conn.execute(
        """
        CREATE TABLE IF NOT EXISTS sessions (
            user_key TEXT PRIMARY KEY,
            user_info TEXT NOT NULL,
            updated_at TEXT DEFAULT CURRENT_TIMESTAMP
        )
        """
    )
    conn.commit()
    conn.close()


SESSION_STORE: dict = {}


def get_user_info(user_key: str) -> dict:
    if user_key in SESSION_STORE:
        return SESSION_STORE[user_key]
    conn = sqlite3.connect(DB_PATH)
    row = conn.execute(
        "SELECT user_info FROM sessions WHERE user_key = ?", (user_key,)
    ).fetchone()
    conn.close()
    user_info = json.loads(row[0]) if row else {}
    SESSION_STORE[user_key] = user_info
    return user_info


def update_user_info(user_key: str, updates: dict) -> dict:
    user_info = get_user_info(user_key)
    user_info.update(updates)
    SESSION_STORE[user_key] = user_info
    conn = sqlite3.connect(DB_PATH)
    conn.execute(
        """
        INSERT INTO sessions (user_key, user_info, updated_at)
        VALUES (?, ?, CURRENT_TIMESTAMP)
        ON CONFLICT(user_key) DO UPDATE SET
            user_info = excluded.user_info,
            updated_at = excluded.updated_at
        """,
        (user_key, json.dumps(user_info, ensure_ascii=False)),
    )
    conn.commit()
    conn.close()
    return user_info


def clear_session(user_key: str):
    SESSION_STORE.pop(user_key, None)
    conn = sqlite3.connect(DB_PATH)
    conn.execute("DELETE FROM sessions WHERE user_key = ?", (user_key,))
    conn.commit()
    conn.close()


init_db()

# ─────────────────────────────────────────────
# 2. 질문 스키마 (Q1~Q2 확정, Q3~Q6은 TODO로 자리만)
# ─────────────────────────────────────────────

QUESTIONS = [
    {
        "key": "연령대",
        "text": "안녕하세요! 저는 뽀글이에요 🐬 먼저 저랑 얘기하고 계신 분이 어느 정도 나이대이신지 알려주실래요?",
        "options": [
            {"label": "초등학생이에요", "value": "초등학생"},
            {"label": "중고등학생이에요", "value": "중고생"},
            {"label": "대학생이거나 취업 준비 중이에요", "value": "대학생·청년"},
            {"label": "직장에 다니고 있어요", "value": "직장인·성인"},
        ],
    },
    {
        "key": "목적",
        "text": "좋아요! 이번엔 뽀글이랑 뭘 찾아보고 싶은지 말해주세요~",
        "options": [
            {"label": "목표가 확실해요! (자격증·취업 준비 중이에요)", "value": "진로·직무"},
            {"label": "관심 있는 걸 좀 더 배워보고 싶어요", "value": "자기계발"},
            {"label": "아직 잘 모르겠어요, 그냥 구경하고 체험하고 싶어요", "value": "체험"},
        ],
    },
    # TODO: Q3~Q6 확정되면 아래 형태로 추가
    # {
    #     "key": "관심분야",
    #     "text": "...",
    #     "options": [{"label": "...", "value": "..."}, ...],
    # },
]


def next_question(user_info: dict):
    """아직 답 안 한 질문 중 첫 번째를 리턴, 다 답했으면 None"""
    for q in QUESTIONS:
        if q["key"] not in user_info:
            return q
    return None


def make_quick_replies(question: dict):
    return [
        {
            "label": o["label"],
            "action": "message",
            "messageText": o["label"],
            "extra": {"key": question["key"], "value": o["value"]},
        }
        for o in question["options"]
    ]


# ─────────────────────────────────────────────
# 3. 매칭 엔진 자리 (여기에 실제 함수로 교체)
#    "뽀글 매칭 로직 & 로드맵 생성 노트북"에서 완성되면
#    이 함수 전체를 그 코드로 바꿔치기하면 됩니다.
#
#    가정한 시그니처:
#      def match_and_build_roadmap(user_info: dict) -> list[dict]
#      반환값 예: [{'step': 1, 'title': '...', 'description': '...'}, ...] (5개)
# ─────────────────────────────────────────────


def match_and_build_roadmap(user_info: dict) -> list:
    # ===== 임시 더미 구현. 실제 매칭 함수로 교체하세요 =====
    return [
        {
            "step": i,
            "title": f"{i}단계 (더미)",
            "description": f"{user_info}를 바탕으로 한 더미 추천입니다.",
        }
        for i in range(1, 6)
    ]


# ─────────────────────────────────────────────
# 4. 응답 변환 (카카오 스킬 JSON)
# ─────────────────────────────────────────────


def simple_text_response(text: str, quick=None) -> dict:
    resp = {"version": "2.0", "template": {"outputs": [{"simpleText": {"text": text}}]}}
    if quick:
        resp["quickReplies"] = quick
    return resp


def roadmap_to_listcard(roadmap: list) -> dict:
    items = [
        {"title": f"{step['step']}단계 · {step['title']}", "description": step["description"]}
        for step in roadmap[:5]
    ]
    return {
        "version": "2.0",
        "template": {
            "outputs": [
                {"listCard": {"header": {"title": "뽀글이가 짜준 로드맵이에요 🐬"}, "items": items}}
            ]
        },
    }


# ─────────────────────────────────────────────
# 5. FastAPI 앱 / 라우트
# ─────────────────────────────────────────────

app = FastAPI()


@app.get("/")
async def health():
    return {"status": "ok"}


@app.post("/skill/start")
async def skill_start(request: Request):
    body = await request.json()

    utterance = body.get("userRequest", {}).get("utterance", "")
    user_key = body.get("userRequest", {}).get("user", {}).get("id", "unknown")
    client_extra = body.get("action", {}).get("clientExtra") or {}

    if utterance.strip() == "처음부터":
        clear_session(user_key)

    user_info = get_user_info(user_key)

    # 버튼 클릭으로 답변이 들어왔으면 저장
    if "key" in client_extra and "value" in client_extra:
        user_info = update_user_info(user_key, {client_extra["key"]: client_extra["value"]})

    q = next_question(user_info)
    if q is not None:
        return JSONResponse(simple_text_response(q["text"], make_quick_replies(q)))

    # 모든 질문에 답했으면 매칭 + 로드맵 생성
    roadmap = match_and_build_roadmap(user_info)
    response = roadmap_to_listcard(roadmap)
    clear_session(user_key)
    return JSONResponse(response)
