/** 공개 사이트 주소 — 테스트 실행 프롬프트에 절대 주소로 넣는다(브라우저 패널이 열 주소). 배포별로 NEXT_PUBLIC_SITE_URL 로 바꿀 수 있다. */
export const SITE_URL = (process.env.NEXT_PUBLIC_SITE_URL || "https://lm-skill-catalog.vercel.app").replace(/\/$/, "");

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
export const BASE_PATH = (process.env.NEXT_PUBLIC_BASE_PATH ?? "/daas-skills").replace(/\/$/, "");
export const withBase = (path: string) => (path.startsWith("/") && !path.startsWith("//") ? `${BASE_PATH}${path}` : path);
/** 미리 만들어 둔 HTML 조각 안의 사이트 내부 주소(href="/…", src="/…")에 사이트 자리를 붙인다. */
export const rebaseHtml = (html: string) => (BASE_PATH ? html.replace(/\b(href|src)="\/(?!\/)/g, `$1="${BASE_PATH}/`) : html);
