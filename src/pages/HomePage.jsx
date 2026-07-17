import { useState, useEffect, useRef } from "react";
import "./HomePage.css";
import hero1 from "../assets/hero1.png";
import hero2 from "../assets/hero2.png";
import hero3 from "../assets/hero3.png";
import introImage from "../assets/intro.jpg";
import featureDiagnose from "../assets/feature1.jpg";
import featureRecommend from "../assets/feature2.jpg";
import howBanner from "../assets/about-how-banner.jpg";

const INDENT = { textIndent: "1em" };

// 화면에 들어올 때마다(스크롤을 위로 올렸다가 다시 내려도) 매번 0부터 재생됨
function CountUpStat({ value, className }) {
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
        setDisplay(Math.round(eased * target) + suffix);
        if (progress < 1) rafId = requestAnimationFrame(tick);
      };
      rafId = requestAnimationFrame(tick);
    };

    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          play(); // 화면에 들어올 때마다 재생
        } else {
          if (rafId) cancelAnimationFrame(rafId);
          setDisplay("0" + suffix); // 벗어나면 리셋 — 다음에 들어올 때 다시 0부터 시작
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
    <span className={className} ref={ref}>
      {display ?? (target !== null ? "0" + suffix : value)}
    </span>
  );
}

// 배너 슬라이드 이미지 (가로로 자동 전환)
// hero1/hero2/hero3.jpg 를 /assets 폴더에 넣으면 바로 반영돼요.
const HERO_SLIDES = [
  { img: hero1, title1: "바다에 대한 관심이", title2: "뽀글뽀글 피어나요", sub: "Curiosity for the sea starts to bubble up." },
  { img: hero2, title1: "관심에서 시작해", title2: "전문가로 성장합니다", sub: "From curiosity to expertise, one route at a time." },
  { img: hero3, title1: "정답은 하나가 아닌", title2: "당신만의 항로입니다", sub: "There is no single answer, only your own route." },
];

// 숫자로 보는 뽀글 — 숫자 강조 카드
const IMPACT_CARDS = [
  {
    title: "분석 대상 기관",
    num: "88", unit: "개",
    lead: "국내 해양수산 기관을\n빠짐없이 분석",
    body: "13개 업종을 한눈에\n비교할 수 있도록 정리",
    source: "해양기관 현황 데이터",
  },
  {
    title: "가공한 데이터",
    num: "5", unit: "종",
    lead: "교육·직무·만족도 등\n다양한 지표",
    body: "흩어진 공공데이터를 가공해\n추천 가능한 형태로 정리",
    source: "강의계획서 · 교육운영 · NCS 등",
  },
  {
    title: "함께하는 기관",
    num: "3", unit: "곳",
    lead: "전문성과 대중성,\n기술력이 만나",
    body: "신뢰할 수 있는 기관의\n데이터만 활용",
    source: (
      <>
        한국해양수산연수원 · 국립해양박물관<br />
        ㈜산타
      </>
    ),
  },
];

// 우리가 하는 일 — 사진 카드
// AI 진단 → 맞춤 코스웨어 추천으로 이어지는 핵심 플로우 두 단계
const FEATURES = [
  {
    img: featureDiagnose, imgAlt: "AI 진단·상담 일러스트", label: "AI 진단 이미지",
    tag: "STEP 1", title: "AI 진단·상담",
    desc: "몇 가지 질문으로 나의 해양 관심·수준을 진단하고, 해양 교육·기관·직무 데이터를 바탕으로 지금 나에게 맞는 다음 학습 단계를 찾습니다.",
    page: "diagnose",
  },
  {
    // TODO: 전용 이미지 생기면 feature2.jpg를 교체 이미지로 바꿔주세요 (지금은 placeholder 공유)
    img: featureRecommend, imgAlt: "맞춤형 코스웨어 추천 일러스트", label: "코스웨어 추천 이미지",
    tag: "STEP 2", title: "맞춤형 코스웨어 추천",
    desc: "강의계획서·교육 안내·NCS 직무 데이터를 분석해, 진단 결과에 딱 맞는 강좌와 교육 과정을 순위별로 추천받습니다.",
    page: "recommend",
  },
];

// "\n"으로 나눈 텍스트를 <span> 줄들로 렌더
const lines = (text) => text.split("\n").map((t, i) => <span key={i}>{t}</span>);

export default function HomePage({ go }) {
  const [slide, setSlide] = useState(0);

  // 터치 스와이프용 좌표 저장 (모바일 좌우 쓸기 대응)
  const touchStartX = useRef(null);
  const touchEndX = useRef(null);
  const SWIPE_THRESHOLD = 50; // 스와이프로 인정할 최소 이동 거리(px)

  // 5초마다 자동으로 다음 배너로 전환
  useEffect(() => {
    const timer = setInterval(() => setSlide((p) => (p + 1) % HERO_SLIDES.length), 5000);
    return () => clearInterval(timer);
  }, []);

  // 슬라이드 이동 (음수=이전, 양수=다음 / 순환 처리)
  const moveSlide = (dir) => setSlide((p) => (p + dir + HERO_SLIDES.length) % HERO_SLIDES.length);

  // 히어로 아래 스크롤 버튼 — 다음 섹션(서비스 소개)으로 부드럽게 이동
  const introRef = useRef(null);
  const scrollToContent = () => introRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });

  const handleTouchStart = (e) => { touchStartX.current = e.touches[0].clientX; touchEndX.current = null; };
  const handleTouchMove = (e) => { touchEndX.current = e.touches[0].clientX; };
  const handleTouchEnd = () => {
    if (touchStartX.current === null || touchEndX.current === null) return;
    const diff = touchStartX.current - touchEndX.current;
    if (Math.abs(diff) < SWIPE_THRESHOLD) return; // 너무 짧은 이동은 무시
    moveSlide(diff > 0 ? 1 : -1); // 왼쪽으로 쓸면 다음, 오른쪽으로 쓸면 이전
    touchStartX.current = null;
    touchEndX.current = null;
  };

  return (
    <div className="home">
      {/* 히어로 — 자동 슬라이드 배너 */}
      <header className="hero">
        <div
          className="hero-slider"
          onTouchStart={handleTouchStart}
          onTouchMove={handleTouchMove}
          onTouchEnd={handleTouchEnd}
        >
          {HERO_SLIDES.map((s, i) => (
            <div
              key={i}
              className={`hero-photo ${i === slide ? "active" : ""}`}
              style={{ backgroundImage: `url(${s.img})` }}
            >
              <div className="hero-inner">
                <h1>
                  <span className="line">{s.title1}</span>
                  <span className="line"><em>{s.title2}</em></span>
                </h1>
                <p className="hero-sub">{s.sub}</p>
              </div>
            </div>
          ))}

          {/* 좌우 호버 넘김 존 — 마우스가 올라가면 그 방향으로 자동 전환, 모바일에선 CSS로 숨김 */}
          <div
            className="hero-nav-zone left"
            onMouseEnter={() => moveSlide(-1)}
            onClick={() => moveSlide(-1)}
            aria-label="이전 배너"
          >
            <span className="hero-nav-arrow">‹</span>
          </div>
          <div
            className="hero-nav-zone right"
            onMouseEnter={() => moveSlide(1)}
            onClick={() => moveSlide(1)}
            aria-label="다음 배너"
          >
            <span className="hero-nav-arrow">›</span>
          </div>

          {/* 배너 전환 점 — 데스크탑에선 숨기고 모바일에서만 보임(CSS) */}
          <div className="hero-dots">
            {HERO_SLIDES.map((_, i) => (
              <button
                key={i}
                className={`hero-dot ${i === slide ? "active" : ""}`}
                onClick={() => setSlide(i)}
                aria-label={`${i + 1}번째 배너`}
              />
            ))}
          </div>

          {/* 스크롤 유도 버튼 — 데스크탑 전용(CSS), 모바일에선 점 인디케이터로 대체 */}
          <button className="hero-scroll" onClick={scrollToContent} aria-label="아래로 스크롤">
            <span className="hero-scroll-chevron">⌄</span>
          </button>
        </div>
      </header>

      {/* 서비스 소개 — 뽀글이란? */}
      <section className="home-section intro-section" ref={introRef}>
        <div className="section-text">
          <span className="section-tag">ABOUT</span>
          <h2>뽀글이란?</h2>
          <p style={INDENT}>
            뽀글은 해양 교육 데이터, 기관 데이터, 직무 데이터를 연결해
            초등학생부터 성인·직장인까지 전 연령층 학습자가 각자의
            니즈·수준·관심에 맞는 다음 학습 단계를 찾도록 돕는 해양수산
            인재 성장 플랫폼입니다. 해양에 관심을 갖는 순간부터 배우고
            성장해 전문가가 되는 순간까지, AI 진단으로 나의 항로를 찾고
            지금 시작할 수 있는 교육을 바로 추천받으세요.
          </p>
          <button className="section-btn" onClick={() => go("about")}>
            더 알아보기
          </button>
        </div>
        {/* 이미지: /assets/intro.jpg 추가 후 아래 src 채우기 */}
        <div className="section-photo intro-photo" aria-label="서비스 소개 이미지">
          <img src={introImage} alt="바다와 사람을 잇는 것을 상징하는 일러스트" />
        </div>
      </section>

      {/* 우리가 하는 일 — 사진 카드 */}
      <section className="home-section feature-section">
        <div className="section-head">
          <span className="section-tag">WHAT WE DO</span>
          <h2>우리가 하는 일</h2>
          <p className="stats-caption">
            해양에 관심을 갖는 순간부터 배우고 성장해 전문가가 되는 순간까지,<br />
            <strong>전 연령층</strong>에게 맞춤형 다음 학습 단계를 안내합니다.
          </p>
        </div>
        <div className="feature-cards">
          {FEATURES.map((f) => (
            <article
              className="feature-card"
              key={f.title}
              onClick={() => go(f.page)}
              role="button"
              tabIndex={0}
              onKeyDown={(e) => { if (e.key === "Enter") go(f.page); }}
            >
              <div className="card-photo" aria-label={f.label}>
                <img src={f.img} alt={f.imgAlt} />
                <span className="card-tag card-tag--main">{f.tag}</span>
              </div>
              <h3>{f.title}</h3>
              <p style={INDENT}>{f.desc}</p>
            </article>
          ))}
        </div>
        <p className="feature-hint">클릭하면 바로 해당 페이지로 이동하실 수 있습니다.</p>
      </section>

      {/* 숫자로 보는 뽀글 — 숫자 강조 카드 */}
      <section className="home-section impact-section">
        <div className="section-head">
          <span className="section-tag">BY THE NUMBERS</span>
          <h2>숫자로 보는 뽀글</h2>
          <p className="stats-caption">
            흩어진 해양 공공데이터를 가공해,<br />
            <strong>데이터 기반 진로 추천</strong>의 토대를 만들었습니다.
          </p>
        </div>

        <div className="impact-cards">
          {IMPACT_CARDS.map((c) => (
            <article className="impact-card" key={c.title}>
              <h3 className="impact-title">{c.title}</h3>
              <p className="impact-num">
                <CountUpStat value={c.num} /><span className="impact-unit">{c.unit}</span>
              </p>
              <p className="impact-lead">{lines(c.lead)}</p>
              <span className="impact-divider" />
              <p className="impact-body">{lines(c.body)}</p>
              <p className="impact-source">{c.source}</p>
            </article>
          ))}
        </div>
      </section>

      {/* 이용 방법 유도 배너 */}
      <div className="home-how-wrap">
        <section className="about-landing-hero about-landing-hero--how">
          <img src={howBanner} className="about-landing-hero-img" alt="해양 데이터를 분석하는 모습" />
          <div className="about-landing-hero-tint" />
          <div className="about-landing-hero-overlay">
            <h1 className="about-landing-hero-title">
              진단받고, 추천받고, 성장하세요.<br />
              지금 시작해보세요.
            </h1>
            <button className="about-landing-hero-btn" onClick={() => go("diagnose")}>
              바로 진단하러 가기 <span className="arrow">→</span>
            </button>
          </div>
        </section>
      </div>
    </div>
  );
}