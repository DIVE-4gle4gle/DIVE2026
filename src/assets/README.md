# 뽀글 (Ppogeul)

해양수산 인재 성장 플랫폼 — Vite + React 최소 프로젝트

## 시작하기

1. 이 폴더 전체를 VS Code로 열기
2. 터미널(Ctrl+`)에서 아래 명령 실행

```bash
npm install
npm run dev
```

3. 터미널에 뜨는 주소(보통 http://localhost:5173)를 브라우저에서 열면 끝

저장할 때마다 브라우저가 자동으로 새로고침돼요 (HMR).

## VS Code 추천 확장 프로그램

- **ES7+ React/Redux/React-Native snippets** — `rafce` 입력하면 컴포넌트 뼈대 자동 생성
- **ESLint** — 코드 오류 실시간 표시
- **Prettier - Code formatter** — 저장할 때 자동 정렬 (설정에서 "format on save" 켜두면 편해요)

## 지금 기준 파일 구조

```
ppogeul/
├── index.html              ← Vite 진입 HTML (거의 안 건드림)
├── package.json            ← 의존성 목록
├── vite.config.js          ← Vite 설정 (거의 안 건드림)
├── .gitignore
├── src/
│   ├── main.jsx             ← React 시작점, 전역 CSS 로드
│   ├── App.jsx              ← 페이지 라우팅 (go 함수, switch문) + Header 상시 렌더
│   ├── components/
│   │   ├── Header.jsx        ← 상단 네비게이션 (모든 페이지 위에 고정)
│   │   └── Header.css
│   ├── styles/
│   │   └── tokens.css       ← 색상/폰트 등 전역 디자인 변수
│   ├── assets/               ← 사진 넣는 곳 (README.md 참고)
│   │   └── README.md
│   └── pages/
│       ├── HomePage.jsx
│       ├── HomePage.css
│       └── trash/                    ← 복잡한 페이지는 이렇게 폴더로 승격
│           ├── TrashGamePage.jsx      (화면 + 게임 로직)
│           ├── TrashGamePage.css
│           ├── trashData.js           (아이템 데이터, 등급 계산)
│           └── useGameAudio.js        (효과음 — Web Audio 절차적 합성)
```

## 앞으로 페이지 추가하는 법 (예: AI 진단·상담 페이지)

1. `src/pages/DiagnosePage.jsx`, `src/pages/DiagnosePage.css` 생성
2. `src/App.jsx` 맨 위 import에 추가

   ```jsx
   import DiagnosePage from "./pages/DiagnosePage";
   ```

3. `renderPage()` 안의 `switch`문에 case 추가

   ```jsx
   case "diagnose":
     return <DiagnosePage go={go} />;
   ```

4. 끝! 어느 페이지에서든 `go("diagnose")`를 호출하면 자동으로 이동해요.

색상·폰트는 `src/styles/tokens.css`의 CSS 변수(`--brand`, `--ink`, `--paper` 등)를
그대로 가져다 쓰면 새 페이지도 톤이 자동으로 맞아요.

## 예정된 페이지 (앞으로 하나씩)

- [x] 홈 (HomePage)
- [x] 해양쓰레기 대작전 (미니게임)
- [ ] AI 진단·상담 (나침반 테스트 + 챗봇)
- [ ] 공지사항
- [ ] 사이트소개
- [ ] 내정보 (마이페이지)

## 나중에 필요해지면 추가할 것들

- `react-router-dom` — 페이지별로 실제 URL 주소(`/diagnose`, `/trash` 등)가 필요해질 때
- 상태관리 라이브러리(zustand 등) — 여러 페이지가 진단 결과 같은 데이터를 공유해야 할 때
  (지금 규모에서는 `App.jsx`에서 `useState`로 끌어올려 props로 내려주는 것만으로 충분해요)