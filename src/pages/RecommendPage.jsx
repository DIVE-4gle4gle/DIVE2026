import ComingSoon from "../components/ComingSoon";

export default function RecommendPage({ go }) {
  return (
    <ComingSoon
      tag="STEP 2"
      title="맞춤형 코스웨어 추천"
      desc="강의계획서·교육 안내·NCS 직무 데이터를 분석해, 진단 결과에 딱 맞는 강좌와 교육 과정을 순위별로 추천하는 기능을 준비 중이에요."
      go={go}
    />
  );
}