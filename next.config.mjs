// 정적 내보내기 — 빌드 결과(out/)의 내용을 정적 호스팅의 **basePath 자리**(기본 /ko/daas/)에 올린다.
// 엔터프라이즈 DaaS 랜딩(/ko/daas)의 하위 경로로 들어간다: 스킬 라이브러리 = /ko/daas/skills/, 스킬 상세 = /ko/daas/skills/x/,
// 분류별 목록 = /ko/daas/skills/category/x/, 데이터 API 문서 = /ko/daas/api/. 루트(/ko/daas 자체)에는 페이지를 만들지 않는다 — 랜딩의 자리다.
// 자원은 /ko/daas/_next/ · /ko/daas/cards/ · /ko/daas/raw/ · /ko/daas/examples/ 에 놓인다.
// 공개 주소(lib/site.ts 의 SITE_URL = https://www.listeningmind.com/ko/daas)의 경로와 같은 값이어야 한다. 다른 자리에 올릴 때는 NEXT_PUBLIC_BASE_PATH 로 바꾼다.
// 주소 끝에 / 를 붙이지 않는다(운영 사이트 www.listeningmind.com 이 /x/ 를 /x 로 308 넘기는 규칙, 2026-12-23 실측).
// 빌드 결과는 skills.html · skills/map-your-market.html 처럼 나오므로 호스팅은 확장자 없는 주소를 .html 파일로 이어야 한다(로컬은 scripts/serve.py).
const basePath = process.env.NEXT_PUBLIC_BASE_PATH ?? "/ko/daas";
const nextConfig = { basePath, env: { NEXT_PUBLIC_BASE_PATH: basePath }, output: "export", trailingSlash: false, images: { unoptimized: true } };
export default nextConfig;
