// 정적 내보내기 — 빌드 결과(out/)의 내용을 정적 호스팅의 **basePath 자리**(기본 /daas-skills/)에 올린다.
// 링크가 모두 절대 경로(/_next/…, /skills/x/)라 file:// 로 열거나 하위 경로에 두면 깨진다 — 그럴 땐 basePath 를 쓴다.
// 데이터는 빌드 시점의 SKILL.md 스냅샷(scripts/build_catalog.py).
// 사이트 전체를 /daas-skills 아래에 올린다(스킬 라이브러리 첫 화면 = /daas-skills/, 스킬 상세 = /daas-skills/skills/x/).
// 다른 자리에 올릴 때는 NEXT_PUBLIC_BASE_PATH 로 바꾼다(루트면 빈 값). lib/site.ts 의 BASE_PATH 가 같은 값을 읽는다.
// 공개 주소(lib/site.ts 의 SITE_URL)는 https://www.listeningmind.com/ko/daas-skills 이고 자원 경로는 /daas-skills/… 이다.
// 운영에서 /ko/daas-skills/* 와 /daas-skills/* 를 모두 이 빌드로 잇거나, NEXT_PUBLIC_BASE_PATH=/ko/daas-skills 로 다시 빌드한다(배포 구성은 개발팀 확인 사항).
const basePath = process.env.NEXT_PUBLIC_BASE_PATH ?? "/daas-skills";
const nextConfig = { basePath, env: { NEXT_PUBLIC_BASE_PATH: basePath }, output: "export", trailingSlash: true, images: { unoptimized: true } };
export default nextConfig;
