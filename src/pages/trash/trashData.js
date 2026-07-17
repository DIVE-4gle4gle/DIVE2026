// 해양쓰레기 분리수거 게임 — 아이템 정의
// category: 'recycle'(재활용함) | 'general'(일반쓰레기함) | 'nature'(자연물, 건드리면 감점)

export const TRASH_ITEMS = [
  { key: "bottle", emoji: "🥤", label: "페트병", category: "recycle" },
  { key: "can", emoji: "🥫", label: "캔", category: "recycle" },
  { key: "glass", emoji: "🍾", label: "유리병", category: "recycle" },
  { key: "bag", emoji: "🛍️", label: "비닐봉지", category: "general" },
  { key: "net", emoji: "🕸️", label: "폐어망", category: "general" },
  { key: "cigarette", emoji: "🚬", label: "담배꽁초", category: "general" },
];

// 자연물 — 그대로 둬야 하는 것들. 실수로 통에 넣으면 감점돼요.
export const NATURE_ITEMS = [
  { key: "shell", emoji: "🐚", label: "조개껍데기", category: "nature" },
  { key: "starfish", emoji: "⭐", label: "불가사리", category: "nature" },
  { key: "seaweed", emoji: "🌿", label: "해초", category: "nature" },
];

export const ALL_ITEMS = [...TRASH_ITEMS, ...NATURE_ITEMS];

// 결과 화면 등급
export function getGrade(score) {
  if (score >= 40) return { title: "바다 지킴이", emoji: "🌊", desc: "완벽해요! 진짜 해양 지킴이시네요." };
  if (score >= 20) return { title: "실천하는 시민", emoji: "👍", desc: "꽤 잘하셨어요! 조금만 더 하면 만점이에요." };
  return { title: "초보 지킴이", emoji: "🌱", desc: "다음엔 자연물은 그대로 두고, 쓰레기만 쏙쏙 골라보세요." };
}