import { useState } from "react";
import "./NoticePage.css";

// 뽀글 공지사항 — 1차 초안 (내용은 실제 오픈 일정에 맞춰 수정 필요)
const NOTICES = [
  {
    id: 4,
    title: "뽀글 베타 서비스 오픈 안내",
    date: "2026-07-17",
    body: "안녕하세요, 뽀글입니다.\n해양·수산 분야 진로를 고민하는 분들을 위한 AI 진단·상담과 맞춤형 코스웨어 추천 서비스가 베타로 오픈되었습니다. AI 진단을 받아보시면 나에게 맞는 교육과정을 추천받으실 수 있습니다. 많은 관심 부탁드립니다.",
  },
  {
    id: 3,
    title: "맞춤형 코스웨어 추천 기능 준비 중",
    date: "2026-07-15",
    body: "AI 진단·상담 결과를 바탕으로 나에게 맞는 교육과정을 추천해주는 '맞춤형 코스웨어 추천' 메뉴가 신설되었습니다. 현재 콘텐츠를 준비 중이며, 순차적으로 오픈될 예정입니다.",
  },
  {
    id: 2,
    title: "해양쓰레기 대작전 미니게임 오픈",
    date: "2026-07-15",
    body: "바다 환경을 주제로 즐기면서 배울 수 있는 미니게임 '해양쓰레기 대작전'이 오픈되었습니다. 헤더 메뉴에서 바로 즐겨보세요.",
  },
  {
    id: 1,
    title: "뽀글 프로젝트 소개",
    date: "2026-07-15",
    body: "뽀글은 해양수산 훈련기관의 교육 과정 정보를 바탕으로, AI가 나에게 맞는 진로와 교육과정을 진단하고 추천해주는 서비스입니다.",
  },
];

export function NoticePage({ go }) {
  const [openId, setOpenId] = useState(null);

  return (
    <main className="page notice-page">
      <nav className="breadcrumb" aria-label="이동 경로">
        <button onClick={() => go && go("home")}>Home</button>
        <span className="breadcrumb-sep">›</span>
        <span className="breadcrumb-current">공지사항</span>
      </nav>

      <div className="page-head">
        <div className="page-eyebrow">Notice</div>
        <h1 className="page-title">공지사항</h1>
        <p className="page-desc">뽀글의 새로운 소식과 업데이트를 확인하세요.</p>
      </div>

      <ul className="notice-list">
        {NOTICES.map((n) => {
          const isOpen = openId === n.id;
          return (
            <li key={n.id} className={"notice-item" + (isOpen ? " open" : "")}>
              <button
                className="notice-head"
                onClick={() => setOpenId(isOpen ? null : n.id)}
                aria-expanded={isOpen}
              >
                <div className="notice-titlewrap">
                  <span className="notice-title">{n.title}</span>
                  <span className="notice-date">{n.date}</span>
                </div>
                <span className={"notice-chev" + (isOpen ? " open" : "")}>⌄</span>
              </button>
              {isOpen && (
                <div className="notice-body">
                  {n.body.split("\n").map((line, i) => (
                    <p key={i}>{line}</p>
                  ))}
                </div>
              )}
            </li>
          );
        })}
      </ul>
    </main>
  );
}

export default NoticePage;