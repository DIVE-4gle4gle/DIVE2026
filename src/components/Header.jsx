import { useState, useEffect, useRef } from "react";
import logo from "../assets/logo.png";
import "./Header.css";

// 페이지 어디서든 위에 고정으로 얹히는 네비게이션 바.
// App.jsx에서 모든 페이지 렌더링 위에 항상 표시돼요.
const NAV_LINKS = [
  { label: "공지사항", page: "notice" },
  { label: "사이트소개", page: "about" },
  { label: "AI 진단·상담", page: "diagnose" },
  { label: "맞춤형 코스웨어 추천", page: "recommend" },
  { label: "해양쓰레기 대작전", page: "trash" },
];

export default function Header({ go, current }) {
  const [hidden, setHidden] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const lastY = useRef(0);

  // 아래로 스크롤하면 숨기고, 위로 스크롤하면 다시 보여줘요.
  // (맨 위 근처에서는 항상 보이게 해서 깜빡임을 방지)
  useEffect(() => {
    const onScroll = () => {
      const y = window.scrollY;
      if (y < 80) {
        setHidden(false);
      } else if (y > lastY.current) {
        setHidden(true);
      } else {
        setHidden(false);
      }
      lastY.current = y;
    };
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  const handleNav = (page) => {
    setMenuOpen(false);
    go(page);
  };

  return (
    <nav className={`nav ${hidden ? "nav-hidden" : ""} ${menuOpen ? "menu-open" : ""}`}>
      <div className="brand" onClick={() => handleNav("home")}>
        <img src={logo} alt="뽀글 로고" className="brand-logo" />
      </div>

      <div className="nav-links">
        {NAV_LINKS.map((l) => (
          <button
            key={l.page}
            className={current === l.page ? "active" : ""}
            onClick={() => handleNav(l.page)}
          >
            {l.label}
          </button>
        ))}
        {/* TODO: 실제 로그인 상태가 붙으면 로그인 여부에 따라 "로그인"/"내정보"로 분기 */}
        <button className="nav-login" onClick={() => handleNav("login")}>로그인</button>
      </div>

      <button
        className="nav-toggle"
        onClick={() => setMenuOpen((v) => !v)}
        aria-label="메뉴 열기"
      >
        {menuOpen ? "✕" : "☰"}
      </button>
    </nav>
  );
}