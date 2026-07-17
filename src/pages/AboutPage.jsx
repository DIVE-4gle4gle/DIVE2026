import { useState, useEffect, useRef } from "react";
// 실사진 준비되면 src/assets 에 아래 두 파일명 그대로 넣으면 바로 반영돼요 (hero1.jpg 방식과 동일)
import introBanner from "../assets/about-intro-banner.jpg";
import landingBanner from "../assets/about-landing-banner.jpg";

const INDENT = { textIndent: "1em" };
const INDENT_TOP = { textIndent: "1em", marginTop: "1.2em" };

// 이용 방법 — 4단계 흐름 (바오밥매치의 4단계 타임라인 구조를 그대로, 내용만 뽀글 서비스 흐름으로)
const STEPS = [
  { step: "01", title: "AI 진단·상담", desc: "몇 가지 질문에 답하면서\n나의 관심 분야와 방향을 진단합니다." },
  { step: "02", title: "진단 결과 확인", desc: "나의 해양·수산 진로 유형과\n관심 키워드를 확인합니다." },
  { step: "03", title: "맞춤형 코스웨어 추천", desc: "진단 결과를 바탕으로\n나에게 맞는 교육과정을 추천받습니다." },
  { step: "04", title: "교육과정 확인", desc: "추천받은 과정의 훈련기관·일정 등\n상세 정보를 확인합니다." },
];

// 탭 메뉴 정의 — 바오밥매치와 동일한 5탭 구성 (연락처 탭 없음)
const TABS = [
  { id: "intro", label: "신념" },
  { id: "for-whom", label: "이런 분들께" },
  { id: "why", label: "핵심 기능" },
  { id: "how", label: "이용 방법" },
  { id: "faq", label: "자주 묻는 질문" },
];
const TAB_LABEL = Object.fromEntries(TABS.map((t) => [t.id, t.label]));

// 신념(미션) 본문 문단 — ⚠️ 실제 팀 문구로 다듬어야 할 1차 초안
const MISSION = [
  "해양·수산 분야는 진로를 고민하는 사람들에게 정보가 흩어져 있는 영역입니다. 어떤 훈련기관이 어떤 과정을 운영하는지, 나에게 어떤 과정이 맞는지 한눈에 파악하기가 쉽지 않습니다. 뽀글은 해양수산 훈련기관의 강의계획서와 교육 안내 자료를 데이터로 정리하고, AI가 이를 바탕으로 나에게 맞는 진로와 교육과정을 진단하고 추천합니다.",
  "우리는 정보의 비대칭을 줄이는 것에서 시작합니다. 진로를 정하지 못한 사람도, 이미 방향을 정했지만 어떤 과정을 들어야 할지 모르는 사람도, 몇 가지 질문에 답하는 것만으로 자신에게 맞는 교육과정을 추천받을 수 있도록 만드는 것이 뽀글의 목표입니다.",
  "바다는 깊고 넓지만, 그 안에서 내가 걸어갈 길은 명확할 수 있습니다. 데이터로 흩어진 정보를 모으고, AI로 그 안에서 나에게 맞는 한 줄기 항로를 찾아드리는 것 — 그것이 뽀글이 하는 일입니다.",
  "바다에 대한 작은 관심이 뽀글뽀글 피어올라, 언젠가 전문성으로 자라나기를 바랍니다. 뽀글은 그 여정의 첫 걸음을 함께합니다.",
];

// 왜 지금, 바다인가 — 다크 섹션 2x2 카드용 데이터
// 실제 프로젝트에서 처리한 데이터 규모를 그대로 사용 (강의계획서 525표/교육안내 450표 가공 결과)
const WHY_NOW = [
  { title: "구조화한 강의계획서 표", val: "525", suffix: "개", desc: "한국해양수산연수원 강의계획서 원본(HWP)에서 525개 표, 약 2만 5천 행의 과정 정보를 추출해 구조화했습니다. 강의명·담당강사·시수·목표·평가방법까지 항목별로 정리했습니다." },
  { title: "구조화한 교육 안내 표", val: "450", suffix: "개", desc: "교육 안내 책자(HWP)에서 450개 표, 약 8,700행의 브로슈어 정보를 추가로 정리했습니다. 강의계획서와 함께 훈련기관의 교육 운영 전체 그림을 보완합니다." },
  { title: "정리한 전체 데이터", val: "33,700", suffix: "행", noCountUp: true, desc: "두 자료를 합쳐 약 3만 3천 행 규모의 표 데이터를 long-format(표ID·행·열·병합정보·텍스트)으로 통일해, 서로 다른 열 구성의 표도 하나의 기준으로 비교·검색할 수 있게 만들었습니다." },
  { title: "원본 데이터 형식", val: "HWP", noCountUp: true, suffix: " → 구조화 데이터", desc: "한글(HWP) 문서는 표 구조가 제각각이라 그대로는 비교·분석이 어렵습니다. pyhwp·lxml 기반 파싱으로 이 표들을 AI가 바로 활용할 수 있는 형태로 변환한 것이 뽀글 데이터의 출발점입니다." },
];

// 이런 분들께 추천합니다 — AUDIENCE 배열과 같은 순서로 매칭되는 라벨 색상
const AUDIENCE_COLOR = ["var(--brand-900)", "var(--brand-700)", "var(--brand-500)"];

const AUDIENCE = [
  {
    tag: "진로 탐색 중인 학생",
    title: "해양·수산 분야 진로를 고민하는 학생",
    desc: "막연히 관심은 있지만 어떤 교육과정부터 시작해야 할지 모르는 분들을 위해, 몇 가지 질문으로 나에게 맞는 방향을 진단해드립니다.",
  },
  {
    tag: "교육과정 탐색자",
    title: "구체적인 교육과정을 찾는 분",
    desc: "이미 관심 분야가 있지만 어떤 훈련기관의 어떤 과정이 나와 맞는지 비교하기 어려웠던 분들에게, 조건에 맞는 코스웨어를 추천해드립니다.",
  },
  {
    tag: "훈련기관 관계자",
    title: "교육 안내 정보를 확인하려는 관계자",
    desc: "훈련기관의 강의계획서·교육 안내 정보를 구조화된 형태로 확인하고, 다른 과정과 비교하는 참고 자료로 활용할 수 있습니다.",
  },
];

// 핵심 기능(why) 탭 — 상세 설명 (탭 페이지 전용, 티저보다 자세하고 다른 문구)
const WHY_DETAIL = [
  {
    title: "흩어진 해양수산 훈련기관 데이터를 한곳에",
    desc: "여러 훈련기관에 흩어져 있던 강의계획서와 교육 안내 자료(HWP)를 직접 수집하고 가공해 하나의 기준으로 정리했습니다. 문서마다 표 구성과 항목이 제각각이라 비교 자체가 어려웠던 정보를, 검색 한 번으로 확인할 수 있도록 만들었습니다.",
  },
  {
    title: "제각각인 표를 하나의 기준으로 비교",
    desc: "과정마다 열 구성이 다른 표를 long-format(표ID·행·열·병합정보·텍스트)으로 통일해, 서로 다른 훈련기관·과정이라도 같은 기준으로 나란히 비교할 수 있게 만들었습니다. 관심 있는 과정 여러 개를 동시에 놓고 비교하는 데 활용할 수 있습니다.",
  },
  {
    title: "AI가 나에게 맞는 교육과정 추천",
    desc: "몇 가지 질문에 답하면 관심 분야와 방향을 진단하고, 그 결과를 바탕으로 관련성이 높은 교육과정을 추천합니다. 단순히 목록만 나열하는 것이 아니라, 왜 이 과정이 나에게 맞는지 함께 확인할 수 있도록 설계하고 있습니다.",
  },
  {
    title: "진단부터 추천까지 한 화면에서",
    desc: "AI 진단·상담부터 맞춤형 코스웨어 추천까지, 여러 페이지를 오가지 않고 하나의 흐름 안에서 확인할 수 있도록 만들었습니다. 로그인 기능이 준비되면 진단 결과를 저장하고 다시 확인하는 기능도 추가될 예정입니다.",
  },
];

// 자주 묻는 질문 — ⚠️ 실제 정책·데이터 출처 확정 후 문구 다시 확인할 것
const FAQ = [
  { q: "이용료가 있나요?", a: "현재는 무료로 이용하실 수 있습니다. (추후 정책 변경 시 별도 공지 예정)" },
  { q: "교육과정 데이터는 어디서 가져오나요?", a: "한국해양수산연수원의 강의계획서와 교육 안내 자료(HWP)를 기반으로 구성했습니다." },
  { q: "추천은 어떤 기준으로 이뤄지나요?", a: "AI 진단·상담에서 입력한 관심 분야와 조건을 바탕으로, 관련성이 높은 교육과정을 추천합니다." },
  { q: "로그인을 꼭 해야 하나요?", a: "로그인 기능은 현재 준비 중입니다. 추후 로그인 시 진단 결과 저장, 관심 과정 즐겨찾기 등의 기능이 제공될 예정입니다." },
  { q: "데이터는 얼마나 자주 업데이트되나요?", a: "훈련기관의 자료 갱신 주기에 맞춰 정기적으로 업데이트할 예정입니다." },
];

// 화면에 들어올 때마다(스크롤을 위로 올렸다가 다시 내려도) 매번 0부터 재생됨
function CountUpStat({ value, className = "awa-num" }) {
  const ref = useRef(null);
  const [display, setDisplay] = useState(null);
  const match = String(value).match(/^(\d+)(.*)$/);
  const target = match ? parseInt(match[1], 10) : null;
  const suffix = match ? match[2] : "";

  useEffect(() => {
    if (target === null) {
      setDisplay(value);
      return;
    }
    const el = ref.current;
    if (!el) return;

    let rafId = null;

    const play = () => {
      if (rafId) cancelAnimationFrame(rafId);
      const duration = 900;
      const start = performance.now();
      const tick = (now) => {
        const progress = Math.min((now - start) / duration, 1);
        const eased = 1 - Math.pow(1 - progress, 3);
        setDisplay(Math.round(eased * target));
        if (progress < 1) rafId = requestAnimationFrame(tick);
      };
      rafId = requestAnimationFrame(tick);
    };

    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          play();
        } else {
          if (rafId) cancelAnimationFrame(rafId);
          setDisplay(0);
        }
      },
      { threshold: 0.4 }
    );
    observer.observe(el);
    return () => {
      observer.disconnect();
      if (rafId) cancelAnimationFrame(rafId);
    };
  }, [value, target, suffix]);

  return (
    <div className={className} ref={ref}>
      <span
        className="awa-num-digits"
        style={{ minWidth: `${String(target).length}ch` }}
      >
        {display ?? 0}
      </span>
      <span className="awa-num-suffix">{suffix}</span>
    </div>
  );
}

export function AboutPage({ go }) {
  const [tab, setTab] = useState("landing");

  return (
    <main className="page about-page">
      {tab === "landing" ? (
        <>
          {/* 신념 — 풀블리드 히어로 */}
          <section className="about-landing-hero">
            <img src={landingBanner} className="about-landing-hero-img" alt="바다를 바라보는 풍경" />
            <div className="about-landing-hero-overlay">
              <nav className="breadcrumb breadcrumb--on-photo" aria-label="이동 경로">
                <button onClick={() => go && go("home")}>Home</button>
                <span className="breadcrumb-sep">›</span>
                <span className="breadcrumb-current">사이트 소개</span>
              </nav>
              <h1 className="about-landing-hero-title">
                나에게 맞는 바다의 길을,<br />
                데이터로 함께 찾습니다
              </h1>
              <button className="about-landing-hero-btn" onClick={() => setTab("intro")}>
                신념 더보기 <span className="arrow">→</span>
              </button>
            </div>
          </section>

          {/* 이런 분들께 — 사진 없이 가운데 정렬 텍스트 섹션 */}
          <section className="about-landing-audience">
            <h2 className="about-landing-audience-title">
              누구에게 필요한 서비스일까요?
            </h2>
            <p className="about-landing-audience-sub">
              진로를 고민하는 학생부터, 구체적인 과정을 찾는 분,<br />
              그리고 교육 정보를 확인하려는 관계자까지.
            </p>
            <button className="about-next-link" onClick={() => setTab("for-whom")}>
              자세히 보기 <span className="arrow">→</span>
            </button>
          </section>
        </>
      ) : (
        <nav className="breadcrumb" aria-label="이동 경로">
          <button onClick={() => go && go("home")}>Home</button>
          <span className="breadcrumb-sep">›</span>
          <button onClick={() => setTab("landing")}>사이트 소개</button>
          <span className="breadcrumb-sep">›</span>
          <span className="breadcrumb-current">{TAB_LABEL[tab]}</span>
        </nav>
      )}

      {/* 탭별 내용 — 선택된 것만 표시 */}
      <div className="about-panel">
        {tab === "intro" && (
          <section className="about-fade">
            <div className="about-banner">
              <img src={introBanner} alt="바다를 바라보며 기록하는 모습" />
            </div>

            <section className="about-mission-split">
              <div className="about-mission-col">
                <p className="about-mission-eyebrow">OUR MISSION</p>
                <p className="about-mission-text">
                  가장 필요한 사람에게,<br />
                  가장 알맞은 길을.
                </p>
              </div>

              <div className="about-intro">
                {MISSION.map((para, i) => (
                  <p key={i} style={INDENT_TOP}>{para}</p>
                ))}
                <p className="about-signature">Team 뽀글</p>
              </div>
            </section>

            {/* 왜 지금, 바다인가 — 왼쪽 타이틀 + 오른쪽 2x2 카드 */}
            <section className="about-why-africa-dark">
              <div className="awa-inner">
                <div className="about-mission-col">
                  <p className="about-mission-eyebrow">WHY NOW</p>
                  <p className="about-mission-text">
                    왜 지금,<br />
                    바다인가
                  </p>
                </div>
                <div className="awa-grid">
                  {WHY_NOW.map((s, i) => (
                    <div className="awa-card" key={i}>
                      <p className="awa-card-label">{s.title}</p>
                      <div className="awa-num-row">
                        {s.noCountUp ? (
                          <div className="awa-num">
                            {s.val}
                            {s.suffix && <span className="awa-num-suffix">{s.suffix}</span>}
                          </div>
                        ) : (
                          <CountUpStat value={`${s.val}${s.suffix || ""}`} className="awa-num" />
                        )}
                      </div>
                      <p className="awa-card-desc">{s.desc}</p>
                    </div>
                  ))}
                </div>
              </div>
              <p className="eco-foot" style={{ marginTop: "20px" }}>
                출처: 한국해양수산연수원 강의계획서·교육 안내 책자(HWP 원본, 뽀글 자체 가공)
              </p>
            </section>
          </section>
        )}

        {tab === "for-whom" && (
          <section className="about-fade">
            <div className="audience-list">
              {AUDIENCE.map((a, i) => (
                <div className="audience-row" key={a.tag}>
                  <div className="audience-label">
                    <span className="audience-dot" style={{ background: AUDIENCE_COLOR[i] }} />
                    {a.tag}
                  </div>
                  <div className="audience-content">
                    <h3>{a.title}</h3>
                    <p style={INDENT}>{a.desc}</p>
                  </div>
                </div>
              ))}
            </div>
          </section>
        )}

        {tab === "why" && (
          <section className="about-fade">
            <div className="about-why">
              {WHY_DETAIL.map((w) => (
                <div className="why-row" key={w.title}>
                  <h3>{w.title}</h3>
                  <p style={INDENT}>{w.desc}</p>
                </div>
              ))}
            </div>
          </section>
        )}

        {/* 이용 방법 — 작동 흐름 4단계(타임라인) */}
        {tab === "how" && (
          <section className="about-fade">
            <ol className="how-timeline">
              {STEPS.map((s) => (
                <li className="how-stage" key={s.step}>
                  <span className="how-stage-num">{s.step}</span>
                  <div className="how-stage-body">
                    <h3>{s.title}</h3>
                    <p>
                      {s.desc.split("\n").map((line, i) => (
                        <span key={i} style={{ display: "block" }}>{line}</span>
                      ))}
                    </p>
                  </div>
                </li>
              ))}
            </ol>
            <div className="how-cta">
              <button className="how-cta-btn" onClick={() => go && go("diagnose")}>
                바로 진단하러 가기 <span className="arrow">→</span>
              </button>
            </div>
          </section>
        )}

        {tab === "faq" && (
          <section className="about-fade">
            <div className="about-faq">
              {FAQ.map((f, i) => (
                <div className="faq-item" key={i}>
                  <p className="faq-q">Q. {f.q}</p>
                  <p className="faq-a" style={INDENT}>{f.a}</p>
                </div>
              ))}
            </div>
          </section>
        )}
      </div>
    </main>
  );
}

export default AboutPage;