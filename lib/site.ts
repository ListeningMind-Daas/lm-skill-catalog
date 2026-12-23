/** 공개 사이트 주소 — 테스트 실행 프롬프트에 절대 주소로 넣는다(브라우저 패널이 열 주소). 배포별로 NEXT_PUBLIC_SITE_URL 로 바꿀 수 있다. */
export const SITE_URL = (process.env.NEXT_PUBLIC_SITE_URL || "https://www.listeningmind.com/ko/daas").replace(/\/$/, "");

/** 공식 문서(kr.listeningmind.com)의 스킬별 문서 — 주소 끝이 스킬 폴더 이름과 같다. */
export const SKILL_DOCS_BASE = "https://kr.listeningmind.com/data-api/skills";

/** 스킬별 문서가 아직 없는 스킬(2026-12-23 응답 코드 404 확인). 문서가 올라오면 여기서 뺀다.
 *  목록에 없는 스킬에는 상세 페이지에 "스킬 문서 보기" 버튼이 나온다. 스킬을 새로 넣을 때 문서가 없으면 여기에 추가한다. */
export const SKILLS_WITHOUT_DOCS = new Set([
  "listeningmind-universal",
  "lm-chart",
  "lm-skill-creator",
  "plug-into-your-ai-agents",
  "read-search-context",
]);

export const skillDocsUrl = (folder: string) => (SKILLS_WITHOUT_DOCS.has(folder) ? null : `${SKILL_DOCS_BASE}/${folder}/`);

/** 사이트가 올라가는 자리(next.config 의 basePath 와 같은 값). <Link> 는 자동으로 붙지만, 직접 쓰는 주소(<a>, <img>, iframe, fetch, 넣어 둔 HTML)는 withBase 로 붙인다. */
export const BASE_PATH = (process.env.NEXT_PUBLIC_BASE_PATH ?? "/ko/daas").replace(/\/$/, "");
export const withBase = (path: string) => (path.startsWith("/") && !path.startsWith("//") ? `${BASE_PATH}${path}` : path);
/** 데이터 API 문서의 주소 규칙 — 주소에 #을 쓰지 않는다.
 *  · 문서는 /api/ 아래에 두고, 엔드포인트 위치는 경로로 연다: /api/path-finder (밑줄 대신 하이픈, 주소 끝에 / 없음)
 *  · 본문 안의 id 는 api-path-finder 처럼 하이픈으로 적는다.
 *  원본 데이터(data/*.json)는 /data-api/#api-path_finder 형식이라, 화면에 내보낼 때 여기서 바꾼다. 화면에 보이는 엔드포인트 이름(/path_finder)은 바꾸지 않는다. */
export const apiLinks = (s: string) =>
  s.replace(/(["#])api-[a-z0-9_-]+/g, (m) => m.replace(/_/g, "-")).replace(/\/data-api\/#api-([a-z0-9-]+)/g, "/api/$1").replace(/(["'])\/data-api\/(?=["'])/g, "$1/api");
/** 미리 만들어 둔 HTML 조각 안의 사이트 내부 주소(href="/…", src="/…")에 사이트 자리를 붙이고, 데이터 API 주소를 지금 형식으로 바꾼다. */
export const rebaseHtml = (html: string) => apiLinks(BASE_PATH ? html.replace(/\b(href|src)="\/(?!\/)/g, `$1="${BASE_PATH}/`) : html);
