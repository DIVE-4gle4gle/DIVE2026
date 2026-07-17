import { useState } from "react";
import Header from "./components/Header";
import Footer from "./components/Footer";
import HomePage from "./pages/HomePage";
import NoticePage from "./pages/NoticePage";
import AboutPage from "./pages/AboutPage";
import RecommendPage from "./pages/RecommendPage";
import TrashGamePage from "./pages/trash/TrashGamePage";


// ============================================================
// 아주 단순한 자체 라우터예요. react-router 없이 페이지 상태만
// 바꿔서 화면을 전환해요. 페이지가 많아지고 URL(주소)도 페이지별로
// 따로 필요해지면 그때 react-router-dom을 추가하면 돼요.
//
// 새 페이지를 추가하는 법 (예: 진단 페이지):
//   1) src/pages/DiagnosePage.jsx 와 DiagnosePage.css 를 만든다
//   2) 아래 import 목록에 추가한다
//   3) renderPage() 안의 switch문에 case를 추가한다
//   4) HomePage 등에서 go("diagnose") 를 호출하면 자동으로 연결된다
// ============================================================

export default function App() {
  const [page, setPage] = useState("home");

  // go(다음페이지, 스크롤을맨위로할지, 추가로넘길옵션)
  // HomePage.jsx의 go("about", false, { tab: "how" }) 같은 호출과 시그니처를 맞췄어요.
  const go = (nextPage, scrollTop = true, options = {}) => {
    setPage(nextPage);
    if (scrollTop) window.scrollTo({ top: 0, behavior: "smooth" });
    // options는 지금 당장은 사용하지 않지만, 탭 지정 등 나중에 페이지별로 활용할 수 있어요.
    console.log("[go]", nextPage, options);
  };

  const renderPage = () => {
    switch (page) {
      case "home":
        return <HomePage go={go} />;
      case "trash":
        return <TrashGamePage go={go} />;
      case "notice":
        return <NoticePage go={go} />;
      case "about":
        return <AboutPage go={go} />;
      case "recommend":
        return <RecommendPage go={go} />;
      // ---- 앞으로 하나씩 추가할 페이지 자리 ----
      // case "diagnose":
      //   return <DiagnosePage go={go} />;
      // case "notice":
      //   return <NoticePage go={go} />;
      // case "about":
      //   return <AboutPage go={go} />;
      // case "mypage":
      //   return <MyPage go={go} />;

      default:
        return <HomePage go={go} />;
    }
  };

  return (
    <div className="app-root">
      <Header go={go} current={page} />
      {renderPage()}
      <Footer />
    </div>
  );
}