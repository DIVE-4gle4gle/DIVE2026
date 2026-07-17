import { useRef, useCallback } from "react";

// 정답/오답/경고 효과음을 외부 오디오 파일 없이 Web Audio API로 즉석 합성해요.
// (바다사운드 페이지의 절차적 합성 기법과 동일한 방식)
export default function useGameAudio() {
  const ctxRef = useRef(null);

  const ensureCtx = useCallback(() => {
    if (!ctxRef.current) {
      ctxRef.current = new (window.AudioContext || window.webkitAudioContext)();
    }
    if (ctxRef.current.state === "suspended") ctxRef.current.resume();
    return ctxRef.current;
  }, []);

  const beep = useCallback((freqStart, freqEnd, duration, type = "sine", vol = 0.35) => {
    const ctx = ensureCtx();
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    const now = ctx.currentTime;
    osc.type = type;
    osc.frequency.setValueAtTime(freqStart, now);
    osc.frequency.exponentialRampToValueAtTime(Math.max(freqEnd, 1), now + duration);
    gain.gain.setValueAtTime(vol, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + duration);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + duration);
  }, [ensureCtx]);

  const playCorrect = useCallback(() => {
    beep(660, 1100, 0.18, "sine", 0.3);
  }, [beep]);

  const playWrong = useCallback(() => {
    beep(220, 110, 0.28, "sawtooth", 0.25);
  }, [beep]);

  const playNatureWarn = useCallback(() => {
    beep(500, 150, 0.35, "square", 0.22);
  }, [beep]);

  const playMiss = useCallback(() => {
    const ctx = ensureCtx();
    const bufferSize = ctx.sampleRate * 0.3;
    const buffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < bufferSize; i++) data[i] = (Math.random() * 2 - 1) * (1 - i / bufferSize);
    const src = ctx.createBufferSource();
    src.buffer = buffer;
    const filter = ctx.createBiquadFilter();
    filter.type = "lowpass";
    filter.frequency.value = 400;
    const gain = ctx.createGain();
    gain.gain.value = 0.25;
    src.connect(filter);
    filter.connect(gain);
    gain.connect(ctx.destination);
    src.start();
  }, [ensureCtx]);

  return { ensureCtx, playCorrect, playWrong, playNatureWarn, playMiss };
}