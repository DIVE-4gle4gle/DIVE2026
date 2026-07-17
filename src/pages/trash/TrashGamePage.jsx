import { useState, useRef, useEffect, useCallback } from "react";
import { ALL_ITEMS, TRASH_ITEMS, NATURE_ITEMS, getGrade } from "./trashData";
import useGameAudio from "./useGameAudio";
import "./TrashGamePage.css";

const GAME_SECONDS = 60;

export default function TrashGamePage({ go }) {
  const [phase, setPhase] = useState("intro"); // intro | playing | result
  const [score, setScore] = useState(0);
  const [timeLeft, setTimeLeft] = useState(GAME_SECONDS);
  const [feedback, setFeedback] = useState(null); // {text, type}
  const [, bump] = useState(0); // itemsRef 변경 후 강제 리렌더용

  const itemsRef = useRef([]);
  const dragRef = useRef(null); // { id, pointerId }
  const idCounterRef = useRef(1);
  const gameAreaRef = useRef(null);
  const recycleBinRef = useRef(null);
  const generalBinRef = useRef(null);
  const rafRef = useRef(null);
  const timerRef = useRef(null);
  const feedbackTimerRef = useRef(null);

  const { ensureCtx, playCorrect, playWrong, playNatureWarn, playMiss } = useGameAudio();

  const forceRender = useCallback(() => bump((n) => n + 1), []);

  const showFeedback = useCallback((text, type) => {
    setFeedback({ text, type });
    clearTimeout(feedbackTimerRef.current);
    feedbackTimerRef.current = setTimeout(() => setFeedback(null), 900);
  }, []);

  // ---------------- 게임 시작/종료 ----------------
  const startGame = () => {
    ensureCtx(); // 유저 제스처 안에서 오디오 컨텍스트 활성화
    itemsRef.current = [];
    idCounterRef.current = 1;
    setScore(0);
    setTimeLeft(GAME_SECONDS);
    setPhase("playing");
  };

  const endGame = useCallback(() => {
    cancelAnimationFrame(rafRef.current);
    clearInterval(timerRef.current);
    setPhase("result");
  }, []);

  // ---------------- 타이머 ----------------
  useEffect(() => {
    if (phase !== "playing") return;
    timerRef.current = setInterval(() => {
      setTimeLeft((t) => {
        if (t <= 1) {
          endGame();
          return 0;
        }
        return t - 1;
      });
    }, 1000);
    return () => clearInterval(timerRef.current);
  }, [phase, endGame]);

  // ---------------- 아이템 채점 ----------------
  const resolveDrop = useCallback((item, binType) => {
    if (item.def.category === "nature") {
      setScore((s) => s - 3);
      playNatureWarn();
      showFeedback(`앗, ${item.def.label}은 자연물이에요! (-3)`, "bad");
    } else if (item.def.category === binType) {
      setScore((s) => s + 2);
      playCorrect();
      showFeedback(`정확해요! +2`, "good");
    } else {
      setScore((s) => s - 1);
      playWrong();
      showFeedback(`통을 잘못 골랐어요 (-1)`, "bad");
    }
  }, [playCorrect, playWrong, playNatureWarn, showFeedback]);

  const resolveMiss = useCallback((item) => {
    if (item.def.category === "nature") {
      setScore((s) => s + 1); // 자연물을 안 건드리고 그대로 둔 것 = 잘한 것
    } else {
      setScore((s) => s - 2);
      playMiss();
      showFeedback(`${item.def.label}을 놓쳤어요! (-2)`, "bad");
    }
  }, [playMiss, showFeedback]);

  // ---------------- 게임 루프 (스폰 + 낙하) ----------------
  useEffect(() => {
    if (phase !== "playing") return;
    let lastTime = performance.now();
    let spawnAcc = 0;
    let elapsed = 0;

    const spawnItem = () => {
      const area = gameAreaRef.current;
      if (!area) return;
      const w = area.clientWidth;
      const useNature = Math.random() < 0.32;
      const pool = useNature ? NATURE_ITEMS : TRASH_ITEMS;
      const def = pool[Math.floor(Math.random() * pool.length)];
      const difficulty = Math.min(elapsed / GAME_SECONDS, 1);
      const vy = 55 + Math.random() * 45 + difficulty * 40;
      itemsRef.current.push({
        id: idCounterRef.current++,
        def,
        x: 24 + Math.random() * Math.max(w - 90, 40),
        y: -50,
        vy,
      });
    };

    const tick = (now) => {
      const dt = Math.min((now - lastTime) / 1000, 0.05);
      lastTime = now;
      elapsed += dt;
      spawnAcc += dt;

      const spawnInterval = Math.max(1.35 - elapsed * 0.018, 0.55);
      if (spawnAcc > spawnInterval) {
        spawnAcc = 0;
        spawnItem();
      }

      const areaH = gameAreaRef.current?.clientHeight || 560;
      const survivors = [];
      for (const it of itemsRef.current) {
        if (dragRef.current && dragRef.current.id === it.id) {
          survivors.push(it); // 드래그 중인 아이템은 포인터가 위치를 직접 갱신
          continue;
        }
        const newY = it.y + it.vy * dt;
        if (newY > areaH - 60) {
          resolveMiss(it);
          continue; // 화면에서 제거
        }
        it.y = newY;
        survivors.push(it);
      }
      itemsRef.current = survivors;
      forceRender();

      rafRef.current = requestAnimationFrame(tick);
    };

    rafRef.current = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(rafRef.current);
  }, [phase, forceRender, resolveMiss]);

  // ---------------- 드래그 처리 ----------------
  const handlePointerDown = (e, id) => {
    e.currentTarget.setPointerCapture(e.pointerId);
    dragRef.current = { id, pointerId: e.pointerId };
  };

  const handlePointerMove = (e) => {
    if (!dragRef.current) return;
    const area = gameAreaRef.current;
    if (!area) return;
    const rect = area.getBoundingClientRect();
    const item = itemsRef.current.find((it) => it.id === dragRef.current.id);
    if (!item) return;
    item.x = Math.min(Math.max(e.clientX - rect.left - 28, 0), rect.width - 56);
    item.y = Math.min(Math.max(e.clientY - rect.top - 28, 0), rect.height - 56);
    forceRender();
  };

  const inRect = (r, px, py) => r && px >= r.left && px <= r.right && py >= r.top && py <= r.bottom;

  const handlePointerUp = (e) => {
    if (!dragRef.current) return;
    const { id } = dragRef.current;
    dragRef.current = null;
    const item = itemsRef.current.find((it) => it.id === id);
    if (!item) return;

    const recycleRect = recycleBinRef.current?.getBoundingClientRect();
    const generalRect = generalBinRef.current?.getBoundingClientRect();
    const px = e.clientX, py = e.clientY;

    let bin = null;
    if (inRect(recycleRect, px, py)) bin = "recycle";
    else if (inRect(generalRect, px, py)) bin = "general";

    if (bin) {
      resolveDrop(item, bin);
      itemsRef.current = itemsRef.current.filter((it) => it.id !== id);
      forceRender();
    }
    // 통 밖에서 놓으면 그 자리에서 계속 낙하 (다음 프레임부터 재개)
  };

  useEffect(() => () => {
    clearTimeout(feedbackTimerRef.current);
    clearInterval(timerRef.current);
    cancelAnimationFrame(rafRef.current);
  }, []);

  const grade = getGrade(score);

  return (
    <div className="trash-page">
      {/* ---------------- 인트로 ---------------- */}
      {phase === "intro" && (
        <div className="trash-intro">
          <span className="trash-tag">MINI GAME</span>
          <h1>해양쓰레기 대작전</h1>
          <p className="trash-lead">
            바다로 떠내려온 물건들을 60초 안에 분류해보세요.<br />
            쓰레기는 알맞은 통에, <strong>조개·불가사리·해초 같은 자연물은 그대로 두는 것</strong>이 정답이에요.
          </p>
          <div className="trash-rules">
            <div className="trash-rule"><span>♻️</span>재활용함 → 페트병·캔·유리병</div>
            <div className="trash-rule"><span>🗑️</span>일반쓰레기함 → 비닐봉지·폐어망·담배꽁초</div>
            <div className="trash-rule"><span>🚫</span>자연물(조개·불가사리·해초)은 손대지 마세요</div>
          </div>
          <button className="trash-btn primary" onClick={startGame}>게임 시작하기 →</button>
          {go && <button className="trash-btn ghost" onClick={() => go("home")}>홈으로</button>}
        </div>
      )}

      {/* ---------------- 플레이 화면 ---------------- */}
      {phase === "playing" && (
        <div className="trash-play">
          <div className="trash-hud">
            <div className="trash-hud-item"><span className="label">SCORE</span><span className="value">{score}</span></div>
            <div className="trash-hud-item"><span className="label">TIME</span><span className="value">{timeLeft}s</span></div>
          </div>

          <div
            className="trash-area"
            ref={gameAreaRef}
            onPointerMove={handlePointerMove}
            onPointerUp={handlePointerUp}
          >
            {itemsRef.current.map((it) => (
              <div
                key={it.id}
                className="trash-item"
                style={{ left: it.x, top: it.y }}
                onPointerDown={(e) => handlePointerDown(e, it.id)}
              >
                {it.def.emoji}
              </div>
            ))}

            {feedback && (
              <div className={`trash-feedback ${feedback.type}`}>{feedback.text}</div>
            )}
          </div>

          <div className="trash-bins">
            <div className="trash-bin recycle" ref={recycleBinRef}>
              <span className="bin-icon">♻️</span><span className="bin-label">재활용</span>
            </div>
            <div className="trash-bin general" ref={generalBinRef}>
              <span className="bin-icon">🗑️</span><span className="bin-label">일반쓰레기</span>
            </div>
          </div>
        </div>
      )}

      {/* ---------------- 결과 ---------------- */}
      {phase === "result" && (
        <div className="trash-result">
          <span className="trash-tag">RESULT</span>
          <div className="trash-grade-emoji">{grade.emoji}</div>
          <h1>{grade.title}</h1>
          <p className="trash-lead">{grade.desc}</p>
          <div className="trash-score-card">
            <span className="label">최종 점수</span>
            <span className="value">{score}점</span>
          </div>
          <div className="trash-result-actions">
            <button className="trash-btn ghost" onClick={startGame}>다시 하기</button>
            {go && <button className="trash-btn primary" onClick={() => go("home")}>홈으로 →</button>}
          </div>
        </div>
      )}
    </div>
  );
}