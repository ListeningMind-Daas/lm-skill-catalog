// 클라이언트 컴포넌트가 쓰는 타입 — catalog.json 을 import 하지 않는다 (번들에 전체 본문이 실리지 않게)

export type LibCard = {
  folder: string;
  title: string;
  summary: string;
  primary: string;
  facets: string[];
  rank: number;
  outputs: {
    note: string | null;
    tags: { endpoint: string; href: string; optional: boolean; title: string }[];
    extra: string | null;
  };
  sample: { img: string; caption: string } | null;
  search: string;
};

export type NavData = {
  total: number;
  /** page: 스킬이 아닌 안내 페이지 — 메뉴에는 나오고 스킬 수에는 세지 않는다 */
  groups: { name: string; skills: { folder: string; title: string; page?: boolean }[] }[];
  filters: { name: string; count: number }[];
  api: { href: string; path: string; label: string }[];
};

/** 분류별 목록 주소(/skills/category/<이름>/)에 쓰는 분류 이름 — 영문 소문자. 화면 표시는 한글 이름 그대로다.
 *  분류를 새로 만들면 여기에 추가한다 — 없으면 빌드가 멈춘다(app/skills/category/[slug]/page.tsx 의 검사). */
export const JOB_SLUG: Record<string, string> = {
  "시작하기": "start",
  "시장·수요": "market-demand",
  "경쟁·브랜드": "competitors-brand",
  "고객 니즈": "customer-needs",
  "검색 여정": "search-journey",
  "콘텐츠": "content",
  "연동·개발": "integration",
  "리포트": "reports",
  "차트": "charts",
};
export const JOB_BY_SLUG: Record<string, string> = Object.fromEntries(Object.entries(JOB_SLUG).map(([name, slug]) => [slug, name]));

/** 분류별 목록의 제목 — "리포트 스킬". 이름이 "~하기"로 끝나면 "스킬"을 붙이지 않는다("시작하기"). */
export const categoryLabel = (name: string) => (/하기$/.test(name) ? name : `${name} 스킬`);
