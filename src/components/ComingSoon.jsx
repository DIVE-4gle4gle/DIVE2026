import "./ComingSoon.css";

// 아직 콘텐츠가 없는 페이지(공지사항/사이트소개/코스웨어 추천 등)의 공용 뼈대예요.
// 실제 콘텐츠가 생기면 각 페이지 파일에서 이 컴포넌트 대신 직접 마크업을 채우면 돼요.
export default function ComingSoon({ tag, title, desc, go }) {
  return (
    <div className="home">
      <section className="home-section coming-soon">
        <span className="section-tag">{tag}</span>
        <h2>{title}</h2>
        <p>{desc}</p>
        <button className="section-btn coming-soon-btn" onClick={() => go("home")}>
          홈으로 돌아가기
        </button>
      </section>
    </div>
  );
}