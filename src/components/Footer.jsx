import "./Footer.css";

// 사이트 공통 하단 푸터 — App.jsx에서 라우팅 바깥에 두고 모든 페이지 맨 아래에 고정 렌더
// 참고 레퍼런스(바오밥매치) Footer.jsx의 구조(정보 2줄 + 디스클레이머 + 저작권)를 그대로 따르고
// 내용만 뽀글/글로벌 데이터 해커톤 DIVE 2026 기준으로 채웠어요. 사업자번호·연락처는 실제 정보로 교체해주세요.
export default function Footer() {
  return (
    <footer className="site-footer">
      <div className="footer-inner">
        {/* 팀/서비스 정보 */}
        <div className="footer-info">
          <p>
            <span className="footer-item"><b>뽀글 (Bbogle)</b></span>
            <span className="footer-div">|</span>
            <span className="footer-item">팀 : 뽀글뽀글</span>
            <span className="footer-div">|</span>
            <span className="footer-item">글로벌 데이터 해커톤 DIVE 2026 출품작</span>
          </p>
          <p>
            <span className="footer-item">주최 : 한국해양수산연수원 · 국립해양박물관 · ㈜산타</span>
            <span className="footer-div">|</span>
            <span className="footer-item">이메일 : contact@bbogle.kr</span>
          </p>
          <p className="footer-disclaimer">
            본 사이트는 한국해양수산연수원 강의계획서·교육 안내 책자 및 해양기관·NCS 직무 등 공개 데이터를
            가공해 활용하며, 콘텐츠의 무단 전재·복사·배포를 금합니다.
          </p>
        </div>

        {/* 저작권 */}
        <div className="footer-copy">
          Copyright © 2026 Bbogle. All Rights Reserved.
        </div>
      </div>
    </footer>
  );
}