// 직무별 활용 안내(/skills/usage-guide)의 편집 데이터 — 직무 → 그 직무의 업무 → 활용 제안.
// 스킬은 폴더 이름으로 적는다. 제목과 주소는 빌드 때 발행본에서 읽고, 없는 스킬이면 빌드가 멈춘다(app/skills/usage-guide/page.tsx).
// 엔드포인트는 데이터 API 문서의 경로(/keyword_info)로 적는다. 질문 문장의 {p} 자리에 화면에서 입력한 품목이 들어간다.

/** 주소(/skills/<이름>)에 쓰는 이름 — 스킬 폴더 이름과 겹치면 빌드가 멈춘다 */
export const GUIDE_SLUG = "usage-guide";
export const GUIDE_TITLE = "직무별 활용 안내";
export const GUIDE_SUMMARY = "직무와 업무를 고르면 그 업무에 검색 데이터를 쓰는 방법을 질문 · 진행 순서 · 스킬 · 데이터 API로 안내합니다.";
/** 왼쪽 메뉴에서 이 페이지를 두는 묶음 */
export const GUIDE_NAV_GROUP = "시작하기";

export type GuideRole = { id: string; name: string; desc: string; tasks: string[] };
/** 앱 이름 → 한 줄 설명과 앱 주소(listeningmind.ai 의 앱 링크와 같은 주소 · 2026-12-29 응답 확인). 업무에 적은 앱은 모두 여기에 있어야 한다(없으면 빌드가 멈춘다) */
export const GUIDE_APPS: Record<string, { desc: string; url: string }> = {
  "Next Item": { desc: "성 · 연령대별 급등 · 신규 검색어 순위", url: "https://daas-pulse.listeningmind.ai/" },
  "Demand Forecast": { desc: "다음 3~6개월 수요 예측과 시즌 캘린더", url: "https://daas-forecast.listeningmind.ai/" },
  "CEP Finder": { desc: "제품을 찾게 되는 상황(CEP) 리포트", url: "https://daas-cep.listeningmind.ai/" },
  "Intent KG": { desc: "검색어에 담긴 선택 기준 · 주의점과 그 관계", url: "https://daas-intent.listeningmind.ai/" },
  "Taste Finder": { desc: "감각 · 감정 표현을 묶은 취향 그룹", url: "https://daas-taste.listeningmind.ai/" },
  "Brand Naming Agent": { desc: "검색 데이터와 어원을 참고한 이름 후보", url: "https://daas-naming.listeningmind.ai/" },
  "Intent Panel Survey": { desc: "검색 행동으로 구성한 가상 응답자 대상 설문(실제 조사 전 가설 확인용)", url: "https://daas-icss.listeningmind.ai/" },
  "Funnel Leak Finder": { desc: "검색 경로에서 경쟁 브랜드로 넘어가는 지점 진단", url: "https://daas-funnel.listeningmind.ai/" },
  "Brand Finder": { desc: "분야별 상위 10개 브랜드 검색 순위", url: "https://daas-brand.listeningmind.ai/" },
  "Prompt Builder": { desc: "연관 검색어 · 연관 질문 · AI 개요 수집", url: "https://daas-prompt.listeningmind.ai/" },
  "GEO Audit": { desc: "페이지를 검색엔진 · AI 검색 최적화 항목별로 채점", url: "https://daas-geo.listeningmind.ai/" },
  "ACO": { desc: "상품 상세페이지 점수와 개선안", url: "https://daas-aco.listeningmind.ai/" },
};

export type GuideTask = {
  name: string;
  one: string;
  questions: string[];
  steps: string[];
  skills: string[];
  endpoints: string[];
  apps: string[];
  output: string;
  note?: string;
};

export const GUIDE_ROLES: GuideRole[] = [
  { id: "plan", name: "상품 기획 · 개발", desc: "신제품 기회, 컨셉, 출시 후 검색 반응", tasks: ["opp", "target", "needs", "validate", "naming", "track"] },
  { id: "brand", name: "브랜드 전략", desc: "경쟁 구도, 브랜드 검색량 추이", tasks: ["compete", "target", "trend", "naming", "global"] },
  { id: "comm", name: "커뮤니케이션 · 콘텐츠", desc: "메시지, 콘텐츠 주제, 검색결과 노출", tasks: ["content", "target", "naming", "visibility", "trend"] },
  { id: "cm", name: "카테고리 매니저 · 영업", desc: "수요 시점, 품목 구성, 경쟁", tasks: ["trend", "opp", "compete", "global"] },
  { id: "ec", name: "이커머스 · 퍼포먼스", desc: "키워드, 검색결과 노출, 경쟁", tasks: ["keywords", "visibility", "content", "compete"] },
  { id: "data", name: "데이터 · AI 전환(AX)", desc: "사내 적재, AI 에이전트 연동", tasks: ["load", "agent", "keywords"] },
];

const KR_DEMO = "성 · 연령대별 비중은 한국 데이터에서만 제공됩니다.";

export const GUIDE_TASKS: Record<string, GuideTask> = {
  opp: {
    name: "신제품 기회 영역 탐색",
    one: "검색량이 늘고 있는 제품 유형 확인",
    questions: ["{p} 가운데 전년보다 검색량이 늘고 있는 제품 유형은 무엇인가", "특정 성 · 연령대가 많이 찾으면서 검색량도 늘고 있는 제품 유형은 무엇인가"],
    steps: ["품목 키워드 1개 입력", "연관 검색어를 제품 유형별로 나누고 성 · 연령대별 비중 확인", "유형별 검색량과 전년 대비 증감 비교"],
    skills: ["discover-sub-markets", "spot-segment-risers"],
    endpoints: ["/intent_finder/keyword_list", "/keyword_info", "/trend_finder/issue_list"],
    apps: ["Next Item"],
    output: "제품 유형별 검색량 · 전년 대비 증감 표, 성 · 연령대별 비중",
    note: KR_DEMO,
  },
  target: {
    name: "제품을 찾게 되는 상황(CEP) 파악",
    one: "어떤 상황에서 제품을 찾기 시작하는지 확인",
    questions: ["{p}{를} 어떤 상황에서 찾기 시작하는가", "상황마다 검색량이 얼마나 다른가"],
    steps: ["품목 키워드 1개 입력", "품목의 연관 검색어와, 품목을 검색하기 직전의 검색어에서 상황을 나타내는 표현 수집", "상황별 검색량으로 우선순위 정리"],
    skills: ["map-entry-situations"],
    endpoints: ["/intent_finder/keyword_list", "/path_finder", "/keyword_info"],
    apps: ["CEP Finder"],
    output: "제품을 찾게 되는 상황(CEP) 목록과 상황별 검색량 순위",
  },
  needs: {
    name: "기능 · 속성 · 불편 우선순위",
    one: "고객이 찾는 기능과 불편을 검색어로 확인",
    questions: ["{p}에서 많이 찾는 기능 · 속성 · 불편은 무엇인가", "그 가운데 전년보다 검색량이 늘고 있는 것은 무엇인가"],
    steps: ["품목 키워드 1개 입력", "연관 검색어를 기능 · 속성 · 불편으로 분류", "분류별 검색량과 전년 대비 증감을 붙여 순위 정리"],
    skills: ["find-customer-needs"],
    endpoints: ["/intent_finder/keyword_list", "/keyword_info"],
    apps: ["Intent KG"],
    output: "기능 · 속성 · 불편별 검색량 순위와 전년 대비 증감",
  },
  validate: {
    name: "컨셉의 수요 검증",
    one: "출시 전에 검색 수요가 있는지 확인",
    questions: ["이 컨셉과 관련된 검색 수요가 있고, 전년 같은 달보다 늘고 있는가", "그 수요를 이미 특정 브랜드가 선점하고 있는가"],
    steps: ["컨셉 한 문장과 관련 키워드 입력", "검색어를 고민 · 목표 · 해결 방법 · 제품 탐색으로 나눠 검색량 확인", "수요 유무 · 전년 대비 증감 · 브랜드 선점 여부 판정"],
    skills: ["validate-product-ideas"],
    endpoints: ["/keyword_info", "/intent_finder/keyword_list"],
    apps: ["Intent Panel Survey"],
    output: "수요 유무 · 전년 대비 증감 · 브랜드 선점 여부 요약",
  },
  naming: {
    name: "네이밍 · 카피의 근거 조사",
    one: "소비자가 실제로 쓰는 표현 수집",
    questions: ["{p}{를} 찾는 사람이 실제로 쓰는 감각 · 감정 표현은 무엇인가", "이름 후보가 이미 검색되고 있는 말인가"],
    steps: ["품목 키워드 입력", "연관 검색어와 검색결과 화면에서 감각 · 감정 표현 수집", "표현별 검색량 정리", "이름 후보의 검색량과 검색결과 화면 확인"],
    skills: ["find-taste-words"],
    endpoints: ["/intent_finder/keyword_list", "/keyword_info", "/serp"],
    apps: ["Taste Finder", "Brand Naming Agent"],
    output: "소비자 표현 목록과 표현별 검색량",
    note: "스킬은 소비자 표현을 수집합니다. 이름 후보가 이미 검색되는 말인지는 데이터 API를 직접 조회해 확인합니다. Brand Naming Agent 앱은 이미 쓰이고 있는 이름을 제외한 이름 후보를 만듭니다. 상표 등록 여부는 검색 데이터로 확인할 수 없습니다.",
  },
  track: {
    name: "출시 후 검색 반응 추적",
    one: "제품명 검색량 추이와 이어지는 검색어 확인",
    questions: ["출시 월 이후 제품명 검색량이 늘고 있는가", "제품명을 검색한 뒤 어떤 검색어로 이어지는가"],
    steps: ["제품명, 비교할 브랜드 입력", "제품명 · 브랜드 검색량의 월별 추이 비교", "제품명을 검색하기 전과 후에 검색한 검색어 확인"],
    skills: ["benchmark-competitors", "trace-search-journey"],
    endpoints: ["/keyword_info", "/path_finder"],
    apps: ["Funnel Leak Finder"],
    output: "제품명 검색량 월별 추이와 이어지는 검색어",
  },
  trend: {
    name: "시장 수요 · 트렌드 보고",
    one: "성수기와 검색량이 늘고 있는 검색어 정리",
    questions: ["{p}의 검색량은 월별로 어떻게 달라지고 성수기는 언제인가", "전년보다 검색량이 늘고 있는 관련 검색어는 무엇인가"],
    steps: ["품목 키워드 1개 입력", "월별 검색량으로 성수기와 준비 시작 시점 확인", "최근 화제가 된 검색어와 전년보다 검색량이 늘고 있는 검색어 수집"],
    skills: ["forecast-season-demand", "spot-trends"],
    endpoints: ["/keyword_info", "/intent_finder/keyword_list", "/trend_finder/issue_list"],
    apps: ["Demand Forecast", "Next Item"],
    output: "월별 검색량 추이, 성수기와 준비 시작 시점, 검색량이 늘고 있는 검색어 목록",
  },
  compete: {
    name: "경쟁 브랜드 모니터링",
    one: "브랜드별 검색량 추이와 경쟁 브랜드로 이어지는 검색어 확인",
    questions: ["{p}에서 브랜드별 검색량이 전년 대비 어떻게 변하는가", "어떤 검색어 다음에 경쟁 브랜드를 검색하는가"],
    steps: ["품목 키워드와 자사 · 경쟁 브랜드 입력", "브랜드 검색량의 월별 추이 비교", "품목을 검색한 뒤 경쟁 브랜드 검색으로 넘어가는 검색어 확인"],
    skills: ["benchmark-competitors", "rank-category-brands", "find-journey-leaks"],
    endpoints: ["/keyword_info", "/path_finder"],
    apps: ["Brand Finder", "Funnel Leak Finder"],
    output: "브랜드별 검색량 월별 추이와 경쟁 브랜드로 이어지는 검색어 목록",
  },
  content: {
    name: "콘텐츠 주제 선정",
    one: "검색 의도와 검색결과 화면 구성 확인",
    questions: ["{p}{와} 관련해 사람들이 무엇을 하려고 검색하는가", "그 검색어의 검색결과 화면에 어떤 콘텐츠가 보이는가"],
    steps: ["품목 키워드 1개 입력", "연관 검색어를 검색 의도별로 분류", "검색결과 화면 구성을 확인해 주제 선정"],
    skills: ["decode-search-intent", "read-search-context"],
    endpoints: ["/intent_finder/keyword_list", "/keyword_info", "/path_finder", "/serp"],
    apps: ["Prompt Builder", "CEP Finder"],
    output: "주제 후보와 검색량, 검색결과 화면 구성(수집 시점 기준)",
  },
  visibility: {
    name: "검색결과 · AI 개요 노출 점검",
    one: "자사 페이지가 검색결과 화면과 AI 개요에 보이는지 확인",
    questions: ["{p}{를} 검색하면 검색결과 화면과 AI 개요에 어떤 페이지가 보이는가", "자사 페이지가 그 안에 있는가"],
    steps: ["점검할 검색어 입력", "검색결과 화면의 상위 결과와 AI 개요 확인", "자사 페이지 노출 여부를 검색어별로 정리"],
    skills: ["read-search-context"],
    endpoints: ["/serp", "/path_finder", "/keyword_info"],
    apps: ["GEO Audit", "ACO"],
    output: "검색어별 검색결과 화면 · AI 개요 노출 현황(수집 시점 기준)",
    note: "스킬은 AI 개요와 1~3위 결과를 읽습니다. 자사 페이지가 그 안에 있는지는 결과에서 직접 확인합니다. 4위 아래는 데이터 API를 직접 조회합니다. 페이지 구조 진단과 개선 항목은 GEO Audit · ACO 앱에서 확인합니다.",
  },
  keywords: {
    name: "광고 · SEO 키워드 세트 구축",
    one: "품목의 검색어를 넓게 모으고 분류",
    questions: ["{p}{와} 관련된 검색어에는 어떤 것들이 있는가", "그 가운데 구매 의도가 드러난 검색어는 무엇인가"],
    steps: ["품목 키워드 입력", "연관 검색어를 여러 차례 수집하고, 새로 찾은 검색어의 검색량 비중이 작아지면 수집 종료", "검색량 · 전년 대비 증감 · 구매 의도를 붙여 CSV로 정리"],
    skills: ["map-your-market", "separate-buyers-from-browsers"],
    endpoints: ["/intent_finder/keyword_list", "/keyword_info", "/keyword_info/status"],
    apps: [],
    output: "품목 검색어 목록(CSV)과 구매 의도별 분류",
  },
  global: {
    name: "해외 시장 비교",
    one: "같은 품목의 국가별 검색 수요 비교",
    questions: ["{p}의 검색 수요가 국가마다 어떻게 다른가", "국가마다 성수기와 전년 대비 증감이 어떻게 다른가"],
    steps: ["품목 키워드와 비교할 국가 입력", "국가별 검색량과 월별 추이 조회", "검색 수요 지수 · 증감 · 성수기를 나란히 비교"],
    skills: ["compare-markets-across-countries"],
    endpoints: ["/keyword_info"],
    apps: [],
    output: "국가별 검색 수요 지수 · 전년 대비 증감 · 성수기 비교 표",
    note: "비교 국가는 한국 · 미국 · 일본 가운데 2~3개국입니다. 검색 수요 지수는 품목 검색량을 같은 나라에서 그 품목을 포함하는 더 넓은 검색어의 검색량으로 나눈 값입니다.",
  },
  load: {
    name: "사내 대시보드에 검색량 적재",
    one: "관심 검색어의 월 검색량을 매월 갱신",
    questions: ["관심 품목의 검색량을 사내 지표와 함께 볼 수 있는가", "매월 같은 기준으로 갱신되는가"],
    steps: ["적재할 검색어 목록 확정", "최신 월 검색량이 갱신됐는지 확인한 뒤 월별 검색량 조회", "결과를 사내 데이터베이스 · 대시보드에 적재하고 API 사용량 확인"],
    skills: [],
    endpoints: ["/keyword_info/monthly_volume", "/keyword_info/status", "/usage/summary"],
    apps: [],
    output: "검색어별 월 검색량 데이터(사내 적재용)",
    note: "인증은 API Key입니다. 월별 검색량은 여러 검색어를 한 번에 요청할 수 있습니다.",
  },
  agent: {
    name: "사내 AI 에이전트에 검색 데이터 연결",
    one: "사내 AI 도구가 검색 데이터를 직접 조회",
    questions: ["사내 AI 도구에서 검색량과 연관 검색어를 바로 조회할 수 있는가", "에이전트가 어떤 데이터를 조회할 수 있게 할 것인가"],
    steps: ["에이전트가 조회할 데이터 선택", "조회 기능을 사내 에이전트에 등록", "조회 한도를 정하고 모의 응답으로 동작 확인"],
    skills: ["plug-into-your-ai-agents"],
    endpoints: ["/keyword_info", "/intent_finder/keyword_list", "/cluster_finder", "/path_finder", "/serp", "/trend_finder/issue_list"],
    apps: [],
    output: "사내 에이전트용 검색 데이터 조회 기능 · 호출 기록 · 사용량 요약",
    note: "인증은 API Key입니다. 위 데이터 API는 예시이며, 스킬은 데이터 API 문서의 엔드포인트 전체를 지원합니다.",
  },
};
